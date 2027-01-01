/**
 * Adapter tests for the DSH 0.4.0-rc.* contract.
 *
 * That line replaces the `workspaceFiles` path API with `scopeOf(sessionId)` plus
 * `stat(scope, { path, hostId? }, signal)`, where `scope.roots` authorizes the host and
 * confines the file and the path must be absolute. Everything here is specific to that
 * adapter: its selection, its two-step resolution, and its 404/409 refusals.
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { hostAdapters, selectHostAdapter } from '../lib/host.adapters.js'

const scopeAdapter = hostAdapters.find(adapter => adapter.id === 'workspaceFiles.scopeOf')
const rootAdapter = hostAdapters.find(adapter => adapter.id === 'workspaceFiles.workspaceRoot')
const signalOf = () => new AbortController().signal

const localRoot = (rootDir, host = { kind: 'local' }) => ({ host, rootDir })

/** A 0.4.0-shaped `workspaceFiles` service with one local root by default. */
function service({
  roots = [localRoot('/home/me/hex-howitzer')],
  scopeOf = async (sessionId) => ({ sessionId, roots }),
  stat = async (_scope, location) => ({
    absolutePath: location.path,
    version: 'v1',
    bytes: 3,
  }),
} = {}) {
  const calls = []
  return {
    calls,
    ctx: {
      workspaceFiles: {
        scopeOf: async (...args) => {
          calls.push(['scopeOf', ...args])
          return scopeOf(...args)
        },
        stat: async (...args) => {
          calls.push(['stat', ...args])
          return stat(...args)
        },
      },
    },
  }
}

const request = (path, extra = {}) => ({
  sessionId: 'session-1',
  session: { cwd: '/ignored/session/cwd' },
  path,
  signal: signalOf(),
  ...extra,
})

describe('adapter selection on the 0.4.0-rc.* topology', () => {
  it('detects scopeOf on the workspaceFiles service and prefers the scope adapter', () => {
    const ctx = { workspaceFiles: { scopeOf: async () => undefined, stat: async () => ({}) } }
    assert.equal(scopeAdapter.accepts(ctx), true)
    assert.equal(selectHostAdapter(ctx), scopeAdapter)
    assert.notEqual(selectHostAdapter(ctx), rootAdapter)
  })

  it('declines when the service still has only the 0.1.5–0.3.0 stat contract', () => {
    const ctx = { workspaceFiles: { stat: async () => ({}) } }
    assert.equal(scopeAdapter.accepts(ctx), false)
    assert.equal(selectHostAdapter(ctx), rootAdapter)
  })
})

describe('the 0.4.0 workspace adapter', () => {
  it('takes the scope first and resolves a relative declaration against the local root', async () => {
    const { calls, ctx } = service()
    const signal = signalOf()
    const result = await scopeAdapter.stat(ctx, request('build/app.zip', { signal }))
    const scope = { sessionId: 'session-1', roots: [localRoot('/home/me/hex-howitzer')] }
    assert.deepEqual(result, {
      absolutePath: '/home/me/hex-howitzer/build/app.zip',
      version: 'v1',
      bytes: 3,
    })
    assert.deepEqual(calls, [
      ['scopeOf', 'session-1', signal],
      ['stat', scope, { path: '/home/me/hex-howitzer/build/app.zip' }, signal],
    ])
  })

  it('keeps an absolute declaration absolute instead of prefixing the root twice', async () => {
    const { calls, ctx } = service()
    const result = await scopeAdapter.stat(ctx, request('/home/me/hex-howitzer/build/app.zip'))
    assert.equal(result.absolutePath, '/home/me/hex-howitzer/build/app.zip')
    assert.deepEqual(calls[1][2], { path: '/home/me/hex-howitzer/build/app.zip' })
  })

  it('normalizes a relative declaration before calling stat', async () => {
    const { calls, ctx } = service()
    await scopeAdapter.stat(ctx, request('build/../dist/app.zip'))
    assert.deepEqual(calls[1][2], { path: '/home/me/hex-howitzer/dist/app.zip' })
  })

  it('uses the local root when the Session also has remote roots, and omits hostId', async () => {
    const { calls, ctx } = service({
      roots: [
        localRoot('/remote/work', { kind: 'exec-host', id: 'ssh-1' }),
        localRoot('/home/me/hex-howitzer'),
      ],
    })
    await scopeAdapter.stat(ctx, request('build/app.zip'))
    assert.deepEqual(calls[1][2], { path: '/home/me/hex-howitzer/build/app.zip' })
    assert.equal(Object.hasOwn(calls[1][2], 'hostId'), false)
  })

  it('refuses a Session that has no local root, without calling stat', async () => {
    const { calls, ctx } = service({
      roots: [localRoot('/remote/work', { kind: 'exec-host', id: 'ssh-1' })],
    })
    await assert.rejects(
      scopeAdapter.stat(ctx, request('build/app.zip')),
      error => error.code === 'workspace-file/host-unavailable',
    )
    assert.deepEqual(calls.map(([name]) => name), ['scopeOf'])
  })

  it('refuses a relative declaration when several local roots make it ambiguous', async () => {
    const { calls, ctx } = service({
      roots: [localRoot('/home/me/one'), localRoot('/home/me/two')],
    })
    await assert.rejects(
      scopeAdapter.stat(ctx, request('build/app.zip')),
      error => error.code === 'workspace-file/host-unavailable',
    )
    assert.deepEqual(calls.map(([name]) => name), ['scopeOf'])
  })

  it('accepts an absolute declaration even when several local roots exist', async () => {
    const { calls, ctx } = service({
      roots: [localRoot('/home/me/one'), localRoot('/home/me/two')],
    })
    await scopeAdapter.stat(ctx, request('/home/me/two/build/app.zip'))
    assert.deepEqual(calls[1][2], { path: '/home/me/two/build/app.zip' })
  })

  it('maps a missing Session scope to session-not-found', async () => {
    const { calls, ctx } = service({ scopeOf: async () => undefined })
    await assert.rejects(
      scopeAdapter.stat(ctx, request('build/app.zip')),
      error => error.code === 'SESSION_QUERY_SESSION_NOT_FOUND',
    )
    assert.deepEqual(calls.map(([name]) => name), ['scopeOf'])
  })

  it('propagates the workspace file error unchanged', async () => {
    const failure = Object.assign(new Error('outside'), { code: 'workspace-file/outside-workspace' })
    const { ctx } = service({ stat: async () => { throw failure } })
    await assert.rejects(scopeAdapter.stat(ctx, request('build/app.zip')), error => error === failure)
  })
})
