import { type DroppedFeatures } from './capabilities';
/**
 * Returns the thread an Excel 365 threaded-comment note carries, without the notice in front of
 * it: the comment and its replies, one entry per line group, joined with a line feed. Who wrote
 * each entry, and when, is in the thread part, which neither adapter reads. Returns `null` for
 * any other note, including one that merely starts with the header line.
 *
 * Only the English notice is recognized. If a localized Excel writes a translated one, that note
 * imports as written, notice included, and nothing is recorded.
 *
 * @param {string} text The note text, as read.
 * @returns {string|null}
 */
export declare function unwrapThreadedComment(text: string): string | null;
/**
 * The comment a cell imports for the note text it carries. A threaded-comment note is unwrapped
 * (`unwrapThreadedComment`) and `DROPPED_FEATURES.threadedComments` recorded ONCE per read, so the
 * import result says the thread's metadata was flattened without counting every cell. Shared by
 * both adapters, which must agree on it.
 *
 * @param {string} text The note text, as read.
 * @param {DroppedFeatures} dropped The read's dropped features.
 * @returns {string}
 */
export declare function noteToComment(text: string, dropped: DroppedFeatures): string;
