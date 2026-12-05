import type { HotInstance } from '../../core/types';
import type { CellChange } from '../../settings';
import type { RowIdOption } from '../../utils/rowId';
/**
 * Writes again the edits a refetch that follows a save dropped. Core drops a change that waits for its validator
 * when `loadData()` replaces the data, and every save DataProvider makes refetches through `loadData()`, so a
 * second edit committed while the first save refetched was lost. The refetch brings the same records back, so the
 * edit is written again into the record it addressed, found by row id, with its own source, and DataProvider's
 * own `afterChange` path validates and saves it. An edit the user confirmed in an editor that a validator then
 * rejected opens the editor again on the record, with the typed text, as it stays open when no load intervenes.
 *
 * Only a set made with a source DataProvider saves is written again, and only when the load that dropped it is a
 * refetch that follows a save. A sort, a filter, a page change, `fetchData()`, or a load DataProvider did not make
 * drops it for good: they bring other rows.
 */
export declare class OvertakenEdits {
    #private;
    /**
     * @param {Core} hot The Handsontable instance.
     * @param {Function} getRowIdOption Returns the `rowId` option.
     */
    constructor(hot: HotInstance, getRowIdOption: () => RowIdOption);
    /**
     * Notes a change set made through `setDataAtCell()` or `setDataAtRowProp()` while an overtaken set waits to be
     * written again: the cells it shares with an overtaken set are marked as written later. A validator's
     * correction belongs to the change it corrects, so it marks nothing.
     *
     * @param {Array} changes The change set.
     * @param {string} [source] The change source.
     */
    trackSet(changes: CellChange[], source: string | undefined): void;
    /**
     * Called right before a refetch that follows a save loads its rows. Every set core still lists as waiting for
     * its validators will be dropped by the load, so the row id each change of a set DataProvider saves addresses is
     * read now, while the rows it was made on are still loaded. The id is read from the record core tracks for the
     * change (`getPhysicalRowOfChange()`), not from the visual row it was made at: a row move or an insert made while
     * it waits leaves another record there. An editor that waits for its validator is closed by
     * the load; its cell and the text the user typed are kept with the set it saved.
     *
     * @param {Function} isSaved Tells whether DataProvider saves a set of the given changes and source.
     */
    overtakeWaitingSets(isSaved: (changes: CellChange[], source: string | undefined) => boolean): void;
    /**
     * Forgets every set. Called on a load that is not a refetch that follows a save, and when the plugin is
     * disabled: such a load drops the waiting sets for good.
     */
    reset(): void;
    /**
     * Writes again a dropped set a refetch that follows a save overtook. Each change goes to the record it
     * addressed, found by its row id, with the set's own source. A change whose record is gone (removed on the
     * server, on another page, or without an id) stays dropped, and so does one whose cell was written again after
     * the load. The change the user confirmed in an editor goes through that editor again, see
     * `#reopenEditor()`.
     *
     * @param {Array} changes The dropped set.
     * @param {string} [source] The change source.
     * @param {Array} rejectedChanges The changes of the set a validator rejected under `allowInvalid: false`.
     */
    writeAgain(changes: CellChange[], source: string | undefined, rejectedChanges: CellChange[]): void;
}
