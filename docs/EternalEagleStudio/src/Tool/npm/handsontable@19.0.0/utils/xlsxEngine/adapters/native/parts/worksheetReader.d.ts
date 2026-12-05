import { type DroppedFeatures } from '../../../capabilities';
import { type CellSnapshot, type SheetSnapshot } from '../../../model';
import type { ParsedSharedStrings } from './sharedStrings';
import type { ParsedStyles } from './styles';
export interface WorkbookBudget {
    /**
     * Cells declared so far, charged by the worksheet parser (`#settleWorkbookCharge`; `assertSheetFits`
     * for a single-step caller).
     */
    declaredCells: number;
    /**
     * Formula characters the shared-formula translation has run over so far, the master's length
     * charged once per slave. Absent reads as zero.
     */
    translatedFormulaChars?: number;
    /**
     * Array-formula ranges stored and looked up so far, over every sheet (`#chargeArrayScan`). Absent
     * reads as zero.
     */
    arrayScanUnits?: number;
}
/**
 * Everything the sheet reader needs besides the part.
 */
export interface WorksheetReadContext {
    name: string;
    state: SheetSnapshot['state'];
    styles: ParsedStyles;
    sharedStrings: ParsedSharedStrings;
    comments: Map<string, string>;
    /**
     * The relationship ids of the sheet's drawing parts that place at least one anchor, which
     * `read.ts` resolves before the sheet is parsed. A `<drawing>` naming any other id records nothing:
     * Google Sheets links an empty drawing from every sheet. Left out (a caller driving the parser
     * alone), every `<drawing>` records `images`, as the parser cannot see the part.
     */
    imageDrawings?: ReadonlySet<string>;
    /**
     * Collects the error cells that carry value metadata (`<c t="e" vm>`), for `read.ts` to resolve
     * through `xl/metadata.xml` and `xl/richData` once the sheet is read. Left out (a caller driving
     * the parser alone), such a cell is judged here: it records `images` when it has no formula or
     * its formula calls `IMAGE`.
     */
    richValueCells?: RichValueCell[];
    date1904: boolean;
    dropped: DroppedFeatures;
    budget: WorkbookBudget;
}
/**
 * An error cell carrying value metadata, as the parser collects it into
 * `WorksheetReadContext.richValueCells`.
 */
export interface RichValueCell {
    /**
     * The cell, its cached error (`#VALUE!`) in `formula.result` or in `value`.
     */
    cell: CellSnapshot;
    /**
     * The `vm` index, 1-based.
     */
    vm: number;
    /**
     * Whether the cell is a picture when its value metadata cannot be resolved: it has no formula, or
     * its formula calls `IMAGE`.
     */
    pictureIfUnresolved: boolean;
}
/**
 * The rectangle check plus the running workbook budget, charged in one step. The worksheet parser
 * checks its cells against the room left as they appear and charges the real extent at the end;
 * this is the single-step form for a caller that knows the final extent up front.
 */
export declare function assertSheetFits(name: string, rowCount: number, cellColCount: number, layoutColCount: number, budget: WorkbookBudget): void;
/**
 * Parses `xl/worksheets/sheetN.xml` into a `SheetSnapshot`. Rows are allocated as they appear, so a
 * sheet with cells at row 1 and row 100000 costs two rows; a `<dimension>` declaring more rows or
 * columns than the caps is refused before any row is read, and the cells themselves are refused as
 * soon as they outgrow a cap or the workbook budget.
 */
export declare function parseWorksheet(xml: string, ctx: WorksheetReadContext): SheetSnapshot;
