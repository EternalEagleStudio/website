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
import { BasePlugin } from '../base/index.mjs';
import { Hooks } from '../../core/hooks/index.mjs';
import { isPlainObject } from '../../helpers/object.mjs';
import { isFunction } from '../../helpers/function.mjs';
import { addClass, empty, eventTargetEl, getCellContentRoot, hasClass, isBottomMostColumnHeader, removeAttribute, removeClass, setAttribute } from '../../helpers/dom/element.mjs';
import { isLeftClick, isTouchEvent } from '../../helpers/dom/event.mjs';
import { A11Y_CHECKED, A11Y_LABEL } from '../../helpers/a11y.mjs';
import { canAccessCellContent } from '../../shortcuts/guards.mjs';
import { isUndoRedoSource } from '../../utils/undoRedoSource.mjs';
import { EDITOR_EDIT_GROUP as SHORTCUTS_GROUP_EDITOR } from '../../shortcuts/contexts/index.mjs';
import { ROW_SELECTION_ANNOUNCE_COUNT, ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, ROW_SELECTION_ANNOUNCE_ROW_SELECTED, ROW_SELECTION_MENU_CLEAR, ROW_SELECTION_MENU_REMOVE, ROW_SELECTION_SELECT_ALL, ROW_SELECTION_SELECT_ROW } from '../../i18n/constants.mjs';
import { announce } from '../../utils/a11yAnnouncer.mjs';
import { registerMenuEntries } from '../../utils/menu/menuEntries.mjs';
import { collectRowsInScope, computeHeaderCheckboxState, isSelectAllScope, resolveHeaderToggleTarget } from '../../utils/rowScope.mjs';
import { RowIdSelection } from './rowIdSelection.mjs';
import { getCheckboxCellMeta, isCheckboxMeta, isCheckedValue, writeCheckboxColumn } from '../../utils/checkboxColumn.mjs';
import { warn } from '../../helpers/console.mjs';
import { syncIcon } from '../../themes/engine/icons.mjs';
import { LICENSE } from './feature.generated.mjs';
Hooks.getSingleton().register('beforeRowSelectionChange');
Hooks.getSingleton().register('afterRowSelectionChange');
export const PLUGIN_KEY = 'rowSelection';
export const PLUGIN_PRIORITY = 385;
const SHORTCUTS_GROUP = PLUGIN_KEY;
const CHECKBOX_CLASS = 'htRowSelectionCheckbox';
const CHECKBOX_BOX_CLASS = 'htRowSelectionCheckboxBox';
const CHECKBOX_ICON_CLASS = 'htRowSelectionCheckboxIcon';
const ROW_CELL_CLASS = 'htRowSelectionCell';
const HEADER_CELL_CLASS = 'htRowSelectionHeader';
const CORNER_CELL_CLASS = 'htRowSelectionCorner';
const CHECKBOX_ONLY_CELL_CLASS = 'htRowSelectionCheckboxOnly';
const SELECTED_ROW_CLASS = 'htRowSelected';
const HIDDEN_CHECKBOX_CLASS = 'htRowSelectionCheckboxHidden';
const ROW_HEADER_CONTAINER_CLASS = 'htRowSelectionRowHeaderContainer';
const DEFAULT_CHECKBOX_SIZE = 16;
const DEFAULT_CELL_PADDING = 8;
const BOUND_WRITE_SOURCE = 'RowSelection.change';
const GROUP_UNCHECKED = 0;
const GROUP_MIXED = 1;
const GROUP_CHECKED = 2;
/**
 * The state a parent shows for the selectable leaves under it.
 *
 * @param {number} total The number of selectable leaves.
 * @param {number} selected The number of selected ones among them.
 * @returns {number}
 */ function resolveGroupState(total, selected) {
    if (selected === 0) {
        return GROUP_UNCHECKED;
    }
    return selected === total ? GROUP_CHECKED : GROUP_MIXED;
}
var /**
   * The selected state of every physical row.
   */ _selectedRowsMap = /*#__PURE__*/ new WeakMap(), /**
   * The position of the plugin's column among the row header renderers.
   */ _rowHeaderRendererIndex = /*#__PURE__*/ new WeakMap(), /**
   * The physical row a Shift+click range starts from.
   */ _anchorPhysicalRow = /*#__PURE__*/ new WeakMap(), /**
   * The memoized state of the "select all" checkbox. Dropped on every change that can affect it.
   */ _headerSummaryCache = /*#__PURE__*/ new WeakMap(), /**
   * The settings resolved with their defaults. Resolved once per enable: `afterRenderer` reads them
   * for every painted cell.
   */ _settings = /*#__PURE__*/ new WeakMap(), /**
   * The selection by row id, used with a server-backed grid (the DataProvider plugin), where every
   * page change reloads the data and the physical map starts over. It outlives the loads.
   */ _rowIdSelection = /*#__PURE__*/ new WeakMap(), /**
   * The number of rows matching the server query, from the last DataProvider response.
   */ _serverTotalRows = /*#__PURE__*/ new WeakMap(), /**
   * Whether the missing `dataProvider.rowId` warning was already shown.
   */ _rowIdWarningShown = /*#__PURE__*/ new WeakMap(), /**
   * Whether the warning about a bound column that is not a checkbox column was already shown.
   */ _boundColumnWarningShown = /*#__PURE__*/ new WeakMap(), /**
   * Whether the warning about `checkboxLocation: 'firstColumn'` landing on a checkbox column was
   * already shown.
   */ _firstColumnWarningShown = /*#__PURE__*/ new WeakMap(), /**
   * The NestedRows plugin instance (`null` when it is not registered), see `#getNestedRowsPlugin()`.
   */ _nestedRowsPlugin = /*#__PURE__*/ new WeakMap(), /**
   * The row checks one draw shares (`#getDrawRowChecks()`), or `null` when the next draw builds them.
   */ _drawRowChecks = /*#__PURE__*/ new WeakMap(), /**
   * The cached state of a NestedRows tree with `groupSelects: 'descendants'`, dropped together with
   * the header state.
   */ _groupTree = /*#__PURE__*/ new WeakMap(), /**
   * The resolved bound column (`checkboxLocation: { column }`): `undefined` until resolved. Resolving
   * it costs a `propToCol()` and a column meta read, and the render path asks for it for every painted
   * cell, so it is kept until the settings, the data, or the columns change.
   */ _boundColumnCache = /*#__PURE__*/ new WeakMap(), /**
   * The rows a write of the plugin's own to the bound column really changed, collected from
   * `afterChange` while the write runs, and the selection source to report them with.
   */ _boundWrite = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether the selected rows can be removed: some are visible, the grid allows removing rows,
   * and the selection does not cover rows the client never loaded.
   *
   * @returns {boolean}
   */ _canRemoveSelectedRows = /*#__PURE__*/ new WeakSet(), /**
   * Counts the rows {@link RowSelection#removeSelectedRows} removes: the selected rows with a visual
   * index, or none when the grid does not allow removing rows or the selection covers rows the client
   * never loaded.
   *
   * @returns {number}
   */ _countRemovableRows = /*#__PURE__*/ new WeakSet(), /**
   * The visual rows {@link RowSelection#removeSelectedRows} removes: the selected rows, except a
   * parent (`groupSelects: 'descendants'`) with a row under it that is not selected. Such a parent
   * counts as selected once every SELECTABLE row under it is, but removing it takes its whole subtree,
   * so a row `isRowSelectable` rejects would go with it. Its selected rows are removed one by one.
   *
   * @returns {number[]}
   */ _getRemovableRows = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the bound column (`checkboxLocation: { column }`). {@link RowSelection#getBoundColumn}
   * keeps the result until the settings, the data, or the columns change.
   *
   * The fallback warning is skipped once the grid settings no longer turn the plugin on: an update
   * that turns it off and drops the column renders the new columns before the plugin is disabled,
   * and the warning would then describe a configuration that is already gone.
   *
   * @returns {number|null}
   */ _resolveBoundColumn = /*#__PURE__*/ new WeakSet(), /**
   * Returns the settings resolved with their defaults.
   *
   * @returns {object}
   */ _getSettings = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the settings with their defaults. A value its validator rejects falls back to the
   * default (the base plugin already warned about it).
   *
   * @returns {object}
   */ _resolveSettings = /*#__PURE__*/ new WeakSet(), /**
   * Selects the rows, and in the `'singleRow'` mode deselects every other one.
   *
   * @param {number[]} physicalRows Physical row indexes.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean}
   */ _select = /*#__PURE__*/ new WeakSet(), /**
   * Selects one row and deselects every other one, including, with a server-backed grid, the rows
   * selected on other pages.
   *
   * @param {number} physicalRow Physical row index.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean}
   */ _selectOnly = /*#__PURE__*/ new WeakSet(), /**
   * Keeps at most one row selected after a switch to the `'singleRow'` mode. It keeps the anchor (the
   * row the user last toggled or clicked) when that row is selected, and otherwise the last selected
   * row in visual order (the row `selectRows()` keeps in that mode). With a server-backed grid and no
   * selected row loaded, it keeps the row id toggled last, and clears a "select all", which names no
   * single row. A bound checkbox column keeps its values: they are the user's data, and the next
   * selection in the `'singleRow'` mode clears the other rows anyway.
   */ _reduceToSingleRow = /*#__PURE__*/ new WeakSet(), /**
   * Keeps at most one row selected after an import in the `'singleRow'` mode, by the rule
   * `#reduceToSingleRow()` follows, but silently: the sheets bar imports the checked rows
   * a sheet left with, and a sheet whose mode changed while it was hidden must not come back with
   * several rows selected. It writes the map and the selection by row id directly, so no selection hook
   * runs on the switch.
   */ _reduceImportedToSingleRow = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical row the `'singleRow'` mode keeps from a larger selection: the anchor when it is
   * selected, else the last selected row in visual order, else, when every selected row is filtered out,
   * the last selected physical row. `null` for a server-backed grid with no selected row loaded, which
   * keeps a row id instead (`#getSingleRowIdSelection()`).
   *
   * @returns {number|null}
   */ _getSingleRowToKeep = /*#__PURE__*/ new WeakSet(), /**
   * Returns the selection by row id the `'singleRow'` mode keeps when no selected row is loaded: the row
   * id toggled last, or nothing for a "select all", which names no single row.
   *
   * @returns {RowIdSelection}
   */ _getSingleRowIdSelection = /*#__PURE__*/ new WeakSet(), /**
   * Toggles one row. The row becomes the anchor of a Shift+click range only when the change happens.
   *
   * @param {number} row Visual row index.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean}
   */ _toggleRow = /*#__PURE__*/ new WeakSet(), /**
   * Selects every row between the anchor and the row, both included.
   *
   * @param {number} row Visual row index.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean}
   */ _selectRangeTo = /*#__PURE__*/ new WeakSet(), /**
   * Returns a check that tells whether a physical row can be in any scope: it is not hidden by the
   * HiddenRows plugin and not trimmed by the TrimRows plugin. The maps are read by name, as
   * `#getRowsInScope()` reads them: Pagination is a hiding map too, and a row on another page is not
   * out of scope.
   *
   * @returns {Function}
   */ _createScopeFilter = /*#__PURE__*/ new WeakSet(), /**
   * Toggles every selectable row in the scope.
   *
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean}
   */ _toggleAll = /*#__PURE__*/ new WeakSet(), /**
   * Applies a change to the selection: runs the hooks, writes the map, and renders.
   *
   * @param {number[]} toSelect Physical rows to select.
   * @param {number[]} toDeselect Physical rows to deselect.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean} `true` if the selection changed.
   */ _applyChange = /*#__PURE__*/ new WeakSet(), /**
   * Writes a selection change into the bound column: a data change, with one undo step for the whole
   * change, like any edit. The write can be rejected on the way (a `beforeChange` listener that
   * cancels or nulls it, a validator with `allowInvalid: false`), so `afterRowSelectionChange` reports
   * only the rows whose value really changed: the rows the `afterChange` of the write lists, and the
   * rows with no visual index (written through `setSourceDataAtCell()`, which fires no `afterChange`)
   * whose value now reads differently. A write held by an asynchronous validator is reported when it
   * lands (see `#onAfterChange`).
   *
   * @param {number} boundColumn Visual index of the bound column.
   * @param {number[]} rowsToSelect Physical rows to select.
   * @param {number[]} rowsToDeselect Physical rows to deselect.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean} `true` if the selection changed.
   */ _writeBoundColumn = /*#__PURE__*/ new WeakSet(), /**
   * Writes the selection map without recording an undo step. The row selection is UI state, like
   * the cell selection: undo and redo do not replay it.
   *
   * @param {Function} write The write.
   */ _writeSilently = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the grid is backed by a server through the DataProvider plugin. Its rows then
   * come one page at a time, and every page replaces the data.
   *
   * The bound column is resolved last: resolving it warns when the column is not a checkbox column,
   * and this check runs while settings and data change together (a sheet switch, an update that
   * turns the plugin off and drops the column), when the column is not final yet. A grid without
   * DataProvider never needs the answer.
   *
   * @returns {boolean}
   */ _isServerMode = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether "select all" acts on every row matching the server query (rather than on the rows
   * the grid holds): a server-backed grid with the `'all'` or `'filtered'` scope. The server filters
   * the rows, so both scopes mean the same there.
   *
   * @param {string} [scope] The scope. Defaults to the `selectAll` setting.
   * @returns {boolean}
   */ _isServerWideScope = /*#__PURE__*/ new WeakSet(), /**
   * Returns the `dataProvider.rowId` of a loaded row.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {*} The row id, or `undefined` when the row has none.
   */ _getRowId = /*#__PURE__*/ new WeakSet(), /**
   * Records a change made on loaded rows in the selection by row id.
   *
   * @param {number[]} physicalRows Physical row indexes.
   * @param {boolean} selected The new state.
   */ _recordRowIds = /*#__PURE__*/ new WeakSet(), /**
   * Rebuilds the loaded rows' selected state from the selection by row id. Runs after every load:
   * a load re-creates the physical map with every row unselected.
   */ _hydrateFromRowIds = /*#__PURE__*/ new WeakSet(), /**
   * Computes the selected state of every loaded row under a selection by row id.
   *
   * @param {RowIdSelection} selection The selection by row id.
   * @returns {boolean[]}
   */ _computeLoadedRowsState = /*#__PURE__*/ new WeakSet(), /**
   * Selects or clears every row matching the server query, loaded or not.
   *
   * @param {boolean} selected `true` to select every row, `false` to clear the selection.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean} `true` if the selection changed.
   */ _applyServerWide = /*#__PURE__*/ new WeakSet(), /**
   * Replaces the selection by row id. The hooks receive the loaded rows whose state changes; the
   * rows on other pages have no index to report.
   *
   * A change that leaves every loaded row as it was is still a change when rows on other pages
   * change with it (a "select all" while the loaded page is already selected): the hooks run with two
   * empty lists, so `beforeRowSelectionChange` can still veto it and `afterRowSelectionChange` still
   * tells the application that `getSelectedCount()` and `getServerSelection()` moved. When every row
   * matching the query is loaded, no other row exists, so such a change is a no-op: the new model is
   * adopted without the hooks (it can still move the "select all" state, which counts rows that
   * `isRowSelectable` rejects) and the method returns `false`.
   *
   * @param {RowIdSelection} next The new selection.
   * @param {RowSelectionSource} source The source of the change.
   * @returns {boolean} `true` if the selection changed.
   */ _replaceServerSelection = /*#__PURE__*/ new WeakSet(), /**
   * Repaints the grid. Under `renderMode: 'onChange'` a cell is repainted only when it is marked,
   * and the selected-row class is state of this plugin's own.
   */ _refreshView = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the physical rows in the scope.
   *
   * @param {string} [scope] The scope. Defaults to the `selectAll` setting.
   * @param {boolean} [selectableOnly=true] Whether to skip the rows that cannot be selected.
   * @returns {number[]}
   */ _getRowsInScope = /*#__PURE__*/ new WeakSet(), /**
   * The visual range of the page the Pagination plugin shows.
   *
   * @returns {Array|null}
   */ _getCurrentPageRange = /*#__PURE__*/ new WeakSet(), /**
   * Returns the trimming or hiding map registered under the name, if any.
   *
   * @param {string} mapName The name the map is registered under.
   * @returns {object|undefined}
   */ _getFlagMap = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the physical row is selected. A loop over rows uses `#createRowChecks()` instead.
   *
   * @param {number|null} physicalRow Physical row index.
   * @returns {boolean}
   */ _isPhysicalRowSelected = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the physical row can be selected. A loop over rows uses `#createRowChecks()`
   * instead.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {boolean}
   */ _isPhysicalRowSelectable = /*#__PURE__*/ new WeakSet(), /**
   * The NestedRows plugin instance, looked up once: `getPlugin()` resolves the name on every call,
   * which cost a scroll frame several times its own time when it ran for every painted cell. The
   * instance lives as long as the grid; whether it is enabled is read where it matters.
   *
   * @returns {object|undefined}
   */ _getNestedRowsPlugin = /*#__PURE__*/ new WeakSet(), /**
   * Returns the row checks shared by every cell and header one draw paints, so a draw resolves the
   * bound column, the NestedRows plugin and the settings once instead of once per cell. Scroll draws
   * run no render hook, so the checks live until the end of the current task, and every change of the
   * selection, the data that the checks read, the settings, or the row indexes drops them sooner.
   * Only the rendering hooks read them; the public API builds fresh checks.
   *
   * @returns {RowChecks}
   */ _getDrawRowChecks = /*#__PURE__*/ new WeakSet(), /**
   * Drops the row checks shared by one draw.
   */ _dropDrawRowChecks = /*#__PURE__*/ new WeakMap(), /**
   * Resolves what the per-row checks need once, and returns the checks.
   *
   * @returns {RowChecks}
   */ _createRowChecks = /*#__PURE__*/ new WeakSet(), /**
   * Resolves how the rows of a NestedRows tree are selected. A parent cannot show a mixed state in a
   * bound checkbox column, and the `'singleRow'` mode selects one row, so both fall back to `'self'`.
   *
   * @param {number|null} boundColumn The bound column, if any.
   * @param {boolean} hasNestedRows Whether the NestedRows plugin is enabled.
   * @returns {string|null} `null` without the NestedRows plugin.
   */ _resolveGroupSelects = /*#__PURE__*/ new WeakSet(), /**
   * Returns the state of every row of the NestedRows tree, computed once per change.
   *
   * @param {object} dataManager The NestedRows data manager.
   * @param {Function} isRowSelectable Tells whether a row can be selected on its own.
   * @returns {object}
   */ _getGroupTree = /*#__PURE__*/ new WeakSet(), /**
   * Computes the state of every row of the NestedRows tree in one pass. Only the leaves store a
   * selection; a parent is checked when every selectable leaf under it is selected, mixed when some
   * are, and selectable when it has a selectable leaf. A parent that `isRowSelectable` rejects makes
   * the rows under it unselectable too.
   *
   * @param {object} dataManager The NestedRows data manager.
   * @param {Function} isRowSelectable Tells whether a row can be selected on its own.
   * @returns {object}
   */ _computeGroupTree = /*#__PURE__*/ new WeakSet(), /**
   * Replaces every parent in the list with the leaves under it (`groupSelects: 'descendants'`): the
   * leaves hold the selection.
   *
   * @param {number[]} physicalRows Physical row indexes.
   * @param {object} checks The row checks.
   * @param {Function} [isExcluded] Tells whether a leaf under a parent is out of the list.
   * @returns {number[]} Physical indexes of leaves, in ascending order.
   */ _expandGroupsToLeaves = /*#__PURE__*/ new WeakSet(), /**
   * The cell meta of a row in the bound column, resolved by the physical row, so a row the filters
   * removed still gets its own meta (a `cells` callback or `setCellMeta()` read-only flag included).
   *
   * @param {number} physicalRow Physical row index.
   * @param {number} boundColumn Visual index of the bound column.
   * @returns {object}
   */ _getBoundMeta = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether the row shows a checkbox at all.
   *
   * @param {number} physicalRow Physical row index.
   * @param {RowChecks} [checks] The checks to ask. The render path passes the per-draw ones, which keeps
   * `hideDisabledCheckboxes` from building new checks for every painted cell.
   * @returns {boolean}
   */ _hasRowCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * Translates visual rows into physical ones, dropping the ones that do not exist.
   *
   * @param {number[]} rows Visual row indexes.
   * @returns {number[]}
   */ _toPhysicalRows = /*#__PURE__*/ new WeakSet(), /**
   * The visual column the checkboxes are rendered in with `checkboxLocation: 'firstColumn'`, or
   * `null` with the other location.
   *
   * @returns {number|null}
   */ _getCheckboxColumn = /*#__PURE__*/ new WeakSet(), /**
   * Warns once when `checkboxLocation: 'firstColumn'` draws the row checkboxes into a checkbox column:
   * every cell then shows two checkboxes, and Space toggles the row selection, not the cell value.
   *
   * @param {number} column Visual column index of the column the checkboxes are drawn in.
   */ _warnIfFirstColumnIsCheckboxColumn = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the checkboxes are drawn in the plugin's row header column: with
   * `checkboxLocation: 'rowHeader'`, and as the fallback of a bound column that does not resolve to a
   * checkbox column (`getBoundColumn()` warns about it once).
   *
   * @returns {boolean}
   */ _isRowHeaderLocation = /*#__PURE__*/ new WeakSet(), /**
   * The column coordinate of the plugin's row header column (negative, like every row header), or
   * `null` with `checkboxLocation: 'firstColumn'`.
   *
   * @returns {number|null}
   */ _getRowHeaderColumnCoord = /*#__PURE__*/ new WeakSet(), /**
   * Creates or updates the checkbox inside the container.
   *
   * @param {HTMLElement} container The element the checkbox lives in.
   * @param {object} state The checkbox state.
   * @param {boolean} state.checked Whether the checkbox is checked.
   * @param {boolean} state.indeterminate Whether the checkbox shows the mixed state.
   * @param {boolean} state.disabled Whether the checkbox is disabled.
   * @param {boolean} state.hidden Whether the checkbox is hidden.
   * @param {string} state.label The accessible label.
   * @param {Node|null} [before] The node to insert a new checkbox before.
   */ _renderCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * Removes the plugin's checkbox from the container, if it holds one.
   *
   * @param {HTMLElement|null} container The element to clean.
   */ _removeCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * Removes the "select all" checkbox, and the classes that come with it, from every column header
   * (overlays included). Core keeps a header's content on the next render and a disabled plugin runs
   * no `afterGetColHeader`, so the checkbox would otherwise stay in the header with nothing behind it.
   */ _removeHeaderCheckboxes = /*#__PURE__*/ new WeakSet(), /**
   * The state the checkbox of a row shows. A row that shows no checkbox (`checkboxes` returns
   * `false` for it, or `hideDisabledCheckboxes` hides it) gets `hidden: true`: in the first column
   * location a hidden placeholder keeps the cell values from shifting between rows. A hidden checkbox
   * is also disabled, and a press on it toggles nothing.
   *
   * @param {number} visualRow Visual row index.
   * @returns {object|null} `null` when the row does not exist.
   */ _getRowCheckboxState = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the row shows a checkbox the user can see (and so press).
   *
   * @param {number} visualRow Visual row index.
   * @returns {boolean}
   */ _hasVisibleRowCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the "select all" checkbox is shown: `headerCheckbox` is on, in the `'multiRow'`
   * mode. Without it the corner (or the first column's header) is a plain header: no checkbox, no
   * pointer cursor, and a press on it selects nothing.
   *
   * @returns {boolean}
   */ _hasHeaderCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * The state the "select all" checkbox shows.
   *
   * @returns {object}
   */ _getHeaderCheckboxRenderState = /*#__PURE__*/ new WeakSet(), /**
   * Registers the Space shortcut that toggles the row (or every row) under the focused header.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether Space on the focused cell should toggle row selection: a data cell that is not a
   * checkbox cell (a checkbox cell keeps its own Space, which checks it).
   *
   * @returns {boolean}
   */ _isHighlightOnDataCell = /*#__PURE__*/ new WeakSet(), /**
   * Toggles the rows of every selected range: selects all of them when any is not selected yet (the
   * same "mixed checks everything" rule as the header), deselects them otherwise.
   */ _toggleSelectedRanges = /*#__PURE__*/ new WeakSet(), /**
   * Runs `afterRowSelectionChange`, and tells assistive technology what a user action changed. A
   * single row is named; a bigger change reports the count in the "select all" scope.
   *
   * @param {number[]} selected Physical rows that were selected.
   * @param {number[]} deselected Physical rows that were deselected.
   * @param {RowSelectionSource} source The source of the change.
   */ _notifyChange = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the focused cell or header holds one of the plugin's checkboxes.
   *
   * @returns {boolean}
   */ _isHighlightOnCheckbox = /*#__PURE__*/ new WeakSet(), /**
   * Handles a press on a checkbox: toggles the row or every row, and keeps the press from
   * changing the cell selection.
   *
   * @param {MouseEvent} event The `mousedown` event.
   * @param {CellCoords} coords The coordinates of the pressed cell.
   * @param {HTMLTableCellElement} TD The pressed cell.
   */ _onBeforeOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Selects rows on a click on a cell, when `enableClickSelection` allows it.
   *
   * @param {MouseEvent} event The `mousedown` event.
   * @param {CellCoords} coords The coordinates of the clicked cell.
   */ _onAfterOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the browser focus off the checkbox on every press. On a touch device Walkontable drops the
   * browser's own `mousedown` that follows a tap (it already ran the press from `touchend`), so the
   * plugin's hook never sees it and its default action would focus the input. A focused input is
   * then skipped by Walkontable's "press on the focused element" guard, and a second tap on the same
   * checkbox would do nothing.
   *
   * @param {MouseEvent} event The `mousedown` event.
   */ _onRootMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Keeps a click from flipping a checkbox on its own. The state was already applied on
   * `mousedown` and rendered; letting the browser toggle it again would show the opposite.
   *
   * @param {MouseEvent} event The `click` event.
   */ _onRootClick = /*#__PURE__*/ new WeakMap(), /**
   * Adds the plugin's column to the row headers.
   *
   * @param {Function[]} renderers The row header renderers.
   */ _onAfterGetRowHeaderRenderers = /*#__PURE__*/ new WeakMap(), /**
   * Renders one cell of the plugin's row header column.
   *
   * Walkontable reuses header cells across renders, so the cell may still hold core's row header
   * (a `.relative` container with the `.rowHeader` label) or another column's content. Only a
   * container this plugin built, marked with its own class, is kept; anything else is emptied, so
   * no stale row number shows in this column, and core rebuilds its own label in a cell this plugin
   * left (core's `appendRowHeader()` empties a container without `.rowHeader`).
   *
   * @param {number|null} visualRow Visual row index.
   * @param {HTMLTableCellElement} TH The header cell.
   */ _renderRowHeaderCell = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a column header holds the "select all" checkbox. A corner holds it only when the
   * checkbox is in a row header column (a negative coordinate), and the right corner is the one at that
   * position: in a grid scrolled horizontally the rendering engine offsets every corner's index, so
   * `column` cannot name it. Any other header holds it when its own column is the checkbox column.
   *
   * @param {number} column Visual column index the hook was called with.
   * @param {number} cornerIndex The header's position among the corners of its table, or `-1`.
   * @param {number|null} checkboxColumn The column coordinate the checkbox lives in.
   * @returns {boolean}
   */ _isCheckboxHeader = /*#__PURE__*/ new WeakSet(), /**
   * Renders the "select all" checkbox into the column header it belongs to, and removes a stale
   * one from any other header (header cells are reused).
   *
   * @param {number} column Visual column index (negative for the corner).
   * @param {HTMLTableCellElement} TH The header cell.
   */ _onAfterGetColHeader = /*#__PURE__*/ new WeakMap(), /**
   * Marks the row header of a selected row.
   *
   * @param {number} row Visual row index.
   * @param {HTMLTableCellElement} TH The row header cell.
   */ _onAfterGetRowHeader = /*#__PURE__*/ new WeakMap(), /**
   * Marks the cells of a selected row, and renders the checkbox into the first column with
   * `checkboxLocation: 'firstColumn'`.
   *
   * @param {HTMLTableCellElement} TD The cell.
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   */ _onAfterRenderer = /*#__PURE__*/ new WeakMap(), /**
   * Sizes the plugin's row header column to fit the checkbox.
   *
   * @param {number|number[]} rowHeaderWidth The width(s) resolved so far.
   * @returns {number|number[]}
   */ _onModifyRowHeaderWidth = /*#__PURE__*/ new WeakMap(), /**
   * Widens the first column by the checkbox with `checkboxLocation: 'firstColumn'`, when its width
   * came from AutoColumnSize (which measures the cells without the checkbox). A width the user set
   * is left alone.
   *
   * @param {number} width The column width.
   * @param {number} column Visual column index.
   * @returns {number}
   */ _onModifyColWidth = /*#__PURE__*/ new WeakMap(), /**
   * The width a cell needs to fit the checkbox, from the theme's variables.
   *
   * @returns {number}
   */ _getCheckboxCellWidth = /*#__PURE__*/ new WeakSet(), /**
   * The horizontal cell padding, from the theme's variables.
   *
   * @returns {number}
   */ _getCellPadding = /*#__PURE__*/ new WeakSet(), /**
   * Lets `beforeRowSelectionChange` veto an edit of the bound column that would select or deselect
   * rows: a click on a cell's checkbox, Space, a paste, an autofill. A vetoed change is dropped.
   *
   * @param {Array} changes The changes, `[row, prop, oldValue, newValue]`.
   * @param {string} source The change source.
   */ _onBeforeChange = /*#__PURE__*/ new WeakMap(), /**
   * Reports an edit of the bound column that selected or deselected rows, and repaints the rows.
   *
   * @param {Array|null} changes The changes, `[row, prop, oldValue, newValue]`.
   * @param {string} source The change source.
   */ _onAfterChange = /*#__PURE__*/ new WeakMap(), /**
   * Records the rows a write of the plugin's own to the bound column really changed. While the write
   * runs, `#writeBoundColumn()` collects them and reports them once; a write an asynchronous validator
   * held lands later, and is reported here with the source of the change that started it.
   *
   * @param {object} flips The rows that got selected and deselected.
   * @param {number[]} flips.selected Physical rows that got selected.
   * @param {number[]} flips.deselected Physical rows that got deselected.
   */ _collectOwnBoundWrite = /*#__PURE__*/ new WeakSet(), /**
   * Drops the "select all" state before the render an edit runs ahead of `afterChange`, and, when the
   * edit writes the bound column, marks the cells: under `renderMode: 'onChange'` the row tint
   * (`htRowSelected`) is state of this plugin's own, and an unmarked row would keep the tint of the
   * previous render until the next change.
   *
   * @param {Array|null} changes The changes, `[row, prop, oldValue, newValue]`.
   */ _onBeforeChangeRender = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether an edit can change which rows are selected or selectable: it writes the bound
   * column, an `isRowSelectable` function is set (it may read any value of the row), or a bound cell's
   * meta may read the row's values (see `#boundMetaMayReadData()`). Any other edit keeps the cached
   * "select all" state, which on a large grid is a full scan.
   *
   * @param {Array} changes The changes, `[row, prop, oldValue, newValue]`.
   * @returns {boolean}
   */ _affectsSelectionState = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the meta of a bound cell can depend on the data: a `cells` or `columns` function, or
   * a `beforeGetCellMeta`/`afterGetCellMeta` listener, may make the cell read-only (or not a checkbox)
   * from another column of its row, and a read-only bound cell is not selectable.
   *
   * @returns {boolean}
   */ _boundMetaMayReadData = /*#__PURE__*/ new WeakSet(), /**
   * Drops the "select all" state when `setCellMeta()` or `removeCellMeta()` changes a cell's meta in
   * bound mode, or an undo or a redo may have restored one: a bound cell's `readOnly` and `type` decide
   * whether its row is selectable. Both sides of the undo are covered, as in CheckboxHeader: the render
   * inside the undo runs between them.
   */ _onCellMetaChange = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether any of the changes writes the bound column.
   *
   * @param {Array} changes The changes, `[row, prop, oldValue, newValue]`.
   * @returns {boolean}
   */ _touchesBoundColumn = /*#__PURE__*/ new WeakSet(), /**
   * Finds the changes to the bound column that flip a row's checked state.
   *
   * @param {Array} changes The changes, `[row, prop, oldValue, newValue]`.
   * @param {RowChecks|null} checksBeforeChange The checks to read the state before the change from, in
   * `beforeChange`, where the data still holds it; there the changes that would select a row
   * `isRowSelectable` rejects are marked too. `null` after the change, where the change's own old value
   * is used.
   * @param {Function} [toPhysicalRow] Resolves a change to a physical row. Defaults to the row of the change's
   * record (`getPhysicalRowOfChange()`, which also answers for a record a filter took out of the visual space while
   * the change waited for its validator); source-data changes already carry physical rows.
   * @returns {object|null} The physical rows that get selected and deselected, the indexes of those
   * changes, and the indexes of the changes that would select a row `isRowSelectable` rejects.
   */ _collectBoundFlips = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether the `isRowSelectable` option rejects the row.
   *
   * @param {number} physicalRow Physical row index.
   * @returns {boolean}
   */ _isRejectedByIsRowSelectable = /*#__PURE__*/ new WeakSet(), /**
   * Reports a `setSourceDataAtCell()` write to the bound column, an undo or redo of a bound selection
   * change included, as a selection change. It runs before the write's render.
   *
   * @param {Array} changes The changes, `[physicalRow, prop, oldValue, newValue]` each.
   * @param {string} [source] The change source.
   */ _onAfterSetSourceDataAtCell = /*#__PURE__*/ new WeakMap(), /**
   * Maps a change source to the row selection source the hooks report.
   *
   * @param {string} source The change source.
   * @returns {RowSelectionSource}
   */ _toSelectionSource = /*#__PURE__*/ new WeakSet(), /**
   * Drops the "select all" state when the selection map changes. The map also changes without the
   * plugin's involvement: rows are inserted and removed, and undo restores a removed row's flag.
   */ _onMapChange = /*#__PURE__*/ new WeakMap(), /**
   * Drops the "select all" state when rows are filtered, trimmed, hidden, or reordered.
   */ _onRowIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), /**
   * Drops the "select all" state.
   */ _invalidateHeaderSummary = /*#__PURE__*/ new WeakMap(), /**
   * Drops the resolved bound column: the columns, their settings, or the data changed.
   */ _invalidateBoundColumn = /*#__PURE__*/ new WeakMap(), /**
   * Forgets the row ids the server removed. A removed row would otherwise stay in the selection by row
   * id: counted in the "select all" state and the menu, and exported by `getServerSelection()`.
   * `afterRowsMutation` runs after a successful `onRowsRemove` and before the refetch, which then
   * re-reads the loaded rows' state from the pruned selection.
   *
   * @param {string} operation The mutation kind.
   * @param {object} payload The mutation payload.
   */ _onAfterRowsMutation = /*#__PURE__*/ new WeakMap(), /**
   * `loadData()` starts with no selection: the index mapper rebuilds the map with its default value.
   * `updateData()` keeps it, flag by physical row: the index mapper only fits the map to the new length,
   * as it keeps the hidden and trimmed rows. The wrappers send every new `data` prop through
   * `updateData()`, so an application that replaces the array on every edit keeps its selection.
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the number of rows matching the server query, which the "select all" checkbox counts.
   *
   * @param {object} payload The DataProvider response.
   * @param {number} payload.totalRows The number of rows matching the query.
   */ _onAfterDataProviderFetch = /*#__PURE__*/ new WeakMap(), /**
   * Returns the bulk actions for the default context menu: remove the selected rows, and clear the
   * selection. Both are hidden while nothing is selected.
   *
   * @returns {object[]}
   */ _createMenuEntries = /*#__PURE__*/ new WeakSet(), /**
   * Re-renders the translated labels.
   */ _onAfterLanguageChange = /*#__PURE__*/ new WeakMap();
/**
 * @plugin RowSelection
 * @class RowSelection
 *
 * @description
 * The `RowSelection` plugin lets the user select rows with checkboxes, the way a "select all" checkbox
 * works in a mail client or a file manager. The row selection is a state of its own: it is not the
 * cell selection, and the plugin never writes it into the data.
 *
 * By default, the checkboxes are rendered in an extra row header column, and the "select all"
 * checkbox in the corner above it. Set `checkboxLocation` to `'firstColumn'` to render them in the
 * first visible column instead.
 *
 * The selection follows its rows when you sort, filter, move, add, or remove rows.
 * {@link Core#loadData} clears it. {@link Core#updateData} keeps it by row position: the row at each
 * selected position stays selected, whatever record the new data puts there. The framework wrappers
 * call `updateData()` when you pass new `data`, so the selection survives an update that replaces the
 * array. To start over after an update, call {@link RowSelection#deselectAll}. A selection kept in a
 * checkbox column of the data (`checkboxLocation: { column }`) is read from the new data instead.
 *
 * You can set the following configuration options:
 *
 * | Option | Required | Type | Default | Description |
 * |---|---|---|---|---|
 * | `mode` | No | String | `'multiRow'` | `'multiRow'` lets the user select many rows, `'singleRow'` at most one |
 * | `checkboxes` | No | Boolean \| Function | `true` | Shows the row checkboxes. A function `(rowData, physicalRow) => boolean` decides per row |
 * | `headerCheckbox` | No | Boolean | `true` | Shows the "select all" checkbox (`'multiRow'` mode only) |
 * | `selectAll` | No | String | `'all'` | The rows "select all" acts on: `'all'`, `'filtered'`, or `'currentPage'` |
 * | `enableClickSelection` | No | Boolean \| String | `false` | Lets a click on a cell select its row: `true`, `'enableSelection'`, or `'enableDeselection'` |
 * | `isRowSelectable` | No | Function | - | `(rowData, physicalRow) => boolean`. A row that returns `false` cannot be selected |
 * | `hideDisabledCheckboxes` | No | Boolean | `false` | Hides the checkboxes of the rows that cannot be selected, instead of disabling them |
 * | `checkboxLocation` | No | String \| Object | `'rowHeader'` | `'rowHeader'`, `'firstColumn'`, or `{ column }`: a checkbox column whose values are the selection |
 * | `groupSelects` | No | String | `'descendants'` | How the rows of a [`NestedRows`](@/api/nestedRows.md) tree are selected: `'descendants'`, `'self'`, or `'topLevel'` |
 *
 * The "select all" checkbox always describes the rows a click on it acts on. When some of them are
 * selected, it shows the mixed state, and a click selects all of them. Rows hidden by the
 * [`HiddenRows`](@/api/hiddenRows.md) plugin and rows trimmed by the [`TrimRows`](@/api/trimRows.md)
 * plugin are never in its scope, nor in a Shift+click range or a range toggled with Space. With
 * `headerCheckbox: false` or the `'singleRow'` mode, the corner shows no checkbox and a click on it
 * selects nothing.
 *
 * With the [`NestedRows`](@/api/nestedRows.md) plugin, `groupSelects` sets how the rows of the tree
 * are selected. With `'descendants'` (the default), selecting a parent row selects every row under
 * it, and a parent shows a mixed state while only some of the rows under it are selected. With
 * `'self'`, every row is selected on its own. With `'topLevel'`, only the top-level rows can be
 * selected. The `'singleRow'` mode and a bound checkbox column (`checkboxLocation: { column }`) use
 * `'self'` in place of `'descendants'`.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   rowHeaders: true,
 *   rowSelection: {
 *     selectAll: 'filtered',
 *     isRowSelectable: (rowData) => rowData.status !== 'archived',
 *   },
 *   afterRowSelectionChange() {
 *     console.log(hot.getPlugin('rowSelection').getSelectedRowsData());
 *   },
 * });
 *
 * const rowSelectionPlugin = hot.getPlugin('rowSelection');
 *
 * // select the rows at visual indexes 0 and 2
 * rowSelectionPlugin.selectRows([0, 2]);
 *
 * // select every row in the "select all" scope
 * rowSelectionPlugin.selectAll();
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * <HotTable
 *   ref={hotRef}
 *   data={getData()}
 *   rowHeaders={true}
 *   rowSelection={{
 *     selectAll: 'filtered',
 *     isRowSelectable: (rowData) => rowData.status !== 'archived',
 *   }}
 * />
 *
 * const rowSelectionPlugin = hotRef.current.hotInstance.getPlugin('rowSelection');
 *
 * rowSelectionPlugin.selectRows([0, 2]);
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   data: this.getData(),
 *   rowHeaders: true,
 *   rowSelection: {
 *     selectAll: 'filtered',
 *   },
 * };
 * ```
 * :::
 */ export class RowSelection extends BasePlugin {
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
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        return {
            mode: 'multiRow',
            checkboxes: true,
            headerCheckbox: true,
            selectAll: 'all',
            enableClickSelection: false,
            isRowSelectable: undefined,
            hideDisabledCheckboxes: false,
            checkboxLocation: 'rowHeader',
            groupSelects: 'descendants'
        };
    }
    /**
   * Returns the validators the plugin settings are checked against.
   */ static get SETTINGS_VALIDATORS() {
        return {
            mode: (value)=>value === 'multiRow' || value === 'singleRow',
            checkboxes: (value)=>typeof value === 'boolean' || isFunction(value),
            headerCheckbox: (value)=>typeof value === 'boolean',
            selectAll: (value)=>isSelectAllScope(value),
            enableClickSelection: (value)=>typeof value === 'boolean' || value === 'enableSelection' || value === 'enableDeselection',
            isRowSelectable: (value)=>value === undefined || isFunction(value),
            hideDisabledCheckboxes: (value)=>typeof value === 'boolean',
            groupSelects: (value)=>value === 'descendants' || value === 'self' || value === 'topLevel',
            checkboxLocation: (value)=>value === 'rowHeader' || value === 'firstColumn' || isPlainObject(value) && [
                    'string',
                    'number'
                ].includes(typeof value.column)
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link RowSelection#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        _class_private_field_set(this, _settings, _class_private_method_get(this, _resolveSettings, resolveSettings).call(this));
        _class_private_field_set(this, _selectedRowsMap, this.hot.rowIndexMapper.createAndRegisterIndexMap(this.pluginName, 'physicalIndexToValue', false));
        _class_private_field_get(this, _selectedRowsMap).addLocalHook('change', _class_private_field_get(this, _onMapChange));
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.columnIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _invalidateBoundColumn));
        _class_private_field_set(this, _boundColumnCache, undefined);
        this.addHook('afterGetRowHeaderRenderers', _class_private_field_get(this, _onAfterGetRowHeaderRenderers));
        this.addHook('afterGetColHeader', _class_private_field_get(this, _onAfterGetColHeader));
        this.addHook('afterGetRowHeader', _class_private_field_get(this, _onAfterGetRowHeader));
        this.addHook('beforeRender', _class_private_field_get(this, _dropDrawRowChecks));
        this.addHook('afterRenderer', _class_private_field_get(this, _onAfterRenderer));
        this.addHook('modifyRowHeaderWidth', _class_private_field_get(this, _onModifyRowHeaderWidth));
        this.addHook('modifyColWidth', _class_private_field_get(this, _onModifyColWidth));
        this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _onBeforeOnCellMouseDown));
        this.addHook('afterOnCellMouseDown', _class_private_field_get(this, _onAfterOnCellMouseDown));
        this.addHook('beforeChange', _class_private_field_get(this, _onBeforeChange));
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChange));
        // An edit renders before `afterChange` runs; the header state must be dropped, and the bound
        // column's rows marked, before that render.
        this.addHook('beforeChangeRender', _class_private_field_get(this, _onBeforeChangeRender));
        // `setSourceDataAtCell()`, which UndoRedo restores through, fires no `afterChange`. A listener
        // makes core read the old value of every source write, so only a bound column adds one.
        if (isPlainObject(_class_private_field_get(this, _settings).checkboxLocation)) {
            this.addHook('afterSetSourceDataAtCell', _class_private_field_get(this, _onAfterSetSourceDataAtCell));
        }
        this.addHook('afterSetCellMeta', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('afterRemoveCellMeta', _class_private_field_get(this, _onCellMetaChange));
        // UndoRedo restores cell meta through the meta manager, which fires no `afterSetCellMeta`.
        this.addHook('beforeUndo', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('beforeRedo', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('afterUndo', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('afterRedo', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _invalidateBoundColumn));
        this.addHook('afterRowsMutation', _class_private_field_get(this, _onAfterRowsMutation));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('afterUpdateData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('afterPageChange', _class_private_field_get(this, _invalidateHeaderSummary));
        this.addHook('afterDataProviderFetch', _class_private_field_get(this, _onAfterDataProviderFetch));
        this.addHook('afterLanguageChange', _class_private_field_get(this, _onAfterLanguageChange));
        registerMenuEntries(this, ()=>_class_private_method_get(this, _createMenuEntries, createMenuEntries).call(this), {
            contextMenu: {}
        });
        this.eventManager.addEventListener(this.hot.rootElement, 'mousedown', _class_private_field_get(this, _onRootMouseDown));
        this.eventManager.addEventListener(this.hot.rootElement, 'click', _class_private_field_get(this, _onRootClick));
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`rowSelection`](@/api/options.md#rowselection)
   */ updatePlugin() {
        // The selection survives a settings update: only the configuration changes. Disabling the
        // plugin unregisters the map and drops the selection by row id, so both are carried over by hand.
        const selectedValues = _class_private_field_get(this, _selectedRowsMap) ? _class_private_field_get(this, _selectedRowsMap).getValues().slice() : null;
        const rowIdSelection = _class_private_field_get(this, _rowIdSelection);
        const serverTotalRows = _class_private_field_get(this, _serverTotalRows);
        const anchorPhysicalRow = _class_private_field_get(this, _anchorPhysicalRow);
        this.disablePlugin();
        this.enablePlugin();
        _class_private_field_set(this, _rowIdSelection, rowIdSelection);
        _class_private_field_set(this, _serverTotalRows, serverTotalRows);
        _class_private_field_set(this, _anchorPhysicalRow, anchorPhysicalRow);
        if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
            _class_private_method_get(this, _hydrateFromRowIds, hydrateFromRowIds).call(this);
        } else if (selectedValues && selectedValues.length === this.hot.rowIndexMapper.getNumberOfIndexes()) {
            _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>_class_private_field_get(this, _selectedRowsMap).setValues(selectedValues));
        }
        if (_class_private_method_get(this, _getSettings, getSettings).call(this).mode === 'singleRow') {
            _class_private_method_get(this, _reduceToSingleRow, reduceToSingleRow).call(this);
        }
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        this.hot.getShortcutManager().getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.columnIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _invalidateBoundColumn));
        this.hot.rowIndexMapper.unregisterMap(this.pluginName);
        _class_private_method_get(this, _removeHeaderCheckboxes, removeHeaderCheckboxes).call(this);
        _class_private_field_set(this, _selectedRowsMap, null);
        _class_private_field_set(this, _settings, null);
        _class_private_field_set(this, _rowHeaderRendererIndex, -1);
        _class_private_field_set(this, _anchorPhysicalRow, null);
        _class_private_field_set(this, _headerSummaryCache, null);
        _class_private_field_set(this, _drawRowChecks, null);
        _class_private_field_set(this, _groupTree, null);
        _class_private_field_set(this, _boundColumnCache, undefined);
        _class_private_field_set(this, _boundWrite, null);
        // A disabled plugin has no selection: re-enabling it must not bring back a server selection the
        // client grid no longer shows. `updatePlugin()` carries both over by hand.
        _class_private_field_set(this, _rowIdSelection, new RowIdSelection());
        _class_private_field_set(this, _serverTotalRows, 0);
    }
    /**
   * Checks whether the row is selected.
   *
   * @param {number} row Visual row index.
   * @returns {boolean}
   */ isRowSelected(row) {
        return _class_private_method_get(this, _isPhysicalRowSelected, isPhysicalRowSelected).call(this, this.hot.toPhysicalRow(row));
    }
    /**
   * Checks whether the row can be selected. A row cannot be selected when the `isRowSelectable`
   * function returns `false` for it or for a parent above it, when it is a nested row and
   * `groupSelects` is `'topLevel'`, when it is a parent with no selectable row under it
   * (`groupSelects: 'descendants'`), or when its cell in a bound checkbox column is read-only.
   *
   * @param {number} row Visual row index.
   * @returns {boolean}
   */ isRowSelectable(row) {
        const physicalRow = this.hot.toPhysicalRow(row);
        return physicalRow !== null && _class_private_method_get(this, _isPhysicalRowSelectable, isPhysicalRowSelectable).call(this, physicalRow);
    }
    /**
   * Selects the rows. Rows that cannot be selected are skipped. In the `'singleRow'` mode, only the
   * last row of the list is selected, and every other row is deselected.
   *
   * @param {number[]} rows Visual row indexes.
   * @returns {boolean} `true` if the selection changed.
   */ selectRows(rows) {
        return _class_private_method_get(this, _select, select).call(this, _class_private_method_get(this, _toPhysicalRows, toPhysicalRows).call(this, rows), 'api');
    }
    /**
   * Deselects the rows.
   *
   * @param {number[]} rows Visual row indexes.
   * @returns {boolean} `true` if the selection changed.
   */ deselectRows(rows) {
        return _class_private_method_get(this, _applyChange, applyChange).call(this, [], _class_private_method_get(this, _toPhysicalRows, toPhysicalRows).call(this, rows), 'api');
    }
    /**
   * Toggles the selection of the row.
   *
   * @param {number} row Visual row index.
   * @returns {boolean} `true` if the selection changed.
   */ toggleRow(row) {
        return _class_private_method_get(this, _toggleRow, toggleRow).call(this, row, 'api');
    }
    /**
   * Selects every selectable row in the scope.
   *
   * @param {string} [scope] `'all'`, `'filtered'`, or `'currentPage'`. Defaults to the `selectAll` setting.
   * @returns {boolean} `true` if the selection changed.
   */ selectAll(scope) {
        if (_class_private_method_get(this, _getSettings, getSettings).call(this).mode === 'singleRow') {
            return false;
        }
        if (_class_private_method_get(this, _isServerWideScope, isServerWideScope).call(this, scope)) {
            return _class_private_method_get(this, _applyServerWide, applyServerWide).call(this, true, 'api');
        }
        return _class_private_method_get(this, _applyChange, applyChange).call(this, _class_private_method_get(this, _getRowsInScope, getRowsInScope).call(this, scope), [], 'api');
    }
    /**
   * Deselects every row in the scope.
   *
   * @param {string} [scope] `'all'`, `'filtered'`, or `'currentPage'`. Defaults to `'all'`, so that
   * a call clears the whole selection, rows filtered out included.
   * @returns {boolean} `true` if the selection changed.
   */ deselectAll(scope = 'all') {
        if (_class_private_method_get(this, _isServerWideScope, isServerWideScope).call(this, scope)) {
            return _class_private_method_get(this, _applyServerWide, applyServerWide).call(this, false, 'api');
        }
        const rows = scope === 'all' ? this.getSelectedPhysicalRows() : _class_private_method_get(this, _getRowsInScope, getRowsInScope).call(this, scope, false);
        return _class_private_method_get(this, _applyChange, applyChange).call(this, [], rows, 'api');
    }
    /**
   * Returns the visual indexes of the selected rows, in visual order. Selected rows the
   * [`Filters`](@/api/filters.md) plugin filtered out have no visual index and are not listed - use
   * {@link RowSelection#getSelectedPhysicalRows} or {@link RowSelection#getSelectedRowsData} for them.
   *
   * @returns {number[]}
   */ getSelectedRows() {
        const selected = [];
        const rowsCount = this.hot.countRows();
        const { isSelected } = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
        for(let visualRow = 0; visualRow < rowsCount; visualRow++){
            if (isSelected(this.hot.toPhysicalRow(visualRow))) {
                selected.push(visualRow);
            }
        }
        return selected;
    }
    /**
   * Returns the physical indexes of the selected rows, including the rows the
   * [`Filters`](@/api/filters.md) plugin filtered out.
   *
   * @returns {number[]}
   */ getSelectedPhysicalRows() {
        const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
        if (checks.groupMode || this.getBoundColumn() !== null) {
            const selected = [];
            const count = this.hot.rowIndexMapper.getNumberOfIndexes();
            const { isSelected } = checks;
            for(let physicalRow = 0; physicalRow < count; physicalRow++){
                if (isSelected(physicalRow)) {
                    selected.push(physicalRow);
                }
            }
            return selected;
        }
        const values = _class_private_field_get(this, _selectedRowsMap)?.getValues() ?? [];
        const selected = [];
        for(let physicalRow = 0; physicalRow < values.length; physicalRow++){
            if (values[physicalRow] === true) {
                selected.push(physicalRow);
            }
        }
        return selected;
    }
    /**
   * Returns the source data of the selected rows, in physical order, including the rows the
   * [`Filters`](@/api/filters.md) plugin filtered out. With a server-backed grid (the
   * [`DataProvider`](@/api/dataProvider.md) plugin), only the loaded rows have data: use
   * {@link RowSelection#getServerSelection} for the rest.
   *
   * @returns {Array}
   */ getSelectedRowsData() {
        return this.getSelectedPhysicalRows().map((physicalRow)=>this.hot.getSourceDataAtRow(physicalRow));
    }
    /**
   * Returns the state of the "select all" checkbox: `'checked'`, `'unchecked'`, `'mixed'`, or
   * `'disabled'` (no row in the scope can be selected), with the number of selected and selectable
   * rows in the scope.
   *
   * @returns {{ state: string, selected: number, total: number }}
   */ getHeaderCheckboxState() {
        if (_class_private_method_get(this, _isServerWideScope, isServerWideScope).call(this)) {
            return _class_private_field_get(this, _rowIdSelection).summarize(_class_private_field_get(this, _serverTotalRows));
        }
        if (_class_private_field_get(this, _headerSummaryCache) === null) {
            _class_private_field_set(this, _headerSummaryCache, computeHeaderCheckboxState(_class_private_method_get(this, _getRowsInScope, getRowsInScope).call(this), _class_private_method_get(this, _createRowChecks, createRowChecks).call(this).isSelected));
        }
        return {
            ..._class_private_field_get(this, _headerSummaryCache)
        };
    }
    /**
   * Toggles every selectable row in the scope, the way a click on the "select all" checkbox does:
   * a checked checkbox deselects them, an unchecked or mixed one selects them.
   *
   * @returns {boolean} `true` if the selection changed.
   */ toggleAll() {
        return _class_private_method_get(this, _toggleAll, toggleAll).call(this, 'api');
    }
    /**
   * Removes the selected rows from the grid, in one undo step. Only rows with a visual index are
   * removed: selected rows the [`Filters`](@/api/filters.md) plugin filtered out stay. With a
   * server-backed grid after a "select all", the rows on other pages cannot be removed from the
   * client, so nothing is removed and the method returns `false`.
   *
   * @returns {boolean} `true` if any row was removed.
   */ removeSelectedRows() {
        if (!_class_private_method_get(this, _canRemoveSelectedRows, canRemoveSelectedRows).call(this)) {
            return false;
        }
        const rows = _class_private_method_get(this, _getRemovableRows, getRemovableRows).call(this);
        // Groups of consecutive visual rows, as `alter()` takes them: `[[index, amount], ...]`.
        const groups = [];
        rows.forEach((row)=>{
            const last = groups[groups.length - 1];
            if (last && last[0] + last[1] === row) {
                last[1] += 1;
            } else {
                groups.push([
                    row,
                    1
                ]);
            }
        });
        this.hot.alter('remove_row', groups, undefined, 'RowSelection.remove');
        return true;
    }
    /**
   * Returns the visual index of the checkbox column whose values are the selection
   * (`checkboxLocation: { column }`), or `null` when the selection is not bound to a column.
   *
   * @returns {number|null}
   */ getBoundColumn() {
        if (_class_private_field_get(this, _boundColumnCache) === undefined || !this.enabled) {
            const boundColumn = _class_private_method_get(this, _resolveBoundColumn, resolveBoundColumn).call(this);
            if (!this.enabled) {
                return boundColumn;
            }
            _class_private_field_set(this, _boundColumnCache, boundColumn);
        }
        return _class_private_field_get(this, _boundColumnCache);
    }
    /**
   * Returns the number of selected rows. With a server-backed grid (the
   * [`DataProvider`](@/api/dataProvider.md) plugin) and a "select all" scope other than
   * `'currentPage'`, it counts the rows matching the server query, including the rows on other pages.
   *
   * @returns {number}
   */ getSelectedCount() {
        if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
            return _class_private_field_get(this, _rowIdSelection).summarize(_class_private_field_get(this, _serverTotalRows)).selected;
        }
        const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
        // With `groupSelects: 'descendants'` a parent is a summary of its leaves, so only the leaves count.
        return this.getSelectedPhysicalRows().filter((physicalRow)=>!checks.isGroup(physicalRow)).length;
    }
    /**
   * Returns the selection of a server-backed grid (the [`DataProvider`](@/api/dataProvider.md)
   * plugin) in a form your server can apply to the rows it did not send: `selectAll: false` with the
   * ids of the selected rows, or `selectAll: true` with the ids of the rows deselected after "select
   * all". The ids come from the `dataProvider.rowId` option. Returns `null` without a server-backed grid.
   *
   * @returns {{ selectAll: boolean, toggledRowIds: Array }|null}
   */ getServerSelection() {
        return _class_private_method_get(this, _isServerMode, isServerMode).call(this) ? _class_private_field_get(this, _rowIdSelection).export() : null;
    }
    /**
   * Replaces the selection of a server-backed grid (the [`DataProvider`](@/api/dataProvider.md)
   * plugin), for example to restore one you saved with {@link RowSelection#getServerSelection}.
   *
   * @param {object} selection The selection.
   * @param {boolean} selection.selectAll Whether every row is selected, except `toggledRowIds`.
   * @param {Array} selection.toggledRowIds The row ids that differ from `selectAll`.
   * @returns {boolean} `true` if the selection was applied.
   */ setServerSelection(selection) {
        if (!_class_private_method_get(this, _isServerMode, isServerMode).call(this) || !isPlainObject(selection)) {
            return false;
        }
        const next = new RowIdSelection();
        next.import(selection);
        return _class_private_method_get(this, _replaceServerSelection, replaceServerSelection).call(this, next, 'api');
    }
    /**
   * Returns the checked rows of the loaded dataset, for the sheets bar to keep with a sheet the user
   * leaves: the physical rows checked in the selection map, and with a server-backed grid the selection
   * by row id and the row count of the server query, which belong to that sheet's server. `null` when
   * the plugin is off or the selection lives in a bound checkbox column, whose values travel with the
   * data.
   *
   * @private
   * @returns {object|null}
   */ _exportViewState() {
        if (!this.enabled || this.getBoundColumn() !== null) {
            return null;
        }
        const values = _class_private_field_get(this, _selectedRowsMap)?.getValues() ?? [];
        const rows = [];
        for(let physicalRow = 0; physicalRow < values.length; physicalRow++){
            if (values[physicalRow] === true) {
                rows.push(physicalRow);
            }
        }
        return {
            rows,
            server: _class_private_method_get(this, _isServerMode, isServerMode).call(this) ? _class_private_field_get(this, _rowIdSelection).export() : null,
            serverTotalRows: _class_private_field_get(this, _serverTotalRows)
        };
    }
    /**
   * Puts back the checked rows {@link RowSelection#_exportViewState} returned, or clears them for
   * `null`. The sheets bar calls it on a switch, so it runs no selection hook and announces nothing:
   * the user checked those rows on that sheet before. The selection by row id and the server row count
   * are replaced too, so the rows a server-backed sheet checked never show, or get removed, on another
   * sheet. A physical row past the end of the data is dropped. A bound checkbox column is left alone.
   * In the `'singleRow'` mode at most one row stays selected, by the rule a switch to that mode follows,
   * because the mode may have changed while the sheet was hidden.
   *
   * @private
   * @param {object|null} state The checked rows.
   */ _importViewState(state) {
        const map = _class_private_field_get(this, _selectedRowsMap);
        if (!this.enabled || !map || this.getBoundColumn() !== null) {
            return;
        }
        const rowIdSelection = new RowIdSelection();
        rowIdSelection.import(state?.server ?? {
            selectAll: false,
            toggledRowIds: []
        });
        _class_private_field_set(this, _rowIdSelection, rowIdSelection);
        _class_private_field_set(this, _serverTotalRows, state?.serverTotalRows ?? 0);
        _class_private_field_set(this, _anchorPhysicalRow, null);
        if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
            _class_private_method_get(this, _hydrateFromRowIds, hydrateFromRowIds).call(this);
        } else {
            const values = new Array(this.hot.rowIndexMapper.getNumberOfIndexes()).fill(false);
            (state?.rows ?? []).forEach((physicalRow)=>{
                if (physicalRow < values.length) {
                    values[physicalRow] = true;
                }
            });
            _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>map.setValues(values));
        }
        if (_class_private_method_get(this, _getSettings, getSettings).call(this).mode === 'singleRow') {
            _class_private_method_get(this, _reduceImportedToSingleRow, reduceImportedToSingleRow).call(this);
        }
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_set(this, _selectedRowsMap, null);
        _class_private_field_set(this, _rowIdSelection, new RowIdSelection());
        _class_private_field_set(this, _headerSummaryCache, null);
        _class_private_field_set(this, _groupTree, null);
        _class_private_field_set(this, _nestedRowsPlugin, undefined);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _canRemoveSelectedRows), _class_private_method_init(this, _countRemovableRows), _class_private_method_init(this, _getRemovableRows), _class_private_method_init(this, _resolveBoundColumn), _class_private_method_init(this, _getSettings), _class_private_method_init(this, _resolveSettings), _class_private_method_init(this, _select), _class_private_method_init(this, _selectOnly), _class_private_method_init(this, _reduceToSingleRow), _class_private_method_init(this, _reduceImportedToSingleRow), _class_private_method_init(this, _getSingleRowToKeep), _class_private_method_init(this, _getSingleRowIdSelection), _class_private_method_init(this, _toggleRow), _class_private_method_init(this, _selectRangeTo), _class_private_method_init(this, _createScopeFilter), _class_private_method_init(this, _toggleAll), _class_private_method_init(this, _applyChange), _class_private_method_init(this, _writeBoundColumn), _class_private_method_init(this, _writeSilently), _class_private_method_init(this, _isServerMode), _class_private_method_init(this, _isServerWideScope), _class_private_method_init(this, _getRowId), _class_private_method_init(this, _recordRowIds), _class_private_method_init(this, _hydrateFromRowIds), _class_private_method_init(this, _computeLoadedRowsState), _class_private_method_init(this, _applyServerWide), _class_private_method_init(this, _replaceServerSelection), _class_private_method_init(this, _refreshView), _class_private_method_init(this, _getRowsInScope), _class_private_method_init(this, _getCurrentPageRange), _class_private_method_init(this, _getFlagMap), _class_private_method_init(this, _isPhysicalRowSelected), _class_private_method_init(this, _isPhysicalRowSelectable), _class_private_method_init(this, _getNestedRowsPlugin), _class_private_method_init(this, _getDrawRowChecks), _class_private_method_init(this, _createRowChecks), _class_private_method_init(this, _resolveGroupSelects), _class_private_method_init(this, _getGroupTree), _class_private_method_init(this, _computeGroupTree), _class_private_method_init(this, _expandGroupsToLeaves), _class_private_method_init(this, _getBoundMeta), _class_private_method_init(this, _hasRowCheckbox), _class_private_method_init(this, _toPhysicalRows), _class_private_method_init(this, _getCheckboxColumn), _class_private_method_init(this, _warnIfFirstColumnIsCheckboxColumn), _class_private_method_init(this, _isRowHeaderLocation), _class_private_method_init(this, _getRowHeaderColumnCoord), _class_private_method_init(this, _renderCheckbox), _class_private_method_init(this, _removeCheckbox), _class_private_method_init(this, _removeHeaderCheckboxes), _class_private_method_init(this, _getRowCheckboxState), _class_private_method_init(this, _hasVisibleRowCheckbox), _class_private_method_init(this, _hasHeaderCheckbox), _class_private_method_init(this, _getHeaderCheckboxRenderState), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _isHighlightOnDataCell), _class_private_method_init(this, _toggleSelectedRanges), _class_private_method_init(this, _notifyChange), _class_private_method_init(this, _isHighlightOnCheckbox), _class_private_method_init(this, _renderRowHeaderCell), _class_private_method_init(this, _isCheckboxHeader), _class_private_method_init(this, _getCheckboxCellWidth), _class_private_method_init(this, _getCellPadding), _class_private_method_init(this, _collectOwnBoundWrite), _class_private_method_init(this, _affectsSelectionState), _class_private_method_init(this, _boundMetaMayReadData), _class_private_method_init(this, _touchesBoundColumn), _class_private_method_init(this, _collectBoundFlips), _class_private_method_init(this, _isRejectedByIsRowSelectable), _class_private_method_init(this, _toSelectionSource), _class_private_method_init(this, _createMenuEntries), _class_private_field_init(this, _selectedRowsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowHeaderRendererIndex, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _anchorPhysicalRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _headerSummaryCache, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _settings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowIdSelection, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _serverTotalRows, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowIdWarningShown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _boundColumnWarningShown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _firstColumnWarningShown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _nestedRowsPlugin, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _drawRowChecks, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _groupTree, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _boundColumnCache, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _boundWrite, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dropDrawRowChecks, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRootMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRootClick, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetRowHeaderRenderers, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetColHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetRowHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyRowHeaderWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyColWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeChangeRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onCellMetaChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterSetSourceDataAtCell, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onMapChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRowIndexCacheUpdated, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _invalidateHeaderSummary, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _invalidateBoundColumn, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRowsMutation, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDataProviderFetch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLanguageChange, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _selectedRowsMap, null), _class_private_field_set(this, _rowHeaderRendererIndex, -1), _class_private_field_set(this, _anchorPhysicalRow, null), _class_private_field_set(this, _headerSummaryCache, null), _class_private_field_set(this, _settings, null), _class_private_field_set(this, _rowIdSelection, new RowIdSelection()), _class_private_field_set(this, _serverTotalRows, 0), _class_private_field_set(this, _rowIdWarningShown, false), _class_private_field_set(this, _boundColumnWarningShown, false), _class_private_field_set(this, _firstColumnWarningShown, false), _class_private_field_set(this, _nestedRowsPlugin, undefined), _class_private_field_set(this, _drawRowChecks, null), _class_private_field_set(this, _groupTree, null), _class_private_field_set(this, _boundColumnCache, undefined), _class_private_field_set(this, _boundWrite, null), _class_private_field_set(this, _dropDrawRowChecks, ()=>{
            _class_private_field_set(this, _drawRowChecks, null);
        }), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords, TD)=>{
            const target = eventTargetEl(event);
            // On a touch device Walkontable runs this with the deferred `touchstart` (`event.ts`, `onTouchEnd`),
            // which has no `button`, so a tap counts as a left click.
            if (!target || !(isLeftClick(event) || isTouchEvent(event))) {
                return;
            }
            // With the row header location the whole header cell is the hit area; with the first column
            // location only the checkbox is, because the rest of the cell holds data. The classes are only
            // on a cell that shows a checkbox: a row with no checkbox, and a corner with no "select all"
            // checkbox, are plain headers.
            const isOwnHeaderCell = hasClass(TD, ROW_CELL_CLASS) || hasClass(TD, HEADER_CELL_CLASS);
            const isOwnCheckbox = hasClass(target, CHECKBOX_CLASS) && !hasClass(target, HIDDEN_CHECKBOX_CLASS);
            if (!isOwnCheckbox && !(isOwnHeaderCell && _class_private_method_get(this, _isRowHeaderLocation, isRowHeaderLocation).call(this))) {
                return;
            }
            // The DOM can be one render behind the settings: ask the state, not only the classes.
            if (coords.row < 0 ? !_class_private_method_get(this, _hasHeaderCheckbox, hasHeaderCheckbox).call(this) : !_class_private_method_get(this, _hasVisibleRowCheckbox, hasVisibleRowCheckbox).call(this, coords.row)) {
                return;
            }
            if (coords.row < 0) {
                _class_private_method_get(this, _toggleAll, toggleAll).call(this, 'headerCheckbox');
            } else if (event.shiftKey) {
                _class_private_method_get(this, _selectRangeTo, selectRangeTo).call(this, coords.row, 'checkbox');
            } else {
                _class_private_method_get(this, _toggleRow, toggleRow).call(this, coords.row, 'checkbox');
            }
            // Only the grid's own flag, which makes the table skip selection handling. The shared
            // `stopImmediatePropagation()` helper also sets `cancelBubble`, so the press would never reach
            // `document` and an open menu would not close (DEV-214, see `../collapsibleColumns/`).
            event.isImmediatePropagationEnabled = false;
            // Keeps the browser focus off the checkbox: the keyboard stays with the grid, so Space and the
            // arrow keys keep working after a click.
            event.preventDefault();
            this.eventManager.fireEvent(target, 'mouseup');
        }), _class_private_field_set(this, _onAfterOnCellMouseDown, (event, coords)=>{
            const { enableClickSelection } = _class_private_method_get(this, _getSettings, getSettings).call(this);
            if (enableClickSelection === false || !(isLeftClick(event) || isTouchEvent(event)) || coords.row < 0 || coords.col < 0 || coords.col === this.getBoundColumn()) {
                return;
            }
            const physicalRow = this.hot.toPhysicalRow(coords.row);
            const canSelect = enableClickSelection === true || enableClickSelection === 'enableSelection';
            const canDeselect = enableClickSelection === true || enableClickSelection === 'enableDeselection';
            const isSelected = _class_private_method_get(this, _isPhysicalRowSelected, isPhysicalRowSelected).call(this, physicalRow);
            if (physicalRow === null) {
                return;
            }
            if (event.ctrlKey || event.metaKey) {
                if (isSelected ? canDeselect : canSelect) {
                    _class_private_method_get(this, _toggleRow, toggleRow).call(this, coords.row, 'click');
                }
            } else if (event.shiftKey && canSelect) {
                _class_private_method_get(this, _selectRangeTo, selectRangeTo).call(this, coords.row, 'click');
            } else if (canSelect) {
                _class_private_method_get(this, _selectOnly, selectOnly).call(this, physicalRow, 'click');
                // The anchor moves only to a row the click left selected (a veto leaves it where it was).
                if (_class_private_method_get(this, _isPhysicalRowSelected, isPhysicalRowSelected).call(this, physicalRow)) {
                    _class_private_field_set(this, _anchorPhysicalRow, physicalRow);
                }
            }
        }), _class_private_field_set(this, _onRootMouseDown, (event)=>{
            const target = eventTargetEl(event);
            if (target && hasClass(target, CHECKBOX_CLASS)) {
                event.preventDefault();
            }
        }), _class_private_field_set(this, _onRootClick, (event)=>{
            const target = eventTargetEl(event);
            if (target && hasClass(target, CHECKBOX_CLASS)) {
                event.preventDefault();
            }
        }), _class_private_field_set(this, _onAfterGetRowHeaderRenderers, (renderers)=>{
            if (!_class_private_method_get(this, _isRowHeaderLocation, isRowHeaderLocation).call(this)) {
                _class_private_field_set(this, _rowHeaderRendererIndex, -1);
                return;
            }
            _class_private_field_set(this, _rowHeaderRendererIndex, renderers.length);
            renderers.push((renderableRow, TH)=>{
                const renderableRowIndex = renderableRow;
                const visualRow = renderableRowIndex >= 0 ? this.hot.rowIndexMapper.getVisualFromRenderableIndex(renderableRowIndex) : renderableRowIndex;
                _class_private_method_get(this, _renderRowHeaderCell, renderRowHeaderCell).call(this, visualRow, TH);
            });
        }), _class_private_field_set(this, _onAfterGetColHeader, (column, TH)=>{
            const container = TH.firstChild;
            const checkboxColumn = _class_private_method_get(this, _getCheckboxColumn, getCheckboxColumn).call(this) ?? _class_private_method_get(this, _getRowHeaderColumnCoord, getRowHeaderColumnCoord).call(this);
            if (!container) {
                return;
            }
            if (column === checkboxColumn) {
                _class_private_method_get(this, _warnIfFirstColumnIsCheckboxColumn, warnIfFirstColumnIsCheckboxColumn).call(this, column);
            }
            const cornerIndex = this.hot.view.getColumnHeaderCornerIndex(TH);
            const isCorner = cornerIndex >= 0 || column < 0;
            // Without the "select all" checkbox the header stays a plain one: no class, so no pointer
            // cursor and no hit area.
            if (!_class_private_method_get(this, _isCheckboxHeader, isCheckboxHeader).call(this, column, cornerIndex, checkboxColumn) || !isBottomMostColumnHeader(TH) || !_class_private_method_get(this, _hasHeaderCheckbox, hasHeaderCheckbox).call(this)) {
                _class_private_method_get(this, _removeCheckbox, removeCheckbox).call(this, container);
                return;
            }
            // The corner gets a class of its own: core's `cornerHeader` is on the header label, and the
            // stylesheet keys the corner's rules on the header cell.
            addClass(TH, isCorner ? [
                HEADER_CELL_CLASS,
                CORNER_CELL_CLASS
            ] : HEADER_CELL_CLASS);
            // A header with no label (the corner, or a column made only for the checkboxes) centers the
            // checkbox: the empty label would otherwise still take the room next to it.
            if (isCorner || (container.querySelector('.colHeader')?.textContent ?? '').trim() === '') {
                addClass(TH, CHECKBOX_ONLY_CELL_CLASS);
            }
            _class_private_method_get(this, _renderCheckbox, renderCheckbox).call(this, container, _class_private_method_get(this, _getHeaderCheckboxRenderState, getHeaderCheckboxRenderState).call(this));
        }), _class_private_field_set(this, _onAfterGetRowHeader, (row, TH)=>{
            if (row >= 0 && _class_private_method_get(this, _getDrawRowChecks, getDrawRowChecks).call(this).isSelected(this.hot.toPhysicalRow(row))) {
                addClass(TH, SELECTED_ROW_CLASS);
            }
        }), _class_private_field_set(this, _onAfterRenderer, (TD, row, column)=>{
            if (_class_private_method_get(this, _getDrawRowChecks, getDrawRowChecks).call(this).isSelected(this.hot.toPhysicalRow(row))) {
                addClass(TD, SELECTED_ROW_CLASS);
            }
            // A bound column renders its own checkbox (the checkbox cell type): nothing to add.
            if (column !== _class_private_method_get(this, _getCheckboxColumn, getCheckboxColumn).call(this) || this.getBoundColumn() !== null) {
                return;
            }
            // A row with no checkbox renders a hidden placeholder (`htRowSelectionCheckboxHidden`, which
            // the stylesheet makes `visibility: hidden`), so the cell values stay aligned across rows.
            const state = _class_private_method_get(this, _getRowCheckboxState, getRowCheckboxState).call(this, row);
            const contentRoot = getCellContentRoot(TD);
            if (state) {
                _class_private_method_get(this, _renderCheckbox, renderCheckbox).call(this, contentRoot, state);
            } else {
                _class_private_method_get(this, _removeCheckbox, removeCheckbox).call(this, contentRoot);
            }
        }), _class_private_field_set(this, _onModifyRowHeaderWidth, (rowHeaderWidth)=>{
            const index = _class_private_field_get(this, _rowHeaderRendererIndex);
            const count = this.hot.view?.getRowHeadersCount() ?? 0;
            if (index < 0 || count === 0) {
                return rowHeaderWidth;
            }
            const widths = Array.isArray(rowHeaderWidth) ? rowHeaderWidth.slice() : new Array(count).fill(rowHeaderWidth);
            widths[index] = _class_private_method_get(this, _getCheckboxCellWidth, getCheckboxCellWidth).call(this);
            return widths;
        }), _class_private_field_set(this, _onModifyColWidth, (width, column)=>{
            if (typeof width !== 'number' || column !== _class_private_method_get(this, _getCheckboxColumn, getCheckboxColumn).call(this) || this.getBoundColumn() !== null) {
                return width;
            }
            const autoColumnSize = this.hot.getPlugin('autoColumnSize');
            if (autoColumnSize?.enabled && width === autoColumnSize.getColumnWidth(column)) {
                return width + _class_private_method_get(this, _getCheckboxCellWidth, getCheckboxCellWidth).call(this) - _class_private_method_get(this, _getCellPadding, getCellPadding).call(this);
            }
            return width;
        }), _class_private_field_set(this, _onBeforeChange, (changes, source)=>{
            // The plugin's own writes already ran the hooks in `#applyChange()`.
            if (source === BOUND_WRITE_SOURCE) {
                return;
            }
            if (!Array.isArray(changes) || !_class_private_method_get(this, _touchesBoundColumn, touchesBoundColumn).call(this, changes)) {
                return;
            }
            // One set of checks for the whole batch: a paste into the bound column can carry every row.
            const flips = _class_private_method_get(this, _collectBoundFlips, collectBoundFlips).call(this, changes, _class_private_method_get(this, _createRowChecks, createRowChecks).call(this));
            if (!flips) {
                return;
            }
            // A row `isRowSelectable` rejects is not selected by an edit of its cell either, the same way
            // `selectRows()` refuses it. Unchecking such a row stays allowed. A read-only cell is not rejected
            // here: the user cannot edit it, and an API write to it is a write to the data.
            flips.rejected.forEach((index)=>{
                changes[index] = null;
            });
            if (flips.indexes.length === 0) {
                return;
            }
            const allowed = this.hot.runHooks('beforeRowSelectionChange', flips.selected, flips.deselected, _class_private_method_get(this, _toSelectionSource, toSelectionSource).call(this, source)) !== false;
            if (!allowed) {
                flips.indexes.forEach((index)=>{
                    changes[index] = null;
                });
            }
        }), _class_private_field_set(this, _onAfterChange, (changes, source)=>{
            if (!changes) {
                return;
            }
            if (_class_private_method_get(this, _affectsSelectionState, affectsSelectionState).call(this, changes)) {
                _class_private_field_get(this, _invalidateHeaderSummary).call(this);
            }
            const flips = _class_private_method_get(this, _collectBoundFlips, collectBoundFlips).call(this, changes, null);
            if (!flips || flips.indexes.length === 0) {
                return;
            }
            if (source === BOUND_WRITE_SOURCE) {
                _class_private_method_get(this, _collectOwnBoundWrite, collectOwnBoundWrite).call(this, flips);
                return;
            }
            // An undo or redo restores the data through `setSourceDataAtCell()`, which
            // `#onAfterSetSourceDataAtCell()` already reported (filtered-out rows included); UndoRedo repeats
            // the visible cells here.
            if (isUndoRedoSource(source)) {
                return;
            }
            _class_private_method_get(this, _notifyChange, notifyChange).call(this, flips.selected, flips.deselected, _class_private_method_get(this, _toSelectionSource, toSelectionSource).call(this, source));
            this.hot.markAllCellsChanged();
        }), _class_private_field_set(this, _onBeforeChangeRender, (changes)=>{
            if (!Array.isArray(changes) || !_class_private_method_get(this, _affectsSelectionState, affectsSelectionState).call(this, changes)) {
                return;
            }
            _class_private_field_get(this, _invalidateHeaderSummary).call(this);
            if (_class_private_method_get(this, _touchesBoundColumn, touchesBoundColumn).call(this, changes)) {
                this.hot.markAllCellsChanged();
            }
        }), _class_private_field_set(this, _onCellMetaChange, ()=>{
            if (this.getBoundColumn() !== null) {
                _class_private_field_get(this, _invalidateHeaderSummary).call(this);
            }
        }), _class_private_field_set(this, _onAfterSetSourceDataAtCell, (changes, source)=>{
            if (!Array.isArray(changes) || !_class_private_method_get(this, _affectsSelectionState, affectsSelectionState).call(this, changes)) {
                return;
            }
            _class_private_field_get(this, _invalidateHeaderSummary).call(this);
            this.hot.markAllCellsChanged();
            // The plugin's own write reaches the filtered-out rows this way; `#writeBoundColumn()` reports them.
            if (source === BOUND_WRITE_SOURCE) {
                return;
            }
            const rowsCount = this.hot.rowIndexMapper.getNumberOfIndexes();
            const flips = _class_private_method_get(this, _collectBoundFlips, collectBoundFlips).call(this, changes, null, (row)=>Number.isInteger(row) && row >= 0 && row < rowsCount ? row : null);
            if (flips && flips.indexes.length > 0) {
                _class_private_method_get(this, _notifyChange, notifyChange).call(this, flips.selected, flips.deselected, 'dataChange');
            }
        }), _class_private_field_set(this, _onMapChange, ()=>{
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
            _class_private_field_set(this, _drawRowChecks, null);
        }), _class_private_field_set(this, _onRowIndexCacheUpdated, ()=>{
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
            _class_private_field_set(this, _drawRowChecks, null);
        }), _class_private_field_set(this, _invalidateHeaderSummary, ()=>{
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
            _class_private_field_set(this, _drawRowChecks, null);
        }), _class_private_field_set(this, _invalidateBoundColumn, ()=>{
            _class_private_field_set(this, _boundColumnCache, undefined);
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
            _class_private_field_set(this, _drawRowChecks, null);
        }), _class_private_field_set(this, _onAfterRowsMutation, (operation, payload)=>{
            const rowIds = payload?.rowsRemove;
            if (operation !== 'remove' || !Array.isArray(rowIds) || !_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
                return;
            }
            rowIds.forEach((rowId)=>_class_private_field_get(this, _rowIdSelection).forget(rowId));
            _class_private_field_get(this, _invalidateHeaderSummary).call(this);
        }), _class_private_field_set(this, _onAfterLoadData, ()=>{
            _class_private_field_set(this, _anchorPhysicalRow, null);
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
            // New data can change the props the bound column is resolved from.
            _class_private_field_set(this, _boundColumnCache, undefined);
            // A server-backed grid loads every page: the selection lives on by row id. Any other grid keeps
            // what the index mapper left in the map (nothing after `loadData()`, the same rows after `updateData()`).
            if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
                _class_private_method_get(this, _hydrateFromRowIds, hydrateFromRowIds).call(this);
            } else {
                _class_private_field_get(this, _rowIdSelection).setAll(false);
            }
        }), _class_private_field_set(this, _onAfterDataProviderFetch, (payload)=>{
            _class_private_field_set(this, _serverTotalRows, typeof payload?.totalRows === 'number' ? payload.totalRows : 0);
            _class_private_field_set(this, _headerSummaryCache, null);
            _class_private_field_set(this, _groupTree, null);
        }), _class_private_field_set(this, _onAfterLanguageChange, ()=>{
            this.hot.markAllCellsChanged();
        });
    }
}
function canRemoveSelectedRows() {
    return _class_private_method_get(this, _countRemovableRows, countRemovableRows).call(this) > 0;
}
function countRemovableRows() {
    if (this.hot.getSettings().allowRemoveRow === false || _class_private_method_get(this, _isServerMode, isServerMode).call(this) && _class_private_field_get(this, _rowIdSelection).export().selectAll) {
        return 0;
    }
    return _class_private_method_get(this, _getRemovableRows, getRemovableRows).call(this).length;
}
function getRemovableRows() {
    const rows = this.getSelectedRows();
    const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    if (!checks.groupMode) {
        return rows;
    }
    const dataManager = _class_private_method_get(this, _getNestedRowsPlugin, getNestedRowsPlugin).call(this).dataManager;
    return rows.filter((row)=>{
        const physicalRow = this.hot.toPhysicalRow(row);
        if (physicalRow === null || !checks.isGroup(physicalRow)) {
            return true;
        }
        // A parent's descendants are the rows right after it, in tree order.
        const last = physicalRow + dataManager.countChildren(physicalRow);
        for(let descendant = physicalRow + 1; descendant <= last; descendant++){
            if (!checks.isGroup(descendant) && !checks.isSelected(descendant)) {
                return false;
            }
        }
        return true;
    });
}
function resolveBoundColumn() {
    const location = _class_private_method_get(this, _getSettings, getSettings).call(this).checkboxLocation;
    if (!isPlainObject(location)) {
        return null;
    }
    const { column } = location;
    const visualColumn = typeof column === 'string' ? this.hot.propToCol(column) : this.hot.toVisualColumn(column);
    if (typeof visualColumn !== 'number' || visualColumn < 0 || visualColumn >= this.hot.countCols() || !isCheckboxMeta(this.hot.getColumnMeta(visualColumn))) {
        if (!_class_private_field_get(this, _boundColumnWarningShown) && this.isEnabled()) {
            _class_private_field_set(this, _boundColumnWarningShown, true);
            warn(`RowSelection: \`checkboxLocation.column\` (${String(column)}) is not a checkbox column. ` + 'The selection falls back to the row header location.');
        }
        return null;
    }
    return visualColumn;
}
function getSettings() {
    if (_class_private_field_get(this, _settings) === null) {
        _class_private_field_set(this, _settings, _class_private_method_get(this, _resolveSettings, resolveSettings).call(this));
    }
    return _class_private_field_get(this, _settings);
}
function resolveSettings() {
    const setting = this.hot.getSettings()[PLUGIN_KEY];
    const defaults = this.constructor.DEFAULT_SETTINGS;
    const validators = this.constructor.SETTINGS_VALIDATORS;
    const resolved = {
        ...defaults
    };
    if (isPlainObject(setting)) {
        Object.keys(validators).forEach((key)=>{
            const value = setting[key];
            if (value !== undefined && validators[key](value)) {
                resolved[key] = value;
            }
        });
    }
    return resolved;
}
function select(physicalRows, source) {
    if (_class_private_method_get(this, _getSettings, getSettings).call(this).mode !== 'singleRow') {
        return _class_private_method_get(this, _applyChange, applyChange).call(this, physicalRows, [], source);
    }
    const selectable = physicalRows.filter(_class_private_method_get(this, _createRowChecks, createRowChecks).call(this).isSelectable);
    const target = selectable[selectable.length - 1];
    if (target === undefined) {
        return false;
    }
    return _class_private_method_get(this, _selectOnly, selectOnly).call(this, target, source);
}
function selectOnly(physicalRow, source) {
    const rowId = _class_private_method_get(this, _isServerMode, isServerMode).call(this) ? _class_private_method_get(this, _getRowId, getRowId).call(this, physicalRow) : undefined;
    if (rowId !== undefined && _class_private_method_get(this, _isPhysicalRowSelectable, isPhysicalRowSelectable).call(this, physicalRow)) {
        const next = new RowIdSelection();
        next.set(rowId, true);
        return _class_private_method_get(this, _replaceServerSelection, replaceServerSelection).call(this, next, source);
    }
    const others = this.getSelectedPhysicalRows().filter((row)=>row !== physicalRow);
    return _class_private_method_get(this, _applyChange, applyChange).call(this, [
        physicalRow
    ], others, source);
}
function reduceToSingleRow() {
    if (this.getBoundColumn() !== null || this.getSelectedCount() <= 1) {
        return;
    }
    const keep = _class_private_method_get(this, _getSingleRowToKeep, getSingleRowToKeep).call(this);
    if (keep !== null) {
        _class_private_method_get(this, _selectOnly, selectOnly).call(this, keep, 'api');
    } else {
        _class_private_method_get(this, _replaceServerSelection, replaceServerSelection).call(this, _class_private_method_get(this, _getSingleRowIdSelection, getSingleRowIdSelection).call(this), 'api');
    }
}
function reduceImportedToSingleRow() {
    if (this.getBoundColumn() !== null || this.getSelectedCount() <= 1) {
        return;
    }
    const keep = _class_private_method_get(this, _getSingleRowToKeep, getSingleRowToKeep).call(this);
    const rowId = keep !== null && _class_private_method_get(this, _isServerMode, isServerMode).call(this) ? _class_private_method_get(this, _getRowId, getRowId).call(this, keep) : undefined;
    if (keep !== null && rowId === undefined) {
        const values = new Array(this.hot.rowIndexMapper.getNumberOfIndexes()).fill(false);
        values[keep] = true;
        _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>_class_private_field_get(this, _selectedRowsMap).setValues(values));
        return;
    }
    const next = rowId === undefined ? _class_private_method_get(this, _getSingleRowIdSelection, getSingleRowIdSelection).call(this) : new RowIdSelection();
    if (rowId !== undefined) {
        next.set(rowId, true);
    }
    _class_private_field_set(this, _rowIdSelection, next);
    _class_private_method_get(this, _hydrateFromRowIds, hydrateFromRowIds).call(this);
}
function getSingleRowToKeep() {
    const { isSelected } = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    const anchor = _class_private_field_get(this, _anchorPhysicalRow);
    const selectedVisualRows = this.getSelectedRows();
    const lastVisualRow = selectedVisualRows[selectedVisualRows.length - 1];
    if (anchor !== null && this.hot.toVisualRow(anchor) !== null && isSelected(anchor)) {
        return anchor;
    }
    if (lastVisualRow !== undefined) {
        return this.hot.toPhysicalRow(lastVisualRow);
    }
    if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
        return null;
    }
    const selectedPhysicalRows = this.getSelectedPhysicalRows();
    return selectedPhysicalRows[selectedPhysicalRows.length - 1];
}
function getSingleRowIdSelection() {
    const { selectAll, toggledRowIds } = _class_private_field_get(this, _rowIdSelection).export();
    const next = new RowIdSelection();
    if (!selectAll && toggledRowIds.length > 0) {
        next.set(toggledRowIds[toggledRowIds.length - 1], true);
    }
    return next;
}
function toggleRow(row, source) {
    const physicalRow = this.hot.toPhysicalRow(row);
    if (physicalRow === null) {
        return false;
    }
    const changed = _class_private_method_get(this, _isPhysicalRowSelected, isPhysicalRowSelected).call(this, physicalRow) ? _class_private_method_get(this, _applyChange, applyChange).call(this, [], [
        physicalRow
    ], source) : _class_private_method_get(this, _select, select).call(this, [
        physicalRow
    ], source);
    if (changed) {
        _class_private_field_set(this, _anchorPhysicalRow, physicalRow);
    }
    return changed;
}
function selectRangeTo(row, source) {
    const anchorRow = _class_private_field_get(this, _anchorPhysicalRow) === null ? null : this.hot.toVisualRow(_class_private_field_get(this, _anchorPhysicalRow));
    if (anchorRow === null || _class_private_method_get(this, _getSettings, getSettings).call(this).mode === 'singleRow') {
        return _class_private_method_get(this, _toggleRow, toggleRow).call(this, row, source);
    }
    const rows = [];
    const step = row >= anchorRow ? 1 : -1;
    for(let visualRow = anchorRow; visualRow !== row + step; visualRow += step){
        rows.push(visualRow);
    }
    // The range is the visual rows between the anchor and the row, on every page they span: the user
    // picked both ends, so the rows of a page in between are part of what they asked for. Rows the
    // HiddenRows or TrimRows plugin excludes are out of every scope, and stay out of the range too.
    return _class_private_method_get(this, _applyChange, applyChange).call(this, _class_private_method_get(this, _toPhysicalRows, toPhysicalRows).call(this, rows).filter(_class_private_method_get(this, _createScopeFilter, createScopeFilter).call(this)), [], source);
}
function createScopeFilter() {
    const trimRowsMap = _class_private_method_get(this, _getFlagMap, getFlagMap).call(this, 'trimRows');
    const hiddenRowsMap = _class_private_method_get(this, _getFlagMap, getFlagMap).call(this, 'HiddenRows');
    return (physicalRow)=>trimRowsMap?.getValueAtIndex(physicalRow) !== true && hiddenRowsMap?.getValueAtIndex(physicalRow) !== true;
}
function toggleAll(source) {
    if (_class_private_method_get(this, _getSettings, getSettings).call(this).mode === 'singleRow' || (source === 'headerCheckbox' || source === 'keyboard') && !_class_private_method_get(this, _hasHeaderCheckbox, hasHeaderCheckbox).call(this)) {
        return false;
    }
    const target = resolveHeaderToggleTarget(this.getHeaderCheckboxState().state);
    if (target === null) {
        return false;
    }
    if (_class_private_method_get(this, _isServerWideScope, isServerWideScope).call(this)) {
        return _class_private_method_get(this, _applyServerWide, applyServerWide).call(this, target, source);
    }
    const rows = _class_private_method_get(this, _getRowsInScope, getRowsInScope).call(this);
    return target ? _class_private_method_get(this, _applyChange, applyChange).call(this, rows, [], source) : _class_private_method_get(this, _applyChange, applyChange).call(this, [], rows, source);
}
function applyChange(toSelect, toDeselect, source) {
    if (!this.enabled || !_class_private_field_get(this, _selectedRowsMap)) {
        return false;
    }
    // Only the rows whose state really changes reach the hooks. Deselecting does not ask
    // `isRowSelectable`: a row that stopped being selectable must still be clearable.
    const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    const { isSelected, isSelectable } = checks;
    const selectCandidates = checks.groupMode ? _class_private_method_get(this, _expandGroupsToLeaves, expandGroupsToLeaves).call(this, toSelect, checks) : toSelect;
    const deselectCandidates = checks.groupMode ? _class_private_method_get(this, _expandGroupsToLeaves, expandGroupsToLeaves).call(this, toDeselect, checks) : toDeselect;
    const rowsToSelect = selectCandidates.filter((physicalRow)=>!isSelected(physicalRow) && isSelectable(physicalRow));
    const rowsToDeselect = deselectCandidates.filter(isSelected);
    if (rowsToSelect.length === 0 && rowsToDeselect.length === 0) {
        return false;
    }
    if (this.hot.runHooks('beforeRowSelectionChange', rowsToSelect, rowsToDeselect, source) === false) {
        return false;
    }
    _class_private_field_set(this, _drawRowChecks, null);
    const map = _class_private_field_get(this, _selectedRowsMap);
    const boundColumn = this.getBoundColumn();
    if (boundColumn !== null) {
        return _class_private_method_get(this, _writeBoundColumn, writeBoundColumn).call(this, boundColumn, rowsToSelect, rowsToDeselect, source);
    }
    _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>{
        if (rowsToSelect.length + rowsToDeselect.length === 1) {
            map.setValueAtIndex(rowsToSelect[0] ?? rowsToDeselect[0], rowsToSelect.length === 1);
        } else {
            const values = map.getValues().slice();
            rowsToSelect.forEach((physicalRow)=>{
                values[physicalRow] = true;
            });
            rowsToDeselect.forEach((physicalRow)=>{
                values[physicalRow] = false;
            });
            map.setValues(values);
        }
    });
    if (_class_private_method_get(this, _isServerMode, isServerMode).call(this)) {
        _class_private_method_get(this, _recordRowIds, recordRowIds).call(this, rowsToSelect, true);
        _class_private_method_get(this, _recordRowIds, recordRowIds).call(this, rowsToDeselect, false);
    }
    _class_private_method_get(this, _notifyChange, notifyChange).call(this, rowsToSelect, rowsToDeselect, source);
    _class_private_method_get(this, _refreshView, refreshView).call(this);
    return true;
}
function writeBoundColumn(boundColumn, rowsToSelect, rowsToDeselect, source) {
    const write = {
        source,
        selected: [],
        deselected: [],
        open: true
    };
    _class_private_field_set(this, _boundWrite, write);
    try {
        this.runOperation('row_selection_change', ()=>{
            writeCheckboxColumn(this.hot, boundColumn, rowsToSelect, true, BOUND_WRITE_SOURCE);
            writeCheckboxColumn(this.hot, boundColumn, rowsToDeselect, false, BOUND_WRITE_SOURCE);
        });
    } finally{
        write.open = false;
    }
    _class_private_field_set(this, _headerSummaryCache, null);
    _class_private_field_set(this, _groupTree, null);
    // The rows with no visual index skip `afterChange`: read their value back.
    const { isSelected } = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    const isUnlisted = (physicalRow)=>this.hot.toVisualRow(physicalRow) === null;
    const selected = write.selected.concat(rowsToSelect.filter((row)=>isUnlisted(row) && isSelected(row)));
    const deselected = write.deselected.concat(rowsToDeselect.filter((row)=>isUnlisted(row) && !isSelected(row)));
    _class_private_method_get(this, _refreshView, refreshView).call(this);
    if (selected.length === 0 && deselected.length === 0) {
        return false;
    }
    _class_private_method_get(this, _notifyChange, notifyChange).call(this, selected, deselected, source);
    return true;
}
function writeSilently(write) {
    this.hot._getOperationScope().suppress(write);
}
function isServerMode() {
    // A bound column keeps the selection in the data, which the server already persists.
    return this.hot.getPlugin('dataProvider')?.enabled === true && this.hot.runHooks('hasExternalDataSource') === true && this.getBoundColumn() === null;
}
function isServerWideScope(scope) {
    const resolvedScope = isSelectAllScope(scope) ? scope : _class_private_method_get(this, _getSettings, getSettings).call(this).selectAll;
    return resolvedScope !== 'currentPage' && _class_private_method_get(this, _isServerMode, isServerMode).call(this);
}
function getRowId(physicalRow) {
    const visualRow = this.hot.toVisualRow(physicalRow);
    if (visualRow === null) {
        return undefined;
    }
    const rowId = this.hot.getPlugin('dataProvider').getRowId(visualRow);
    if ((rowId === undefined || rowId === null) && !_class_private_field_get(this, _rowIdWarningShown)) {
        _class_private_field_set(this, _rowIdWarningShown, true);
        warn('RowSelection: a row has no id. Set the `dataProvider.rowId` option to keep the row ' + 'selection when the page changes.');
    }
    return rowId ?? undefined;
}
function recordRowIds(physicalRows, selected) {
    physicalRows.forEach((physicalRow)=>{
        const rowId = _class_private_method_get(this, _getRowId, getRowId).call(this, physicalRow);
        if (rowId !== undefined) {
            _class_private_field_get(this, _rowIdSelection).set(rowId, selected);
        }
    });
}
function hydrateFromRowIds() {
    const map = _class_private_field_get(this, _selectedRowsMap);
    if (!map) {
        return;
    }
    const values = _class_private_method_get(this, _computeLoadedRowsState, computeLoadedRowsState).call(this, _class_private_field_get(this, _rowIdSelection));
    _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>map.setValues(values));
    _class_private_field_set(this, _headerSummaryCache, null);
    _class_private_field_set(this, _groupTree, null);
}
function computeLoadedRowsState(selection) {
    const count = this.hot.rowIndexMapper.getNumberOfIndexes();
    const values = new Array(count).fill(false);
    const { isSelectable } = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    for(let physicalRow = 0; physicalRow < count; physicalRow++){
        const rowId = _class_private_method_get(this, _getRowId, getRowId).call(this, physicalRow);
        values[physicalRow] = rowId !== undefined && selection.isSelected(rowId) && isSelectable(physicalRow);
    }
    return values;
}
function applyServerWide(selected, source) {
    const next = new RowIdSelection();
    next.setAll(selected);
    return _class_private_method_get(this, _replaceServerSelection, replaceServerSelection).call(this, next, source);
}
function replaceServerSelection(next, source) {
    if (!this.enabled || !_class_private_field_get(this, _selectedRowsMap)) {
        return false;
    }
    const current = _class_private_field_get(this, _rowIdSelection).export();
    const proposed = next.export();
    const currentRowIds = new Set(current.toggledRowIds);
    const isSame = current.selectAll === proposed.selectAll && current.toggledRowIds.length === proposed.toggledRowIds.length && proposed.toggledRowIds.every((rowId)=>currentRowIds.has(rowId));
    if (isSame) {
        return false;
    }
    const nextValues = _class_private_method_get(this, _computeLoadedRowsState, computeLoadedRowsState).call(this, next);
    const rowsToSelect = [];
    const rowsToDeselect = [];
    const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    nextValues.forEach((isSelected, physicalRow)=>{
        if (isSelected !== checks.isSelected(physicalRow)) {
            (isSelected ? rowsToSelect : rowsToDeselect).push(physicalRow);
        }
    });
    if (rowsToSelect.length === 0 && rowsToDeselect.length === 0 && _class_private_field_get(this, _serverTotalRows) <= this.hot.rowIndexMapper.getNumberOfIndexes()) {
        _class_private_field_set(this, _rowIdSelection, next);
        _class_private_field_get(this, _invalidateHeaderSummary).call(this);
        _class_private_method_get(this, _refreshView, refreshView).call(this);
        return false;
    }
    if (this.hot.runHooks('beforeRowSelectionChange', rowsToSelect, rowsToDeselect, source) === false) {
        return false;
    }
    _class_private_field_set(this, _drawRowChecks, null);
    _class_private_field_set(this, _rowIdSelection, next);
    _class_private_method_get(this, _writeSilently, writeSilently).call(this, ()=>_class_private_field_get(this, _selectedRowsMap).setValues(nextValues));
    _class_private_field_set(this, _headerSummaryCache, null);
    _class_private_field_set(this, _groupTree, null);
    _class_private_method_get(this, _notifyChange, notifyChange).call(this, rowsToSelect, rowsToDeselect, source);
    _class_private_method_get(this, _refreshView, refreshView).call(this);
    return true;
}
function refreshView() {
    this.hot.markAllCellsChanged();
    this.hot.render();
}
function getRowsInScope(scope, selectableOnly = true) {
    const resolvedScope = isSelectAllScope(scope) ? scope : _class_private_method_get(this, _getSettings, getSettings).call(this).selectAll;
    const trimRowsMap = _class_private_method_get(this, _getFlagMap, getFlagMap).call(this, 'trimRows');
    const hiddenRowsMap = _class_private_method_get(this, _getFlagMap, getFlagMap).call(this, 'HiddenRows');
    const checks = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    const isRowSelectable = selectableOnly ? checks.isSelectable : ()=>true;
    const host = {
        countPhysicalRows: ()=>this.hot.rowIndexMapper.getNumberOfIndexes(),
        countVisualRows: ()=>this.hot.countRows(),
        toPhysicalRow: (visualRow)=>this.hot.toPhysicalRow(visualRow),
        getCurrentPageRange: ()=>_class_private_method_get(this, _getCurrentPageRange, getCurrentPageRange).call(this),
        isExcludedByTrimRows: (physicalRow)=>trimRowsMap?.getValueAtIndex(physicalRow) === true,
        isExcludedByHiddenRows: (physicalRow)=>hiddenRowsMap?.getValueAtIndex(physicalRow) === true,
        isRowSelectable
    };
    const rows = collectRowsInScope(host, resolvedScope);
    if (!checks.groupMode) {
        return rows;
    }
    // The leaves hold the selection, the leaves of a collapsed parent included.
    const leaves = _class_private_method_get(this, _expandGroupsToLeaves, expandGroupsToLeaves).call(this, rows, checks, (physicalRow)=>host.isExcludedByTrimRows(physicalRow) || host.isExcludedByHiddenRows(physicalRow));
    return selectableOnly ? leaves.filter(checks.isSelectable) : leaves;
}
function getCurrentPageRange() {
    const pagination = this.hot.getPlugin('pagination');
    if (!pagination?.enabled) {
        return null;
    }
    const { firstVisibleRowIndex, lastVisibleRowIndex } = pagination.getPaginationData();
    return [
        firstVisibleRowIndex,
        lastVisibleRowIndex
    ];
}
function getFlagMap(mapName) {
    const { trimmingMapsCollection, hidingMapsCollection } = this.hot.rowIndexMapper;
    return trimmingMapsCollection.get(mapName) ?? hidingMapsCollection.get(mapName);
}
function isPhysicalRowSelected(physicalRow) {
    return _class_private_method_get(this, _createRowChecks, createRowChecks).call(this).isSelected(physicalRow);
}
function isPhysicalRowSelectable(physicalRow) {
    return _class_private_method_get(this, _createRowChecks, createRowChecks).call(this).isSelectable(physicalRow);
}
function getNestedRowsPlugin() {
    if (_class_private_field_get(this, _nestedRowsPlugin) === undefined) {
        _class_private_field_set(this, _nestedRowsPlugin, this.hot.getPlugin('nestedRows') ?? null);
    }
    return _class_private_field_get(this, _nestedRowsPlugin) ?? undefined;
}
function getDrawRowChecks() {
    if (!_class_private_field_get(this, _drawRowChecks)) {
        _class_private_field_set(this, _drawRowChecks, _class_private_method_get(this, _createRowChecks, createRowChecks).call(this));
        queueMicrotask(_class_private_field_get(this, _dropDrawRowChecks));
    }
    return _class_private_field_get(this, _drawRowChecks);
}
function createRowChecks() {
    const selectedRowsMap = _class_private_field_get(this, _selectedRowsMap);
    const rowsCount = this.hot.rowIndexMapper.getNumberOfIndexes();
    const boundColumn = this.getBoundColumn();
    const boundProp = boundColumn === null ? null : this.hot.colToProp(boundColumn) ?? boundColumn;
    const nestedRows = _class_private_method_get(this, _getNestedRowsPlugin, getNestedRowsPlugin).call(this);
    const nestedRowsDataManager = nestedRows?.enabled ? nestedRows.dataManager ?? null : null;
    const groupSelects = _class_private_method_get(this, _resolveGroupSelects, resolveGroupSelects).call(this, boundColumn, nestedRowsDataManager !== null);
    const { isRowSelectable } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    const isSelected = (physicalRow)=>{
        if (physicalRow === null || !selectedRowsMap) {
            return false;
        }
        if (boundColumn !== null) {
            const value = this.hot.getSourceDataAtCell(physicalRow, boundProp);
            return isCheckedValue(value, _class_private_method_get(this, _getBoundMeta, getBoundMeta).call(this, physicalRow, boundColumn));
        }
        return selectedRowsMap.getValueAtIndex(physicalRow) === true;
    };
    const isSelectable = (physicalRow)=>{
        if (physicalRow < 0 || physicalRow >= rowsCount) {
            return false;
        }
        if (groupSelects === 'topLevel' && nestedRowsDataManager.getRowLevel(physicalRow) !== 0) {
            return false;
        }
        // A bound row is selected by writing its cell, so a cell that cannot be written cannot be selected.
        if (boundColumn !== null) {
            const meta = _class_private_method_get(this, _getBoundMeta, getBoundMeta).call(this, physicalRow, boundColumn);
            if (meta.readOnly || !isCheckboxMeta(meta)) {
                return false;
            }
        }
        return !isRowSelectable || isRowSelectable(this.hot.getSourceDataAtRow(physicalRow), physicalRow) !== false;
    };
    if (groupSelects === 'descendants') {
        const tree = _class_private_method_get(this, _getGroupTree, getGroupTree).call(this, nestedRowsDataManager, isSelectable);
        return {
            isSelected: (physicalRow)=>physicalRow !== null && tree.state[physicalRow] === GROUP_CHECKED,
            isSelectable: (physicalRow)=>tree.selectable[physicalRow] === 1,
            isMixed: (physicalRow)=>tree.state[physicalRow] === GROUP_MIXED,
            isGroup: (physicalRow)=>tree.isParent[physicalRow] === 1,
            groupMode: true
        };
    }
    return {
        isSelected,
        isSelectable,
        isMixed: ()=>false,
        isGroup: ()=>false,
        groupMode: false
    };
}
function resolveGroupSelects(boundColumn, hasNestedRows) {
    if (!hasNestedRows) {
        return null;
    }
    const { groupSelects, mode } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    if (groupSelects === 'descendants' && (mode === 'singleRow' || boundColumn !== null)) {
        return 'self';
    }
    return groupSelects;
}
function getGroupTree(dataManager, isRowSelectable) {
    if (_class_private_field_get(this, _groupTree) === null) {
        _class_private_field_set(this, _groupTree, _class_private_method_get(this, _computeGroupTree, computeGroupTree).call(this, dataManager, isRowSelectable));
    }
    return _class_private_field_get(this, _groupTree);
}
function computeGroupTree(dataManager, isRowSelectable) {
    const count = this.hot.rowIndexMapper.getNumberOfIndexes();
    const tree = {
        selectable: new Uint8Array(count),
        state: new Uint8Array(count),
        isParent: new Uint8Array(count)
    };
    const selectedRowsMap = _class_private_field_get(this, _selectedRowsMap);
    // Returns the number of selectable leaves under the node, and of the selected ones among them.
    const visit = (node, ancestorsSelectable)=>{
        const physicalRow = dataManager.getRowIndex(node);
        if (physicalRow === null || physicalRow >= count) {
            return [
                0,
                0
            ];
        }
        const selectable = ancestorsSelectable && isRowSelectable(physicalRow);
        if (!dataManager.hasChildren(node)) {
            const selected = selectedRowsMap?.getValueAtIndex(physicalRow) === true;
            tree.selectable[physicalRow] = selectable ? 1 : 0;
            tree.state[physicalRow] = selected ? GROUP_CHECKED : GROUP_UNCHECKED;
            return [
                selectable ? 1 : 0,
                selectable && selected ? 1 : 0
            ];
        }
        let total = 0;
        let selected = 0;
        node.__children.forEach((child)=>{
            const [childTotal, childSelected] = visit(child, selectable);
            total += childTotal;
            selected += childSelected;
        });
        tree.isParent[physicalRow] = 1;
        tree.selectable[physicalRow] = total > 0 ? 1 : 0;
        tree.state[physicalRow] = resolveGroupState(total, selected);
        return [
            total,
            selected
        ];
    };
    (dataManager.getData() ?? []).forEach((node)=>visit(node, true));
    return tree;
}
function expandGroupsToLeaves(physicalRows, checks, isExcluded = ()=>false) {
    const dataManager = _class_private_method_get(this, _getNestedRowsPlugin, getNestedRowsPlugin).call(this).dataManager;
    const leaves = new Set();
    physicalRows.forEach((physicalRow)=>{
        if (!checks.isGroup(physicalRow)) {
            leaves.add(physicalRow);
            return;
        }
        // A parent's descendants are the rows right after it, in tree order.
        const last = physicalRow + dataManager.countChildren(physicalRow);
        for(let row = physicalRow + 1; row <= last; row++){
            if (!checks.isGroup(row) && !isExcluded(row)) {
                leaves.add(row);
            }
        }
    });
    return Array.from(leaves).sort((a, b)=>a - b);
}
function getBoundMeta(physicalRow, boundColumn) {
    return getCheckboxCellMeta(this.hot, physicalRow, boundColumn);
}
function hasRowCheckbox(physicalRow, checks) {
    const { checkboxes, hideDisabledCheckboxes } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    if (hideDisabledCheckboxes && !(checks ?? _class_private_method_get(this, _createRowChecks, createRowChecks).call(this)).isSelectable(physicalRow)) {
        return false;
    }
    if (typeof checkboxes === 'function') {
        return checkboxes(this.hot.getSourceDataAtRow(physicalRow), physicalRow) !== false;
    }
    return checkboxes;
}
function toPhysicalRows(rows) {
    const physicalRows = [];
    rows.forEach((row)=>{
        const physicalRow = Number.isInteger(row) ? this.hot.toPhysicalRow(row) : null;
        if (physicalRow !== null) {
            physicalRows.push(physicalRow);
        }
    });
    return physicalRows;
}
function getCheckboxColumn() {
    const boundColumn = this.getBoundColumn();
    if (boundColumn !== null) {
        return boundColumn;
    }
    if (_class_private_method_get(this, _getSettings, getSettings).call(this).checkboxLocation !== 'firstColumn') {
        return null;
    }
    return this.hot.columnIndexMapper.getVisualFromRenderableIndex(0);
}
function warnIfFirstColumnIsCheckboxColumn(column) {
    if (_class_private_field_get(this, _firstColumnWarningShown) || column < 0 || _class_private_method_get(this, _getSettings, getSettings).call(this).checkboxLocation !== 'firstColumn' || !isCheckboxMeta(this.hot.getColumnMeta(column))) {
        return;
    }
    _class_private_field_set(this, _firstColumnWarningShown, true);
    warn('RowSelection: `checkboxLocation: \'firstColumn\'` draws the row checkboxes into a checkbox column ' + `(${column}). To use that column's values as the selection, set \`checkboxLocation: { column }\`.`);
}
function isRowHeaderLocation() {
    const { checkboxLocation } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    return checkboxLocation === 'rowHeader' || isPlainObject(checkboxLocation) && this.getBoundColumn() === null;
}
function getRowHeaderColumnCoord() {
    if (_class_private_field_get(this, _rowHeaderRendererIndex) < 0 || !this.hot.view) {
        return null;
    }
    return _class_private_field_get(this, _rowHeaderRendererIndex) - this.hot.view.getRowHeadersCount();
}
function renderCheckbox(container, state, before = container.firstChild) {
    let box = container.querySelector(`:scope > .${CHECKBOX_BOX_CLASS}`);
    let input = box?.querySelector(`:scope > .${CHECKBOX_CLASS}`) ?? null;
    // The tick is an `<i class="ht-icon">` sibling of the input (an `<input>` holds no children),
    // so the input and the icon share the checkbox renderer's `span.htCheckboxRendererBox` wrapper,
    // which lays the icon over the input's box.
    if (!box || !input) {
        box?.remove();
        box = this.hot.rootDocument.createElement('span');
        box.className = `htCheckboxRendererBox ${CHECKBOX_BOX_CLASS}`;
        input = this.hot.rootDocument.createElement('input');
        input.type = 'checkbox';
        input.tabIndex = -1;
        input.className = `htCheckboxRendererInput ${CHECKBOX_CLASS}`;
        box.appendChild(input);
        container.insertBefore(box, before);
    }
    syncIcon(this.hot, box, CHECKBOX_ICON_CLASS, state.indeterminate ? 'collapseOff' : 'checkbox');
    input.checked = state.checked;
    input.indeterminate = state.indeterminate;
    input.disabled = state.disabled;
    input.classList.toggle(HIDDEN_CHECKBOX_CLASS, state.hidden);
    if (this.hot.getSettings().ariaTags) {
        setAttribute(input, [
            A11Y_LABEL(state.label),
            A11Y_CHECKED(state.indeterminate ? 'mixed' : state.checked)
        ]);
    } else {
        removeAttribute(input, [
            'aria-label',
            'aria-checked'
        ]);
    }
}
function removeCheckbox(container) {
    container?.querySelector(`:scope > .${CHECKBOX_BOX_CLASS}`)?.remove();
}
function removeHeaderCheckboxes() {
    this.hot.rootElement.querySelectorAll(`th.${HEADER_CELL_CLASS}`).forEach((TH)=>{
        removeClass(TH, [
            HEADER_CELL_CLASS,
            CORNER_CELL_CLASS,
            CHECKBOX_ONLY_CELL_CLASS
        ]);
        _class_private_method_get(this, _removeCheckbox, removeCheckbox).call(this, TH.firstChild);
    });
}
function getRowCheckboxState(visualRow) {
    const physicalRow = this.hot.toPhysicalRow(visualRow);
    if (physicalRow === null) {
        return null;
    }
    const checks = _class_private_method_get(this, _getDrawRowChecks, getDrawRowChecks).call(this);
    const hidden = !_class_private_method_get(this, _hasRowCheckbox, hasRowCheckbox).call(this, physicalRow, checks);
    return {
        checked: !hidden && checks.isSelected(physicalRow),
        // a parent with only some of its rows selected (`groupSelects: 'descendants'`)
        indeterminate: !hidden && checks.isMixed(physicalRow),
        disabled: hidden || !checks.isSelectable(physicalRow),
        hidden,
        label: this.hot.getTranslatedPhrase(ROW_SELECTION_SELECT_ROW, {
            row: visualRow + 1
        })
    };
}
function hasVisibleRowCheckbox(visualRow) {
    const physicalRow = this.hot.toPhysicalRow(visualRow);
    return physicalRow !== null && _class_private_method_get(this, _hasRowCheckbox, hasRowCheckbox).call(this, physicalRow);
}
function hasHeaderCheckbox() {
    const { mode, headerCheckbox } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    return mode !== 'singleRow' && headerCheckbox;
}
function getHeaderCheckboxRenderState() {
    const { state, selected, total } = this.getHeaderCheckboxState();
    return {
        checked: state === 'checked',
        indeterminate: state === 'mixed',
        disabled: state === 'disabled',
        hidden: false,
        label: this.hot.getTranslatedPhrase(ROW_SELECTION_SELECT_ALL, {
            selected,
            total
        })
    };
}
function registerShortcuts() {
    this.hot.getShortcutManager().getContext('grid')?.addShortcut({
        keys: [
            [
                'Space'
            ]
        ],
        callback: (event)=>{
            const highlight = this.hot.getSelectedRangeActive()?.highlight;
            if (!highlight || highlight.row === null) {
                return;
            }
            if (highlight.row < 0) {
                _class_private_method_get(this, _toggleAll, toggleAll).call(this, 'keyboard');
            } else {
                _class_private_method_get(this, _toggleRow, toggleRow).call(this, highlight.row, 'keyboard');
            }
            // With `checkboxLocation: 'firstColumn'` the checkbox sits in a data cell, and the editor
            // manager opens an editor on any printable key unless the event is marked handled.
            event.isImmediatePropagationEnabled = false;
            return false;
        },
        runOnlyIf: ()=>canAccessCellContent(this.hot) && _class_private_method_get(this, _isHighlightOnCheckbox, isHighlightOnCheckbox).call(this),
        relativeToGroup: SHORTCUTS_GROUP_EDITOR,
        position: 'before',
        group: SHORTCUTS_GROUP
    });
    // Space on any data cell toggles its row, or every row of the selected ranges.
    // Shift+Space (select the row's cells) and Ctrl+Space (select the column) keep their meaning.
    this.hot.getShortcutManager().getContext('grid')?.addShortcut({
        keys: [
            [
                'Space'
            ]
        ],
        callback: (event)=>{
            _class_private_method_get(this, _toggleSelectedRanges, toggleSelectedRanges).call(this);
            // The editor manager opens an editor on any printable key unless the event is marked handled.
            event.isImmediatePropagationEnabled = false;
            return false;
        },
        runOnlyIf: ()=>canAccessCellContent(this.hot) && _class_private_method_get(this, _isHighlightOnDataCell, isHighlightOnDataCell).call(this),
        relativeToGroup: SHORTCUTS_GROUP_EDITOR,
        position: 'before',
        group: SHORTCUTS_GROUP
    });
}
function isHighlightOnDataCell() {
    const highlight = this.hot.getSelectedRangeActive()?.highlight;
    if (!highlight || highlight.row === null || highlight.col === null || highlight.row < 0 || highlight.col < 0 || _class_private_method_get(this, _isHighlightOnCheckbox, isHighlightOnCheckbox).call(this)) {
        return false;
    }
    return !isCheckboxMeta(this.hot.getCellMetaTransient(highlight.row, highlight.col));
}
function toggleSelectedRanges() {
    const visualRows = new Set();
    (this.hot.getSelectedRange() ?? []).forEach((range)=>{
        const from = Math.max(0, range.getTopStartCorner().row ?? 0);
        const to = range.getBottomEndCorner().row ?? -1;
        for(let row = from; row <= to; row++){
            visualRows.add(row);
        }
    });
    // A range drawn over hidden rows (HiddenRows) still lists them; they are out of every scope.
    const { isSelected, isSelectable } = _class_private_method_get(this, _createRowChecks, createRowChecks).call(this);
    const isInScope = _class_private_method_get(this, _createScopeFilter, createScopeFilter).call(this);
    const physicalRows = _class_private_method_get(this, _toPhysicalRows, toPhysicalRows).call(this, Array.from(visualRows).sort((a, b)=>a - b)).filter((physicalRow)=>isInScope(physicalRow) && isSelectable(physicalRow));
    if (physicalRows.length === 0) {
        return;
    }
    if (physicalRows.length === 1) {
        _class_private_method_get(this, _toggleRow, toggleRow).call(this, this.hot.toVisualRow(physicalRows[0]), 'keyboard');
        return;
    }
    const allSelected = physicalRows.every(isSelected);
    if (allSelected) {
        _class_private_method_get(this, _applyChange, applyChange).call(this, [], physicalRows, 'keyboard');
    } else {
        _class_private_method_get(this, _select, select).call(this, physicalRows, 'keyboard');
    }
}
function notifyChange(selected, deselected, source) {
    this.hot.runHooks('afterRowSelectionChange', selected, deselected, source);
    if (!this.hot.getSettings().ariaTags || source === 'api' || source === 'dataChange') {
        return;
    }
    const changed = selected.length + deselected.length;
    let message;
    // A row with no visual index (filtered out, picked up by `selectAll: 'all'`) cannot be named:
    // the count is announced instead.
    const visualRow = changed === 1 ? this.hot.toVisualRow(selected[0] ?? deselected[0]) : null;
    if (visualRow !== null) {
        message = this.hot.getTranslatedPhrase(selected.length === 1 ? ROW_SELECTION_ANNOUNCE_ROW_SELECTED : ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, {
            row: visualRow + 1
        });
    } else {
        _class_private_field_set(this, _headerSummaryCache, null);
        _class_private_field_set(this, _groupTree, null);
        const { selected: count, total } = this.getHeaderCheckboxState();
        message = this.hot.getTranslatedPhrase(ROW_SELECTION_ANNOUNCE_COUNT, {
            selected: count,
            total
        });
    }
    announce(String(message ?? ''));
}
function isHighlightOnCheckbox() {
    const range = this.hot.getSelectedRangeActive();
    const highlight = range?.highlight;
    if (!range?.isSingle() || !highlight || highlight.row === null || highlight.col === null) {
        return false;
    }
    const checkboxColumn = _class_private_method_get(this, _getCheckboxColumn, getCheckboxColumn).call(this) ?? _class_private_method_get(this, _getRowHeaderColumnCoord, getRowHeaderColumnCoord).call(this);
    if (highlight.col !== checkboxColumn) {
        return false;
    }
    // In a bound column the cell is a checkbox cell: its own Space shortcut writes it, and the
    // change reaches the selection through `beforeChange`/`afterChange`. A row whose checkbox is
    // not shown has nothing to press.
    if (highlight.row >= 0) {
        return this.getBoundColumn() === null && _class_private_method_get(this, _hasVisibleRowCheckbox, hasVisibleRowCheckbox).call(this, highlight.row);
    }
    if (!_class_private_method_get(this, _hasHeaderCheckbox, hasHeaderCheckbox).call(this)) {
        return false;
    }
    const headerElement = this.hot.getCell(highlight.row, highlight.col, true);
    return !!headerElement && isBottomMostColumnHeader(headerElement);
}
function renderRowHeaderCell(visualRow, TH) {
    let container = TH.firstChild;
    if (!container || !hasClass(container, ROW_HEADER_CONTAINER_CLASS)) {
        empty(TH);
        container = this.hot.rootDocument.createElement('div');
        container.className = `relative ${ROW_HEADER_CONTAINER_CLASS}`;
        TH.appendChild(container);
    }
    const state = visualRow === null || visualRow < 0 ? null : _class_private_method_get(this, _getRowCheckboxState, getRowCheckboxState).call(this, visualRow);
    // A row with no checkbox gets a plain header cell: no checkbox, no pointer cursor, and no hit
    // area (the class is what `#onBeforeOnCellMouseDown` and the stylesheet key on). The cell's width
    // is fixed by `modifyRowHeaderWidth`, so nothing shifts without a placeholder.
    if (!state || state.hidden) {
        _class_private_method_get(this, _removeCheckbox, removeCheckbox).call(this, container);
        if (visualRow !== null && visualRow >= 0 && _class_private_method_get(this, _getDrawRowChecks, getDrawRowChecks).call(this).isSelected(this.hot.toPhysicalRow(visualRow))) {
            addClass(TH, SELECTED_ROW_CLASS);
        }
        return;
    }
    addClass(TH, ROW_CELL_CLASS);
    if (state.checked) {
        addClass(TH, SELECTED_ROW_CLASS);
    }
    _class_private_method_get(this, _renderCheckbox, renderCheckbox).call(this, container, state);
}
function isCheckboxHeader(column, cornerIndex, checkboxColumn) {
    if (cornerIndex >= 0) {
        return checkboxColumn !== null && checkboxColumn < 0 && cornerIndex === this.hot.view.getRowHeadersCount() + checkboxColumn;
    }
    return column === checkboxColumn;
}
function getCheckboxCellWidth() {
    const checkboxSize = Number(this.hot.stylesHandler.getCSSVariableValue('checkbox-size'));
    const size = Number.isFinite(checkboxSize) && checkboxSize > 0 ? checkboxSize : DEFAULT_CHECKBOX_SIZE;
    return size + _class_private_method_get(this, _getCellPadding, getCellPadding).call(this) * 2 + 1;
}
function getCellPadding() {
    const padding = Number(this.hot.stylesHandler.getCSSVariableValue('cell-horizontal-padding'));
    return Number.isFinite(padding) && padding >= 0 ? padding : DEFAULT_CELL_PADDING;
}
function collectOwnBoundWrite(flips) {
    const write = _class_private_field_get(this, _boundWrite);
    if (write?.open) {
        // `concat`, not a spread `push()`: a paste can flip more rows than the call stack takes arguments.
        write.selected = write.selected.concat(flips.selected);
        write.deselected = write.deselected.concat(flips.deselected);
        return;
    }
    _class_private_method_get(this, _notifyChange, notifyChange).call(this, flips.selected, flips.deselected, write?.source ?? 'api');
}
function affectsSelectionState(changes) {
    return isFunction(_class_private_method_get(this, _getSettings, getSettings).call(this).isRowSelectable) || _class_private_method_get(this, _touchesBoundColumn, touchesBoundColumn).call(this, changes) || this.getBoundColumn() !== null && _class_private_method_get(this, _boundMetaMayReadData, boundMetaMayReadData).call(this);
}
function boundMetaMayReadData() {
    const { cells, columns } = this.hot.getSettings();
    return isFunction(cells) || isFunction(columns) || this.hot.hasHook('beforeGetCellMeta') || this.hot.hasHook('afterGetCellMeta');
}
function touchesBoundColumn(changes) {
    const boundColumn = this.getBoundColumn();
    if (boundColumn === null) {
        return false;
    }
    const boundProp = this.hot.colToProp(boundColumn);
    return changes.some((change)=>Array.isArray(change) && change[1] === boundProp);
}
function collectBoundFlips(changes, checksBeforeChange, toPhysicalRow = (row, change)=>this.hot.getPhysicalRowOfChange(change)) {
    const boundColumn = this.getBoundColumn();
    if (boundColumn === null || !Array.isArray(changes)) {
        return null;
    }
    const boundProp = this.hot.colToProp(boundColumn);
    const selected = [];
    const deselected = [];
    const indexes = [];
    const rejected = [];
    changes.forEach((change, index)=>{
        if (!change || change[1] !== boundProp) {
            return;
        }
        const physicalRow = toPhysicalRow(change[0], change);
        if (physicalRow === null) {
            return;
        }
        const meta = _class_private_method_get(this, _getBoundMeta, getBoundMeta).call(this, physicalRow, boundColumn);
        const before = checksBeforeChange ? checksBeforeChange.isSelected(physicalRow) : isCheckedValue(change[2], meta);
        const after = isCheckedValue(change[3], meta);
        if (before === after) {
            return;
        }
        if (after && checksBeforeChange && _class_private_method_get(this, _isRejectedByIsRowSelectable, isRejectedByIsRowSelectable).call(this, physicalRow)) {
            rejected.push(index);
        } else {
            (after ? selected : deselected).push(physicalRow);
            indexes.push(index);
        }
    });
    return indexes.length > 0 || rejected.length > 0 ? {
        selected,
        deselected,
        indexes,
        rejected
    } : null;
}
function isRejectedByIsRowSelectable(physicalRow) {
    const { isRowSelectable } = _class_private_method_get(this, _getSettings, getSettings).call(this);
    return !!isRowSelectable && isRowSelectable(this.hot.getSourceDataAtRow(physicalRow), physicalRow) === false;
}
function toSelectionSource(source) {
    return source === 'edit' ? 'checkbox' : 'dataChange';
}
function createMenuEntries() {
    // The menu calls an item's callbacks with the Handsontable instance as `this`, so the plugin is
    // captured here instead.
    const plugin = this;
    return [
        {
            key: 'row_selection_remove',
            // The count is what the action removes: the selected rows with a visual index. A selected
            // row the filters removed, or (with a server-backed grid) a row on another page, stays.
            name () {
                return this.getTranslatedPhrase(ROW_SELECTION_MENU_REMOVE, {
                    count: _class_private_method_get(plugin, _countRemovableRows, countRemovableRows).call(plugin)
                });
            },
            callback () {
                plugin.removeSelectedRows();
            },
            disabled: ()=>_class_private_method_get(plugin, _countRemovableRows, countRemovableRows).call(plugin) === 0,
            hidden: ()=>plugin.getSelectedCount() === 0
        },
        {
            key: 'row_selection_clear',
            name () {
                return this.getTranslatedPhrase(ROW_SELECTION_MENU_CLEAR);
            },
            callback () {
                plugin.deselectAll();
            },
            hidden: ()=>plugin.getSelectedCount() === 0
        }
    ];
}
