/**
 * Returns the offset the transform currently applies, in physical pixels. `x` is negative in RTL,
 * where the spreader moves away from the hider's right edge. Zero while the transform is lifted:
 * the insets position the element then, and the offset chain already accounts for those.
 *
 * @param {HTMLElement} spreader The spreader element.
 * @returns {{ x: number, y: number }}
 */
export declare function getSpreaderOffset(spreader: HTMLElement): {
    x: number;
    y: number;
};
/**
 * Records one axis of the spreader offset and, unless the write is suspended, applies the
 * resulting transform. A write that changes nothing is skipped: the master spreader's vertical
 * axis is written by the top AND the bottom overlay on every draw, with the same value.
 *
 * @param {HTMLElement} spreader The spreader element.
 * @param {'x' | 'y'} axis The axis to set.
 * @param {number} value The offset in physical pixels.
 * @param {boolean} [suspended=false] When `true` only the record is updated - the sticky-scroll
 * strategy owns the element's position for the duration of a scrollbar drag.
 */
export declare function setSpreaderOffset(spreader: HTMLElement, axis: 'x' | 'y', value: number, suspended?: boolean): void;
/**
 * Writes the recorded offset to the element as a transform and marks it applied. A zero offset
 * clears the property so an unscrolled grid carries no transform at all.
 *
 * @param {HTMLElement} spreader The spreader element.
 */
export declare function applySpreaderTransform(spreader: HTMLElement): void;
/**
 * Removes the transform and marks it lifted, keeping the recorded offset so it can be re-applied.
 * While lifted, `getSpreaderOffset()` reports zero.
 *
 * @param {HTMLElement} spreader The spreader element.
 */
export declare function clearSpreaderTransform(spreader: HTMLElement): void;
