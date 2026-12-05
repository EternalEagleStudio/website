import LazyFactoryMap from '../lazyFactoryMap';
import type ColumnMeta from './columnMeta';
import type { CellProperties } from '../../../settings';
/**
 * One cell meta property captured for replay across a cache reset, located by physical coordinates.
 */
export interface CellMetaSnapshotEntry {
    physicalRow: number;
    physicalColumn: number;
    key: string;
    value: unknown;
}
export interface CellMetaAtRowEntry {
    physicalColumn: number;
    meta: CellProperties;
}
/**
 * The origin bucket a cell meta key is filed in: `user` for an imperative `setCellMeta` write,
 * `cellOption` for a write applied from the declarative `cell` option, and `none` for a
 * plugin-declarative write (or a key that is not stored at all).
 */
export type CellMetaOrigin = 'user' | 'cellOption' | 'none';
/**
 * What one cell meta key holds at a moment: whether it is stored on the cell, its value, and the
 * origin bucket it is filed in. Captured before and after a write, so the write can be reverted
 * exactly – including the bucket, which decides whether an `updateSettings` call replays the value.
 */
export interface CellMetaKeyState {
    hadOwn: boolean;
    value: unknown;
    origin: CellMetaOrigin;
}
/**
 * A `CellMetaKeyState` located by physical coordinates.
 */
export interface CellMetaKeyStateEntry {
    physicalRow: number;
    physicalColumn: number;
    key: string;
    state: CellMetaKeyState;
}
/**
 * @class CellMeta
 *
 * The cell meta object is a root of all settings defined for the specific cell rendered by the
 * Handsontable. Each cell meta inherits settings from higher layers. When a property doesn't
 * exist in that layer, it is looked up through a prototype to the highest layer. Starting
 * from CellMeta -> ColumnMeta and ending to GlobalMeta, which stores default settings. Adding,
 * removing, or changing property in that object has no direct reflection on any other layers.
 *
 * +-------------+
 * │ GlobalMeta  │
 * │ (prototype) │
 * +-------------+\
 *       │         \
 *       │          \
 *      \│/         _\|
 * +-------------+    +-------------+
 * │ TableMeta   │    │ ColumnMeta  │
 * │ (instance)  │    │ (prototype) │
 * +-------------+    +-------------+
 *                         │
 *                         │
 *                        \│/
 *                    +-------------+
 *                    │  CellMeta   │
 *                    │ (instance)  │
 *                    +-------------+
 */
export default class CellMeta {
    #private;
    /**
     * Reference to the ColumnMeta layer. While creating new cell meta objects, all new objects
     * inherit properties from the ColumnMeta layer.
     *
     * @type {ColumnMeta}
     */
    columnMeta: ColumnMeta;
    /**
     * Holder for cell meta objects, organized as a grid of LazyFactoryMap of LazyFactoryMaps.
     * The access to the cell meta object is done through access to the row defined by the physical
     * row index and then by accessing the second LazyFactory Map under the physical column index.
     *
     * @type {LazyFactoryMap<number, LazyFactoryMap<number, object>>}
     */
    metas: LazyFactoryMap<LazyFactoryMap<CellProperties>>;
    /**
     * Initializes the cell meta layer with a reference to the ColumnMeta layer used as the prototype source for new cell meta objects.
     */
    constructor(columnMeta: ColumnMeta);
    /**
     * Resumes tracking of user-defined cell meta properties by closing one suspension scope opened by
     * `disableUserDefinedMetaRecording`. Recording becomes active again only once every suspension has
     * been closed. Subsequent `setMeta` calls then mark their keys as user-defined, so they are
     * preserved across `updateSettings`.
     */
    enableUserDefinedMetaRecording(): void;
    /**
     * Suspends tracking of user-defined cell meta properties. While suspended, `setMeta` calls are
     * treated as declarative writes and de-mark their keys, so they are not preserved across
     * `updateSettings`. Suspensions nest - each call must be matched by an `enableUserDefinedMetaRecording`
     * call before recording resumes.
     */
    disableUserDefinedMetaRecording(): void;
    /**
     * Tells whether a `setMeta` call made now would be filed as a user-defined write – that is, no
     * `cell`-option scope and no plugin-declarative suspension is open.
     *
     * @returns {boolean}
     */
    isUserDefinedMetaRecording(): boolean;
    /**
     * Opens a `cell`-option recording scope. Writes made inside it are filed as applied from the declarative
     * `cell` option, so they can be replayed across the cache reset that `updateSettings` performs. The scope
     * also suspends user-defined recording, because a declarative write must never be mistaken for an
     * imperative one. Scopes nest; each call must be matched by an `endCellOptionMetaRecording` call.
     *
     * Known limitation, shared with `disableUserDefinedMetaRecording`: an imperative `setCellMeta` made from a
     * hook that fires while this scope is open is filed as a `cell`-option write, so it is replayed but loses
     * to a restated `cell`. No built-in caller does that. A plugin-declarative write nested here is filed
     * correctly – see the bucket comment in `setMeta`.
     */
    startCellOptionMetaRecording(): void;
    /**
     * Whether a `cell`-option recording scope is open, so the write being made comes from the declarative
     * `cell` option rather than from a `setCellMeta` call.
     *
     * @returns {boolean}
     */
    isRecordingCellOptionMeta(): boolean;
    /**
     * Closes one `cell`-option recording scope opened by `startCellOptionMetaRecording`, and the user-defined
     * recording suspension that came with it.
     *
     * The two counters move together or not at all. An unbalanced call – one `end` too many, or one on an
     * error path – must not lift a suspension that a plain `disableUserDefinedMetaRecording()` caller owns:
     * that would make the next plugin-declarative write read as imperative and be replayed forever.
     */
    endCellOptionMetaRecording(): void;
    /**
     * Updates cell meta object by merging settings with the current state.
     *
     * @param {number} physicalRow The physical row index which points what cell meta object is updated.
     * @param {number} physicalColumn The physical column index which points what cell meta object is updated.
     * @param {object} settings An object to merge with.
     */
    updateMeta(physicalRow: number, physicalColumn: number, settings: Record<string, unknown>): void;
    /**
     * Merges settings into the cell meta object and marks the cell as changed for the render only when
     * a merged value differs from what the meta held (compared by identity). This is the path of the
     * per-render dynamic extension (`cells` function, `type` expansion), which re-applies its result on
     * every full render: counting an unchanged result as a change would make a `renderMode: 'onChange'`
     * cell paint on every draw, while a result that did change (a `cells` function reading state
     * outside the grid) has to be painted.
     *
     * @param {number} physicalRow The physical row index which points what cell meta object is updated.
     * @param {number} physicalColumn The physical column index which points what cell meta object is updated.
     * @param {object} settings An object to merge with.
     * @returns {object} The cell meta object.
     */
    extendMeta(physicalRow: number, physicalColumn: number, settings: Record<string, unknown>): CellProperties;
    /**
     * Creates one or more rows at specific position.
     *
     * @param {number} physicalRow The physical row index which points from what position the row is added.
     *   Pass `null` to append at the end.
     * @param {number} amount An amount of rows to add.
     */
    createRow(physicalRow: number | null, amount: number): void;
    /**
     * Creates one or more columns at specific position.
     *
     * @param {number} physicalColumn The physical column index which points from what position the column is added.
     *   Pass `null` to append at the end.
     * @param {number} amount An amount of columns to add.
     */
    createColumn(physicalColumn: number | null, amount: number): void;
    /**
     * Removes one or more rows from the collection.
     *
     * @param {number} physicalRow The physical row index which points from what position the row is removed.
     * @param {number} amount An amount of rows to remove.
     */
    removeRow(physicalRow: number, amount: number): void;
    /**
     * Removes one or more columns from the collection.
     *
     * @param {number} physicalColumn The physical column index which points from what position the column is removed.
     * @param {number} amount An amount of columns to remove.
     */
    removeColumn(physicalColumn: number, amount: number): void;
    /**
     * Gets settings object for this layer.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @param {string} [key] If the key exists its value will be returned, otherwise the whole cell meta object.
     * @returns {object}
     */
    getMeta(physicalRow: number, physicalColumn: number): CellProperties;
    /**
     * Returns the value of the specified property key from the cell meta object at the given physical row and column.
     */
    getMeta(physicalRow: number, physicalColumn: number, key: string): unknown;
    /**
     * Checks whether a cell meta object has already been created for the given coordinates, without
     * creating one. Used to decide whether a cell carries its own (user/declarative) meta that must be
     * reused, as opposed to deriving a fresh object from the column layer.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @returns {boolean}
     */
    hasMeta(physicalRow: number, physicalColumn: number): boolean;
    /**
     * Returns the stored cell meta object for the given coordinates, or `undefined` when the cell
     * has no materialized meta. Unlike `getMeta`, it never creates row or cell objects, so it is
     * safe for bulk scans; unlike `hasMeta` followed by `getMeta`, it resolves in two map lookups
     * instead of five, which matters on the per-cell read path.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @returns {object|undefined}
     */
    getMetaIfExists(physicalRow: number, physicalColumn: number): CellProperties | undefined;
    /**
     * Creates a cell meta object inheriting from the column layer without storing it in the map. The
     * returned object is transient (eligible for garbage collection) and carries no per-cell overrides,
     * so it must only be used for reads that do not need persisted per-cell meta.
     *
     * @param {number} physicalColumn The physical column index.
     * @returns {object}
     */
    createTransientMeta(physicalColumn: number): CellProperties;
    /**
     * Sets settings object for this layer defined by "key" property.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @param {string} key The property name to set.
     * @param {*} value Value to save.
     */
    setMeta(physicalRow: number, physicalColumn: number, key: string, value: unknown): void;
    /**
     * Removes a property defined by the "key" argument from the cell meta object.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @param {string} key The property name to remove.
     */
    removeMeta(physicalRow: number, physicalColumn: number, key: string): void;
    /**
     * Returns what one key of a cell's meta holds. Nothing is created: a cell with no stored meta, or
     * one that does not store the key, reports the key as absent. A key only counts as stored when a
     * `setMeta` call wrote it – a value the `type` expansion or the `cells` function put on the object
     * is re-derived on every read, so it is reported as absent too.
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @param {string} key The key.
     * @returns {CellMetaKeyState}
     */
    getMetaKeyState(physicalRow: number, physicalColumn: number, key: string): CellMetaKeyState;
    /**
     * Puts one key of a cell's meta into a state captured by `getMetaKeyState()`: an absent key is
     * removed, a stored one is written back and filed in the origin bucket it came from, so a later
     * `updateSettings` call treats it exactly as it did before (#5661).
     *
     * @param {number} physicalRow The physical row index.
     * @param {number} physicalColumn The physical column index.
     * @param {string} key The key.
     * @param {CellMetaKeyState} state The state to apply.
     */
    applyMetaKeyState(physicalRow: number, physicalColumn: number, key: string, state: CellMetaKeyState): void;
    /**
     * Appends the state of every user-defined and `cell`-option key stored in one row to `target`.
     * Plugin-declarative keys are left out: their plugin derives them again from its own state.
     *
     * @param {number} physicalRow The physical row index.
     * @param {CellMetaKeyStateEntry[]} target The list to append to.
     */
    captureRowMetaKeyStates(physicalRow: number, target: CellMetaKeyStateEntry[]): void;
    /**
     * Appends the state of every user-defined and `cell`-option key stored in one column to `target`.
     *
     * @param {number} physicalColumn The physical column index.
     * @param {CellMetaKeyStateEntry[]} target The list to append to.
     */
    captureColumnMetaKeyStates(physicalColumn: number, target: CellMetaKeyStateEntry[]): void;
    /**
     * Returns all cell meta objects that were created during the Handsontable operation. As cell meta
     * objects are created lazy, the length of the returned collection depends on how and when the
     * table has asked for access to that meta objects.
     *
     * @returns {object[]}
     */
    getMetas(): CellProperties[];
    /**
     * Returns all cell meta objects that were created during the Handsontable operation but for
     * specific row index.
     *
     * @param {number} physicalRow The physical row index.
     * @returns {object[]}
     */
    getMetasAtRow(physicalRow: number): CellProperties[];
    /**
     * Returns the materialized cell metas for a physical row together with the physical column keys
     * that own them. The coordinate fields on a meta object are render-time values and can be stale
     * after a row or column map changes.
     *
     * @param {number} physicalRow The physical row index.
     * @returns {{physicalColumn: number, meta: object}[]}
     */
    getMetasAtRowWithPhysicalColumns(physicalRow: number): CellMetaAtRowEntry[];
    /**
     * Returns a flat snapshot of all cell meta properties that were set imperatively through
     * `setMeta` (tracked in each cell's `_userDefinedMetaProps`). The coordinates are read from the
     * map keys (physical indexes), not from the meta object's `row`/`col` properties, which are only
     * populated on `getCellMeta` and become stale after row or column shifts. Used to preserve
     * user-defined meta across a cache clear during `updateSettings`.
     *
     * @returns {{physicalRow: number, physicalColumn: number, key: string, value: *}[]}
     */
    getUserDefinedMetas(): CellMetaSnapshotEntry[];
    /**
     * Returns a flat snapshot of all cell meta properties that were applied from the declarative `cell` option
     * (tracked in each cell's `_cellOptionMetaProps`). Used to replay the option across a cache reset during
     * `updateSettings`, so cells keep it on a call that does not restate `cell`.
     *
     * The snapshot is keyed by physical coordinates, so the replay puts every value back on the record it was
     * resolved to, not on whatever record now sits at the option's visual coordinates.
     *
     * @returns {{physicalRow: number, physicalColumn: number, key: string, value: *}[]}
     */
    getCellOptionMetas(): CellMetaSnapshotEntry[];
    /**
     * Returns the physical coordinates of every cell whose last validation failed. Such a cell carries
     * no `_userDefinedMetaProps` entry, so `getUserDefinedMetas()` cannot see it - see
     * `isFlaggedInvalid()` for why, and for the own-property and `false`-only rules this shares with
     * `evictRow()`. Used together with `restoreInvalidMetas()` to keep the invalid-cell highlight
     * across the cache clear that `updateSettings` performs when its payload carries `cell`, `cells`
     * or `columns`.
     *
     * @returns {{physicalRow: number, physicalColumn: number}[]}
     */
    getInvalidMetas(): {
        physicalRow: number;
        physicalColumn: number;
    }[];
    /**
     * Re-applies the failed validation results captured by `getInvalidMetas()`. The write is a direct
     * property assignment, matching how the validation flow itself records the result. It deliberately
     * does not go through `setMeta`: that would record `valid` as a user-defined property, and every
     * later cache clear would then replay a stale `false` onto a cell that has since been corrected.
     *
     * @param {{physicalRow: number, physicalColumn: number}[]} invalidMetas Coordinates to flag as invalid.
     */
    restoreInvalidMetas(invalidMetas: {
        physicalRow: number;
        physicalColumn: number;
    }[]): void;
    /**
     * Releases render-derived cell meta objects for a single physical row, freeing memory for rows
     * scrolled out of the viewport. A cell is evicted only when it is purely render-derived: it carries
     * no persisted meta props (nothing set through `setMeta`/`setCellMeta`, whether imperatively or via
     * the declarative `cell` option) and is not flagged invalid (`valid === false`, written directly by
     * the validation flow and not rebuilt on render). Such cells are pure cascade/`cells`/`type`
     * derivations and are re-created lazily on the next `getMeta` call. Cells with persisted props or a
     * failed validation result are kept so those values survive scrolling. When the whole row is purely
     * render-derived, its inner map is dropped as well.
     *
     * @param {number} physicalRow The physical row index to evict.
     * @returns {number[]} The physical column indexes whose meta was evicted (empty when nothing was).
     */
    evictRow(physicalRow: number): number[];
    /**
     * Clears all saved cell meta objects.
     */
    clearCache(): void;
    /**
     * Creates and returns new structure for cell meta objects stored in columnar axis.
     *
     * @private
     * @returns {object}
     */
    _createRow(): LazyFactoryMap<CellProperties>;
    /**
     * Creates and returns new cell meta object with properties inherited from the column meta layer.
     *
     * @private
     * @param {number} physicalColumn The physical column index.
     * @returns {object}
     */
    _createMeta(physicalColumn: number): CellProperties;
}
