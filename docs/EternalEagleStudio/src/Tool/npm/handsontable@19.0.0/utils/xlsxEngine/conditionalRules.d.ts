import { type DroppedFeatures } from './capabilities';
/**
 * The formula a `timePeriod` rule means for a period, relative to the top-left cell of the range
 * it formats, or `undefined` for a period `ST_TimePeriod` does not list.
 *
 * @param {string} period The rule's `timePeriod`.
 * @param {string} topLeft The top-left cell of the rule's range, without `$` (for example `A1`).
 * @returns {string|undefined}
 */
export declare function timePeriodFormula(period: string, topLeft: string): string | undefined;
/**
 * Whether a conditional formatting rule is one a writer can express, recording why when it is not.
 *
 * The rules are the export option's own, untrusted objects. The native writer judges every rule
 * while it writes it (`parts/conditionalFormatting.ts`); the ExcelJS adapter screens the rules with
 * this before ExcelJS sees them, so both engines drop the same malformed rules under the same
 * names. Unscreened, ExcelJS threw on them - `Cannot create property 'priority' on string` for a
 * rule that is not an object, `Cannot read properties of undefined (reading '0')` for an
 * `expression` with no formula, `Cannot read properties of undefined (reading 'forEach')` for a
 * color scale, data bar or icon set with no `cfvo`.
 *
 * - A rule that is not an object, or carries no string `type`: `conditionalFormatting:invalid`.
 * - An `expression` rule with no formula: `conditionalFormatting:expression`.
 * - A `timePeriod` rule with no string period, or with no formula and a period `ST_TimePeriod`
 * does not list: `conditionalFormatting:timePeriod`. A known period needs no formula: both
 * writers build the one ExcelJS documents (`timePeriodFormula`).
 * - A `colorScale`, `dataBar` or `iconSet` rule with no `cfvo` list, or one with an entry that is
 * not an object (a color scale also with no `color` list): `conditionalFormatting:<type>`. A
 * `null` entry made ExcelJS throw `Cannot read properties of null`. The `color` entries need no
 * check: a color scale with `null` colors exports fine.
 *
 * Every other rule passes, including the kinds only ExcelJS writes (data bars, color scales).
 *
 * @param {*} candidate The rule.
 * @param {DroppedFeatures} dropped Where a refusal is recorded.
 * @returns {boolean}
 */
export declare function isWritableConditionalRule(candidate: unknown, dropped: DroppedFeatures): boolean;
/**
 * Whether a `<cfRule type>` is a kind the native reader does not rebuild: its look lives in child
 * elements (`<colorScale>`, `<dataBar>`, `<iconSet>`) the reader does not read, and the bare
 * `{ type, priority }` it would rebuild is a rule no writer can write.
 *
 * @param {string} type The `<cfRule type>` attribute.
 * @returns {boolean}
 */
export declare function isUnreadConditionalRuleKind(type: string): boolean;
