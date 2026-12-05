/**
 * Converts a 1-based column index to its spreadsheet letter code (`1` → `A`, `27` → `AA`).
 */
export declare function colIndexToLetter(colIndex: number): string;
/**
 * Converts a spreadsheet column letter code to its 1-based index (`A` → `1`, `AA` → `27`).
 */
export declare function colLetterToIndex(letters: string): number;
/**
 * A parsed range reference in 1-based sheet coordinates.
 */
export interface RangeRef {
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
}
/**
 * Parses a single cell reference (`A1`, `$A$1`, `aa12`) into 1-based coordinates, or `null` when
 * the text is not a cell reference at all. This is the only A1 parser in the package — a reader
 * that needs 0-based coordinates subtracts here rather than growing a second regex.
 *
 * A reference naming row or column zero (`A0`) matches the shape and comes back as it is written,
 * so a caller that cannot use a zero coordinate has to refuse it.
 */
export declare function parseCellRef(ref: string): {
    row: number;
    col: number;
} | null;
/**
 * Parses `A1`, `$A$1`, `A1:B2`, `Sheet1!A1:B2`, a whole-column span `A:C` or a whole-row span `2:3`
 * into 1-based coordinates. An open axis spans the whole sheet (`MAX_SHEET_ROWS` or
 * `MAX_SHEET_COLUMNS`), so a consumer has to clamp it to the extent it actually holds. The corners
 * come back ordered. Returns `null` when the text is not a reference, or reaches past the limits.
 */
export declare function parseRangeRef(ref: string): RangeRef | null;
/**
 * Parses the space-separated multi-range form Excel writes when one conditional format covers
 * several rectangles (`"A1:B2 D1:E2"`) into one entry per range. A single range or a bare cell
 * reference yields one entry; a part that is not a reference at all is skipped rather than failing
 * the whole reference, so one malformed rectangle cannot cost the others.
 *
 * The splitter assumes no quoted sheet prefix: a `'My Sheet'!A1:B2` part would be split at the space
 * inside the quotes. A conditional formatting `sqref` value never carries one, so this is safe here.
 */
export declare function parseMultiRangeRef(ref: string): RangeRef[];
/**
 * Builds a range reference such as `B2:E7` from 1-based coordinates.
 */
export declare function toRangeRef(startRow: number, startCol: number, endRow: number, endCol: number): string;
