/**
 * Resolves and measures the rendered cells of a grid. The pointer-to-cell lookups below are shared
 * by the core (which works in visual indexes) and Walkontable (which works in renderable indexes), so
 * they reach the grid only through this seam and never import either of them.
 */ "use strict";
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
    get findColumnAtX () {
        return findColumnAtX;
    },
    get findColumnReferenceRow () {
        return findColumnReferenceRow;
    },
    get findRowAtY () {
        return findRowAtY;
    },
    get findRowReferenceColumn () {
        return findRowReferenceColumn;
    }
});
function findColumnAtX(measurer, row, startColumn, endColumn, relativeX) {
    let accumulatedX = 0;
    let measuredElement = null;
    for(let column = startColumn; column <= endColumn; column++){
        const cellElement = measurer.getCell(row, column);
        // Every column inside a horizontal merge resolves to the same rendered element, which is measured once, at
        // the first column of the walk that reaches it.
        if (!cellElement || cellElement === measuredElement) {
            continue;
        }
        const width = measurer.getWidth(cellElement);
        if (relativeX < accumulatedX + width) {
            return column;
        }
        accumulatedX += width;
        measuredElement = cellElement;
    }
    return null;
}
function findRowAtY(measurer, column, startRow, endRow, relativeY) {
    let accumulatedY = 0;
    let measuredElement = null;
    for(let row = startRow; row <= endRow; row++){
        const cellElement = measurer.getCell(row, column);
        // Every row inside a vertical merge resolves to the same rendered element, which is measured once, at the
        // first row of the walk that reaches it.
        if (!cellElement || cellElement === measuredElement) {
            continue;
        }
        const height = measurer.getHeight(cellElement);
        if (relativeY < accumulatedY + height) {
            return row;
        }
        accumulatedY += height;
        measuredElement = cellElement;
    }
    return null;
}
function findRowReferenceColumn(measurer, startColumn, endColumn, startRow, endRow) {
    for(let column = startColumn; column <= endColumn; column++){
        // The caller measures from the cell at the first row of the range, so a column that does not render it
        // (a hidden column, or the part of a merge that an overlay does not draw) cannot be the reference.
        if (measurer.getCell(startRow, column) === null) {
            continue;
        }
        let spansMultipleRows = false;
        let hasRenderableCell = false;
        let previousCell = null;
        for(let row = startRow; row <= endRow; row++){
            const cell = measurer.getCell(row, column);
            const rowspan = measurer.getRowspan(row, column, cell);
            // A vertically merged cell reports a row span above 1 on its anchor and resolves to the same
            // rendered element for every row it covers; either signal marks the column as distorting.
            if (rowspan !== undefined && rowspan > 1 || cell !== null && cell === previousCell) {
                spansMultipleRows = true;
                break;
            }
            if (cell !== null) {
                previousCell = cell;
                hasRenderableCell = true;
            }
        }
        // A hidden column (e.g. `hiddenColumns`) renders no cells, so `findRowAtY` cannot measure
        // against it. Require at least one renderable cell so a hidden column between the merged
        // column and a usable one is skipped rather than picked as the reference.
        if (!spansMultipleRows && hasRenderableCell) {
            return column;
        }
    }
    // Best-effort fallback: every column in the scanned range is vertically merged (e.g. a grouped
    // report grid whose visible columns all merge across the same band). No column is free of the
    // distortion, so `findRowAtY` will still collapse the band onto its anchor - `startColumn` is
    // simply the least-surprising choice. This is a known narrow case, not a bug here.
    return startColumn;
}
function findColumnReferenceRow(measurer, startRow, endRow, startColumn, endColumn) {
    for(let row = startRow; row <= endRow; row++){
        // The caller measures from the cell at the first column of the range, so a row that does not render it
        // (a hidden row, or the part of a merge that an overlay does not draw) cannot be the reference.
        if (measurer.getCell(row, startColumn) === null) {
            continue;
        }
        let spansMultipleColumns = false;
        let hasRenderableCell = false;
        let previousCell = null;
        for(let column = startColumn; column <= endColumn; column++){
            const cell = measurer.getCell(row, column);
            const colspan = measurer.getColspan(row, column, cell);
            // A horizontally merged cell reports a column span above 1 on its anchor and resolves to the same
            // rendered element for every column it covers; either signal marks the row as distorting.
            if (colspan !== undefined && colspan > 1 || cell !== null && cell === previousCell) {
                spansMultipleColumns = true;
                break;
            }
            if (cell !== null) {
                previousCell = cell;
                hasRenderableCell = true;
            }
        }
        // A hidden row (e.g. `hiddenRows`) renders no cells, so `findColumnAtX` cannot measure
        // against it. Require at least one renderable cell so a hidden row between the merged
        // row and a usable one is skipped rather than picked as the reference.
        if (!spansMultipleColumns && hasRenderableCell) {
            return row;
        }
    }
    // Best-effort fallback: every row in the scanned range is horizontally merged (e.g. a banded
    // report grid whose visible rows all merge across the same columns). No row is free of the
    // distortion, so `findColumnAtX` will still collapse the band onto its anchor - `startRow` is
    // simply the least-surprising choice. This is a known narrow case, not a bug here.
    return startRow;
}
