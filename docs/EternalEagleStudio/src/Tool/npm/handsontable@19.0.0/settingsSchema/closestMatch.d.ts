/**
 * Counts the single-character insertions, deletions, and substitutions that turn one string into
 * the other (the Levenshtein distance). Compares UTF-16 code units, which is enough for the
 * identifiers it is meant for.
 *
 * @param {string} a The first string.
 * @param {string} b The second string.
 * @returns {number} The edit distance.
 */
export declare function getEditDistance(a: string, b: string): number;
/**
 * Finds the candidate a misspelled word most likely meant, for a "did you mean" hint. A candidate
 * that differs in letter case only wins outright. Otherwise the candidate with the smallest
 * edit distance wins, as long as the distance is at most a third of the word's length (and at
 * least 2), so an unrelated word gets no suggestion. Of two equally close candidates, one that
 * starts with the word wins (`columnSort` means `columnSorting` rather than `columns`), then the
 * first one listed.
 *
 * @param {string} word The misspelled word.
 * @param {string[]} candidates The words to choose from.
 * @returns {string|null} The closest candidate, or `null` when none is close enough.
 */
export declare function findClosestMatch(word: string, candidates: string[]): string | null;
