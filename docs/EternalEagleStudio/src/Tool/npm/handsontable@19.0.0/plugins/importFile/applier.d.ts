import type { HotInstance } from '../../core/types';
import type { ImportResult } from './importFile';
/**
 * What the applier needs to know about how the result was produced.
 */
export interface ApplyOptions {
    /**
     * Whether the result describes the sheet's layout. When it does, a layout the previous import
     * left on the grid and this result does not carry is cleared.
     */
    importLayout: boolean;
    /**
     * Applies one settings payload of the result. Defaults to the grid's `updateSettings()`; the plugin
     * passes its own, so it can tell its payloads from a listener's.
     */
    updateSettings?: (settings: Record<string, unknown>) => void;
    /**
     * Called with the style rules right after they are installed, before any later step can throw.
     */
    onStylesInstalled?: (styles: Record<string, string>) => void;
}
/**
 * Installs (or replaces) the instance-owned stylesheet carrying the generated cell classes.
 *
 * Nothing the workbook carries reaches the stylesheet unchecked. Every class name has to match the
 * mapper's own `htImported-<hash>` shape and every declaration block has to be `property:value`
 * pairs separated by `;`, each property listed in `IMPORTED_DECLARATIONS` and each value passing
 * that property's check (a six-digit hex color or one fixed keyword). So no value can carry a `}`
 * that closes the rule it sits in, a parenthesis that opens `url()` or `expression()`, or a second
 * property. A rule that fails either test is dropped and the
 * rejected class names are named in one `warn()`. That is the second layer: `argbToCssHex` in
 * `styles.ts` already refuses a color that is not plain hex, and this is what keeps a future
 * declaration source honest too.
 *
 * An empty (or fully rejected) rule set REMOVES the element rather than leaving an empty one, which
 * is also what clears the previous import's rules when the next workbook carries no styles at all.
 *
 * Returns the rules it installed, by class name, without the rejected ones, so installing what it
 * returned again warns about nothing.
 *
 * Rules use the `.handsontable tbody > tr > td.<class>` selector, not the shorter
 * `.handsontable td.<class>`, so the generated rule beats the theme's own row-banding CSS
 * (`.handsontable :where(table.htCore > tbody, …) > tr.ht__row_even/odd > td`, main/horizon/classic
 * alike): both selectors carry two classes (`.handsontable` plus one more), which is a specificity
 * tie, and the extra `tbody`/`tr` type selectors here push the generated rule to three elements
 * against the theme rule's two - `(0,2,3)` beats `(0,2,2)`. Never reach for `table.htCore` instead:
 * the export's own class probe (`detectExplicitBackgroundColor`/`getCssStyleFromProbe` in
 * `../exportFile/types/xlsx/cell-style.ts`) builds `div.handsontable > table > tbody > tr > td` with
 * no class on the `<table>`, so a `table.htCore` qualifier would never match it and a re-export
 * would silently stop seeing the fill. Never reach for `!important` either - the shorter, portable
 * selector shape is what a real grid and the probe both share; raising priority through
 * `!important` would also outrank a user's own CSS with no way back.
 */
export declare function installImportedStyles(hot: HotInstance, styles: Record<string, string>): Record<string, string>;
/**
 * Removes the instance-owned stylesheet, if any.
 */
export declare function removeImportedStyles(hot: HotInstance): void;
/**
 * The input HyperFormula takes for a defined name's definition (`=` included). HyperFormula's
 * parser refuses an escaped quote inside a string (`validateFormula('="a""b"')` is `false`), so a
 * definition that is one such string literal is handed over as the text it spells, behind an
 * apostrophe (`'a"b`), which HyperFormula reads as a string constant whatever follows it (an
 * unescaped `=1` or `12` would otherwise read as a formula or a number). Every other definition is
 * returned as it is.
 *
 * @param {string} expression The definition, `=` included.
 * @returns {string}
 */
export declare function toNamedExpressionInput(expression: string): string;
/**
 * Applies an import result to a Handsontable instance: data, then the generated stylesheet, then
 * settings (including `customBorders`), then per-cell meta and comments, all inside one render batch.
 *
 * The data goes in FIRST, and the order is load-bearing. Every layout setting the result carries is
 * validated against the table that exists when it is applied: `mergeCells` rejects (and warns about)
 * a merge that reaches past the last row, and `fixedRowsTop`/`hiddenRows` are equally bounded. A
 * target grid usually starts with a single empty row, so applying the settings first silently dropped
 * every merge the workbook declared. `loadData` is what resets the cell states the result then
 * rewrites, so the pair stays `loadData` + `updateSettings` rather than one `updateSettings` carrying
 * a `data` key - which would route through `updateData` and keep the previous import's cell meta. The
 * stylesheet is installed right after `loadData` so the generated classes already resolve on the
 * first render `updateSettings` triggers. The surrounding `batch` suspends rendering, so all the calls
 * still paint once.
 */
export declare function applyImportResult(hot: HotInstance, result: ImportResult, options?: ApplyOptions): void;
