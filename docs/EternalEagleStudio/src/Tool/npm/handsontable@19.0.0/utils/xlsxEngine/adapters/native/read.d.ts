import { type DroppedFeatures } from '../../capabilities';
import { type DefinedNameSnapshot, type WorkbookSnapshot } from '../../model';
import { type Relationship } from './parts/package';
/**
 * Resolves each `<sheet>` entry's relationship through ONE `relsById` index, so the lookup costs
 * O(sheets + rels) rather than O(sheets x rels). Exported for the test that counts the element reads
 * (`nativeRelationshipLookup.unit.js`): a linear `find()` per sheet returns the same answer, so no
 * functional test could see the quadratic cost come back.
 *
 * @param {Array} entries The workbook's `<sheet>` entries, each with its `relId`.
 * @param {Array} rels The workbook part's relationships.
 * @returns {Array} The relationship of each entry, `undefined` where none carries its id.
 */
export declare function sheetRelationships(entries: ReadonlyArray<{
    relId: string | undefined;
}>, rels: Relationship[]): Array<Relationship | undefined>;
/**
 * The defined names of a workbook, read from its workbook part with this engine's parser and
 * nothing else: no sheet is read and nothing is recorded. The ExcelJS adapter reads the names this
 * way because ExcelJS's own model loses every name that is not an `$A$1`-style range.
 *
 * @param {ArrayBuffer} buffer The workbook file.
 * @returns {Promise<DefinedNameSnapshot[]>}
 */
export declare function readWorkbookDefinedNames(buffer: ArrayBuffer): Promise<DefinedNameSnapshot[]>;
/**
 * Reads `.xlsx` bytes into a workbook snapshot. The byte cap runs before the archive is opened;
 * the sheet caps run inside the sheet reader before a row is allocated.
 */
export declare function readWorkbook(buffer: ArrayBuffer, dropped: DroppedFeatures): Promise<WorkbookSnapshot>;
