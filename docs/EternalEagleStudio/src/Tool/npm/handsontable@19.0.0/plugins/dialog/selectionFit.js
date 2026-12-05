"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "fitSelectionToGrid", {
    enumerable: true,
    get: function() {
        return fitSelectionToGrid;
    }
});
/**
 * Fits one axis of a range into a grid whose last index on that axis is `lastIndex`. A range that lies within the
 * grid is kept as it is. A range that spans the whole grid along the axis (a full column or row, select-all) keeps
 * spanning it: its far end moves to the last index. Any other range that reaches past the last index addresses data
 * the grid no longer has, so it is dropped rather than moved onto cells the user never selected.
 *
 * @param {CellRange} range The range to fit. Changed in place.
 * @param {'row'|'col'} axis The axis to fit.
 * @param {number} lastIndex The last index of the grid along the axis.
 * @param {boolean} spansGrid Whether the range spans the whole grid along the axis.
 * @returns {boolean} `false` when the range has to be dropped.
 */ function fitRangeAxis(range, axis, lastIndex, spansGrid) {
    const corners = [
        range.from,
        range.to,
        range.highlight
    ];
    const isOutside = corners.some((coords)=>(coords[axis] ?? 0) > lastIndex);
    if (!isOutside) {
        return true;
    }
    const start = Math.min(range.from[axis] ?? 0, range.to[axis] ?? 0);
    if (!spansGrid || start > lastIndex) {
        return false;
    }
    corners.forEach((coords)=>{
        if ((coords[axis] ?? 0) > lastIndex) {
            coords[axis] = lastIndex;
        }
    });
    return true;
}
function fitSelectionToGrid(state, rowCount, columnCount) {
    const rowSpans = new Set(state.rowExtentSpansGrid);
    const columnSpans = new Set(state.columnExtentSpansGrid);
    const newLayerIndexes = new Map();
    const ranges = [];
    state.ranges.forEach((sourceRange, layerIndex)=>{
        const range = sourceRange.clone();
        const fits = fitRangeAxis(range, 'row', rowCount - 1, rowSpans.has(layerIndex)) && fitRangeAxis(range, 'col', columnCount - 1, columnSpans.has(layerIndex));
        if (fits) {
            newLayerIndexes.set(layerIndex, ranges.length);
            ranges.push(range);
        }
    });
    if (ranges.length === 0) {
        return null;
    }
    const remap = (layerIndexes)=>layerIndexes.filter((layerIndex)=>newLayerIndexes.has(layerIndex)).map((layerIndex)=>newLayerIndexes.get(layerIndex));
    const activeSelectionLayer = newLayerIndexes.get(state.activeSelectionLayer) ?? ranges.length - 1;
    return {
        ranges,
        activeRange: ranges[activeSelectionLayer],
        activeSelectionLayer,
        selectedByRowHeader: remap(state.selectedByRowHeader),
        selectedByColumnHeader: remap(state.selectedByColumnHeader),
        disableHeadersHighlight: state.disableHeadersHighlight,
        rowExtentSpansGrid: remap(state.rowExtentSpansGrid),
        columnExtentSpansGrid: remap(state.columnExtentSpansGrid)
    };
}
