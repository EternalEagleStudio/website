import type { HotInstance } from '../core/types';
import type { SanitizerContext, TextExtractorContext, TextExtractorFn } from '../core/settings';
/**
 * Re-exported for parity with `utils/sanitizer.ts`, whose consumers hold a resolved function.
 *
 * Treat this as reachable by consumers, not sealed - the published `exports` map has no `./utils/*`
 * entry, but classic `moduleResolution: node` ignores `exports` entirely and `tmp/utils/*.d.ts` ships
 * untrimmed. `TextExtractorContext` is published from `handsontable` itself, which is where users
 * should take it from.
 */
export type { TextExtractorFn } from '../core/settings';
/**
 * Reads the grid-level `textExtractor` option.
 *
 * Every surface that needs a text projection of grid content goes through this module, so they
 * cannot drift apart on the fallback value or on how the option is looked up. `false` is the
 * fallback, which leaves content exactly as it is.
 *
 * @param {object} hot The Handsontable instance.
 * @returns {boolean|Function} The configured extractor, or `false` when none is set.
 */
export declare function getTextExtractor(hot: HotInstance): boolean | TextExtractorFn;
/**
 * Projects a grid value into the form a non-DOM consumer needs, following the `textExtractor` option.
 *
 * This is the extension point: a plugin that hands grid content to a file, the clipboard, a printer
 * or an assistive technology calls this with a context of its own, and inherits whatever policy the
 * user configured. No change to the option or to core is needed to add a consumer.
 *
 * Values that are not strings are returned untouched. Only a string can carry markup, and a
 * spreadsheet cell needs the number `42` rather than the text `"42"`.
 *
 * @param {object} hot The Handsontable instance.
 * @param {*} value The value to project.
 * @param {string} context The consumer surface, passed to a configured extractor function.
 * @param {string} [sanitizerContext='header'] The DOM surface the content belongs to, passed to a
 *   configured `sanitizer` when the built-in extraction runs. Every surface shipping today renders
 *   as a header; a consumer of other content passes its own.
 * @returns {*} The projected value, or the input unchanged when no extractor applies.
 */
export declare function extractText<T>(hot: HotInstance, value: T, context: TextExtractorContext, sanitizerContext?: SanitizerContext): T | string;
