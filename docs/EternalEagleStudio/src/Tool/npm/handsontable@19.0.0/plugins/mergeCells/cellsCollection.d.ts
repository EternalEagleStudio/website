import type { HotInstance } from '../../core/types';
import type { default as CellRange } from '../../3rdparty/walkontable/src/cell/range';
import MergedCellCoords from './cellCoords';
import type { MergeCells } from './mergeCells';
import type { MergeAreaGeometry } from '../../utils/mergeAreas';
/**
 * Defines a container object for the merged cells.
 *
 * @private
 * @class MergedCellsCollection
 */
declare class MergedCellsCollection {
    #private;
    /**
     * Reference to the Merge Cells plugin.
     *
     * @type {MergeCells}
     */
    plugin: MergeCells;
    /**
     * Array of merged cells.
     *
     * @type {MergedCellCoords[]}
     */
    mergedCells: MergedCellCoords[];
    /**
     * Matrix of cells (row, col) that points to the instances of the MergedCellCoords objects.
     *
     * @type {Array}
     */
    mergedCellsMatrix: Map<number, Map<number, MergedCellCoords>>;
    /**
     * The Handsontable instance.
     *
     * @type {Handsontable}
     */
    hot: HotInstance;
    /**
     * Initializes the cells collection with references to the MergeCells plugin and the Handsontable instance.
     */
    constructor(mergeCellsPlugin: MergeCells);
    /**
     * Get a warning message for when the declared merged cell data overlaps already existing merged cells.
     *
     * @param {{ row: number, col: number, rowspan: number, colspan: number }} mergedCell Object containing information
     * about the merged cells that was about to be added.
     * @returns {string}
     */
    static IS_OVERLAPPING_WARNING({ row, col }: {
        row: number;
        col: number;
    }): string;
    /**
     * Get a merged cell from the container, based on the provided arguments. You can provide either the "starting coordinates"
     * of a merged cell, or any coordinates from the body of the merged cell.
     *
     * @param {number} row Row index.
     * @param {number} column Column index.
     * @returns {MergedCellCoords|boolean} Returns a wanted merged cell on success and `false` on failure.
     */
    get(row: number, column: number): false | MergedCellCoords;
    /**
     * Get the first-found merged cell containing the provided range.
     *
     * @param {CellRange} range The range to search merged cells for.
     * @returns {MergedCellCoords | false}
     */
    getByRange(range: CellRange): false | MergedCellCoords;
    /**
     * Get the merged cells that are not trimmed away: every merge except the ones purged from the lookup
     * matrix because all of their rows are trimmed. A purged merge keeps stale visual coordinates in
     * the `mergedCells` list, which can point at rows that other records have moved into. A merge whose
     * rows are only hidden is returned, because hidden rows keep their visual index.
     *
     * @returns {MergedCellCoords[]} The visible merged cells, in the order of the `mergedCells` list.
     */
    getVisibleMergedCells(): MergedCellCoords[];
    /**
     * Get the merged cells that cover any cell of the provided visual row. The cost scales with the
     * number of merged cells covering the row, not with the number of table columns. Merges purged
     * from the lookup matrix (fully hidden) are not returned.
     *
     * @param {number} row Visual row index.
     * @returns {MergedCellCoords[]} Array of merged cells covering the row.
     */
    getByVisualRow(row: number): MergedCellCoords[];
    /**
     * Get the merged cells that cover any cell of the provided visual column. The cost scales with
     * the total number of merged cells, not with the number of table rows. Merges purged from the
     * lookup matrix (fully hidden) are not returned.
     *
     * @param {number} column Visual column index.
     * @returns {MergedCellCoords[]} Array of merged cells covering the column.
     */
    getByVisualColumn(column: number): MergedCellCoords[];
    /**
     * Filters merge cells objects provided by users from overlapping cells. The cells the existing
     * merges occupy are read from the lookup matrix, not the list: a merge whose rows are all trimmed
     * is purged from the matrix and keeps stale coordinates in the list, so it occupies nothing on
     * screen (DEV-3135).
     *
     * @param {{ row: number, col: number, rowspan: number, colspan: number }} mergedCellsInfo The merged cell information object.
     * Has to contain `row`, `col`, `colspan` and `rowspan` properties.
     * @returns {Array<{ row: number, col: number, rowspan: number, colspan: number }>}
     */
    filterOverlappingMergeCells(mergedCellsInfo: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }[]): {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }[];
    /**
     * Get the merged cells contained in the provided range. Each merged cell is returned once, even
     * when it spans multiple cells of the range. The cost scales with the number of merged cells in
     * the collection, not with the area of the range.
     *
     * @param {CellRange} range The range to search merged cells in.
     * @param {boolean} [countPartials=false] If set to `true`, all the merged cells overlapping the range will be taken into calculation.
     * @returns {MergedCellCoords[]} Array of found merged cells, ordered by their first covered cell in row-major order.
     */
    getWithinRange(range: CellRange, countPartials?: boolean): MergedCellCoords[];
    /**
     * Add a merged cell to the container.
     *
     * @param {object} mergedCellInfo The merged cell information object. Has to contain `row`, `col`, `colspan` and `rowspan` properties.
     * @param {boolean} [auto=false] `true` if called internally by the plugin (usually in batch).
     * @returns {MergedCellCoords|boolean} Returns the new merged cell on success and `false` on failure.
     */
    add(mergedCellInfo: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }, auto?: boolean): false | MergedCellCoords;
    /**
     * Checks whether `add()` would accept a merged cell, and warns as `add()` does when it overlaps
     * another one. A merge runs it before it touches the cells, so a merge `add()` would refuse
     * writes no cell meta and leaves no undo step (DEV-159). Both methods decide through the same
     * private check, so a rule cannot reach one of them without the other.
     *
     * `ignoredMergedCells` lists merges that the caller removes before it adds this one:
     * `mergeSelection()` unmerges the merges whose anchor lies inside the range first, and asks here
     * before it touches any of them.
     *
     * @param {object} mergedCellInfo The merged cell information object. Has to contain `row`, `col`, `colspan` and `rowspan` properties.
     * @param {boolean} [auto=false] `true` if called internally by the plugin (usually in batch).
     * @param {MergedCellCoords[]} [ignoredMergedCells=[]] Merged cells to treat as already removed.
     * @returns {boolean} `true` if `add()` would add the merged cell.
     */
    canAdd(mergedCellInfo: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }, auto?: boolean, ignoredMergedCells?: MergedCellCoords[]): boolean;
    /**
     * Adds a merged cell to the list without placing it in the lookup matrix. It is for a merge whose
     * rows are all trimmed: its coordinates are stale, another merge can be drawn there now, and the
     * matrix must not hold it (see `removeFromMatrix()`).
     *
     * @param {object} mergedCellInfo The merged cell information object. Has to contain `row`, `col`, `colspan` and `rowspan` properties.
     * @returns {MergedCellCoords} The new merged cell.
     */
    addOutsideMatrix(mergedCellInfo: {
        row: number;
        col: number;
        rowspan: number;
        colspan: number;
    }): MergedCellCoords;
    /**
     * Remove a merged cell from the container. You can provide either the "starting coordinates"
     * of a merged cell, or any coordinates from the body of the merged cell.
     *
     * @param {number} row Row index.
     * @param {number} column Column index.
     * @returns {MergedCellCoords|boolean} Returns the removed merged cell on success and `false` on failure.
     */
    remove(row: number, column: number): false | MergedCellCoords;
    /**
     * Reports whether the merges changed since the highlight was last recomputed, and clears that mark.
     *
     * @private
     * @returns {boolean}
     */
    takeSelectionHighlightStale(): boolean;
    /**
     * Clear all the merged cells.
     */
    clear(): void;
    /**
     * Check if the provided merged cell overlaps with the others already added. Like `getWithinRange()`,
     * it asks the lookup matrix which merges take up cells: a merge purged from the matrix because all of
     * its rows are trimmed keeps stale visual coordinates and covers no cell on screen.
     *
     * @param {MergedCellCoords} mergedCell The merged cell to check against all others in the container.
     * @param {MergedCellCoords[]} [ignoredMergedCells=[]] Merged cells to leave out of the check.
     * @returns {boolean} `true` if the provided merged cell overlaps with the others, `false` otherwise.
     */
    isOverlapping(mergedCell: MergedCellCoords, ignoredMergedCells?: MergedCellCoords[]): boolean;
    /**
     * Checks whether an area shares a cell with a merge the lookup matrix holds at its own top-left (a merge
     * purged because all of its rows are trimmed does not count, see `isOverlapping()`), leaving out the
     * ignored ones. The cost is the smaller of the area's cell count and the number of merges: adding many
     * small merges reads only their own cells, and one large merge is checked against the merge list instead
     * of every cell it covers.
     *
     * @private
     * @param {MergeAreaGeometry} area The area to check: `row`, `col`, `rowspan` and `colspan`.
     * @param {Function} isIgnored Tells whether a merge is left out of the check.
     * @returns {boolean}
     */
    overlapsLiveMerge(area: MergeAreaGeometry, isIgnored: (mergedCell: MergedCellCoords) => boolean): boolean;
    /**
     * Check whether the provided row/col coordinates direct to a first not hidden cell within merge area.
     *
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @returns {boolean}
     */
    isFirstRenderableMergedCell(row: number, column: number): boolean;
    /**
     * Get the first renderable coords of the merged cell at the provided coordinates.
     *
     * @param {number} row Visual row index.
     * @param {number} column Visual column index.
     * @returns {CellCoords} A `CellCoords` object with the coordinates to the first renderable cell within the
     *                        merged cell.
     */
    getFirstRenderableCoords(row: number, column: number): import("../..").CellCoords;
    /**
     * Gets the start-most visual column index that do not intersect with other merged cells within the provided range.
     *
     * @deprecated Since 19.0.0. The selection steps over merged cells itself now, so nothing in Handsontable
     * calls this method. It will be removed in 20.0.0. There is no replacement.
     * @param {CellRange} range The range to search within.
     * @param {number} visualColumnIndex The visual column index to start the search from.
     * @returns {number}
     */
    getStartMostColumnIndex(range: CellRange, visualColumnIndex: number): number;
    /**
     * Gets the end-most visual column index that do not intersect with other merged cells within the provided range.
     *
     * @deprecated Since 19.0.0. The selection steps over merged cells itself now, so nothing in Handsontable
     * calls this method. It will be removed in 20.0.0. There is no replacement.
     * @param {CellRange} range The range to search within.
     * @param {number} visualColumnIndex The visual column index to start the search from.
     * @returns {number}
     */
    getEndMostColumnIndex(range: CellRange, visualColumnIndex: number): number;
    /**
     * Gets the top-most visual row index that do not intersect with other merged cells within the provided range.
     *
     * @deprecated Since 19.0.0. The selection steps over merged cells itself now, so nothing in Handsontable
     * calls this method. It will be removed in 20.0.0. There is no replacement.
     * @param {CellRange} range The range to search within.
     * @param {number} visualRowIndex The visual row index to start the search from.
     * @returns {number}
     */
    getTopMostRowIndex(range: CellRange, visualRowIndex: number): number;
    /**
     * Gets the bottom-most visual row index that do not intersect with other merged cells within the provided range.
     *
     * @deprecated Since 19.0.0. The selection steps over merged cells itself now, so nothing in Handsontable
     * calls this method. It will be removed in 20.0.0. There is no replacement.
     * @param {CellRange} range The range to search within.
     * @param {number} visualRowIndex The visual row index to start the search from.
     * @returns {number}
     */
    getBottomMostRowIndex(range: CellRange, visualRowIndex: number): number;
    /**
     * Shift the merged cell in the direction and by an offset defined in the arguments.
     *
     * @param {string} direction `right`, `left`, `up` or `down`.
     * @param {number} index Index where the change, which caused the shifting took place.
     * @param {number} count Number of rows/columns added/removed in the preceding action.
     * @param {function(MergedCellCoords): boolean} [canRemove] Decides whether a merge the shift wants
     * to drop may really be dropped. A merge whose rows are partly trimmed occupies fewer visual rows
     * than it owns, so removing all of its *visible* rows must not delete the trimmed ones with them.
     * Such a merge is kept with its coordinates left as the shift found them; the caller re-derives them
     * from the merge's physical rows right after.
     */
    shiftCollections(direction: string, index: number, count: number, canRemove?: (mergedCell: MergedCellCoords) => boolean): void;
    /**
     * Capture the physical indexes covered by every merged cell along an axis.
     *
     * Used by the manual row/column move and column freeze integrations to translate
     * merges through a reorder: the captured spans pin each merge to the underlying
     * data so the merge can be repositioned (and split, if a non-contiguous run
     * results) after the visual sequence changes.
     *
     * @param {'column' | 'row'} axis Which axis the upcoming reorder targets.
     * @returns {Map<MergedCellCoords, number[]>} Map of merge -> physical indexes along the axis.
     */
    capturePhysicalSpans(axis: 'column' | 'row'): Map<MergedCellCoords, number[]>;
    /**
     * Group an ascending list of integers into contiguous runs.
     *
     * @param {number[]} sortedAscending Already-sorted ascending visual indexes.
     * @returns {Array<{ start: number, length: number }>}
     */
    static detectContiguousRuns(sortedAscending: number[]): Array<{
        start: number;
        length: number;
    }>;
    /**
     * Translate the merged cells collection after a manual row/column reorder, splitting
     * merges whose physical indexes are no longer contiguous in the new visual order.
     *
     * Note: single-cell fragments (`colspan === 1 && rowspan === 1`) are dropped because
     * they no longer represent a merge. The user-facing behavior (auto-split + silent drop
     * of singletons) is documented in `docs/content/guides/cell-features/merge-cells/merge-cells.md`
     * under "Behavior during row/column reorder and column freeze". The one exception is a fragment
     * the caller lists in `retainedIndexes`: it shows one cell only because the rest of its rows are
     * trimmed, so it is a merge again as soon as they come back. Both the row and the column callers
     * pass it, since a merge trimmed to one visible row is already `rowspan: 1` before any column move.
     *
     * Every merge is replaced by a new object, so the returned map tells the caller which merges came
     * out of which — the plugin uses it to carry each merge's physical anchor onto its replacements
     * instead of re-deriving one from the post-move visual coordinates.
     *
     * @param {'column' | 'row'} axis Axis that was reordered.
     * @param {Map<MergedCellCoords, number[]>} snapshot Snapshot taken before the reorder.
     * @param {Map<MergedCellCoords, Set<number>>} [retainedIndexes] Per merge, the physical indexes
     * along `axis` whose single-cell fragment must survive the singleton drop. Keyed per merge because
     * two merges in different columns can cover the same rows, and only one of them may be carrying
     * trimmed rows.
     * @returns {Map<MergedCellCoords, MergedCellCoords[]>} Map of the merge before the reorder -> the
     * merges that replaced it. A merge the reorder dropped entirely maps to an empty array.
     */
    translateAfterAxisMove(axis: 'column' | 'row', snapshot: Map<MergedCellCoords, number[]>, retainedIndexes?: Map<MergedCellCoords, Set<number>>): Map<MergedCellCoords, MergedCellCoords[]>;
    /**
     * Relocates a batch of merges in the coords->merge lookup matrix, applying each merge's new visual
     * top-left. Used after re-anchoring to the visible rows on a trimming/sort change. Incremental
     * alternative to a full rebuild — only the cells of the affected merges are touched. Runs in two
     * phases (remove all, then re-add all) so merges that swap visual positions don't clobber each
     * other's freshly written entries.
     *
     * @param {Array<object>} relocations The merges to move together with their new top-left visual
     * `row`/`col` and, when rows inside them have been trimmed away, their new visual `rowspan`.
     */
    relocateInMatrix(relocations: {
        mergedCell: MergedCellCoords;
        row: number;
        col: number;
        rowspan?: number;
    }[]): void;
    /**
     * Removes a batch of merges from the coords->merge lookup matrix without touching the
     * `mergedCells` list. Used to purge merges whose whole visible span has been trimmed away, so their
     * stale entries cannot resolve to a phantom merge once a different row surfaces at the same visual
     * slot. The merges themselves are kept (their physical anchor lets them be re-added when visible).
     *
     * @param {Array<MergedCellCoords>} merges The merges to remove from the matrix.
     */
    removeFromMatrix(merges: MergedCellCoords[]): void;
    /**
     * Drops a batch of merges from both the `mergedCells` list and the lookup matrix, matching them by
     * identity rather than by coordinates. A merge that no longer covers any row has visual coordinates
     * that describe nothing, so {@link MergedCellsCollection#remove}'s coordinate lookup cannot find it.
     *
     * @param {Array<MergedCellCoords>} merges The merges to drop.
     */
    dropMerges(merges: MergedCellCoords[]): void;
    /**
     * Puts existing merges back into the `mergedCells` list, keeping each object (and so everything the
     * plugin keys on it). The lookup matrix is left untouched: the caller places the merges there
     * itself, from their physical anchors.
     */
    restoreMerges(merges: MergedCellCoords[]): void;
}
export default MergedCellsCollection;
