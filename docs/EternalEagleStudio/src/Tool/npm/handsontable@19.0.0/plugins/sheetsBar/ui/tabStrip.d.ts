import type EventManager from '../../../eventManager';
import type { SheetDescriptor } from '../sheetModel';
import type { IconSlotSync } from '../../../themes/engine/icons';
/**
 * A slide of the tabs to new places: where each tab started, by sheet id, in the strip's
 * unscrolled layout coordinates, the end of the slide on the strip window's `performance` clock,
 * and the sheet whose tab leads it.
 */
export interface TabSlide {
    /**
     * Each tab's left edge before the slide, by sheet id, in pixels.
     */
    from: Map<number, number>;
    /**
     * The end of the slide on the strip window's `performance` clock, in milliseconds.
     */
    endsAt: number;
    /**
     * The sheet whose tab leads the slide, or `-1` for none.
     */
    leadId: number;
}
/**
 * A tab's horizontal box inside the strip, in the strip's unscrolled layout coordinates.
 */
export interface TabBox {
    /**
     * The distance from the strip's left padding edge, in pixels.
     */
    left: number;
    /**
     * The width, in pixels.
     */
    width: number;
}
/**
 * The motion a strip hands over to the strip that replaces it: the running marker slide, and the
 * tabs still sliding in.
 */
export interface TabStripMotion {
    /**
     * The marker's on-screen box and the end of its slide on the strip window's `performance`
     * clock, or `null` when no slide runs.
     */
    indicator: {
        box: TabBox;
        endsAt: number;
    } | null;
    /**
     * The tabs sliding in: the sheet id, the entrance's start on the `performance` clock, and its
     * length, both in milliseconds.
     */
    entering: Array<{
        id: number;
        start: number;
        duration: number;
    }>;
    /**
     * The tabs sliding to new places after a sheet moved, from where they are on screen, or `null`
     * when no slide runs.
     */
    slide: TabSlide | null;
    /**
     * The copies of removed tabs still leaving the strip: the element, the exit's start on the
     * `performance` clock, and its length, both in milliseconds.
     */
    leaving: Array<{
        element: HTMLElement;
        start: number;
        duration: number;
    }>;
}
/**
 * What the strip needs from the plugin to render.
 */
export interface TabStripOptions {
    /**
     * The strip host element (owned by SheetsBarUI).
     */
    host: HTMLElement;
    /**
     * The bar element, which wears the dragging class for the length of a drag.
     */
    dragRoot: HTMLElement;
    /**
     * The plugin's event manager, for the document-level listeners a drag installs.
     */
    eventManager: EventManager;
    /**
     * Phrase translation callback.
     */
    translate: (key: string, args?: unknown) => string;
    /**
     * Whether the grid emits ARIA attributes (`ariaTags` setting).
     */
    ariaTags: boolean;
    /**
     * Whether the grid runs right-to-left, which mirrors the arrow keys.
     */
    isRtl: boolean;
    /**
     * Keeps one icon slot of a container in step with the theme (`syncIcon()` bound to the grid).
     * Injected so the strip stays decoupled from the theme engine.
     */
    syncIcon: IconSlotSync;
    /**
     * The grid's window, whose `setTimeout()` ends the strip's motion. The strip clears every
     * pending timeout itself (`destroy()` and the `finish*()` methods), so none is registered on
     * the grid, where a cleared handle would stay listed for the grid's whole life.
     */
    rootWindow: Window;
    /**
     * Starts the `id` of each tab label, so the grid can be named after the label of the sheet it
     * shows (`aria-labelledby`). Unique per grid.
     */
    labelIdPrefix: string;
    /**
     * Returns the name a tab shows once its rename commits the given draft: the draft when the commit
     * accepts it, the current name when it refuses it. The rename input is sized by it. Without it, a blank
     * draft keeps the current name and any other draft is taken as accepted.
     */
    committedLabel?: (id: number, draft: string) => string;
}
/**
 * Renders the sheet tabs and the inline-rename input. Reports interactions through
 * local hooks; holds no sheet state of its own.
 *
 * The keyboard is left to the plugin's shortcut context: this class exposes what a key does
 * ({@link activateFocusedTab}, {@link focusRelativeTab}, {@link abortDrag}) and the plugin
 * binds the keys, the way every other plugin with a focusable UI does.
 */
export declare class TabStrip {
    #private;
    /**
     * Registers a callback for a local hook.
     */
    addLocalHook: (hookName: string, callback: Function) => TabStrip;
    /**
     * Runs callbacks of a local hook.
     */
    runLocalHooks: (...args: unknown[]) => void;
    /**
     * Clears local hooks.
     */
    clearLocalHooks: () => void;
    /**
     * Binds the strip to its host element.
     */
    constructor(options: TabStripOptions);
    /**
     * Brings the tabs in step with the sheet descriptors. A tab whose sheet is still in the strip
     * is kept and updated in place; only the tabs of new sheets are built, and a kept tab is moved
     * only when its place changed. A press that has not become a drag (a touch press timing its hold
     * included) survives a repaint that keeps its tab where it was, and is canceled otherwise; a drag
     * in progress is always canceled, because its tabs are out of their places. An open rename
     * survives too: its tab is never moved, the others move around it, and it is canceled, silently,
     * only when its sheet is gone. Sheet names render via `textContent` only (XSS-safe).
     *
     * @param {object[]} sheets The sheets in tab order.
     */
    render(sheets: SheetDescriptor[]): void;
    /**
     * Returns the box the active tab marker occupies now: the sliding marker's on-screen position
     * while a slide runs, otherwise the active tab's layout box. `offsetLeft` and `offsetWidth`
     * ignore transforms, so a drag FLIP in flight cannot skew the reading.
     */
    captureActiveTabBox(): TabBox | null;
    /**
     * Slides the active tab marker from a box to the active tab. The element starts at `from`,
     * then transitions to the active tab over `durationMs`, and is removed after that time, when
     * the active tab's own styling takes over.
     */
    slideIndicator(from: TabBox, durationMs: number): void;
    /**
     * Hands the running marker slide and tab entrances over to a strip that replaces this one, and
     * forgets them here without ending them. The marker element goes with this strip's tabs.
     */
    releaseMotion(): TabStripMotion;
    /**
     * Continues the motion another strip handed over through `releaseMotion()`: the marker slides
     * on from where it was on screen to the active tab in the time its slide had left, and every
     * tab still sliding in resumes at the point its entrance reached. Called once the tabs are
     * rendered.
     */
    resumeMotion(motion: TabStripMotion): void;
    /**
     * Builds a copy of a sheet's tab as it stands now, at its layout box, for `slideTabOut()` to
     * fade out once the tab is gone. The copy is decoration: hidden from assistive technology,
     * inert, and out of every tab query. Answers `null` when the sheet has no tab.
     */
    captureLeavingTab(id: number): HTMLElement | null;
    /**
     * Fades a copy `captureLeavingTab()` built out of the strip, toward the inline start, over
     * `durationMs`, and removes it after that time. A zero duration places nothing.
     */
    slideTabOut(ghost: HTMLElement, durationMs: number): void;
    /**
     * Removes every copy of a removed tab still leaving the strip at once. A no-op when none is.
     */
    finishLeaving(): void;
    /**
     * Returns where every tab stands now, by sheet id: its layout left edge, plus the part of a
     * running slide it has not travelled yet. `offsetLeft` ignores transforms, so an entrance or a
     * drag in flight cannot skew the reading.
     */
    captureTabPositions(): Map<number, number>;
    /**
     * Slides every tab from the position `captureTabPositions()` recorded before a repaint to its
     * place now, over `durationMs`. The tab of `leadId` passes over the tabs it trades places with,
     * and an active tab carries its own marker along. A zero duration slides nothing.
     */
    slideTabs(from: Map<number, number>, durationMs: number, leadId?: number): void;
    /**
     * Sets whether the tabs a drag pushes aside slide to their new places, the way a move slides
     * them. When off, the drag displacement is instant. A running move slide keeps its own
     * duration until it ends.
     */
    setDragSlide(enabled: boolean): void;
    /**
     * Ends the running slide of the tabs at once, leaving each tab in its place. A no-op when no
     * slide runs.
     */
    finishSlide(): void;
    /**
     * Ends the running slide at once: the marker element goes, and the active tab shows its own
     * styling again. A no-op when no slide runs.
     */
    finishIndicator(): void;
    /**
     * Slides the tab of a newly created sheet into the strip over `durationMs`. A repaint within
     * that time keeps the tab sliding; a tab built again (a rename that ended) resumes the slide at
     * the point it has reached. A zero duration marks nothing.
     */
    markEntering(id: number, durationMs: number): void;
    /**
     * Ends every running tab entrance at once, leaving each tab in its resting place. A no-op when
     * no tab is sliding in.
     */
    finishEntrances(): void;
    /**
     * Returns the `id` of the active tab's label, which names the grid while the sheet is shown.
     *
     * @returns {string|null} The id, or `null` when no tab is active.
     */
    getActiveLabelId(): string | null;
    /**
     * Returns the element that holds the active tab's label `id`: the label, or, while the tab is
     * renamed, the hidden span that keeps the saved name (`startRename()`).
     *
     * @returns {HTMLElement|null} The element, or `null` when no tab is active or its tab holds none.
     */
    getActiveLabelElement(): HTMLElement | null;
    /**
     * Runs the activation of the tab that holds the focus: on an inactive sheet it moves there,
     * on the active one it opens the sheet's menu. Bound to <kbd>Enter</kbd> and <kbd>Space</kbd>
     * by the plugin, so a tab answers the keys its `button` role promises.
     *
     * @returns {boolean} `true` when a tab held the focus and was activated.
     */
    activateFocusedTab(): boolean;
    /**
     * Moves the focus along the strip from the tab that holds it. Bound to the arrow, Home and
     * End keys by the plugin. The arrows follow the reading direction: under RTL the next tab is
     * the one to the left. The strip reveals the tab itself, before the focus moves: the browser's focus
     * scroll leaves a tab that is partly in view where it is, and the bar's own reveal, which runs on the
     * focus, must measure the tab where the strip put it.
     *
     * @param {number|'first'|'last'} step `1` or `-1` for the neighbouring tab in reading order,
     *   or an end of the strip.
     * @returns {boolean} `true` when a tab held the focus and the focus moved.
     */
    focusRelativeTab(step: 1 | -1 | 'first' | 'last'): boolean;
    /**
     * Returns the arrow step that reads as "forward" for the given key name, mirroring the
     * horizontal arrows under RTL.
     *
     * @param {string} key The key name, `ArrowLeft` or `ArrowRight`.
     * @returns {1|-1} The step along the strip's DOM order.
     */
    arrowStep(key: 'ArrowLeft' | 'ArrowRight'): 1 | -1;
    /**
     * Returns the tab that holds the focus, or `null` when the focus is elsewhere or inside the
     * rename input, which owns its own keys.
     *
     * @returns {HTMLElement|null} The focused tab.
     */
    getFocusedTab(): HTMLElement | null;
    /**
     * Brings every tab's chevron icon in step with the theme after a theme change, in place. Unlike
     * `render()`, which aborts a drag in progress, it touches nothing but the icons: `afterSetTheme`
     * also fires for a color-scheme or density switch, which must not cost the user what they were
     * typing. `syncIcon()` leaves an icon whose mapping did not move untouched.
     */
    refreshIcons(): void;
    /**
     * Whether a tab drag is in progress.
     *
     * @returns {boolean} `true` mid-gesture.
     */
    isDragging(): boolean;
    /**
     * Puts the strip back the way it was before the drag in progress, if any.
     */
    abortDrag(): void;
    /**
     * Repeats the last reveal of the active tab after the strip's layout changed under it: the
     * paging arrows took or gave back their room, the strip was resized, or the theme changed the
     * size of the tabs (the bar is built before the grid's theme is applied, so the first reveal
     * measures unthemed tabs). The reveal is repeated only while the strip still sits where that
     * reveal left it, so a strip the user paged by hand stays put.
     */
    settleReveal(): void;
    /**
     * Brings the active tab into view when no reveal has been measured for it yet. A strip with
     * no width (a grid built or switched inside a hidden container, or the first paint before
     * the bar is laid out) cannot be scrolled, so the reveal waits for the strip to get a size;
     * the plugin calls this when the strip is resized.
     */
    revealPendingActiveTab(): void;
    /**
     * Scrolls the strip just far enough to bring a sheet's tab fully into view, measured by its
     * layout box, so a tab still sliding to its place is revealed at that place.
     */
    revealTab(id: number): void;
    /**
     * Swaps a tab label for a rename input. Enter/blur commit, Escape cancels; the
     * commit is reported through the `tabRenameCommit` local hook. Keyboard-driven
     * endings (Enter/Escape) request a focus restore on the rebuilt tab label, while a
     * blur-driven commit keeps the focus where the user just moved it.
     */
    startRename(id: number): void;
    /**
     * Moves the browser focus onto a tab, when it still exists. The tab is the control, so this
     * is where every focus restore lands.
     *
     * @param {number} id The sheet whose tab to focus.
     */
    focusTab(id: number): void;
    /**
     * Returns a sheet's tab as it stands now.
     *
     * @param {number} id The sheet's id.
     * @returns {HTMLElement|null} The tab, or `null` when the sheet has none.
     */
    getTab(id: number): HTMLElement | null;
    /**
     * Clears the strip contents and local hooks.
     */
    destroy(): void;
}
