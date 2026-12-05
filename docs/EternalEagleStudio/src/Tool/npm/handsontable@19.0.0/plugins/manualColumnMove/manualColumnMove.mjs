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
import { arrayReduce } from '../../helpers/array.mjs';
import { addClass, removeClass, offset, outerWidth } from '../../helpers/dom/element.mjs';
import { hasPointerTraveled, isImmediatePropagationStopped, offsetRelativeTo } from '../../helpers/dom/event.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import { clampFixedColumnsEnd } from '../../3rdparty/walkontable/src/settings/fixedColumnsEnd.mjs';
import BacklightUI from './ui/backlight.mjs';
import GuidelineUI from './ui/guideline.mjs';
import { LICENSE } from './feature.generated.mjs';
Hooks.getSingleton().register('beforeColumnMove');
Hooks.getSingleton().register('afterColumnMove');
export const PLUGIN_KEY = 'manualColumnMove';
export const PLUGIN_PRIORITY = 120;
const CSS_PLUGIN = 'ht__manualColumnMove';
const CSS_SHOW_UI = 'show-ui';
const CSS_ON_MOVING = 'on-moving--columns';
const CSS_AFTER_SELECTION = 'after-selection--columns';
var _backlight = /*#__PURE__*/ new WeakMap(), _guideline = /*#__PURE__*/ new WeakMap(), /**
   * @type {number[]}
   */ _columnsToMove = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _countCols = /*#__PURE__*/ new WeakMap(), /**
   * @type {boolean}
   */ _pressed = /*#__PURE__*/ new WeakMap(), /**
   * Whether `updatePlugin()` is restarting the plugin. A restart keeps a held drag: the framework wrappers
   * send the settings again on every render.
   */ _restarting = /*#__PURE__*/ new WeakMap(), /**
   * Whether the pointer traveled far enough since the header was pressed to count as a drag. A
   * press that stayed put is a click to sort, so no columns move and the move hooks stay quiet.
   */ _dragged = /*#__PURE__*/ new WeakMap(), /**
   * Pointer client coordinates captured on press, for measuring that travel.
   */ _pressOrigin = /*#__PURE__*/ new WeakMap(), /**
   * @type {object}
   */ _target = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _cachedDropIndex = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _hoveredColumn = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _rootElementOffset = /*#__PURE__*/ new WeakMap(), /**
   * @type {boolean}
   */ _hasRowHeaders = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _fixedColumnsStart = /*#__PURE__*/ new WeakMap(), /**
   * The combined height of the column header levels above the grabbed header cell, captured when a
   * drag starts. The backlight starts at the top of the grabbed cell (so grabbing a top group covers
   * the full header height, while grabbing a leaf header covers only its own row downward). Reused
   * when the table is scrolled mid-drag.
   *
   * @type {number}
   */ _grabbedHeaderOffsetTop = /*#__PURE__*/ new WeakMap(), /**
   * The frozen end columns are a band of their own: a move may not change which columns the band holds. A column
   * cannot leave it, a scrolling column cannot land in it, and a selection that holds both is allowed only when
   * the result puts the same columns back in the band (for example a full saved column order that keeps the
   * end columns last). Without `fixedColumnsEnd` nothing is restricted.
   *
   * @param {Array} movedColumns Array of visual column indexes to be moved.
   * @param {number} finalIndex Visual column index, being a start index for the moved columns.
   * @returns {boolean}
   */ _keepsEndBandIntact = /*#__PURE__*/ new WeakSet(), /**
   * Gets how far (a negative number) the frozen end columns sit from their place in the scrolled content. The
   * end overlay is pinned to the inline-end edge of the viewport, while the backlight and the guideline are
   * positioned in the content that scrolls under it. Zero when the grid is scrolled to its inline end.
   *
   * The distance is read from the rendered boxes, so it holds for a grid the element scrolls and for a grid the
   * window scrolls alike: the viewport width of the window includes the scrollbar and ignores the offset of the
   * grid's root in the page, the boxes do not.
   *
   * @returns {number}
   */ _getEndBandShift = /*#__PURE__*/ new WeakSet(), /**
   * Places the guideline. Over a frozen start column it goes into the frozen overlay and not into the master
   * table: the overlay paints over the master as a whole (the master is a stacking context), so a guideline
   * living in the master is covered there however high its `z-index` is. The line stays in the master
   * everywhere else, where it scrolls with the columns.
   *
   * @param {number} masterStart The guideline start offset in the master table's coordinates.
   * @param {number} overlayStart The same position in the frozen overlay's coordinates: the target column's
   * offset without the scroll that the master coordinates add for a frozen column, and without the clamps
   * `masterStart` goes through. Taken before them on purpose, so a window-scrolled grid is not shifted twice.
   */ _placeGuideline = /*#__PURE__*/ new WeakSet(), /**
   * Moves the guideline into the given hider, unless it is already there. A guideline that was never appended is
   * left alone: `onMouseDown` appends it together with the backlight, and appending it here first would make that
   * check skip the backlight.
   *
   * @param {HTMLElement} hider The hider of the table to draw the guideline in.
   */ _attachGuideline = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the mouse offset from the start of the grid, accounting for RTL direction.
   *
   * @param {Window | HTMLElement} scrollableElement The scrollable container element.
   * @param {number} scrollStart The current scroll position.
   * @param {number} rootElementOffset The offset of the root element.
   * @returns {number}
   */ _calculateMouseOffsetStart = /*#__PURE__*/ new WeakSet(), /**
   * Calculates the target column based on hover position and updates `#target.col`.
   * Returns the updated tdOffsetStart value.
   *
   * @param {number} hoveredColumn The currently hovered column index.
   * @param {number} tdOffsetStart The current TD offset from the start.
   * @param {number} mouseOffsetStart The current mouse offset from the start.
   * @param {number} firstVisible The first fully visible column index.
   * @param {number} fixedColumnsStart The number of fixed columns at the start.
   * @returns {number}
   */ _calculateTargetCol = /*#__PURE__*/ new WeakSet(), /**
   * Resolves the drop target when hovering a header cell, snapping to a child-column boundary even
   * when the hovered header spans several columns (a nested group header). Walks the visible leaf
   * columns the header covers to find the one under the cursor, then picks the nearer edge - so the
   * guideline jumps per child column, and the column drops inside the group when released between two
   * children and aside when released at the group's left or right edge. Updates `#target.col` and
   * returns the guideline start offset (a real column boundary).
   *
   * @param {number} hoveredColumn The hovered header's leftmost (anchor) column index.
   * @param {number} tdOffsetStart The start offset of the hovered header's left edge.
   * @param {number} mouseOffsetStart The cursor offset from the start.
   * @returns {number}
   */ _resolveTargetWithinHeader = /*#__PURE__*/ new WeakSet(), /**
   * Change the behavior of selection / dragging.
   *
   * @param {MouseEvent} event `mousedown` event properties.
   * @param {CellCoords} coords Visual cell coordinates where was fired event.
   * @param {HTMLElement} TD Cell represented as HTMLElement.
   * @param {object} controller An object with properties `row`, `column` and `cell`. Each property contains
   *                            a boolean value that allows or disallows changing the selection for that particular area.
   */ _onBeforeOnCellMouseDown = /*#__PURE__*/ new WeakMap(), /**
   * 'mouseMove' event callback. Fired when pointer move on document.documentElement.
   *
   * @param {MouseEvent} event `mousemove` event properties.
   */ _onMouseMove = /*#__PURE__*/ new WeakSet(), /**
   * 'beforeOnCellMouseOver' hook callback. Fired when pointer was over cell.
   *
   * @param {MouseEvent} event `mouseover` event properties.
   * @param {CellCoords} coords Visual cell coordinates where was fired event.
   * @param {HTMLElement} TD Cell represented as HTMLElement.
   * @param {object} controller An object with properties `row`, `column` and `cell`. Each property contains
   *                            a boolean value that allows or disallows changing the selection for that particular area.
   */ _onBeforeOnCellMouseOver = /*#__PURE__*/ new WeakMap(), /**
   * Suppresses selection changes during a column move drag when the mouse
   * is outside the data viewport (e.g. over column headers during scroll).
   *
   * @param {object} controller The controller object.
   */ _onBeforeOnCellMouseOverOutside = /*#__PURE__*/ new WeakSet(), /**
   * `onMouseUp` hook callback.
   */ _onMouseUp = /*#__PURE__*/ new WeakSet(), /**
   * Ends the drag state shared by a release and a cancel. The next drag starts with the guideline in
   * the master table, where `onMouseDown` expects it.
   */ _endDrag = /*#__PURE__*/ new WeakSet(), /**
   * Ends the drag state and forgets the columns it holds, so no release can move them.
   */ _cancelDrag = /*#__PURE__*/ new WeakSet(), /**
   * Cancels a column drag held while the column order starts over (`loadData()`, `updateSettings()` with
   * `columns`, or new data with another column layout). The columns it holds are indexes of the order it
   * started on, and the release would move other columns. A same-shape `updateData()` keeps the order and
   * the drag.
   *
   * @param {string} source The source of the sequence change.
   */ _onAfterColumnSequenceChange = /*#__PURE__*/ new WeakMap(), /**
   * `afterScrollHorizontally` hook callback. Fired the table was scrolled horizontally.
   */ _onAfterScrollVertically = /*#__PURE__*/ new WeakMap(), /**
   * Sums the heights of the column header levels above the given level - the vertical offset from the
   * top of the column headers down to the top of a cell at that level. Used to anchor the drag
   * backlight at the top of the grabbed header cell.
   *
   * @param {number} level The grabbed header level (0 = topmost header row).
   * @returns {number}
   */ _columnHeadersHeightAbove = /*#__PURE__*/ new WeakSet(), /**
   * Callback for the `afterLoadData` hook.
   *
   * @private
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap();
/**
 * @plugin ManualColumnMove
 * @class ManualColumnMove
 *
 * @description
 * This plugin allows to change columns order.
 *
 * API:
 * - `moveColumn` - move single column to the new position.
 * - `moveColumns` - move many columns (as an array of indexes) to the new position.
 * - `dragColumn` - drag single column to the new position.
 * - `dragColumns` - drag many columns (as an array of indexes) to the new position.
 *
 * [Documentation](@/guides/columns/column-moving/column-moving.md) explain differences between drag and move actions.
 * Please keep in mind that if you want apply visual changes,
 * you have to call manually the `render` method on the instance of Handsontable.
 *
 * The plugin creates additional components to make moving possibly using user interface:
 * - backlight - highlight of selected columns.
 * - guideline - line which shows where columns has been moved.
 *
 * @class ManualColumnMove
 * @plugin ManualColumnMove
 */ export class ManualColumnMove extends BasePlugin {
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
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link ManualColumnMove#enablePlugin} method is called.
   * When {@link Options#dataProvider} is a complete server-backed configuration, the DataProvider plugin blocks this plugin from enabling.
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
        this.addHook('beforeOnCellMouseDown', _class_private_field_get(this, _onBeforeOnCellMouseDown));
        this.addHook('beforeOnCellMouseOver', _class_private_field_get(this, _onBeforeOnCellMouseOver));
        this.addHook('beforeOnCellMouseOverOutside', (event, coords, TD, controller)=>_class_private_method_get(this, _onBeforeOnCellMouseOverOutside, onBeforeOnCellMouseOverOutside).call(this, controller));
        this.addHook('afterScrollVertically', _class_private_field_get(this, _onAfterScrollVertically));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('afterColumnSequenceChange', _class_private_field_get(this, _onAfterColumnSequenceChange));
        this.buildPluginUI();
        this.registerEvents();
        // TODO: move adding plugin classname to BasePlugin.
        addClass(this.hot.rootElement, CSS_PLUGIN);
        super.enablePlugin();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the following configuration options:
   *  - [`manualColumnMove`](@/api/options.md#manualcolumnmove)
   */ updatePlugin() {
        _class_private_field_set(this, _restarting, true);
        this.disablePlugin();
        _class_private_field_set(this, _restarting, false);
        this.enablePlugin();
        this.moveBySettingsOrLoad();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        if (!_class_private_field_get(this, _restarting) && _class_private_field_get(this, _pressed)) {
            _class_private_method_get(this, _cancelDrag, cancelDrag).call(this);
        }
        removeClass(this.hot.rootElement, CSS_PLUGIN);
        this.unregisterEvents();
        _class_private_field_get(this, _backlight).destroy();
        _class_private_field_get(this, _guideline).destroy();
        super.disablePlugin();
    }
    /**
   * Moves a single column.
   *
   * @param {number} column Visual column index to be moved.
   * @param {number} finalIndex Visual column index, being a start index for the moved columns. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @fires Hooks#beforeColumnMove
   * @fires Hooks#afterColumnMove
   * @returns {boolean}
   */ moveColumn(column, finalIndex) {
        return this.moveColumns([
            column
        ], finalIndex);
    }
    /**
   * Moves a multiple columns.
   *
   * @param {Array} columns Array of visual column indexes to be moved.
   * @param {number} finalIndex Visual column index, being a start index for the moved columns. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @fires Hooks#beforeColumnMove
   * @fires Hooks#afterColumnMove
   * @returns {boolean}
   */ moveColumns(columns, finalIndex) {
        return this.runOperation('col_move', ()=>{
            const dropIndex = _class_private_field_get(this, _cachedDropIndex);
            const movePossible = this.isMovePossible(columns, finalIndex);
            const beforeMoveHook = this.hot.runHooks('beforeColumnMove', columns, finalIndex, dropIndex, movePossible);
            _class_private_field_set(this, _cachedDropIndex, undefined);
            if (beforeMoveHook === false) {
                return false;
            }
            const movePerformed = movePossible && this.isColumnOrderChanged(columns, finalIndex);
            // A move that leaves the order as it is must not reach the mapper: `moveIndexes()` ignores
            // trimmed indexes, so it would put the columns on the far side of any trimmed one next to them.
            if (movePerformed) {
                this.hot.columnIndexMapper.moveIndexes(columns, finalIndex);
            }
            this.hot.runHooks('afterColumnMove', columns, finalIndex, dropIndex, movePossible, movePerformed);
            return movePerformed;
        }, {
            columns: Array.isArray(columns) ? columns.slice() : columns,
            finalColumnIndex: finalIndex
        });
    }
    /**
   * Drag a single column to drop index position.
   *
   * @param {number} column Visual column index to be dragged.
   * @param {number} dropIndex Visual column index, being a drop index for the moved columns. Points to where we are going to drop the moved elements.
   * To check visualization of drop index please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @fires Hooks#beforeColumnMove
   * @fires Hooks#afterColumnMove
   * @returns {boolean}
   */ dragColumn(column, dropIndex) {
        return this.dragColumns([
            column
        ], dropIndex);
    }
    /**
   * Drag multiple columns to drop index position.
   *
   * @param {Array} columns Array of visual column indexes to be dragged.
   * @param {number} dropIndex Visual column index, being a drop index for the moved columns. Points to where we are going to drop the moved elements.
   * To check visualization of drop index please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @fires Hooks#beforeColumnMove
   * @fires Hooks#afterColumnMove
   * @returns {boolean}
   */ dragColumns(columns, dropIndex) {
        const finalIndex = this.countFinalIndex(columns, dropIndex);
        _class_private_field_set(this, _cachedDropIndex, dropIndex);
        return this.moveColumns(columns, finalIndex);
    }
    /**
   * Checks whether a column drag is in progress - the header is held down and the pointer has
   * traveled far enough to count as a drag rather than a click.
   *
   * `ColumnSorting` asks this on release to tell a click apart from a drag, so the two plugins
   * cannot disagree about where that line is.
   *
   * @returns {boolean}
   */ isDragging() {
        return this.enabled && _class_private_field_get(this, _pressed) && _class_private_field_get(this, _dragged);
    }
    /**
   * Indicates if it's possible to move columns to the desired position. Some of the actions aren't
   * possible, i.e. You can’t move more than one element to the last position.
   *
   * @param {Array} movedColumns Array of visual column indexes to be moved.
   * @param {number} finalIndex Visual column index, being a start index for the moved columns. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @returns {boolean}
   */ isMovePossible(movedColumns, finalIndex) {
        const length = this.hot.columnIndexMapper.getNotTrimmedIndexesLength();
        // An attempt to transfer more columns to start destination than is possible (only when moving from the top to the bottom).
        const tooHighDestinationIndex = movedColumns.length + finalIndex > length;
        const tooLowDestinationIndex = finalIndex < 0;
        const tooLowMovedColumnIndex = movedColumns.some((movedColumn)=>movedColumn < 0);
        const tooHighMovedColumnIndex = movedColumns.some((movedColumn)=>movedColumn >= length);
        if (tooHighDestinationIndex || tooLowDestinationIndex || tooLowMovedColumnIndex || tooHighMovedColumnIndex) {
            return false;
        }
        return _class_private_method_get(this, _keepsEndBandIntact, keepsEndBandIntact).call(this, movedColumns, finalIndex);
    }
    /**
   * Indicates if order of columns was changed.
   *
   * @private
   * @param {Array} movedColumns Array of visual column indexes to be moved.
   * @param {number} finalIndex Visual column index, being a start index for the moved columns. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/columns/column-moving/column-moving.md#drag-and-move-actions-of-manualcolumnmove-plugin).
   * @returns {boolean}
   */ isColumnOrderChanged(movedColumns, finalIndex) {
        return movedColumns.some((column, nrOfMovedElement)=>column - nrOfMovedElement !== finalIndex);
    }
    /**
   * Count the final column index from the drop index.
   *
   * @private
   * @param {Array} movedColumns Array of visual column indexes to be moved.
   * @param {number} dropIndex Visual column index, being a drop index for the moved columns.
   * @returns {number} Visual column index, being a start index for the moved columns.
   */ countFinalIndex(movedColumns, dropIndex) {
        const numberOfColumnsLowerThanDropIndex = arrayReduce(movedColumns, (numberOfColumns, currentColumnIndex)=>{
            if (currentColumnIndex < dropIndex) {
                return numberOfColumns + 1;
            }
            return numberOfColumns;
        }, 0);
        return dropIndex - numberOfColumnsLowerThanDropIndex;
    }
    /**
   * Gets the sum of the widths of columns in the provided range.
   *
   * @private
   * @param {number} fromColumn Visual column index.
   * @param {number} toColumn Visual column index.
   * @returns {number}
   */ getColumnsWidth(fromColumn, toColumn) {
        const columnMapper = this.hot.columnIndexMapper;
        let columnsWidth = 0;
        for(let visualColumnIndex = fromColumn; visualColumnIndex <= toColumn; visualColumnIndex += 1){
            const renderableIndex = columnMapper.getRenderableFromVisualIndex(visualColumnIndex);
            if (visualColumnIndex < 0) {
                columnsWidth += this.hot.view._wt.wtViewport.getRowHeaderWidth() || 0;
            } else if (renderableIndex !== null) {
                columnsWidth += this.hot.view._wt.wtTable.getColumnWidth(renderableIndex) || 0;
            }
        }
        return columnsWidth;
    }
    /**
   * Loads initial settings when state was saved (e.g. via hooks) or when plugin was initialized as an array.
   *
   * @private
   */ moveBySettingsOrLoad() {
        const pluginSettings = this.hot.getSettings()[PLUGIN_KEY];
        if (Array.isArray(pluginSettings)) {
            this.moveColumns(pluginSettings, 0);
        }
    }
    /**
   * Checks if the provided column is in the fixedColumnsTop section.
   *
   * @private
   * @param {number} column Visual column index to check.
   * @returns {boolean}
   */ isFixedColumnsStart(column) {
        return column < (this.hot.view?.countFixedColumnsStart() ?? this.hot.getSettings().fixedColumnsStart ?? 0);
    }
    /**
   * Gets the number of columns the configured `fixedColumnsEnd` holds, after the `fixedColumnsStart` priority
   * clamp. The columns are the last ones in the visual order.
   *
   * It is the CONFIGURED band, not the one `limitFixedToViewport` draws: a move that crosses the configured line
   * would shift the columns in between into the band, and a different set of columns would be frozen at the end
   * when the grid grows. The start side reads the drawn band, because the start band is positional and a move
   * across its line changes no count. Counted over the same total the view uses (`countCols()`, capped by `maxCols`),
   * which is also all the plugin has before the table view exists.
   *
   * @private
   * @returns {number}
   */ getFixedColumnsEndCount() {
        const { fixedColumnsEnd, fixedColumnsStart } = this.hot.getSettings();
        // A grid with no end columns has nothing to count, so answer without reading the column count.
        if (!fixedColumnsEnd) {
            return 0;
        }
        return clampFixedColumnsEnd(fixedColumnsEnd, fixedColumnsStart, this.hot.countCols());
    }
    /**
   * Checks if the provided column is in the fixedColumnsEnd section the grid DRAWS. It positions the guideline and the
   * backlight, which follow the end clone, so it reads the drawn count (`limitFixedToViewport` can draw fewer end
   * columns than are configured, and the rest scroll). The move guard reads the configured band instead
   * (`getFixedColumnsEndCount()`).
   *
   * @private
   * @param {number} column Visual column index to check.
   * @returns {boolean}
   */ isFixedColumnsEnd(column) {
        const endCount = this.hot.view ? this.hot.view.countFixedColumnsEnd() : this.getFixedColumnsEndCount();
        const totalColumns = this.hot.countCols();
        return endCount > 0 && column >= totalColumns - endCount && column < totalColumns;
    }
    /**
   * Prepares an array of indexes based on actual selection.
   *
   * @private
   * @param {number} start The start index.
   * @param {number} end The end index.
   * @returns {Array}
   */ prepareColumnsToMoving(start, end) {
        const selectedColumns = [];
        rangeEach(start, end, (i)=>{
            selectedColumns.push(i);
        });
        return selectedColumns;
    }
    /**
   * Update the UI visual position.
   *
   * @private
   */ refreshPositions() {
        const firstVisible = this.hot.view.getFirstFullyVisibleColumn() ?? 0;
        const hoveredColumn = _class_private_field_get(this, _hoveredColumn) ?? 0;
        const fixedColumnsStart = _class_private_field_get(this, _fixedColumnsStart) ?? 0;
        const rootElementOffset = _class_private_field_get(this, _rootElementOffset) ?? 0;
        if (this.isFixedColumnsStart(hoveredColumn) && firstVisible > 0) {
            this.hot.scrollViewportTo({
                col: this.hot.columnIndexMapper.getNearestNotHiddenIndex(firstVisible - 1, -1) ?? undefined
            });
        }
        const wtTable = this.hot.view._wt.wtTable;
        const scrollableElement = this.hot.view._wt.wtOverlays.scrollableElement;
        const scrollStart = scrollableElement instanceof Window ? scrollableElement.scrollX : scrollableElement.scrollLeft;
        let tdOffsetStart = this.hot.view.THEAD.offsetLeft + this.getColumnsWidth(0, hoveredColumn - 1);
        const hiderWidth = wtTable.hider.offsetWidth;
        const tbodyOffsetLeft = wtTable.TBODY?.offsetLeft ?? 0;
        const backlightElemMarginStart = _class_private_field_get(this, _backlight).getOffset().start;
        const backlightElemWidth = _class_private_field_get(this, _backlight).getSize().width;
        let rowHeaderWidth = 0;
        const mouseOffsetStart = _class_private_method_get(this, _calculateMouseOffsetStart, calculateMouseOffsetStart).call(this, scrollableElement, scrollStart, rootElementOffset);
        if (_class_private_field_get(this, _hasRowHeaders)) {
            const inlineClone = this.hot.view._wt.wtOverlays.inlineStartOverlay.clone;
            rowHeaderWidth = inlineClone?.wtTable.getColumnHeader(-1)?.offsetWidth ?? 0;
        }
        if (this.isFixedColumnsStart(hoveredColumn)) {
            tdOffsetStart += scrollStart;
        } else if (this.isFixedColumnsEnd(hoveredColumn)) {
            tdOffsetStart += _class_private_method_get(this, _getEndBandShift, getEndBandShift).call(this);
        }
        tdOffsetStart += rowHeaderWidth;
        tdOffsetStart = _class_private_method_get(this, _calculateTargetCol, calculateTargetCol).call(this, hoveredColumn, tdOffsetStart, mouseOffsetStart, firstVisible, fixedColumnsStart);
        let backlightStart = mouseOffsetStart;
        let guidelineStart = tdOffsetStart;
        if (mouseOffsetStart + backlightElemWidth + backlightElemMarginStart >= hiderWidth) {
            // prevent display backlight on the right side of the table
            backlightStart = hiderWidth - backlightElemWidth - backlightElemMarginStart;
        } else if (mouseOffsetStart + backlightElemMarginStart < tbodyOffsetLeft + rowHeaderWidth) {
            // prevent display backlight on the left side of the table
            backlightStart = tbodyOffsetLeft + rowHeaderWidth + Math.abs(backlightElemMarginStart);
        }
        if (tdOffsetStart >= hiderWidth - 1) {
            // prevent display guideline outside the table
            guidelineStart = hiderWidth - 1;
        } else if (guidelineStart === 0) {
            // guideline has got `margin-left: -1px` as default
            guidelineStart = 1;
        } else if (scrollableElement instanceof Window && hoveredColumn < fixedColumnsStart) {
            guidelineStart -= rootElementOffset <= scrollableElement.scrollX ? rootElementOffset : 0;
        }
        _class_private_field_get(this, _backlight).setPosition(undefined, backlightStart);
        _class_private_method_get(this, _placeGuideline, placeGuideline).call(this, guidelineStart, tdOffsetStart - (this.isFixedColumnsStart(hoveredColumn) ? scrollStart : 0));
    }
    /**
   * Binds the events used by the plugin.
   *
   * @private
   */ registerEvents() {
        const { documentElement } = this.hot.rootDocument;
        this.eventManager.addEventListener(documentElement, 'mousemove', (event)=>_class_private_method_get(this, _onMouseMove, onMouseMove).call(this, event));
        this.eventManager.addEventListener(documentElement, 'mouseup', ()=>_class_private_method_get(this, _onMouseUp, onMouseUp).call(this));
    }
    /**
   * Unbinds the events used by the plugin.
   *
   * @private
   */ unregisterEvents() {
        this.eventManager.clear();
    }
    /**
   * Builds the plugin's UI.
   *
   * @private
   */ buildPluginUI() {
        _class_private_field_get(this, _backlight).build();
        _class_private_field_get(this, _guideline).build();
    }
    /**
   * Destroys the plugin instance.
   */ destroy() {
        _class_private_field_get(this, _backlight).destroy();
        _class_private_field_get(this, _guideline).destroy();
        super.destroy();
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _keepsEndBandIntact), _class_private_method_init(this, _getEndBandShift), _class_private_method_init(this, _placeGuideline), _class_private_method_init(this, _attachGuideline), _class_private_method_init(this, _calculateMouseOffsetStart), _class_private_method_init(this, _calculateTargetCol), _class_private_method_init(this, _resolveTargetWithinHeader), _class_private_method_init(this, _onMouseMove), _class_private_method_init(this, _onBeforeOnCellMouseOverOutside), _class_private_method_init(this, _onMouseUp), _class_private_method_init(this, _endDrag), _class_private_method_init(this, _cancelDrag), _class_private_method_init(this, _columnHeadersHeightAbove), /**
   * Backlight UI object.
   *
   * @type {object}
   */ _class_private_field_init(this, _backlight, {
            writable: true,
            value: void 0
        }), /**
   * Guideline UI object.
   *
   * @type {object}
   */ _class_private_field_init(this, _guideline, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnsToMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _countCols, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pressed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _restarting, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dragged, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pressOrigin, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _target, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cachedDropIndex, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hoveredColumn, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rootElementOffset, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _hasRowHeaders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _fixedColumnsStart, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _grabbedHeaderOffsetTop, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseOver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterColumnSequenceChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterScrollVertically, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _backlight, new BacklightUI(this.hot)), _class_private_field_set(this, _guideline, new GuidelineUI(this.hot)), _class_private_field_set(this, _columnsToMove, []), _class_private_field_set(this, _countCols, 0), _class_private_field_set(this, _pressed, false), _class_private_field_set(this, _restarting, false), _class_private_field_set(this, _dragged, false), _class_private_field_set(this, _pressOrigin, {
            x: 0,
            y: 0
        }), _class_private_field_set(this, _target, {}), _class_private_field_set(this, _grabbedHeaderOffsetTop, 0), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords, TD, controller)=>{
            const wtTable = this.hot.view._wt.wtTable;
            const isHeaderSelection = this.hot.selection.isSelectedByColumnHeader();
            const selection = this.hot.getSelectedRangeActive();
            // A press an earlier listener claimed (the FormulaBuilder reference pick, which runs first with
            // order index `-1`) owns the gesture, so it arms no move.
            if (!selection || !isHeaderSelection || _class_private_field_get(this, _pressed) || event.button !== 0 || isImmediatePropagationStopped(event)) {
                _class_private_method_get(this, _cancelDrag, cancelDrag).call(this);
                return;
            }
            const guidelineIsNotReady = _class_private_field_get(this, _guideline).isBuilt() && !_class_private_field_get(this, _guideline).isAppended();
            const backlightIsNotReady = _class_private_field_get(this, _backlight).isBuilt() && !_class_private_field_get(this, _backlight).isAppended();
            if (guidelineIsNotReady && backlightIsNotReady) {
                _class_private_field_get(this, _guideline).appendTo(wtTable.hider);
                _class_private_field_get(this, _backlight).appendTo(wtTable.hider);
            }
            const { from, to } = selection;
            const start = Math.min(from.col ?? 0, to.col ?? 0);
            const end = Math.max(from.col ?? 0, to.col ?? 0);
            if (coords.row < 0 && coords.col >= start && coords.col <= end) {
                controller.column = true;
                _class_private_field_set(this, _pressed, true);
                _class_private_field_set(this, _pressOrigin, {
                    x: event.clientX,
                    y: event.clientY
                });
                const eventOffsetX = TD.firstChild ? offsetRelativeTo(event, TD.firstChild).x : event.offsetX;
                _class_private_field_get(this, _target).eventPageX = event.pageX;
                _class_private_field_set(this, _hoveredColumn, coords.col);
                _class_private_field_get(this, _target).TD = TD;
                _class_private_field_get(this, _target).col = coords.col;
                _class_private_field_set(this, _columnsToMove, this.prepareColumnsToMoving(start, end));
                _class_private_field_set(this, _hasRowHeaders, !!this.hot.getSettings().rowHeaders);
                _class_private_field_set(this, _countCols, this.hot.countCols());
                _class_private_field_set(this, _fixedColumnsStart, this.hot.view.countFixedColumnsStart());
                _class_private_field_set(this, _rootElementOffset, offset(this.hot.rootElement).left);
                const countColumnsFrom = _class_private_field_get(this, _hasRowHeaders) ? -1 : 0;
                // Start the backlight at the top of the grabbed header cell: the grabbed level is the row's
                // distance from the topmost header, and the offset is the height of every level above it.
                _class_private_field_set(this, _grabbedHeaderOffsetTop, _class_private_method_get(this, _columnHeadersHeightAbove, columnHeadersHeightAbove).call(this, coords.row + wtTable.getColumnHeadersCount()));
                const topPos = wtTable.holder.scrollTop + _class_private_field_get(this, _grabbedHeaderOffsetTop) + 1;
                const fixedColumnsStart = coords.col < (_class_private_field_get(this, _fixedColumnsStart) ?? 0);
                const horizontalScrollPosition = this.hot.view._wt.wtOverlays.inlineStartOverlay.getOverlayOffset();
                const endBandShift = this.isFixedColumnsEnd(coords.col) ? _class_private_method_get(this, _getEndBandShift, getEndBandShift).call(this) : 0;
                const offsetX = Math.abs(eventOffsetX - (this.hot.isRtl() ? TD.offsetWidth : 0));
                const inlineOffset = this.getColumnsWidth(start, coords.col - 1) + offsetX;
                const inlinePos = this.getColumnsWidth(countColumnsFrom, start - 1) + (fixedColumnsStart ? horizontalScrollPosition : 0) + endBandShift + inlineOffset;
                _class_private_field_get(this, _backlight).setPosition(topPos, inlinePos);
                _class_private_field_get(this, _backlight).setSize(this.getColumnsWidth(start, end), wtTable.hider.offsetHeight - topPos);
                _class_private_field_get(this, _backlight).setOffset(0, -inlineOffset);
                _class_private_field_set(this, _dragged, false);
                addClass(this.hot.rootElement, CSS_ON_MOVING);
            } else {
                removeClass(this.hot.rootElement, CSS_AFTER_SELECTION);
                _class_private_method_get(this, _cancelDrag, cancelDrag).call(this);
            }
        }), _class_private_field_set(this, _onBeforeOnCellMouseOver, (event, coords, TD, controller)=>{
            const selectedRange = this.hot.getSelectedRangeActive();
            if (!selectedRange || !_class_private_field_get(this, _pressed)) {
                return;
            }
            if (_class_private_field_get(this, _columnsToMove).indexOf(coords.col) > -1) {
                removeClass(this.hot.rootElement, CSS_SHOW_UI);
            } else {
                addClass(this.hot.rootElement, CSS_SHOW_UI);
            }
            controller.row = true;
            controller.column = true;
            controller.cell = true;
            _class_private_field_set(this, _hoveredColumn, coords.col);
            _class_private_field_get(this, _target).TD = TD;
        }), _class_private_field_set(this, _onAfterColumnSequenceChange, (source)=>{
            if (source === 'init' && _class_private_field_get(this, _pressed)) {
                _class_private_method_get(this, _cancelDrag, cancelDrag).call(this);
            }
        }), _class_private_field_set(this, _onAfterScrollVertically, ()=>{
            const wtTable = this.hot.view._wt.wtTable;
            const posTop = _class_private_field_get(this, _grabbedHeaderOffsetTop) + 1 + wtTable.holder.scrollTop;
            _class_private_field_get(this, _backlight).setPosition(posTop);
            _class_private_field_get(this, _backlight).setSize(undefined, wtTable.hider.offsetHeight - posTop);
        }), _class_private_field_set(this, _onAfterLoadData, ()=>{
            this.moveBySettingsOrLoad();
        });
    }
}
function keepsEndBandIntact(movedColumns, finalIndex) {
    const endCount = this.getFixedColumnsEndCount();
    if (endCount === 0 || movedColumns.length === 0) {
        return true;
    }
    // The band sits at the end of the columns the grid draws (`countCols()`, capped by `maxCols`), which is not
    // the end of the not trimmed ones when `maxCols` is lower than the source column count.
    const totalColumns = this.hot.countCols();
    const bandStart = totalColumns - endCount;
    const length = this.hot.columnIndexMapper.getNotTrimmedIndexesLength();
    const moved = new Set(movedColumns);
    const remaining = [];
    for(let column = 0; column < length; column++){
        if (!moved.has(column)) {
            remaining.push(column);
        }
    }
    // The order after the move: the moved columns are taken out and put back at the final index.
    const order = [
        ...remaining.slice(0, finalIndex),
        ...movedColumns,
        ...remaining.slice(finalIndex)
    ];
    // The band is intact when its slots still hold columns that were in the band before the move.
    for(let slot = bandStart; slot < totalColumns; slot++){
        if (order[slot] < bandStart || order[slot] >= totalColumns) {
            return false;
        }
    }
    return true;
}
function getEndBandShift() {
    const { wtTable, wtOverlays } = this.hot.view._wt;
    const endClone = wtOverlays.inlineEndOverlay?.clone;
    if (!endClone) {
        return 0;
    }
    const endRect = endClone.wtTable.holder.getBoundingClientRect();
    const hiderRect = wtTable.hider.getBoundingClientRect();
    return Math.min(0, this.hot.isRtl() ? hiderRect.left - endRect.left : endRect.right - hiderRect.right);
}
function placeGuideline(masterStart, overlayStart) {
    const masterHider = this.hot.view._wt.wtTable.hider;
    const overFrozen = this.isFixedColumnsStart(_class_private_field_get(this, _hoveredColumn) ?? 0);
    const cloneTable = overFrozen ? this.hot.view._wt.wtOverlays.inlineStartOverlay.clone?.wtTable : undefined;
    const cloneHider = cloneTable?.hider;
    if (!cloneTable || !cloneHider) {
        _class_private_method_get(this, _attachGuideline, attachGuideline).call(this, masterHider);
        _class_private_field_get(this, _guideline).setPosition(undefined, masterStart);
        return;
    }
    _class_private_method_get(this, _attachGuideline, attachGuideline).call(this, cloneHider);
    // The overlay's table starts at the grid's start edge. A drop at the freeze line is the table's last pixel: the
    // overlay holder clips anything past it. The overlay's hider has no width of its own, so the table is measured.
    _class_private_field_get(this, _guideline).setPosition(undefined, Math.min(Math.max(overlayStart, 1), cloneTable.TABLE.offsetWidth - 1));
}
function attachGuideline(hider) {
    if (_class_private_field_get(this, _guideline).isAppended() && _class_private_field_get(this, _guideline)._element.parentElement !== hider) {
        _class_private_field_get(this, _guideline).appendTo(hider);
    }
}
function calculateMouseOffsetStart(scrollableElement, scrollStart, rootElementOffset) {
    if (this.hot.isRtl()) {
        const rootWindow = this.hot.rootWindow;
        const containerWidth = outerWidth(this.hot.rootElement);
        const gridMostRightPos = rootWindow.innerWidth - rootElementOffset - containerWidth;
        return rootWindow.innerWidth - _class_private_field_get(this, _target).eventPageX - gridMostRightPos - (!(scrollableElement instanceof Window) ? scrollStart : 0);
    }
    return _class_private_field_get(this, _target).eventPageX - (rootElementOffset - (!(scrollableElement instanceof Window) ? scrollStart : 0));
}
function calculateTargetCol(hoveredColumn, tdOffsetStart, mouseOffsetStart, firstVisible, fixedColumnsStart) {
    if (hoveredColumn < 0) {
        // if hover on rowHeader
        if (fixedColumnsStart > 0) {
            _class_private_field_get(this, _target).col = 0;
        } else {
            _class_private_field_get(this, _target).col = firstVisible > 0 ? firstVisible - 1 : firstVisible;
        }
        return tdOffsetStart;
    }
    return _class_private_method_get(this, _resolveTargetWithinHeader, resolveTargetWithinHeader).call(this, hoveredColumn, tdOffsetStart, mouseOffsetStart);
}
function resolveTargetWithinHeader(hoveredColumn, tdOffsetStart, mouseOffsetStart) {
    const headerEnd = tdOffsetStart + _class_private_field_get(this, _target).TD.offsetWidth;
    let edge = tdOffsetStart;
    let column = hoveredColumn;
    while(column < _class_private_field_get(this, _countCols)){
        const width = this.getColumnsWidth(column, column);
        // Stop on the column under the cursor, or on the last column the header covers (its right edge
        // reaches the header's end). A hidden column has zero width, so it is stepped over.
        if (width > 0 && mouseOffsetStart < edge + width || edge + width >= headerEnd) {
            if (width / 2 + edge <= mouseOffsetStart) {
                // A drop at a column's right edge should land past any hidden (zero-width) columns that
                // follow it, so releasing at the visible end of a collapsed group drops after the whole
                // group rather than between its visible column and an adjacent hidden one.
                let targetColumn = column + 1;
                while(targetColumn < _class_private_field_get(this, _countCols) && this.getColumnsWidth(targetColumn, targetColumn) === 0){
                    targetColumn += 1;
                }
                _class_private_field_get(this, _target).col = targetColumn;
                return edge + width;
            }
            _class_private_field_get(this, _target).col = column;
            return edge;
        }
        edge += width;
        column += 1;
    }
    _class_private_field_get(this, _target).col = column;
    return edge;
}
function onMouseMove(event) {
    if (!_class_private_field_get(this, _pressed)) {
        return;
    }
    // Same tolerance ColumnSorting uses to tell a click from a drag, so a pointer that jitters a
    // pixel or two does not both sort and fire the move hooks.
    if (hasPointerTraveled(_class_private_field_get(this, _pressOrigin), event)) {
        _class_private_field_set(this, _dragged, true);
    }
    _class_private_field_get(this, _target).eventPageX = event.pageX;
    this.refreshPositions();
}
function onBeforeOnCellMouseOverOutside(controller) {
    if (!_class_private_field_get(this, _pressed)) {
        return;
    }
    controller.row = true;
    controller.column = true;
    controller.cell = true;
}
function onMouseUp() {
    const target = _class_private_field_get(this, _target).col;
    const columnsLen = _class_private_field_get(this, _columnsToMove).length;
    const wasDragged = _class_private_field_get(this, _dragged);
    _class_private_method_get(this, _endDrag, endDrag).call(this);
    removeClass(this.hot.rootElement, CSS_AFTER_SELECTION);
    if (this.hot.selection.isSelectedByColumnHeader()) {
        addClass(this.hot.rootElement, CSS_AFTER_SELECTION);
    }
    // A press that never traveled is a click, not a move. Bailing out here also keeps
    // `beforeColumnMove` / `afterColumnMove` from firing on every header click.
    if (!wasDragged || columnsLen < 1 || target === undefined) {
        _class_private_field_get(this, _columnsToMove).length = 0;
        return;
    }
    const firstMovedVisualColumn = _class_private_field_get(this, _columnsToMove)[0];
    const firstMovedPhysicalColumn = this.hot.toPhysicalColumn(firstMovedVisualColumn);
    const movePerformed = this.dragColumns(_class_private_field_get(this, _columnsToMove), target);
    _class_private_field_get(this, _columnsToMove).length = 0;
    if (movePerformed === true) {
        this.hot.render();
        const selectionStart = this.hot.toVisualColumn(firstMovedPhysicalColumn);
        const selectionEnd = selectionStart + columnsLen - 1;
        this.hot.selectColumns(selectionStart, selectionEnd);
    }
}
function endDrag() {
    _class_private_field_set(this, _hoveredColumn, undefined);
    _class_private_field_set(this, _pressed, false);
    _class_private_field_set(this, _dragged, false);
    _class_private_method_get(this, _attachGuideline, attachGuideline).call(this, this.hot.view._wt.wtTable.hider);
    removeClass(this.hot.rootElement, [
        CSS_ON_MOVING,
        CSS_SHOW_UI
    ]);
}
function cancelDrag() {
    _class_private_method_get(this, _endDrag, endDrag).call(this);
    _class_private_field_get(this, _columnsToMove).length = 0;
}
function columnHeadersHeightAbove(level) {
    const wtTable = this.hot.view._wt.wtTable;
    let height = 0;
    for(let aboveLevel = 0; aboveLevel < level; aboveLevel++){
        height += wtTable.getColumnHeaderHeight(aboveLevel);
    }
    return height;
}
