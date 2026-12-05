/**
 * The shared-string table of a workbook being written. Every string cell adds its text here and
 * writes the returned index; identical texts share one entry.
 */
export declare class SharedStringTable {
    #private;
    /**
     * Adds a string and returns its index.
     */
    add(text: string): number;
    /**
     * Total references.
     */
    get count(): number;
    /**
     * Distinct strings.
     */
    get uniqueCount(): number;
    /**
     * Serializes `xl/sharedStrings.xml`.
     */
    toXml(): string;
}
/**
 * The parsed shared-string table. `rich[i]` says entry `i` carried formatting runs, which the
 * reader reports as a dropped feature when the entry is referenced.
 */
export interface ParsedSharedStrings {
    strings: string[];
    rich: boolean[];
}
/**
 * Parses `xl/sharedStrings.xml`. Runs are joined into one string; phonetic runs are skipped.
 */
export declare function parseSharedStrings(xml: string): ParsedSharedStrings;
