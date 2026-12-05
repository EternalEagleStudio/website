/**
 * How many VML id blocks a drawing holding `noteCount` notes claims: one, plus one more for every
 * 1024 notes, because the ids run from `1024 * first + 1` upwards and spill into the next block.
 *
 * @param {number} noteCount The number of notes in the drawing.
 * @returns {number}
 */
export declare function vmlBlockCount(noteCount: number): number;
/**
 * One cell note. `row` and `col` are 0-based; `ref` is the A1 address the same cell has.
 */
export interface SheetComment {
    ref: string;
    row: number;
    col: number;
    text: string;
}
/**
 * Serializes `xl/comments{N}.xml`. Every note is attributed to one author.
 */
export declare function commentsXml(comments: SheetComment[], author: string): string;
/**
 * Serializes `xl/drawings/vmlDrawing{N}.vml`, the legacy drawing Excel needs to show a note.
 * Without it the comment data is in the file and nothing appears on the cell. LibreOffice and
 * Google Sheets read `comments{N}.xml` alone.
 *
 * `firstBlock` is the first VML id block this drawing owns, which the caller allocates across the
 * WHOLE workbook (see `vmlBlockCount`); the drawing claims `vmlBlockCount(comments.length)` blocks
 * from there and numbers its shapes from `1024 * firstBlock + 1`.
 *
 * @param {SheetComment[]} comments The sheet's notes.
 * @param {number} firstBlock The first id block this drawing owns, 1 or more.
 * @returns {string}
 */
export declare function vmlDrawingXml(comments: SheetComment[], firstBlock: number): string;
/**
 * Parses `xl/comments{N}.xml` into a `ref → text` map. Runs are joined; phonetic runs skipped.
 */
export declare function parseComments(xml: string): Map<string, string>;
