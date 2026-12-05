function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
function _get(target, property, receiver) {
    if (typeof Reflect !== "undefined" && Reflect.get) {
        _get = Reflect.get;
    } else {
        _get = function get(target, property, receiver) {
            var base = _super_prop_base(target, property);
            if (!base) return;
            var desc = Object.getOwnPropertyDescriptor(base, property);
            if (desc.get) {
                return desc.get.call(receiver || target);
            }
            return desc.value;
        };
    }
    return _get(target, property, receiver || target);
}
function _get_prototype_of(o) {
    _get_prototype_of = Object.setPrototypeOf ? Object.getPrototypeOf : function getPrototypeOf(o) {
        return o.__proto__ || Object.getPrototypeOf(o);
    };
    return _get_prototype_of(o);
}
function _super_prop_base(object, property) {
    while(!Object.prototype.hasOwnProperty.call(object, property)){
        object = _get_prototype_of(object);
        if (object === null) break;
    }
    return object;
}
import { isFunction } from '../../helpers/function.mjs';
import { error as logError } from '../../helpers/console.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { hasOwnProperty } from '../../helpers/object.mjs';
import * as I18nC from '../../i18n/constants.mjs';
import { BasePlugin } from '../base/index.mjs';
import { OvertakenEdits } from './overtakenEdits.mjs';
import { PLUGIN_KEY, PLUGIN_PRIORITY, DEFAULT_SETTINGS, SETTINGS_VALIDATORS, ABORT_REASON_MESSAGE, DATA_PROVIDER_BATCH_UPDATE_SOURCES, DATA_PROVIDER_ERROR_REMOVE_ROWS_MISSING_ID, DATA_PROVIDER_ERROR_UPDATE_ROWS_MISSING_ID, INITIAL_QUERY_PARAMETERS, QUERY_PLUGIN_SETTING_KEYS } from './constants.mjs';
import { buildManualUpdateRowPayloads, commitRowsUpdate as commitRowsUpdateCrud, enqueueMutation, filterChangesForBatchedServerUpdate, getRowIdByVisualRow, handleBeforeAlterForCrud, isMissingRowId, prepareUpdateFromChanges, queueCrud, revertChangeTuples, runAfterRowsMutation, runAfterRowsMutationError, runBeforeRowsMutation, runManualUpdateRowsMutation, runUpdateFromChanges, shouldIgnoreAfterChangeForServerUpdate } from './query/crud.mjs';
import { applyFiltersFromFiltersPluginToQueryParameters, cloneDataProviderFiltersPayload, filtersPayloadToConditionsStack, handleBeforeFilterForServer } from './query/filtering.mjs';
import { applyPaginationToQueryFromPlugin, getPagedRowHeaderIndex, handleAfterPageChangeExternalPagination, handleAfterPageSizeChangeExternalPagination } from './query/pagination.mjs';
import { applyColumnSortToQueryFromPlugin, handleBeforeColumnSortForServer, normalizeSortInFetchParams, sortingPayloadToSort } from './query/sorting.mjs';
import { clampDataProviderPageToTotalRows, getDataProviderRequestErrorDescription, isCompleteDataProviderConfig, isDataProviderRequestKind } from './utils.mjs';
import { registerConflict } from '../base/conflictRegistry.mjs';
import { LICENSE } from './feature.generated.mjs';
registerConflict('dataProvider', [
    'manualRowMove',
    'manualColumnMove',
    'trimRows',
    'multiColumnSorting'
]);
export { PLUGIN_KEY, PLUGIN_PRIORITY } from './constants.mjs';
var /**
   * Last request params passed to `fetchRows` (`page`, `pageSize`, `sort`, `filters`).
   * Same shape as `DataProviderQueryParameters` in `types/plugins/dataProvider/dataProvider.d.ts`.
   *
   * @type {DataProviderQueryParameters}
   */ _queryParameters = /*#__PURE__*/ new WeakMap(), /**
   * Fetches in flight, one per context. A newer fetch supersedes only the fetch of its own context.
   *
   * @type {Map<object|null, object>}
   */ _inFlight = /*#__PURE__*/ new WeakMap(), /**
   * The contexts `_releaseContext()` dropped. Work still queued for one of them is dropped too.
   *
   * @type {WeakSet<object>}
   */ _releasedContexts = /*#__PURE__*/ new WeakMap(), /**
   * The plugin that names the context the grid shows, or `null` without one.
   *
   * @type {object|null}
   */ _contextOwner = /*#__PURE__*/ new WeakMap(), /**
   * The error notifications on screen for an owner's context, with the request kind and the context each was shown
   * for. A context change hides the ones of the view that was left and hands their failures back to the owner, so
   * no Refetch action can ever fetch another view and no failure is shown over another view; a successful fetch for
   * the context hides its fetch error notifications, and dropping the context hides them all. Notifications of the
   * default context are not tracked.
   *
   * @type {object[]}
   */ _errorToasts = /*#__PURE__*/ new WeakMap(), /**
   * `true` while `_runWithoutFetching()` runs its callback.
   *
   * @type {boolean}
   */ _isPassive = /*#__PURE__*/ new WeakMap(), /**
   * `true` from an `enablePlugin()` made outside `_runWithoutFetching()` until the fetch of that enable
   * starts. The ready step starts it (at init, and after a direct `enablePlugin()` call); `onDataReady()`
   * starts it when core applies the settings ahead of their data, and a passive update owes none.
   *
   * @type {boolean}
   */ _fetchOwed = /*#__PURE__*/ new WeakMap(), /**
   * The `dataProvider` value whose rows the plugin fetched or owes, `null` while it is disabled. Recorded when
   * the ready step or `onDataReady()` starts the fetch and after the full `updatePlugin()` cycle, never by
   * `enablePlugin()` alone: an enable through `updateSettings()` runs `updatePlugin()` in the same pass, and that
   * call must still re-apply the plugin. A settings update that sends the same object again leaves the plugin and
   * its rows alone.
   *
   * @type {*}
   */ _appliedConfig = /*#__PURE__*/ new WeakMap(), /**
   * Whether `#appliedConfig` was a complete configuration when it was recorded. An object completed in place and
   * sent again turns the grid server-backed, so it is not the same configuration.
   *
   * @type {boolean}
   */ _appliedConfigComplete = /*#__PURE__*/ new WeakMap(), /**
   * `true` while {@link Hooks#afterDataProviderFetch} runs for a response the plugin loads or replays, so the page
   * size Pagination takes from that response is not read as a user's change.
   *
   * @type {boolean}
   */ _isApplyingResponse = /*#__PURE__*/ new WeakMap(), _mutationQueue = /*#__PURE__*/ new WeakMap(), _overtakenEdits = /*#__PURE__*/ new WeakMap(), /**
   * `true` from right before a refetch that follows a save calls `loadData()` until that load starts.
   *
   * @type {boolean}
   */ _isLoadingAfterSave = /*#__PURE__*/ new WeakMap(), /**
   * Disables the plugin. A real disable syncs EmptyDataState's loading overlay after the abort, because an
   * aborted fetch fires no hook that would hide it. The disable and enable cycle of `updatePlugin()` skips the
   * sync: its refetch takes the overlay over, and hiding it in between would restore the selection and show it
   * again for the same fetch. A passive disable aborts nothing, and the owner's context change syncs the overlay
   * itself.
   *
   * @param {boolean} syncsLoadingOverlay Whether to sync the loading overlay after the abort.
   */ _disable = /*#__PURE__*/ new WeakSet(), /**
   * Records the `dataProvider` value whose rows the plugin fetched or owes, and whether it was complete.
   */ _recordAppliedConfig = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether an update's `dataProvider` value is the configuration the plugin already runs with: the same
   * object, as complete as when it was recorded. While passive, the owner's context change re-applies the plugin
   * as before.
   *
   * @param {*} value The `dataProvider` value of the update.
   * @returns {boolean}
   */ _runsAppliedConfig = /*#__PURE__*/ new WeakSet(), /**
   * Brings the driven plugins in line with the view a context change has just shown (the steps after `callback`
   * in `_runContextChange()`). Does nothing once the grid is destroyed: a listener the owner fires inside the
   * change can destroy it, and every step reads the instance.
   */ _syncAfterContextChange = /*#__PURE__*/ new WeakSet(), /**
   * Raw `dataProvider` setting (config object only).
   *
   * @returns {object|undefined}
   */ _getConfig = /*#__PURE__*/ new WeakSet(), /**
   * `rowId` from config (string path or function).
   *
   * @returns {string|Function|undefined|null}
   */ _getRowIdOption = /*#__PURE__*/ new WeakSet(), /**
   * @returns {Function|undefined}
   */ _getFetchFn = /*#__PURE__*/ new WeakSet(), /**
   * @returns {Function|undefined}
   */ _getOnRowsCreate = /*#__PURE__*/ new WeakSet(), /**
   * Whether `createRows()` refetches after a successful `onRowsCreate`. Reads the raw config of the create's
   * binding (in the default context, the current `dataProvider` object, so it follows `updateSettings()`: a
   * key omitted later means "default" again). Any value other than `false` means refetch; a non-boolean value is
   * warned about by `BasePlugin#updatePluginSettings`.
   *
   * @param {object|null} binding The binding the create refetches for.
   * @returns {boolean}
   */ _shouldRefetchAfterCreate = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the binding a queued mutation's follow-up work runs for. A mutation of an owner's context keeps the
   * binding captured when it was queued, so its callbacks and its refetch serve the context it was made in even
   * when another context is shown by the time it runs. In the default context (`null`) there is only one grid, and
   * the binding is read when the work runs, so a `dataProvider` changed in between applies, as it always did. A
   * default-context mutation whose work runs once an owner shows a context of its own keeps its queued binding,
   * which is dropped (`#isDropped()`): its refetch and its revert would otherwise land on the owner's view.
   *
   * @param {object|null} queued The binding captured when the mutation was queued.
   * @returns {object|null} `null` when no `dataProvider` applies.
   */ _mutationTarget = /*#__PURE__*/ new WeakSet(), /**
   * Refetches for a mutation's binding. Like {@link DataProvider#fetchData}, it only renders when no
   * `dataProvider` applies. A visible binding's failure still rejects (callers revert on it); the failure of a
   * binding whose context is no longer shown resolves `null`.
   *
   * @param {object|null} binding The binding to refetch for.
   * @param {object} overrides Partial query overrides, as in {@link DataProvider#fetchData}.
   * @returns {Promise<{ rows: Array<*>, totalRows: number }|null>}
   */ _refetchFor = /*#__PURE__*/ new WeakSet(), /**
   * Returns the query of the running fetch of a binding's context, so a refetch that follows a save keeps the page,
   * sort, and filters the user asked for and that have not landed yet. `#queryParameters` (or, for a context that is
   * not shown, the owner's latest response) still holds the previous ones until that fetch succeeds, and the refetch
   * aborts it. The query is a snapshot, so a key a `beforeDataProviderFetch` listener added to the params is not
   * carried into the refetch.
   *
   * @param {object} binding The request binding.
   * @returns {object|undefined} `undefined` when no fetch of the binding's context is running.
   */ _pendingQueryFor = /*#__PURE__*/ new WeakSet(), /**
   * Captures what a request started now is for.
   *
   * @returns {object|null} `null` when no `dataProvider` applies.
   */ _currentBinding = /*#__PURE__*/ new WeakSet(), /**
   * Asks the context owner which context the grid shows.
   *
   * @returns {object|null} `null` without an owner.
   */ _currentContext = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid shows the context a binding was captured for. A binding that was dropped never is. The
   * default context (`null`) is otherwise always shown, as it always was for a grid without an owner. An owner's
   * context is shown while the plugin is enabled and the owner reports it as current.
   *
   * @param {object} binding The request binding.
   * @returns {boolean}
   */ _isVisible = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the work of a binding is dropped: its context was released through `_releaseContext()`, or it
   * belongs to the default context while an owner shows a context of its own (a request made before the owner
   * appeared, for example a save of a plain grid still pending when SheetsBar is enabled).
   *
   * @param {object} binding The request binding.
   * @returns {boolean}
   */ _isDropped = /*#__PURE__*/ new WeakSet(), /**
   * Returns the query a refetch for a binding starts from: the current query while its context is shown, otherwise
   * the query of the latest response the owner keeps for that context, or the query the binding was made with when
   * it keeps none.
   *
   * @param {object} binding The request binding.
   * @returns {object}
   */ _queryFor = /*#__PURE__*/ new WeakSet(), /**
   * Returns the latest response the owner keeps for a binding's context, or `null` when it keeps none.
   *
   * @param {object} binding The request binding.
   * @returns {object|null}
   */ _latestResultFor = /*#__PURE__*/ new WeakSet(), /**
   * Makes the query of the current context's running fetch the current query, so the page, sort, and filters the
   * plugin reports match the rows that fetch will load.
   */ _adoptPendingQuery = /*#__PURE__*/ new WeakSet(), _fetchFor = /*#__PURE__*/ new WeakSet(), /**
   * Applies a successful response. While the binding's context is shown, the rows go through `loadData()` and
   * {@link Hooks#afterDataProviderFetch} fires; the payload is built after `loadData()`, as it always was, because a
   * grid without `columns` maps a `prop` to a column through the loaded rows' schema. For an owner's context the
   * context's fetch error notifications are hidden, and the normalized response goes to the owner first, so a hook
   * listener cannot change what the owner keeps. For a context
   * that is not shown, the normalized response goes to the context owner, and nothing else happens.
   *
   * @param {object} binding What the fetch was for.
   * @param {object} result The `fetchRows` result.
   * @param {Array} rows The normalized rows.
   * @param {number} totalRows The normalized row total.
   * @param {object} persistedParams The query the rows answer.
   * @param {boolean} [followsSave=false] Whether the response answers the refetch that follows a save.
   */ _applyFetchResult = /*#__PURE__*/ new WeakSet(), /**
   * Runs {@link Hooks#afterDataProviderFetch} with `#isApplyingResponse` set. The query parameters must already
   * describe the response by then: the page-size handler compares Pagination's sync against them.
   *
   * @param {object} payload The hook payload.
   */ _runAfterDataProviderFetch = /*#__PURE__*/ new WeakSet(), /**
   * Builds the {@link Hooks#afterDataProviderFetch} payload: the `fetchRows` result with the normalized rows and
   * total, the query they answer, and the ColumnSorting and Filters states matching that query.
   *
   * @param {object} result The `fetchRows` result.
   * @param {Array} rows The rows the payload carries.
   * @param {number} totalRows The row total.
   * @param {object} persistedParams The query the rows answer.
   * @returns {object}
   */ _buildFetchResult = /*#__PURE__*/ new WeakSet(), /**
   * Aborts the fetch in flight for one context. A newer fetch of that context supersedes it with an `AbortError`
   * reason; disabling the plugin, destroying it, and releasing a context abort without one, as they always did.
   *
   * @param {object|null} context The context.
   * @param {Error} [reason] The abort reason.
   */ _abortFetchesFor = /*#__PURE__*/ new WeakSet(), /**
   * Aborts the fetch in flight for one context, without a reason, and syncs EmptyDataState's loading overlay
   * with what is still loading: an aborted fetch fires no hook that would hide the overlay.
   *
   * @param {object|null} context The context.
   */ _abortFetchesAndSyncLoading = /*#__PURE__*/ new WeakSet(), /**
   * Syncs EmptyDataState's loading overlay with what is still loading for the context shown.
   */ _syncLoading = /*#__PURE__*/ new WeakSet(), /**
   * Syncs the loading overlay after a fetch for a binding ended without a response or an error: a listener canceled
   * it, or it was aborted. Those endings fire no {@link Hooks#afterDataProviderFetch} and no
   * {@link Hooks#afterDataProviderFetchError}, and the overlay its {@link Hooks#beforeDataProviderFetch} raised
   * stayed up for good. A fetch whose context is not shown never raised it. A newer fetch that replaced this one
   * keeps it up, because `isFetching()` answers for the newer one. Does nothing once the plugin was destroyed.
   *
   * @param {object} binding What the fetch was for.
   */ _syncLoadingIfShown = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a fetch about to start for a context skips the loading state. A fetch asked to skip it
   * still counts as loading when it supersedes a fetch of the same context that was loading: the overlay
   * that fetch raised stays up until the successor lands, which is the only one left to clear it. Without
   * that, the superseded fetch's abort synced the overlay with an `isFetching()` that ignored the silent
   * successor, and a sort or a save made during a load uncovered the grid while its refetch still ran.
   *
   * @param {object|null} context The context of the fetch.
   * @param {boolean} requested Whether the caller asked to skip the loading state.
   * @returns {boolean}
   */ _resolveSkipLoading = /*#__PURE__*/ new WeakSet(), /**
   * Aborts every fetch in flight, without a reason, the way destroying the plugin always did.
   */ _abortAllFetches = /*#__PURE__*/ new WeakSet(), /**
   * Forgets a finished fetch, unless a newer one for the same context already replaced it.
   *
   * @param {object|null} context The context.
   * @param {AbortController} controller The finished fetch's controller.
   */ _releaseInFlight = /*#__PURE__*/ new WeakSet(), /**
   * Creates the reason a superseded fetch is aborted with.
   *
   * @returns {Error}
   */ _createAbortReason = /*#__PURE__*/ new WeakSet(), /**
   * Answers a filter change made inside `_runWithoutFetching()`, without fetching. Clearing the
   * conditions runs locally. Applying them is canceled: the rows come from the server, and a client-side pass
   * could trim them differently from `fetchRows`.
   *
   * @param {Array} conditionsStack The filter conditions about to be applied.
   * @returns {boolean|undefined} `false` for a non-empty stack.
   */ _answerPassiveFilter = /*#__PURE__*/ new WeakSet(), /**
   * Answers a sort change made inside `_runWithoutFetching()`, without fetching. A clear only
   * resets ColumnSorting's sort state: the rows are in the order the server gave them, and a local clearing pass
   * would read a pre-sort index cache that ColumnSorting never builds for a server-driven sort (it throws when the
   * sort state came from a fetch that has not landed yet). Applying a sort is canceled, because a client-side pass
   * could order the rows differently from `fetchRows`.
   *
   * @param {Array} destinationSortConfigs The sort configs about to be applied.
   * @returns {boolean} Always `false`.
   */ _answerPassiveSort = /*#__PURE__*/ new WeakSet(), /**
   * @param {object} [config] The `dataProvider` config to read; the current one by default.
   * @returns {Function|undefined}
   */ _getOnRowsUpdate = /*#__PURE__*/ new WeakSet(), /**
   * @returns {Function|undefined}
   */ _getOnRowsRemove = /*#__PURE__*/ new WeakSet(), /**
   * @param {DataProviderQueryParameters} p Query parameters object.
   * @returns {DataProviderQueryParameters} Snapshot safe for comparisons and external use (`sort` and `filters` cloned when non-null).
   */ _snapshotQueryParameters = /*#__PURE__*/ new WeakSet(), /**
   * Fills `#queryParameters` from Pagination, ColumnSorting, and (when `fetchRows` exists) Filters so `fetchRows`
   * matches plugin UI state after enable or before a server-driven refetch.
   * Assigns a new object rather than writing into the current one, so an open fetch-error toast can tell that the
   * query changed since its failure (see `#showDataProviderRequestErrorNotification()`).
   *
   * @returns {void}
   */ _applyQueryParametersFromPlugins = /*#__PURE__*/ new WeakSet(), /**
   * Merges overrides into a base query (`#queryParameters` by default) and normalizes sort / page for `fetchRows`.
   *
   * @param {object} overrides Partial query overrides (subset of `DataProviderQueryParameters` keys).
   * @param {DataProviderQueryParameters} [base] The query the overrides apply to.
   * @returns {DataProviderQueryParameters} Query parameters object for `fetchRows`.
   */ _mergeAndNormalizeFetchParams = /*#__PURE__*/ new WeakSet(), /**
   * @param {object} params Query parameters for the aborted `fetchRows` call.
   * @param {Error|undefined} reason `AbortError` (or subclass) when `fetchRows` rejected; omit the argument when the promise settled after superseding.
   * @returns {void}
   */ _runAfterDataProviderFetchAbort = /*#__PURE__*/ new WeakSet(), /**
   * Appends a mutation onto the queue so concurrent CRUD runs sequentially.
   *
   * @param {function(): Promise<void>} fn Async work for one mutation.
   * @returns {Promise<void>}
   */ _enqueueMutation = /*#__PURE__*/ new WeakSet(), /**
   * Shows an error toast in the {@link Options#notification} plugin when it is enabled.
   * For `fetch` failures only, the toast includes a primary **Refetch** action (`duration: 0` until dismissed) that hides the
   * toast and calls `#fetchDataSilently()` with the failed query, or with the current query once the grid has moved on.
   * The failed query is needed because `#queryParameters` changes only after a successful fetch, so a failed page or
   * page-size change would otherwise reload the previous state. Every write to `#queryParameters` assigns a new object
   * (a successful fetch, `disablePlugin()`, and the sort and filter changes made before they fetch), so when it is no
   * longer the object seen at failure time, the user has requested something newer and Refetch reloads that instead.
   *
   * @param {'fetch'|'create'|'update'|'remove'} kind Which request failed.
   * @param {Error|*} err Rejection reason from the user callback or `fetchRows`.
   * @param {DataProviderQueryParameters} [failedQuery] Query parameters of the failed `fetchRows` call (`fetch` only).
   * @returns {void}
   */ _showDataProviderRequestErrorNotification = /*#__PURE__*/ new WeakSet(), /**
   * Hides the error notifications still on screen for a view the grid no longer shows, and hands their failures back
   * to the owner, which shows them again once that view is shown again (the owner keeps them only for a view it
   * does not show): the latest fetch failure of each such view, and every create, update, or remove failure. A
   * Refetch action fetches the view the grid shows, so leaving one on screen would let it fetch the next view and
   * lose the failure it reports, and a mutation failure left on screen would describe the next view.
   */ _detachErrorToasts = /*#__PURE__*/ new WeakSet(), /**
   * Hides the error notifications of a context: only its fetch error notifications once a fetch for it succeeded,
   * so none of them is handed back to the owner as a failure on the next context change, or every one of them when
   * the context is dropped.
   *
   * @param {object} context The context.
   * @param {boolean} [fetchOnly=false] Whether to hide only the fetch error notifications.
   */ _hideErrorToastsFor = /*#__PURE__*/ new WeakSet(), /**
   * Derives the query parameters again after the owner changed the view, from the Pagination, ColumnSorting, and
   * Filters states the change left behind (the new view's own, since restoring its sort and filters runs passively).
   * A view the owner keeps no response for puts Pagination back on the configured `initialPage` and `pageSize`
   * first, and its query takes that `initialPage` even while the pager, which counts the rows the grid holds until
   * a response gives a total, shows a lower page, so its first fetch asks for them, as the grid's own first fetch
   * does. A fetch still running for the new
   * context keeps its own query. A replayed response sets its own query afterwards.
   */ _rederiveQuery = /*#__PURE__*/ new WeakSet(), /**
   * Calls `onRowsUpdate`, success/error hooks, then re-fetches or re-renders, all for the binding the update was
   * queued for. A visible binding's refetch keeps rejecting, so `query/crud.ts` reverts the optimistic values.
   * The revert only ever touches the grid while the update's context is shown: for another context it reloads
   * that context from the server instead, so the cells on screen are never overwritten. Once the grid is
   * destroyed, an update that has not reached `onRowsUpdate` is skipped and one that is running settles without
   * hooks, reverts, or renders.
   *
   * @param {object|null} binding The binding captured when the update was queued.
   * @param {object[]} rowPayloads Per-row `{ id, changes, rowData }` payloads.
   * @param {object} [options] Optional flags.
   * @param {function(): void} [options.revertOptimistic] Restores previous cell values when the request fails.
   * @returns {Promise<void>}
   */ _commitRowsUpdate = /*#__PURE__*/ new WeakSet(), /**
   * Reports a failed request. A request whose context the grid shows gets the error notification. For a context the
   * grid does not show, the failure goes to the context owner instead, which shows the notification once that
   * context is shown again; a dropped request reports nothing (its hooks and console log already fired).
   *
   * @param {string} kind Which request failed.
   * @param {*} err The rejection reason.
   * @param {object|null} binding The request's binding.
   * @param {DataProviderQueryParameters} [failedQuery] Query parameters of the failed `fetchRows` call (`fetch` only),
   * which the notification's Refetch action retries.
   */ _notifyRequestError = /*#__PURE__*/ new WeakSet(), /**
   * Undoes a failed update's optimistic values. While the update's context is shown (always, without an owner)
   * the cells are reverted in place. Another context's cells are not the grid's any more, so that context is
   * reloaded from the server instead. After `destroy()` nothing is reverted.
   *
   * @param {object|null} binding The update's binding.
   * @param {function(): void} revert Restores the previous cell values in the grid.
   */ _revertUpdateFor = /*#__PURE__*/ new WeakSet(), /**
   * Queues create/remove (or similar) server calls with before/after mutation hooks. Once the grid is destroyed, a
   * mutation that has not started yet is skipped and one that is running settles without firing hooks.
   *
   * @param {object} binding The binding captured when the mutation was queued.
   * @param {string} operation `'create'` or `'remove'`.
   * @param {object} payload Hook payload (`{ rowsCreate }` or `{ rowsRemove }`).
   * @param {function(): Promise<*>} userPromiseFn Server callback invocation.
   * @param {function(): Promise<void>|void} onSuccess Runs after success (e.g. `fetchData`).
   * @returns {Promise<void>}
   */ _queueCrud = /*#__PURE__*/ new WeakSet(), /**
   * Runs {@link DataProvider#fetchData} for internal fire-and-forget refetches (initial load, `updatePlugin`, sort, filter, and the
   * Refetch notification action). {@link DataProvider#fetchData} already surfaces the failure – it fires
   * {@link Hooks#afterDataProviderFetchError} and shows the error notification – before rethrowing for its public callers,
   * so here the rejection is only logged and settled. Without this, `fetchRows` failures reach the page as
   * `unhandledrejection` events.
   *
   * @param {object} [overrides] Partial query overrides passed to {@link DataProvider#fetchData}.
   * @returns {Promise<{ rows: Array<*>, totalRows: number }|null>} Resolves to `null` when the fetch fails.
   */ _fetchDataSilently = /*#__PURE__*/ new WeakSet(), _onHasExternalDataSource = /*#__PURE__*/ new WeakMap(), _onAfterPageChangeExternalPagination = /*#__PURE__*/ new WeakMap(), _onAfterPageSizeChangeExternalPagination = /*#__PURE__*/ new WeakMap(), _onBeforeFilter = /*#__PURE__*/ new WeakMap(), _onBeforeColumnSort = /*#__PURE__*/ new WeakMap(), _onAfterUpdateSettings = /*#__PURE__*/ new WeakMap(), _onAfterSetData = /*#__PURE__*/ new WeakMap(), _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), _onDroppedChanges = /*#__PURE__*/ new WeakMap(), _onAfterNotificationHide = /*#__PURE__*/ new WeakMap(), _onModifyRowHeader = /*#__PURE__*/ new WeakMap(), _onBeforeUndoStackChange = /*#__PURE__*/ new WeakMap(), _onAfterChangeForServerUpdate = /*#__PURE__*/ new WeakMap(), _onBeforeAlter = /*#__PURE__*/ new WeakMap();
/**
 * @plugin DataProvider
 * @class DataProvider
 *
 * @description
 * A truthy {@link Options#dataProvider} value enables this plugin. Each key (`rowId`, `fetchRows`, `onRowsCreate`, `onRowsUpdate`, `onRowsRemove`, and the optional `refetchAfterCreate`) is validated like other plugin options.
 * When the object is a **complete** server-backed configuration (the five required keys `rowId`, `fetchRows`, `onRowsCreate`, `onRowsUpdate`, and `onRowsRemove` present and valid; `refetchAfterCreate` is optional), Handsontable loads rows via `fetchRows`, runs mutations through the callbacks, and the {@link Hooks#hasExternalDataSource} hook returns `true` so plugins such as Filters and Pagination can treat the grid as server-driven.
 * If required callbacks are missing or invalid, `fetchRows` and the affected mutation paths no-op until the configuration is valid.
 * Valid edits apply to the grid immediately; if `onRowsUpdate` fails, if validation fails later, or if `beforeRowsMutation` cancels, those cells revert to their previous values.
 * After a successful `onRowsCreate`, the plugin refetches the current query; set `refetchAfterCreate: false` to skip that refetch and apply the server response yourself. The refetch still runs when another `fetchRows` request is in flight at that moment, so its late response cannot drop the rows you applied.
 * When the {@link Options#notification} plugin is enabled, failed `fetchRows`, `onRowsCreate`, `onRowsUpdate`, or `onRowsRemove` requests (including a refetch after a successful mutation) show an error notification toast with the same translated titles and description text as before.
 *
 * If `trimRows`, `manualRowMove`, `manualColumnMove`, or `multiColumnSorting` is enabled, the DataProvider plugin does not enable. Handsontable logs a console warning when you still set a complete `dataProvider` configuration.
 * Use {@link Options#columnSorting} for server-driven sort (single column). Query `sort` uses `prop` (column data key).
 *
 * With the {@link SheetsBar} plugin, declare `dataProvider` in the `settings` of each sheet that loads from a server.
 * Each sheet keeps its own requests: a response or a failure that settles after you switched to another sheet never
 * touches the sheet you see.
 */ export class DataProvider extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the setting keys that trigger a plugin update when changed via `updateSettings`. Besides its own key,
   * the settings of the plugins the query reads: re-applying one of them resets the page, sort, or filters, so the
   * query has to be read again and the rows fetched for it. The framework wrappers pass only the settings that
   * changed, so such a setting usually arrives without `dataProvider`.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            ...QUERY_PLUGIN_SETTING_KEYS
        ];
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return DEFAULT_SETTINGS;
    }
    /**
   * Returns validator functions for each plugin setting to verify their values are valid before applying them.
   */ static get SETTINGS_VALIDATORS() {
        return SETTINGS_VALIDATORS;
    }
    /**
   * Check if the plugin is enabled in the handsontable settings.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin, syncs query parameters from Pagination, ColumnSorting, and Filters, and registers hooks.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        _class_private_method_get(this, _applyQueryParametersFromPlugins, applyQueryParametersFromPlugins).call(this);
        _class_private_method_get(this, _adoptPendingQuery, adoptPendingQuery).call(this);
        this.addHook('hasExternalDataSource', _class_private_field_get(this, _onHasExternalDataSource));
        this.addHook('modifyRowHeader', _class_private_field_get(this, _onModifyRowHeader));
        this.addHook('beforeColumnSort', _class_private_field_get(this, _onBeforeColumnSort));
        this.addHook('beforeUndoStackChange', _class_private_field_get(this, _onBeforeUndoStackChange));
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChangeForServerUpdate));
        this.addHook('beforeAlter', _class_private_field_get(this, _onBeforeAlter));
        this.addHook('afterPageChange', _class_private_field_get(this, _onAfterPageChangeExternalPagination));
        this.addHook('afterPageSizeChange', _class_private_field_get(this, _onAfterPageSizeChangeExternalPagination));
        this.addHook('beforeFilter', _class_private_field_get(this, _onBeforeFilter));
        this.addHook('afterNotificationHide', _class_private_field_get(this, _onAfterNotificationHide));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _onAfterUpdateSettings), 1);
        this.addHook('afterSetDataAtCell', _class_private_field_get(this, _onAfterSetData));
        this.addHook('afterSetDataAtRowProp', _class_private_field_get(this, _onAfterSetData));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        this.hot._addDroppedChangesListener(_class_private_field_get(this, _onDroppedChanges));
        _class_private_field_set(this, _fetchOwed, !_class_private_field_get(this, _isPassive));
        super.enablePlugin();
    }
    /**
   * Re-applies settings and refetches when the instance is already initialized. Two payloads leave the
   * configuration in place: one whose `dataProvider` is no longer the grid's (an earlier `afterUpdateSettings`
   * listener replaced it with a nested `updateSettings()` call, which already re-applied the plugin), and one that
   * sends the `dataProvider` object whose rows the plugin already fetched, which would otherwise abort the running
   * fetch and refetch the same rows. A payload that also re-applies a plugin the query reads (Pagination,
   * ColumnSorting, Filters, or `columns`, which clears the sort) runs the full cycle, because that plugin's state
   * was reset and the query has to be read from it again.
   *
   * @param {object} [newSettings] The settings passed to `updateSettings()`.
   */ updatePlugin(newSettings) {
        if (newSettings && hasOwnProperty(newSettings, PLUGIN_KEY)) {
            const value = newSettings[PLUGIN_KEY];
            if (value !== this.hot.getSettings()[PLUGIN_KEY]) {
                super.updatePlugin();
                return;
            }
            if (_class_private_method_get(this, _runsAppliedConfig, runsAppliedConfig).call(this, value) && !QUERY_PLUGIN_SETTING_KEYS.some((key)=>hasOwnProperty(newSettings, key))) {
                super.updatePlugin();
                return;
            }
        }
        _class_private_method_get(this, _disable, disable).call(this, false);
        this.enablePlugin();
        // The ready step starts the fetch once the call returns. While core applies the settings ahead of their
        // data, `onDataReady()` starts it, on a grid already drawn; on one still being built the step does.
        if (!_class_private_field_get(this, _isPassive) && this.isDataWorkDeferred() && this.deferDataWork()) {
            _class_private_field_set(this, _fetchOwed, false);
        }
        _class_private_method_get(this, _recordAppliedConfig, recordAppliedConfig).call(this);
        super.updatePlugin();
    }
    /**
   * Starts the fetch an update left for this step. Core's `_applySettingsAndData()` applies settings
   * ahead of their data, and `fetchRows` is called as soon as a fetch starts, so a fetch started then
   * would run before the call has loaded its data.
   *
   * @private
   */ onDataReady() {
        if (this.takeDeferredDataWork() && !_class_private_field_get(this, _isPassive)) {
            _class_private_field_set(this, _fetchOwed, false);
            _class_private_method_get(this, _recordAppliedConfig, recordAppliedConfig).call(this);
            void _class_private_method_get(this, _fetchDataSilently, fetchDataSilently).call(this);
        }
    }
    /**
   * Starts the fetch of an enable or update. Core runs it once the call returns, when the grid exists: at init
   * before the `init` hook, and on a live grid before the render that ends the call. An enable or update made
   * inside `_runWithoutFetching()` owes no fetch, even when the step runs after that scope has ended.
   *
   * @private
   */ onGridReady() {
        if (!_class_private_field_get(this, _fetchOwed)) {
            return;
        }
        _class_private_field_set(this, _fetchOwed, false);
        if (!_class_private_field_get(this, _isPassive)) {
            _class_private_method_get(this, _recordAppliedConfig, recordAppliedConfig).call(this);
            void _class_private_method_get(this, _fetchDataSilently, fetchDataSilently).call(this);
        }
    }
    /**
   * Disables the plugin, aborts the fetch the grid is waiting for, and resets query state. With the
   * {@link SheetsBar} plugin, fetches of the sheets you do not see keep running.
   * Hook listeners registered with `addHook` are removed by `super.disablePlugin()` via `clearHooks()`.
   * The constructor registers {@link Hooks#hasExternalDataSource} for the period before the first `enablePlugin()`;
   * `enablePlugin()` registers it again so it survives each `updatePlugin()` cycle.
   */ disablePlugin() {
        _class_private_method_get(this, _disable, disable).call(this, true);
    }
    /**
   * @returns {DataProviderQueryParameters} Copy of current query parameters (`sort` and `filters` are cloned when non-null).
   */ getQueryParameters() {
        return _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, _class_private_field_get(this, _queryParameters));
    }
    /**
   * @param {number} visualRow Visual row index.
   * @returns {*} Row id from `rowId` option, or undefined.
   */ getRowId(visualRow) {
        return getRowIdByVisualRow(this.hot, _class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this), visualRow);
    }
    /**
   * Fetches rows from `fetchRows` with current or overridden query parameters. With the {@link SheetsBar} plugin, it
   * fetches the sheet you see.
   *
   * @param {object} [overrides] Partial query overrides (e.g. `{ page: 2 }`, `{ pageSize: 20, page: 1 }`, `{ sort }`, `{ filters }`).
   * Pass `{ skipLoading: true }` to mark internal refetches (for example sort or CRUD); {@link Hooks#beforeDataProviderFetch} receives it, and it is not passed to `fetchRows`.
   * Numeric `page` is clamped to at least 1.
   * When the response `totalRows` implies fewer pages than the requested `page`, fetches again at the last valid page without applying the out-of-range result (avoids redundant `afterPageChange` loads and aborted duplicate requests after row removal on the last page).
   * @returns {Promise<{ rows: Array<*>, totalRows: number }|null>}
   *
   * @fires Hooks#afterDataProviderFetch when data loads.
   * @fires Hooks#afterDataProviderFetchError when `fetchRows` throws a non-abort error.
   * @fires Hooks#afterDataProviderFetchAbort when the request is superseded, aborted, or ends with `AbortError`.
   */ async fetchData(overrides = {}) {
        const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
        if (!binding) {
            this.hot.render();
            return null;
        }
        return _class_private_method_get(this, _fetchFor, fetchFor).call(this, binding, overrides);
    }
    /**
   * Server create via `onRowsCreate`. Use `rowsAmount` to insert more than one row in one call.
   * After a successful `onRowsCreate`, refetches the current query unless `refetchAfterCreate` is `false`;
   * {@link Hooks#afterRowsMutation} fires in both cases. With the refetch off, a `fetchRows` request that is
   * still in flight when the create finishes (a sort or filter change made just before) would otherwise resolve
   * later and `loadData()` the rows `onRowsCreate` applied out of the grid, so that one case refetches anyway
   * (superseding the pending request, which fires {@link Hooks#afterDataProviderFetchAbort}). With the
   * {@link SheetsBar} plugin, a create that finishes while its sheet is not shown refetches that sheet anyway too:
   * the grid shows another sheet then, so `onRowsCreate` has no grid to apply the rows to.
   *
   * @param {object} [options] `position`, `referenceRowId`, `rowsAmount`.
   * @returns {Promise<void>}
   */ async createRows(options = {}) {
        const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
        const onRowsCreate = binding?.config.onRowsCreate;
        if (!binding || !isFunction(onRowsCreate)) {
            return;
        }
        const rowsCreatePayload = {
            position: options.position ?? 'below',
            referenceRowId: options.referenceRowId,
            rowsAmount: options.rowsAmount ?? 1
        };
        const payload = {
            rowsCreate: rowsCreatePayload
        };
        return _class_private_method_get(this, _queueCrud, queueCrud1).call(this, binding, 'create', payload, ()=>Promise.resolve(onRowsCreate(rowsCreatePayload)), async ()=>{
            const target = _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding);
            const isShown = target === null || _class_private_method_get(this, _isVisible, isVisible).call(this, target);
            if (!_class_private_method_get(this, _shouldRefetchAfterCreate, shouldRefetchAfterCreate).call(this, target) && !_class_private_field_get(this, _inFlight).has(target?.context ?? null) && isShown) {
                return;
            }
            await _class_private_method_get(this, _refetchFor, refetchFor).call(this, target, {
                skipLoading: true
            });
        });
    }
    /**
   * Server remove via `onRowsRemove`. Pass one row id or an array of ids.
   *
   * After a successful `onRowsRemove`, refetches from the server. When the remove clears every row currently
   * loaded (typical when emptying the last page) and the current page is greater than 1, loads the previous page
   * in one request. Otherwise refetches the current page, then loads the previous page when that response is empty
   * and the current page is still greater than 1.
   *
   * @param {Array<*>|*} rowIds Row id or ids.
   * @returns {Promise<void>}
   * @throws {Error} When any id is `null` or `undefined`.
   */ async removeRows(rowIds) {
        const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
        const onRowsRemove = binding?.config.onRowsRemove;
        if (!binding || !isFunction(onRowsRemove)) {
            return;
        }
        const ids = Array.isArray(rowIds) ? rowIds : [
            rowIds
        ];
        ids.forEach((id)=>{
            if (isMissingRowId(id)) {
                throwWithCause(DATA_PROVIDER_ERROR_REMOVE_ROWS_MISSING_ID);
            }
        });
        const payload = {
            rowsRemove: ids
        };
        const rowsLoadedAtQueue = this.hot.countRows();
        return _class_private_method_get(this, _queueCrud, queueCrud1).call(this, binding, 'remove', payload, ()=>onRowsRemove(ids), async ()=>{
            const target = _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding);
            if (!this.hot || target !== null && _class_private_method_get(this, _isDropped, isDropped).call(this, target)) {
                return;
            }
            const offScreen = target !== null && !_class_private_method_get(this, _isVisible, isVisible).call(this, target);
            const latest = offScreen ? _class_private_method_get(this, _latestResultFor, latestResultFor).call(this, target) : null;
            const shownPage = target === null ? _class_private_field_get(this, _queryParameters).page : _class_private_method_get(this, _queryFor, queryFor).call(this, target).page;
            const pendingPage = target === null ? undefined : _class_private_method_get(this, _pendingQueryFor, pendingQueryFor).call(this, target)?.page;
            const pageBeforeFetch = pendingPage ?? shownPage;
            const rowsLoaded = offScreen ? latest?.rows.length ?? rowsLoadedAtQueue : this.hot.countRows();
            const removesEveryLoadedRow = ids.length >= rowsLoaded && rowsLoaded >= 1;
            if (removesEveryLoadedRow && pageBeforeFetch > 1 && pageBeforeFetch === shownPage) {
                await _class_private_method_get(this, _refetchFor, refetchFor).call(this, target, {
                    page: pageBeforeFetch - 1,
                    skipLoading: true
                });
                return;
            }
            const result = await _class_private_method_get(this, _refetchFor, refetchFor).call(this, target, {
                skipLoading: true
            });
            if (result?.rows.length === 0 && pageBeforeFetch > 1) {
                await _class_private_method_get(this, _refetchFor, refetchFor).call(this, target, {
                    page: pageBeforeFetch - 1,
                    skipLoading: true
                });
            }
        });
    }
    /**
   * Server update via `onRowsUpdate`. Pass an array of `{ id, changes, rowData? }` (same shape as `onRowsUpdate`).
   *
   * @param {object[]} rows Row update payloads (one or more).
   * @returns {Promise<void>}
   * @throws {Error} When any payload omits `id` or `id` is `null`.
   */ async updateRows(rows) {
        if (!isFunction(_class_private_method_get(this, _getOnRowsUpdate, getOnRowsUpdate).call(this)) || !Array.isArray(rows) || rows.length === 0) {
            return;
        }
        rows.forEach((p)=>{
            if (isMissingRowId(p.id)) {
                throwWithCause(DATA_PROVIDER_ERROR_UPDATE_ROWS_MISSING_ID);
            }
        });
        const rowPayloads = buildManualUpdateRowPayloads(this.hot, _class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this), rows);
        const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
        return _class_private_method_get(this, _enqueueMutation, enqueueMutation1).call(this, ()=>{
            if (!this.hot) {
                return;
            }
            return runManualUpdateRowsMutation(this.hot, {
                getRowIdOption: ()=>_class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this),
                commitRowsUpdate: (payloads)=>_class_private_method_get(this, _commitRowsUpdate, commitRowsUpdate).call(this, binding, payloads)
            }, rowPayloads);
        });
    }
    /**
   * Tells whether the grid is waiting for a `fetchRows` response that shows the loading overlay. A fetch that passes
   * `skipLoading: true` does not count. The answer is already `false` inside the {@link Hooks#afterDataProviderFetch},
   * {@link Hooks#afterDataProviderFetchError}, and {@link Hooks#afterDataProviderFetchAbort} listeners of the fetch
   * that settled, unless another fetch has started in the meantime. With the sheets bar, it answers for the sheet
   * you see.
   *
   * @returns {boolean}
   */ isFetching() {
        const entry = _class_private_field_get(this, _inFlight).get(_class_private_method_get(this, _currentContext, currentContext).call(this));
        return entry !== undefined && !entry.skipLoading && _class_private_method_get(this, _isVisible, isVisible).call(this, entry.binding);
    }
    /**
   * Registers the plugin that names the context the grid shows (SheetsBar), or removes it with `null`. Internal:
   * part of the context owner contract described in the plugin's `AGENTS.md`; not public API.
   *
   * @private
   * @param {object|null} owner The context owner.
   */ _setContextOwner(owner) {
        _class_private_field_set(this, _contextOwner, owner);
    }
    /**
   * Drops a context for good: aborts its running `fetchRows` request, which fires
   * {@link Hooks#afterDataProviderFetchAbort} only, and drops the work still queued for it. A queued mutation still
   * calls its callback and fires its mutation hooks, and its failure is still logged, but its refetch, its cell
   * revert, and the report to the owner are skipped. The default context, `null`, is never dropped: releasing it
   * only aborts its running request. EmptyDataState's loading overlay is synced afterwards, since an aborted fetch
   * fires no hook that would hide it. The error notifications of a dropped context are hidden, since a Refetch action
   * could no longer fetch it and the failures describe a view that is gone. Internal: part of the context owner
   * contract; not public API.
   *
   * @private
   * @param {object|null} context The context to drop.
   */ _releaseContext(context) {
        if (context !== null) {
            _class_private_field_get(this, _releasedContexts).add(context);
            _class_private_method_get(this, _hideErrorToastsFor, hideErrorToastsFor).call(this, context);
        }
        _class_private_method_get(this, _abortFetchesAndSyncLoading, abortFetchesAndSyncLoading).call(this, context);
    }
    /**
   * Runs `callback` while the plugin stays passive, and returns what it returns. While the callback runs:
   *
   * - an `updateSettings()` call that changes `dataProvider` applies the new configuration without aborting any
   * running `fetchRows` request and without refetching, and disabling the plugin aborts nothing;
   * - a ColumnSorting or Filters change is not sent to the server: applying a sort or a filter is canceled (the rows
   * come from the server, and a local pass could disagree with `fetchRows`), while clearing them runs locally
   * (clearing the sort only resets ColumnSorting's sort state, and the rows keep the order the server gave them);
   * - an explicit `fetchData()` call still fetches.
   *
   * When the plugin is enabled inside the callback while a `fetchRows` request of the current context is still
   * running, that request's query parameters become the current ones. The passive state ends when the callback
   * returns or throws; an async callback therefore leaves it at its first `await`, so pass synchronous work only.
   * Calls nest. Internal: part of the context owner contract; not public API.
   *
   * @private
   * @param {Function} callback The synchronous work to run.
   * @returns {*} The value `callback` returns.
   */ _runWithoutFetching(callback) {
        const wasPassive = _class_private_field_get(this, _isPassive);
        _class_private_field_set(this, _isPassive, true);
        try {
            return callback();
        } finally{
            _class_private_field_set(this, _isPassive, wasPassive);
        }
    }
    /**
   * Runs the owner's change of the view the grid shows, `callback`, inside `_runWithoutFetching()`, and brings the
   * per-view state of the plugins this plugin drives in line with it, since no DataProvider hook fires while a
   * view changes:
   *
   * - before `callback`, Pagination forgets the server row total, which described the view being left;
   * - after `callback` (also when it throws), the error notifications still on screen for the view that was left are
   * hidden and their failures handed back to the owner (its latest fetch failure, and every mutation failure: a
   * Refetch action would otherwise fetch the new view, and a mutation failure would describe it), the query parameters are derived again from the plugins, which the
   * change has brought to the new view's state (page 1, or the query of the new context's running fetch),
   * EmptyDataState shows its loading overlay exactly when the new context has a fetch in flight that shows
   * loading, and Filters takes the conditions on screen as the ones a failed server fetch rolls back to.
   *
   * The owner brings the new view's response back afterwards (`_restoreFetchResult()`, which re-applies the same
   * Filters rule once the replayed conditions are on screen) or starts its first fetch. Internal: part of the
   * context owner contract; not public API.
   *
   * @private
   * @param {Function} callback The synchronous work that changes the view.
   * @returns {*} The value `callback` returns.
   */ _runContextChange(callback) {
        this.hot.getPlugin('pagination')?._resetDataProviderTotal();
        try {
            return this._runWithoutFetching(callback);
        } finally{
            _class_private_method_get(this, _syncAfterContextChange, syncAfterContextChange).call(this);
        }
    }
    /**
   * Shows a response kept from an earlier `fetchRows` call as if it had just loaded, without calling `fetchRows`
   * and without reloading rows: the response's `queryParameters` become the current query parameters, and
   * {@link Hooks#afterDataProviderFetch} fires with the response and `isRestored: true`. The payload carries the rows
   * the grid shows, not rows from `result` (so the grid must already show the rows the response returned), and the
   * ColumnSorting and Filters states that match the query, mapped through the columns the grid has now. Does
   * nothing while the plugin is disabled. Once the replayed conditions are on screen, Filters takes them as the
   * ones a failed server fetch rolls back to. The page and page size Pagination takes from the replay fetch
   * nothing. Internal: part of the context owner contract; not public API.
   *
   * @private
   * @param {object} result The kept response: `{ totalRows, queryParameters }`; its `rows`, if any, are ignored.
   *
   * @fires Hooks#afterDataProviderFetch
   */ _restoreFetchResult(result) {
        if (!this.enabled) {
            return;
        }
        const data = this.hot.getSettings().data;
        const rows = Array.isArray(data) ? data : [];
        const query = {
            ..._class_private_field_get(this, _queryParameters),
            ...result.queryParameters
        };
        const totalRows = typeof result.totalRows === 'number' && result.totalRows >= 0 ? result.totalRows : rows.length;
        const payload = _class_private_method_get(this, _buildFetchResult, buildFetchResult).call(this, {
            ...result,
            rows
        }, rows, totalRows, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, query));
        _class_private_field_set(this, _queryParameters, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, query));
        _class_private_method_get(this, _runAfterDataProviderFetch, runAfterDataProviderFetch).call(this, {
            ...payload,
            isRestored: true
        });
        this.hot.getPlugin('filters')?._resetDataProviderRollback();
        this.hot.render();
    }
    /**
   * Shows the built-in error notification for a failed request, the one the plugin shows when a request fails
   * while the Notification plugin is enabled. A `'fetch'` notification carries a **Refetch** action that fetches
   * the grid's current query again. Does nothing while the Notification plugin is disabled. Internal: part of the
   * context owner contract; not public API.
   *
   * @private
   * @param {'fetch'|'create'|'update'|'remove'} kind Which request failed.
   * @param {Error|*} error The rejection reason.
   */ _showRequestError(kind, error) {
        _class_private_method_get(this, _showDataProviderRequestErrorNotification, showDataProviderRequestErrorNotification).call(this, kind, error);
    }
    /**
   * Destroys the plugin.
   */ destroy() {
        this.hot._removeDroppedChangesListener(_class_private_field_get(this, _onDroppedChanges));
        _class_private_field_get(this, _overtakenEdits).reset();
        _class_private_method_get(this, _abortAllFetches, abortAllFetches).call(this);
        super.destroy();
    }
    /**
   * @param {object} hotInstance Handsontable instance.
   */ constructor(hotInstance){
        super(hotInstance), _class_private_method_init(this, _disable), _class_private_method_init(this, _recordAppliedConfig), _class_private_method_init(this, _runsAppliedConfig), _class_private_method_init(this, _syncAfterContextChange), _class_private_method_init(this, _getConfig), _class_private_method_init(this, _getRowIdOption), _class_private_method_init(this, _getFetchFn), _class_private_method_init(this, _getOnRowsCreate), _class_private_method_init(this, _shouldRefetchAfterCreate), _class_private_method_init(this, _mutationTarget), _class_private_method_init(this, _refetchFor), _class_private_method_init(this, _pendingQueryFor), _class_private_method_init(this, _currentBinding), _class_private_method_init(this, _currentContext), _class_private_method_init(this, _isVisible), _class_private_method_init(this, _isDropped), _class_private_method_init(this, _queryFor), _class_private_method_init(this, _latestResultFor), _class_private_method_init(this, _adoptPendingQuery), /**
   * Runs one `fetchRows` request for a binding and applies its response: on screen when the binding's context is
   * still shown, otherwise by handing it to the context owner, without touching the grid.
   *
   * @param {object} binding What the fetch is for.
   * @param {object} [overrides] Partial query overrides, as in {@link DataProvider#fetchData}.
   * @param {object} [baseQuery] The query the overrides apply to. Omitted, the current query is used for a
   * visible binding, and for one whose context is not shown the query of the latest response the owner keeps for
   * it, or the binding's own query when it keeps none.
   * @param {boolean} [followsSave=false] Whether the fetch is the refetch that follows a save: an edit its load
   * drops while it waits for its validator is written again (see `OvertakenEdits`).
   * @returns {Promise<{ rows: Array<*>, totalRows: number }|null>}
   */ _class_private_method_init(this, _fetchFor), _class_private_method_init(this, _applyFetchResult), _class_private_method_init(this, _runAfterDataProviderFetch), _class_private_method_init(this, _buildFetchResult), _class_private_method_init(this, _abortFetchesFor), _class_private_method_init(this, _abortFetchesAndSyncLoading), _class_private_method_init(this, _syncLoading), _class_private_method_init(this, _syncLoadingIfShown), _class_private_method_init(this, _resolveSkipLoading), _class_private_method_init(this, _abortAllFetches), _class_private_method_init(this, _releaseInFlight), _class_private_method_init(this, _createAbortReason), _class_private_method_init(this, _answerPassiveFilter), _class_private_method_init(this, _answerPassiveSort), _class_private_method_init(this, _getOnRowsUpdate), _class_private_method_init(this, _getOnRowsRemove), _class_private_method_init(this, _snapshotQueryParameters), _class_private_method_init(this, _applyQueryParametersFromPlugins), _class_private_method_init(this, _mergeAndNormalizeFetchParams), _class_private_method_init(this, _runAfterDataProviderFetchAbort), _class_private_method_init(this, _enqueueMutation), _class_private_method_init(this, _showDataProviderRequestErrorNotification), _class_private_method_init(this, _detachErrorToasts), _class_private_method_init(this, _hideErrorToastsFor), _class_private_method_init(this, _rederiveQuery), _class_private_method_init(this, _commitRowsUpdate), _class_private_method_init(this, _notifyRequestError), _class_private_method_init(this, _revertUpdateFor), _class_private_method_init(this, _queueCrud), _class_private_method_init(this, _fetchDataSilently), _class_private_field_init(this, _queryParameters, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _inFlight, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _releasedContexts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _contextOwner, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _errorToasts, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isPassive, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _fetchOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedConfig, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedConfigComplete, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isApplyingResponse, {
            writable: true,
            value: void 0
        }), /**
   * Serializes create/update/remove mutations so they run one after another.
   *
   * @type {{ tail: Promise<void> }}
   */ _class_private_field_init(this, _mutationQueue, {
            writable: true,
            value: void 0
        }), /**
   * Writes again the edits a refetch that follows a save dropped while they waited for their validators.
   *
   * @type {OvertakenEdits}
   */ _class_private_field_init(this, _overtakenEdits, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isLoadingAfterSave, {
            writable: true,
            value: void 0
        }), /**
   * Default handler for {@link Hooks#hasExternalDataSource}: `true` when this instance has a complete server-backed
   * `dataProvider` configuration. Registered in the constructor (early lifecycle) and in `enablePlugin()` after each
   * `disablePlugin()` clears `addHook` listeners.
   *
   * @returns {boolean}
   */ _class_private_field_init(this, _onHasExternalDataSource, {
            writable: true,
            value: void 0
        }), /**
   * Loads the requested page when Pagination runs in external paged mode.
   * Skips when `#queryParameters` already matches the Pagination UI (e.g. right after a successful fetch).
   *
   * @param {number} oldPage Previous 1-based page.
   * @param {number} newPage New 1-based page.
   * @returns {void}
   */ _class_private_field_init(this, _onAfterPageChangeExternalPagination, {
            writable: true,
            value: void 0
        }), /**
   * Loads page 1 with the new page size when Pagination runs in external paged mode. Skips when the new size
   * matches `#queryParameters` on page 1, and, while a response is applied, when Pagination only takes that
   * response's page and page size (see `handleAfterPageSizeChangeExternalPagination`).
   *
   * @param {number | 'auto'} oldPageSize Previous page size.
   * @param {number | 'auto'} newPageSize New page size.
   * @returns {void}
   */ _class_private_field_init(this, _onAfterPageSizeChangeExternalPagination, {
            writable: true,
            value: void 0
        }), /**
   * Intercepts filter action when `fetchRows` is set: applies server-side filters and refetches; returns false so Filters skip client-side trimming.
   * Without `fetchRows`, returns nothing so Filters run client-side trimming (same guard pattern as `#onBeforeColumnSort()`).
   *
   * @param {Array} conditionsStack Exported filter conditions (column = physical index).
   * @returns {boolean|void} False when filtering is handled server-side.
   */ _class_private_field_init(this, _onBeforeFilter, {
            writable: true,
            value: void 0
        }), /**
   * @param {Array} currentSortConfig Current sort config.
   * @param {Array} destinationSortConfigs Destination sort config.
   * @param {boolean} sortPossible Whether sort is allowed.
   * @returns {boolean|undefined}
   */ _class_private_field_init(this, _onBeforeColumnSort, {
            writable: true,
            value: void 0
        }), /**
   * Tells EmptyDataState about the fetch it missed when a settings update turned it on. The plugin raises its
   * loading overlay from `beforeDataProviderFetch`, and an enable made while a fetch runs never saw that hook, so
   * the overlay showed "No data" over an empty grid, or nothing over rows, until the fetch landed. Registered after
   * the plugins' own settings listeners (`orderIndex` 1), so EmptyDataState is enabled by then; the sync does
   * nothing when it is off. A passive update belongs to the owner's context change, which syncs the overlay after
   * its callback, with the arriving view's selection.
   *
   * @param {object} newSettings The settings passed to `updateSettings()`.
   */ _class_private_field_init(this, _onAfterUpdateSettings, {
            writable: true,
            value: void 0
        }), /**
   * Notes a change set for `OvertakenEdits`: a set made while an overtaken set waits to be written again marks the
   * cells it shares with it as written later.
   *
   * @param {Array} changes The change set.
   * @param {string} [source] The change source.
   */ _class_private_field_init(this, _onAfterSetData, {
            writable: true,
            value: void 0
        }), /**
   * Forgets every set waiting for its validators when a load that is not a refetch that follows a save replaces
   * the data: a sort, a filter, a page change, `fetchData()`, or a load DataProvider did not make brings other
   * rows, and the edits it drops stay dropped.
   */ _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), /**
   * Writes again a set core dropped, when a refetch that follows a save overtook it.
   *
   * @param {Array} changes The dropped set.
   * @param {string} [source] The change source.
   * @param {Array} rejectedChanges The changes a validator rejected under `allowInvalid: false`.
   */ _class_private_field_init(this, _onDroppedChanges, {
            writable: true,
            value: void 0
        }), /**
   * Forgets a tracked error notification once it is hidden (dismissed, timed out, or hidden by its Refetch action).
   *
   * @param {string} id The hidden notification's id.
   */ _class_private_field_init(this, _onAfterNotificationHide, {
            writable: true,
            value: void 0
        }), /**
   * @param {number} visualRowIndex Visual row index.
   * @returns {number} Global row index for headers.
   */ _class_private_field_init(this, _onModifyRowHeader, {
            writable: true,
            value: void 0
        }), /**
   * Skips the local undo stack for edits that batch to `onRowsUpdate` (same sources as `shouldIgnoreAfterChangeForServerUpdate`).
   *
   * @param {Array} doneActionsCopy Snapshot of the undo stack before the new action.
   * @param {string} [source] Change source for the action being pushed onto the stack.
   * @returns {boolean|void} Return `false` to block stacking (see {@link Hooks#beforeUndoStackChange}).
   */ _class_private_field_init(this, _onBeforeUndoStackChange, {
            writable: true,
            value: void 0
        }), /**
   * After a valid edit applies locally, queues `onRowsUpdate`. On failure, cells revert to previous values. The
   * payloads are read now, while the change tuples name the rows the edit landed on: an update queued behind
   * another save's refetch runs after that refetch has put other records at those visual rows.
   *
   * @param {Array} changes `[visualRow, prop, oldVal, newVal][]`.
   * @param {string} [source] Change source.
   * @returns {void}
   */ _class_private_field_init(this, _onAfterChangeForServerUpdate, {
            writable: true,
            value: void 0
        }), /**
   * @param {string} action Alter action name.
   * @param {number|Array} index Row index or index groups.
   * @param {number} amount Row count.
   * @returns {boolean|undefined}
   */ _class_private_field_init(this, _onBeforeAlter, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _queryParameters, {
            ...INITIAL_QUERY_PARAMETERS
        }), _class_private_field_set(this, _inFlight, new Map()), _class_private_field_set(this, _releasedContexts, new WeakSet()), _class_private_field_set(this, _contextOwner, null), _class_private_field_set(this, _errorToasts, []), _class_private_field_set(this, _isPassive, false), _class_private_field_set(this, _fetchOwed, false), _class_private_field_set(this, _appliedConfig, null), _class_private_field_set(this, _appliedConfigComplete, false), _class_private_field_set(this, _isApplyingResponse, false), _class_private_field_set(this, _mutationQueue, {
            tail: Promise.resolve()
        }), _class_private_field_set(this, _isLoadingAfterSave, false), _class_private_field_set(this, _onHasExternalDataSource, ()=>isCompleteDataProviderConfig(this.hot.getSettings().dataProvider)), _class_private_field_set(this, _onAfterPageChangeExternalPagination, (oldPage, newPage)=>{
            handleAfterPageChangeExternalPagination({
                hot: this.hot,
                getQueryPage: ()=>_class_private_field_get(this, _queryParameters).page,
                goToPage: async (page)=>{
                    await this.fetchData({
                        page
                    });
                }
            }, oldPage, newPage);
        }), _class_private_field_set(this, _onAfterPageSizeChangeExternalPagination, (oldPageSize, newPageSize)=>{
            handleAfterPageSizeChangeExternalPagination({
                hot: this.hot,
                getQueryPage: ()=>_class_private_field_get(this, _queryParameters).page,
                getQueryPageSize: ()=>_class_private_field_get(this, _queryParameters).pageSize,
                isApplyingResponse: ()=>_class_private_field_get(this, _isApplyingResponse),
                setPageSize: async (pageSize)=>{
                    await this.fetchData({
                        pageSize,
                        page: 1
                    });
                }
            }, oldPageSize, newPageSize);
        }), _class_private_field_set(this, _onBeforeFilter, (conditionsStack)=>{
            if (_class_private_field_get(this, _isPassive)) {
                return _class_private_method_get(this, _answerPassiveFilter, answerPassiveFilter).call(this, conditionsStack);
            }
            return handleBeforeFilterForServer({
                hot: this.hot,
                hasFetchFn: ()=>isFunction(_class_private_method_get(this, _getFetchFn, getFetchFn).call(this)),
                applyFiltersAndRefetch: (filtersForProvider)=>{
                    _class_private_field_set(this, _queryParameters, {
                        ..._class_private_field_get(this, _queryParameters),
                        filters: filtersForProvider ?? null,
                        page: 1
                    });
                    void _class_private_method_get(this, _fetchDataSilently, fetchDataSilently).call(this);
                }
            }, conditionsStack);
        }), _class_private_field_set(this, _onBeforeColumnSort, (currentSortConfig, destinationSortConfigs, sortPossible)=>{
            if (_class_private_field_get(this, _isPassive)) {
                return _class_private_method_get(this, _answerPassiveSort, answerPassiveSort).call(this, destinationSortConfigs);
            }
            return handleBeforeColumnSortForServer({
                hot: this.hot,
                hasFetchFn: ()=>isFunction(_class_private_method_get(this, _getFetchFn, getFetchFn).call(this)),
                applyQueryParametersFromPlugins: ()=>_class_private_method_get(this, _applyQueryParametersFromPlugins, applyQueryParametersFromPlugins).call(this),
                fetchData: (overrides)=>_class_private_method_get(this, _fetchDataSilently, fetchDataSilently).call(this, overrides)
            }, currentSortConfig, destinationSortConfigs, sortPossible);
        }), _class_private_field_set(this, _onAfterUpdateSettings, (newSettings)=>{
            if (!_class_private_field_get(this, _isPassive) && hasOwnProperty(newSettings, 'emptyDataState')) {
                _class_private_method_get(this, _syncLoading, syncLoading).call(this);
            }
        }), _class_private_field_set(this, _onAfterSetData, (changes, source)=>{
            _class_private_field_get(this, _overtakenEdits).trackSet(changes, source);
        }), _class_private_field_set(this, _onBeforeLoadData, ()=>{
            if (_class_private_field_get(this, _isLoadingAfterSave)) {
                _class_private_field_set(this, _isLoadingAfterSave, false);
            } else {
                _class_private_field_get(this, _overtakenEdits).reset();
            }
        }), _class_private_field_set(this, _onDroppedChanges, (changes, source, rejectedChanges)=>{
            if (this.enabled && !this.hot.isDestroyed) {
                _class_private_field_get(this, _overtakenEdits).writeAgain(changes, source, rejectedChanges);
            }
        }), _class_private_field_set(this, _onAfterNotificationHide, (id)=>{
            _class_private_field_set(this, _errorToasts, _class_private_field_get(this, _errorToasts).filter((toast)=>toast.id !== id));
        }), _class_private_field_set(this, _onModifyRowHeader, (visualRowIndex)=>getPagedRowHeaderIndex(_class_private_field_get(this, _queryParameters), visualRowIndex)), _class_private_field_set(this, _onBeforeUndoStackChange, (doneActionsCopy, source)=>{
            if (!isFunction(_class_private_method_get(this, _getOnRowsUpdate, getOnRowsUpdate).call(this))) {
                return;
            }
            if (!DATA_PROVIDER_BATCH_UPDATE_SOURCES.has(source)) {
                return;
            }
            return false;
        }), _class_private_field_set(this, _onAfterChangeForServerUpdate, (changes, source)=>{
            if (shouldIgnoreAfterChangeForServerUpdate(isFunction(_class_private_method_get(this, _getOnRowsUpdate, getOnRowsUpdate).call(this)), changes, source)) {
                return;
            }
            const valid = filterChangesForBatchedServerUpdate(this.hot, changes);
            if (valid.length === 0) {
                return;
            }
            const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
            const prepared = prepareUpdateFromChanges(this.hot, binding?.config.rowId ?? _class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this), valid, {
                validateNow: binding !== null && binding.context !== null
            });
            void _class_private_method_get(this, _enqueueMutation, enqueueMutation1).call(this, ()=>{
                if (!this.hot) {
                    return;
                }
                return runUpdateFromChanges(this.hot, {
                    getRowIdOption: ()=>_class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this),
                    commitRowsUpdate: (payloads, opts)=>_class_private_method_get(this, _commitRowsUpdate, commitRowsUpdate).call(this, binding, payloads, opts),
                    revertChanges: (tuples)=>_class_private_method_get(this, _revertUpdateFor, revertUpdateFor).call(this, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding), ()=>revertChangeTuples(this.hot, tuples))
                }, valid, prepared);
            });
        }), _class_private_field_set(this, _onBeforeAlter, (action, index, amount)=>handleBeforeAlterForCrud({
                hot: this.hot,
                getOnRowsCreate: ()=>_class_private_method_get(this, _getOnRowsCreate, getOnRowsCreate).call(this),
                getOnRowsRemove: ()=>_class_private_method_get(this, _getOnRowsRemove, getOnRowsRemove).call(this),
                getRowIdOption: ()=>_class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this),
                getRowId: (vr)=>this.getRowId(vr),
                createRows: (opts)=>this.createRows(opts),
                removeRows: (ids)=>this.removeRows(ids)
            }, action, index, amount));
        _class_private_field_set(this, _overtakenEdits, new OvertakenEdits(this.hot, ()=>_class_private_method_get(this, _getRowIdOption, getRowIdOption).call(this)));
        // Before `enablePlugin()` runs (`afterPluginsInitialized`), core may call `runHooks('hasExternalDataSource')`
        // (for example during `updateSettings`). `disablePlugin()` clears all `addHook` listeners, so `enablePlugin()`
        // registers this hook again.
        this.addHook('hasExternalDataSource', _class_private_field_get(this, _onHasExternalDataSource));
    }
}
function disable(syncsLoadingOverlay) {
    if (!_class_private_field_get(this, _isPassive)) {
        if (syncsLoadingOverlay) {
            _class_private_method_get(this, _abortFetchesAndSyncLoading, abortFetchesAndSyncLoading).call(this, _class_private_method_get(this, _currentContext, currentContext).call(this));
        } else {
            _class_private_method_get(this, _abortFetchesFor, abortFetchesFor).call(this, _class_private_method_get(this, _currentContext, currentContext).call(this));
        }
    }
    _class_private_field_set(this, _queryParameters, {
        ...INITIAL_QUERY_PARAMETERS
    });
    _class_private_field_set(this, _appliedConfig, null);
    _class_private_field_set(this, _appliedConfigComplete, false);
    this.hot._removeDroppedChangesListener(_class_private_field_get(this, _onDroppedChanges));
    _class_private_field_get(this, _overtakenEdits).reset();
    _get(_get_prototype_of(DataProvider.prototype), "disablePlugin", this).call(this);
}
function recordAppliedConfig() {
    const config = this.hot.getSettings()[PLUGIN_KEY];
    _class_private_field_set(this, _appliedConfig, config);
    _class_private_field_set(this, _appliedConfigComplete, isCompleteDataProviderConfig(config));
}
function runsAppliedConfig(value) {
    return !_class_private_field_get(this, _isPassive) && value === _class_private_field_get(this, _appliedConfig) && isCompleteDataProviderConfig(value) === _class_private_field_get(this, _appliedConfigComplete);
}
function syncAfterContextChange() {
    if (!this.hot) {
        return;
    }
    _class_private_method_get(this, _detachErrorToasts, detachErrorToasts).call(this);
    _class_private_method_get(this, _rederiveQuery, rederiveQuery).call(this);
    this.hot.getPlugin('emptyDataState')?._syncDataProviderLoading(this.isFetching(), true);
    this.hot.getPlugin('filters')?._resetDataProviderRollback();
}
function getConfig() {
    const c = this.hot.getSettings()[PLUGIN_KEY];
    return c && typeof c === 'object' ? c : undefined;
}
function getRowIdOption() {
    const c = _class_private_method_get(this, _getConfig, getConfig).call(this);
    return c ? c.rowId : undefined;
}
function getFetchFn() {
    const c = _class_private_method_get(this, _getConfig, getConfig).call(this);
    return c && isFunction(c.fetchRows) ? c.fetchRows : undefined;
}
function getOnRowsCreate() {
    const c = _class_private_method_get(this, _getConfig, getConfig).call(this);
    return c && isFunction(c.onRowsCreate) ? c.onRowsCreate : undefined;
}
function shouldRefetchAfterCreate(binding) {
    return binding?.config.refetchAfterCreate !== false;
}
function mutationTarget(queued) {
    if (!this.hot) {
        return null;
    }
    if (queued === null || queued.context === null && _class_private_method_get(this, _currentContext, currentContext).call(this) === null) {
        return _class_private_method_get(this, _currentBinding, currentBinding).call(this);
    }
    return queued;
}
function refetchFor(binding, overrides) {
    if (!this.hot) {
        return Promise.resolve(null);
    }
    if (!binding) {
        this.hot.render();
        return Promise.resolve(null);
    }
    return _class_private_method_get(this, _fetchFor, fetchFor).call(this, binding, overrides, _class_private_method_get(this, _pendingQueryFor, pendingQueryFor).call(this, binding), true);
}
function pendingQueryFor(binding) {
    const pending = _class_private_field_get(this, _inFlight).get(binding.context);
    return pending ? _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, pending.params) : undefined;
}
function currentBinding() {
    const config = _class_private_method_get(this, _getConfig, getConfig).call(this);
    if (!config) {
        return null;
    }
    return {
        context: _class_private_method_get(this, _currentContext, currentContext).call(this),
        config,
        query: _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, _class_private_field_get(this, _queryParameters))
    };
}
function currentContext() {
    return _class_private_field_get(this, _contextOwner)?.getContext() ?? null;
}
function isVisible(binding) {
    if (_class_private_method_get(this, _isDropped, isDropped).call(this, binding)) {
        return false;
    }
    return binding.context === null || this.enabled && binding.context === _class_private_method_get(this, _currentContext, currentContext).call(this);
}
function isDropped(binding) {
    return binding.context === null ? _class_private_method_get(this, _currentContext, currentContext).call(this) !== null : _class_private_field_get(this, _releasedContexts).has(binding.context);
}
function queryFor(binding) {
    if (_class_private_method_get(this, _isVisible, isVisible).call(this, binding)) {
        return _class_private_field_get(this, _queryParameters);
    }
    return _class_private_method_get(this, _latestResultFor, latestResultFor).call(this, binding)?.queryParameters ?? binding.query;
}
function latestResultFor(binding) {
    if (binding.context === null) {
        return null;
    }
    return _class_private_field_get(this, _contextOwner)?.getContextResult?.(binding.context) ?? null;
}
function adoptPendingQuery() {
    const pending = _class_private_field_get(this, _inFlight).get(_class_private_method_get(this, _currentContext, currentContext).call(this));
    if (pending) {
        _class_private_field_set(this, _queryParameters, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, pending.params));
    }
}
async function fetchFor(binding, overrides = {}, baseQuery, followsSave = false) {
    if (_class_private_method_get(this, _isDropped, isDropped).call(this, binding)) {
        return null;
    }
    const fetchFn = binding.config.fetchRows;
    if (!isFunction(fetchFn)) {
        this.hot.render();
        return null;
    }
    const base = baseQuery ?? _class_private_method_get(this, _queryFor, queryFor).call(this, binding);
    const params = _class_private_method_get(this, _mergeAndNormalizeFetchParams, mergeAndNormalizeFetchParams).call(this, overrides, base);
    const hookParams = _class_private_method_get(this, _isVisible, isVisible).call(this, binding) ? params : {
        ...params,
        skipLoading: true
    };
    if (this.hot.runHooks('beforeDataProviderFetch', hookParams) === false) {
        _class_private_method_get(this, _syncLoadingIfShown, syncLoadingIfShown).call(this, binding);
        this.hot.render();
        return null;
    }
    const controller = new AbortController();
    const skipLoading = _class_private_method_get(this, _resolveSkipLoading, resolveSkipLoading).call(this, binding.context, overrides.skipLoading === true);
    _class_private_method_get(this, _abortFetchesFor, abortFetchesFor).call(this, binding.context, _class_private_method_get(this, _createAbortReason, createAbortReason).call(this));
    _class_private_field_get(this, _inFlight).set(binding.context, {
        binding,
        controller,
        params,
        skipLoading
    });
    const { signal } = controller;
    try {
        const result = await fetchFn(_class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params), {
            signal
        });
        if (signal.aborted) {
            _class_private_method_get(this, _releaseInFlight, releaseInFlight).call(this, binding.context, controller);
            _class_private_method_get(this, _runAfterDataProviderFetchAbort, runAfterDataProviderFetchAbort).call(this, params, undefined);
            _class_private_method_get(this, _syncLoadingIfShown, syncLoadingIfShown).call(this, binding);
            return null;
        }
        const rows = Array.isArray(result?.rows) ? result.rows : [];
        const totalRows = typeof result?.totalRows === 'number' && result.totalRows >= 0 ? result.totalRows : rows.length;
        const persistedParams = _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params);
        const clampedPage = clampDataProviderPageToTotalRows(persistedParams.page, persistedParams.pageSize, totalRows);
        if (clampedPage !== persistedParams.page) {
            _class_private_method_get(this, _releaseInFlight, releaseInFlight).call(this, binding.context, controller);
            return _class_private_method_get(this, _fetchFor, fetchFor).call(this, binding, {
                page: clampedPage,
                skipLoading
            }, persistedParams, followsSave);
        }
        _class_private_method_get(this, _releaseInFlight, releaseInFlight).call(this, binding.context, controller);
        _class_private_method_get(this, _applyFetchResult, applyFetchResult).call(this, binding, result, rows, totalRows, persistedParams, followsSave);
        return {
            rows,
            totalRows
        };
    } catch (err) {
        _class_private_method_get(this, _releaseInFlight, releaseInFlight).call(this, binding.context, controller);
        if (signal.aborted || err instanceof Error && err.name === 'AbortError') {
            _class_private_method_get(this, _runAfterDataProviderFetchAbort, runAfterDataProviderFetchAbort).call(this, params, err);
            _class_private_method_get(this, _syncLoadingIfShown, syncLoadingIfShown).call(this, binding);
            return null;
        }
        const isVisible1 = _class_private_method_get(this, _isVisible, isVisible).call(this, binding);
        if (isVisible1) {
            this.hot.runHooks('afterDataProviderFetchError', err, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params));
        } else {
            this.hot.runHooks('afterDataProviderFetchError', err, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params), false);
        }
        _class_private_method_get(this, _notifyRequestError, notifyRequestError).call(this, 'fetch', err, binding, _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params));
        if (!isVisible1) {
            return null;
        }
        throw err;
    } finally{
        _class_private_method_get(this, _releaseInFlight, releaseInFlight).call(this, binding.context, controller);
    }
}
function applyFetchResult(binding, result, rows, totalRows, persistedParams, followsSave = false) {
    if (_class_private_method_get(this, _isVisible, isVisible).call(this, binding)) {
        _class_private_field_set(this, _queryParameters, persistedParams);
        if (followsSave) {
            _class_private_field_get(this, _overtakenEdits).overtakeWaitingSets((changes, source)=>!shouldIgnoreAfterChangeForServerUpdate(isFunction(_class_private_method_get(this, _getOnRowsUpdate, getOnRowsUpdate).call(this)), changes, source));
            _class_private_field_set(this, _isLoadingAfterSave, true);
        }
        try {
            this.hot.loadData(rows, PLUGIN_KEY);
        } finally{
            _class_private_field_set(this, _isLoadingAfterSave, false);
        }
        if (binding.context !== null) {
            _class_private_method_get(this, _hideErrorToastsFor, hideErrorToastsFor).call(this, binding.context, true);
            _class_private_field_get(this, _contextOwner)?.onShownResponse({
                ...result,
                rows,
                totalRows,
                queryParameters: _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, persistedParams)
            }, binding.context);
        }
        _class_private_method_get(this, _runAfterDataProviderFetch, runAfterDataProviderFetch).call(this, _class_private_method_get(this, _buildFetchResult, buildFetchResult).call(this, result, rows, totalRows, persistedParams));
        this.hot.render();
        return;
    }
    if (binding.context === null || _class_private_method_get(this, _isDropped, isDropped).call(this, binding)) {
        return;
    }
    _class_private_field_get(this, _contextOwner)?.onDetachedRequest('fetch', {
        result: {
            ...result,
            rows,
            totalRows,
            queryParameters: _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, persistedParams)
        }
    }, binding.context);
}
function runAfterDataProviderFetch(payload) {
    const wasApplying = _class_private_field_get(this, _isApplyingResponse);
    _class_private_field_set(this, _isApplyingResponse, true);
    try {
        this.hot.runHooks('afterDataProviderFetch', payload);
    } finally{
        _class_private_field_set(this, _isApplyingResponse, wasApplying);
    }
}
function buildFetchResult(result, rows, totalRows, persistedParams) {
    const columnSortConfig = sortingPayloadToSort(this.hot, persistedParams.sort ?? null);
    const filtersConditionsStack = filtersPayloadToConditionsStack(this.hot, persistedParams.filters ?? null);
    return {
        ...result,
        rows,
        totalRows,
        queryParameters: persistedParams,
        columnSortConfig,
        filtersConditionsStack
    };
}
function abortFetchesFor(context, reason) {
    const entry = _class_private_field_get(this, _inFlight).get(context);
    if (entry) {
        _class_private_field_get(this, _inFlight).delete(context);
        entry.controller.abort(reason);
    }
}
function abortFetchesAndSyncLoading(context) {
    _class_private_method_get(this, _abortFetchesFor, abortFetchesFor).call(this, context);
    _class_private_method_get(this, _syncLoading, syncLoading).call(this);
}
function syncLoading() {
    this.hot.getPlugin('emptyDataState')?._syncDataProviderLoading(this.isFetching());
}
function syncLoadingIfShown(binding) {
    if (this.hot && _class_private_method_get(this, _isVisible, isVisible).call(this, binding)) {
        _class_private_method_get(this, _syncLoading, syncLoading).call(this);
    }
}
function resolveSkipLoading(context, requested) {
    const previous = _class_private_field_get(this, _inFlight).get(context);
    return requested && (previous === undefined || previous.skipLoading);
}
function abortAllFetches() {
    const entries = [
        ..._class_private_field_get(this, _inFlight).values()
    ];
    _class_private_field_get(this, _inFlight).clear();
    entries.forEach(({ controller })=>controller.abort());
}
function releaseInFlight(context, controller) {
    if (_class_private_field_get(this, _inFlight).get(context)?.controller === controller) {
        _class_private_field_get(this, _inFlight).delete(context);
    }
}
function createAbortReason() {
    const reason = new Error(ABORT_REASON_MESSAGE);
    reason.name = 'AbortError';
    return reason;
}
function answerPassiveFilter(conditionsStack) {
    return conditionsStack.length > 0 ? false : undefined;
}
function answerPassiveSort(destinationSortConfigs) {
    const columnSorting = this.hot.getPlugin('columnSorting');
    if (destinationSortConfigs.length === 0 && columnSorting?.enabled) {
        columnSorting.setSortConfig([]);
    }
    return false;
}
function getOnRowsUpdate(config = _class_private_method_get(this, _getConfig, getConfig).call(this)) {
    return config && isFunction(config.onRowsUpdate) ? config.onRowsUpdate : undefined;
}
function getOnRowsRemove() {
    const c = _class_private_method_get(this, _getConfig, getConfig).call(this);
    return c && isFunction(c.onRowsRemove) ? c.onRowsRemove : undefined;
}
function snapshotQueryParameters(p) {
    return {
        page: p.page,
        pageSize: p.pageSize,
        sort: p.sort === null ? null : {
            ...p.sort
        },
        filters: cloneDataProviderFiltersPayload(p.filters)
    };
}
function applyQueryParametersFromPlugins() {
    const queryParameters = {
        ..._class_private_field_get(this, _queryParameters)
    };
    applyPaginationToQueryFromPlugin(this.hot, queryParameters);
    applyColumnSortToQueryFromPlugin(this.hot, queryParameters);
    applyFiltersFromFiltersPluginToQueryParameters(this.hot, queryParameters, ()=>_class_private_method_get(this, _getFetchFn, getFetchFn).call(this));
    _class_private_field_set(this, _queryParameters, queryParameters);
}
function mergeAndNormalizeFetchParams(overrides, base = _class_private_field_get(this, _queryParameters)) {
    const params = {
        ...base,
        ...overrides
    };
    normalizeSortInFetchParams(params, this.hot);
    if (typeof params.page === 'number' && !Number.isNaN(params.page)) {
        params.page = Math.max(1, params.page);
    }
    return params;
}
function runAfterDataProviderFetchAbort(params, reason) {
    if (!this.hot) {
        return;
    }
    const queryParameters = _class_private_method_get(this, _snapshotQueryParameters, snapshotQueryParameters).call(this, params);
    this.hot.runHooks('afterDataProviderFetchAbort', queryParameters, reason);
}
function enqueueMutation1(fn) {
    return enqueueMutation(_class_private_field_get(this, _mutationQueue), fn);
}
function showDataProviderRequestErrorNotification(kind, err, failedQuery) {
    const notificationPlugin = this.hot.getPlugin('notification');
    if (!notificationPlugin?.enabled) {
        return;
    }
    const titleKeys = {
        fetch: I18nC.DATA_PROVIDER_ERRORS_FETCH,
        create: I18nC.DATA_PROVIDER_ERRORS_CREATE,
        update: I18nC.DATA_PROVIDER_ERRORS_UPDATE,
        remove: I18nC.DATA_PROVIDER_ERRORS_REMOVE
    };
    const title = this.hot.getTranslatedPhrase(titleKeys[kind] ?? I18nC.DATA_PROVIDER_ERRORS_REQUEST_FAILED);
    const message = getDataProviderRequestErrorDescription(err);
    let toastId = '';
    const options = {
        variant: 'error',
        title,
        message
    };
    if (kind === 'fetch') {
        const queryAtFailure = _class_private_field_get(this, _queryParameters);
        options.duration = 0;
        options.actions = [
            {
                label: this.hot.getTranslatedPhrase(I18nC.DATA_PROVIDER_BUTTONS_REFETCH),
                type: 'primary',
                callback: ()=>{
                    if (toastId) {
                        notificationPlugin.hide(toastId);
                    }
                    void _class_private_method_get(this, _fetchDataSilently, fetchDataSilently).call(this, _class_private_field_get(this, _queryParameters) === queryAtFailure ? failedQuery : {});
                }
            }
        ];
    }
    toastId = notificationPlugin.showMessage(options);
    const context = _class_private_method_get(this, _currentContext, currentContext).call(this);
    if (toastId && context !== null) {
        _class_private_field_get(this, _errorToasts).push({
            id: toastId,
            kind,
            context,
            error: err
        });
    }
}
function detachErrorToasts() {
    const current = _class_private_method_get(this, _currentContext, currentContext).call(this);
    _class_private_field_set(this, _errorToasts, _class_private_field_get(this, _errorToasts).filter((toast)=>!_class_private_field_get(this, _releasedContexts).has(toast.context)));
    const departed = _class_private_field_get(this, _errorToasts).filter((toast)=>toast.context !== current);
    if (departed.length === 0) {
        return;
    }
    const latestFetchErrors = new Map();
    _class_private_field_set(this, _errorToasts, _class_private_field_get(this, _errorToasts).filter((toast)=>toast.context === current));
    departed.forEach((toast)=>{
        this.hot.getPlugin('notification')?.hide(toast.id);
        if (toast.kind === 'fetch') {
            latestFetchErrors.set(toast.context, toast.error);
        } else {
            _class_private_field_get(this, _contextOwner)?.onDetachedRequest(toast.kind, {
                error: toast.error
            }, toast.context);
        }
    });
    latestFetchErrors.forEach((error, context)=>{
        _class_private_field_get(this, _contextOwner)?.onDetachedRequest('fetch', {
            error
        }, context);
    });
}
function hideErrorToastsFor(context, fetchOnly = false) {
    const isHidden = (toast)=>toast.context === context && (!fetchOnly || toast.kind === 'fetch');
    const hidden = _class_private_field_get(this, _errorToasts).filter(isHidden);
    _class_private_field_set(this, _errorToasts, _class_private_field_get(this, _errorToasts).filter((toast)=>!isHidden(toast)));
    hidden.forEach((toast)=>{
        this.hot.getPlugin('notification')?.hide(toast.id);
    });
}
function rederiveQuery() {
    const binding = _class_private_method_get(this, _currentBinding, currentBinding).call(this);
    if (!this.enabled || !binding) {
        return;
    }
    const initialPage = _class_private_method_get(this, _latestResultFor, latestResultFor).call(this, binding) === null ? this.hot.getPlugin('pagination')?._resetDataProviderPage() : undefined;
    _class_private_field_set(this, _queryParameters, {
        ...INITIAL_QUERY_PARAMETERS
    });
    _class_private_method_get(this, _applyQueryParametersFromPlugins, applyQueryParametersFromPlugins).call(this);
    if (initialPage !== undefined) {
        _class_private_field_set(this, _queryParameters, {
            ..._class_private_field_get(this, _queryParameters),
            page: initialPage
        });
    }
    _class_private_method_get(this, _adoptPendingQuery, adoptPendingQuery).call(this);
}
function commitRowsUpdate(binding, rowPayloads, options = {}) {
    const { revertOptimistic } = options;
    if (!this.hot) {
        return Promise.resolve();
    }
    return commitRowsUpdateCrud(this.hot, {
        getOnRowsUpdate: ()=>_class_private_method_get(this, _getOnRowsUpdate, getOnRowsUpdate).call(this, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding)?.config),
        fetchData: ()=>_class_private_method_get(this, _refetchFor, refetchFor).call(this, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding), {
                skipLoading: true
            }),
        logError,
        onRequestFailed: (kind, err)=>_class_private_method_get(this, _notifyRequestError, notifyRequestError).call(this, kind, err, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding)),
        runAfterRowsMutation: (op, p)=>{
            if (this.hot) {
                runAfterRowsMutation(this.hot, op, p);
            }
        },
        runAfterRowsMutationError: (op, err, p)=>{
            if (this.hot) {
                runAfterRowsMutationError(this.hot, op, err, p);
            }
        },
        render: ()=>{
            if (this.hot) {
                this.hot.render();
            }
        }
    }, rowPayloads, {
        revertOptimistic: isFunction(revertOptimistic) ? ()=>_class_private_method_get(this, _revertUpdateFor, revertUpdateFor).call(this, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding), revertOptimistic) : undefined
    });
}
function notifyRequestError(kind, err, binding, failedQuery) {
    if (!this.hot || !isDataProviderRequestKind(kind)) {
        return;
    }
    if (binding === null || _class_private_method_get(this, _isVisible, isVisible).call(this, binding)) {
        _class_private_method_get(this, _showDataProviderRequestErrorNotification, showDataProviderRequestErrorNotification).call(this, kind, err, failedQuery);
        return;
    }
    if (binding.context !== null && !_class_private_method_get(this, _isDropped, isDropped).call(this, binding)) {
        _class_private_field_get(this, _contextOwner)?.onDetachedRequest(kind, {
            error: err
        }, binding.context);
    }
}
function revertUpdateFor(binding, revert) {
    if (!this.hot) {
        return;
    }
    if (binding === null || _class_private_method_get(this, _isVisible, isVisible).call(this, binding)) {
        revert();
        return;
    }
    _class_private_method_get(this, _fetchFor, fetchFor).call(this, binding, {
        skipLoading: true
    }).catch((err)=>{
        logError('Data fetch failed:', err);
    });
}
function queueCrud1(binding, operation, payload, userPromiseFn, onSuccess) {
    return queueCrud({
        enqueueMutation: (fn)=>_class_private_method_get(this, _enqueueMutation, enqueueMutation1).call(this, fn),
        runBeforeRowsMutation: (op, p)=>this.hot ? runBeforeRowsMutation(this.hot, op, p) : false,
        runAfterRowsMutation: (op, p)=>{
            if (this.hot) {
                runAfterRowsMutation(this.hot, op, p);
            }
        },
        runAfterRowsMutationError: (op, err, p)=>{
            if (this.hot) {
                runAfterRowsMutationError(this.hot, op, err, p);
            }
        },
        logError,
        onRequestFailed: (kind, err)=>_class_private_method_get(this, _notifyRequestError, notifyRequestError).call(this, kind, err, _class_private_method_get(this, _mutationTarget, mutationTarget).call(this, binding))
    }, operation, payload, userPromiseFn, onSuccess);
}
function fetchDataSilently(overrides = {}) {
    return this.fetchData(overrides).catch((err)=>{
        logError('Data fetch failed:', err);
        return null;
    });
}
