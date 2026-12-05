/**
 * Tells whether two dialog descriptions would render the same dialog. Plain objects (`a11y`, `template`) and
 * arrays (`template.buttons`) are compared by value, so a wrapper that sends an equal object on every render does
 * not count as a change. Anything else is compared by identity: a content element or a button callback is the same
 * only when it is the same object. A generic deep comparison does not fit here, because it reads an element or a
 * function as an empty value and would call two different contents equal.
 *
 * @param {*} first The first value.
 * @param {*} second The second value.
 * @returns {boolean}
 */
export declare function isSameDialogDescription(first: unknown, second: unknown): boolean;
