import type { HotInstance } from '../types';
import type { RenderChangeTracker } from './renderChangeTracker';
/**
 * Translates a renderable (rendered DOM) index pair into visual indexes.
 */
type RenderableToVisual = (renderedRow: number, renderedColumn: number) => [number, number];
/**
 * Paints cells for the rendering engine, and decides per cell whether the paint is needed.
 *
 * The engine asks `shouldPaint()` before it resets a cell element and `paint()` right after. Both
 * need the same resolution (meta, value, renderer), so the first keeps it for the second and a
 * cell is resolved once per draw whichever way the decision goes. A cell whose `renderMode` is
 * `'always'` is always painted; a cell in `'onChange'` mode is painted only when its stamp – what
 * the element showed after its last paint – differs from what this draw would paint.
 */
export declare class CellPainter {
    #private;
    /**
     * Creates a painter for one Handsontable instance.
     *
     * @param {HotInstance} hot The Handsontable instance.
     * @param {RenderChangeTracker} tracker The instance's render tracker.
     * @param {Function} toVisual Translates renderable indexes into visual ones.
     */
    constructor(hot: HotInstance, tracker: RenderChangeTracker, toVisual: RenderableToVisual);
    /**
     * Tells the engine whether the cell element has to be reset and painted on this draw.
     *
     * @param {number} renderedRow The renderable row index.
     * @param {number} renderedColumn The renderable column index.
     * @param {HTMLTableCellElement} TD The cell element that holds the cell on this draw.
     * @param {string} band The identity of the rendered band the element belongs to (the overlay with
     *   its offsets and sizes).
     * @param {string|null} [stableBand=null] The stable identity the engine offers (the overlay name
     *   alone) where the rows keep their elements across a scroll, or `null` where they do not.
     * @returns {boolean}
     */
    shouldPaint(renderedRow: number, renderedColumn: number, TD: HTMLTableCellElement, band: string, stableBand?: string | null): boolean;
    /**
     * Paints the cell into the element: runs the renderer hooks and the renderer, then records the
     * stamp when the cell is in `'onChange'` mode.
     *
     * @param {number} renderedRow The renderable row index.
     * @param {number} renderedColumn The renderable column index.
     * @param {HTMLTableCellElement} TD The cell element to paint into.
     */
    paint(renderedRow: number, renderedColumn: number, TD: HTMLTableCellElement): void;
}
export {};
