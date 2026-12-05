import { type DroppedFeatures } from '../../capabilities';
import type { WorkbookSnapshot } from '../../model';
/**
 * The author written into every exported workbook's core properties, and the author every note
 * is attributed to.
 */
export declare const WORKBOOK_AUTHOR = "Handsontable";
/**
 * Serializes a workbook snapshot into `.xlsx` bytes.
 */
export declare function writeWorkbook(snapshot: WorkbookSnapshot, dropped: DroppedFeatures): Promise<Uint8Array>;
