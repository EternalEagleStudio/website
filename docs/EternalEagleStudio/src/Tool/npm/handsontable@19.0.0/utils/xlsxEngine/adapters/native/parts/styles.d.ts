import type { DroppedFeatures } from '../../../capabilities';
import type { CellStyleSnapshot } from '../../../model';
/**
 * Number formats Excel keeps in its built-in table, in BOTH directions: a code that matches one
 * reuses the id and is not written to `<numFmts>`, and a cell pointing at the id reads back as
 * the code. Ids 5–8 (currency) and 41–44 (accounting) render in the install's currency, so the
 * writer never reuses them and a currency code is always custom. Those ids and the locale date ids
 * live in `LOCALE_NUM_FMTS`, which is read-only.
 */
export declare const BUILT_IN_NUM_FMTS: Record<number, string>;
/**
 * The locale-specific date and time ids (ECMA-376 §18.8.30: 27–36 and 50–58, defined for ja-JP,
 * zh-CN, zh-TW and ko-KR), resolved on READ ONLY. Excel renders each of them from the install's
 * locale (id 27 is `[$-411]ge.m.d`, a Japanese era date, on a ja-JP install), so no single code
 * is right; what matters here is that a cell carrying one reads back as a date or a time rather
 * than as a bare serial with `numFmt: null`, which neither the import's type inference nor the
 * reader's `date1904` shift treated as temporal. The stand-ins are chosen from the ja-JP column,
 * the locale the ids were introduced for: 32 and 33 are clock times in every locale that defines
 * them, 30 is a short date everywhere, and the rest are calendar dates there — 34, 35, 52, 53, 55
 * and 56 are `上午/下午 h"時"mm"分"` clock times in zh-TW and zh-CN, so a serial under one of
 * those imports as a date on such a workbook. Never handed to the writer: `builtInNumFmtId`
 * ignores this table, so a snapshot asking for `yyyy/m/d` gets a custom id, not slot 27.
 */
export declare const LOCALE_NUM_FMTS: Record<number, string>;
/**
 * The built-in id of a format code, or `undefined` when it is custom.
 */
export declare function builtInNumFmtId(code: string): number | undefined;
/**
 * What one cell asks the style table for.
 */
export interface XfRequest {
    numFmt: string | null;
    style: CellStyleSnapshot | null;
    locked: boolean | null;
}
/**
 * A conditional-formatting style, in the ExcelJS `Partial<Style>` shape the CF rules carry.
 */
export interface DxfStyle {
    font?: CellStyleSnapshot['font'];
    fill?: {
        type?: string;
        pattern?: string;
        fgColor?: {
            argb: string;
        };
        bgColor?: {
            argb: string;
        };
    } | null;
    border?: CellStyleSnapshot['border'];
    numFmt?: string;
    /**
     * Filled in by `StyleTable#dxfIndex`, never by a caller: the id `numFmt` was registered under.
     */
    numFmtId?: number;
}
/**
 * One resolved `<xf>`, in the shape the cell snapshot needs.
 */
export interface ResolvedXf {
    numFmt: string | null;
    style: CellStyleSnapshot | null;
    locked: boolean | null;
}
/**
 * The parsed `xl/styles.xml`.
 */
export interface ParsedStyles {
    cellXfs: ResolvedXf[];
    dxfs: DxfStyle[];
}
/**
 * The resolved styles of a workbook whose package carries no styles part at all.
 */
export declare const EMPTY_STYLES: ParsedStyles;
/**
 * The style tables of a workbook being written. Index 0 of every table is the mandatory default
 * Excel expects; `xfIndex` hands out `0` for a cell with nothing to say.
 */
export declare class StyleTable {
    #private;
    /**
     * Returns the `s` attribute for a cell.
     */
    xfIndex(request: XfRequest): number;
    /**
     * Returns the `dxfId` for a conditional-formatting rule style.
     */
    dxfIndex(style: DxfStyle): number;
    /**
     * Serializes `xl/styles.xml`. Child order is schema-fixed.
     */
    toXml(): string;
}
/**
 * Parses `xl/styles.xml` into resolved cell formats and conditional-formatting styles. A number-format
 * code above `MAX_NUM_FMT_CODE_LENGTH` is dropped and, when `dropped` is given, recorded there.
 */
export declare function parseStyles(xml: string, dropped?: DroppedFeatures | null): ParsedStyles;
