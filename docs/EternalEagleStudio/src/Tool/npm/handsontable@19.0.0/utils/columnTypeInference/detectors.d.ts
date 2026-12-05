import { type BooleanValues, type CompiledDateFormat } from './values';
import type { DetectedColumn } from './types';
/**
 * The column-wide inputs every detector shares.
 */
export interface DetectionContext {
    /**
     * The decimal separator of the locale, used when the column does not settle it.
     */
    localeDecimalSeparator: '.' | ',';
    /**
     * The day and month order of the locale, used when the column does not settle it.
     */
    localeDateOrder: 'DMY' | 'MDY';
    /**
     * The region of the locale, which picks the currency a shared symbol (`$`, `kr`) stands for.
     */
    region: string;
    /**
     * The most distinct values a dropdown column may have, or `0` when dropdowns are off.
     */
    maxDropdownOptions: number;
    /**
     * The formats from the `dateFormats` option. When there are any, they replace the built-in
     * year-last reading.
     */
    dateFormats: CompiledDateFormat[];
    /**
     * The words from the `booleanValues` option, or `null` when it is not set.
     */
    booleanValues: BooleanValues | null;
    /**
     * Reads a value as a boolean, the `booleanValues` words included.
     */
    readBoolean: (value: unknown) => boolean | null;
}
/**
 * What a detector found: the column settings it proposes, how many values it read, and a factor
 * the confidence is scaled by when the reading leaned on the locale.
 */
export interface Detection {
    /**
     * The proposed column settings and the way the values were written.
     */
    column: DetectedColumn;
    /**
     * How many of the non-blank values the proposed settings read.
     */
    matched: number;
    /**
     * A factor below `1` when the reading is ambiguous.
     */
    certainty: number;
    /**
     * Set on a type that is only a fallback for strings. It reads every string, so it always has the
     * largest share; it wins only when no other detector reaches the confidence floor.
     */
    fallback?: boolean;
}
/**
 * A detector reads a column's non-blank sampled values and proposes one cell type, or returns
 * `null` when the type does not apply at all.
 */
type Detector = (values: unknown[], context: DetectionContext) => Detection | null;
/**
 * The detectors in the order they are tried. The one that reads the largest share of the values wins
 * once it reaches the floor, and on equal shares the earlier one does, so the order is the
 * tie-break rule.
 */
export declare const DETECTORS: Detector[];
/**
 * Returns the detectors in the order they are tried for the given options. Dates go first only when
 * a listed format can tie with `numeric` (`CompiledDateFormat#numberLike`): in front, every numeric
 * column would first run a date pass per format that cannot change its result.
 */
export declare function getDetectors(context: DetectionContext): Detector[];
export {};
