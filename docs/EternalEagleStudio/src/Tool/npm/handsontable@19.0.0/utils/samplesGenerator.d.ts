/**
 * A merged block that a sampled value belongs to, when the sampled cell is not the block's top-left cell: the
 * block's top-left cell, and the number of columns it spans from the sampled cell on.
 */
type SampleBlock = {
    row: number;
    col: number;
    colspan: number;
};
type DataFactoryResult = false | {
    value: unknown;
    bundleSeed?: string;
    block?: SampleBlock;
};
type DataFactory = (row: number, col: number, instance: SamplesGenerator) => DataFactoryResult;
type SampleEntry = {
    needed: number;
    strings: Array<{
        value: unknown;
        col?: number;
        row?: number;
        block?: SampleBlock;
    }>;
};
type SampleRange = {
    from: number;
    to: number;
} | number[];
type SamplingOptions = {
    samplingRatio: unknown;
    allowDuplicates: boolean;
};
/**
 * @class SamplesGenerator
 */
declare class SamplesGenerator {
    #private;
    /**
     * Number of samples to take of each value length.
     *
     * @type {number}
     */
    static get SAMPLE_COUNT(): number;
    /**
     * Samples prepared for calculations.
     *
     * @type {Map}
     * @default {null}
     */
    samples: Map<string | number, object> | null;
    /**
     * Function which give the data to collect samples.
     *
     * @type {Function}
     */
    dataFactory: DataFactory | null;
    /**
     * Custom number of samples to take of each value length.
     *
     * @type {number}
     * @default {null}
     */
    customSampleCount: number | null;
    /**
     * `true` if duplicate samples collection should be allowed, `false` otherwise.
     *
     * @type {boolean}
     * @default {false}
     */
    allowDuplicates: boolean;
    /**
     * `true` if hidden samples should be included, `false` otherwise.
     *
     * @type {boolean}
     * @default {false}
     */
    includeHidden: boolean;
    /**
     * Initializes the samples generator with the data factory function used to retrieve cell values during sampling.
     */
    constructor(dataFactory: DataFactory);
    /**
     * Get the sample count for this instance.
     *
     * @returns {number}
     */
    getSampleCount(): number;
    /**
     * Resolves a `samplingRatio` option into a usable sample count.
     *
     * Anything that is not a whole number above zero resolves to `null`, meaning the default
     * {@link SamplesGenerator.SAMPLE_COUNT}. That covers the option being absent, but also the values
     * that used to be stored raw and then quietly broke the sampler: `true` and `[]` became `NaN`,
     * which made every later comparison report a change because `NaN !== NaN`; a negative number
     * became a `needed` count that collected no samples at all; and the string `'6'` compared as
     * different from the number `6`.
     *
     * @param {*} samplingRatio The raw option value.
     * @returns {number|null} The sample count to use, or `null` for the default.
     */
    static resolveSampleCount(samplingRatio: unknown): number | null;
    /**
     * Applies both sampling options at once and reports whether either of them changed.
     *
     * Callers use the return value to decide whether the sizes they measured earlier are still
     * usable. Both options change which cells end up in a sample, so a size measured under the
     * previous options cannot be trusted once they change - the auto-size plugins answer a `true`
     * here by re-measuring.
     *
     * The raw `samplingRatio` is resolved here rather than by each caller, so that every plugin
     * reading the option agrees on what it means. See {@link SamplesGenerator.resolveSampleCount}.
     *
     * @param {object} options The sampling options to apply.
     * @param {*} options.samplingRatio The raw `samplingRatio` option value.
     * @param {boolean} options.allowDuplicates `true` to allow duplicate values.
     * @returns {boolean} `true` when at least one option changed its value.
     */
    applySamplingOptions({ samplingRatio, allowDuplicates }: SamplingOptions): boolean;
    /**
     * Sets the sampler to the mode where it will generate samples for hidden indexes.
     *
     * @param {boolean} includeHidden `true` to include hidden indexes, `false` otherwise.
     */
    setIncludeHidden(includeHidden: boolean): void;
    /**
     * Generate samples for row. You can control which area should be sampled by passing `rowRange` object and `colRange` object.
     *
     * @param {object|number} rowRange The rows range to generate the samples.
     * @param {object|number[]} colRange The column range (or an explicit list of column indexes) to generate the samples.
     * @returns {object}
     */
    generateRowSamples(rowRange: number | {
        from: number;
        to: number;
    }, colRange: SampleRange): Map<any, any>;
    /**
     * Generate samples for column. You can control which area should be sampled by passing `colRange` object and `rowRange` object.
     *
     * @param {object|number} colRange The columns range to generate the samples.
     * @param {object|number[]} rowRange The row range (or an explicit list of row indexes) to generate the samples.
     * @returns {object}
     */
    generateColumnSamples(colRange: number | {
        from: number;
        to: number;
    }, rowRange: SampleRange): Map<any, any>;
    /**
     * Generate collection of samples.
     *
     * @param {string} type Type to generate. Can be `col` or `row`.
     * @param {object|number[]} range The range (or an explicit list of indexes) to generate the samples.
     * @param {object|number} specifierRange The range to generate the samples.
     * @returns {Map}
     */
    generateSamples(type: string, range: SampleRange, specifierRange: number | {
        from: number;
        to: number;
    }): Map<any, any>;
    /**
     * Generate sample for specified type (`row` or `col`).
     *
     * When `existingSamples` is provided, the new samples are accumulated into it instead of a fresh
     * map. This lets callers sweep a large range in slices (e.g. one slice per animation frame)
     * while keeping the per-bucket sample limits and the duplicate detection working across slices.
     *
     * @param {string} type Samples type `row` or `col`.
     * @param {object|number[]} range The range (or an explicit list of indexes) to generate the samples.
     * @param {number} specifierValue The row (for `row` type) or column (for `col` type) index to sample.
     * @param {Map} [existingSamples] A samples map from a previous call to accumulate into.
     * @returns {Map}
     */
    generateSample(type: string, range: SampleRange, specifierValue: number, existingSamples?: Map<string, SampleEntry>): Map<string, SampleEntry>;
    /**
     * Generates one samples map from already-known values, bypassing the data factory. Used to
     * bucket-and-cap values that can no longer be read from the data source (e.g. the previous
     * cell values carried by a change batch).
     *
     * @param {string} type Samples type `row` or `col`.
     * @param {Array} entries An array of `{ index, value }` objects, where `index` is the
     * opposite-axis index the value belongs to (a row index for `col` type samples).
     * @returns {Map}
     */
    generateSampleFromValues(type: string, entries: Array<{
        index: number;
        value: unknown;
    }>): Map<string, SampleEntry>;
}
export default SamplesGenerator;
