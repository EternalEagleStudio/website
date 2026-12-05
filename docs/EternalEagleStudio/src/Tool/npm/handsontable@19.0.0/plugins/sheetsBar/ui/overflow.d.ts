/**
 * The class an arrow wears when it has run out of strip in its direction. It is the source of
 * truth for the disabled state — `aria-disabled` only mirrors it, and only while the `ariaTags`
 * setting keeps ARIA on — so `isArrowEnabled()` and the bar's focus walk read this class.
 *
 * @type {string}
 */
export declare const DISABLED_CLASS = "ht-sheets-bar__button--disabled";
/**
 * The class the bar wears once the strip has scrolled away from its start. The stylesheet
 * draws a divider between the fixed controls and the tabs sliding under them, the way Google
 * Sheets marks the same state. It lives on the bar, not the strip: painted on the scroll
 * container itself, the tabs' opaque backgrounds cover it.
 *
 * @type {string}
 */
export declare const SCROLLED_CLASS = "ht-sheets-bar--strip-scrolled";
/**
 * The class the bar wears while tabs still continue past the strip's end. The stylesheet keys
 * the paging cluster's divider off it, so the rule fades once the strip is scrolled all the
 * way — a divider next to nothing would claim there is more to scroll to.
 *
 * @type {string}
 */
export declare const MORE_END_CLASS = "ht-sheets-bar--strip-more-end";
/**
 * Watches the tab strip for horizontal overflow and drives the paging arrows.
 * The strip itself scrolls with a hidden scrollbar; the arrows appear only while
 * `scrollWidth > clientWidth` and the `paging` setting is enabled, and each one is disabled
 * once the strip has no more room to give in its direction.
 */
export declare class OverflowController {
    #private;
    /**
     * Wires the controller to the strip and arrow elements.
     */
    constructor({ strip, pagingSection, pagePrev, pageNext, pagingEnabled, isRtl, ariaTags, onResize }: {
        strip: HTMLElement;
        pagingSection: HTMLElement;
        pagePrev: HTMLButtonElement;
        pageNext: HTMLButtonElement;
        pagingEnabled: boolean;
        isRtl: boolean;
        ariaTags: boolean;
        onResize?: () => void;
    });
    /**
     * Whether an arrow has strip left to scroll.
     *
     * @param {HTMLButtonElement} arrow The arrow to test.
     * @returns {boolean} `true` when a press would move the strip.
     */
    isArrowEnabled(arrow: HTMLButtonElement): boolean;
    /**
     * Starts observing the strip for size and content changes. The observer's refresh is
     * deferred to the next animation frame: `refresh()` toggles the paging section, which
     * changes the observed strip's own width in the same flex row — a synchronous write to
     * observed geometry from inside the observer's callback (the same reason
     * StretchColumns defers its ResizeObserver work).
     */
    attach(): void;
    /**
     * Recomputes arrow visibility from the current overflow state, and whether each arrow still
     * has strip left to scroll.
     *
     * Overflow is measured against the width the strip would have with the paging section
     * hidden. The arrows take their room from the strip itself, so measuring the shrunken strip
     * would keep them shown once tabs fit again without them — a state they could never leave.
     */
    refresh(): void;
    /**
     * Stops observing.
     */
    destroy(): void;
}
