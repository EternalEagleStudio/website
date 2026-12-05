import { type DroppedFeatures } from '../../utils/xlsxEngine/capabilities';
import { type SheetSnapshot, type WorkbookSnapshot } from '../../utils/xlsxEngine/model';
import type { XlsxEntitlement } from '../../utils/xlsxEngine/xlsxEntitlement';
import { type StyleRule } from './styles';
import type { ImportOptions, ImportResult } from './importFile';
/**
 * Plugin state the mapper needs from the target instance.
 */
export interface MapperContext {
    /**
     * Whether the `formulas` plugin is enabled, so formula cells can be written as `=...` strings.
     */
    formulasEnabled: boolean;
    /**
     * Whether cell comments should be collected into the result.
     */
    commentsEnabled: boolean;
    /**
     * Whether the `customBorders` plugin is enabled, so border styles can be collected into the result.
     */
    customBordersEnabled: boolean;
    /**
     * The sheets the Formulas plugin's engine holds, lower-cased. A live formula that names any other
     * sheet cannot resolve in the grid (HyperFormula shows `#REF!`), so its cached value is imported
     * instead. Absent means the engine holds none.
     */
    formulaSheetNames?: ReadonlySet<string>;
    /**
     * The name the Formulas plugin's engine gives the grid's own sheet - the sheet the import
     * replaces. A qualifier spelled like it that also names ANOTHER sheet of the workbook means that
     * sheet, not the grid's, so it is treated as a sheet the engine does not hold. Absent means no
     * name is special.
     */
    formulaSheetName?: string;
    /**
     * The names the Formulas plugin's engine defines (named expressions), lower-cased. A live formula
     * that uses a name the WORKBOOK defines and the engine does not shows `#NAME?` in the grid, so its
     * cached value is imported instead. Absent means the engine defines none.
     */
    formulaNamedExpressions?: ReadonlySet<string>;
    /**
     * Whether the Formulas plugin's engine takes a workbook-scoped named expression of this name and
     * expression (`=` included) - `isItPossibleToAddNamedExpression` of HyperFormula. With it, the
     * workbook's defined names the engine does not define yet are handed over in
     * `ImportResult.namedExpressions`, so the formulas using them import live. Absent means no name is
     * handed over, and those formulas import their cached values.
     */
    canAddNamedExpression?: (name: string, expression: string) => boolean;
    /**
     * Whether the Formulas plugin's engine already defines this name with this expression (`=`
     * included), at workbook scope or on the grid's own sheet, both compared in the engine's own
     * normalized form. A workbook name the
     * engine defines DIFFERENTLY - a re-import of a file whose name changed - is treated as unresolved:
     * the formulas using it import their cached values instead of reading the old definition. Absent
     * means a name the engine defines is trusted as it is.
     */
    definesNamedExpression?: (name: string, expression: string) => boolean;
    /**
     * The rows and columns an engine sheet holds now (`getSheetDimensions` of HyperFormula), by its
     * lower-cased name, or `undefined` when the engine holds no such sheet. The import's names are
     * added and evaluated before the imported data replaces the grid's sheet, so a whole column or row
     * in a definition costs what the sheet it is on holds at that point. Absent means a span is sized
     * by the imported sheet's window.
     */
    sheetExtent?: (sheetName: string) => {
        rows: number;
        cols: number;
    } | undefined;
    /**
     * Whether the Formulas plugin's engine registers a function of this name (upper-cased, in the
     * engine's language). A live array master calling a function the engine lacks shows `#NAME?` and
     * spills nothing, so the cells its `ref` covers keep their cached values instead of importing
     * empty. Absent means every function is trusted.
     */
    registersFunction?: (name: string) => boolean;
    /**
     * Whether the Formulas plugin's engine reads this error code as an error (the error table of the
     * engine's language). A cached error the engine does not know and Excel caches as `#VALUE!` (a
     * rich error such as `#CALC!` or `#FIELD!`) is imported as `#VALUE!`, so `IFERROR` and `ISERROR`
     * over it still see an error. Absent means every code is trusted.
     */
    recognizesErrorCode?: (code: string) => boolean;
    /**
     * Whether the Formulas plugin's engine evaluates array arithmetic (`useArrayArithmetic` of
     * HyperFormula). Without it, `=A1:A3*2` is one value, not a spill, so a dynamic array master is
     * wrapped in `ARRAYFORMULA(...)` like a legacy CSE one. Absent means the engine does.
     */
    arrayArithmetic?: boolean;
    /**
     * Builds a scratch copy of the Formulas plugin's engine over the mapped sheet, so the mapper can
     * ask where the live array masters really spill (`settleLiveArrays`). Called only when the sheet
     * holds a live array master. `null` (or absent) means no probe, and every array's `ref` is
     * trusted as written.
     */
    probeLiveArrays?: (data: unknown[][], namedExpressions: NonNullable<ImportResult['namedExpressions']>) => LiveArrayProbe | null;
    /**
     * What the license unlocks of the XLSX engine. A feature it does not unlock is skipped and its
     * token recorded as `license:<token>`; `xlsx:number_formats` never restricts the import.
     */
    entitlement: XlsxEntitlement;
}
/**
 * A scratch engine holding the mapped sheet, as `MapperContext.probeLiveArrays` builds it. The
 * coordinates are the window's own (the grid's).
 */
export interface LiveArrayProbe {
    /**
     * What the cell's formula evaluates to: the HyperFormula error type of an error (`'SPILL'`,
     * `'VALUE'`, `'REF'`, ...), `null` for a value.
     */
    masterState(row: number, col: number): string | null;
    /**
     * Whether an array the engine placed covers the cell.
     */
    isPartOfArray(row: number, col: number): boolean;
    /**
     * Whether an array the engine placed gives the cell a value. The empty room HyperFormula reserves
     * past a `FILTER` result is part of the array but holds no value. Absent means `isPartOfArray`.
     */
    spillsValueInto?(row: number, col: number): boolean;
    /**
     * Whether the scratch engine defines a named expression of this lower-cased name. Absent means it
     * defines none.
     */
    definesName?(name: string): boolean;
    /**
     * Releases the scratch engine.
     */
    destroy(): void;
}
/**
 * `ImportOptions` with every default filled in.
 */
export interface ResolvedImportOptions {
    /**
     * Sheet to import, by 0-based index among the workbook's sheets or by name.
     */
    sheet: string | number;
    /**
     * `'firstRow'` promotes the first sheet row to column headers.
     */
    colHeaders: boolean | 'firstRow';
    /**
     * `true` drops the first sheet column and enables generated row headers.
     */
    rowHeaders: boolean;
    /**
     * How many rows the promoted header band spans. Above `1` it produces `nestedHeaders`.
     */
    headerRows: number;
    /**
     * Cell range to import in 0-based sheet coordinates, or `null` for the whole used range.
     */
    range: number[] | null;
    /**
     * Derive `numeric`, `date`, `time`, `checkbox` and `dropdown` cell types.
     */
    inferCellTypes: boolean;
    /**
     * Put formula strings into the data when the `formulas` plugin is enabled.
     */
    importFormulas: boolean;
    /**
     * Import merges, hidden rows and columns, frozen panes, column widths and row heights.
     */
    importLayout: boolean;
    /**
     * Apply the result to the grid.
     */
    apply: boolean;
    /**
     * Apply alignment, font, fill and borders from the workbook as generated class names, style
     * rules and `customBorders` entries.
     */
    importStyles: boolean;
}
/**
 * Everything the mapper produces; the plugin adds `engine`.
 */
export type MappedResult = Omit<ImportResult, 'engine'>;
/**
 * Fills the documented defaults into user options, and rejects a `headerRows` or `range` the mapper
 * cannot build a window from. It is validated here rather than at the call site because this is the
 * one funnel both public entry points go through.
 */
export declare function resolveImportOptions(options: ImportOptions | undefined): ResolvedImportOptions;
/**
 * Selects the sheet to import. A number indexes the sheets that are not very hidden and are not the
 * export's hidden `_HotValidation` helper (helper sheets never get picked by accident); a string
 * matches any sheet by name.
 *
 * A workbook with no worksheet at all is refused with its own sentence, which also says when the
 * read skipped chart sheets (`dropped` holds `chartSheets`): listing no available sheet explained
 * nothing.
 */
export declare function selectSheet(workbook: WorkbookSnapshot, selector: string | number, dropped?: DroppedFeatures): SheetSnapshot;
/**
 * Records one generated rule and answers the class name the cell must carry.
 *
 * `styleHash` is a djb2 hash, so two different declaration strings can in principle land on the same
 * name. When the name is already taken by DIFFERENT declarations a `-2`, `-3`, ... suffix is
 * appended until a free one is found, so a collision costs an extra class rather than silently
 * painting one cell with another cell's style. The suffixed shape is part of the class-name contract
 * `applier.ts#installImportedStyles` validates against.
 */
export declare function registerStyleRule(styles: Map<string, string>, rule: StyleRule): string;
/**
 * Maps the selected sheet of a workbook snapshot to an import result.
 */
export declare function mapWorkbook(workbook: WorkbookSnapshot, requestedOptions: ResolvedImportOptions, context: MapperContext, dropped: DroppedFeatures): MappedResult;
