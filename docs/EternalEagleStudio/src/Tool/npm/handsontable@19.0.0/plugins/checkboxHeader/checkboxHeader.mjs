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
import { isPlainObject } from '../../helpers/object.mjs';
import { addClass, eventTargetEl, hasClass, isBottomMostColumnHeader, removeAttribute, setAttribute } from '../../helpers/dom/element.mjs';
import { isLeftClick, isTouchEvent } from '../../helpers/dom/event.mjs';
import { A11Y_CHECKED, A11Y_LABEL } from '../../helpers/a11y.mjs';
import { EDITOR_EDIT_GROUP as SHORTCUTS_GROUP_EDITOR } from '../../shortcuts/contexts/index.mjs';
import { canAccessCellContent } from '../../shortcuts/guards.mjs';
import { isUndoRedoSource } from '../../utils/undoRedoSource.mjs';
import { CHECKBOX_HEADER_CHECK_ALL } from '../../i18n/constants.mjs';
import { syncIcon } from '../../themes/engine/icons.mjs';
import { collectRowsInScope, isSelectAllScope, resolveHeaderToggleTarget, summarizeHeaderCheckbox } from '../../utils/rowScope.mjs';
import { getCheckboxCellMeta, isCheckboxMeta, isCheckedValue, writeCheckboxColumn } from '../../utils/checkboxColumn.mjs';
import { LICENSE, PLUGIN_DEPS } from './feature.generated.mjs';
import { isLicensedUse } from '../../utils/licenseNotification.mjs';
import { hasLicenseCapability } from '../../utils/licenseCapabilities/index.mjs';
export const PLUGIN_KEY = 'checkboxHeader';
export const PLUGIN_PRIORITY = 390;
const SHORTCUTS_GROUP = PLUGIN_KEY;
const CHECKBOX_CLASS = 'htCheckboxHeaderInput';
const CHECKBOX_BOX_CLASS = 'htCheckboxHeaderBox';
const CHECKBOX_ICON_CLASS = 'htCheckboxHeaderIcon';
const HEADER_CELL_CLASS = 'htCheckboxHeader';
const DEFAULT_SCOPE = 'filtered';
/**
 * A physical row outside the column's scope. A change to it cannot change the header.
 */ const ROW_OUT_OF_SCOPE = 0;
/**
 * A row in the scope whose cell is read-only or not a checkbox: neither written nor counted.
 */ const ROW_NOT_COUNTED = 1;
/**
 * A row in the scope whose editable checkbox is unchecked.
 */ const ROW_UNCHECKED = 2;
/**
 * A row in the scope whose editable checkbox is checked.
 */ const ROW_CHECKED = 3;
var /**
   * The memoized header state per visual column. A data or meta change re-reads only the rows it
   * touched; a change to the scope (indexes, pages, settings, a data load) drops the whole cache.
   */ _summaryCache = /*#__PURE__*/ new WeakMap(), /**
   * `true` while the plugin reads cell meta. A `beforeGetCellMeta`/`afterGetCellMeta` listener that
   * calls `setCellMeta()` would otherwise re-enter the read it is part of, without end.
   */ _isReadingMeta = /*#__PURE__*/ new WeakMap(), /**
   * `true` while the `afterSetSourceDataAtCell` listener is registered (`#syncSourceDataListener()`).
   */ _hasSourceDataListener = /*#__PURE__*/ new WeakMap(), /**
   * Checks every column that asks for a header checkbox against the license key, from the column settings.
   * The header render checks only the columns it draws, so a column outside the rendered ones, or a grid
   * built hidden, would name the feature in a second license message once the header is drawn. Does nothing
   * when the key covers the feature, so a grid pays no column read for it.
   */ _reportUnlicensedColumns = /*#__PURE__*/ new WeakMap(), /**
   * Tells whether the [`RowSelection`](@/api/rowSelection.md) plugin renders its checkboxes in the
   * column: its bound column, or the first visible column with `checkboxLocation: 'firstColumn'`. That
   * plugin owns the column's header then.
   *
   * @param {number} column Visual column index.
   * @returns {boolean}
   */ _isRowSelectionColumn = /*#__PURE__*/ new WeakSet(), /**
   * Reads the state of every row in the column's scope. It is the only full pass over the rows;
   * later data and meta changes go through `#refreshRows()`.
   *
   * @param {number} column Visual column index.
   * @returns {object}
   */ _scanColumn = /*#__PURE__*/ new WeakSet(), /**
   * Reads what a row in the scope contributes to the column's header.
   *
   * @param {number} column Visual column index.
   * @param {number} physicalRow Physical row index.
   * @returns {number}
   */ _readRowState = /*#__PURE__*/ new WeakSet(), /**
   * Stores a row's state and moves the counts by the difference from its previous one.
   *
   * @param {object} summary The column's memoized state.
   * @param {number} physicalRow Physical row index.
   * @param {number} state The row's new state.
   */ _setRowState = /*#__PURE__*/ new WeakSet(), /**
   * Re-reads the given rows of every memoized column. A row outside a column's scope is skipped, as
   * a change to it cannot move that header. The cost is the number of rows times the number of
   * memoized columns, never the number of rows in the grid.
   *
   * Every column is re-read, not only the changed one: a cell's meta can follow the other values of
   * its row (a `cells` function that makes a checkbox read-only by another column's value).
   *
   * @param {Iterable<number|null>} physicalRows Physical row indexes.
   */ _refreshRows = /*#__PURE__*/ new WeakSet(), /**
   * The scope set on the column, or the default.
   *
   * @param {number} column Visual column index.
   * @returns {string}
   */ _getScope = /*#__PURE__*/ new WeakSet(), /**
   * The grid adapter the scope rules read for a column. A row counts when its cell is an editable
   * checkbox: a read-only cell is never written, so it is not counted either.
   *
   * @param {number} column Visual column index.
   * @returns {object}
   */ _createScopeHost = /*#__PURE__*/ new WeakSet(), /**
   * Registers the Space shortcut that toggles the column from its focused header.
   */ _registerShortcuts = /*#__PURE__*/ new WeakSet(), /**
   * Renders the "check all" checkbox into a column header, and removes a stale one from a header
   * cell that no longer needs it (header cells are reused).
   *
   * @param {number} column Visual column index.
   * @param {HTMLTableCellElement} TH The header cell.
   */ _onAfterGetColHeader = /*#__PURE__*/ new WeakMap(), /**
   * Toggles the column on a press on its header checkbox, and keeps the press from selecting the
   * column or sorting it.
   *
   * On a touch device Walkontable calls this with the `touchend` event, which has no `button`, and
   * the browser's own `mousedown` that follows a tap never reaches it, so a touch counts as a press.
   *
   * @param {MouseEvent|TouchEvent} event The `mousedown` event, or the `touchend` event of a tap.
   * @param {CellCoords} coords The coordinates of the pressed header.
   */ _onBeforeOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Keeps the browser focus off the checkbox on every press. On a touch device Walkontable drops the
   * browser's own `mousedown` that follows a tap (it already ran the press from `touchend`), so the
   * plugin's hook never sees it and its default action would focus the input. A focused input is
   * then skipped by Walkontable's "press on the focused element" guard, and a second tap on the same
   * checkbox would do nothing.
   *
   * @param {MouseEvent} event The `mousedown` event.
   */ _onRootMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * Keeps a click from flipping the header checkbox on its own: the state was applied on
   * `mousedown` and rendered.
   *
   * @param {MouseEvent} event The `click` event.
   */ _onRootClick = /*#__PURE__*/ new WeakMap(), /**
   * Re-reads the rows a `setDataAtCell()`-style change wrote (visual rows). A change without a list
   * (a data replace) and an undo or redo drop the whole cache: an undo restores cell meta without
   * `afterSetCellMeta`, so its changes do not name every cell it touched.
   *
   * @param {Array|null} changes The changes, `[visualRow, prop, oldValue, newValue]` each.
   * @param {string} source The change source.
   */ _onDataChange = /*#__PURE__*/ new WeakMap(), /**
   * Re-reads the rows a `setSourceDataAtCell()` change wrote (physical rows).
   *
   * @param {Array} changes The changes, `[physicalRow, prop, oldValue, newValue]` each.
   * @param {string} source The change source.
   */ _onSourceDataChange = /*#__PURE__*/ new WeakMap(), /**
   * Re-reads the row whose cell meta `setCellMeta()` or `removeCellMeta()` changed (a `readOnly` or
   * `type` change moves the cell in or out of the count).
   *
   * @param {number} visualRow Visual row index.
   */ _onCellMetaChange = /*#__PURE__*/ new WeakMap(), /**
   * Drops the memoized header states.
   */ _invalidate = /*#__PURE__*/ new WeakMap(), /**
   * Registers the `afterSetSourceDataAtCell` listener only while a column's header state is cached.
   * The listener only re-reads cached columns, and the plugin is on in every grid: a listener on a
   * grid with no "check all" checkbox would cost every `setSourceDataAtCell()` call the hook's payload
   * for nothing. Not through the tracked `addHook()`, which keeps every callback it ever registered;
   * `disablePlugin()` and `destroy()` drop the cache, which removes it.
   */ _syncSourceDataListener = /*#__PURE__*/ new WeakSet();
/**
 * @plugin CheckboxHeader
 * @class CheckboxHeader
 *
 * @description
 * The `CheckboxHeader` plugin adds a "check all" checkbox to the header of every
 * [checkbox](@/guides/cell-types/checkbox-cell-type/checkbox-cell-type.md) column that sets the
 * [`headerCheckbox`](@/api/options.md#headercheckbox) option. A click checks every checkbox in the
 * column, or unchecks them when all are checked, and writes the values into the data in one undo step.
 *
 * The plugin is always on: it does nothing for columns without the `headerCheckbox` option.
 *
 * The header checkbox describes the rows a click on it writes to. When only some of them are
 * checked, it shows the mixed state, and a click checks all of them. Read-only cells are skipped and
 * not counted.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   columns: [
 *     { data: 'name' },
 *     // a "check all" checkbox in the header of the `active` column
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ],
 * });
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   columns={[
 *     { data: 'name' },
 *     // a "check all" checkbox in the header of the `active` column
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * gridSettings = {
 *   columns: [
 *     { data: 'name' },
 *     { data: 'active', type: 'checkbox', headerCheckbox: true },
 *   ],
 * };
 * ```
 * :::
 */ export class CheckboxHeader extends BasePlugin {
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
   * The plugin reacts to the column-level `headerCheckbox` option, which no grid-level key carries,
   * so no settings update needs to reach `updatePlugin()`.
   */ static get SETTING_KEYS() {
        return false;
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
   * Checks if the plugin is enabled. It always is: a column opts in through its own
   * `headerCheckbox` option.
   *
   * @returns {boolean}
   */ isEnabled() {
        return true;
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        this.addHook('afterGetColHeader', _class_private_field_get(this, _onAfterGetColHeader));
        this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _onBeforeOnCellMouseDown));
        // `beforeChangeRender`: an edit renders before `afterChange` runs, so a cache updated only there
        // would leave the header one change behind. `afterChange` is still needed for the changes that
        // fire nothing else (an undo, a data replace); re-reading a row twice is harmless.
        this.addHook('beforeChangeRender', _class_private_field_get(this, _onDataChange));
        this.addHook('afterChange', _class_private_field_get(this, _onDataChange));
        this.addHook('afterSetCellMeta', _class_private_field_get(this, _onCellMetaChange));
        this.addHook('afterRemoveCellMeta', _class_private_field_get(this, _onCellMetaChange));
        // An undo or redo puts cell meta back without `afterSetCellMeta`, and renders before it ends, so
        // the cache is dropped before the restore (for its render) and after it (for the API).
        this.addHook('beforeUndo', _class_private_field_get(this, _invalidate));
        this.addHook('beforeRedo', _class_private_field_get(this, _invalidate));
        this.addHook('afterUndo', _class_private_field_get(this, _invalidate));
        this.addHook('afterRedo', _class_private_field_get(this, _invalidate));
        this.addHook('afterLoadData', _class_private_field_get(this, _invalidate));
        this.addHook('afterUpdateData', _class_private_field_get(this, _invalidate));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _invalidate));
        this.addHook('afterUpdateSettings', _class_private_field_get(this, _reportUnlicensedColumns));
        this.addHook('afterPageChange', _class_private_field_get(this, _invalidate));
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _invalidate));
        this.hot.columnIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _invalidate));
        this.eventManager.addEventListener(this.hot.rootElement, 'mousedown', _class_private_field_get(this, _onRootMouseDown));
        this.eventManager.addEventListener(this.hot.rootElement, 'click', _class_private_field_get(this, _onRootClick));
        _class_private_method_get(this, _registerShortcuts, registerShortcuts).call(this);
        super.enablePlugin();
    }
    /**
   * Reports the header checkboxes the license key does not cover before the grid's first render, so the
   * license message the grid writes then names them.
   */ onGridReady() {
        _class_private_field_get(this, _reportUnlicensedColumns).call(this);
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        super.disablePlugin();
        this.hot.getShortcutManager().getContext('grid')?.removeShortcutsByGroup(SHORTCUTS_GROUP);
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _invalidate));
        this.hot.columnIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _invalidate));
        _class_private_field_get(this, _summaryCache).clear();
        _class_private_method_get(this, _syncSourceDataListener, syncSourceDataListener).call(this);
    }
    /**
   * Tells whether the column shows a "check all" checkbox: it is a checkbox column with the
   * `headerCheckbox` option, and the [`RowSelection`](@/api/rowSelection.md) plugin does not render
   * its checkboxes in it (its bound column, or the first column with `checkboxLocation: 'firstColumn'`;
   * then that plugin owns the header).
   *
   * @param {number} column Visual column index.
   * @returns {boolean}
   */ hasHeaderCheckbox(column) {
        if (!Number.isInteger(column) || column < 0 || column >= this.hot.countCols()) {
            return false;
        }
        const meta = this.hot.getColumnMeta(column);
        if (!meta.headerCheckbox || !isCheckboxMeta(meta) || _class_private_method_get(this, _isRowSelectionColumn, isRowSelectionColumn).call(this, column)) {
            return false;
        }
        // The plugin is on in every grid, so the license is checked where a column asks for the checkbox.
        return isLicensedUse(this.hot, LICENSE);
    }
    /**
   * Returns the state of a column's "check all" checkbox: `'checked'`, `'unchecked'`, `'mixed'`, or
   * `'disabled'` (no editable checkbox in the scope), with the number of checked and editable cells.
   *
   * @param {number} column Visual column index.
   * @returns {{ state: string, selected: number, total: number }}
   */ getHeaderCheckboxState(column) {
        let summary = _class_private_field_get(this, _summaryCache).get(column);
        if (!summary) {
            summary = _class_private_method_get(this, _scanColumn, scanColumn).call(this, column);
            _class_private_field_get(this, _summaryCache).set(column, summary);
            _class_private_method_get(this, _syncSourceDataListener, syncSourceDataListener).call(this);
        }
        return summarizeHeaderCheckbox(summary.selected, summary.total);
    }
    /**
   * Checks every editable checkbox in the column's scope, or unchecks them when all are checked,
   * the way a click on the "check all" checkbox does. It is one undo step.
   *
   * @param {number} column Visual column index.
   * @returns {boolean} `true` if any value changed.
   */ toggleColumn(column) {
        if (!this.hasHeaderCheckbox(column)) {
            return false;
        }
        const target = resolveHeaderToggleTarget(this.getHeaderCheckboxState(column).state);
        if (target === null) {
            return false;
        }
        return this.setColumnChecked(column, target);
    }
    /**
   * Checks or unchecks every editable checkbox in the column's scope. It is one undo step.
   *
   * @param {number} column Visual column index.
   * @param {boolean} checked `true` to check, `false` to uncheck.
   * @returns {boolean} `true` if any value changed.
   */ setColumnChecked(column, checked) {
        if (!this.hasHeaderCheckbox(column)) {
            return false;
        }
        const rows = collectRowsInScope(_class_private_method_get(this, _createScopeHost, createScopeHost).call(this, column), _class_private_method_get(this, _getScope, getScope).call(this, column));
        let written = 0;
        this.runOperation('checkbox_header_toggle', ()=>{
            written = writeCheckboxColumn(this.hot, column, rows, checked, 'CheckboxHeader.toggle');
        });
        return written > 0;
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_get(this, _summaryCache).clear();
        _class_private_method_get(this, _syncSourceDataListener, syncSourceDataListener).call(this);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _isRowSelectionColumn), _class_private_method_init(this, _scanColumn), _class_private_method_init(this, _readRowState), _class_private_method_init(this, _setRowState), _class_private_method_init(this, _refreshRows), _class_private_method_init(this, _getScope), _class_private_method_init(this, _createScopeHost), _class_private_method_init(this, _registerShortcuts), _class_private_method_init(this, _syncSourceDataListener), _class_private_field_init(this, _summaryCache, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isReadingMeta, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hasSourceDataListener, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _reportUnlicensedColumns, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetColHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRootMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRootClick, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onDataChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onSourceDataChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onCellMetaChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _invalidate, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _summaryCache, new Map()), _class_private_field_set(this, _isReadingMeta, false), _class_private_field_set(this, _hasSourceDataListener, false), _class_private_field_set(this, _reportUnlicensedColumns, ()=>{
            if (hasLicenseCapability(this.hot, LICENSE.capability)) {
                return;
            }
            const columnCount = this.hot.countCols();
            for(let column = 0; column < columnCount; column += 1){
                this.hasHeaderCheckbox(column);
            }
        }), _class_private_field_set(this, _onAfterGetColHeader, (column, TH)=>{
            const container = TH.firstChild;
            if (!container) {
                return;
            }
            let box = container.querySelector(`:scope > .${CHECKBOX_BOX_CLASS}`);
            let input = box?.querySelector(`:scope > .${CHECKBOX_CLASS}`) ?? null;
            if (!this.hasHeaderCheckbox(column) || this.hot.view.isColumnHeaderCorner(TH) || !isBottomMostColumnHeader(TH)) {
                box?.remove();
                return;
            }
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
                container.insertBefore(box, container.firstChild);
            }
            const { state, selected, total } = this.getHeaderCheckboxState(column);
            syncIcon(this.hot, box, CHECKBOX_ICON_CLASS, state === 'mixed' ? 'collapseOff' : 'checkbox');
            addClass(TH, HEADER_CELL_CLASS);
            input.checked = state === 'checked';
            input.indeterminate = state === 'mixed';
            input.disabled = state === 'disabled';
            if (this.hot.getSettings().ariaTags) {
                setAttribute(input, [
                    A11Y_LABEL(this.hot.getTranslatedPhrase(CHECKBOX_HEADER_CHECK_ALL, {
                        checked: selected,
                        total
                    })),
                    A11Y_CHECKED(state === 'mixed' ? 'mixed' : state === 'checked')
                ]);
            } else {
                removeAttribute(input, [
                    'aria-label',
                    'aria-checked'
                ]);
            }
        }), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords)=>{
            const target = eventTargetEl(event);
            if (!target || !(isLeftClick(event) || isTouchEvent(event)) || !hasClass(target, CHECKBOX_CLASS)) {
                return;
            }
            this.toggleColumn(coords.col);
            // The grid's own flag, not `stopImmediatePropagation()` (DEV-214, see `../collapsibleColumns/`).
            event.isImmediatePropagationEnabled = false;
            // Keeps the browser focus off the checkbox, so the keyboard stays with the grid.
            event.preventDefault();
            this.eventManager.fireEvent(target, 'mouseup');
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
        }), _class_private_field_set(this, _onDataChange, (changes, source)=>{
            if (!changes || isUndoRedoSource(source)) {
                _class_private_field_get(this, _invalidate).call(this);
                return;
            }
            // This runs twice per edit in every grid; with no header checkbox there is nothing to re-read, so
            // a large paste skips mapping every change.
            if (_class_private_field_get(this, _summaryCache).size === 0) {
                return;
            }
            _class_private_method_get(this, _refreshRows, refreshRows).call(this, changes.map(([visualRow])=>this.hot.toPhysicalRow(visualRow)));
        }), _class_private_field_set(this, _onSourceDataChange, (changes, source)=>{
            if (isUndoRedoSource(source)) {
                _class_private_field_get(this, _invalidate).call(this);
                return;
            }
            _class_private_method_get(this, _refreshRows, refreshRows).call(this, changes.map(([physicalRow])=>physicalRow));
        }), _class_private_field_set(this, _onCellMetaChange, (visualRow)=>{
            if (_class_private_field_get(this, _isReadingMeta)) {
                return;
            }
            _class_private_method_get(this, _refreshRows, refreshRows).call(this, [
                this.hot.toPhysicalRow(visualRow)
            ]);
        }), _class_private_field_set(this, _invalidate, ()=>{
            _class_private_field_get(this, _summaryCache).clear();
            _class_private_method_get(this, _syncSourceDataListener, syncSourceDataListener).call(this);
        });
    }
}
function isRowSelectionColumn(column) {
    const rowSelection = this.hot.getPlugin('rowSelection');
    if (!rowSelection?.enabled) {
        return false;
    }
    if (rowSelection.getBoundColumn() === column) {
        return true;
    }
    const settings = this.hot.getSettings().rowSelection;
    return isPlainObject(settings) && settings.checkboxLocation === 'firstColumn' && this.hot.columnIndexMapper.getVisualFromRenderableIndex(0) === column;
}
function scanColumn(column) {
    const summary = {
        rowStates: new Uint8Array(this.hot.rowIndexMapper.getNumberOfIndexes()),
        selected: 0,
        total: 0
    };
    // Every row in the scope, whatever its cell: a row whose cell turns editable later must be
    // re-read on that change, so the scope is recorded apart from what the cell holds.
    const rowsInScope = collectRowsInScope({
        ..._class_private_method_get(this, _createScopeHost, createScopeHost).call(this, column),
        isRowSelectable: ()=>true
    }, _class_private_method_get(this, _getScope, getScope).call(this, column));
    rowsInScope.forEach((physicalRow)=>{
        _class_private_method_get(this, _setRowState, setRowState).call(this, summary, physicalRow, _class_private_method_get(this, _readRowState, readRowState).call(this, column, physicalRow));
    });
    return summary;
}
function readRowState(column, physicalRow) {
    const wasReadingMeta = _class_private_field_get(this, _isReadingMeta);
    _class_private_field_set(this, _isReadingMeta, true);
    let meta;
    try {
        meta = getCheckboxCellMeta(this.hot, physicalRow, column);
    } finally{
        _class_private_field_set(this, _isReadingMeta, wasReadingMeta);
    }
    if (meta.readOnly || !isCheckboxMeta(meta)) {
        return ROW_NOT_COUNTED;
    }
    const value = this.hot.getSourceDataAtCell(physicalRow, this.hot.colToProp(column) ?? column);
    return isCheckedValue(value, meta) ? ROW_CHECKED : ROW_UNCHECKED;
}
function setRowState(summary, physicalRow, state) {
    const previous = summary.rowStates[physicalRow];
    summary.total += Number(state >= ROW_UNCHECKED) - Number(previous >= ROW_UNCHECKED);
    summary.selected += Number(state === ROW_CHECKED) - Number(previous === ROW_CHECKED);
    summary.rowStates[physicalRow] = state;
}
function refreshRows(physicalRows) {
    if (_class_private_field_get(this, _summaryCache).size === 0) {
        return;
    }
    const rows = new Set(physicalRows);
    _class_private_field_get(this, _summaryCache).forEach((summary, column)=>{
        for (const physicalRow of rows){
            if (physicalRow === null || physicalRow < 0 || physicalRow >= summary.rowStates.length) {
                // A row the scan did not see: read the whole column again.
                _class_private_field_get(this, _summaryCache).delete(column);
                _class_private_method_get(this, _syncSourceDataListener, syncSourceDataListener).call(this);
                return;
            }
            if (summary.rowStates[physicalRow] !== ROW_OUT_OF_SCOPE) {
                _class_private_method_get(this, _setRowState, setRowState).call(this, summary, physicalRow, _class_private_method_get(this, _readRowState, readRowState).call(this, column, physicalRow));
            }
        }
    });
}
function getScope(column) {
    const setting = this.hot.getColumnMeta(column).headerCheckbox;
    const scope = isPlainObject(setting) ? setting.scope : undefined;
    return isSelectAllScope(scope) ? scope : DEFAULT_SCOPE;
}
function createScopeHost(column) {
    const { rowIndexMapper } = this.hot;
    const isFlaggedBy = (mapName, physicalRow)=>{
        const map = rowIndexMapper.trimmingMapsCollection.get(mapName) ?? rowIndexMapper.hidingMapsCollection.get(mapName);
        return map?.getValueAtIndex(physicalRow) === true;
    };
    return {
        countPhysicalRows: ()=>rowIndexMapper.getNumberOfIndexes(),
        countVisualRows: ()=>this.hot.countRows(),
        toPhysicalRow: (visualRow)=>this.hot.toPhysicalRow(visualRow),
        getCurrentPageRange: ()=>{
            const pagination = this.hot.getPlugin('pagination');
            if (!pagination?.enabled) {
                return null;
            }
            const { firstVisibleRowIndex, lastVisibleRowIndex } = pagination.getPaginationData();
            return [
                firstVisibleRowIndex,
                lastVisibleRowIndex
            ];
        },
        isExcludedByTrimRows: (physicalRow)=>isFlaggedBy('trimRows', physicalRow),
        isExcludedByHiddenRows: (physicalRow)=>isFlaggedBy('HiddenRows', physicalRow),
        // Resolved by the physical row, so a row the filters removed keeps its own meta (a read-only
        // cell stays read-only while it is filtered out).
        isRowSelectable: (physicalRow)=>{
            const meta = getCheckboxCellMeta(this.hot, physicalRow, column);
            return !meta.readOnly && isCheckboxMeta(meta);
        }
    };
}
function registerShortcuts() {
    this.hot.getShortcutManager().getContext('grid')?.addShortcut({
        keys: [
            [
                'Space'
            ]
        ],
        callback: ()=>{
            const highlight = this.hot.getSelectedRangeActive()?.highlight;
            if (highlight?.col !== null && highlight?.col !== undefined) {
                this.toggleColumn(highlight.col);
            }
            return false;
        },
        runOnlyIf: ()=>{
            // Space rewrites the whole column: not while the cells are hidden or covered by an overlay.
            if (!canAccessCellContent(this.hot)) {
                return false;
            }
            const range = this.hot.getSelectedRangeActive();
            const highlight = range?.highlight;
            if (!range?.isSingle() || !highlight || highlight.row === null || highlight.col === null || highlight.row >= 0 || !this.hasHeaderCheckbox(highlight.col)) {
                return false;
            }
            const header = this.hot.getCell(highlight.row, highlight.col, true);
            return !!header && isBottomMostColumnHeader(header);
        },
        relativeToGroup: SHORTCUTS_GROUP_EDITOR,
        position: 'before',
        group: SHORTCUTS_GROUP
    });
}
function syncSourceDataListener() {
    // The index mappers' `cacheUpdated` can run after `destroy()` has detached the instance; its
    // hooks are gone with it.
    if (!this.hot) {
        _class_private_field_set(this, _hasSourceDataListener, false);
        return;
    }
    const isNeeded = this.enabled && _class_private_field_get(this, _summaryCache).size > 0;
    if (isNeeded === _class_private_field_get(this, _hasSourceDataListener)) {
        return;
    }
    if (isNeeded) {
        this.hot.addHook('afterSetSourceDataAtCell', _class_private_field_get(this, _onSourceDataChange));
    } else {
        this.hot.removeHook('afterSetSourceDataAtCell', _class_private_field_get(this, _onSourceDataChange));
    }
    _class_private_field_set(this, _hasSourceDataListener, isNeeded);
}
