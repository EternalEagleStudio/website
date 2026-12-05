/**
 * Returns `true` when the dropdown should open toward the inline start.
 *
 * Matches `HandsontableEditor`: the list does not fit in the remaining
 * inline-end space, and the inline-start side of the cell has more room.
 * The start side does not have to fit the list — a leftover overhang is the
 * same tradeoff autocomplete and dropdown already make.
 *
 * @param {number} dropdownWidth Pixel width of the dropdown box, including padding and border.
 * @param {number} spaceInlineStart Space from the workspace inline start to the cell's inline end.
 * @param {number} spaceInlineEnd Space from the cell's inline start to the workspace inline end.
 * @returns {boolean}
 */ export function shouldFlipDropdownHorizontally(dropdownWidth, spaceInlineStart, spaceInlineEnd) {
    return dropdownWidth > spaceInlineEnd && spaceInlineStart > spaceInlineEnd;
}
/**
 * Returns the inline-start offset that aligns the dropdown's inline end with the cell's inline end.
 *
 * @param {number} start Inline-start position of the edited cell.
 * @param {number} dropdownWidth Pixel width of the dropdown box.
 * @param {number} cellWidth Pixel width of the edited cell.
 * @returns {number}
 */ export function getFlippedInlineStartOffset(start, dropdownWidth, cellWidth) {
    return start - (dropdownWidth - cellWidth);
}
/**
 * Calculates the remaining inline-start and inline-end space around the edited cell.
 *
 * Uses the same workspace / window-scroll split as
 * `HandsontableEditor.flipDropdownHorizontallyIfNeeded()`. The cell box is an
 * argument so `refreshDimensions()` can reuse one `getEditedCellRect()` read.
 *
 * @param {object} cellRect Edited-cell start and width from `getEditedCellRect()`.
 * @param {number} cellRect.start Inline-start position of the cell.
 * @param {number} cellRect.width Pixel width of the cell.
 * @param {number} workspaceWidth Width of the grid workspace in pixels.
 * @param {object} [windowScroll] Viewport metrics when the table scrolls with the window.
 * @param {number} [windowScroll.inlineStartOffset] Distance from the viewport's inline-start edge to the grid's.
 * @param {number} [windowScroll.viewportWidth] Viewport width used as the workspace when window-scrolled.
 * @returns {object} Remaining inline-start and inline-end space in pixels.
 */ export function getDropdownInlineSpace(cellRect, workspaceWidth, windowScroll) {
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
