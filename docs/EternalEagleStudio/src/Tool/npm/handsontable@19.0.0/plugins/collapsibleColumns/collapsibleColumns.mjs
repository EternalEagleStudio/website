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
import { arrayEach, arrayFilter, arrayMap, arrayUnique, getDifferenceOfArrays } from '../../helpers/array.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import { warn } from '../../helpers/console.mjs';
import { addClass, eventTargetEl, hasClass, removeClass, removeAttribute, setAttribute } from '../../helpers/dom/element.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { isPlainObject } from '../../helpers/object.mjs';
import { clampFixedColumnsEnd } from '../../3rdparty/walkontable/src/settings/fixedColumnsEnd.mjs';
import { syncIcon } from '../../themes/engine/icons.mjs';
import { EDITOR_EDIT_GROUP as SHORTCUTS_GROUP_EDITOR } from '../../shortcuts/contexts/index.mjs';
import { A11Y_EXPANDED, A11Y_HIDDEN } from '../../helpers/a11y.mjs';
import { getEndOverlayHeaders } from '../../utils/endOverlayHeaders.mjs';
import { LICENSE, PLUGIN_DEPS } from './feature.generated.mjs';
export const PLUGIN_KEY = 'collapsibleColumns';
export const PLUGIN_PRIORITY = 290;
const SETTING_KEYS = [
    'nestedHeaders'
];
const COLLAPSIBLE_ELEMENT_CLASS = 'collapsibleIndicator';
/**
 * The `syncIcon()` slot class of the collapse/expand icon inside the indicator.
 *
 * @type {string}
 */ const INDICATOR_ICON_SLOT_CLASS = 'collapsibleIndicator__icon';
// Name of the hiding map that holds columns hidden by the per-child `visibleWhen` rules (issue
// #10243). Kept separate from the main collapsed-columns map so `getCollapsedColumns()` and the
// collapse hooks never report a column that is merely hidden in the expanded state.
const VISIBLE_WHEN_MAP_NAME = 'collapsibleColumns.visibleWhen';
const SHORTCUTS_GROUP = PLUGIN_KEY;
// The group both sorting plugins register their `Enter` header shortcut under. A string, not an import:
// plugins do not import each other.
const SHORTCUTS_GROUP_SORTING = 'columnSorting';
/**
 * Tells whether a value is a state `CollapsibleColumns#captureState()` recorded.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isCollapsedGroupsState(value) {
    return typeof value === 'object' && value !== null && 'groups' in value && Array.isArray(value.groups) && 'configVersion' in value && typeof value.configVersion === 'number';
}
const actionDictionary = new Map([
    [
        'collapse',
        {
            hideColumn: true,
            beforeHook: 'beforeColumnCollapse',
            afterHook: 'afterColumnCollapse'
        }
    ],
    [
        'expand',
        {
            hideColumn: false,
            beforeHook: 'beforeColumnExpand',
            afterHook: 'afterColumnExpand'
        }
    ]
]);
var /**
   * Map of collapsed columns by the plugin.
   */ _collapsedColumnsMap = /*#__PURE__*/ new WeakMap(), /**
   * Map of columns hidden by the per-child `visibleWhen` rules (issue #10243), kept separate from
   * `#collapsedColumnsMap`.
   */ _visibleWhenMap = /*#__PURE__*/ new WeakMap(), /**
   * The collapsed-groups version of the header state manager at which each state `captureState()`
   * returned was last known to be current. Kept out of the state itself: a state returned again
   * after a version change must still be the same object.
   */ _capturedVersions = /*#__PURE__*/ new WeakMap(), /**
   * The collapsed-groups version of the header state manager at the start of each column cache update
   * in progress, innermost last. A version that moved by the end of the update means NestedHeaders
   * re-derived the header tree for a new column order there.
   */ _versionsBeforeCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * `true` from an enable or update until the ready step writes the `collapsible` flags. While it is set,
   * NestedHeaders' `afterHeaderStateRebuild` local hook leaves the flags to the step, which runs right after
   * NestedHeaders' own, so one pass writes them once.
   *
   * @type {boolean}
   */ _flagsOwed = /*#__PURE__*/ new WeakMap(), /**
   * Whether the ready step still owes the check that `nestedHeaders` is configured. Set by `enablePlugin()`,
   * because the settings it runs on may not be the ones in force once the data is loaded (a sheet's own
   * `nestedHeaders` under SheetsBar arrives after the grid-level enable).
   */ _nestedHeadersCheckOwed = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether any entry of the `sheetsBar.sheets` setting declares `nestedHeaders` of its own. The
   * ready step runs with the opening sheet's settings in force, so a workbook whose first sheet has no
   * nested headers while a later one does would otherwise warn at init. The entries are read from the
   * grid settings, not from the SheetsBar plugin, so this plugin stays decoupled from it; a sheet added
   * later through the SheetsBar API is not seen, and an update does not re-check.
   *
   * @returns {boolean}
   */ _sheetsDeclareNestedHeaders = /*#__PURE__*/ new WeakSet(), /**
   * Writes the `collapsible` flags of the plugin's settings into the NestedHeaders state, then applies
   * the per-child `visibleWhen` rules. NestedHeaders resets those flags whenever its ready step builds its
   * state from its own setting (after a data load, or a `nestedHeaders` update), so this runs again from its
   * `afterHeaderStateRebuild` local hook. Relying on this plugin's own `afterLoadData` listener lost them:
   * that listener runs before the NestedHeaders one, which then reset the flags.
   */ _applyCollapsibleFlags = /*#__PURE__*/ new WeakSet(), /**
   * Collapses exactly the given groups on a freshly derived header tree and makes this plugin's hiding
   * map hold the columns those collapses hide, and only them. The groups are the record of what is
   * collapsed, not the map: columns the map kept from an earlier order or membership could hide a column
   * no collapsed group owns, with no header left to show it again. The collapses are derived against
   * the columns hidden by every other source, so a column this map hid before does not move a group's
   * first visible column. Hook-silent.
   *
   * @param {Array<{headerLevel: number, authoredColumnIndex: number}>} groups The groups to collapse.
   */ _collapseGroups = /*#__PURE__*/ new WeakSet(), /**
   * Returns a column visibility that reports the columns hidden by every hiding map except the given
   * one.
   *
   * @param {HidingMap} excludedMap The hiding map to leave out.
   * @returns {ColumnVisibility}
   */ _createVisibilityWithout = /*#__PURE__*/ new WeakSet(), /**
   * The body of `toggleCollapsibleSection()`, run inside its operation.
   *
   * @param {Array} coords Array of coords - section coordinates.
   * @param {string} [action] Action definition ('collapse' or 'expand').
   */ _toggleCollapsibleSection = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether a collapse or expand action is possible for the given filtered coordinates.
   *
   * @param {Array} filteredCoords Header coordinates filtered to header rows only.
   * @param {string} action Action definition ('collapse' or 'expand').
   * @returns {boolean}
   */ _checkIsActionPossible = /*#__PURE__*/ new WeakSet(), /**
   * Moves the active cell selection off any column a collapse or expand action just hid, so the
   * highlight never lingers on a now-hidden column (for example a `visibleWhen: 'collapsed'` summary
   * column that is hidden again when its group expands).
   *
   * @param {number[]} hiddenColumnsIndexes Visual indexes of columns this action hid.
   */ _adjustSelectionAfterHide = /*#__PURE__*/ new WeakSet(), /**
   * Re-derives the set of columns hidden by the per-child `visibleWhen` rules (issue #10243) from the
   * current header tree (markers + each group's `isCollapsed` state) and writes it into the dedicated
   * `#visibleWhenMap`. Pure recompute - safe to call after any collapse/expand toggle, settings
   * update, or column insert/remove. The hidden set is passed in by the toggle path (which has just
   * computed it) and re-derived for the settings/structure-change paths. The map is rewritten only
   * when the hidden set actually changed, so a legacy collapsible setup - which never produces a
   * `visibleWhen` hidden set - does not pay an index-cache rebuild on every update.
   */ _refreshVisibleWhenColumns = /*#__PURE__*/ new WeakSet(), /**
   * Re-derives the `visibleWhen` hidden set after NestedHeaders rebuilds the header tree on column
   * insertion or removal. The tree (with `isCollapsed` restored) is the source of truth, so a full
   * refresh keeps the hidden set correct without tracking shifted indexes manually.
   */ _onAfterColumnStructureChange = /*#__PURE__*/ new WeakMap(), /**
   * Expands, before a column move runs, any collapsed group the move would split - whether by taking
   * some (but not all) of the group's columns out, or by dropping an unrelated column into the middle
   * of its span. Both leave the group's columns non-adjacent, which drops its collapse indicator while
   * the columns stay hidden, with no control left to expand them. Expanding while the group is still
   * contiguous releases its columns through the normal expand path; hiding does not change visual
   * indexes, so the pending move's coordinates stay valid. A move that keeps a group's columns
   * together (including moving the whole group) leaves it collapsed.
   *
   * @param {number[]} movedColumns Visual indexes of the columns being moved.
   * @param {number} finalIndex The visual index the moved columns will start at after the move.
   * @param {number|undefined} dropIndex The drop visual index (unused).
   * @param {boolean} movePossible Whether the move can be performed.
   */ _onBeforeColumnMove = /*#__PURE__*/ new WeakMap(), /**
   * Projects the visual column order a pending move will produce, expressed in the current visual
   * indexes. Mirrors the move itself: remove the moved columns, then re-insert them at `finalIndex`.
   *
   * @param {number[]} movedColumns Visual indexes of the columns being moved.
   * @param {number} finalIndex The visual index the moved columns will start at after the move.
   * @returns {number[]} The current visual indexes in their post-move order.
   */ _projectColumnOrderAfterMove = /*#__PURE__*/ new WeakSet(), /**
   * Reports whether a group's columns stop being adjacent in the projected post-move order. The group
   * is split when its members no longer occupy one contiguous run of positions.
   *
   * @param {number} columnIndex The group's leftmost visual column index.
   * @param {number} origColspan The group's column span.
   * @param {Map<number, number>} positionByColumn Maps a current visual index to its post-move position.
   * @returns {boolean} `true` when the move would split the group.
   */ _isGroupSplitByOrder = /*#__PURE__*/ new WeakSet(), /**
   * Brings an indicator's content in line with its state: the '+'/'-' text, kept as a no-CSS
   * fallback (`text-indent` and `font-size: 0` hide it visually), followed by one icon.
   *
   * This runs for every collapsible header on every draw, so it touches only what changed. The
   * text node is updated in place and the icon goes through `syncIcon()`, which keeps the same
   * element (and does not re-run a renderer callback) until the state or the theme's icon mapping
   * changes. Emptying the indicator on each draw, which `fastInnerText()` does once the text has
   * a sibling, rebuilt both nodes per header per scroll frame.
   *
   * @param {HTMLElement} indicator The `.collapsibleIndicator` element.
   * @param {string} text The fallback text.
   * @param {string} iconName The icon to show.
   */ _syncIndicatorContent = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether a group that starts at the column and spans `colspan` columns touches the
   * `fixedColumnsEnd` band. Such a group gets no toggle: collapsing it would move the band over other columns
   * (the same reason a group that starts in the `fixedColumnsStart` band gets none).
   *
   * The group is judged by its authored range, never by its visible end. A collapsed group hides its last
   * columns, and a hidden column keeps its slot in the band, so judging by the visible end would give the
   * group a toggle while it is collapsed and take it away once it expands over the band.
   *
   * @param {number} column The visual column the group starts at.
   * @param {number} colspan The authored number of columns of the group.
   * @returns {boolean}
   */ _reachesFixedColumnsEnd = /*#__PURE__*/ new WeakSet(), /**
   * Adds the indicator to the headers.
   *
   * @param {number} column Column index.
   * @param {HTMLElement} TH TH element.
   * @param {number} headerLevel The index of header level counting from the top (positive
   *                             values counting from 0 to N).
   */ _onAfterGetColHeader = /*#__PURE__*/ new WeakMap(), /**
   * Indicator mouse event callback.
   *
   * @param {object} event Mouse event.
   * @param {object} coords Event coordinates.
   */ _onBeforeOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Records the collapsed-groups version at the start of a column cache update.
   */ _onBeforeColumnCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * Collapses the current groups again when NestedHeaders re-derived the header tree during the column
   * cache update that just ended, which it does for a new column order. A write that is not a column move
   * (`setIndexesSequence()`) never reaches `#onBeforeColumnMove`, so a collapsed group the new order split
   * lost its collapse in the re-derive while this plugin's map still hid its columns. Runs after the
   * update, so the map write starts a cache update of its own.
   */ _onAfterColumnCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * NestedHeaders' `afterHeaderStateRebuild` local hook callback. Its state was just built from the
   * `nestedHeaders` setting, without the `collapsible` flags, so they are written again.
   */ _onAfterHeaderStateRebuild = /*#__PURE__*/ new WeakMap();
/**
 * @plugin CollapsibleColumns
 * @class CollapsibleColumns
 *
 * @description
 * The _CollapsibleColumns_ plugin allows collapsing of columns, covered by a header with the `colspan` property defined.
 *
 * Clicking the "collapse/expand" button collapses (or expands) all "child" headers except the first one.
 *
 * Setting the {@link Options#collapsiblecolumns} property to `true` will display a "collapse/expand" button in every header
 * with a defined `colspan` property.
 *
 * To limit this functionality to a smaller group of headers, define the `collapsibleColumns` property as an array
 * of objects, as in the example below.
 *
 * Read more:
 * - [Guides: Column groups](@/guides/columns/column-groups/column-groups.md#collapsible-headers)
 * - [Setting options: `collapsibleColumns`](@/api/options.md#collapsiblecolumns)
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable plugin
 *   collapsibleColumns: true,
 * });
 *
 * // or
 * const hot = new Handsontable(container, {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns: [
 *     {row: -4, col: 1, collapsible: true},
 *     {row: -3, col: 5, collapsible: true}
 *   ],
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={generateDataObj()}
 *   colHeaders={true}
 *   rowHeaders={true}
 *   nestedHeaders={true}
 *   // enable plugin
 *   collapsibleColumns={true}
 * />
 *
 * // or
 * <HotTable
 *   data={generateDataObj()}
 *   colHeaders={true}
 *   rowHeaders={true}
 *   nestedHeaders={true}
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns={[
 *     {row: -4, col: 1, collapsible: true},
 *     {row: -3, col: 5, collapsible: true}
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * // Enable the collapsibleColumns plugin
 * settings = {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable plugin
 *   collapsibleColumns: true,
 * };
 *
 * // Or enable and configure specific collapsible columns
 * settings = {
 *   data: generateDataObj(),
 *   colHeaders: true,
 *   rowHeaders: true,
 *   nestedHeaders: true,
 *   // enable and configure which columns can be collapsed
 *   collapsibleColumns: [
 *     { row: -4, col: 1, collapsible: true },
 *     { row: -3, col: 5, collapsible: true },
 *   ],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */ export class CollapsibleColumns extends BasePlugin {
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
   * Returns the list of plugin dependencies required before this plugin can be initialized.
   */ static get PLUGIN_DEPS() {
        return [
            ...PLUGIN_DEPS
        ];
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the setting keys that trigger a plugin update when changed via `updateSettings`.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY,
            ...SETTING_KEYS
        ];
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link CollapsibleColumns#enablePlugin} method is called.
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
        if (this.pluginName) {
            _class_private_field_set(this, _collapsedColumnsMap, this.hot.columnIndexMapper.createAndRegisterIndexMap(this.pluginName, 'hiding'));
        }
        _class_private_field_set(this, _visibleWhenMap, this.hot.columnIndexMapper.createAndRegisterIndexMap(VISIBLE_WHEN_MAP_NAME, 'hiding'));
        this.nestedHeadersPlugin = this.hot.getPlugin('nestedHeaders');
        this.headerStateManager = this.nestedHeadersPlugin.getStateManager();
        this.nestedHeadersPlugin.addLocalHook('afterHeaderStateRebuild', _class_private_field_get(this, _onAfterHeaderStateRebuild));
        this.addHook('afterGetColHeader', _class_private_field_get(this, _onAfterGetColHeader));
        this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _onBeforeOnCellMouseDown));
        // NestedHeaders (priority 280) rebuilds the header tree on column insert/remove/move before this
        // plugin (priority 290) runs, so refreshing here re-derives the `visibleWhen` hidden set against
        // the freshly rebuilt tree (with `isCollapsed` re-attached by group identity). On a move a group
        // that stayed contiguous keeps its collapse; a split group has its `isCollapsed` dropped, so the
        // re-derived `visibleWhen` set excludes it and these columns are released.
        this.addHook('afterCreateCol', _class_private_field_get(this, _onAfterColumnStructureChange));
        this.addHook('afterRemoveCol', _class_private_field_get(this, _onAfterColumnStructureChange));
        this.addHook('beforeColumnMove', _class_private_field_get(this, _onBeforeColumnMove));
        this.addHook('afterColumnMove', _class_private_field_get(this, _onAfterColumnStructureChange));
        this.hot.columnIndexMapper.addLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onBeforeColumnCacheUpdate));
        this.hot.columnIndexMapper.addLocalHook('afterCacheUpdate', _class_private_field_get(this, _onAfterColumnCacheUpdate));
        this.registerShortcuts();
        _class_private_field_set(this, _flagsOwed, true);
        _class_private_field_set(this, _nestedHeadersCheckOwed, true);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *   - [`collapsibleColumns`](@/api/options.md#collapsiblecolumns)
   *   - [`nestedHeaders`](@/api/options.md#nestedheaders)
   *
   * The update runs in the plugin's ready step, once the call returns and the data is loaded.
   */ updatePlugin() {
        _class_private_field_set(this, _flagsOwed, true);
        super.updatePlugin();
    }
    /**
   * Marks the collapsible headers and hides the `visibleWhen` columns, against the header tree NestedHeaders
   * (priority 280) built in its own ready step just before this one. Core runs it once after each enable or
   * update, when the data is loaded. The step that follows an enable also warns when no `nestedHeaders`
   * setting is in force, which is read here rather than in `enablePlugin()` because a sheet's own setting
   * under SheetsBar is applied after the grid-level enable.
   *
   * @private
   */ onGridReady() {
        if (_class_private_field_get(this, _nestedHeadersCheckOwed)) {
            _class_private_field_set(this, _nestedHeadersCheckOwed, false);
            if (!this.hot.getSettings().nestedHeaders && !_class_private_method_get(this, _sheetsDeclareNestedHeaders, sheetsDeclareNestedHeaders).call(this)) {
                warn('You need to configure the Nested Headers plugin in order to use collapsible headers.');
            }
        }
        _class_private_field_set(this, _flagsOwed, false);
        _class_private_method_get(this, _applyCollapsibleFlags, applyCollapsibleFlags).call(this);
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        this.hot.columnIndexMapper.removeLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onBeforeColumnCacheUpdate));
        this.hot.columnIndexMapper.removeLocalHook('afterCacheUpdate', _class_private_field_get(this, _onAfterColumnCacheUpdate));
        _class_private_field_set(this, _versionsBeforeCacheUpdate, []);
        if (this.pluginName) {
            this.hot.columnIndexMapper.unregisterMap(this.pluginName);
        }
        this.hot.columnIndexMapper.unregisterMap(VISIBLE_WHEN_MAP_NAME);
        _class_private_field_set(this, _collapsedColumnsMap, null);
        _class_private_field_set(this, _visibleWhenMap, null);
        this.nestedHeadersPlugin?.removeLocalHook('afterHeaderStateRebuild', _class_private_field_get(this, _onAfterHeaderStateRebuild));
        this.nestedHeadersPlugin = null;
        this.unregisterShortcuts();
        this.clearButtons();
        super.disablePlugin();
        _class_private_field_set(this, _nestedHeadersCheckOwed, false);
    }
    /**
   * Register shortcuts responsible for toggling collapsible columns.
   *
   * @private
   */ registerShortcuts() {
        const context = this.hot.getShortcutManager().getContext('grid');
        // Enter on a collapsible header collapses it and never sorts, whichever plugin registered first: when
        // a sorting shortcut is already on `Enter`, go in front of it, otherwise in front of the editor.
        const hasSortingShortcut = context?.getShortcuts([
            'Enter'
        ]).some(({ group })=>group === SHORTCUTS_GROUP_SORTING);
        context?.addShortcut({
            keys: [
                [
                    'Enter'
                ]
            ],
            callback: ()=>{
                const activeRange = this.hot.getSelectedRangeActive();
                if (!activeRange) {
                    return;
                }
                const { row, col } = activeRange.highlight;
                if (row === null || col === null) {
                    return;
                }
                const nodeData = this.headerStateManager?.getHeaderTreeNodeData(row, col) ?? {
                    collapsible: false,
                    isCollapsed: false,
                    columnIndex: 0,
                    headerLevel: 0
                };
                const { collapsible, isCollapsed, columnIndex } = nodeData;
                if (!collapsible) {
                    return;
                }
                if (isCollapsed) {
                    this.expandSection({
                        row,
                        col: columnIndex
                    });
                } else {
                    this.collapseSection({
                        row,
                        col: columnIndex
                    });
                }
                // prevent default Enter behavior (move to the next row within a selection range)
                return false;
            },
            runOnlyIf: ()=>!!(this.hot.getSelectedRangeActive()?.isSingle() && this.hot.getSelectedRangeActive()?.highlight.isHeader()),
            group: SHORTCUTS_GROUP,
            relativeToGroup: hasSortingShortcut ? SHORTCUTS_GROUP_SORTING : SHORTCUTS_GROUP_EDITOR,
            position: 'before'
        });
    }
    /**
   * Unregister shortcuts responsible for toggling collapsible columns.
   *
   * @private
   */ unregisterShortcuts() {
        this.hot.getShortcutManager().getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Clears the expand/collapse buttons. The buttons live in the header rows the table drew last, so
   * those rows are walked, not the levels the settings declare: an update that turns the plugin off
   * together with a deeper `nestedHeaders` disables it while the table still shows the previous levels.
   *
   * @private
   */ clearButtons() {
        if (!this.hot.view) {
            return;
        }
        const mainHeaders = this.hot.view._wt.wtTable.THEAD;
        const topHeaders = this.hot.view._wt.wtOverlays.topOverlay?.clone?.wtTable.THEAD ?? null;
        const topLeftCornerHeaders = this.hot.view._wt.wtOverlays.topInlineStartCornerOverlay ? this.hot.view._wt.wtOverlays.topInlineStartCornerOverlay.clone?.wtTable.THEAD ?? null : null;
        const removeButton = function(button) {
            if (button && button.parentNode) {
                button.parentNode.removeChild(button);
            }
        };
        if (!mainHeaders || !topHeaders) {
            return;
        }
        const headerLevels = mainHeaders.childNodes.length;
        rangeEach(0, headerLevels - 1, (i)=>{
            const masterLevel = mainHeaders.childNodes[i];
            const topLevel = topHeaders.childNodes[i];
            const topLeftCornerLevel = topLeftCornerHeaders ? topLeftCornerHeaders.childNodes[i] : null;
            rangeEach(0, masterLevel.childNodes.length - 1, (j)=>{
                let button = masterLevel.childNodes[j].querySelector(`.${COLLAPSIBLE_ELEMENT_CLASS}`);
                removeButton(button);
                if (topLevel && topLevel.childNodes[j]) {
                    button = topLevel.childNodes[j].querySelector(`.${COLLAPSIBLE_ELEMENT_CLASS}`);
                    removeButton(button);
                }
                if (topLeftCornerHeaders && topLeftCornerLevel && topLeftCornerLevel.childNodes[j]) {
                    button = topLeftCornerLevel.childNodes[j].querySelector(`.${COLLAPSIBLE_ELEMENT_CLASS}`);
                    removeButton(button);
                }
            });
            // The inline-end clones render only the last columns, so they are walked on their own.
            getEndOverlayHeaders(this.hot).forEach((endHeaders)=>{
                endHeaders.childNodes[i]?.childNodes.forEach((endChild)=>{
                    removeButton(endChild.querySelector(`.${COLLAPSIBLE_ELEMENT_CLASS}`));
                });
            });
        });
    }
    /**
   * Expands section at the provided coords. `coords.col` may be any column the group's header spans,
   * not only its first (anchor) column - it resolves to the owning collapsible group.
   *
   * @param {object} coords Contains coordinates information. (`coords.row`, `coords.col`).
   */ expandSection(coords) {
        this.toggleCollapsibleSection([
            coords
        ], 'expand');
    }
    /**
   * Collapses section at the provided coords. `coords.col` may be any column the group's header spans,
   * not only its first (anchor) column - it resolves to the owning collapsible group.
   *
   * @param {object} coords Contains coordinates information. (`coords.row`, `coords.col`).
   */ collapseSection(coords) {
        this.toggleCollapsibleSection([
            coords
        ], 'collapse');
    }
    /**
   * Collapses or expand all collapsible sections, depending on the action parameter.
   *
   * @param {string} action 'collapse' or 'expand'.
   */ toggleAllCollapsibleSections(action) {
        const coords = this.headerStateManager?.mapNodes((headerSettings)=>{
            const { collapsible, origColspan, headerLevel, columnIndex, isCollapsed } = headerSettings;
            if (collapsible === true && Number(origColspan) > 1 && (isCollapsed && action === 'expand' || !isCollapsed && action === 'collapse')) {
                return {
                    row: this.headerStateManager?.levelToRowCoords(Number(headerLevel)) ?? 0,
                    col: columnIndex
                };
            }
        });
        this.toggleCollapsibleSection(coords, action);
    }
    /**
   * Collapses all collapsible sections.
   */ collapseAll() {
        this.toggleAllCollapsibleSections('collapse');
    }
    /**
   * Expands all collapsible sections.
   */ expandAll() {
        this.toggleAllCollapsibleSections('expand');
    }
    /**
   * Collapses/Expands a section.
   *
   * @param {Array} coords Array of coords - section coordinates.
   * @param {string} [action] Action definition ('collapse' or 'expand').
   * @fires Hooks#beforeColumnCollapse
   * @fires Hooks#beforeColumnExpand
   * @fires Hooks#afterColumnCollapse
   * @fires Hooks#afterColumnExpand
   */ toggleCollapsibleSection(coords, action) {
        this.runOperation(action === 'expand' ? 'expand_columns' : 'collapse_columns', ()=>_class_private_method_get(this, _toggleCollapsibleSection, toggleCollapsibleSection).call(this, coords, action));
    }
    /**
   * Returns the collapsed header groups, for UndoRedo. The columns they hide are restored with the
   * rest of the index maps. When the groups did not change since the previous capture, the previous
   * state itself is returned.
   *
   * @private
   * @param {*} previous The value the previous capture returned.
   * @returns {object|undefined}
   */ captureState(previous) {
        if (this.headerStateManager === null) {
            return undefined;
        }
        const version = this.headerStateManager.getCollapsedGroupsVersion();
        const configVersion = this.headerStateManager.getConfigVersion();
        const isSameConfig = isCollapsedGroupsState(previous) && previous.configVersion === configVersion;
        // Every transaction captures the state, so the tree is walked only when it may have changed.
        if (isSameConfig && _class_private_field_get(this, _capturedVersions).get(previous) === version) {
            return previous;
        }
        const groups = this.headerStateManager.exportCollapsedGroups();
        const state = isSameConfig && previous.groups.length === groups.length && previous.groups.every((group, index)=>group.headerLevel === groups[index].headerLevel && group.authoredColumnIndex === groups[index].authoredColumnIndex) ? previous : {
            groups,
            configVersion
        };
        _class_private_field_get(this, _capturedVersions).set(state, version);
        return state;
    }
    /**
   * A group is recorded by its header position, and the columns a collapse hides are in this plugin's
   * hiding maps, which the UndoRedo check of a `columns` settings update reads column by column. So the
   * groups themselves never make a step unsafe to undo.
   *
   * @private
   * @returns {number[]}
   */ getStateColumns() {
        return [];
    }
    /**
   * Collapses exactly the header groups a `captureState()` call recorded, and makes this plugin's
   * hiding map hold the columns those collapses hide. Hook-silent: the collapse hooks fired when the
   * user acted. Groups recorded under another `nestedHeaders` configuration are not put back: they
   * would collapse whatever group of the new one sits at the same position.
   *
   * @private
   * @param {*} state The recorded state.
   */ restoreState(state) {
        if (this.headerStateManager !== null && isCollapsedGroupsState(state) && state.configVersion === this.headerStateManager.getConfigVersion()) {
            _class_private_method_get(this, _collapseGroups, collapseGroups).call(this, state.groups);
        }
    }
    /**
   * Returns the collapsed header groups, for the sheets bar to keep with a sheet the user leaves: a data
   * load rebuilds the header state with every group expanded. `null` while the plugin is off.
   *
   * @private
   * @returns {object|null}
   */ _exportViewState() {
        if (!this.enabled || this.headerStateManager === null) {
            return null;
        }
        return {
            groups: this.headerStateManager.exportCollapsedGroups()
        };
    }
    /**
   * Collapses exactly the groups {@link CollapsibleColumns#_exportViewState} returned, or expands every
   * group for `null`. Like {@link CollapsibleColumns#restoreState}, it writes this plugin's hiding map
   * too, with the columns those collapses hide in the column order and group membership the grid has now,
   * which can differ from the ones the groups were captured under. Unlike it, it does not check the
   * header config version. Hook-silent: the sheets bar calls it on a switch, and the user collapsed those
   * groups on that sheet before.
   *
   * @private
   * @param {object|null} state The collapsed groups.
   */ _importViewState(state) {
        if (!this.enabled) {
            return;
        }
        _class_private_method_get(this, _collapseGroups, collapseGroups).call(this, state?.groups ?? []);
    }
    /**
   * Gets an array of physical indexes of collapsed columns.
   *
   * @private
   * @returns {number[]}
   */ getCollapsedColumns() {
        return _class_private_field_get(this, _collapsedColumnsMap)?.getHiddenIndexes() ?? [];
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_set(this, _collapsedColumnsMap, null);
        _class_private_field_set(this, _visibleWhenMap, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _sheetsDeclareNestedHeaders), _class_private_method_init(this, _applyCollapsibleFlags), _class_private_method_init(this, _collapseGroups), _class_private_method_init(this, _createVisibilityWithout), _class_private_method_init(this, _toggleCollapsibleSection), _class_private_method_init(this, _checkIsActionPossible), _class_private_method_init(this, _adjustSelectionAfterHide), _class_private_method_init(this, _refreshVisibleWhenColumns), _class_private_method_init(this, _projectColumnOrderAfterMove), _class_private_method_init(this, _isGroupSplitByOrder), _class_private_method_init(this, _syncIndicatorContent), _class_private_method_init(this, _reachesFixedColumnsEnd), _class_private_field_init(this, _collapsedColumnsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _visibleWhenMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _capturedVersions, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _versionsBeforeCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _flagsOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _nestedHeadersCheckOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterColumnStructureChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetColHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterColumnCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterHeaderStateRebuild, {
            writable: true,
            value: void 0
        }), /**
   * Cached reference to the NestedHeaders plugin.
   *
   * @private
   * @type {NestedHeaders}
   */ this.nestedHeadersPlugin = null, /**
   * The NestedHeaders plugin StateManager instance.
   *
   * @private
   * @type {StateManager}
   */ this.headerStateManager = null, _class_private_field_set(this, _collapsedColumnsMap, null), _class_private_field_set(this, _visibleWhenMap, null), _class_private_field_set(this, _capturedVersions, new WeakMap()), _class_private_field_set(this, _versionsBeforeCacheUpdate, []), _class_private_field_set(this, _flagsOwed, false), _class_private_field_set(this, _nestedHeadersCheckOwed, false), _class_private_field_set(this, _onAfterColumnStructureChange, ()=>{
            _class_private_method_get(this, _refreshVisibleWhenColumns, refreshVisibleWhenColumns).call(this);
        }), _class_private_field_set(this, _onBeforeColumnMove, (movedColumns, finalIndex, dropIndex, movePossible)=>{
            const stateManager = this.headerStateManager;
            if (movePossible === false || !stateManager) {
                return;
            }
            const projectedOrder = _class_private_method_get(this, _projectColumnOrderAfterMove, projectColumnOrderAfterMove).call(this, movedColumns, finalIndex);
            const positionByColumn = new Map(projectedOrder.map((visualColumn, position)=>[
                    visualColumn,
                    position
                ]));
            stateManager.getCollapsedGroups().forEach(({ headerLevel, columnIndex, origColspan })=>{
                if (_class_private_method_get(this, _isGroupSplitByOrder, isGroupSplitByOrder).call(this, columnIndex, origColspan, positionByColumn)) {
                    const row = stateManager.levelToRowCoords(headerLevel);
                    if (row !== null) {
                        this.toggleCollapsibleSection([
                            {
                                row,
                                col: columnIndex
                            }
                        ], 'expand');
                    }
                }
            });
        }), _class_private_field_set(this, _onAfterGetColHeader, (column, TH, headerLevel)=>{
            const headerSettings = this.headerStateManager?.getHeaderSettings(headerLevel, column);
            const { collapsible, origColspan, isCollapsed } = headerSettings ?? {};
            const isNodeCollapsible = collapsible === true && (origColspan ?? 0) > 1 && column >= (this.hot.getSettings().fixedColumnsStart ?? 0) && !_class_private_method_get(this, _reachesFixedColumnsEnd, reachesFixedColumnsEnd).call(this, column, origColspan ?? 0) && !this.hot.view.isColumnHeaderCorner(TH);
            const isAriaTagsEnabled = this.hot.getSettings().ariaTags;
            let collapsibleElement = TH.querySelector(`.${COLLAPSIBLE_ELEMENT_CLASS}`);
            removeAttribute(TH, [
                A11Y_EXPANDED('')[0]
            ]);
            if (isNodeCollapsible) {
                if (!collapsibleElement) {
                    collapsibleElement = this.hot.rootDocument.createElement('div');
                    addClass(collapsibleElement, COLLAPSIBLE_ELEMENT_CLASS);
                    TH.querySelector('div:first-child')?.appendChild(collapsibleElement);
                }
                const el = collapsibleElement;
                removeClass(el, [
                    'collapsed',
                    'expanded'
                ]);
                if (isCollapsed) {
                    addClass(el, 'collapsed');
                    _class_private_method_get(this, _syncIndicatorContent, syncIndicatorContent).call(this, el, '+', 'collapseOn');
                    // Add ARIA tags
                    if (isAriaTagsEnabled) {
                        setAttribute(TH, ...A11Y_EXPANDED(false));
                    }
                } else {
                    addClass(el, 'expanded');
                    _class_private_method_get(this, _syncIndicatorContent, syncIndicatorContent).call(this, el, '-', 'collapseOff');
                    // Add ARIA tags
                    if (isAriaTagsEnabled) {
                        setAttribute(TH, ...A11Y_EXPANDED(true));
                    }
                }
                if (isAriaTagsEnabled) {
                    setAttribute(el, ...A11Y_HIDDEN());
                }
            } else {
                collapsibleElement?.remove();
            }
        }), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords)=>{
            // Matched by ancestor, like every other icon host's gate: an icon renderer can put markup
            // that takes pointer events inside the indicator, and a press on it must still toggle.
            const target = eventTargetEl(event)?.closest(`.${COLLAPSIBLE_ELEMENT_CLASS}`);
            if (target) {
                if (hasClass(target, 'expanded')) {
                    this.eventManager.fireEvent(target, 'mouseup');
                    this.toggleCollapsibleSection([
                        coords
                    ], 'collapse');
                } else if (hasClass(target, 'collapsed')) {
                    this.eventManager.fireEvent(target, 'mouseup');
                    this.toggleCollapsibleSection([
                        coords
                    ], 'expand');
                }
                // Only the grid's own flag, which makes the table skip selection handling. The shared
                // `stopImmediatePropagation()` helper also sets `cancelBubble`, so the press would never reach
                // `document` and a dropdown menu or context menu open at that moment would not close (DEV-214).
                event.isImmediatePropagationEnabled = false;
            }
        }), _class_private_field_set(this, _onBeforeColumnCacheUpdate, ()=>{
            _class_private_field_get(this, _versionsBeforeCacheUpdate).push(this.headerStateManager?.getCollapsedGroupsVersion() ?? 0);
        }), _class_private_field_set(this, _onAfterColumnCacheUpdate, ()=>{
            const versionBefore = _class_private_field_get(this, _versionsBeforeCacheUpdate).pop();
            const stateManager = this.headerStateManager;
            if (!this.enabled || stateManager === null || versionBefore === stateManager.getCollapsedGroupsVersion()) {
                return;
            }
            _class_private_method_get(this, _collapseGroups, collapseGroups).call(this, stateManager.exportCollapsedGroups());
        }), _class_private_field_set(this, _onAfterHeaderStateRebuild, ()=>{
            if (this.enabled && this.hot.view && !_class_private_field_get(this, _flagsOwed)) {
                _class_private_method_get(this, _applyCollapsibleFlags, applyCollapsibleFlags).call(this);
            }
        });
    }
}
function sheetsDeclareNestedHeaders() {
    const { sheetsBar } = this.hot.getSettings();
    const sheets = isPlainObject(sheetsBar) ? sheetsBar.sheets : undefined;
    return Array.isArray(sheets) && sheets.some((sheet)=>Boolean(sheet?.settings?.nestedHeaders));
}
function applyCollapsibleFlags() {
    if (!this.nestedHeadersPlugin?.detectedOverlappedHeaders) {
        const { collapsibleColumns } = this.hot.getSettings();
        if (typeof collapsibleColumns === 'boolean') {
            // Add `collapsible: true` attribute to all headers with colspan higher than 1.
            this.headerStateManager?.mapState((headerSettings)=>{
                return {
                    collapsible: Number(headerSettings.origColspan) > 1
                };
            });
        } else if (Array.isArray(collapsibleColumns)) {
            this.headerStateManager?.mapState(()=>{
                return {
                    collapsible: false
                };
            });
            this.headerStateManager?.mergeStateWith(collapsibleColumns);
        }
    }
    // Apply the per-child `visibleWhen` rules once the `collapsible` flags are in place - on the
    // initial render this hides every `visibleWhen: 'collapsed'` column (all groups start expanded).
    _class_private_method_get(this, _refreshVisibleWhenColumns, refreshVisibleWhenColumns).call(this);
}
function collapseGroups(groups) {
    const map = _class_private_field_get(this, _collapsedColumnsMap);
    const stateManager = this.headerStateManager;
    if (stateManager === null || !map) {
        return;
    }
    const currentColumns = map.getHiddenIndexes();
    const isAlreadyExpanded = groups.length === 0 && currentColumns.length === 0 && stateManager.exportCollapsedGroups().length === 0;
    const nextColumns = isAlreadyExpanded ? [] : arrayMap(stateManager.importCollapsedGroups(groups, _class_private_method_get(this, _createVisibilityWithout, createVisibilityWithout).call(this, map)), (visualColumn)=>this.hot.toPhysicalColumn(visualColumn));
    const isUnchanged = nextColumns.length === currentColumns.length && getDifferenceOfArrays(nextColumns, currentColumns).length === 0;
    if (!isUnchanged) {
        this.hot.batchExecution(()=>{
            map.clear();
            arrayEach(nextColumns, (physicalColumn)=>{
                map.setValueAtIndex(physicalColumn, true);
            });
        }, true);
    }
    _class_private_method_get(this, _refreshVisibleWhenColumns, refreshVisibleWhenColumns).call(this);
}
function createVisibilityWithout(excludedMap) {
    const mapper = this.hot.columnIndexMapper;
    const otherMaps = mapper.hidingMapsCollection.get().filter((map)=>map !== excludedMap);
    return {
        isVisible (visualColumn) {
            const physicalColumn = mapper.getPhysicalFromVisualIndex(visualColumn);
            return physicalColumn !== null && !otherMaps.some((map)=>map.getValueAtIndex(physicalColumn) === true);
        }
    };
}
function toggleCollapsibleSection(coords, action) {
    if (action === undefined || !actionDictionary.has(action)) {
        throwWithCause(`Unsupported action is passed (${action}).`);
    }
    if (!Array.isArray(coords)) {
        return;
    }
    // Ignore coordinates which points to the cells range.
    const filteredCoords = arrayFilter(coords, ({ row })=>row < 0);
    const isActionPossible = _class_private_method_get(this, _checkIsActionPossible, checkIsActionPossible).call(this, filteredCoords, action);
    const nodeModRollbacks = [];
    const affectedColumnsIndexes = [];
    // Snapshot the declarative `visibleWhen` hidden set (issue #10243) before the nodes are toggled.
    // triggerNodeModification flips `isCollapsed` for declarative groups, so re-deriving afterwards
    // tells us which columns the toggle hid/showed - used for selection adjustment and the
    // action-performed check.
    const visibleWhenHiddenBefore = this.headerStateManager?.getVisibleWhenHiddenColumns() ?? [];
    if (isActionPossible) {
        arrayEach(filteredCoords, ({ row, col: column })=>{
            const { affectedColumns, rollbackModification } = this.headerStateManager?.triggerNodeModification(action, row, column) ?? {
                colspanCompensation: 0,
                affectedColumns: [],
                rollbackModification: ()=>{}
            };
            // Always keep the rollback - a declarative group toggles `isCollapsed` without reporting
            // affected columns, so its rollback must still run if the before-hook vetoes the action.
            // No-op modifications return an empty rollback, so this stays safe.
            nodeModRollbacks.push(rollbackModification);
            // Gate on whether any columns were affected, not on the colspan delta. A collapse can own
            // columns without changing the colspan - when the columns it claims are already hidden by
            // another source (e.g. HiddenColumns) the colspan is unchanged, but the collapse must still
            // record those columns so the group stays collapsed if that external hide is later removed.
            if (affectedColumns.length > 0) {
                affectedColumnsIndexes.push(...affectedColumns);
            }
        });
    }
    const currentCollapsedColumns = this.getCollapsedColumns();
    let destinationCollapsedColumns = [];
    // The collapse hooks report the collapsed-columns map only. A declarative `visibleWhen` group
    // hides its columns through the separate `#visibleWhenMap` (so `getCollapsedColumns()` stays a
    // faithful record of legacy collapses), so for such a group `destinationCollapsedColumns` equals
    // `currentCollapsedColumns` even though columns were hidden - the `successfullyCollapsed` flag,
    // not the array delta, tells a consumer whether the toggle did anything.
    if (action === 'collapse') {
        destinationCollapsedColumns = arrayUnique([
            ...currentCollapsedColumns,
            ...affectedColumnsIndexes
        ]);
    } else if (action === 'expand') {
        destinationCollapsedColumns = arrayFilter(currentCollapsedColumns, (index)=>!affectedColumnsIndexes.includes(index));
    }
    const actionTranslator = actionDictionary.get(action);
    const isActionAllowed = this.hot.runHooks(actionTranslator.beforeHook, currentCollapsedColumns, destinationCollapsedColumns, isActionPossible);
    if (isActionAllowed === false) {
        // Rollback all header nodes modification (collapse or expand).
        arrayEach(nodeModRollbacks, (nodeModRollback)=>{
            nodeModRollback();
        });
        return;
    }
    this.hot.batchExecution(()=>{
        arrayEach(affectedColumnsIndexes, (visualColumn)=>{
            _class_private_field_get(this, _collapsedColumnsMap)?.setValueAtIndex(this.hot.toPhysicalColumn(visualColumn), actionTranslator.hideColumn);
        });
    }, true);
    // The declarative `visibleWhen` hidden set is a pure function of the `isCollapsed` flags that the
    // node modification just toggled, so re-derive it and diff against the snapshot taken before the
    // toggle. `newlyHiddenByVisibleWhen` are the columns this toggle hid through `visibleWhen` - on a
    // collapse the group's own columns, on an expand the `visibleWhen: 'collapsed'` summary columns
    // that are only visible while collapsed. Only refresh when it changed, so a plain legacy collapse
    // does not trigger an extra cache update that would disturb the selection adjustment below.
    const visibleWhenHiddenAfter = this.headerStateManager?.getVisibleWhenHiddenColumns() ?? [];
    const newlyHiddenByVisibleWhen = getDifferenceOfArrays(visibleWhenHiddenAfter, visibleWhenHiddenBefore);
    const isVisibleWhenChanged = newlyHiddenByVisibleWhen.length > 0 || visibleWhenHiddenAfter.length !== visibleWhenHiddenBefore.length;
    if (isVisibleWhenChanged) {
        // Pass the already-computed set so the refresh does not walk the header tree a third time.
        _class_private_method_get(this, _refreshVisibleWhenColumns, refreshVisibleWhenColumns).call(this, visibleWhenHiddenAfter);
    }
    const isActionPerformed = this.getCollapsedColumns().length !== currentCollapsedColumns.length || isVisibleWhenChanged;
    // Move the selection off any column this toggle hid - a collapse hides the group's columns plus
    // any `visibleWhen` columns, while an expand hides the `visibleWhen: 'collapsed'` columns that are
    // only visible while collapsed.
    const newlyHiddenColumns = action === 'collapse' ? arrayUnique([
        ...affectedColumnsIndexes,
        ...newlyHiddenByVisibleWhen
    ]) : newlyHiddenByVisibleWhen;
    if (isActionPerformed && newlyHiddenColumns.length > 0) {
        _class_private_method_get(this, _adjustSelectionAfterHide, adjustSelectionAfterHide).call(this, newlyHiddenColumns);
    }
    this.hot.runHooks(actionTranslator.afterHook, currentCollapsedColumns, destinationCollapsedColumns, isActionPossible, isActionPerformed);
    this.hot.render();
}
function checkIsActionPossible(filteredCoords, action) {
    if (filteredCoords.length === 0) {
        return false;
    }
    let isActionPossible = true;
    arrayEach(filteredCoords, ({ row, col: column })=>{
        // Read the tree node, not the generated matrix: a declarative group (issue #10243) can hide its
        // own anchor column when collapsed, in which case the matrix cell at the anchor is a hidden
        // placeholder with no collapse state. The tree node always carries the authoritative
        // `collapsible`/`isCollapsed` regardless of which columns are hidden.
        const { collapsible, isCollapsed } = this.headerStateManager?.getHeaderTreeNodeData(row, column) ?? {};
        if (!collapsible || isCollapsed && action === 'collapse' || !isCollapsed && action === 'expand') {
            isActionPossible = false;
            return false;
        }
    });
    return isActionPossible;
}
function adjustSelectionAfterHide(hiddenColumnsIndexes) {
    const selectionRange = this.hot.getSelectedRangeActive();
    if (!selectionRange) {
        return;
    }
    const { row, col } = selectionRange.highlight;
    if (row === null || col === null) {
        return;
    }
    const isHidden = this.hot.rowIndexMapper.isHidden(row) || this.hot.columnIndexMapper.isHidden(col);
    if (isHidden && hiddenColumnsIndexes.includes(col)) {
        const nextRow = row >= 0 ? this.hot.rowIndexMapper.getNearestNotHiddenIndex(row, 1, true) : row;
        const nextColumn = col >= 0 ? this.hot.columnIndexMapper.getNearestNotHiddenIndex(col, 1, true) : col;
        if (nextRow !== null && nextColumn !== null) {
            this.hot.selectCell(nextRow, nextColumn);
        }
    }
}
function refreshVisibleWhenColumns(visualColumnsToHide = this.headerStateManager?.getVisibleWhenHiddenColumns() ?? []) {
    if (!_class_private_field_get(this, _visibleWhenMap)) {
        return;
    }
    const visibleWhenMap = _class_private_field_get(this, _visibleWhenMap);
    const nextHiddenColumns = arrayMap(visualColumnsToHide, (visualColumn)=>this.hot.toPhysicalColumn(visualColumn));
    const currentHiddenColumns = visibleWhenMap.getHiddenIndexes();
    const isUnchanged = nextHiddenColumns.length === currentHiddenColumns.length && getDifferenceOfArrays(nextHiddenColumns, currentHiddenColumns).length === 0;
    if (isUnchanged) {
        return;
    }
    this.hot.batchExecution(()=>{
        visibleWhenMap.clear();
        arrayEach(nextHiddenColumns, (physicalColumn)=>{
            visibleWhenMap.setValueAtIndex(physicalColumn, true);
        });
    }, true);
}
function projectColumnOrderAfterMove(movedColumns, finalIndex) {
    const movedColumnsSet = new Set(movedColumns);
    const remaining = [];
    for(let column = 0, columnsCount = this.hot.countCols(); column < columnsCount; column++){
        if (!movedColumnsSet.has(column)) {
            remaining.push(column);
        }
    }
    return [
        ...remaining.slice(0, finalIndex),
        ...movedColumns,
        ...remaining.slice(finalIndex)
    ];
}
function isGroupSplitByOrder(columnIndex, origColspan, positionByColumn) {
    let minPosition = Infinity;
    let maxPosition = -Infinity;
    let memberCount = 0;
    for(let column = columnIndex; column < columnIndex + origColspan; column++){
        const position = positionByColumn.get(column);
        if (position !== undefined) {
            minPosition = Math.min(minPosition, position);
            maxPosition = Math.max(maxPosition, position);
            memberCount += 1;
        }
    }
    return memberCount > 0 && maxPosition - minPosition !== memberCount - 1;
}
function syncIndicatorContent(indicator, text, iconName) {
    const first = indicator.firstChild;
    if (first?.nodeType === 3) {
        if (first.textContent !== text) {
            first.textContent = text;
        }
    } else {
        indicator.insertBefore(this.hot.rootDocument.createTextNode(text), first);
    }
    syncIcon(this.hot, indicator, INDICATOR_ICON_SLOT_CLASS, iconName);
}
function reachesFixedColumnsEnd(column, colspan) {
    const settings = this.hot.getSettings();
    // The configured band, not the drawn one: with `limitFixedToViewport` the grid may draw fewer end columns for now,
    // and a group collapsed inside the configured band would end up in the frozen band when the grid grows.
    const fixedColumnsEnd = clampFixedColumnsEnd(settings.fixedColumnsEnd, settings.fixedColumnsStart, this.hot.countCols());
    if (!fixedColumnsEnd) {
        return false;
    }
    return column + colspan - 1 >= this.hot.countCols() - fixedColumnsEnd;
}
