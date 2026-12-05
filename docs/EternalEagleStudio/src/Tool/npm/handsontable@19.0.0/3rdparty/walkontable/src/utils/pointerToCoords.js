"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get findEndColumnAtX () {
        return findEndColumnAtX;
    },
    get getCellCoordsFromMousePosition () {
        return getCellCoordsFromMousePosition;
    },
    get getTableViewportBounds () {
        return getTableViewportBounds;
    },
    get isPointerOutsideBounds () {
        return isPointerOutsideBounds;
    }
});
const _number = require("../../../../helpers/number");
const _element = require("../../../../helpers/dom/element");
const _cellMeasure = require("../../../../helpers/dom/cellMeasure");
/**
 * Builds the measurer of a Walkontable instance. The lookups run in renderable indexes and read the
 * span of a merge from the rendered cell, because Walkontable holds no cell meta.
 *
 * @param {Walkontable} wotInstance The Walkontable instance.
 * @returns {CellMeasurer}
 */ function createCellMeasurer(wotInstance) {
    const { geometryReader } = wotInstance.domBindings;
    return {
        getCell: (row, column)=>{
            const cell = wotInstance.getCell({
                row,
                col: column
            }, true);
            return (0, _element.isHTMLElement)(cell) ? cell : null;
        },
        getHeight: (cell)=>geometryReader.offsetHeight(cell),
        getWidth: (cell)=>geometryReader.offsetWidth(cell),
        getRowspan: (row, column, cell)=>cell?.rowSpan,
        getColspan: (row, column, cell)=>cell?.colSpan
    };
}
function findEndColumnAtX(wotInstance, row, firstEndColumn, lastEndColumn, mouseX, isRtl) {
    const firstEndCell = wotInstance.getCell({
        row,
        col: firstEndColumn
    }, true);
    if (!(0, _element.isHTMLElement)(firstEndCell)) {
        return null;
    }
    const rect = wotInstance.domBindings.geometryReader.getBoundingClientRect(firstEndCell);
    const relativeX = isRtl ? rect.right - mouseX : mouseX - rect.left;
    if (relativeX < 0) {
        return null;
    }
    return (0, _cellMeasure.findColumnAtX)(createCellMeasurer(wotInstance), row, firstEndColumn, lastEndColumn, relativeX) ?? lastEndColumn;
}
function getTableViewportBounds(deps) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const wot = deps.facadeGetter();
    const tableOffset = deps.geometryReader.getBoundingClientRect(deps.wtTable.wtRootElement);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const columnHeaderHeight = deps.wtSettings.getSetting('columnHeaders').length > 0 ? wot.wtViewport.getColumnHeaderHeight() : 0;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const rowHeaderWidth = deps.wtSettings.getSetting('rowHeaders').length > 0 ? wot.wtViewport.getRowHeaderWidth() : 0;
    const rootWindow = deps.rootWindow;
    // When the window is the scroll container and tableOffset.left/top > 0 (e.g. RTL
    // at max-left scroll where tableOffset.left can exceed innerWidth), using it as the
    // clamp minimum causes clamp(min > max) to always return min, mapping every mouse
    // position to the wrong edge column. Math.min(0, tableOffset) corrects this while
    // preserving the original boundary when the table is partially off-screen to the
    // left/top (tableOffset < 0), which is the normal scrolled-past-origin case.
    const tableViewportLeft = wot.wtViewport.isHorizontallyScrollableByWindow() ? Math.min(0, tableOffset.left) : tableOffset.left;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const tableViewportTop = wot.wtViewport.isVerticallyScrollableByWindow() ? Math.min(0, tableOffset.top) : tableOffset.top;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const tableViewportRight = wot.wtViewport.isHorizontallyScrollableByWindow() ? rootWindow.innerWidth : tableOffset.left + wot.wtViewport.getViewportWidth() + rowHeaderWidth;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const tableViewportBottom = wot.wtViewport.isVerticallyScrollableByWindow() ? rootWindow.innerHeight : tableOffset.top + wot.wtViewport.getViewportHeight() + columnHeaderHeight;
    return {
        left: tableViewportLeft,
        top: tableViewportTop,
        right: tableViewportRight,
        bottom: tableViewportBottom
    };
}
function isPointerOutsideBounds(bounds, mouseX, mouseY) {
    return mouseX < bounds.left || mouseX > bounds.right || mouseY < bounds.top || mouseY > bounds.bottom;
}
function getCellCoordsFromMousePosition(deps, mouseX, mouseY, bounds = getTableViewportBounds(deps)) {
    const isRtl = deps.wtSettings.getSetting('rtlMode');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const wot = deps.facadeGetter();
    const numberOfFixedColumnsStart = deps.wtSettings.getSetting('fixedColumnsStart');
    const numberOfFixedColumnsEnd = deps.wtSettings.getSetting('fixedColumnsEnd');
    const numberOfFixedRowsTop = deps.wtSettings.getSetting('fixedRowsTop');
    const numberOfFixedRowsBottom = deps.wtSettings.getSetting('fixedRowsBottom');
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const firstPartiallyVisibleRow = wot.wtScroll.getFirstPartiallyVisibleRow();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const lastPartiallyVisibleRow = wot.wtScroll.getLastPartiallyVisibleRow();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const firstPartiallyVisibleColumn = wot.wtScroll.getFirstPartiallyVisibleColumn();
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const lastPartiallyVisibleColumn = wot.wtScroll.getLastPartiallyVisibleColumn();
    const { left: tableViewportLeft, top: tableViewportTop, right: tableViewportRight, bottom: tableViewportBottom } = bounds;
    const clampedX = (0, _number.clamp)(mouseX, tableViewportLeft, tableViewportRight);
    const clampedY = (0, _number.clamp)(mouseY, tableViewportTop, tableViewportBottom);
    const measurer = createCellMeasurer(wot);
    // Each band is measured against a row (columns) or a column (rows) that no merge spans, so a merge
    // cannot add its full size once per slave. The lookups pick it within the range they walk and scan
    // the rendered rows and columns only.
    let foundColumn = null;
    if (numberOfFixedColumnsStart > 0) {
        const referenceRow = (0, _cellMeasure.findColumnReferenceRow)(measurer, firstPartiallyVisibleRow, lastPartiallyVisibleRow, 0, numberOfFixedColumnsStart - 1);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const fixedCell = wot.getCell({
            row: referenceRow,
            col: 0
        }, true);
        if ((0, _element.isHTMLElement)(fixedCell)) {
            const fixedCellRect = deps.geometryReader.getBoundingClientRect(fixedCell);
            const fixedRelativeX = isRtl ? fixedCellRect.right - clampedX : clampedX - fixedCellRect.left;
            foundColumn = (0, _cellMeasure.findColumnAtX)(measurer, referenceRow, 0, numberOfFixedColumnsStart - 1, fixedRelativeX);
        }
    }
    if (foundColumn === null && numberOfFixedColumnsEnd > 0) {
        const totalColumns = deps.wtSettings.getSetting('totalColumns');
        const firstEndColumn = totalColumns - numberOfFixedColumnsEnd;
        const referenceRow = (0, _cellMeasure.findColumnReferenceRow)(measurer, firstPartiallyVisibleRow, lastPartiallyVisibleRow, firstEndColumn, totalColumns - 1);
        foundColumn = findEndColumnAtX(wot, referenceRow, firstEndColumn, totalColumns - 1, clampedX, isRtl);
    }
    if (foundColumn === null) {
        const referenceRow = (0, _cellMeasure.findColumnReferenceRow)(measurer, firstPartiallyVisibleRow, lastPartiallyVisibleRow, firstPartiallyVisibleColumn, lastPartiallyVisibleColumn);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const scrollCell = wot.getCell({
            row: referenceRow,
            col: firstPartiallyVisibleColumn
        }, true);
        if ((0, _element.isHTMLElement)(scrollCell)) {
            const scrollCellRect = deps.geometryReader.getBoundingClientRect(scrollCell);
            const scrollRelativeX = isRtl ? scrollCellRect.right - clampedX : clampedX - scrollCellRect.left;
            foundColumn = (0, _cellMeasure.findColumnAtX)(measurer, referenceRow, firstPartiallyVisibleColumn, lastPartiallyVisibleColumn, scrollRelativeX);
            if (foundColumn === null) {
                foundColumn = scrollRelativeX < 0 ? firstPartiallyVisibleColumn : lastPartiallyVisibleColumn;
            }
        } else {
            foundColumn = firstPartiallyVisibleColumn;
        }
    }
    let foundRow = null;
    if (numberOfFixedRowsTop > 0) {
        const referenceColumn = (0, _cellMeasure.findRowReferenceColumn)(measurer, firstPartiallyVisibleColumn, lastPartiallyVisibleColumn, 0, numberOfFixedRowsTop - 1);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const fixedCell = wot.getCell({
            row: 0,
            col: referenceColumn
        }, true);
        if ((0, _element.isHTMLElement)(fixedCell)) {
            const fixedCellRect = deps.geometryReader.getBoundingClientRect(fixedCell);
            const fixedRelativeY = clampedY - fixedCellRect.top;
            foundRow = (0, _cellMeasure.findRowAtY)(measurer, referenceColumn, 0, numberOfFixedRowsTop - 1, fixedRelativeY);
        }
    }
    if (foundRow === null && numberOfFixedRowsBottom > 0) {
        const totalRows = deps.wtSettings.getSetting('totalRows');
        const bottomStartRow = totalRows - numberOfFixedRowsBottom;
        const bottomEndRow = totalRows - 1;
        const referenceColumn = (0, _cellMeasure.findRowReferenceColumn)(measurer, firstPartiallyVisibleColumn, lastPartiallyVisibleColumn, bottomStartRow, bottomEndRow);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const fixedBottomCell = wot.getCell({
            row: bottomStartRow,
            col: referenceColumn
        }, true);
        if ((0, _element.isHTMLElement)(fixedBottomCell)) {
            const fixedBottomCellRect = deps.geometryReader.getBoundingClientRect(fixedBottomCell);
            const fixedBottomRelativeY = clampedY - fixedBottomCellRect.top;
            if (fixedBottomRelativeY >= 0) {
                foundRow = (0, _cellMeasure.findRowAtY)(measurer, referenceColumn, bottomStartRow, bottomEndRow, fixedBottomRelativeY);
                if (foundRow === null) {
                    foundRow = bottomEndRow;
                }
            }
        }
    }
    if (foundRow === null) {
        const referenceColumn = (0, _cellMeasure.findRowReferenceColumn)(measurer, firstPartiallyVisibleColumn, lastPartiallyVisibleColumn, firstPartiallyVisibleRow, lastPartiallyVisibleRow);
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        const scrollCell = wot.getCell({
            row: firstPartiallyVisibleRow,
            col: referenceColumn
        }, true);
        if ((0, _element.isHTMLElement)(scrollCell)) {
            const scrollCellRect = deps.geometryReader.getBoundingClientRect(scrollCell);
            const scrollRelativeY = clampedY - scrollCellRect.top;
            foundRow = (0, _cellMeasure.findRowAtY)(measurer, referenceColumn, firstPartiallyVisibleRow, lastPartiallyVisibleRow, scrollRelativeY);
            if (foundRow === null) {
                foundRow = lastPartiallyVisibleRow;
            }
        } else {
            foundRow = firstPartiallyVisibleRow;
        }
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return wot.createCellCoords(foundRow, foundColumn);
}
