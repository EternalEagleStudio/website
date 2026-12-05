/**
 * The worksheet-name rules the XLSX format enforces, declared once for both sides of the xlsx
 * boundary: `exportFile` sanitizes a grid's sheet name against them before a snapshot exists, and
 * the built-in engine's writer refuses a snapshot that breaks them. Re-declaring any of them in a
 * plugin or an adapter lets the two drift.
 */
/**
 * The longest worksheet name the XLSX format accepts. A longer one is truncated by Excel itself,
 * and by the ExcelJS engine with a console warning.
 */
export declare const SHEET_NAME_MAX_LENGTH = 31;
/**
 * The characters a worksheet name may not contain: `* ? : / \ [ ]`. The pattern carries no `g`
 * flag, so it is safe to `test()` with; use `stripIllegalSheetNameChars` to remove them all.
 */
export declare const ILLEGAL_SHEET_NAME_CHARS: RegExp;
/**
 * The control characters a worksheet name may not contain: C0 (tab and line breaks included), DEL,
 * and the two non-characters U+FFFE and U+FFFF. `workbook.xml` stores the name in an attribute,
 * whose escaper drops what XML cannot carry (and a parser folds a tab or a line break into a
 * space), while `docProps/app.xml` stores it as element text, written `_x0001_` - so two names
 * that differ only by such a character would land as the same name in one part and as two
 * different ones in the other. No `g` flag, so it is safe to `test()` with.
 */
export declare const CONTROL_SHEET_NAME_CHARS: RegExp;
/**
 * Removes every character a worksheet name may not contain: the illegal punctuation and every
 * control character. The export strips them BEFORE it de-duplicates, so two names that differ only
 * by a control character are told apart by the counter rather than collapsing into one.
 */
export declare function stripIllegalSheetNameChars(name: string): string;
/**
 * Whether a name is the reserved one. Excel reserves it case-insensitively, the same way it
 * compares names for duplicates.
 */
export declare function isReservedSheetName(name: string): boolean;
