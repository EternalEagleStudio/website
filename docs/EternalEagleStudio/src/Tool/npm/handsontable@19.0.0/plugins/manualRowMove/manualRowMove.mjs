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
import { addClass, removeClass, offset, getTrimmingContainer } from '../../helpers/dom/element.mjs';
import { hasPointerTraveled, isImmediatePropagationStopped } from '../../helpers/dom/event.mjs';
import { rangeEach } from '../../helpers/number.mjs';
import BacklightUI from './ui/backlight.mjs';
import GuidelineUI from './ui/guideline.mjs';
import { LICENSE } from './feature.generated.mjs';
Hooks.getSingleton().register('beforeRowMove');
Hooks.getSingleton().register('afterRowMove');
export const PLUGIN_KEY = 'manualRowMove';
export const PLUGIN_PRIORITY = 140;
const CSS_PLUGIN = 'ht__manualRowMove';
const CSS_SHOW_UI = 'show-ui';
const CSS_ON_MOVING = 'on-moving--rows';
const CSS_AFTER_SELECTION = 'after-selection--rows';
var _backlight = /*#__PURE__*/ new WeakMap(), _guideline = /*#__PURE__*/ new WeakMap(), /**
   * @type {number[]}
   */ _rowsToMove = /*#__PURE__*/ new WeakMap(), /**
   * @type {boolean}
   */ _pressed = /*#__PURE__*/ new WeakMap(), /**
   * Whether the pointer has traveled beyond the drag tolerance since the header was pressed.
   *
   * @type {boolean}
   */ _dragged = /*#__PURE__*/ new WeakMap(), /**
   * The pointer position at the press, in client coordinates.
   *
   * @type {object}
   */ _pressOrigin = /*#__PURE__*/ new WeakMap(), /**
   * @type {object}
   */ _target = /*#__PURE__*/ new WeakMap(), /**
   * @type {number}
   */ _cachedDropIndex = /*#__PURE__*/ new WeakMap(), /**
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
   * Suppresses selection changes during a row move drag when the mouse
   * is outside the data viewport (e.g. over row headers during scroll).
   *
   * @param {object} controller The controller object.
   */ _onBeforeOnCellMouseOverOutside = /*#__PURE__*/ new WeakSet(), /**
   * `onMouseUp` hook callback.
   */ _onMouseUp = /*#__PURE__*/ new WeakSet(), /**
   * `afterScrollHorizontally` hook callback. Fired the table was scrolled horizontally.
   */ _onAfterScrollHorizontally = /*#__PURE__*/ new WeakMap(), /**
   * Cancels a row drag held while the grid's data is replaced (`loadData()`, a sheet
   * switch). The rows it holds are indexes of the data it started on, and the release would move the
   * rows of the data that replaced it.
   */ _onBeforeDataReplace = /*#__PURE__*/ new WeakMap(), /**
   * Callback for the `afterLoadData` hook.
   */ _onAfterLoadData = /*#__PURE__*/ new WeakMap();
/**
 * @plugin ManualRowMove
 * @class ManualRowMove
 *
 * @description
 * This plugin allows to change rows order.
 *
 * API:
 * - `moveRow` - move single row to the new position.
 * - `moveRows` - move many rows (as an array of indexes) to the new position.
 * - `dragRow` - drag single row to the new position.
 * - `dragRows` - drag many rows (as an array of indexes) to the new position.
 *
 * [Documentation](@/guides/rows/row-moving/row-moving.md) explain differences between drag and move actions. Please keep in mind that if you want apply visual changes,
 * you have to call manually the `render` method on the instance of Handsontable.
 *
 * The plugin creates additional components to make moving possibly using user interface:
 * - backlight - highlight of selected rows.
 * - guideline - line which shows where rows has been moved.
 *
 * @class ManualRowMove
 * @plugin ManualRowMove
 */ export class ManualRowMove extends BasePlugin {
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
   * Returns the list of settings keys observed by the plugin for configuration changes.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY
        ];
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link ManualRowMove#enablePlugin} method is called.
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
        this.addHook('afterScrollHorizontally', _class_private_field_get(this, _onAfterScrollHorizontally));
        this.addHook('afterLoadData', _class_private_field_get(this, _onAfterLoadData));
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeDataReplace));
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
   *  - [`manualRowMove`](@/api/options.md#manualrowmove)
   */ updatePlugin() {
        this.disablePlugin();
        this.enablePlugin();
        this.moveBySettingsOrLoad();
        super.updatePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        removeClass(this.hot.rootElement, CSS_PLUGIN);
        this.unregisterEvents();
        _class_private_field_get(this, _backlight).destroy();
        _class_private_field_get(this, _guideline).destroy();
        super.disablePlugin();
    }
    /**
   * Moves a single row.
   *
   * To see the outcome, rerender your grid by calling [`render()`](@/api/core.md#render).
   *
   * @param {number} row Visual row index to be moved.
   * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @fires Hooks#beforeRowMove
   * @fires Hooks#afterRowMove
   * @returns {boolean}
   */ moveRow(row, finalIndex) {
        return this.moveRows([
            row
        ], finalIndex);
    }
    /**
   * Moves multiple rows.
   *
   * To see the outcome, rerender your grid by calling [`render()`](@/api/core.md#render).
   *
   * @param {Array} rows Array of visual row indexes to be moved.
   * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @fires Hooks#beforeRowMove
   * @fires Hooks#afterRowMove
   * @returns {boolean}
   */ moveRows(rows, finalIndex) {
        return this.runOperation('row_move', ()=>{
            const dropIndex = _class_private_field_get(this, _cachedDropIndex);
            const movePossible = this.isMovePossible(rows, finalIndex);
            const beforeMoveHook = this.hot.runHooks('beforeRowMove', rows, finalIndex, dropIndex, movePossible);
            _class_private_field_set(this, _cachedDropIndex, undefined);
            if (beforeMoveHook === false) {
                return false;
            }
            const movePerformed = movePossible && this.isRowOrderChanged(rows, finalIndex);
            // A move that leaves the order as it is must not reach the mapper: `moveIndexes()` ignores
            // trimmed indexes, so it would put the rows on the far side of any trimmed one next to them.
            if (movePerformed) {
                this.hot.rowIndexMapper.moveIndexes(rows, finalIndex);
            }
            this.hot.runHooks('afterRowMove', rows, finalIndex, dropIndex, movePossible, movePerformed);
            return movePerformed;
        }, {
            rows: Array.isArray(rows) ? rows.slice() : rows,
            finalRowIndex: finalIndex
        });
    }
    /**
   * Drag a single row to drop index position.
   *
   * @param {number} row Visual row index to be dragged.
   * @param {number} dropIndex Visual row index, being a drop index for the moved rows. Points to where we are going to drop the moved elements.
   * To check visualization of drop index please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @fires Hooks#beforeRowMove
   * @fires Hooks#afterRowMove
   * @returns {boolean}
   */ dragRow(row, dropIndex) {
        return this.dragRows([
            row
        ], dropIndex);
    }
    /**
   * Drag multiple rows to drop index position.
   *
   * @param {Array} rows Array of visual row indexes to be dragged.
   * @param {number} dropIndex Visual row index, being a drop index for the moved rows. Points to where we are going to drop the moved elements.
   * To check visualization of drop index please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @fires Hooks#beforeRowMove
   * @fires Hooks#afterRowMove
   * @returns {boolean}
   */ dragRows(rows, dropIndex) {
        const finalIndex = this.countFinalIndex(rows, dropIndex);
        _class_private_field_set(this, _cachedDropIndex, dropIndex);
        return this.moveRows(rows, finalIndex);
    }
    /**
   * Indicates if it's possible to move rows to the desired position. Some of the actions aren't possible, i.e. You can’t move more than one element to the last position.
   *
   * @param {Array} movedRows Array of visual row indexes to be moved.
   * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @returns {boolean}
   */ isMovePossible(movedRows, finalIndex) {
        const length = this.hot.rowIndexMapper.getNotTrimmedIndexesLength();
        // An attempt to transfer more rows to start destination than is possible (only when moving from the top to the bottom).
        const tooHighDestinationIndex = movedRows.length + finalIndex > length;
        const tooLowDestinationIndex = finalIndex < 0;
        const tooLowMovedRowIndex = movedRows.some((movedRow)=>movedRow < 0);
        const tooHighMovedRowIndex = movedRows.some((movedRow)=>movedRow >= length);
        if (tooHighDestinationIndex || tooLowDestinationIndex || tooLowMovedRowIndex || tooHighMovedRowIndex) {
            return false;
        }
        return true;
    }
    /**
   * Indicates if order of rows was changed.
   *
   * @private
   * @param {Array} movedRows Array of visual row indexes to be moved.
   * @param {number} finalIndex Visual row index, being a start index for the moved rows. Points to where the elements will be placed after the moving action.
   * To check the visualization of the final index, please take a look at [documentation](@/guides/rows/row-moving/row-moving.md#drag-and-move-actions-of-manualrowmove-plugin).
   * @returns {boolean}
   */ isRowOrderChanged(movedRows, finalIndex) {
        return movedRows.some((row, nrOfMovedElement)=>row - nrOfMovedElement !== finalIndex);
    }
    /**
   * Count the final row index from the drop index.
   *
   * @private
   * @param {Array} movedRows Array of visual row indexes to be moved.
   * @param {number} dropIndex Visual row index, being a drop index for the moved rows.
   * @returns {number} Visual row index, being a start index for the moved rows.
   */ countFinalIndex(movedRows, dropIndex) {
        const numberOfRowsLowerThanDropIndex = arrayReduce(movedRows, (acc, currentRowIndex)=>{
            if (currentRowIndex < dropIndex) {
                return acc + 1;
            }
            return acc;
        }, 0);
        return dropIndex - numberOfRowsLowerThanDropIndex;
    }
    /**
   * Gets the drop index for a pointer in the lower half of a row.
   *
   * A gap between two visible rows has two drop indexes when hidden rows sit in it: the lower half of the row above
   * (it points at the first hidden row) and the upper half of the row below (it points at the visible row). The first
   * one would land the moved rows in front of the hidden block and the second one after it. Stepping over the hidden
   * rows gives both the same drop index.
   *
   * The index stays right after the hovered row, in front of the hidden rows, when there is no visible row to step
   * to (the hidden rows run to the end of the grid), and so the drop never leaves the place the guideline shows, in
   * three more cases. A step that would cross into or out of a fixed-rows band. The NestedRows plugin, which reads the
   * parent of the row at the drop index, so a step over hidden rows could make the moved row a child of a hidden row.
   * A step that would put the moved rows inside a merged cell: the visible row after the hidden ones is not the
   * first row of its merge, so the rows would land between the merged rows and split the merge.
   *
   * @private
   * @param {number} hoveredRow Visual row index of the row the pointer is on.
   * @returns {number} Visual row index of the first visible row after the hovered one, or `hoveredRow + 1` when the
   * step is skipped (hidden rows at the end of the grid, a fixed-band edge, NestedRows, or a merged cell).
   */ getLowerHalfDropIndex(hoveredRow) {
        const dropIndex = hoveredRow + 1;
        const rowIndexMapper = this.hot.rowIndexMapper;
        // The hovered row is rendered, so the next visible row is the next renderable one: no walk over the hidden rows.
        const hoveredRenderableRow = rowIndexMapper.getRenderableFromVisualIndex(hoveredRow);
        const nextVisibleRow = hoveredRenderableRow === null ? null : rowIndexMapper.getVisualFromRenderableIndex(hoveredRenderableRow + 1);
        if (nextVisibleRow === null || nextVisibleRow === dropIndex || this.hot.getPlugin('nestedRows')?.enabled) {
            return dropIndex;
        }
        const crossesFixedBand = this.isFixedRowTop(hoveredRow) !== this.isFixedRowTop(nextVisibleRow) || this.isFixedRowBottom(hoveredRow) !== this.isFixedRowBottom(nextVisibleRow);
        return crossesFixedBand || this.isInsideMergedCell(nextVisibleRow) ? dropIndex : nextVisibleRow;
    }
    /**
   * Checks if the provided row is a part of a merged cell, but not its first row.
   *
   * @private
   * @param {number} row Visual row index to check.
   * @returns {boolean}
   */ isInsideMergedCell(row) {
        const mergeCells = this.hot.getPlugin('mergeCells');
        return mergeCells?.enabled === true && mergeCells.mergedCellsCollection.mergedCells.some((mergedCell)=>mergedCell.row < row && row < mergedCell.row + mergedCell.rowspan);
    }
    /**
   * Gets the sum of the heights of rows in the provided range.
   *
   * @private
   * @param {number} fromRow Visual row index.
   * @param {number} toRow Visual row index.
   * @returns {number}
   */ getRowsHeight(fromRow, toRow) {
        const rowMapper = this.hot.rowIndexMapper;
        let rowsHeight = 0;
        for(let visualRowIndex = fromRow; visualRowIndex <= toRow; visualRowIndex++){
            const renderableIndex = rowMapper.getRenderableFromVisualIndex(visualRowIndex);
            if (renderableIndex !== null) {
                const wt = this.hot.view._wt;
                const wtRowHeight = wt?.wtTable?.getRowHeight(renderableIndex);
                const rowHeight = wtRowHeight !== null && wtRowHeight !== undefined ? wtRowHeight : 0;
                rowsHeight += rowHeight || (this.hot.stylesHandler.getDefaultRowHeight() ?? 0);
            }
        }
        return rowsHeight;
    }
    /**
   * Moves rows when the plugin was initialized as an array of row positions.
   *
   * @private
   */ moveBySettingsOrLoad() {
        const pluginSettings = this.hot.getSettings()[PLUGIN_KEY];
        if (Array.isArray(pluginSettings)) {
            this.moveRows(pluginSettings, 0);
        }
    }
    /**
   * Checks if the provided row is in the fixedRowsTop section.
   *
   * @private
   * @param {number} row Visual row index to check.
   * @returns {boolean}
   */ isFixedRowTop(row) {
        return row < (this.hot.view?.countFixedRowsTop() ?? this.hot.getSettings().fixedRowsTop ?? 0);
    }
    /**
   * Checks if the provided row is in the fixedRowsBottom section.
   *
   * @private
   * @param {number} row Visual row index to check.
   * @returns {boolean}
   */ isFixedRowBottom(row) {
        const fixedRowsBottom = this.hot.view?.countFixedRowsBottom() ?? this.hot.getSettings().fixedRowsBottom ?? 0;
        return row > this.hot.countRows() - 1 - fixedRowsBottom;
    }
    /**
   * Prepares an array of indexes based on actual selection.
   *
   * @private
   * @returns {Array}
   */ prepareRowsToMoving() {
        const selection = this.hot.getSelectedRangeActive();
        const selectedRows = [];
        if (!selection) {
            return selectedRows;
        }
        const { from, to } = selection;
        const start = Math.min(from.row ?? 0, to.row ?? 0);
        const end = Math.max(from.row ?? 0, to.row ?? 0);
        rangeEach(start, end, (i)=>{
            selectedRows.push(i);
        });
        return selectedRows;
    }
    /**
   * Update the UI visual position.
   *
   * @private
   */ refreshPositions() {
        const coords = _class_private_field_get(this, _target).coords;
        const TD = _class_private_field_get(this, _target).TD;
        if (!coords || !TD) {
            return;
        }
        const firstVisible = this.hot.getFirstFullyVisibleRow();
        const lastVisible = this.hot.getLastFullyVisibleRow();
        const countRows = this.hot.countRows();
        if (this.isFixedRowTop(coords.row) && firstVisible > 0) {
            const nearestTop = this.hot.rowIndexMapper.getNearestNotHiddenIndex(firstVisible - 1, -1);
            if (nearestTop !== null) {
                this.hot.scrollViewportTo(nearestTop);
            }
        }
        if (this.isFixedRowBottom(coords.row) && lastVisible < countRows) {
            const nearestBottom = this.hot.rowIndexMapper.getNearestNotHiddenIndex(lastVisible + 1, 1);
            if (nearestBottom !== null) {
                this.hot.scrollViewportTo(nearestBottom, undefined, true);
            }
        }
        const wtTable = this.hot.view._wt.wtTable;
        const rootElement = this.hot.rootElement;
        const rootElementOffset = offset(rootElement);
        const trimmingContainer = getTrimmingContainer(rootElement);
        const tableScroll = wtTable.holder.scrollTop;
        const trimmingContainerScroll = trimmingContainer instanceof HTMLElement ? trimmingContainer.scrollTop : 0;
        const pixelsAbove = rootElementOffset.top - trimmingContainerScroll;
        const pixelsRelToTableStart = (_class_private_field_get(this, _target).eventPageY ?? 0) - pixelsAbove + tableScroll;
        const hiderHeight = wtTable.hider.offsetHeight;
        const tbodyOffsetTop = wtTable.TBODY?.offsetTop ?? 0;
        const backlightElemMarginTop = _class_private_field_get(this, _backlight).getOffset().top;
        const backlightElemHeight = _class_private_field_get(this, _backlight).getSize().height;
        const tdMiddle = TD.offsetHeight / 2;
        const tdHeight = TD.offsetHeight;
        // `getRowsHeight` sums the LOGICAL row heights, which fall 1px short of the rendered band once
        // the first rendered row is behind us — but only when that row draws its own `border-top`, which
        // since DEV-2786 means a grid that renders no head row (when one is rendered it owns that
        // gridline and every body row is the same height). Fold the shortfall in so `tdStartPixel` is
        // the hovered row's real top edge in both shapes; the guideline is then put on the gridline just
        // above it. The question goes through `StylesHandler` rather than `hasColHeaders()` because a
        // plugin can add head rows to a grid that declared none — see the note on the predicate.
        const firstRowBorderCompensation = coords.row > 0 && this.hot.stylesHandler.firstRenderedRowDrawsTopBorder() ? 1 : 0;
        let tdStartPixel = this.hot.view.THEAD.offsetHeight + this.getRowsHeight(0, coords.row - 1) + firstRowBorderCompensation;
        const isBelowTable = pixelsRelToTableStart >= tdStartPixel + tdMiddle;
        if (this.isFixedRowTop(coords.row)) {
            tdStartPixel += this.hot.view._wt.wtOverlays.topOverlay.getOverlayOffset();
        }
        if (coords.row < 0) {
            // if hover on colHeader
            _class_private_field_get(this, _target).row = firstVisible > 0 ? firstVisible - 1 : firstVisible;
        } else if (isBelowTable) {
            // if hover on lower part of TD - the boundary moves to this row's bottom edge, which is its
            // RENDERED height away (no first-row special case: `tdStartPixel` above is already the real
            // top edge, and `tdHeight` is read from the DOM).
            // A drop on the lower half of a moved row is the gesture of grabbing a row and releasing it in place:
            // it stays where it is, so the drop index is not moved past the hidden rows that follow.
            _class_private_field_get(this, _target).row = _class_private_field_get(this, _rowsToMove).includes(coords.row) ? coords.row + 1 : this.getLowerHalfDropIndex(coords.row);
            tdStartPixel += tdHeight;
        } else {
            // elsewhere on table
            _class_private_field_get(this, _target).row = coords.row;
        }
        let backlightTop = pixelsRelToTableStart;
        // The drop boundary is the gridline shared by the two rows, which is the last pixel of the
        // element ABOVE it - so one pixel up from the row's top edge. `Math.max` covers the one boundary
        // with nothing above it: the top edge of a grid with no column headers, where the gridline is
        // row 0's own `border-top` and therefore sits AT the edge.
        let guidelineTop = Math.max(tdStartPixel - 1, 0);
        if (pixelsRelToTableStart + backlightElemHeight + backlightElemMarginTop >= hiderHeight) {
            // prevent display backlight below table
            backlightTop = hiderHeight - backlightElemHeight - backlightElemMarginTop;
        } else if (pixelsRelToTableStart + backlightElemMarginTop < tbodyOffsetTop) {
            // prevent display above below table
            backlightTop = tbodyOffsetTop + Math.abs(backlightElemMarginTop);
        }
        if (tdStartPixel >= hiderHeight - 1) {
            // prevent display guideline below table
            guidelineTop = hiderHeight - 1;
        }
        _class_private_field_get(this, _backlight).setPosition(backlightTop);
        _class_private_field_get(this, _guideline).setPosition(guidelineTop);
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
        super(...args), _class_private_method_init(this, _onMouseMove), _class_private_method_init(this, _onBeforeOnCellMouseOverOutside), _class_private_method_init(this, _onMouseUp), /**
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
        }), _class_private_field_init(this, _rowsToMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pressed, {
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
        }), _class_private_field_init(this, _onBeforeOnCellMouseDown, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeOnCellMouseOver, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterScrollHorizontally, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDataReplace, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _backlight, new BacklightUI(this.hot)), _class_private_field_set(this, _guideline, new GuidelineUI(this.hot)), _class_private_field_set(this, _rowsToMove, []), _class_private_field_set(this, _dragged, false), _class_private_field_set(this, _pressOrigin, {
            x: 0,
            y: 0
        }), _class_private_field_set(this, _target, {}), _class_private_field_set(this, _onBeforeOnCellMouseDown, (event, coords, TD, controller)=>{
            const { wtTable, wtViewport } = this.hot.view._wt;
            const isHeaderSelection = this.hot.selection.isSelectedByRowHeader();
            const selection = this.hot.getSelectedRangeActive();
            // A press an earlier listener claimed (the FormulaBuilder reference pick, which runs first with
            // order index `-1`) owns the gesture, so it arms no move.
            if (!selection || !isHeaderSelection || _class_private_field_get(this, _pressed) || event.button !== 0 || isImmediatePropagationStopped(event)) {
                _class_private_field_set(this, _pressed, false);
                _class_private_field_set(this, _dragged, false);
                _class_private_field_get(this, _rowsToMove).length = 0;
                removeClass(this.hot.rootElement, [
                    CSS_ON_MOVING,
                    CSS_SHOW_UI
                ]);
                return;
            }
            const guidelineIsNotReady = _class_private_field_get(this, _guideline).isBuilt() && !_class_private_field_get(this, _guideline).isAppended();
            const backlightIsNotReady = _class_private_field_get(this, _backlight).isBuilt() && !_class_private_field_get(this, _backlight).isAppended();
            if (guidelineIsNotReady && backlightIsNotReady) {
                _class_private_field_get(this, _guideline).appendTo(wtTable.hider);
                _class_private_field_get(this, _backlight).appendTo(wtTable.hider);
            }
            const { from, to } = selection;
            const start = Math.min(from.row ?? 0, to.row ?? 0);
            const end = Math.max(from.row ?? 0, to.row ?? 0);
            if (coords.col < 0 && coords.row >= start && coords.row <= end) {
                controller.row = true;
                _class_private_field_set(this, _pressed, true);
                _class_private_field_set(this, _dragged, false);
                _class_private_field_set(this, _pressOrigin, {
                    x: event.clientX,
                    y: event.clientY
                });
                _class_private_field_get(this, _target).eventPageY = event.pageY;
                _class_private_field_get(this, _target).coords = coords;
                _class_private_field_get(this, _target).TD = TD;
                _class_private_field_set(this, _rowsToMove, this.prepareRowsToMoving());
                const leftPos = wtTable.holder.scrollLeft + wtViewport.getRowHeaderWidth();
                const topOffset = this.getRowsHeight(start, coords.row - 1) + (event.clientY - TD.getBoundingClientRect().top);
                _class_private_field_get(this, _backlight).setPosition(null, leftPos);
                _class_private_field_get(this, _backlight).setSize(wtTable.hider.offsetWidth - leftPos, this.getRowsHeight(start, end));
                _class_private_field_get(this, _backlight).setOffset(-topOffset, null);
                addClass(this.hot.rootElement, CSS_ON_MOVING);
                this.refreshPositions();
            } else {
                removeClass(this.hot.rootElement, CSS_AFTER_SELECTION);
                _class_private_field_set(this, _pressed, false);
                _class_private_field_set(this, _dragged, false);
                _class_private_field_get(this, _rowsToMove).length = 0;
            }
        }), _class_private_field_set(this, _onBeforeOnCellMouseOver, (_event, coords, TD, controller)=>{
            const selectedRange = this.hot.getSelectedRangeActive();
            if (!selectedRange || !_class_private_field_get(this, _pressed)) {
                return;
            }
            if (_class_private_field_get(this, _rowsToMove).indexOf(coords.row) > -1) {
                removeClass(this.hot.rootElement, CSS_SHOW_UI);
            } else {
                addClass(this.hot.rootElement, CSS_SHOW_UI);
            }
            controller.row = true;
            controller.column = true;
            controller.cell = true;
            _class_private_field_get(this, _target).coords = coords;
            _class_private_field_get(this, _target).TD = TD;
        }), _class_private_field_set(this, _onAfterScrollHorizontally, ()=>{
            const wtTable = this.hot.view._wt.wtTable;
            const headerWidth = this.hot.view._wt.wtViewport.getRowHeaderWidth();
            const scrollLeft = wtTable.holder.scrollLeft;
            const posLeft = headerWidth + scrollLeft;
            _class_private_field_get(this, _backlight).setPosition(null, posLeft);
            _class_private_field_get(this, _backlight).setSize(wtTable.hider.offsetWidth - posLeft);
        }), _class_private_field_set(this, _onBeforeDataReplace, ()=>{
            if (!_class_private_field_get(this, _pressed)) {
                return;
            }
            _class_private_field_set(this, _pressed, false);
            _class_private_field_set(this, _dragged, false);
            _class_private_field_get(this, _rowsToMove).length = 0;
            removeClass(this.hot.rootElement, [
                CSS_ON_MOVING,
                CSS_SHOW_UI
            ]);
        }), _class_private_field_set(this, _onAfterLoadData, ()=>{
            this.moveBySettingsOrLoad();
        });
    }
}
function onMouseMove(event) {
    if (!_class_private_field_get(this, _pressed)) {
        return;
    }
    // A pointer that jitters a pixel or two during a click does not fire the move hooks.
    if (hasPointerTraveled(_class_private_field_get(this, _pressOrigin), event)) {
        _class_private_field_set(this, _dragged, true);
    }
    _class_private_field_get(this, _target).eventPageY = event.pageY;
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
    const target = _class_private_field_get(this, _target).row;
    const rowsLen = _class_private_field_get(this, _rowsToMove).length;
    const wasDragged = _class_private_field_get(this, _dragged);
    _class_private_field_set(this, _pressed, false);
    _class_private_field_set(this, _dragged, false);
    removeClass(this.hot.rootElement, [
        CSS_ON_MOVING,
        CSS_SHOW_UI,
        CSS_AFTER_SELECTION
    ]);
    if (this.hot.selection.isSelectedByRowHeader()) {
        addClass(this.hot.rootElement, CSS_AFTER_SELECTION);
    }
    // A press that never traveled is a click, not a move, so it fires no move hook.
    if (!wasDragged || rowsLen < 1 || target === undefined) {
        _class_private_field_get(this, _rowsToMove).length = 0;
        return;
    }
    const firstMovedVisualRow = _class_private_field_get(this, _rowsToMove)[0];
    const firstMovedPhysicalRow = this.hot.toPhysicalRow(firstMovedVisualRow);
    const movePerformed = this.dragRows(_class_private_field_get(this, _rowsToMove), target);
    _class_private_field_get(this, _rowsToMove).length = 0;
    if (movePerformed === true) {
        this.hot.render();
        const selectionStart = this.hot.toVisualRow(firstMovedPhysicalRow);
        const selectionEnd = selectionStart + rowsLen - 1;
        this.hot.selectRows(selectionStart, selectionEnd);
    }
}
