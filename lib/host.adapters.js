/**
 * dsh-save-button — Host compatibility adapters.
 *
 * The Host half's version difference is the `workspaceFiles` contract:
 *
 * - DSH 0.1.5-rc.* … 0.3.0-rc.*: `stat({ sessionId, workspaceRoot }, path, signal)`;
 * - DSH 0.4.0-rc.*: `scopeOf(sessionId, signal)` plus
 *   `stat(scope, { path, hostId? }, signal)` with absolute paths.
 *
 * Each adapter owns one of those contracts and is selected by probing the
 * runtime service at plugin apply time. `lib/index.js` owns the HTTP route and
 * `lib/download.js` the pure helpers; this module owns only the version bridge.
 */
import { isAbsolute, resolve } from 'node:path'

/** Signal a missing Session / declaration without relying on error classes. */
function notFound(message) {
  return Object.assign(new Error(message), { code: 'SESSION_QUERY_SESSION_NOT_FOUND' })
}

/** Signal a Session whose execution host cannot serve a local download. */
function unavailable(message, status) {
  return Object.assign(new Error(message), {
    status,
    code: 'workspace-file/host-unavailable',
  })
}

/**
 * 0.4.0-rc.*: resolve the declaration inside the Session's authorized roots.
 * `scopeOf` is the same lookup the official `/api/present.open` route uses.
 */
const workspaceScopeAdapter = {
  id: 'workspaceFiles.scopeOf',
  accepts: ctx => typeof ctx.workspaceFiles?.scopeOf === 'function',
  stat: async (ctx, { sessionId, path, signal }) => {
    const scope = await ctx.workspaceFiles.scopeOf(sessionId, signal)
    if (scope === undefined) throw notFound('Presented file Session not found.')
    const [local, ...otherLocals] = scope.roots.filter(root => root.host.kind === 'local')
    if (local === undefined) throw unavailable('Presented file is not on the local host.', 409)
    // A legacy relative declaration does not say which of several local roots it was made in.
    if (otherLocals.length > 0 && !isAbsolute(path)) {
      throw unavailable('Presented file workspace is ambiguous.', 409)
    }
    return await ctx.workspaceFiles.stat(scope, { path: resolve(local.rootDir, path) }, signal)
  },
}

/**
 * 0.1.5-rc.* … 0.3.0-rc.*: the Session root is passed alongside the declared path.
 */
const workspaceRootAdapter = {
  id: 'workspaceFiles.workspaceRoot',
  accepts: ctx => typeof ctx.workspaceFiles?.stat === 'function',
  stat: async (ctx, { sessionId, session, path, signal }) => await ctx.workspaceFiles.stat({
    sessionId,
    workspaceRoot: session.cwd ?? ctx.sandboxPolicy.workspaceRoot,
  }, path, signal),
}

/** Every Host contract this plugin understands, newest first. */
export const hostAdapters = [workspaceScopeAdapter, workspaceRootAdapter]

/**
 * Pick the Host adapter that matches the running `workspaceFiles` service.
 * @param ctx - Host context carrying `workspaceFiles`.
 * @returns the first accepting adapter, or undefined when none fits.
 */
export function selectHostAdapter(ctx) {
  return hostAdapters.find(adapter => adapter.accepts(ctx))
}
