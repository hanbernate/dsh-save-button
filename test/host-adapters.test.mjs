/**
 * Host adapter selection: one adapter per `workspaceFiles` contract, chosen by
 * probing the service at apply time. The route integration is covered in
 * `host.test.mjs`; these tests pin the adapter boundary itself.
 */
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { hostAdapters, selectHostAdapter } from '../lib/host.adapters.js'

const scopeAdapter = hostAdapters.find(adapter => adapter.id === 'workspaceFiles.scopeOf')
const rootAdapter = hostAdapters.find(adapter => adapter.id === 'workspaceFiles.workspaceRoot')

describe('host adapter selection', () => {
  it('prefers the 0.4.0 scope contract when scopeOf is present', () => {
    const ctx = { workspaceFiles: { scopeOf: async () => undefined, stat: async () => ({}) } }
    assert.equal(selectHostAdapter(ctx), scopeAdapter)
  })

  it('uses the legacy root contract when only stat is present', () => {
    const ctx = { workspaceFiles: { stat: async () => ({}) } }
    assert.equal(selectHostAdapter(ctx), rootAdapter)
  })

  it('selects nothing when the runtime offers neither contract', () => {
    assert.equal(selectHostAdapter({ workspaceFiles: {} }), undefined)
  })
})

describe('scopeOf adapter', () => {
  it('resolves a declared path against the local root and passes a WorkspaceLocation', async () => {
    const calls = []
    const ctx = {
      workspaceFiles: {
        scopeOf: async (sessionId) => ({
          sessionId,
          roots: [{ host: { kind: 'local' }, rootDir: '/home/me/hex-howitzer' }],
        }),
        stat: async (...args) => {
          calls.push(args)
          return { absolutePath: '/home/me/hex-howitzer/build/app.zip', version: 'v1' }
        },
      },
    }
    const signal = new AbortController().signal
    const stat = await scopeAdapter.stat(ctx, {
      sessionId: 'session-1',
      session: { cwd: '/ignored' },
      path: 'build/app.zip',
      signal,
    })
    assert.equal(stat.absolutePath, '/home/me/hex-howitzer/build/app.zip')
    assert.deepEqual(calls, [[
      { sessionId: 'session-1', roots: [{ host: { kind: 'local' }, rootDir: '/home/me/hex-howitzer' }] },
      { path: '/home/me/hex-howitzer/build/app.zip' },
      signal,
    ]])
  })

  it('refuses a Session that has no local root', async () => {
    const ctx = {
      workspaceFiles: {
        scopeOf: async () => ({
          sessionId: 'session-1',
          roots: [{ host: { kind: 'exec-host', id: 'ssh-1' }, rootDir: '/remote/work' }],
        }),
        stat: async () => { throw new Error('must not be called') },
      },
    }
    await assert.rejects(
      scopeAdapter.stat(ctx, {
        sessionId: 'session-1',
        session: { cwd: '/ignored' },
        path: 'build/app.zip',
        signal: new AbortController().signal,
      }),
      error => error.code === 'workspace-file/host-unavailable',
    )
  })

  it('refuses a relative declaration when several local roots make it ambiguous', async () => {
    const ctx = {
      workspaceFiles: {
        scopeOf: async () => ({
          sessionId: 'session-1',
          roots: [
            { host: { kind: 'local' }, rootDir: '/home/me/one' },
            { host: { kind: 'local' }, rootDir: '/home/me/two' },
          ],
        }),
        stat: async () => { throw new Error('must not be called') },
      },
    }
    await assert.rejects(
      scopeAdapter.stat(ctx, {
        sessionId: 'session-1',
        session: { cwd: '/ignored' },
        path: 'build/app.zip',
        signal: new AbortController().signal,
      }),
      error => error.code === 'workspace-file/host-unavailable',
    )
  })
})
