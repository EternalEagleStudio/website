/**
 * Pure rules deciding which overlay draws each edge-adjustment handle (`selectionHandles`) and each
 * `moveCells` move band of a selection, and which part of the selection the handles are centered on.
 *
 * A selection that crosses a frozen-pane line is drawn once per overlay, each slice clamped to what
 * that overlay renders. Every overlay evaluates these rules on identical inputs (the fixed-pane
 * settings, the raw corners, and the master's visible range snapshotted for the draw), so each handle
 * is claimed by exactly one overlay. A move band is drawn by every overlay its edge passes through,
 * and never by an overlay that only clamped the edge. Kept free of DOM and Walkontable state so the rules can be unit
 * tested table-driven; `Border` resolves the inputs and applies the result.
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
    get ADJUST_HANDLE_EDGES () {
        return ADJUST_HANDLE_EDGES;
    },
    get getAxisSegment () {
        return getAxisSegment;
    },
    get getCenterSegment () {
        return getCenterSegment;
    },
    get getHandleOwnership () {
        return getHandleOwnership;
    },
    get getHandlesSpan () {
        return getHandlesSpan;
    },
    get getMoveZoneOwnership () {
        return getMoveZoneOwnership;
    },
    get getOverlaySegment () {
        return getOverlaySegment;
    },
    get isTrackEdgeVisible () {
        return isTrackEdgeVisible;
    },
    get ownsCornerCell () {
        return ownsCornerCell;
    },
    get ownsEdgeOnOwnAxis () {
        return ownsEdgeOnOwnAxis;
    }
});
const _constants = require("../../overlay/constants");
const ADJUST_HANDLE_EDGES = [
    'top',
    'bottom',
    'start',
    'end'
];
function getOverlaySegment(overlayName, axis) {
    if (axis === 'column') {
        if ([
            _constants.CLONE_INLINE_START,
            _constants.CLONE_TOP_INLINE_START_CORNER,
            _constants.CLONE_BOTTOM_INLINE_START_CORNER
        ].includes(overlayName)) {
            return 'start';
        }
        return [
            _constants.CLONE_INLINE_END,
            _constants.CLONE_TOP_INLINE_END_CORNER,
            _constants.CLONE_BOTTOM_INLINE_END_CORNER
        ].includes(overlayName) ? 'end' : 'main';
    }
    if (overlayName === _constants.CLONE_TOP || overlayName === _constants.CLONE_TOP_INLINE_START_CORNER || overlayName === _constants.CLONE_TOP_INLINE_END_CORNER) {
        return 'start';
    }
    return overlayName === _constants.CLONE_BOTTOM || overlayName === _constants.CLONE_BOTTOM_INLINE_START_CORNER || overlayName === _constants.CLONE_BOTTOM_INLINE_END_CORNER ? 'end' : 'main';
}
function getAxisSegment(axis, index) {
    if (index < axis.main[0]) {
        return 'start';
    }
    return index > axis.main[1] ? 'end' : 'main';
}
/**
 * Tells whether an index lies inside an inclusive range. A range starting below 0 is empty.
 *
 * @param {number[]} range The `[from, to]` range.
 * @param {number} index The index to test.
 * @returns {boolean}
 */ function isInRange([from, to], index) {
    return from >= 0 && index >= from && index <= to;
}
function ownsCornerCell(layout, row, column) {
    return getAxisSegment(layout.row, Math.max(row, 0)) === layout.row.overlaySegment && getAxisSegment(layout.column, Math.max(column, 0)) === layout.column.overlaySegment;
}
function isTrackEdgeVisible(visible, index, side) {
    const { partial, full } = visible;
    if (!isInRange(partial, index)) {
        return false;
    }
    return side === 'start' ? index > partial[0] || index === full[0] : index < partial[1] || index === full[1];
}
function getCenterSegment(axis, from, to) {
    const [mainFrom, mainTo] = axis.main;
    const [firstVisible, lastVisible] = axis.visible.full;
    if (firstVisible >= 0 && Math.max(from, mainFrom, firstVisible) <= Math.min(to, mainTo, lastVisible)) {
        return 'main';
    }
    const fromSegment = getAxisSegment(axis, from);
    return fromSegment === 'main' ? getAxisSegment(axis, to) : fromSegment;
}
function ownsEdgeOnOwnAxis(axis, index, clampedIndex) {
    return clampedIndex === index && getAxisSegment(axis, index) === axis.overlaySegment;
}
function getHandleOwnership(layout, corners, clampedCorners) {
    const [fromRow, fromColumn, toRow, toColumn] = corners;
    const [clampedFromRow, clampedFromColumn, clampedToRow, clampedToColumn] = clampedCorners;
    const { row, column } = layout;
    const ownsRowCenter = row.overlaySegment === getCenterSegment(row, fromRow, toRow);
    const ownsColumnCenter = column.overlaySegment === getCenterSegment(column, fromColumn, toColumn);
    const ownsEdge = (axis, index, clampedIndex, side)=>ownsEdgeOnOwnAxis(axis, index, clampedIndex) && (axis.overlaySegment !== 'main' || isTrackEdgeVisible(axis.visible, index, side));
    return {
        top: ownsColumnCenter && ownsEdge(row, fromRow, clampedFromRow, 'start'),
        bottom: ownsColumnCenter && ownsEdge(row, toRow, clampedToRow, 'end'),
        start: ownsRowCenter && ownsEdge(column, fromColumn, clampedFromColumn, 'start'),
        end: ownsRowCenter && ownsEdge(column, toColumn, clampedToColumn, 'end')
    };
}
function getMoveZoneOwnership(layout, corners, clampedCorners) {
    const [fromRow, fromColumn, toRow, toColumn] = corners;
    const [clampedFromRow, clampedFromColumn, clampedToRow, clampedToColumn] = clampedCorners;
    const { row, column } = layout;
    return {
        top: ownsEdgeOnOwnAxis(row, fromRow, clampedFromRow),
        bottom: ownsEdgeOnOwnAxis(row, toRow, clampedToRow),
        start: ownsEdgeOnOwnAxis(column, fromColumn, clampedFromColumn),
        end: ownsEdgeOnOwnAxis(column, toColumn, clampedToColumn)
    };
}
function getHandlesSpan(axis, from, to) {
    const { main, total, overlaySegment, visible } = axis;
    if (overlaySegment === 'start') {
        return [
            Math.max(from, 0),
            Math.min(to, main[0] - 1)
        ];
    }
    if (overlaySegment === 'end') {
        return [
            Math.max(from, main[1] + 1),
            Math.min(to, total - 1)
        ];
    }
    const segmentFrom = Math.max(from, main[0]);
    const segmentTo = Math.min(to, main[1]);
    for (const range of [
        visible.full,
        visible.partial
    ]){
        const spanFrom = Math.max(segmentFrom, range[0]);
        const spanTo = Math.min(segmentTo, range[1]);
        if (range[0] >= 0 && spanFrom <= spanTo) {
            return [
                spanFrom,
                spanTo
            ];
        }
    }
    return [
        segmentFrom,
        segmentTo
    ];
}
