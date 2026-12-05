/**
 * The prefix of a tier token in a license key: `tier:<name>` names a license tier, and a key that names
 * one unlocks every feature whose tiers list it.
 */
export declare const TIER_PREFIX = "tier:";
/**
 * Returns the tiers a key's capability tokens name, in the order they are listed. A token with no name
 * after the prefix names no tier.
 *
 * @param {string[]} capabilities The capability tokens of a key's Handsontable entry.
 * @returns {string[] | null} The tier names, or `null` when the key names no tier.
 */
export declare function getKeyTiers(capabilities: readonly string[]): string[] | null;
