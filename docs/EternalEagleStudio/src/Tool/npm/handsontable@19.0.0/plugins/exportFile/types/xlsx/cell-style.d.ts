import type { CellStyleSnapshot, CellValidationSnapshot } from '../../../../utils/xlsxEngine/model';
import type { SourceLabel } from '../../../../utils/cellSource';
export interface CssStyle {
    fontBold: boolean;
    fontItalic: boolean;
    fontUnderline: boolean;
    fontColor: string | null;
    backgroundColor: string | null;
    /**
     * The computed `color` of the alignment-only baseline probe, as the browser reports it. A rendered
     * cell's own computed color is compared against it, so a color the cell inherits from its context
     * is not exported while one a rule or a renderer set on the cell is.
     */
    baselineFontColor?: string;
}
export interface CellMeta {
    className?: string | string[];
    readOnly?: boolean;
    borders?: Record<string, {
        width: number;
        color: string;
    }>;
    type?: string;
    source?: unknown[];
    sourceLabel?: SourceLabel;
    comment?: {
        value?: unknown;
    };
    numericFormat?: {
        pattern?: string;
        style?: string;
        currency?: string;
        minimumFractionDigits?: number;
        maximumFractionDigits?: number;
        useGrouping?: boolean;
    } | null;
    locale?: string;
    dateFormat?: Intl.DateTimeFormatOptions;
    timeFormat?: Intl.DateTimeFormatOptions;
    dateTimeFormat?: Intl.DateTimeFormatOptions;
    checkedTemplate?: unknown;
    [key: string]: unknown;
}
/**
 * Clears the per-export CSS style caches for the given document.
 *
 * Call this once at the start of each export so that CSS rule changes made
 * between exports are picked up instead of returning stale cached values.
 *
 * @param {Document} doc The owner document whose cache entries should be cleared.
 */
export declare function clearStyleCaches(doc: Document): void;
/**
 * Handsontable alignment class names. Cells that carry only these classes have no custom CSS color,
 * so reading `color` from them would yield only the inherited default.
 */
export declare const ALIGNMENT_CLASS_NAMES: ReadonlySet<string>;
/**
 * Reads visual style properties from a rendered Handsontable cell element via
 * `getComputedStyle`.
 *
 * Bold, italic and underline are read straight off the rendered element's computed style. Font
 * color is the element's own computed `color`, exported only when it differs from an
 * alignment-only baseline probe mounted in the same root wrapper — the ambient text color the cell
 * would show with no custom class — so a class that never touched color exports none while a
 * scoped rule or a renderer-written color does. Background color is baseline-compared through the
 * same class-only probe used for `null`-element cells (`getCssStyleFromProbe`), which diffs a
 * "full classes" probe against an "alignment classes only" one and reports `null` unless the
 * value, so both code paths (rendered element and off-viewport probe) now agree on the same
 * baseline for font color. Background color uses the same idea through
 * `detectExplicitBackgroundColor`, which has always been probe-based.
 *
 * When `element` is `null` (cell outside the render viewport) but `rootDocument`
 * and `rootWindow` are provided, style information is derived via a temporary probe
 * element (see `getCssStyleFromProbe`). Returns `null` only when no element and no
 * document fallback are available, or when the className has no custom classes.
 *
 * @param {HTMLElement|null} element The rendered `<td>` element, or `null`.
 * @param {string|string[]|undefined} className The cell's `className` meta value.
 * @param {Document|null} [rootDocument] Fallback document used when `element` is `null`.
 * @param {Window|null} [rootWindow] Fallback window used when `element` is `null`.
 * @returns {{ fontBold: boolean, fontItalic: boolean, fontUnderline: boolean,
 *             fontColor: string|null, backgroundColor: string|null }|null}
 */
export declare function getCssStyleFromElement(element: HTMLElement | null, className: string | string[] | undefined, rootDocument?: Document | null, rootWindow?: Window | null): CssStyle | null;
/**
 * Converts a CSS color string to an ARGB hex string, in an ExcelJS-compatible shape.
 *
 * Accepts hex (`#RGB`, `#RRGGBB`, with or without `#`), `rgb()`, `rgba()`, `hsl()`, `hsla()`, and the
 * CSS named colors, in any case. The alpha component of a CSS color is dropped. An eight-digit hex
 * value is read as ARGB (`AARRGGBB`), not as CSS `#RRGGBBAA`, and passed through. Anything else
 * (`var(...)`, `transparent`, an unknown name) becomes black.
 *
 * @private
 * @param {string} color CSS color string.
 * @returns {string} Eight-character ARGB hex string (e.g. `'FF3366CC'`).
 */
export declare function cssColorToArgb(color: string): string;
/**
 * Derives an `alignment` object, in an ExcelJS-compatible shape, from a CSS className string.
 *
 * @private
 * @param {string|undefined} className CSS class string.
 * @returns {object|null}
 */
export declare function getAlignmentFromClassName(className: string | undefined): CellStyleSnapshot['alignment'];
/**
 * Derives an `alignment` object, in an ExcelJS-compatible shape, from the cell meta `className`.
 *
 * Recognized Handsontable alignment classes:
 * - Horizontal: `htLeft`, `htCenter`, `htRight`, `htJustify`
 * - Vertical: `htTop`, `htMiddle`, `htBottom`
 *
 * @private
 * @param {object|undefined} meta Cell meta object.
 * @returns {object|null}
 */
export declare function getAlignmentFromMeta(meta: CellMeta | undefined): CellStyleSnapshot['alignment'];
/**
 * Derives a `border` object, in an ExcelJS-compatible shape, from custom border data stored in cell
 * meta.
 *
 * Border widths are mapped to the nearest Excel border style:
 * `1` → `'thin'`, `2` → `'medium'`, `3+` → `'thick'`.
 *
 * @private
 * @param {object|undefined} meta Cell meta object.
 * @returns {object|null}
 */
export declare function getBorderFromMeta(meta: CellMeta | undefined): CellStyleSnapshot['border'];
/**
 * Derives a `font` object, in an ExcelJS-compatible shape, from computed CSS style.
 *
 * All boolean properties (bold, italic, underline) and color are read exclusively
 * from the `cssStyle` object produced by `getCssStyleFromElement`. When `cssStyle`
 * is `null` (e.g. the cell is outside the rendered viewport), no font styling is
 * applied unless `meta.readOnly` is set.
 *
 * When `meta.readOnly` is `true` and no explicit color is found, a default dimmed text
 * color (`READ_ONLY_TEXT_ARGB`) is applied.
 *
 * @param {object|undefined} meta Cell meta object.
 * @param {{ fontBold: boolean, fontItalic: boolean, fontUnderline: boolean,
 *           fontColor: string|null }|null} [cssStyle] Computed CSS style from
 *   `getCssStyleFromElement`, or `null` for non-rendered cells.
 * @returns {object|null}
 */
export declare function getFontFromMeta(meta: CellMeta | undefined, cssStyle?: CssStyle | null): CellStyleSnapshot['font'];
/**
 * Derives a solid `fill` object, in an ExcelJS-compatible shape, from the computed CSS background
 * color.
 *
 * Background color is read exclusively from `cssStyle.backgroundColor`.
 * When `meta.readOnly` is `true` and no explicit color is found, a default light gray fill
 * (`READ_ONLY_FILL_ARGB`) is applied.
 *
 * @private
 * @param {object|undefined} meta Cell meta object.
 * @param {{ backgroundColor: string|null }|null} [cssStyle] Computed CSS style from
 *   `getCssStyleFromElement`, or `null` for non-rendered cells.
 * @returns {object|null}
 */
export declare function getFillFromMeta(meta: CellMeta | undefined, cssStyle?: {
    backgroundColor: string | null;
} | null): CellStyleSnapshot['fill'];
/**
 * Returns a data validation object, in an ExcelJS-compatible shape, for dropdown and autocomplete
 * cell types.
 *
 * @private
 * @param {object|undefined} meta Cell meta object.
 * @param {string|null} rangeRef Excel range reference to the validation list
 *   (e.g. `'_HotValidation'!$A$1:$A$3`). When `null` or `undefined`, returns `null`.
 * @returns {object|null}
 */
export declare function getDropdownValidation(meta: CellMeta | undefined, rangeRef: string | null): CellValidationSnapshot | null;
