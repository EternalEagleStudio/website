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
    get getMouseSingleScrollTarget () {
        return getMouseSingleScrollTarget;
    },
    get getRenderedRowHeight () {
        return getRenderedRowHeight;
    },
    get isColumnOversized () {
        return isColumnOversized;
    },
    get isLargerThanViewport () {
        return isLargerThanViewport;
    },
    get isRowOversized () {
        return isRowOversized;
    },
    get singleScrollStrategy () {
        return singleScrollStrategy;
    }
});
const _utils = require("../utils");
function getMouseSingleScrollTarget({ row, col, lastPartiallyVisibleRow, lastPartiallyVisibleColumn, isRowLargerThanViewport, isColumnLargerThanViewport }) {
    const lastPartialColumn = col === lastPartiallyVisibleColumn;
    const lastPartialRow = row === lastPartiallyVisibleRow;
    // A normal last-partial click skips the whole move. Per-axis skip is only
    // for an oversized start-snap: otherwise a last-partial column still
    // scrolls the row (the Filters value list is one last-partial column).
    if (!isRowLargerThanViewport && !isColumnLargerThanViewport && (lastPartialColumn || lastPartialRow)) {
        return null;
    }
    const skipColumn = lastPartialColumn && !isColumnLargerThanViewport;
    const skipRow = lastPartialRow && !isRowLargerThanViewport;
    const target = {};
    if (!skipRow) {
        target.row = row;
        if (isRowLargerThanViewport) {
            target.verticalSnap = 'top';
        }
    }
    if (!skipColumn) {
        target.col = col;
        if (isColumnLargerThanViewport) {
            target.horizontalSnap = 'start';
        }
    }
    return target;
}
function isLargerThanViewport(size, viewportSize) {
    return viewportSize > 0 && (size ?? 0) > viewportSize;
}
function getRenderedRowHeight(hot, visualRow) {
    const renderableRow = hot.rowIndexMapper.getRenderableFromVisualIndex(visualRow);
    if (renderableRow === null) {
        return undefined;
    }
    return hot.view._wt.wtTable.getRowHeight(renderableRow);
}
function isColumnOversized(hot, col) {
    const fixedColumnsStart = hot.view.countFixedColumnsStart();
    const totalColumns = hot.countCols();
    const fixedColumnsEnd = hot.view.countFixedColumnsEnd();
    if (col < fixedColumnsStart || col >= totalColumns - fixedColumnsEnd) {
        return false;
    }
    return isLargerThanViewport(hot.getColWidth(col), hot.view.getViewportWidth());
}
function isRowOversized(hot, row) {
    const fixedRowsTop = hot.view.countFixedRowsTop();
    const fixedRowsBottom = hot.view.countFixedRowsBottom();
    if (row < fixedRowsTop || row >= hot.countRows() - fixedRowsBottom) {
        return false;
    }
    return isLargerThanViewport(getRenderedRowHeight(hot, row), hot.view.getViewportHeight());
}
function singleScrollStrategy(hot) {
    return (cellCoords)=>{
        const selectionSource = hot.selection.getSelectionSource();
        const { row, col } = cellCoords;
        if (typeof row !== 'number' || typeof col !== 'number') {
            return;
        }
        const getSelectedCell = ()=>hot.getCell(row, col, true);
        // navigating through the column headers (when `navigableHeaders` is enabled)
        // scrolls the viewport horizontally only
        if (row < 0 && col >= 0) {
            (0, _utils.scrollViewportThenWindow)(hot, {
                col
            }, getSelectedCell);
        // navigating through the row headers (when `navigableHeaders` is enabled)
        // scrolls the viewport vertically only
        } else if (col < 0 && row >= 0) {
            (0, _utils.scrollViewportThenWindow)(hot, {
                row
            }, getSelectedCell);
        // navigating through the cells
        } else {
            let target = {
                row,
                col
            };
            if (selectionSource === 'mouse') {
                const mouseTarget = getMouseSingleScrollTarget({
                    row,
                    col,
                    lastPartiallyVisibleRow: hot.view.getLastPartiallyVisibleRow(),
                    lastPartiallyVisibleColumn: hot.view.getLastPartiallyVisibleColumn(),
                    isRowLargerThanViewport: isRowOversized(hot, row),
                    isColumnLargerThanViewport: isColumnOversized(hot, col)
                });
                if (mouseTarget === null) {
                    return;
                }
                target = mouseTarget;
            }
            // `scrollIntoView` on a last-partial cell would move the skipped axis.
            const skippedAnAxis = target.row === undefined || target.col === undefined;
            (0, _utils.scrollViewportThenWindow)(hot, target, skippedAnAxis ? undefined : getSelectedCell);
        }
    };
}
