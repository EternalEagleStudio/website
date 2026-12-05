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
    get areMergesOverlapping () {
        return areMergesOverlapping;
    },
    get getFirstRenderedColumnOfOverlay () {
        return getFirstRenderedColumnOfOverlay;
    },
    get getFirstRenderedRowOfOverlay () {
        return getFirstRenderedRowOfOverlay;
    },
    get getFirstRowOfActiveBottomOverlay () {
        return getFirstRowOfActiveBottomOverlay;
    },
    get getFrozenColumnBandOfOverlay () {
        return getFrozenColumnBandOfOverlay;
    },
    get getLastRenderedColumnOfOverlay () {
        return getLastRenderedColumnOfOverlay;
    },
    get isEndColumnOverlay () {
        return isEndColumnOverlay;
    },
    get sumBlockWidthsOutsideBand () {
        return sumBlockWidthsOutsideBand;
    },
    get sumCellsHeights () {
        return sumCellsHeights;
    },
    get toMergeAreaKey () {
        return toMergeAreaKey;
    }
});
function areMergesOverlapping(left, right) {
    return left.row < right.row + right.rowspan && right.row < left.row + left.rowspan && left.col < right.col + right.colspan && right.col < left.col + left.colspan;
}
function toMergeAreaKey({ row, col, rowspan, colspan }) {
    return `${row},${col},${rowspan},${colspan}`;
}
const BOTTOM_ROW_OVERLAYS = [
    'bottom',
    'bottom_inline_start_corner',
    'bottom_inline_end_corner'
];
function getFirstRowOfActiveBottomOverlay(hotInstance) {
    const overlayName = hotInstance.view.getActiveOverlayName();
    if (!BOTTOM_ROW_OVERLAYS.includes(overlayName)) {
        return null;
    }
    const overlay = hotInstance.view.getOverlayByName(overlayName);
    const firstRenderableRow = overlay?.clone?.wtTable.getFirstRenderedRow();
    if (firstRenderableRow === undefined || firstRenderableRow < 0) {
        return null;
    }
    return hotInstance.rowIndexMapper.getVisualFromRenderableIndex(firstRenderableRow);
}
function sumCellsHeights(hotInstance, row, rowspan) {
    const { rowIndexMapper, stylesHandler } = hotInstance;
    let height = 0;
    for(let i = row; i < row + rowspan; i++){
        if (!rowIndexMapper.isHidden(i)) {
            height += hotInstance.getRowHeight(i) ?? stylesHandler.getDefaultRowHeight(i);
        }
    }
    return height;
}
const TOP_ROW_OVERLAYS = [
    'top',
    'top_inline_start_corner',
    'top_inline_end_corner'
];
const START_COLUMN_OVERLAYS = [
    'inline_start',
    'top_inline_start_corner',
    'bottom_inline_start_corner'
];
const END_COLUMN_OVERLAYS = [
    'inline_end',
    'top_inline_end_corner',
    'bottom_inline_end_corner'
];
function isEndColumnOverlay(overlayName) {
    return END_COLUMN_OVERLAYS.includes(overlayName);
}
function getFirstRenderedRowOfOverlay(hotInstance, overlayName) {
    return TOP_ROW_OVERLAYS.includes(overlayName) ? 0 : hotInstance.getFirstRenderedVisibleRow();
}
function getFirstRenderedColumnOfOverlay(hotInstance, overlayName) {
    if (START_COLUMN_OVERLAYS.includes(overlayName)) {
        return 0;
    }
    if (END_COLUMN_OVERLAYS.includes(overlayName)) {
        const renderableColumn = hotInstance.view?._wt?.wtOverlays?.inlineEndOverlay?.clone?.wtTable?.getFirstRenderedColumn();
        if (typeof renderableColumn === 'number' && renderableColumn >= 0) {
            const { columnIndexMapper } = hotInstance;
            const visualColumn = columnIndexMapper.getVisualFromRenderableIndex(renderableColumn);
            const nearestColumn = visualColumn === null ? null : columnIndexMapper.getNearestNotHiddenIndex(visualColumn, 1);
            if (nearestColumn !== null) {
                return nearestColumn;
            }
        }
    }
    return hotInstance.getFirstRenderedVisibleColumn();
}
function getLastRenderedColumnOfOverlay(hotInstance, overlayName) {
    if (END_COLUMN_OVERLAYS.includes(overlayName)) {
        const renderableColumn = hotInstance.view?._wt?.wtOverlays?.inlineEndOverlay?.clone?.wtTable?.getLastRenderedColumn();
        if (typeof renderableColumn === 'number' && renderableColumn >= 0) {
            const { columnIndexMapper } = hotInstance;
            const visualColumn = columnIndexMapper.getVisualFromRenderableIndex(renderableColumn);
            if (visualColumn !== null) {
                return visualColumn;
            }
        }
    }
    return hotInstance.getLastRenderedVisibleColumn();
}
function getFrozenColumnBandOfOverlay(hotInstance, overlayName) {
    if (START_COLUMN_OVERLAYS.includes(overlayName)) {
        return [
            0,
            hotInstance.view.countNotHiddenFixedColumnsStart() - 1
        ];
    }
    if (END_COLUMN_OVERLAYS.includes(overlayName)) {
        const firstColumn = hotInstance.columnIndexMapper.getRenderableFromVisualIndex(getFirstRenderedColumnOfOverlay(hotInstance, overlayName));
        return firstColumn === null ? null : [
            firstColumn,
            Infinity
        ];
    }
    return null;
}
function sumBlockWidthsOutsideBand(blockStart, blockEnd, [bandStart, bandEnd], getWidth) {
    let before = 0;
    let after = 0;
    for(let column = blockStart; column <= Math.min(blockEnd, bandStart - 1); column++){
        before += getWidth(column);
    }
    for(let column = Math.max(blockStart, bandEnd + 1); column <= blockEnd; column++){
        after += getWidth(column);
    }
    return {
        before,
        after
    };
}
