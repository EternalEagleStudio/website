import type { HotInstance } from '../../../core/types';
import type { NestedRows } from '../nestedRows';
type ReadTreeResult = number | {
    result: unknown;
    end: boolean;
};
export interface RowObject {
    __children?: RowObject[];
    [key: string]: unknown;
}
interface NodeInfo {
    parent: RowObject | null;
    row: number;
    level: number;
    position: number;
    setSize: number;
}
/**
 * Where a row sits among its siblings, 1-based, as the `aria-posinset` and `aria-setsize`
 * attributes need it.
 */
export interface RowSetPosition {
    position: number;
    setSize: number;
}
/**
 * What a row's `__children` held when a shape was taken: a copy of its child list, or the value
 * itself when it was not an array.
 */
type ChildrenState = RowObject[] | {
    readonly value: unknown;
};
/**
 * The shape of the nested source at one moment, as `DataManager#captureShape()` returns it.
 */
export interface NestedRowsShape {
    /**
     * The cache version the shape was taken at. The cache is rebuilt after every change of the shape.
     */
    readonly version: number;
    /**
     * The source array the shape belongs to.
     */
    readonly data: RowObject[];
    /**
     * The top-level rows, in order.
     */
    readonly roots: RowObject[];
    /**
     * What `__children` held, for every row that had the key.
     */
    readonly children: ReadonlyMap<RowObject, ChildrenState>;
}
/**
 * Tells whether a value is a shape `DataManager#captureShape()` returned.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */
export declare function isNestedRowsShape(value: unknown): value is NestedRowsShape;
interface CacheStructure {
    levels: RowObject[][];
    levelCount: number;
    rows: RowObject[];
    nodeInfo: WeakMap<object, NodeInfo>;
}
/**
 * Class responsible for making data operations.
 *
 * @private
 */
declare class DataManager {
    #private;
    /**
     * Main Handsontable instance reference.
     *
     * @type {object}
     */
    hot: HotInstance;
    /**
     * Reference to the source data object.
     *
     * @type {Handsontable.CellValue[][]|Handsontable.RowObject[]}
     */
    data: RowObject[] | null;
    /**
     * Reference to the NestedRows plugin.
     *
     * @type {object}
     */
    plugin: NestedRows;
    /**
     * Map of row object parents.
     *
     * @type {WeakMap}
     */
    parentReference: WeakMap<RowObject, RowObject | null>;
    /**
     * Nested structure cache.
     *
     * @type {object}
     */
    cache: CacheStructure;
    /**
     * Initializes the data manager with references to the NestedRows plugin and the Handsontable instance.
     */
    constructor(nestedRowsPlugin: NestedRows, hotInstance: HotInstance);
    /**
     * Set the data for the manager.
     *
     * @param {Handsontable.CellValue[][]|Handsontable.RowObject[]} data Data for the manager.
     */
    setData(data: RowObject[]): void;
    /**
     * Get the data cached in the manager.
     *
     * @returns {Handsontable.CellValue[][]|Handsontable.RowObject[]}
     */
    getData(): RowObject[] | null;
    /**
     * Load the "raw" source data, without NestedRows' modifications.
     *
     * @returns {Handsontable.CellValue[][]|Handsontable.RowObject[]}
     */
    getRawSourceData(): unknown[] | object[];
    /**
     * Update the Data Manager with new data and refresh cache.
     *
     * @param {Handsontable.CellValue[][]|Handsontable.RowObject[]} data Data for the manager.
     */
    updateWithData(data: RowObject[]): void;
    /**
     * Returns the shape of the nested source – the top-level rows and the child list of every row, by
     * reference – for UndoRedo. When the shape did not change since the previous capture, the previous
     * one itself is returned. The rows' values are not copied: they travel in the undo journal, so
     * restoring a shape never brings an old cell value back.
     *
     * @param {*} previous The value the previous capture returned.
     * @returns {object|undefined}
     */
    captureShape(previous: unknown): NestedRowsShape | undefined;
    /**
     * Puts the nested source back into a shape `captureShape()` returned. The arrays the host holds are
     * refilled in place, so the host keeps seeing the grid's data.
     *
     * @param {object} shape The shape to restore.
     */
    restoreShape(shape: NestedRowsShape): void;
    /**
     * Rewrite the nested structure cache.
     *
     * @private
     */
    rewriteCache(): void;
    /**
     * Cache a data node.
     *
     * @private
     * @param {object} node Node to cache.
     * @param {number} level Level of the node.
     * @param {object} parent Parent of the node.
     * @param {number} [index=0] Position of the node among its siblings, 0-based.
     * @param {number} [setSize=1] Number of siblings, the node included.
     */
    cacheNode(node: RowObject, level: number, parent: RowObject | null, index?: number, setSize?: number): void;
    /**
     * Get the date for the provided visual row number.
     *
     * @param {number} row Row index.
     * @returns {object}
     */
    getDataObject(row: number): RowObject | null | undefined;
    /**
     * Read the row tree in search for a specific row index or row object.
     *
     * @private
     * @param {object} parent The initial parent object.
     * @param {number} readCount Number of read nodes.
     * @param {number} neededIndex The row index we search for.
     * @param {object} neededObject The row object we search for.
     * @returns {number|object}
     */
    readTreeNodes(parent: RowObject | null, readCount: ReadTreeResult, neededIndex: number, neededObject: Record<string, unknown>): ReadTreeResult;
    /**
     * Mock a parent node.
     *
     * @private
     * @returns {*}
     */
    mockParent(): RowObject;
    /**
     * Mock a data node.
     *
     * @private
     * @returns {{}}
     */
    mockNode(): RowObject;
    /**
     * Get the row index for the provided row object.
     *
     * Returns `null` when the object is not part of the current nested structure - for example when it
     * comes from a dataset that has since been replaced by `loadData` or `updateData`.
     *
     * @param {object} rowObj The row object.
     * @returns {number|null} Row index, or `null` when the object is unknown.
     */
    getRowIndex(rowObj: unknown): number | null;
    /**
     * Get the index of the provided row index/row object within its parent.
     *
     * @param {number|object} row Row index / row object.
     * @returns {number}
     */
    getRowIndexWithinParent(row: number | RowObject): number;
    /**
     * Get the position of a row within the nested structure, expressed as the chain of child indexes
     * that leads from the top level down to that row.
     *
     * A physical row index shifts as soon as any other node gains or loses children. A tree path does
     * not, so it can be used to find the same node again after the data is replaced.
     *
     * Assumes each row object appears in the tree once. The path is built with `indexOf`, on object
     * identity, while `getRowIndexByTreePath()` finishes through the `cache.nodeInfo` WeakMap, which
     * keeps only a node's last occurrence - so the same object placed at two spots makes the two
     * disagree.
     *
     * @param {number} row Physical row index.
     * @returns {number[]|null} The path, or `null` when the row is not part of the current structure.
     */
    getRowTreePath(row: number): number[] | null;
    /**
     * Find the physical row index of the node that the provided tree path points at.
     *
     * @param {number[]|null} path Chain of child indexes, as returned by
     * {@link DataManager#getRowTreePath} - which returns `null` for a row it does not know, so the
     * `null` is accepted here rather than filtered at every call site.
     * @returns {number|null} Physical row index, or `null` when the path leads outside the structure.
     */
    getRowIndexByTreePath(path: number[] | null): number | null;
    /**
     * Count all rows (including all parents and children).
     *
     * @returns {number}
     */
    countAllRows(): number;
    /**
     * Count children of the provided parent.
     *
     * @param {object|number} parent Parent node.
     * @returns {number} Children count.
     */
    countChildren(parent: RowObject | number): number;
    /**
     * Get the parent of the row at the provided index.
     *
     * @param {number|object} row Physical row index.
     * @returns {object}
     */
    getRowParent(row: number | RowObject): RowObject | null;
    /**
     * Get the parent of the provided row object.
     *
     * @private
     * @param {object} rowObject The row object (tree node).
     * @returns {object|null}
     */
    getRowObjectParent(rowObject: unknown): RowObject | null;
    /**
     * Get the nesting level for the row with the provided row index.
     *
     * @param {number} row Row index.
     * @returns {number|null} Row level or null, when row doesn't exist.
     */
    getRowLevel(row: number | RowObject): number | null;
    /**
     * Get the nesting level for the row with the provided row index.
     *
     * @private
     * @param {object} rowObject Row object.
     * @returns {number} Row level.
     */
    getRowObjectLevel(rowObject: unknown): number | null;
    /**
     * Gets the rows a filter keeps for the provided matching rows, so the tree stays whole: each
     * matching row, every ancestor of it, and every descendant of it (DEV-512). Both walks read the
     * flatten cache, never the live `__children` arrays, so a source changed without a re-cache cannot
     * stretch a subtree over its next sibling. A matching row the cache has no level for stays, but
     * its subtree and ancestors are not walked.
     *
     * A row that matches only through blank cells keeps its ancestors but not its subtree: a parent
     * with an empty cell must not bring back the children the filter excluded (DEV-512).
     *
     * @private
     * @param {number[]} matchedRows Physical indexes of the matching rows.
     * @param {number[]} [blankMatchedRows] Physical indexes of the matching rows whose every
     * conditioned column reads empty.
     * @returns {number[]} Physical indexes of the rows to keep, ascending.
     */
    getRowsToKeepForMatches(matchedRows: number[], blankMatchedRows?: number[]): number[];
    /**
     * Gets where the row with the provided physical index sits among its siblings.
     *
     * While no row is trimmed, the answer comes straight from the structure cache. While any trimming
     * map (a filter, for example) hides rows, only the siblings that are not trimmed count: they are the
     * ones a user can reach, so they are the ones a screen reader should count.
     *
     * @private
     * @param {number} row Physical row index.
     * @returns {RowSetPosition|null} The 1-based position and the number of siblings, or `null` for a
     * row the cache does not know.
     */
    getRowSetPosition(row: number): RowSetPosition | null;
    /**
     * Forgets the reachable-sibling counts that `getRowSetPosition()` keeps while rows are trimmed.
     * The plugin calls it whenever the row index mapper's cache changes, and `rewriteCache()` calls it
     * when the tree changes.
     *
     * @private
     */
    invalidateSetPositions(): void;
    /**
     * Check if the provided row/row element has children.
     *
     * @param {number|object} row Row number or row element.
     * @returns {boolean}
     */
    hasChildren(row: number | RowObject): boolean;
    /**
     * Returns `true` if the row at the provided index has a parent.
     *
     * @param {number} index Row index.
     * @returns {boolean} `true` if the row at the provided index has a parent, `false` otherwise.
     */
    isChild(index: number): boolean;
    /**
     * Get child at a provided index from the parent element.
     *
     * @param {object} parent The parent row object.
     * @param {number} index Index of the child element to be retrieved.
     * @returns {object|null} The child element or `null` if the child doesn't exist.
     */
    getChild(parent: RowObject, index: number): RowObject | null;
    /**
     * Return `true` of the row at the provided index is located at the topmost level.
     *
     * @param {number} index Row index.
     * @returns {boolean} `true` of the row at the provided index is located at the topmost level, `false` otherwise.
     */
    isRowHighestLevel(index: number): boolean;
    /**
     * Return `true` if the provided row index / row object represents a parent in the nested structure.
     *
     * @param {number|object} row Row index / row object.
     * @returns {boolean} `true` if the row is a parent, `false` otherwise.
     */
    isParent(row: number | RowObject): boolean;
    /**
     * Add a child to the provided parent. It's optional to add a row object as the "element".
     *
     * @param {object} parent The parent row object.
     * @param {object} [element] The element to add as a child.
     */
    addChild(parent: RowObject, element?: RowObject): void;
    /**
     * Inserts one empty cell meta row, so meta stored below the new row moves down with its data.
     *
     * The methods that build a row by hand have to do this themselves - only `DataMap#createRow`
     * does it on the regular insert path, and it is never reached from here (#7727). `MetaManager`
     * takes a physical index, which is what `getRowIndex()` returns, and it does not render.
     *
     * @param {number|null} physicalRow Physical index of the new row. `null` skips the shift, so an
     * unknown row object cannot move every meta row from index 0 down.
     */
    shiftCellsMeta(physicalRow: number | null): void;
    /**
     * Captures, by row object, which entry of an array `rowHeights` or `minRowHeights` each row was declared
     * at, for a hand-built change that renumbers rows without the index mapper (a detach, a row move). The
     * index mapper keeps those entries on their rows for an insert or a removal, but a rewrite of the tree
     * moves the data under fixed physical indexes, so the entries have to follow the row objects.
     *
     * @returns {Function|null} Puts each row's entry back at the row's new physical index; `null` when neither
     * option is an array.
     */
    captureRowSizeOrigins(): (() => void) | null;
    /**
     * Moves the cell meta of a relocated block of rows, so meta stored between the block's old and
     * new position moves with its data.
     *
     * `detachFromParent` restructures the tree by hand, so it needs both halves of the move, not just
     * the insert side `shiftCellsMeta` covers: the block is removed at its old physical index and
     * re-inserted at its new one. `MetaManager` takes physical indexes, which is what `getRowIndex()`
     * returns, and neither call renders.
     *
     * The moved block's own meta is reset rather than carried across. `LazyFactoryMap` has no move
     * primitive, and the alternative – snapshotting through `getCellMetas()` – takes visual indexes,
     * materializes meta for every column, and fires `afterSetCellMeta` per cell. Leaving the meta
     * behind is worse than resetting it: it would land on whatever row took the old index.
     *
     * @param {number|null} fromPhysicalRow Physical index the block sat at before the move.
     * @param {number|null} toPhysicalRow Physical index the block sits at after the move. A `null` on
     * either side skips the move, so an unknown row object cannot splice meta from index 0. An
     * unchanged index also skips it – nothing shifted, so resetting the block's meta would drop meta
     * that is still on the right cells.
     * @param {number} amount Number of rows in the moved block.
     */
    moveCellsMeta(fromPhysicalRow: number | null, toPhysicalRow: number | null, amount: number): void;
    /**
     * Find the physical row a new top-level row inserted at the provided top-level position lands on.
     *
     * A top-level row does not sit in the grid at the position it holds in the top-level array: every
     * preceding parent's subtree sits between the two. The two agree only while no preceding top-level
     * row has children, which is why a top-level position cannot be handed to anything that counts in
     * grid rows (#7727, DEV-2625).
     *
     * @private
     * @param {number} topLevelIndex Position within the top-level array.
     * @returns {number} Physical row index the new row takes.
     */
    getTopLevelInsertionRow(topLevelIndex: number): number;
    /**
     * Add a child node to the provided parent at a specified index.
     *
     * A row with no parent is a top-level row, and that branch builds the insert by hand rather than
     * through `hot.alter()`, which cannot serve both halves of it. `hot.alter()` also used to fire
     * `beforeAlter` and `beforeDataSplice` here; neither does any more. The plugin's `AGENTS.md`
     * holds why, and what is still wrong next door.
     *
     * @param {object} parent Parent node.
     * @param {number} index Index to insert the child element at.
     * @param {object} [element] Element (node) to insert.
     */
    addChildAtIndex(parent: RowObject | null, index: number, element: RowObject | null): void;
    /**
     * Add a sibling element at the specified index.
     *
     * @param {number} index New element sibling's index.
     * @param {('above'|'below')} where Direction in which the sibling is to be created.
     */
    addSibling(index: number, where?: string): void;
    /**
     * Detach the provided element from its parent and add it right after it.
     *
     * @param {object|Array} elements Row object or an array of selected coordinates.
     * @param {boolean} [forceRender=true] If true (default), it triggers render after finished.
     * @param {string} [source] Source emitted with the row mutation hooks.
     */
    detachFromParent(elements: RowObject | number[], forceRender?: boolean, source?: string | null): void;
    /**
     * Filter the data by the `logicRows` array.
     *
     * @private
     * @param {number} index Index of the first row to remove.
     * @param {number} amount Number of elements to remove.
     * @param {Array} logicRows Array of indexes to remove.
     */
    filterData(index: number, amount: number, logicRows: number[]): void;
    /**
     * Appends row objects to the parent of the provided row, right after its last child. Used for an insert
     * below the last row of the tree, so the anchor is always the last child of its parent and the new rows
     * land at the end of the flattened tree.
     *
     * @private
     * @param {object} anchor The row object the new rows become siblings of.
     * @param {object[]} elements Row objects to add.
     */
    appendSiblings(anchor: RowObject, elements: RowObject[]): void;
    /**
     * Used to splice the source data. Needed to properly modify the nested structure, which wouldn't work with the
     * default script.
     *
     * @private
     * @param {number} index Physical index of the element at the splice beginning.
     * @param {number} amount Number of elements to be removed.
     * @param {object[]} elements Array of row objects to add.
     */
    spliceData(index: number, amount: number, elements: RowObject[] | null): void;
    /**
     * Update the `__children` key of the upmost parent of the provided row object.
     *
     * @private
     * @param {object} rowElement Row object.
     */
    syncRowWithRawSource(rowElement: RowObject): void;
    /**
     * Move a single row.
     *
     * @param {number} fromIndex Index of the row to be moved.
     * @param {number} toIndex Index of the destination.
     * @param {boolean} moveToCollapsed `true` if moving a row to a collapsed parent.
     * @param {boolean} moveToLastChild `true` if moving a row to be a last child of the new parent.
     */
    /**
     *
     */
    moveRow(fromIndex: number, toIndex: number, moveToCollapsed: boolean, moveToLastChild: boolean): void;
    /**
     * Translate the visual row index to the physical index, taking into consideration the state of collapsed rows.
     *
     * @private
     * @param {number} row Row index.
     * @returns {number}
     */
    translateTrimmedRow(row: number): number;
    /**
     * Translate the physical row index to the visual index, taking into consideration the state of collapsed rows.
     *
     * @private
     * @param {number} row Row index.
     * @returns {number}
     */
    untranslateTrimmedRow(row: number): number;
}
export default DataManager;
