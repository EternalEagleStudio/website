import type { SanitizerFn } from '../../utils/sanitizer';
import type { IconSlotSync } from '../../themes/engine/icons';
import type { NotificationNormalizedOptions } from './notification';
/**
 * Renders toast containers and individual notification elements. Used only by the Notification plugin.
 */
export declare class NotificationUI {
    #private;
    /**
     * @param {object} params Constructor parameters.
     * @param {HTMLElement} params.overlayElement Handsontable root overlays layer element.
     * @param {boolean|function(string, string): string} params.sanitizer Sanitizer for HTML strings.
     * @param {HTMLElement} params.warnScope Element the missing-sanitizer warning is deduplicated against.
     * @param {boolean} params.isRtl Whether the grid uses RTL layout.
     * @param {Function} params.syncIcon Keeps one icon slot of a container in step with the theme.
     */
    constructor({ overlayElement, sanitizer, warnScope, isRtl, syncIcon }: {
        overlayElement: HTMLElement;
        sanitizer: boolean | SanitizerFn;
        warnScope: HTMLElement;
        isRtl: boolean;
        syncIcon: IconSlotSync;
    });
    /**
     * Creates the notification host and four corner stack elements inside the overlays layer (`ht-overlay`).
     */
    install(): void;
    /**
     * Fits the host to the grid root, so the corner stacks anchor to the grid and not to the wider
     * root wrapper (which also holds the top and bottom slots). Physical offsets are written with
     * `right` and `bottom` reset, because the stylesheet's `inset: 0` would overconstrain the box.
     *
     * @param {HTMLElement} gridRoot The grid root element the toasts are anchored to.
     */
    fitToGrid(gridRoot: HTMLElement): void;
    /**
     * @returns {HTMLElement | null}
     */
    getHost(): HTMLElement | null;
    /**
     * @param {string} position Stack key.
     * @returns {HTMLElement | undefined}
     */
    getStack(position: string): HTMLElement | undefined;
    /**
     * Updates RTL direction on the host.
     *
     * @param {boolean} isRtl Whether the grid uses RTL layout.
     */
    setRtl(isRtl: boolean): void;
    /**
     * Updates the HTML sanitizer used for string notification messages.
     *
     * @param {boolean|function(string, string): string} sanitizer Sanitizer resolved from the grid settings.
     */
    setSanitizer(sanitizer: boolean | SanitizerFn): void;
    /**
     * Rebuilds the close icon of every currently-open toast after a theme change. A toast is built
     * once, on `showMessage`, and not re-rendered afterward - so unlike a persistent UI (pagination,
     * sheets bar), nothing else would ever pick up a class-list or renderer icon change for a toast
     * already on screen. Safe to call repeatedly: `syncIcon()` keeps exactly one icon per button and
     * leaves one whose mapping did not move untouched.
     */
    refreshIcons(): void;
    /**
     * Builds a toast element from normalized options.
     *
     * @param {object} options Normalized notification options (id, variant, title, message, closable, actions).
     * @param {string} closeLabel Translated label for the close control.
     * @param {boolean} animation Whether enter animation is enabled.
     * @returns {{ element: HTMLElement }}
     */
    createToastElement(options: NotificationNormalizedOptions, closeLabel: string, animation: boolean): {
        element: HTMLElement;
    };
    /**
     * @param {HTMLElement} toastEl Toast root element.
     * @returns {HTMLElement[]}
     */
    static getFocusables(toastEl: HTMLElement): HTMLElement[];
    /**
     * Enables or disables sequential keyboard focus for notification controls. When disabled, controls stay
     * out of the tab order so opening a toast does not move focus; screen readers still receive `aria-live` updates.
     *
     * @param {HTMLElement | null} host Notification plugin host element.
     * @param {boolean} enabled Whether controls participate in tab navigation.
     */
    static setSequentialFocusWithinHost(host: HTMLElement | null, enabled: boolean): void;
    /**
     * Detaches the host from the DOM and clears internal stack references.
     */
    destroy(): void;
}
