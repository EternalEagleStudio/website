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
    get countCellsPastEdge () {
        return countCellsPastEdge;
    },
    get getCopyDownEndRow () {
        return getCopyDownEndRow;
    },
    get getDistanceOutsideRange () {
        return getDistanceOutsideRange;
    },
    get getDragDirectionAndRange () {
        return getDragDirectionAndRange;
    },
    get resolveDragDirection () {
        return resolveDragDirection;
    }
});
function getDragDirectionAndRange(startSelection, endSelection, cellCoordsFactory) {
    let startOfDragCoords;
    let endOfDragCoords;
    let directionOfDrag;
    if (endSelection[0] === startSelection[0] && endSelection[1] < startSelection[1]) {
        directionOfDrag = 'left';
        startOfDragCoords = cellCoordsFactory(endSelection[0], endSelection[1]);
        endOfDragCoords = cellCoordsFactory(endSelection[2], startSelection[1] - 1);
    } else if (endSelection[2] === startSelection[2] && endSelection[0] === startSelection[0] && endSelection[3] > startSelection[3]) {
        directionOfDrag = 'right';
        startOfDragCoords = cellCoordsFactory(endSelection[0], startSelection[3] + 1);
        endOfDragCoords = cellCoordsFactory(endSelection[2], endSelection[3]);
    } else if (endSelection[0] < startSelection[0] && endSelection[1] === startSelection[1]) {
        directionOfDrag = 'up';
        startOfDragCoords = cellCoordsFactory(endSelection[0], endSelection[1]);
        endOfDragCoords = cellCoordsFactory(startSelection[0] - 1, endSelection[3]);
    } else if (endSelection[2] > startSelection[2] && endSelection[1] === startSelection[1]) {
        directionOfDrag = 'down';
        startOfDragCoords = cellCoordsFactory(startSelection[2] + 1, endSelection[1]);
        endOfDragCoords = cellCoordsFactory(endSelection[2], endSelection[3]);
    }
    if (startOfDragCoords) {
        startOfDragCoords.normalize();
    }
    if (endOfDragCoords) {
        endOfDragCoords.normalize();
    }
    return {
        directionOfDrag,
        startOfDragCoords,
        endOfDragCoords
    };
}
function getDistanceOutsideRange(index, start, end) {
    if (index < start) {
        return start - index;
    }
    if (index > end) {
        return index - end;
    }
    return 0;
}
function resolveDragDirection(currentDirection, rowDistance, columnDistance, allowedDirections) {
    if (rowDistance === 0 && columnDistance === 0) {
        return null;
    }
    const canFillVertically = allowedDirections.includes('vertical');
    const canFillHorizontally = allowedDirections.includes('horizontal');
    if (currentDirection === 'vertical' && rowDistance === 0) {
        return canFillHorizontally ? 'horizontal' : currentDirection;
    }
    if (currentDirection === 'horizontal' && columnDistance === 0) {
        return canFillVertically ? 'vertical' : currentDirection;
    }
    if (currentDirection !== null) {
        return currentDirection;
    }
    const verticalDistance = canFillVertically ? rowDistance : 0;
    const horizontalDistance = canFillHorizontally ? columnDistance : 0;
    if (verticalDistance > 0 && verticalDistance >= horizontalDistance) {
        return 'vertical';
    }
    if (horizontalDistance > 0) {
        return 'horizontal';
    }
    return null;
}
function countCellsPastEdge(pixelsPastEdge, cellSize) {
    if (pixelsPastEdge <= 0) {
        return 0;
    }
    if (!(cellSize > 0)) {
        return 1;
    }
    return Math.ceil(pixelsPastEdge / cellSize);
}
function getCopyDownEndRow(readers, selection, rowCount) {
    const { endRow, startColumn, endColumn, startGuideColumn = startColumn - 1, endGuideColumn = endColumn + 1 } = selection;
    const { isFilledColumnEmpty, isGuideColumnEmpty, isRowHidden } = readers;
    let guideColumn = null;
    let lastRow = null;
    for(let row = endRow + 1; row < rowCount; row++){
        for(let column = startColumn; column <= endColumn; column++){
            if (!isFilledColumnEmpty(row, column)) {
                return lastRow;
            }
        }
        if (isRowHidden(row)) {
            continue;
        }
        if (guideColumn === null) {
            guideColumn = isGuideColumnEmpty(row, startGuideColumn) ? endGuideColumn : startGuideColumn;
        }
        if (isGuideColumnEmpty(row, guideColumn)) {
            return lastRow;
        }
        lastRow = row;
    }
    return lastRow;
}
