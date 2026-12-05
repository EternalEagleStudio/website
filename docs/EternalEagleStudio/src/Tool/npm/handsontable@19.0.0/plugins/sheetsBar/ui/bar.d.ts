import type { AnnouncementPoliteness } from '../../../utils/a11yAnnouncer';
/**
 * References to the bar's DOM elements collected from the template's data-ref markers.
 */
export interface SheetsBarRefs {
    container: HTMLDivElement;
    controls: HTMLDivElement;
    addButton: HTMLButtonElement;
    allButton: HTMLButtonElement;
    tabStrip: HTMLDivElement;
    tabsSizer: HTMLDivElement;
    pagingSection: HTMLDivElement;
    pagePrev: HTMLButtonElement;
    pageNext: HTMLButtonElement;
}
/**
 * Renders the sheets-bar container and its `+` / `≡` controls. Owns installation
 * into a custom `uiContainer`; slot placement is owned by the plugin class.
 */
export declare class SheetsBarUI {
    #private;
    /**
     * Registers a callback for a local hook.
     */
    addLocalHook: (hookName: string, callback: Function) => SheetsBarUI;
    /**
     * Runs callbacks of a local hook.
     */
    runLocalHooks: (...args: unknown[]) => void;
    /**
     * Clears local hooks.
     */
    clearLocalHooks: () => void;
    /**
     * Creates the UI and installs it (into `uiContainer` when provided; otherwise the
     * container stays detached for the layout slot to place).
     */
    constructor({ rootDocument, uiContainer, isRtl, themeName, themeScopeClassName, phraseTranslator, a11yAnnouncer, ariaTags, syncIcon, }: Record<string, unknown>);
    /**
     * Returns the bar's root container element.
     */
    getContainer(): HTMLElement;
    /**
     * Returns the tab strip host element (consumed by the TabStrip module).
     */
    getTabStripElement(): HTMLElement;
    /**
     * Returns the bar's Tab stops in tab order: the live buttons and the one tab of the strip that
     * holds its stop. Hidden sections, spent paging arrows and the other tabs (`tabindex="-1"`,
     * reached with the arrow keys) are left out.
     *
     * @returns {HTMLElement[]} The controls the focus can land on.
     */
    getFocusableElements(): HTMLElement[];
    /**
     * Returns the collected refs for sibling ui/ modules.
     */
    getRefs(): SheetsBarRefs;
    /**
     * Announces a message to assistive technology.
     *
     * @param {string} message The message.
     * @param {'assertive'|'polite'} [politeness='assertive'] How urgently it interrupts the screen
     *   reader: a status message passes `'polite'`.
     */
    announce(message: string, politeness?: AnnouncementPoliteness): void;
    /**
     * Translates a phrase key with optional interpolation arguments.
     */
    translate(key: string, args?: unknown): string;
    /**
     * Re-applies the translated control labels, for a grid whose language changed after the
     * bar was built.
     */
    refreshLabels(): void;
    /**
     * Toggles the `+` / `≡` controls section.
     */
    setControlsVisible(visible: boolean): void;
    /**
     * Brings the add, all-sheets and paging-arrow icons in step with the theme after a theme
     * change. An icon whose mapping did not move is left alone (`syncIcon()` checks the theme's
     * icons revision), so a color-scheme or density switch rebuilds nothing.
     */
    refreshIcons(): void;
    /**
     * Swaps the theme classes on the container, for a bar in a custom `uiContainer` only. A bar in
     * a layout slot sits inside the grid's root wrapper and takes the theme from it, together with
     * the grid's `colorScheme` and `density`, which the theme engine scopes to that wrapper. A
     * theme class of its own matched the theme's base rules again on the bar and reset both to the
     * theme's defaults, so a dark grid had a light bar. In a `uiContainer` the bar gets the theme
     * engine's scope class beside the theme class for the same reason (`applyUiContainerTheme()`).
     * Pagination does the same.
     *
     * @param {string} [themeName] The grid's theme class.
     * @param {string} [scopeClassName] The theme engine's scope class for the grid.
     */
    updateTheme(themeName?: string, scopeClassName?: string): void;
    /**
     * Gives the tabs pane the minimum width of the widest tab. A hidden, zero-height sizer in the bar's row spans
     * the tabs pane and the paging arrows and holds one line per sheet name, with a tab's padding, gap and
     * chevron plus the arrows' width around it, so the browser sizes the pane to the widest name in the tab's own
     * font, whatever the theme, density or loaded font, with nothing measured in script. The lines are rebuilt
     * only when the names change.
     *
     * @param {string[]} names The sheet names, in tab order.
     */
    setTabLabels(names: string[]): void;
    /**
     * Removes the UI from the DOM and clears local hooks. Idempotent — a second call is a
     * no-op, since `getContainer()` reads refs the first call already dropped.
     */
    destroy(): void;
}
