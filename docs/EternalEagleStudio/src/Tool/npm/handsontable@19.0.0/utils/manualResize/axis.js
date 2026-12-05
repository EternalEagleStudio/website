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
    get COLUMN_RESIZE_AXIS () {
        return COLUMN_RESIZE_AXIS;
    },
    get ROW_RESIZE_AXIS () {
        return ROW_RESIZE_AXIS;
    }
});
const _element = require("../../helpers/dom/element");
/**
 * Checks whether a header is rendered by the top inline-end corner overlay (the headers of the frozen
 * end columns).
 *
 * @param {HotInstance} hot The Handsontable instance.
 * @param {HTMLElement} header The header element.
 * @returns {boolean}
 */ function isInTopInlineEndCorner(hot, header) {
    return hot.view._wt.wtOverlays.topInlineEndCornerOverlay.clone?.wtTable.holder.contains(header) === true;
}
const ROW_RESIZE_AXIS = {
    orientation: 'vertical',
    handleClassName: 'manualRowResizer',
    guideClassName: 'manualRowResizerGuide',
    beforeResizeHook: 'beforeRowResize',
    afterResizeHook: 'afterRowResize',
    operationName: 'resize_row',
    operationSource: 'manualRowResize.resize_row',
    getIndexMapper (hot) {
        return hot.rowIndexMapper;
    },
    getCoordsIndex (coords) {
        return coords.row;
    },
    isSelectedByHeader (hot) {
        return hot.selection.isSelectedByRowHeader();
    },
    isHeaderElement (hot, element) {
        const tbody = (0, _element.closest)(element, [
            'TBODY'
        ], hot.rootElement);
        const { inlineStartOverlay, topInlineStartCornerOverlay, bottomInlineStartCornerOverlay } = hot.view._wt.wtOverlays;
        return [
            inlineStartOverlay.clone?.wtTable.TBODY,
            topInlineStartCornerOverlay.clone?.wtTable.TBODY,
            bottomInlineStartCornerOverlay.clone?.wtTable.TBODY
        ].includes(tbody);
    },
    canResizeHeader () {
        return true;
    },
    getHeaderPosition (hot, header, coords) {
        const { view } = hot;
        const { _wt: wt } = view;
        const row = coords.row ?? 0;
        const column = coords.col ?? 0;
        // Read "fixedRowsTop" and "fixedRowsBottom" through the Walkontable as in that context, the fixed
        // rows are modified (reduced by the number of hidden rows) by TableView module.
        const fixedRowTop = row < wt.getSetting('fixedRowsTop');
        const fixedRowBottom = row >= view.countNotHiddenRowIndexes(0, 1) - wt.getSetting('fixedRowsBottom');
        let position;
        if (fixedRowTop) {
            position = wt.wtOverlays.topInlineStartCornerOverlay.getRelativeCellPosition(header, row, column);
        } else if (fixedRowBottom) {
            position = wt.wtOverlays.bottomInlineStartCornerOverlay.getRelativeCellPosition(header, row, column);
        }
        // If the TH is not a child of the top-left/bottom-left overlay, recalculate using
        // the left overlay – as this overlay contains the rest of the headers.
        if (!position) {
            position = wt.wtOverlays.inlineStartOverlay.getRelativeCellPosition(header, row, column);
        }
        return position;
    },
    getHookSize (hot, row, newSize) {
        // A declared row height is a minimum, not a target, so a row renders taller than the dragged size
        // when its content needs it – and the hooks report what renders.
        // TODO: this should utilize `hot.getRowHeight` after it's fixed and working properly.
        const walkontableHeight = hot.view._wt.wtTable.getRowHeight(row);
        if (walkontableHeight !== undefined && newSize !== null && newSize < walkontableHeight) {
            return walkontableHeight;
        }
        return newSize;
    }
};
const COLUMN_RESIZE_AXIS = {
    orientation: 'horizontal',
    handleClassName: 'manualColumnResizer',
    guideClassName: 'manualColumnResizerGuide',
    beforeResizeHook: 'beforeColumnResize',
    afterResizeHook: 'afterColumnResize',
    operationName: 'resize_column',
    operationSource: 'manualColumnResize.resize_column',
    getIndexMapper (hot) {
        return hot.columnIndexMapper;
    },
    getCoordsIndex (coords) {
        return coords.col;
    },
    isSelectedByHeader (hot) {
        return hot.selection.isSelectedByColumnHeader();
    },
    isHeaderElement (hot, element) {
        const thead = (0, _element.closest)(element, [
            'THEAD'
        ], hot.rootElement);
        const { topOverlay, topInlineStartCornerOverlay, topInlineEndCornerOverlay } = hot.view._wt.wtOverlays;
        return [
            topOverlay.clone.wtTable.THEAD,
            topInlineStartCornerOverlay.clone.wtTable.THEAD,
            topInlineEndCornerOverlay.clone?.wtTable.THEAD
        ].includes(thead);
    },
    isAnchoredAtInlineEnd (hot, header) {
        // The clone sits at the inline-end edge only while the columns overflow the holder. When they
        // do not fill it, the end columns rest against the last column, the grid has no edge to anchor
        // to, and the header keeps its inline-start edge as every other header does.
        return isInTopInlineEndCorner(hot, header) && hot.view._wt.wtViewport.hasHorizontalScroll();
    },
    getFreezeLineOverlap (hot, header) {
        // The first header of the band is the first cell of its row in the end corner, which renders no row header.
        return isInTopInlineEndCorner(hot, header) && header.previousElementSibling === null ? hot.view._wt.wtOverlays.inlineEndOverlay.getFreezeLineOverlap() : 0;
    },
    getEndBandEdgeShift (hot) {
        return hot.view._wt.wtOverlays.inlineEndOverlay.getFreezeLineOverlap();
    },
    canResizeHeader (header) {
        // A header spanning several columns (nested headers) has no single column to resize.
        const colspan = header.getAttribute('colspan');
        return colspan === null || colspan === '1';
    },
    getHeaderPosition (hot, header, coords) {
        const { _wt: wt } = hot.view;
        const row = coords.row ?? 0;
        const column = coords.col ?? 0;
        // Read "fixedColumnsStart" through the Walkontable as in that context, the fixed columns
        // are modified (reduced by the number of hidden columns) by TableView module.
        const fixedColumn = column < wt.getSetting('fixedColumnsStart');
        let position;
        if (fixedColumn) {
            position = wt.wtOverlays.topInlineStartCornerOverlay.getRelativeCellPosition(header, row, column);
        } else if (isInTopInlineEndCorner(hot, header)) {
            // A header of the frozen end columns lives in the top inline-end corner overlay.
            position = wt.wtOverlays.topInlineEndCornerOverlay.getRelativeCellPosition(header, row, column);
        }
        // If the TH is not a child of the top-left overlay, recalculate using
        // the top overlay – as this overlay contains the rest of the headers.
        if (!position) {
            position = wt.wtOverlays.topOverlay.getRelativeCellPosition(header, row, column);
        }
        return position;
    },
    getHookSize (_hot, _column, newSize) {
        return newSize;
    }
};
