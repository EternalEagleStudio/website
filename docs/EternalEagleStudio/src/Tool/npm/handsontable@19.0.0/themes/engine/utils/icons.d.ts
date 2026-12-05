import type { IconKey, IconValue, ThemeIconsConfig } from '../../types';
export declare const ICON_CLASS = "ht-icon";
export declare const ICON_EXTERNAL_CLASS = "ht-icon--external";
export declare const ICON_FLIP_RTL_CLASS = "ht-icon--flip-rtl";
/**
 * Every icon slot the grid renders. Kept in sync with the generated icon sets by
 * `iconsUtils.unit.js`, and with the `IconKey` union by the `satisfies` clause below.
 */
export declare const ICON_NAMES: readonly ["arrowRight", "arrowRightWithBar", "arrowLeft", "arrowLeftWithBar", "arrowDown", "menu", "selectArrow", "arrowNarrowUp", "arrowNarrowDown", "check", "checkbox", "caretHiddenLeft", "caretHiddenRight", "caretHiddenUp", "caretHiddenDown", "collapseOff", "collapseOn", "radio", "chipClose", "search", "plus", "menuList"];
type MissingIconName = Exclude<IconKey, (typeof ICON_NAMES)[number]>;
type AssertTrue<T extends true> = T;
/**
 * Compile-time exhaustiveness: adding an `IconKey` without listing it in `ICON_NAMES` makes the
 * argument `false`, which fails the `true` constraint.
 */
export type AllIconNamesListed = AssertTrue<[MissingIconName] extends [never] ? true : false>;
/**
 * Returns the per-glyph class for an icon slot, e.g. `ht-icon-arrow-right`.
 */
export declare function getIconClassName(name: string): string;
/**
 * Returns the CSS custom property that carries an icon slot's glyph, e.g. `--ht-icon-arrow-right`.
 */
export declare function getIconCssVariable(name: string): string;
/**
 * Tells whether a string icon value is a glyph rather than a class list. A glyph is:
 * - markup: anything starting with `<` (`<svg ...>`, `<?xml ...?><svg ...>`);
 * - a URL or a path: a `data:`, `blob:`, `http(s):`, protocol-relative, absolute or relative
 *   (`./`, `../`) value, or `url(...)`;
 * - a value naming an image file, with an optional query or fragment (`icons/check.svg`,
 *   `arrow.png?v=2`, `icons/my star.svg`);
 * - a single token (no whitespace) holding both a `/` and a `?` (`api/icon?name=x`).
 *
 * In 18.1 every string was wrapped in `url(...)`; since 19.0 a string that is none of the above is
 * a class list. The rules above cover the URL shapes an 18.1 config holds in practice; an
 * extension-less relative path without a query (`icons/check`) is the one form that now reads as
 * a class.
 */
export declare function isGlyphValue(value: string): boolean;
/**
 * Normalizes a glyph value to a bare URL (no `url()` wrapper). Markup (SVG, with or without an
 * XML prolog) is encoded into a `data:` URI, with the default SVG namespace added to the root
 * `<svg>` when the markup leaves it out.
 */
export declare function toGlyphUrl(value: string): string;
/**
 * Splits an icons config into glyph values (emitted as CSS variables) and external values
 * (class lists and renderer callbacks applied to the element at creation).
 */
export declare function splitIcons(icons: ThemeIconsConfig): {
    glyphs: Record<string, string>;
    external: Map<string, IconValue>;
};
export {};
