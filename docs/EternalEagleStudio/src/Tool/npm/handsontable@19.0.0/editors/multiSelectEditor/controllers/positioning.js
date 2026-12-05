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
    get getDropdownInlineSpace () {
        return getDropdownInlineSpace;
    },
    get getFlippedInlineStartOffset () {
        return getFlippedInlineStartOffset;
    },
    get shouldFlipDropdownHorizontally () {
        return shouldFlipDropdownHorizontally;
    }
});
function shouldFlipDropdownHorizontally(dropdownWidth, spaceInlineStart, spaceInlineEnd) {
    return dropdownWidth > spaceInlineEnd && spaceInlineStart > spaceInlineEnd;
}
function getFlippedInlineStartOffset(start, dropdownWidth, cellWidth) {
    return start - (dropdownWidth - cellWidth);
}
function getDropdownInlineSpace(cellRect, workspaceWidth, windowScroll) {
    let spaceInlineStart = cellRect.start + cellRect.width;
    let resolvedWorkspaceWidth = workspaceWidth;
    if (windowScroll) {
        spaceInlineStart = Math.max(spaceInlineStart + windowScroll.inlineStartOffset, 0);
        resolvedWorkspaceWidth = windowScroll.viewportWidth;
    }
    return {
        spaceInlineStart,
        spaceInlineEnd: resolvedWorkspaceWidth - spaceInlineStart + cellRect.width
    };
}
