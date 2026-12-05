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
    get getEditorAnchorHeight () {
        return getEditorAnchorHeight;
    },
    get getEditorAnchorWidth () {
        return getEditorAnchorWidth;
    },
    get getSelectionBorderOverhang () {
        return getSelectionBorderOverhang;
    },
    get hasCommentAtCell () {
        return hasCommentAtCell;
    },
    get hasCommentInMeta () {
        return hasCommentInMeta;
    }
});
const _element = require("../../helpers/dom/element");
const _constants = require("./constants");
function getEditorAnchorWidth(metaColspan, TD, renderableColumnWidth) {
    if (metaColspan > 1) {
        return (0, _element.outerWidth)(TD);
    }
    return renderableColumnWidth;
}
function getEditorAnchorHeight(rowspan, cellHeight) {
    if (rowspan > 1 && cellHeight > 0) {
        return cellHeight;
    }
    return undefined;
}
function getSelectionBorderOverhang(TD, maxOverhang) {
    // The borders of a table sit in one holder, next to its `table` in the spreader. The focus highlight is the
    // only `current` border, and its corner handle is not part of its edge.
    const edges = TD.closest('.wtSpreader')?.querySelector(':scope > .htBorders')?.querySelectorAll('.wtBorder.current:not(.corner)');
    if (!edges || edges.length === 0) {
        return 0;
    }
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    edges.forEach((edge)=>{
        const rect = edge.getBoundingClientRect();
        // A hidden edge has no box.
        if (rect.width > 0 && rect.height > 0) {
            left = Math.min(left, rect.left);
            top = Math.min(top, rect.top);
            right = Math.max(right, rect.right);
            bottom = Math.max(bottom, rect.bottom);
        }
    });
    const cell = TD.getBoundingClientRect();
    const centerX = cell.left + cell.width / 2;
    const centerY = cell.top + cell.height / 2;
    // The border of another cell (or of none) is not this cell's.
    if (centerX < left || centerX > right || centerY < top || centerY > bottom) {
        return 0;
    }
    return Math.min(Math.max(cell.top - top, 0), maxOverhang);
}
function hasCommentInMeta(cellMeta) {
    return !cellMeta.hidden && !!cellMeta[_constants.META_COMMENT]?.[_constants.META_COMMENT_VALUE];
}
function hasCommentAtCell(hot, row, col) {
    return hasCommentInMeta(hot.getCellMetaTransient(row, col));
}
