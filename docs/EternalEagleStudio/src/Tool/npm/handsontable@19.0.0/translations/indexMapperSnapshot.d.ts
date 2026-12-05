import type { IndexMapper } from './indexMapper';
import type { IndexMap } from './maps/indexMap';
/**
 * The state of one index map, detached from the map. Every variant is immutable: a snapshot is
 * shared between the undo steps that did not change the map, so nothing may write into it.
 *
 * - `default`: every value is the map's default (an identity sequence, a boolean map with nothing
 *   hidden or trimmed). Nothing is copied, so a grid that never sorts or hides pays nothing.
 * - `sequence`: a materialized indexes sequence.
 * - `bitset`: a materialized boolean map, one bit per index.
 * - `linked`: the linked entries of a `LinkedPhysicalIndexToValueMap`, in link order.
 * - `sparse`: the entries of a map whose default is a constant that do not hold the default.
 * - `dense`: every value of any other map.
 */
export type IndexMapSnapshot = {
    readonly kind: 'default';
    readonly length: number;
} | {
    readonly kind: 'sequence';
    readonly values: Int32Array;
} | {
    readonly kind: 'bitset';
    readonly length: number;
    readonly bits: Uint8Array;
} | {
    readonly kind: 'linked';
    readonly length: number;
    readonly entries: ReadonlyArray<[number, unknown]>;
} | {
    readonly kind: 'sparse';
    readonly length: number;
    readonly entries: ReadonlyArray<[number, unknown]>;
} | {
    readonly kind: 'dense';
    readonly values: readonly unknown[];
};
/**
 * The state of every index map an axis holds, by map name, plus the axis length.
 */
export interface IndexMapperSnapshot {
    readonly length: number;
    readonly sequence: IndexMapSnapshot;
    readonly trimming: ReadonlyMap<string, IndexMapSnapshot>;
    readonly hiding: ReadonlyMap<string, IndexMapSnapshot>;
    readonly various: ReadonlyMap<string, IndexMapSnapshot>;
}
/**
 * Tells whether a map holds derived measurements rather than state (see `DERIVED_INDEX_MAP_NAMES`).
 * Two name patterns are derived as well: a sorting plugin's `<key>.columnMeta`, and the Filters menu
 * components' `Filters.component.<id>` maps. Those hold the menu's UI state per column (the value
 * list included, rewritten on every edit in a column filtered by value), and the Filters plugin
 * rebuilds them from the conditions its `restoreState()` imports.
 *
 * @param {string} name The map name.
 * @returns {boolean}
 */
export declare function isDerivedIndexMap(name: string): boolean;
/**
 * Tells whether two snapshots describe the same map state. A map fires `change` for a write that
 * leaves it as it was (a sequence set to itself, a flag re-written), and such a write must not look
 * like a change – UndoRedo records a step only when the state differs.
 *
 * @param {IndexMapSnapshot} left One snapshot.
 * @param {IndexMapSnapshot} right The other snapshot.
 * @returns {boolean}
 */
export declare function areIndexMapSnapshotsEqual(left: IndexMapSnapshot, right: IndexMapSnapshot): boolean;
/**
 * Captures the state of one index map.
 *
 * @param {IndexMap} map The map.
 * @returns {IndexMapSnapshot}
 */
export declare function captureIndexMap(map: IndexMap): IndexMapSnapshot;
/**
 * Tells whether two snapshots of an axis name the same index maps. The names change when a plugin
 * that owns a map is turned on or off; a plugin that re-registers its map under the same name (a
 * settings update that disables and enables it again) does not change them.
 *
 * @param {IndexMapperSnapshot} first The first snapshot.
 * @param {IndexMapperSnapshot} second The second snapshot.
 * @returns {boolean}
 */
export declare function haveSameIndexMaps(first: IndexMapperSnapshot, second: IndexMapperSnapshot): boolean;
/**
 * Captures and restores the state of one `IndexMapper` – its indexes sequence and every map it
 * holds – copy-on-change: it listens to the mapper and copies a map only when the map changed since
 * the previous capture. A capture of an axis nothing changed on returns the previous snapshot
 * itself, and within a snapshot every map that did not change is the previous snapshot's object,
 * so a chain of snapshots costs memory only for what actually changed.
 *
 * The maps are recorded by name, not by reference: disabling a plugin destroys its maps, and
 * enabling it again registers new ones under the same names. A restore skips a name the mapper no
 * longer holds, and leaves alone a map the snapshot does not name.
 */
export declare class IndexMapperStateTracker {
    #private;
    /**
     * Starts tracking the mapper.
     *
     * @param {IndexMapper} mapper The index mapper.
     */
    constructor(mapper: IndexMapper);
    /**
     * Tells whether any state map changed since the previous capture.
     *
     * @returns {boolean}
     */
    isDirty(): boolean;
    /**
     * Captures the mapper's state, copying only the maps that changed since the previous capture.
     *
     * @returns {IndexMapperSnapshot}
     */
    capture(): IndexMapperSnapshot;
    /**
     * Puts the mapper into a captured state. The maps are written back inside one suspended batch, so the
     * index caches are rebuilt once.
     *
     * The axis takes the length the data implies (`length`), never the snapshot's: a snapshot of another
     * length was taken before rows or columns the journal does not describe were added or removed at the
     * end of the axis (the grid's own `auto` rows, a settings update inside the step), and resizing the
     * axis to it would leave the index mapper out of step with the data. Such a snapshot is fitted to the
     * axis instead (`fitSequence()`). When the axis itself is at another length – removing the last column
     * empties the row axis while the rows stay in the data – it is resized first, and every map is then
     * written back.
     *
     * Which maps are written depends on `changedFrom`. Given the snapshot from the other side of an undo
     * step, only the maps the step changed are written (the two snapshots hold different objects for
     * them) – a map the step left alone keeps its current state, including a change made to it outside
     * any step since. Without it, every map whose state differs from the current one is written.
     *
     * @param {IndexMapperSnapshot} snapshot The state to restore.
     * @param {object} [options] Restore options.
     * @param {IndexMapperSnapshot} [options.changedFrom] The snapshot from the other side of the step.
     * @param {boolean} [options.forceOrder=false] Write the sequence and the trimming maps back even
     *   when the step did not change them – a replay reset them to the physical order.
     * @param {number} [options.length] The axis length the data implies. Defaults to the current length.
     */
    restore(snapshot: IndexMapperSnapshot, { changedFrom, forceOrder, length: targetLength }?: {
        changedFrom?: IndexMapperSnapshot;
        forceOrder?: boolean;
        length?: number;
    }): void;
    /**
     * Forgets the previous capture, so the next capture copies every map again.
     */
    reset(): void;
    /**
     * Stops tracking the mapper.
     */
    destroy(): void;
}
