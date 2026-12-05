export type SelectionAttribute = [string, string | number | boolean];
/**
 * Builds the signature of a class name list and an attribute list.
 *
 * @param {string[]} classNames The class names the pass wants on the element.
 * @param {Array<[string, string|number|boolean]>} attributes The attributes the pass wants on the element.
 * @returns {string}
 */
export declare function buildSelectionSignature(classNames: string[], attributes: SelectionAttribute[]): string;
/**
 * Expands the per-class occurrence counts a layered selection produced into the class name list:
 * one occurrence is the class itself, each further occurrence adds `<className>-<n>`.
 *
 * @param {Map<string, number>} classNamesLayers The class name → occurrence count map.
 * @returns {string[]}
 */
export declare function expandLayeredClassNames(classNamesLayers: Map<string, number>): string[];
/**
 * Returns the signature the selection pass last applied to the element, or `undefined` when the
 * element carries nothing (never selected, or wiped by a renderer since).
 *
 * @param {HTMLElement} element The cell or header element.
 * @returns {string|undefined}
 */
export declare function getAppliedSelection(element: HTMLElement): string | undefined;
/**
 * Writes the classes and attributes on the element and records their signature.
 *
 * @param {HTMLElement} element The cell or header element.
 * @param {string[]} classNames The class names to add.
 * @param {Array<[string, string|number|boolean]>} attributes The attributes to set.
 * @param {string} signature The signature built from the same class names and attributes.
 */
export declare function applySelection(element: HTMLElement, classNames: string[], attributes: SelectionAttribute[], signature: string): void;
/**
 * Removes the classes and attributes recorded in the element's signature and forgets it. A no-op
 * for an element that carries nothing.
 *
 * @param {HTMLElement} element The cell or header element.
 */
export declare function removeAppliedSelection(element: HTMLElement): void;
/**
 * Forgets what the selection pass applied to the element without touching the DOM. The renderers
 * call it right after they reset an element's classes and attributes, so the record matches the
 * (now empty) element again.
 *
 * @param {HTMLElement} element The cell or header element that was just wiped.
 */
export declare function clearAppliedSelection(element: HTMLElement): void;
