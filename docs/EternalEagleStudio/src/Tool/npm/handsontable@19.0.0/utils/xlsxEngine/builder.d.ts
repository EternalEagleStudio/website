import { type CellSnapshot, type SheetProtectionOptions, type SheetSnapshot } from './model';
/**
 * Fills a `SheetSnapshot` through 1-based row and column numbers, the coordinate system the
 * export code already reasons in. The snapshot itself is 0-based.
 */
export declare class SheetBuilder {
    #private;
    /**
     * Creates a builder for a new, visible sheet.
     */
    constructor(name: string);
    /**
     * Returns the cell at 1-based coordinates, creating it and any missing rows on the way.
     */
    cell(rowNumber: number, colNumber: number): CellSnapshot;
    /**
     * Sets a row height in points.
     */
    setRowHeight(rowNumber: number, points: number): void;
    /**
     * Marks a row hidden.
     */
    hideRow(rowNumber: number): void;
    /**
     * Sets a column width in Excel character units.
     */
    setColWidth(colNumber: number, width: number): void;
    /**
     * Marks a column hidden.
     */
    hideCol(colNumber: number): void;
    /**
     * Records a merged area from 1-based inclusive corners.
     */
    merge(startRow: number, startCol: number, endRow: number, endCol: number): void;
    /**
     * Freezes `cols` columns and `rows` rows. Both zero means no freeze.
     */
    freeze(cols: number, rows: number): void;
    /**
     * Sets the sheet's layout direction.
     */
    setRtl(rtl: boolean): void;
    /**
     * Sets the sheet visibility.
     */
    setState(state: SheetSnapshot['state']): void;
    /**
     * Enables sheet protection. An empty password means none.
     */
    protect(password: string, options?: SheetProtectionOptions): void;
    /**
     * Adds a conditional formatting block over a range reference.
     */
    addConditionalFormatting(ref: string, rules: unknown[]): void;
    /**
     * Returns the sheet built so far. Further builder calls keep mutating the same object.
     */
    toSnapshot(): SheetSnapshot;
}
