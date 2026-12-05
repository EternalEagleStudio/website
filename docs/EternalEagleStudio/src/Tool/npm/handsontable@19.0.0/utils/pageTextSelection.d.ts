/**
 * Marks a press so that `TableView` keeps the page's text selection for it.
 *
 * @param {Event} event The press event.
 */
export declare function keepPageTextSelection(event: Event): void;
/**
 * Checks whether a press was marked by `keepPageTextSelection()`.
 *
 * @param {Event} event The press event.
 * @returns {boolean}
 */
export declare function isPageTextSelectionKept(event: Event): boolean;
