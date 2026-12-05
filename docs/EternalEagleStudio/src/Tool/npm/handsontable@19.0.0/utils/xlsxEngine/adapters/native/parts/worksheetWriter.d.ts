import { type DroppedFeatures } from '../../../capabilities';
import { type SheetSnapshot } from '../../../model';
import type { SheetComment } from './comments';
import { type ProtectionHash } from './protection';
import type { SharedStringTable } from './sharedStrings';
import type { StyleTable } from './styles';
/**
 * What the sheet writer hands back besides the part itself.
 */
export interface WorksheetWriteResult {
    xml: string;
    comments: SheetComment[];
    wroteFormula: boolean;
    /**
     * `true` when a dynamic array master (`cm="1"`) was written, so the workbook needs `xl/metadata.xml`.
     */
    wroteDynamicArray: boolean;
}
/**
 * Serializes `xl/worksheets/sheetN.xml` for one snapshot. Child order is schema-fixed; a wrong
 * order makes Excel offer to "repair" the file — this function IS that order.
 */
export declare function worksheetXml(sheet: SheetSnapshot, styles: StyleTable, strings: SharedStringTable, dropped: DroppedFeatures, passwordHash: ProtectionHash | null): WorksheetWriteResult;
