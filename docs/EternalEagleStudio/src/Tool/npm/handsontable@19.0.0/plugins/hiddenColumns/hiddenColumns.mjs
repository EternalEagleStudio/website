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
import { addClass, isBottomMostColumnHeader, normalizeClassNames } from '../../helpers/dom/element.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import { arrayEach, arrayMap, arrayReduce } from '../../helpers/array.mjs';
import { registerMenuEntries } from '../../utils/menu/menuEntries.mjs';
import { Hooks } from '../../core/hooks/index.mjs';
import { createTrackedIconSync } from '../../themes/engine/icons.mjs';
import hideColumnItem from './contextMenuItem/hideColumn.mjs';
import showColumnItem from './contextMenuItem/showColumn.mjs';
import { LICENSE } from './feature.generated.mjs';
Hooks.getSingleton().register('beforeHideColumns');
Hooks.getSingleton().register('afterHideColumns');
Hooks.getSingleton().register('beforeUnhideColumns');
Hooks.getSingleton().register('afterUnhideColumns');
export const PLUGIN_KEY = 'hiddenColumns';
export const PLUGIN_PRIORITY = 310;
/**
 * The width, in pixels, that a column next to a hidden one gains for the hidden-column indicator.
 */ const INDICATOR_EXTRA_WIDTH = 15;
const SKIP_COLUMN_ON_PASTE_BY_PLUGIN = Symbol('skipColumnOnPasteByHiddenColumns');
/**
 * The `syncIcon()` slot class for the caret shown on the header that FOLLOWS a hidden column
 * (`afterHiddenColumn`, glyph pointing right - toward the hidden neighbor).
 */ const HIDDEN_INDICATOR_START_SLOT_CLASS = 'ht-hidden-indicator-start';
/**
 * The `syncIcon()` slot class for the caret shown on the header that PRECEDES a hidden column
 * (`beforeHiddenColumn`, glyph pointing left - toward the hidden neighbor). A header can
 * carry both slots at once when it has a hidden neighbor on each side.
 */ const HIDDEN_INDICATOR_END_SLOT_CLASS = 'ht-hidden-indicator-end';
var /**
   * Map of hidden columns by the plugin.
   *
   * @private
   * @type {null|HidingMap}
   */ _hiddenColumnsMap = /*#__PURE__*/ new WeakMap(), /**
   * `syncIcon()` for the carets, remembering which headers ever got one. The header hook clears
   * both slots on every header it does not mark, which with `indicators` off (the default) is
   * every header, so a header that never held a caret skips the subtree query.
   *
   * @type {Function}
   */ _syncIcon = /*#__PURE__*/ new WeakMap(), /**
   * The body of `showColumns()`, run inside its operation.
   *
   * @param {number[]} columns Array of visual column indexes.
   */ _showColumns = /*#__PURE__*/ new WeakSet(), /**
   * The body of `hideColumns()`, run inside its operation.
   *
   * @param {number[]} columns Array of visual column indexes.
   */ _hideColumns = /*#__PURE__*/ new WeakSet(), /**
   * Adds the additional column width for the hidden column indicators.
   *
   * @param {number|undefined} width Column width.
   * @param {number} column Visual column index.
   * @returns {number}
   */ _onModifyColWidth = /*#__PURE__*/ new WeakMap(), /**
   * Sets the copy-related cell meta.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @param {object} cellProperties Object containing the cell properties.
   */ _onAfterGetCellMeta = /*#__PURE__*/ new WeakMap(), /**
   * Modifies the copyable range, accordingly to the provided config.
   *
   * @param {Array} ranges An array of objects defining copyable cells.
   * @returns {Array}
   */ _onModifyCopyableRange = /*#__PURE__*/ new WeakMap(), /**
   * Adds the needed classes to the headers.
   *
   * @param {number} column Visual column index.
   * @param {HTMLElement} TH Header's TH element.
   */ _onAfterGetColHeader = /*#__PURE__*/ new WeakMap(), /**
   * On map initialized hook callback.
   */ _onMapInit = /*#__PURE__*/ new WeakSet();
/**
 * @plugin HiddenColumns
 * @class HiddenColumns
 *
 * @description
 * The `HiddenColumns` plugin lets you [hide specified columns](@/guides/columns/column-hiding/column-hiding.md).
 *
 * "Hiding a column" means that the hidden column doesn't get rendered as a DOM element.
 *
 * The `HiddenColumns` plugin doesn't modify the source data,
 * and doesn't participate in data transformation
 * (the shape of the data returned by the [`getData*()` methods](@/api/core.md#getdata) stays intact).
 *
 * You can set the following configuration options:
 *
 * | Option | Required | Type | Default | Description |
 * |---|---|---|---|---|
 * | `columns` | No | Array | - | [Hides specified columns by default](@/guides/columns/column-hiding/column-hiding.md#step-1-specify-columns-hidden-by-default) |
 * | `indicators` | No | Boolean | `false` | [Shows UI indicators](@/guides/columns/column-hiding/column-hiding.md#step-2-show-ui-indicators) |
 * | `copyPasteEnabled` | No | Boolean | `true` | [Sets up copy/paste behavior](@/guides/columns/column-hiding/column-hiding.md#step-4-set-up-copy-and-paste-behavior) |
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const container = document.getElementById('example');
 * const hot = new Handsontable(container, {
 *   data: getData(),
 *   hiddenColumns: {
 *     copyPasteEnabled: true,
 *     indicators: true,
 *     columns: [1, 2, 5]
 *   }
 * });
 *
 * // access the `HiddenColumns` plugin's instance
 * const hiddenColumnsPlugin = hot.getPlugin('hiddenColumns');
 *
 * // hide a single column
 * hiddenColumnsPlugin.hideColumn(1);
 *
 * // hide multiple columns
 * hiddenColumnsPlugin.hideColumn(1, 2, 9);
 *
 * // hide multiple columns as an array
 * hiddenColumnsPlugin.hideColumns([1, 2, 9]);
 *
 * // unhide a single column
 * hiddenColumnsPlugin.showColumn(1);
 *
 * // unhide multiple columns
 * hiddenColumnsPlugin.showColumn(1, 2, 9);
 *
 * // unhide multiple columns as an array
 * hiddenColumnsPlugin.showColumns([1, 2, 9]);
 *
 * // to see your changes, re-render your Handsontable instance
 * hot.render();
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * const hotRef = useRef(null);
 *
 * ...
 *
 * <HotTable
 *   ref={hotRef}
 *   data={getData()}
 *   hiddenColumns={{
 *     copyPasteEnabled: true,
 *     indicators: true,
 *     columns: [1, 2, 5]
 *   }}
 * />
 *
 * // access the `HiddenColumns` plugin's instance
 * const hot = hotRef.current.hotInstance;
 * const hiddenColumnsPlugin = hot.getPlugin('hiddenColumns');
 *
 * // hide a single column
 * hiddenColumnsPlugin.hideColumn(1);
 *
 * // hide multiple columns
 * hiddenColumnsPlugin.hideColumn(1, 2, 9);
 *
 * // hide multiple columns as an array
 * hiddenColumnsPlugin.hideColumns([1, 2, 9]);
 *
 * // unhide a single column
 * hiddenColumnsPlugin.showColumn(1);
 *
 * // unhide multiple columns
 * hiddenColumnsPlugin.showColumn(1, 2, 9);
 *
 * // unhide multiple columns as an array
 * hiddenColumnsPlugin.showColumns([1, 2, 9]);
 *
 * // to see your changes, re-render your Handsontable instance
 * hot.render();
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * import { AfterViewInit, Component, ViewChild } from "@angular/core";
 * import {
 *   GridSettings,
 *   HotTableModule,
 *   HotTableComponent,
 * } from "@handsontable/angular-wrapper";
 *
 * `@Component`({
 *   selector: "app-example",
 *   standalone: true,
 *   imports: [HotTableModule],
 *   template: ` <div>
 *     <hot-table [settings]="gridSettings" />
 *   </div>`,
 * })
 * export class ExampleComponent implements AfterViewInit {
 *   `@ViewChild`(HotTableComponent, { static: false })
 *   readonly hotTable!: HotTableComponent;
 *
 *   readonly gridSettings = <GridSettings>{
 *     data: this.getData(),
 *     hiddenColumns: {
 *       copyPasteEnabled: true,
 *       indicators: true,
 *       columns: [1, 2, 5],
 *     },
 *   };
 *
 *   ngAfterViewInit(): void {
 *     // Access the `HiddenColumns` plugin's instance
 *     const hot = this.hotTable.hotInstance;
 *     const hiddenColumnsPlugin = hot.getPlugin("hiddenColumns");
 *
 *     // Hide a single column
 *     hiddenColumnsPlugin.hideColumn(1);
 *
 *     // Hide multiple columns
 *     hiddenColumnsPlugin.hideColumn(1, 2, 9);
 *
 *     // Hide multiple columns as an array
 *     hiddenColumnsPlugin.hideColumns([1, 2, 9]);
 *
 *     // Unhide a single column
 *     hiddenColumnsPlugin.showColumn(1);
 *
 *     // Unhide multiple columns
 *     hiddenColumnsPlugin.showColumn(1, 2, 9);
 *
 *     // Unhide multiple columns as an array
 *     hiddenColumnsPlugin.showColumns([1, 2, 9]);
 *
 *     // To see your changes, re-render your Handsontable instance
 *     hot.render();
 *   }
 *
 *   private getData(): Array<*> {
 *     // Get some data
 *   }
 * }
 * ```
 * :::
 */ export class HiddenColumns extends BasePlugin {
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
            copyPasteEnabled: true,
            indicators: false,
            columns: []
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link HiddenColumns#enablePlugin} method is called.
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
        _class_private_field_set(this, _hiddenColumnsMap, this.hot.columnIndexMapper.createAndRegisterIndexMap(this.pluginName ?? '', 'hiding'));
        _class_private_field_get(this, _hiddenColumnsMap).addLocalHook('init', ()=>_class_private_method_get(this, _onMapInit, onMapInit).call(this));
        // `createAndRegisterIndexMap` initializes the map synchronously when the dataset is already
        // loaded (a plugin re-enable), before the hook above could attach - replay the init handler.
        if (this.hot.columnIndexMapper.getNumberOfIndexes() > 0) {
            _class_private_method_get(this, _onMapInit, onMapInit).call(this);
        }
        registerMenuEntries(this, ()=>[
                hideColumnItem(this),
                showColumnItem(this)
            ], {
            contextMenu: {},
            dropdownMenu: {
                inDefaults: false
            }
        });
        this.addHook('afterGetCellMeta', _class_private_field_get(this, _onAfterGetCellMeta));
        this.addHook('modifyColWidth', _class_private_field_get(this, _onModifyColWidth), 2);
        this.addHook('afterGetColHeader', _class_private_field_get(this, _onAfterGetColHeader));
        this.addHook('modifyCopyableRange', _class_private_field_get(this, _onModifyCopyableRange));
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`hiddenColumns`](@/api/options.md#hiddencolumns)
   */ updatePlugin() {
        this.disablePlugin();
        this.enablePlugin();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        // `super.disablePlugin()` removes the tracked `#onAfterGetColHeader` hook, so it never runs
        // again to clear a previously-rendered caret. A one-shot hook does that on the
        // very next render (`updateSettings`/`updatePlugin` always triggers one) and then removes
        // itself - mirrors `columnSorting.ts`'s `disablePlugin()`.
        const clearColHeader = (column, TH)=>{
            _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_START_SLOT_CLASS, null);
            _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_END_SLOT_CLASS, null);
        };
        this.hot.addHook('afterGetColHeader', clearColHeader);
        this.hot.addHookOnce('afterViewRender', ()=>{
            this.hot.removeHook('afterGetColHeader', clearColHeader);
        });
        super.disablePlugin();
        this.hot.columnIndexMapper.unregisterMap(this.pluginName ?? '');
        this.resetCellsMeta();
    }
    /**
   * Shows the provided columns.
   *
   * @param {number[]} columns Array of visual column indexes.
   */ showColumns(columns) {
        this.runOperation('unhide_columns', ()=>_class_private_method_get(this, _showColumns, showColumns).call(this, columns));
    }
    /**
   * Shows a single column.
   *
   * @param {...number} column Visual column index.
   */ showColumn(...column) {
        this.showColumns(column);
    }
    /**
   * Hides the columns provided in the array.
   *
   * @param {number[]} columns Array of visual column indexes.
   */ hideColumns(columns) {
        this.runOperation('hide_columns', ()=>_class_private_method_get(this, _hideColumns, hideColumns).call(this, columns));
    }
    /**
   * Hides a single column.
   *
   * @param {...number} column Visual column index.
   */ hideColumn(...column) {
        this.hideColumns(column);
    }
    /**
   * Returns an array of visual indexes of hidden columns.
   *
   * @returns {number[]}
   */ getHiddenColumns() {
        return arrayMap(_class_private_field_get(this, _hiddenColumnsMap).getHiddenIndexes(), (physicalColumnIndex)=>{
            return this.hot.toVisualColumn(physicalColumnIndex);
        });
    }
    /**
   * Checks if the provided column is hidden.
   *
   * @param {number} column Visual column index.
   * @returns {boolean}
   */ isHidden(column) {
        return _class_private_field_get(this, _hiddenColumnsMap).getValueAtIndex(this.hot.toPhysicalColumn(column)) || false;
    }
    /**
   * Returns the width the plugin adds on top of a column's own width, to make room for the indicator of
   * a hidden neighbor. It is `0` for a column with no hidden neighbor, with the indicators off, or on a
   * grid that renders no column headers (which hold the indicator). The `modifyColWidth` hook and the
   * `ManualColumnResize` drag read it, so the two agree on what the column renders.
   *
   * @private
   * @param {number} column Visual column index.
   * @returns {number}
   */ getIndicatorExtraWidth(column) {
        if (!this.enabled || !this.getSetting('indicators')) {
            return 0;
        }
        if (!this.isHidden(column + 1) && !this.isHidden(column - 1)) {
            return 0;
        }
        // Checked last: with `colHeaders` left at its default, `hasColHeaders()` walks every column header.
        return this.hot.hasColHeaders() ? INDICATOR_EXTRA_WIDTH : 0;
    }
    /**
   * Get if trim config is valid. Check whether all of the provided column indexes are within the bounds of the table.
   *
   * @param {Array} hiddenColumns List of hidden column indexes.
   * @returns {boolean}
   */ isValidConfig(hiddenColumns) {
        const nrOfColumns = this.hot.countCols();
        if (Array.isArray(hiddenColumns) && hiddenColumns.length > 0) {
            return hiddenColumns.every((visualColumn)=>Number.isInteger(visualColumn) && visualColumn >= 0 && visualColumn < nrOfColumns);
        }
        return false;
    }
    /**
   * Reset all rendered cells meta.
   *
   * @private
   */ resetCellsMeta() {
        arrayEach(this.hot.getCellsMeta(), (meta)=>{
            const cellMeta = meta;
            if (cellMeta[SKIP_COLUMN_ON_PASTE_BY_PLUGIN]) {
                delete cellMeta.skipColumnOnPaste;
                delete cellMeta[SKIP_COLUMN_ON_PASTE_BY_PLUGIN];
            }
        });
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_set(this, _hiddenColumnsMap, null);
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _showColumns), _class_private_method_init(this, _hideColumns), _class_private_method_init(this, _onMapInit), _class_private_field_init(this, _hiddenColumnsMap, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _syncIcon, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyColWidth, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetCellMeta, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyCopyableRange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetColHeader, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _hiddenColumnsMap, null), _class_private_field_set(this, _syncIcon, createTrackedIconSync()), _class_private_field_set(this, _onModifyColWidth, (width, column)=>{
            // Hook is triggered internally only for the visible columns. Conditional will be handled for the API
            // calls of the `getColWidth` function on not visible indexes.
            if (this.isHidden(column)) {
                return 0;
            }
            // Add additional space for hidden column indicator.
            if (typeof width === 'number') {
                const extraWidth = this.getIndicatorExtraWidth(column);
                if (extraWidth > 0) {
                    return width + extraWidth;
                }
            }
        }), _class_private_field_set(this, _onAfterGetCellMeta, (row, column, cellProperties)=>{
            if (this.getSetting('copyPasteEnabled') === false) {
                // Cell property handled by the `Autofill` and the `CopyPaste` plugins. The plugin only sets
                // and marks cells whose `skipColumnOnPaste` it actually flips to `true`. Cells that already
                // had `true` from user configuration (`columns`, `cells`, or `cell`) are left untouched,
                // so that unhiding the column does not erase the user-defined value.
                const cellPropsWithMarker = cellProperties;
                if (this.isHidden(column)) {
                    if (cellProperties.skipColumnOnPaste !== true) {
                        cellProperties.skipColumnOnPaste = true;
                        cellPropsWithMarker[SKIP_COLUMN_ON_PASTE_BY_PLUGIN] = true;
                    }
                } else if (cellPropsWithMarker[SKIP_COLUMN_ON_PASTE_BY_PLUGIN]) {
                    delete cellProperties.skipColumnOnPaste;
                    delete cellPropsWithMarker[SKIP_COLUMN_ON_PASTE_BY_PLUGIN];
                }
            }
            // `className` is publicly typed as `string | string[]`, so normalize before touching it.
            // The normalized form is written back as a string, matching what `numericRenderer` and the
            // `search` plugin already store. Only write when the value actually changes - this hook runs
            // on every cell meta read.
            if (this.isHidden(column - 1)) {
                const classArr = normalizeClassNames(cellProperties.className);
                if (classArr.indexOf('afterHiddenColumn') === -1) {
                    classArr.push('afterHiddenColumn');
                }
                const className = classArr.join(' ');
                if (cellProperties.className !== className) {
                    cellProperties.className = className;
                }
            } else if (cellProperties.className) {
                const classArr = normalizeClassNames(cellProperties.className);
                const containAfterHiddenColumn = classArr.indexOf('afterHiddenColumn');
                // Gated on the marker: this hook runs on every cell meta read, and rewriting a cell we never
                // marked would replace a user's array with an own string that shadows the cascade. See
                // `AGENTS.md` in this directory.
                if (containAfterHiddenColumn > -1) {
                    classArr.splice(containAfterHiddenColumn, 1);
                    const className = classArr.join(' ');
                    if (cellProperties.className !== className) {
                        cellProperties.className = className;
                    }
                }
            }
        }), _class_private_field_set(this, _onModifyCopyableRange, (ranges)=>{
            // Ranges shouldn't be modified when `copyPasteEnabled` option is set to `true` (by default).
            if (this.getSetting('copyPasteEnabled')) {
                return ranges;
            }
            const newRanges = [];
            const pushRange = (startRow, endRow, startCol, endCol)=>{
                newRanges.push({
                    startRow,
                    endRow,
                    startCol,
                    endCol
                });
            };
            arrayEach(ranges, (rangeItem)=>{
                const range = rangeItem;
                let isHidden = true;
                let rangeStart = 0;
                rangeEach(range.startCol, range.endCol, (visualColumn)=>{
                    if (this.isHidden(visualColumn)) {
                        if (!isHidden) {
                            pushRange(range.startRow, range.endRow, rangeStart, visualColumn - 1);
                        }
                        isHidden = true;
                    } else {
                        if (isHidden) {
                            rangeStart = visualColumn;
                        }
                        if (visualColumn === range.endCol) {
                            pushRange(range.startRow, range.endRow, rangeStart, visualColumn);
                        }
                        isHidden = false;
                    }
                });
            });
            return newRanges;
        }), _class_private_field_set(this, _onAfterGetColHeader, (column, TH)=>{
            if (!this.getSetting('indicators') || column < 0 || this.hot.view.isColumnHeaderCorner(TH)) {
                // The indicator setting can be toggled off, or this can be the corner header - either way,
                // any caret left over from a previous render must be cleared here, since we return early.
                _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_START_SLOT_CLASS, null);
                _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_END_SLOT_CLASS, null);
                return;
            }
            const classList = [];
            if (column >= 1 && this.isHidden(column - 1)) {
                classList.push('afterHiddenColumn');
            }
            if (column < this.hot.countCols() - 1 && this.isHidden(column + 1)) {
                classList.push('beforeHiddenColumn');
            }
            addClass(TH, classList);
            // The carets are children of the `th` itself, not of its `.relative` wrapper, because the `th`
            // is the box the old `::before`/`::after` positioned against. `.relative` is only as tall as
            // its own content: on a `columnHeaderHeight` taller than one line a caret anchored to it sat
            // above the header's centre. The `th` is `position: relative` (`_base.scss`) and `syncIcon()`
            // appends after `.relative`, so `appendColHeader()`'s `TH.firstChild` check keeps passing.
            //
            // NestedHeaders strips `beforeHiddenColumn` / `afterHiddenColumn` again from every header
            // level that does not reach the cells (`nestedHeaders.ts`, `reachesCells`): the indicator
            // belongs only on the header closest to the cells. That worked by itself while the caret was
            // a pseudo-element gated on those classes. The caret is a real element now, so the
            // strip alone would leave an orphaned `<i>` on the upper level, rendered at the base 16px icon
            // size. Gate creation on the same "reaches the cells" test - the classes keep their old
            // behavior, only the element is withheld where NestedHeaders would discard its marker anyway.
            // Without NestedHeaders nothing strips the classes, so every header row keeps its caret, as in
            // 18.1 - a multi-row header built through `afterGetColumnHeaderRenderers` included.
            const reachesCells = !this.hot.getPlugin('nestedHeaders')?.enabled || isBottomMostColumnHeader(TH);
            _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_START_SLOT_CLASS, reachesCells && classList.includes('afterHiddenColumn') ? 'caretHiddenRight' : null);
            _class_private_field_get(this, _syncIcon).call(this, this.hot, TH, HIDDEN_INDICATOR_END_SLOT_CLASS, reachesCells && classList.includes('beforeHiddenColumn') ? 'caretHiddenLeft' : null);
        });
    }
}
function showColumns(columns) {
    const currentHideConfig = this.getHiddenColumns();
    const isValidConfig = this.isValidConfig(columns);
    let destinationHideConfig = currentHideConfig;
    const hidingMapValues = _class_private_field_get(this, _hiddenColumnsMap).getValues().slice();
    const isAnyColumnShowed = columns.length > 0;
    if (isValidConfig && isAnyColumnShowed) {
        const physicalColumns = columns.map((visualColumn)=>this.hot.toPhysicalColumn(visualColumn));
        // Preparing new values for hiding map.
        arrayEach(physicalColumns, (physicalColumn)=>{
            hidingMapValues[physicalColumn] = false;
        });
        // Preparing new hiding config.
        destinationHideConfig = arrayReduce(hidingMapValues, (hiddenIndexes, isHidden, physicalIndex)=>{
            if (isHidden) {
                hiddenIndexes.push(this.hot.toVisualColumn(physicalIndex));
            }
            return hiddenIndexes;
        }, []);
    }
    const continueHiding = this.hot.runHooks('beforeUnhideColumns', currentHideConfig, destinationHideConfig, isValidConfig && isAnyColumnShowed);
    if (continueHiding === false) {
        return;
    }
    if (isValidConfig && isAnyColumnShowed) {
        _class_private_field_get(this, _hiddenColumnsMap).setValues(hidingMapValues);
    }
    this.hot.runHooks('afterUnhideColumns', currentHideConfig, destinationHideConfig, isValidConfig && isAnyColumnShowed, isValidConfig && destinationHideConfig.length < currentHideConfig.length);
}
function hideColumns(columns) {
    const currentHideConfig = this.getHiddenColumns();
    const isConfigValid = this.isValidConfig(columns);
    let destinationHideConfig = currentHideConfig;
    if (isConfigValid) {
        destinationHideConfig = Array.from(new Set(currentHideConfig.concat(columns)));
    }
    const continueHiding = this.hot.runHooks('beforeHideColumns', currentHideConfig, destinationHideConfig, isConfigValid);
    if (continueHiding === false) {
        return;
    }
    if (isConfigValid) {
        this.hot.batchExecution(()=>{
            arrayEach(columns, (visualColumn)=>{
                _class_private_field_get(this, _hiddenColumnsMap).setValueAtIndex(this.hot.toPhysicalColumn(visualColumn), true);
            });
        }, true);
    }
    this.hot.runHooks('afterHideColumns', currentHideConfig, destinationHideConfig, isConfigValid, isConfigValid && destinationHideConfig.length > currentHideConfig.length);
}
function onMapInit() {
    const columns = this.getSetting('columns');
    if (Array.isArray(columns)) {
        this.hideColumns(columns);
    }
}
