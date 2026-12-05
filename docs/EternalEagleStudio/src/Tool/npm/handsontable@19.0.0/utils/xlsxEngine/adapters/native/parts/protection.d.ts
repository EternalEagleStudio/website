import type { SheetProtectionOptionName } from '../../../model';
/**
 * The `<sheetProtection>` hash attributes Excel checks before it unprotects a sheet.
 */
export interface ProtectionHash {
    algorithmName: 'SHA-512';
    hashValue: string;
    saltValue: string;
    spinCount: number;
}
/**
 * The iteration count Excel itself writes; ExcelJS uses the same default.
 */
export declare const SHEET_PASSWORD_SPIN_COUNT = 100000;
/**
 * Protection options whose `true` means "allowed". OOXML stores them inverted: the attribute is
 * `1` when the action is LOCKED, so `formatColumns: true` is written as `formatColumns="0"` and
 * read back the same way. `selectLockedCells`/`selectUnlockedCells` and `objects`/`scenarios`
 * invert too but are not in this list because their default differs — the writer emits them only
 * when the caller explicitly asked for `false`, exactly as ExcelJS does. Only `sheet` is stored
 * non-inverted.
 */
export declare const PROTECTION_ALLOW_OPTIONS: SheetProtectionOptionName[];
/**
 * Options stored inverted in the file (attribute `1` = not allowed).
 */
export declare const PROTECTION_INVERTED_OPTIONS: Set<"sort" | "insertRows" | "insertColumns" | "sheet" | "autoFilter" | "objects" | "scenarios" | "selectLockedCells" | "selectUnlockedCells" | "formatCells" | "formatColumns" | "formatRows" | "insertHyperlinks" | "deleteColumns" | "deleteRows" | "pivotTables">;
/**
 * Hashes a sheet password the way Excel and ExcelJS do: `H0 = SHA-512(salt ‖ UTF-16LE(password))`,
 * then `H(i+1) = SHA-512(H(i) ‖ uint32LE(i))` for `i` from `0` to `spinCount - 1`. The iterator
 * suffix is what keeps this off `PBKDF2`. This is a UI gate, not encryption: the cells stay plain
 * text in the archive. `salt` defaults to 16 fresh random bytes and `spinCount` to
 * `SHEET_PASSWORD_SPIN_COUNT`; the writer passes neither, and a test lowers the spin count only to
 * stay fast.
 */
export declare function hashSheetPassword(password: string, salt?: Uint8Array, spinCount?: number): Promise<ProtectionHash>;
