/**
 * dsh-save-button — client compatibility adapters (browser chunk).
 *
 * Every client-side version difference lives here: the primitives icon name
 * generations, the slot-contract adapters, and the declaration probe that
 * selects one. `lib/client.js` is the version-agnostic UI half and pulls this
 * chunk in through its package-local module request.
 *
 * The chunk is loaded and registered before the entry factory runs (the entry
 * registration declares it in `deps`), so the entry can require it
 * synchronously.
 */
window.__ModuleLoader__.load({
  id: 'dsh-save-button',
  chunk: 'client.adapters.js',
  factory: () => {
    var module = { exports: {} }
    var exports = module.exports

    /**
     * Icon generations this plugin may meet, oldest first:
     * - 0.1.5-rc.* exported size-suffixed names (`IconDownloadOutline16`; the two
     *   chevrons shipped `…14`);
     * - 0.1.7-rc.* renamed them to weight-suffixed names
     *   (`IconDownloadOutlineRegular` / `…Medium`) and removed the old ones;
     * - a bare `IconDownloadOutline` is exported by no released line and stays last as
     *   a defensive fallback.
     * Resolution walks a list in order and stops at the first name the running line
     * actually exports, so an older line never evaluates the newer names.
     */
    const ICON_GENERATIONS = {
      IconChevronDown: ['IconChevronDownOutline14', 'IconChevronDownOutlineRegular', 'IconChevronDownOutline'],
      IconChevronUp: ['IconChevronUpOutline14', 'IconChevronUpOutlineRegular', 'IconChevronUpOutline'],
      IconRightUp: ['IconRightUpOutline16', 'IconRightUpOutlineRegular', 'IconRightUpOutline'],
      IconFolderOpen: ['IconFolderOpenOutline16', 'IconFolderOpenOutlineRegular', 'IconFolderOpenOutline'],
      IconDownload: ['IconDownloadOutline16', 'IconDownloadOutlineRegular', 'IconDownloadOutline'],
    }

    /**
     * Resolve every icon this bundle renders against the primitives the running line
     * actually ships.
     * @param source - the ui-primitives module.
     * @returns one component per icon name, undefined where no generation matched.
     */
    function resolveIcons(source) {
      const resolved = {}
      for (const [name, generations] of Object.entries(ICON_GENERATIONS)) {
        resolved[name] = generations.map(candidate => source[candidate]).find(value => value !== undefined)
      }
      return resolved
    }

    /**
     * Cardinality the running line declares for one slot, read off the registry's live
     * declaration tree.
     *
     * `slots.snapshot()` is the registry's public declaration accessor on every supported
     * RC line (0.1.5-rc.1 onward) and returns the JSON-safe topology, so this bundle asks
     * what the line declares instead of matching registration-error text. Child slots
     * (the official card's per-file action list) sit under their owner's node.
     * @param ctx - client root context.
     * @param key - exact SlotMap key.
     * @returns the declared kind, or undefined while the key is undeclared.
     */
    function declaredKind(ctx, key) {
      const walk = nodes => {
        for (const node of nodes ?? []) {
          if (node?.name === key) return node.kind
          const nested = walk(node?.children)
          if (nested !== undefined) return nested
        }
        return undefined
      }
      return walk(typeof ctx.slots.snapshot === 'function' ? ctx.slots.snapshot() : [])
    }

    /**
     * Build the slot-contract adapters for the UI components the entry supplies.
     *
     * One adapter is one slot contract, end to end: whether the running line declares
     * it, and how this plugin composes through it. `accepts` only reads declarations,
     * so selection stays synchronous, side-effect free and never driven by an exception.
     * @param components - the entry's locale namespace, components and delivery selector.
     * @returns the adapter list in preference order and the selector over it.
     */
    function createAdapters({ NS, ActionDownload, DeliveryRow, selectDelivery }) {
      const fileActionsAdapter = {
        id: 'deliverables.file.actions',
        accepts: ctx => declaredKind(ctx, 'deliverables.file.actions') === 'list',
        register: ctx => ctx.slots.register({
          name: 'deliverables.file.actions',
          id: 'dsh-save-button',
          locale: NS,
        }, ActionDownload),
      }

      const chainAdapter = {
        id: 'conversation.chat.turnTail',
        accepts: ctx => declaredKind(ctx, 'conversation.chat.turnTail') === 'chain',
        register: ctx => ctx.slots.register({
          name: 'conversation.chat.turnTail',
          priority: -1,
          select: selectDelivery,
          locale: NS,
        }, DeliveryRow),
      }

      /**
       * Adapters in preference order. 0.1.7-rc.* declares both the list turn tail and the
       * official card's child list, and only the child list leaves the official row
       * untouched, so it wins; 0.1.5-rc.* declares the chain turn tail only.
       */
      const adapters = [fileActionsAdapter, chainAdapter]

      /**
       * Pick the adapter that matches what the running line declares.
       * @param ctx - client root context.
       * @returns the first accepting adapter, or undefined when none fits.
       */
      function selectAdapter(ctx) {
        return adapters.find(adapter => adapter.accepts(ctx))
      }

      return { adapters, selectAdapter }
    }

    exports.ICON_GENERATIONS = ICON_GENERATIONS
    exports.resolveIcons = resolveIcons
    exports.declaredKind = declaredKind
    exports.createAdapters = createAdapters
    return module.exports
  },
})
