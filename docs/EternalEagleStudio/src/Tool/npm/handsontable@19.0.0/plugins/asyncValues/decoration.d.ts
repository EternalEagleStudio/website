import type { AsyncValueStatus } from './types';
/**
 * The class of a cell whose request is pending.
 */
export declare const PENDING_CLASS_NAME = "htAsyncPending";
/**
 * The class of a cell whose request failed.
 */
export declare const ERROR_CLASS_NAME = "htAsyncError";
/**
 * The class of the pending indicator element.
 */
export declare const INDICATOR_CLASS_NAME = "htAsyncIndicator";
/**
 * The class of the visually hidden element that carries the error message to assistive technology.
 */
export declare const ERROR_MESSAGE_CLASS_NAME = "htAsyncErrorMessage";
/**
 * The class of the visually hidden element that tells assistive technology a value is loading. `aria-busy`
 * on a grid cell is not announced by the common screen readers.
 */
export declare const PENDING_MESSAGE_CLASS_NAME = "htAsyncPendingMessage";
/**
 * The class of the bar that marks a failed cell with something other than a color, drawn as a border so it
 * stays visible in forced-colors mode.
 */
export declare const ERROR_MARKER_CLASS_NAME = "htAsyncErrorMarker";
/**
 * Decorates a cell element with a pending or an error state.
 *
 * @param {HTMLTableCellElement} TD The cell element.
 * @param {string} status The cell's state.
 * @param {string} message The error message, or for a pending cell the translated loading text.
 * @param {boolean} ariaTags Whether the grid writes ARIA attributes.
 */
export declare function decorateCell(TD: HTMLTableCellElement, status: AsyncValueStatus, message: string, ariaTags: boolean): void;
/**
 * Takes the decoration off a cell element, if it carries one. The classes and ARIA attributes are reset
 * by the renderer on every paint, so only the plugin's elements and its own `title` remain.
 *
 * @param {HTMLTableCellElement} TD The cell element.
 */
export declare function undecorateCell(TD: HTMLTableCellElement): void;
