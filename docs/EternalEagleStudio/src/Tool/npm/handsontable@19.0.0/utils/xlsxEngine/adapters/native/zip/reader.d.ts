/**
 * A read-only view of an opened archive. Entries are inflated on demand, one at a time, and each
 * REGION is inflated at most once: `text()` memoizes its result for the archive's lifetime, keyed
 * by the local region an entry points at rather than by its name, so N sheets pointing at one part
 * - and N differently named records aliasing one local record - cost one inflate rather than N.
 * `release()` drops that cache, and deliberately leaves the archive-wide inflated-byte budget
 * standing: the budget models what ONE read of this archive was allowed to cost, so a second pass
 * over a released archive re-charges every part it reads again and may refuse a file it has just
 * read. Nothing does that today - `readWorkbook` releases once, in a `finally`, as its last act.
 */
export interface ZipArchive {
    /**
     * The entry names in central-directory order. The reader asks it only to explain an archive with
     * no workbook part (`read.ts`); the unit tests use it to walk an archive and to rewrite its parts.
     */
    names(): string[];
    has(name: string): boolean;
    text(name: string): Promise<string>;
    /**
     * Charges the budget for a part the caller is about to tokenize AGAIN, for another sheet. The memo
     * makes the second read free to inflate, but not to parse: N sheets naming one part each tokenize
     * it once more, so the work is charged as if each had its own copy.
     */
    chargeReread(name: string, byteLength: number): void;
    release(): void;
}
/**
 * Folds a part name for comparison. OPC compares part names as case-insensitive ASCII strings
 * (ECMA-376 Part 2, 6.2.2.3), so `xl/worksheets/Sheet1.xml` and `xl/worksheets/sheet1.xml` are one
 * part; only A-Z fold, every other character compares exactly.
 */
export declare function foldPartName(name: string): string;
/**
 * Opens a ZIP archive held in memory. Sizes and methods come from the central directory, so a
 * local header carrying a data descriptor (sizes written after the data) is read correctly.
 */
export declare function readZip(buffer: ArrayBuffer): Promise<ZipArchive>;
