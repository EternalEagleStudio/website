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
    get expandRangeToBlocks () {
        return expandRangeToBlocks;
    },
    get findNonIntersectingIndex () {
        return findNonIntersectingIndex;
    },
    get isRangeOneBlock () {
        return isRangeOneBlock;
    }
});
function expandRangeToBlocks(range, blocks, changeDirection) {
    let grew = false;
    let grewInPass = true;
    while(grewInPass){
        grewInPass = false;
        let bounds = getRangeBounds(range);
        for(let i = 0; i < blocks.length; i += 1){
            // A chain listed against the growth direction takes one pass per block, so building every
            // block's range on every pass costs blocks² ranges. Only a block the range cuts can grow it.
            if (cutsBlock(bounds, blocks[i]) && range.expandByRange(blocks[i].getRange(), changeDirection)) {
                grewInPass = true;
                bounds = getRangeBounds(range);
            }
        }
        grew = grew || grewInPass;
    }
    return grew;
}
/**
 * Reads a range's edges as plain numbers.
 *
 * @param {CellRange} range The range.
 * @returns {{top: number, bottom: number, start: number, end: number}}
 */ function getRangeBounds(range) {
    const topStart = range.getOuterTopStartCorner();
    const bottomEnd = range.getOuterBottomEndCorner();
    return {
        top: topStart.row ?? 0,
        bottom: bottomEnd.row ?? 0,
        start: topStart.col ?? 0,
        end: bottomEnd.col ?? 0
    };
}
/**
 * Tells whether a range cuts a block: it touches the block and does not already cover it. Only such a
 * block can grow the range (`CellRange#expandByRange` skips the rest).
 *
 * @param {{top: number, bottom: number, start: number, end: number}} bounds The range's edges.
 * @param {CellBlock} block The block.
 * @returns {boolean}
 */ function cutsBlock(bounds, block) {
    const blockBottom = block.row + block.rowspan - 1;
    const blockEnd = block.col + block.colspan - 1;
    const touches = block.row <= bounds.bottom && blockBottom >= bounds.top && block.col <= bounds.end && blockEnd >= bounds.start;
    const isCovered = block.row >= bounds.top && blockBottom <= bounds.bottom && block.col >= bounds.start && blockEnd <= bounds.end;
    return touches && !isCovered;
}
function isRangeOneBlock(range, blocks) {
    const topStart = range.getTopStartCorner();
    const bottomEnd = range.getBottomEndCorner();
    for(let i = 0; i < blocks.length; i += 1){
        const { row, col, rowspan, colspan } = blocks[i];
        if (topStart.row === row && topStart.col === col && bottomEnd.row === row + rowspan - 1 && bottomEnd.col === col + colspan - 1) {
            return true;
        }
    }
    return false;
}
/**
 * Collects, per range line along the axis, the contributions of the blocks that intersect the range.
 * A line is a single row (for the `row` axis) or a single column (for the `col` axis) of the range.
 * Each block contributes, to every line it covers, its scan extent along the axis (the last covered
 * index when scanning forward, the first when scanning backward) and the number of range cells it
 * covers within the line. Lines without any block are absent from the returned map.
 *
 * @param {CellBlock[]} blocks The blocks that are not trimmed away.
 * @param {CellRange} range The range to search within.
 * @param {'row' | 'col'} axis The axis to search within.
 * @param {number} scanDirection The direction to scan the range. `1` for forward, `-1` for backward.
 * @returns {Map<number, { extents: Set<number>, coveredCells: number }>} Map keyed by the line index.
 */ function collectLineContributions(blocks, range, axis, scanDirection) {
    const { row: rangeStartRow, col: rangeStartColumn } = range.getTopStartCorner();
    const { row: rangeEndRow, col: rangeEndColumn } = range.getBottomEndCorner();
    const startRow = rangeStartRow ?? 0;
    const startColumn = rangeStartColumn ?? 0;
    const endRow = rangeEndRow ?? 0;
    const endColumn = rangeEndColumn ?? 0;
    const isRowAxis = axis === 'row';
    const lineStart = isRowAxis ? startRow : startColumn;
    const lineEnd = isRowAxis ? endRow : endColumn;
    const crossStart = isRowAxis ? startColumn : startRow;
    const crossEnd = isRowAxis ? endColumn : endRow;
    const lines = new Map();
    for(let i = 0; i < blocks.length; i++){
        const block = blocks[i];
        const blockLineStart = isRowAxis ? block.row : block.col;
        const blockLineEnd = blockLineStart + (isRowAxis ? block.rowspan : block.colspan) - 1;
        const blockCrossStart = isRowAxis ? block.col : block.row;
        const blockCrossEnd = blockCrossStart + (isRowAxis ? block.colspan : block.rowspan) - 1;
        if (blockLineEnd < lineStart || blockLineStart > lineEnd || blockCrossEnd < crossStart || blockCrossStart > crossEnd) {
            continue;
        }
        const extent = scanDirection === 1 ? blockLineEnd : blockLineStart;
        const coveredCells = Math.min(blockCrossEnd, crossEnd) - Math.max(blockCrossStart, crossStart) + 1;
        const firstLine = Math.max(blockLineStart, lineStart);
        const lastLine = Math.min(blockLineEnd, lineEnd);
        for(let line = firstLine; line <= lastLine; line++){
            let entry = lines.get(line);
            if (!entry) {
                entry = {
                    extents: new Set(),
                    coveredCells: 0
                };
                lines.set(line, entry);
            }
            entry.extents.add(extent);
            entry.coveredCells += coveredCells;
        }
    }
    return lines;
}
function findNonIntersectingIndex(blocks, range, axis, scanDirection, visualIndex) {
    const { row: rangeStartRow, col: rangeStartColumn } = range.getTopStartCorner();
    const { row: rangeEndRow, col: rangeEndColumn } = range.getBottomEndCorner();
    const isRowAxis = axis === 'row';
    const lineStart = (isRowAxis ? rangeStartRow : rangeStartColumn) ?? 0;
    const lineEnd = (isRowAxis ? rangeEndRow : rangeEndColumn) ?? 0;
    const crossLength = isRowAxis ? (rangeEndColumn ?? 0) - (rangeStartColumn ?? 0) + 1 : (rangeEndRow ?? 0) - (rangeStartRow ?? 0) + 1;
    const matches = (index)=>scanDirection === 1 ? index >= visualIndex : index <= visualIndex;
    const lines = collectLineContributions(blocks, range, axis, scanDirection);
    const touchedLines = Array.from(lines.keys()).sort((lineA, lineB)=>(lineA - lineB) * scanDirection);
    // The first block-touched line (in scan order) whose cells all agree on a single index that lies
    // at or past `visualIndex`.
    let touchedMatchLine = null;
    let touchedMatchIndex = 0;
    for(let i = 0; i < touchedLines.length; i++){
        const line = touchedLines[i];
        const { extents, coveredCells } = lines.get(line);
        // Cells not covered by any block contribute the line's own index.
        if (coveredCells < crossLength) {
            extents.add(line);
        }
        if (extents.size === 1) {
            const candidate = extents.values().next().value;
            if (matches(candidate)) {
                touchedMatchLine = line;
                touchedMatchIndex = candidate;
                break;
            }
        }
    }
    // The first block-free line in scan order that lies at or past `visualIndex`; such a line always
    // emits its own index.
    let freeMatchLine = scanDirection === 1 ? Math.max(lineStart, visualIndex) : Math.min(lineEnd, visualIndex);
    while(freeMatchLine >= lineStart && freeMatchLine <= lineEnd && lines.has(freeMatchLine)){
        freeMatchLine += scanDirection;
    }
    const hasFreeMatch = freeMatchLine >= lineStart && freeMatchLine <= lineEnd;
    if (touchedMatchLine === null) {
        return hasFreeMatch ? freeMatchLine : visualIndex;
    }
    if (!hasFreeMatch || (touchedMatchLine - freeMatchLine) * scanDirection <= 0) {
        return touchedMatchIndex;
    }
    return freeMatchLine;
}
