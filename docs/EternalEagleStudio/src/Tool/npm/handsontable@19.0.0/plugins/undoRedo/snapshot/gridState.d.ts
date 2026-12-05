import type { HotInstance } from '../../../core/types';
import type { PluginRestoreContext } from '../../base';
import { type IndexMapperSnapshot } from '../../../translations/indexMapperSnapshot';
/**
 * The table settings an action can change without going through a plugin: `alter()` shifts the
 * frozen row and column counts and splices an array `colHeaders`, and ManualColumnFreeze changes
 * the frozen column count.
 */
export interface GridSettingsSnapshot {
    readonly fixedRowsTop: number;
    readonly fixedRowsBottom: number;
    readonly fixedColumnsStart: number;
    readonly fixedColumnsEnd: number;
    readonly colHeaders: readonly string[] | null;
}
/**
 * Everything UndoRedo puts back when it restores a step, apart from the data and the cell meta,
 * which travel as a journal. Every part is shared by reference with the snapshot before it when it
 * did not change, so a chain of snapshots costs memory only for what actually changed.
 */
export interface GridStateSnapshot {
    readonly rows: IndexMapperSnapshot;
    readonly columns: IndexMapperSnapshot;
    readonly settings: GridSettingsSnapshot;
    /**
     * The state each enabled plugin returned from `captureState()`, by plugin name.
     */
    readonly plugins: ReadonlyMap<string, unknown>;
    /**
     * The source shape each enabled plugin returned from `captureSourceStructure()`, by plugin name.
     */
    readonly sourceStructures: ReadonlyMap<string, unknown>;
}
/**
 * Captures and restores the grid state UndoRedo snapshots. See `GridStateSnapshot`.
 */
export declare class GridStateTracker {
    #private;
    /**
     * Starts tracking the grid.
     *
     * @param {HotInstance} hot The Handsontable instance.
     */
    constructor(hot: HotInstance);
    /**
     * Captures the grid state. When nothing changed since the previous capture, the previous snapshot
     * itself is returned.
     *
     * @returns {GridStateSnapshot}
     */
    capture(): GridStateSnapshot;
    /**
     * Tells whether every plugin that recorded a source shape in the snapshot can put it back. A shape
     * that cannot be restored leaves the recorded rows without the data they address.
     *
     * @param {GridStateSnapshot} snapshot The snapshot to restore.
     * @returns {boolean}
     */
    canRestoreSourceStructures(snapshot: GridStateSnapshot): boolean;
    /**
     * Puts back the source shape of every plugin that recorded one. Runs before any recorded data
     * change is replayed. With `changedFrom` (see `restore()`), a shape the step did not change is kept.
     *
     * @param {GridStateSnapshot} snapshot The snapshot to restore.
     * @param {GridStateSnapshot} [changedFrom] The snapshot from the other side of the step.
     */
    restoreSourceStructures(snapshot: GridStateSnapshot, changedFrom?: GridStateSnapshot): void;
    /**
     * Puts the index maps, the plugin states and the settings back, in that order: a plugin's restore
     * reads the visual index space, which the maps define.
     *
     * Given `changedFrom` – the snapshot from the other side of an undo step – only the parts the step
     * changed are written back (the two snapshots share every part the step left alone), so a change
     * made outside any step since, such as a trim a settings update applied, survives the undo. A step
     * that inserts or removes rows or columns changes the length of every index map, so the two
     * snapshots share no map; `restoreStep()` puts back the trims and hides such a step left alone
     * after this call. Without `changedFrom`, everything the snapshot records is written back.
     *
     * @param {GridStateSnapshot} snapshot The snapshot to restore.
     * @param {object} [options] Restore options.
     * @param {GridStateSnapshot} [options.changedFrom] The snapshot from the other side of the step.
     * @param {GridStateSnapshot} [options.base] The state before the restore started. The settings the
     *   step did not change are put back to it, and so are, with `forceOrder`, the plugin states the
     *   step did not change – a journal replay can move both. Without it, they are left as they are.
     * @param {boolean} [options.forceOrder=false] Write the row and column order and the trimming maps back
     *   even when the step did not change them – a replay reset them to the physical order.
     * @param {string} [options.direction] `'undo'` or `'redo'`, handed to the plugins with `changedFrom`.
     * @param {Function} [options.toRestoredIndex] Maps a physical index of `changedFrom` to the restored grid,
     *   handed to the plugins with `changedFrom` when `forceOrder` is set.
     */
    restore(snapshot: GridStateSnapshot, { changedFrom, base, forceOrder, direction, toRestoredIndex }?: {
        changedFrom?: GridStateSnapshot;
        base?: GridStateSnapshot;
        forceOrder?: boolean;
        direction?: 'undo' | 'redo';
        toRestoredIndex?: PluginRestoreContext['toRestoredIndex'];
    }): void;
    /**
     * Resets the row and column order to the identity and lifts every trim, so a visual index names
     * the physical index of the same number while a journal is replayed. Hiding maps are left alone:
     * they do not move visual indexes. The caller restores the snapshot afterwards.
     */
    resetToPhysicalOrder(): void;
    /**
     * Forgets the previous capture, so the next one copies everything again.
     */
    reset(): void;
    /**
     * Stops tracking the grid.
     */
    destroy(): void;
}
