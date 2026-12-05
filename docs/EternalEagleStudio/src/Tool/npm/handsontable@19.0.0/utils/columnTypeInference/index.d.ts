import type { InferColumnTypesOptions, InferColumnTypesResult } from './types';
export type { InferColumnTypesOptions, InferColumnTypesResult, InferredCellType, InferredColumn, InferredColumnSettings, InferredColumnStats, InferredInputFormat, } from './types';
/**
 * The rows `inferColumnTypes()` and `convertToInferredTypes()` take: arrays of values, or objects
 * keyed by column property. Read-only arrays, and rows typed with an interface, are accepted.
 */
export type InferenceData = ReadonlyArray<ReadonlyArray<unknown>> | ReadonlyArray<object>;
/**
 * What `convertToInferredTypes()` returns for the data it takes: the same row shape, with cells typed
 * `unknown`, since a converted cell is a number, a boolean, or a string whatever the input held.
 */
export type ConvertedData<T extends InferenceData> = T extends ReadonlyArray<ReadonlyArray<unknown>> ? unknown[][] : Record<string, unknown>[];
/**
 * Infers a cell type and format for every column of raw, untyped data: rows parsed from a CSV
 * file, pasted text split into cells, or values from an API. The function is pure and
 * deterministic. It reads `sampleSize` rows (the first ones, or with `sampling: 'spread'` rows
 * spaced evenly across the data), never the host's locale, and returns the same result for the
 * same input.
 *
 * Each column comes back as `{ settings, confidence, inputFormat, title, stats }`. `settings` uses
 * the names of the grid's column options (`type`, `numericFormat`, `dateFormat`, `dateTimeFormat`,
 * `timeFormat`, `source`, and `data` for object rows), so it can be passed to `columns` as it is; the rest
 * describes the inference. Pass the data through `convertToInferredTypes()` before loading it, so
 * the values match what each cell type stores.
 */
export declare function inferColumnTypes(data: InferenceData, options?: InferColumnTypesOptions | null): InferColumnTypesResult;
/**
 * Returns a copy of the data with every value converted to what the column's inferred cell type
 * stores: a number for `numeric`, `YYYY-MM-DD` for `date`, `YYYY-MM-DDTHH:mm:ss` for
 * `intl-datetime`, `HH:mm:ss` for `time`, and a boolean for `checkbox`. A `Date` converts to its
 * local date and time, which is how the grid reads an `intl-datetime` value. Every row is converted,
 * not only the sampled ones. A value the column cannot read is kept as it is, so the cell type's
 * validator marks it. The input is never changed. The cells of the result are no longer the input's
 * type, which is why it is typed `unknown`.
 *
 * When the result says the first row is a header (`headerRow`), that row is left out: its cells are
 * the columns' `title`s.
 */
export declare function convertToInferredTypes<T extends InferenceData>(data: T, result: InferColumnTypesResult): ConvertedData<T>;
