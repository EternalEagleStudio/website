import { type SheetProtectionOptions } from '../model';
import type { XlsxEngineAdapter } from './types';
/**
 * A cell value ExcelJS accepts.
 */
export type ExcelCellValue = string | number | boolean | null | undefined | Date | {
    formula: string;
    result?: string | number | boolean | null | {
        error: string;
    };
    ref?: string;
    shareType?: string;
} | {
    sharedFormula: string;
    result?: string | number | boolean | null | {
        error: string;
    };
} | {
    richText: Array<{
        text: string;
    }>;
} | {
    text: string | {
        richText: Array<{
            text: string;
        }>;
    };
    hyperlink: string;
} | {
    error: string;
};
/**
 * The ExcelJS cell surface the adapter uses.
 */
export interface ExcelJsCell {
    value: ExcelCellValue;
    type: number;
    formula: string | undefined;
    /**
     * The cached result of a formula cell, `undefined` for any other cell.
     */
    result?: unknown;
    numFmt: string | undefined;
    alignment: object | undefined;
    border: object | undefined;
    font: object | undefined;
    fill: object | undefined;
    protection: {
        locked?: boolean;
    } | undefined;
    dataValidation: {
        type?: string;
        formulae?: string[];
        allowBlank?: boolean;
    } | undefined;
    note: string | {
        texts: Array<{
            text: string;
        }>;
    } | undefined;
    isMerged: boolean;
    /**
     * The 1-based row and column of the cell, and the top-left cell of the merge it belongs to
     * (itself when it is not merged, or is the master).
     */
    row: number;
    col: number;
    master: ExcelJsCell;
}
/**
 * The ExcelJS row surface the adapter uses.
 */
export interface ExcelJsRow {
    getCell(colNumber: number): ExcelJsCell;
    eachCell(options: {
        includeEmpty: boolean;
    }, callback: (cell: ExcelJsCell, colNumber: number) => void): void;
    height: number | undefined;
    hidden: boolean | undefined;
    cellCount: number;
    /**
     * Hands the row to the worksheet's row sink. On the in-memory `Workbook` this adapter drives it
     * is a documented no-op (`Worksheet#_commitRow`), and the call is kept only because ExcelJS's
     * streaming `WorkbookWriter` implements the same surface by flushing the row to the output
     * stream — dropping it would make this writer unusable against that surface later.
     */
    commit(): void;
}
/**
 * The ExcelJS column surface the adapter uses.
 */
export interface ExcelJsColumn {
    width: number | undefined;
    hidden: boolean | undefined;
}
/**
 * The ExcelJS sheet view the adapter reads and writes.
 */
export interface ExcelJsView {
    rightToLeft?: boolean;
    state?: string;
    xSplit?: number;
    ySplit?: number;
}
/**
 * The ExcelJS worksheet surface the adapter uses.
 */
export interface ExcelJsWorksheet {
    name: string;
    getRow(rowNumber: number): ExcelJsRow;
    /**
     * Returns the row at `rowNumber` only when it already exists. Unlike `getRow`, it never
     * materializes one, which is what keeps a sparse sheet sparse while it is being read.
     */
    findRow(rowNumber: number): ExcelJsRow | undefined;
    getColumn(colNumber: number): ExcelJsColumn;
    getCell(rowNumber: number, colNumber: number): ExcelJsCell;
    mergeCells(startRow: number, startCol: number, endRow: number, endCol: number): void;
    /**
     * Merges like `mergeCells` but leaves every covered cell its own style. Optional because the
     * engine is the caller's module: ExcelJS 4 has it, a duck-typed stand-in need not.
     */
    mergeCellsWithoutStyle?(startRow: number, startCol: number, endRow: number, endCol: number): void;
    addConditionalFormatting(descriptor: {
        ref: string;
        rules: unknown[];
    }): void;
    protect(password: string, options?: SheetProtectionOptions): void | Promise<void>;
    sheetProtection: Record<string, unknown> | undefined;
    conditionalFormattings: Array<{
        ref: string;
        rules: unknown[];
    }>;
    rowCount: number;
    columnCount: number;
    /**
     * The declared columns. Present only once a width, a hidden flag or a header was set on one, so
     * it reaches past `columnCount` exactly when a trailing column carries layout but no cell.
     */
    columns?: ExcelJsColumn[];
    /**
     * The sheet's images, which the neutral model has no room for.
     */
    getImages?(): unknown[];
    /**
     * The sheet's defined tables, keyed by name.
     */
    tables?: Record<string, unknown>;
    /**
     * The sheet's auto-filter range, or a falsy value when none is set.
     */
    autoFilter?: unknown;
    state: string;
    views: ExcelJsView[];
}
/**
 * The ExcelJS workbook surface the adapter uses.
 */
export interface ExcelJsWorkbook {
    addWorksheet(name: string): ExcelJsWorksheet;
    worksheets: ExcelJsWorksheet[];
    /**
     * The document author written into the workbook's core properties.
     */
    creator?: string;
    /**
     * The last-modified-by author written into the workbook's core properties.
     */
    lastModifiedBy?: string;
    /**
     * The workbook calculation properties. `fullCalcOnLoad` asks the consuming application to
     * recalculate every formula when the file is opened.
     */
    calcProperties?: {
        fullCalcOnLoad?: boolean;
    };
    /**
     * The workbook properties ExcelJS reads from `<workbookPr>`. `date1904` is set when the file
     * counts dates from 1904 (ExcelJS 4.4 recognizes only the `"1"` spelling).
     */
    properties?: {
        date1904?: boolean;
    };
    /**
     * The names the workbook defines, as `{ name, ranges }` entries.
     */
    definedNames?: {
        model?: Array<{
            name?: string;
            ranges?: string[];
        }>;
        add?(location: string, name: string): void;
    };
    xlsx: {
        writeBuffer(options?: object): Promise<Uint8Array>;
        load(buffer: ArrayBuffer): Promise<unknown>;
    };
}
/**
 * The ExcelJS module shape: a `Workbook` constructor and the `ValueType` enum.
 */
export interface ExcelJsModule {
    Workbook: new () => ExcelJsWorkbook;
    ValueType?: Record<string, number>;
}
/**
 * Duck-types an injected value as the ExcelJS module. This is the guard `xlsx.ts` used to inline.
 */
export declare function isExcelJsModule(value: unknown): value is ExcelJsModule;
/**
 * The ExcelJS adapter.
 */
export declare const excelJsAdapter: XlsxEngineAdapter;
