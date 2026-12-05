import type { CellStyleSnapshot } from '../../utils/xlsxEngine/model';
/**
 * Prefix of every generated class name.
 */
export declare const IMPORTED_CLASS_PREFIX = "htImported-";
/**
 * Converts an ARGB (or RGB) hex string to a CSS `#rrggbb` color, or `null` when the workbook's
 * value is not a plain hex color.
 *
 * The `null` is a security boundary, not a nicety: the generated declarations are concatenated into
 * a stylesheet rule, so a value carrying `}` would close the rule and let the file inject CSS of its
 * own (`0000ff}*{background-image:url(https://attacker.example/x)}`). Every caller must treat `null`
 * as "this cell has no such color" rather than falling back to the raw string.
 */
export declare function argbToCssHex(argb: string): string | null;
/**
 * Maps Excel alignment to the Handsontable alignment class names the export reads back.
 */
export declare function alignmentClassNames(alignment: CellStyleSnapshot['alignment']): string[];
/**
 * Stable djb2 hash of a string, base36, so the same declarations always yield the same class.
 */
export declare function styleHash(declarations: string): string;
/**
 * One generated CSS rule: the class a cell gets and the declarations behind it.
 */
export interface StyleRule {
    className: string;
    declarations: string;
}
/**
 * Builds the font and fill rule for a cell, or `null` when there is nothing to paint. On a
 * read-only cell the export's grey sentinel colors are skipped, since the grid paints those itself.
 */
export declare function fontFillRule(style: CellStyleSnapshot, options: {
    readOnly: boolean;
}): StyleRule | null;
/**
 * A `customBorders` setting entry for one cell. Excel's left/right become the plugin's start/end.
 */
export interface ImportedBorder {
    row: number;
    col: number;
    top?: {
        width: number;
        color: string;
    };
    bottom?: {
        width: number;
        color: string;
    };
    start?: {
        width: number;
        color: string;
    };
    end?: {
        width: number;
        color: string;
    };
}
/**
 * Maps one Excel border to a `customBorders` entry, or `null` when no side is set.
 */
export declare function borderEntry(border: CellStyleSnapshot['border'], row: number, col: number): ImportedBorder | null;
