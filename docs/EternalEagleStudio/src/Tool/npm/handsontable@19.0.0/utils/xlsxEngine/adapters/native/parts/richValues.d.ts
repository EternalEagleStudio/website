/**
 * What a cell's value metadata (`vm`) resolves to: an error Excel stores as a rich value (`#SPILL!`,
 * `#CALC!`, ...) with its error code, a picture placed in the cell, or another rich value (a linked
 * data type, an error type this reader does not know).
 */
export type RichValueKind = {
    kind: 'error';
    code: string;
} | {
    kind: 'picture';
} | {
    kind: 'other';
};
/**
 * Resolves a cell's `vm` index (1-based, as the sheet writes it) through `xl/metadata.xml` and the
 * rich-value parts.
 */
export interface RichValueLookup {
    /**
     * What the value metadata at `vm` holds, or `null` when the parts do not resolve it.
     */
    resolve(vm: number): RichValueKind | null;
}
/**
 * Parses `xl/metadata.xml` into the rich value index of each value metadata block: entry `vm - 1`
 * is the index into `rdrichvalue.xml`, or `-1` when that block is not a rich value. A `valueMetadata`
 * block names a metadata type (`rc t`, 1-based) and a block of that type's `futureMetadata` (`rc v`,
 * 0-based); a rich value's future metadata block holds an `rvb` with the rich value index.
 *
 * @param {string} xml The part.
 * @returns {number[]}
 */
export declare function parseValueMetadata(xml: string): number[];
/**
 * One rich value structure: its type (`_error`, `_localImage`, ...) and its key names in order.
 */
export interface RichValueStructure {
    type: string;
    keys: string[];
}
/**
 * Parses `xl/richData/rdrichvaluestructure.xml`.
 *
 * @param {string} xml The part.
 * @returns {RichValueStructure[]}
 */
export declare function parseRichValueStructures(xml: string): RichValueStructure[];
/**
 * One rich value: the index of its structure and its values, in the structure's key order.
 */
export interface RichValue {
    structure: number;
    values: string[];
}
/**
 * Parses `xl/richData/rdrichvalue.xml`.
 *
 * @param {string} xml The part.
 * @returns {RichValue[]}
 */
export declare function parseRichValues(xml: string): RichValue[];
/**
 * Builds the lookup a sheet's `vm` cells are resolved through.
 *
 * @param {number[]} valueMetadata The rich value index of each value metadata block.
 * @param {RichValueStructure[]} structures The rich value structures.
 * @param {RichValue[]} richValues The rich values.
 * @returns {RichValueLookup}
 */
export declare function createRichValueLookup(valueMetadata: number[], structures: RichValueStructure[], richValues: RichValue[]): RichValueLookup;
