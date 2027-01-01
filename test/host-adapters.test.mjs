/**
 * Host adapter selection and the legacy `workspaceFiles` contract (0.1.5–0.3.0).
 *
 * The 0.4.0 contract has its own adapter test file (`adapter-workspace-040.test.mjs`);
 * this file pins how the Host chooses between the two and that the old
 * `stat({ sessionId, workspaceRoot }, path, signal)` call stays intact.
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

describe('the legacy workspaceRoot adapter', () => {
  it('passes the Session cwd as workspaceRoot and the declared path as-is', async () => {
    const calls = []
    const ctx = {
      workspaceFiles: {
        stat: async (...args) => {
          calls.push(args)
          return { absolutePath: '/home/me/work/build/app.zip', version: 'v1' }
        },
      },
      sandboxPolicy: { workspaceRoot: '/home/me/fallback' },
    }
    const signal = new AbortController().signal
    const result = await rootAdapter.stat(ctx, {
      sessionId: 'session-1',
      session: { cwd: '/home/me/work' },
      path: 'build/app.zip',
      signal,
    })
    assert.equal(result.absolutePath, '/home/me/work/build/app.zip')
    assert.deepEqual(calls, [[
      { sessionId: 'session-1', workspaceRoot: '/home/me/work' },
      'build/app.zip',
      signal,
    ]])
  })

  it('falls back to the sandbox workspace root when the Session carries no cwd', async () => {
    const calls = []
    const ctx = {
      workspaceFiles: {
        stat: async (...args) => {
          calls.push(args)
          return { absolutePath: '/home/me/fallback/build/app.zip', version: 'v1' }
        },
      },
      sandboxPolicy: { workspaceRoot: '/home/me/fallback' },
    }
    await rootAdapter.stat(ctx, {
      sessionId: 'session-1',
      session: {},
      path: 'build/app.zip',
      signal: new AbortController().signal,
    })
    assert.deepEqual(calls[0][0], { sessionId: 'session-1', workspaceRoot: '/home/me/fallback' })
  })

  it('declines when the runtime has no stat contract', () => {
    assert.equal(rootAdapter.accepts({ workspaceFiles: {} }), false)
  })
})
