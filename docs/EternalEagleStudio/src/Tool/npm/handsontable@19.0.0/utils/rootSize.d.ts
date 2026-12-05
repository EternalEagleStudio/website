/**
 * How a grid `width` / `height` option value resolved.
 *
 * - `px`: a number of pixels (a number, `'500'`, `'500px'`), normalized to `<n>px`.
 * - `auto`: the `'auto'` keyword – the axis follows the CSS box like a plain `<div>`.
 * - `css`: any other value the browser can read as a length or a length expression. It is passed
 *   through as written.
 * - `invalid`: nothing the browser can read as a size, or a keyword that would collapse the grid.
 *   The caller ignores the value and warns.
 */
export type RootSizeKind = 'px' | 'auto' | 'css' | 'invalid';
/**
 * The resolution of one root size value.
 */
export interface RootSizeResolution {
    kind: RootSizeKind;
    /**
     * The value to write to the root's inline style, or `null` when the value is invalid.
     */
    cssValue: string | null;
}
/**
 * Tells whether the browser accepts a value for a size property. Wraps `CSS.supports`, which is
 * absent in jsdom, so the resolver takes it as an optional tail oracle.
 */
export type CssValueOracle = (value: string) => boolean;
/**
 * The classification of an inline `height` / `width` value already written on the root element.
 */
export type InlineSizeState = 'unset' | 'auto' | 'definite' | 'container-driven';
/**
 * Resolves a grid `width` / `height` option value.
 *
 * Numbers are pixels. Strings follow the grammar first, so the documented forms resolve the same
 * in every environment, and the oracle only decides what the grammar does not know. Without an
 * oracle (jsdom), an unknown string is invalid.
 *
 * This lives outside `helpers/` on purpose: every export of a `helpers/` module is spread onto the
 * public `Handsontable.helper`, which the no-removal rule then keeps forever.
 *
 * @param {*} value The option value, after the `beforeHeightChange` / `beforeWidthChange` hook.
 * @param {CssValueOracle} [isSupported] The browser's own acceptance test, from `createCssValueOracle()`.
 * @returns {RootSizeResolution}
 */
export declare function resolveRootSize(value: unknown, isSupported?: CssValueOracle): RootSizeResolution;
/**
 * Wraps the window's `CSS.supports` for one size property. Returns `undefined` where the API is
 * missing (jsdom), so the resolver falls back to its grammar alone.
 *
 * @param {Window} rootWindow The window the grid renders in.
 * @param {'height'|'width'} property The property to test values against.
 * @returns {CssValueOracle|undefined}
 */
export declare function createCssValueOracle(rootWindow: Window, property: 'height' | 'width'): CssValueOracle | undefined;
/**
 * Classifies an inline `height` / `width` value read back from the root element's style.
 *
 * A `definite` value is a fixed box the grid must not overflow, so the root may clip that axis. A
 * `container-driven` value (`%`, viewport and container-query units, `var()`, `env()`) resolves
 * against something outside the grid, so clipping it would hide content with no scrollbar. The
 * test is fail-safe: anything it does not recognize as container-driven is definite, except the
 * two free states.
 *
 * @param {string} inlineValue The value of `element.style.height` or `element.style.width`.
 * @returns {InlineSizeState}
 */
export declare function classifyInlineSize(inlineValue: string): InlineSizeState;
