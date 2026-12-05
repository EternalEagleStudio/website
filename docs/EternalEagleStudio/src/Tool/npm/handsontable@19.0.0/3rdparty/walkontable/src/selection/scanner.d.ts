import type { WalkontableInstance } from '../types';
import type Selection from './selection';
/**
 * The cell elements a selection layer resolved to, each with every source coordinate that
 * resolved to it (a merged cell's element is reached from each coordinate the block covers).
 * The coordinates let the manager ask the `onAfterDrawSelection` setting for a plugin's extra
 * class on every draw, for every coordinate, because that answer depends on plugin state
 * (MergeCells answers only for a block's first renderable coordinate, and only when every
 * selection layer covers the block) and cannot be cached with the elements.
 */
export interface CellScanResult {
    cells: Map<HTMLElement, Array<[number, number]>>;
}
/**
 * Selection scanner module scans the rendered cells and headers and if it finds an intersection with
 * the coordinates of the Selection class (highlight) it returns the DOM elements.
 *
 * @private
 */
export declare class SelectionScanner {
    #private;
    /**
     * Sets the Walkontable instance that will be taking into account while scanning the table.
     *
     * @param {Walkontable} activeOverlaysWot The Walkontable instance.
     * @returns {SelectionScanner}
     */
    setActiveOverlay(activeOverlaysWot: WalkontableInstance | null): this;
    /**
     * Sets the Selection instance to process.
     *
     * @param {Selection} selection The Selection instance.
     * @returns {SelectionScanner}
     */
    setActiveSelection(selection: Selection | null): this;
    /**
     * Scans the header elements (TH) the selection covers, based on the selection type. Header scans
     * run hooks that let plugins redirect a header, so the result is never cached.
     *
     * @returns {Set<HTMLElement>}
     */
    scanHeaders(): Set<HTMLElement>;
    /**
     * Scans the cell elements (TD) the selection covers, based on the selection type. The result is
     * a pure function of the selection corners and the rendered band, so the manager caches it.
     *
     * @returns {CellScanResult}
     */
    scanCells(): CellScanResult;
    /**
     * Scans the table (only rendered headers) and collect all column headers (TH) that match
     * the coordinates passed in the Selection instance.
     *
     * @param {function(HTMLTableElement): void} callback The callback function to trigger.
     */
    scanColumnsInHeadersRange(callback: (element: HTMLElement) => void): void;
    /**
     * Scans the table (only rendered headers) and collect all row headers (TH) that match
     * the coordinates passed in the Selection instance.
     *
     * @param {function(HTMLTableElement): void} callback The callback function to trigger.
     */
    scanRowsInHeadersRange(callback: (element: HTMLElement) => void): void;
    /**
     * Scans the table (only rendered cells) and collect all cells (TR) that match
     * the coordinates passed in the Selection instance.
     *
     * @param {function(HTMLTableElement): void} callback The callback function to trigger.
     */
    scanCellsRange(callback: (element: HTMLElement, sourceRow: number, sourceColumn: number) => void): void;
    /**
     * Scans the table (only rendered cells) and collects all cells (TR) that match the coordinates
     * passed in the Selection instance but only for the X axis (rows).
     *
     * @param {function(HTMLTableElement): void} callback The callback function to trigger.
     */
    scanRowsInCellsRange(callback: (element: HTMLElement, sourceRow: number, sourceColumn: number) => void): void;
    /**
     * Scans the table (only rendered cells) and collects all cells (TR) that match the coordinates
     * passed in the Selection instance but only for the Y axis (columns).
     *
     * @param {function(HTMLTableElement): void} callback The callback function to trigger.
     */
    scanColumnsInCellsRange(callback: (element: HTMLElement, sourceRow: number, sourceColumn: number) => void): void;
}
