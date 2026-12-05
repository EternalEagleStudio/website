function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
import { BasePlugin, defaultMainSettingSymbol } from '../base/index.mjs';
import { Hooks } from '../../core/hooks/index.mjs';
import MergedCellsCollection from './cellsCollection.mjs';
import MergedCellCoords from './cellCoords.mjs';
import AutofillCalculations from './calculations/autofill.mjs';
import SelectionCalculations from './calculations/selection.mjs';
import toggleMergeItem from './contextMenuItem/toggleMerge.mjs';
import { registerMenuEntries } from '../../utils/menu/menuEntries.mjs';
import { arrayEach } from '../../helpers/array.mjs';
import { deepClone, hasOwnProperty } from '../../helpers/object.mjs';
import { warn } from '../../helpers/console.mjs';
import { rangeEach, clamp } from '../../helpers/number.mjs';
import { getStyle } from '../../helpers/dom/element.mjs';
import { isChrome } from '../../helpers/browser.mjs';
import { createMergeCellRenderer } from './renderer.mjs';
import { areMergesOverlapping, sumCellsHeights, toMergeAreaKey, getFirstRenderedRowOfOverlay, getFirstRenderedColumnOfOverlay, getLastRenderedColumnOfOverlay } from './utils.mjs';
import { toMergeAreaRange } from '../../utils/mergeAreas.mjs';
import { canAccessCellContent } from '../../shortcuts/guards.mjs';
import { LICENSE } from './feature.generated.mjs';
Hooks.getSingleton().register('beforeMergeCells');
Hooks.getSingleton().register('afterMergeCells');
Hooks.getSingleton().register('beforeUnmergeCells');
Hooks.getSingleton().register('afterUnmergeCells');
export const PLUGIN_KEY = 'mergeCells';
export const PLUGIN_PRIORITY = 150;
const SHORTCUTS_GROUP = PLUGIN_KEY;
/**
 * The cell meta keys a merge writes on every cell it covers.
 */ const COVERED_CELL_META_KEYS = [
    'hidden',
    'copyable'
];
/**
 * The cell meta keys a merge writes on the cells it covers, including its top-left one.
 */ const MERGE_META_KEYS = [
    ...COVERED_CELL_META_KEYS,
    'spanned',
    'rowspan',
    'colspan'
];
/**
 * The multiplier that packs a physical cell into one number (`row * stride + column`), so the set of cells
 * the merges are drawn from holds numbers and not allocated pairs.
 */ const DRAWN_CELL_COLUMN_STRIDE = 2 ** 24;
/**
 * Tells whether a merged area carries the physical anchor `MergeCells#_exportMergedAreas()` adds.
 *
 * @param {object} area The area.
 * @returns {boolean}
 */ function hasPhysicalAnchor(area) {
    const { physicalRows, physicalColumn } = area;
    return Array.isArray(physicalRows) && physicalRows.length > 0 && typeof physicalColumn === 'number';
}
/**
 * Tells whether two anchors name the same physical cells. A missing anchor equals only a missing one.
 *
 * @param {object|null} [left] One anchor.
 * @param {object|null} [right] The other anchor.
 * @returns {boolean}
 */ function areAnchorsEqual(left, right) {
    if (!left || !right) {
        return !left && !right;
    }
    return left.physicalColumn === right.physicalColumn && left.physicalRows.length === right.physicalRows.length && left.physicalRows.every((row, index)=>row === right.physicalRows[index]);
}
/**
 * Tells whether a captured merge list holds a merge of the same geometry and anchor as the given one.
 *
 * @param {Array} list The captured merges.
 * @param {object} entry The merge to look for.
 * @returns {boolean}
 */ function isMergeListed(list, entry) {
    return list.some((listed)=>listed.row === entry.row && listed.col === entry.col && listed.rowspan === entry.rowspan && listed.colspan === entry.colspan && areAnchorsEqual(listed.anchor, entry.anchor));
}
/**
 * Tells whether a value is a merge list `MergeCells#captureState()` returned.
 *
 * @param {*} value The value to test.
 * @returns {boolean}
 */ function isMergeState(value) {
    return Array.isArray(value);
}
/**
 * Maps the physical cells a captured merge names to another numbering of the rows and columns. A row or
 * column that does not exist there is dropped. The anchor keeps its own column, mapped, or takes the first
 * recorded column that is left when its own does not exist there. A merge with no row or no column left has
 * no anchor.
 *
 * @param {object} entry The captured merge.
 * @param {Function} toIndex Maps a physical index, or answers `null` for one that does not exist there.
 * @returns {object} The merge with its anchor and `physicalColumns` mapped.
 */ function mapRecordedMerge(entry, toIndex) {
    const physicalColumns = entry.physicalColumns?.map((column)=>column === null ? null : toIndex(column, 'column'));
    if (entry.anchor === null) {
        return {
            ...entry,
            physicalColumns
        };
    }
    const physicalRows = entry.anchor.physicalRows.map((row)=>toIndex(row, 'row')).filter((row)=>row !== null);
    const physicalColumn = toIndex(entry.anchor.physicalColumn, 'column') ?? physicalColumns?.find((column)=>column !== null) ?? null;
    return {
        ...entry,
        anchor: physicalRows.length === 0 || physicalColumn === null ? null : {
            physicalRows,
            physicalColumn
        },
        physicalColumns
    };
}
/**
 * Returns a key for the physical cells a captured merge names (its anchor rows, its anchor column and its
 * columns), so two merges with the same key name the same cells. A merge with no anchor or no recorded columns
 * has none.
 *
 * @param {object} entry The captured merge.
 * @returns {string | null}
 */ function getFootprintKey(entry) {
    if (entry.anchor === null || entry.physicalColumns === undefined) {
        return null;
    }
    return `${entry.anchor.physicalRows.join(',')}|${entry.anchor.physicalColumn}|${entry.physicalColumns.join(',')}`;
}
/**
 * Counts how many of the ascending `values` are smaller than `value`.
 *
 * @param {number[]} values Values sorted in ascending order.
 * @param {number} value The value to compare against.
 * @returns {number}
 */ function countBelow(values, value) {
    let low = 0;
    let high = values.length;
    while(low < high){
        const middle = Math.floor((low + high) / 2);
        if (values[middle] < value) {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    return low;
}
var /**
   * Tells Selection which merges a cell range must cover whole: the ones not trimmed away. Selection
   * also walks them for Enter and Tab inside a range.
   */ _cellBlockProvider = /*#__PURE__*/ new WeakMap(), /**
   * The cell renderer responsible for rendering the merged cells.
   *
   * @type {{before: Function, after: Function}}
   */ _cellRenderer = /*#__PURE__*/ new WeakMap(), /**
   * Snapshot of physical column indexes per merge, captured before a column move/freeze.
   *
   * @type {Map<MergedCellCoords, number[]> | null}
   */ _columnMoveSnapshot = /*#__PURE__*/ new WeakMap(), /**
   * Snapshot of physical row indexes per merge, captured before a row move.
   *
   * @type {Map<MergedCellCoords, number[]> | null}
   */ _rowMoveSnapshot = /*#__PURE__*/ new WeakMap(), /**
   * `true` once the plugin has finished its initial settings ingestion. Used to skip
   * snapshot/translate during the bootstrap-time column reorders fired by
   * `manualColumnMove: [...]` initial config, where the merge collection is empty
   * anyway but we want to be defensive against future hook-order changes.
   *
   * @type {boolean}
   */ _initialized = /*#__PURE__*/ new WeakMap(), /**
   * `true` from an `enablePlugin()` until the settings pass of that enable has run or has been handed over.
   * `updatePlugin()` runs the pass itself, or hands it to the sheets bar (`runDeferredSettingsPass()`); the
   * ready step runs it otherwise: at init, and after a direct `enablePlugin()` call.
   *
   * @type {boolean}
   */ _settingsPassOwed = /*#__PURE__*/ new WeakMap(), /**
   * Keys of the merge areas seen in a previous settings application, in the {@link toMergeAreaKey}
   * form. Recording an area says only that its clearing pass has already run once — not that the
   * write landed, which a `beforeChange` handler or a validator can still refuse. Derived from the
   * declared settings, never from `mergedCellsCollection`: the collection's coordinates are
   * re-anchored when rows are trimmed or reordered, so they stop matching what the settings declare
   * and would make a re-applied area look new.
   *
   * @type {Set<string>}
   */ _appliedMergeKeys = /*#__PURE__*/ new WeakMap(), /**
   * The physical rows every merged cell covers, plus its physical left column, captured while its
   * visual coordinates are authoritative (creation, structural edits). This is the authoritative
   * description of a merge: physical indexes are stable across trimming, so one capture survives any
   * number of filter/trim toggles, and the merge's visual `row`/`rowspan` are derived from it on every
   * index-mapper cache change by {@link MergeCells#reanchorMergesToVisibleRows}.
   *
   * The rows are stored as an explicit list rather than a `{ start, length }` range because a merge's
   * physical rows need not be contiguous — merging on a sorted grid, or over a row hidden by a filter,
   * produces a scattered set.
   *
   * @type {WeakMap<MergedCellCoords, MergeAnchor>}
   */ _mergeAnchors = /*#__PURE__*/ new WeakMap(), /**
   * Merges whose entire row span is currently trimmed, so they have been removed from the lookup
   * matrix to avoid colliding with whatever physical row later surfaces at their stale visual slot.
   * Tracked so that when such a merge becomes visible again it is force-added back to the matrix even
   * if it lands on the exact visual `row`/`col` it held before being purged (where the
   * "skip when unchanged" relocation optimization would otherwise leave it absent).
   *
   * @type {WeakSet<MergedCellCoords>}
   */ _purgedMerges = /*#__PURE__*/ new WeakMap(), /**
   * The settings area each merge was created from, in the {@link toMergeAreaKey} form, the area's
   * `rowspan`, and the footprint of its anchor at that moment. It lets `updatePlugin()` keep the merge of
   * an area it cannot place while rows are trimmed, and one whose anchor took trimmed rows the area does
   * not span (see {@link MergeCells#takeKeptMerges}). A merge a row or column move replaced is a new
   * object with no entry here, and one whose anchor a structural edit moved no longer matches its
   * footprint; both go back through the settings like any other area.
   *
   * @type {WeakMap<MergedCellCoords, { key: string, rowspan: number, footprint: string }>}
   */ _mergeAreas = /*#__PURE__*/ new WeakMap(), /**
   * For each settings area that was applied, its `rowspan` and `colspan`, the footprint of the merge
   * made from it, and whether that merge took trimmed rows the area does not span. A merge that
   * `restoreMergedAreas()` or an undo creates again is a new object with no entry in `#mergeAreas`;
   * `updatePlugin()` matches it to its area by footprint and `colspan`, so a settings re-send keeps it
   * instead of rebuilding it over the declared rows.
   *
   * @type {Map<string, { rowspan: number, colspan: number, footprint: string, isGrown: boolean }>}
   */ _appliedAreas = /*#__PURE__*/ new WeakMap(), /**
   * Whether the area being applied by `generateFromSettings()` was applied before. Such an area is
   * placed on the rows on screen and does not take the trimmed rows between them: it is not newly
   * declared, and filling it would grow a merge that was made while no row was trimmed.
   *
   * @type {boolean}
   */ _isReapplyingArea = /*#__PURE__*/ new WeakMap(), /**
   * The rows of other records each merge drew over, and its physical columns, recorded right before
   * the row index mapper changes. A merge's drawn block can cover rows it does not own once a sort or
   * a move reorders them, and `afterGetCellMeta` stores `hidden`/`copyable` on those cells too.
   * {@link MergeCells#clearRowsLeftBehind} clears them once the change moved the block off them.
   *
   * @type {{ rowCount: number, merges: Map<MergedCellCoords, { rows: number[], columns: number[] }> } | null}
   */ _foreignRowsBeforeCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * The physical cells the merges were drawn from, recorded right before a trim or a filter changes in the
   * row index mapper. `afterGetCellMeta` stores the span keys on the cell a merge is drawn from, and a trim or a
   * filter moves the merge to another cell. `#clearSpanKeysOfCellsNoLongerDrawnFrom()` clears the keys from the
   * cells no merge is drawn from afterwards. Kept as a set of cells, not per merge: a move and an undo replace
   * the merge objects.
   *
   * @type {Set<number> | null}
   */ _drawnFromBeforeCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * The physical cells the merges were drawn from right before a row move, a column move or a column freeze
   * while a row is trimmed, read by {@link MergeCells#settleMergesAfterAxisMove}. Without a trimmed row the
   * move clears the cells it released itself.
   *
   * @type {Set<number> | null}
   */ _drawnFromBeforeMove = /*#__PURE__*/ new WeakMap(), /**
   * The physical cells the merges covered right before a row move, a column move or a column freeze while a row is
   * trimmed, the cells the top-left included. The cells that no merge covers after the move still hold the
   * `hidden` and `copyable` flags the merge stored on them, and {@link MergeCells#settleMergesAfterAxisMove}
   * cleans them.
   *
   * @type {Set<number> | null}
   */ _coveredBeforeMove = /*#__PURE__*/ new WeakMap(), /**
   * Whether the clipboard block of the paste currently being processed is a single cell. A single
   * pasted value carries no structure, so it leaves the merge it lands on intact and only writes
   * the merge's top-left cell; a multi-cell block cannot fit inside a merge, so the merge is
   * dropped and every value becomes visible. Set from `beforePaste`, which always runs before the
   * paste's `beforeChange`.
   *
   * @type {boolean}
   */ _isSingleCellPaste = /*#__PURE__*/ new WeakMap(), /**
   * The merge areas that the paste currently being processed is about to destroy, captured from
   * `beforeChange` while they are still in the collection, and measured against the changes that
   * survived every other listener. The UndoRedo plugin reads this so that the geometry rides
   * inside the same undo action as the pasted data.
   *
   * @type {Array}
   */ _pasteUnmergeSnapshot = /*#__PURE__*/ new WeakMap(), /**
   * Takes out of the list the merges `updatePlugin()` keeps as they are. Settings describe visual
   * positions, and an area that reaches past the rows a filter leaves visible cannot be placed: the
   * validation would drop it with an out-of-bounds warning, although its merge still exists and its
   * rows come back with the filter (DEV-3135). So, while rows are trimmed, the merge of such an area
   * is kept when the area was applied before and the merge still sits on the rows it was created on.
   * An area that fits the visible rows is applied to them as before, since an application that
   * computes its merges from the rows on screen sends the same areas after filtering.
   *
   * The merge of an area that was applied under a trim is kept too, once its anchor took a trimmed row
   * the area does not span, trimming active or not. Applying the area again would draw it over the rows
   * the settings name, which is the span the anchor grew past, and so flip the merge back. The areas
   * whose declared position reaches a kept merge are kept with it: rebuilt there, they would overlap
   * the kept merge and be dropped. Any other area is applied to the rows on screen as before.
   */ _takeKeptMerges = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether any applied area has a merge that took trimmed rows the area does not span.
   */ _hasGrownArea = /*#__PURE__*/ new WeakSet(), /**
   * Adds to the kept merges every candidate whose declared area reaches a kept merge, repeating until
   * none is left, because a merge kept this way can be reached in turn. Only a merge the lookup matrix
   * holds counts: one purged because all of its rows are trimmed leaves its cells free.
   *
   * @param {Set<MergedCellCoords>} keptMerges The merges kept so far, extended in place.
   * @param {MergedCellCoords[]} candidates The merges that may be kept.
   * @param {Map<string, MergeAreaGeometry>} declaredAreas The declared areas by key.
   */ _keepAreasReachingKeptMerges = /*#__PURE__*/ new WeakSet(), /**
   * Gives a merge that `restoreMergedAreas()` or an undo created again the area entry its predecessor
   * had. Such a merge is a new object, so `#mergeAreas` knows nothing about it, and the next re-send
   * of the settings would rebuild it from the declared `rowspan`, drawing it over the row it took and
   * clearing that row. It is matched to its area by the footprint of its anchor and its `colspan`, and
   * only for an area that is still declared and was applied before.
   *
   * @param {Map<string, MergeAreaGeometry>} declaredAreas The declared areas by key.
   * @param {Set<string>} alreadyAppliedMerges Keys of the areas that were applied before.
   */ _adoptRecreatedMerges = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a merge's anchor holds more rows than the settings area it was created from spans,
   * which is the case when it took the trimmed rows between the rows the area covered on screen.
   */ _hasGrownPastArea = /*#__PURE__*/ new WeakSet(), /**
   * Puts the merges {@link MergeCells#takeKeptMerges} took out back into the list, and places them
   * from their anchors before any other area is applied, so the overlap checks of those areas see
   * them. Each one is flagged as purged, which makes the re-anchor add it to the lookup matrix even
   * when it lands where it was, or keep it out while all of its rows are trimmed.
   */ _restoreKeptMerges = /*#__PURE__*/ new WeakSet(), /**
   * Returns the merge's anchor as one comparable string, or `undefined` when it has none.
   */ _getAnchorFootprint = /*#__PURE__*/ new WeakSet(), /**
   * Reads what a cell holds in the data source, bypassing `valueGetter` and the `modifyData` hook.
   * A merge area's clearing write stores `null`, so deciding whether it still needs to run has to
   * compare against the stored value — the displayed one can be non-null for an already cleared cell.
   * Returns `undefined` when the coordinates cannot be translated, which keeps the caller on the safe
   * side by treating the cell as not yet cleared.
   *
   * @param {number} row Visual row index.
   * @param {number} column Visual column index.
   * @returns {*} The stored value.
   */ _getStoredValueAt = /*#__PURE__*/ new WeakSet(), /**
   * The covered cell a block is drawn on, by the rule of the renderer: the first row and the first column
   * of the block that are not hidden. `null` when that is the block's own top-left cell, and when nothing of
   * the block is shown.
   *
   * @param {MergedCellCoords} block The merged block.
   * @returns {object|null} The visual `row` and `col` of the cell, and `colspan`, the number of columns the
   * block spans from it, or `null`.
   */ _getCellDrawnOn = /*#__PURE__*/ new WeakSet(), /**
   * Adds one anchored area back to the collection with its anchor, as {@link MergeCells#restoreMergedAreas}
   * describes. The collection clips a span that runs past the grid; the re-anchor that follows gives every
   * restored merge the span its anchor draws, as it does for a live merge.
   *
   * A drawn area is checked for overlap against every merge in the lookup matrix except the ones this
   * restore already put back: the live grid can hold two anchored merges over each other (a sort draws
   * each from its first visible row, and the matrix relocation has no overlap guard), and both are
   * exported. They come back together, in the order the list holds them, so a later merge takes the shared
   * cells in the matrix as it does on the live grid. `add()` refuses a merge whose top-left another merge
   * holds, so an area whose top-left a merge of this restore holds is added outside the matrix and flagged
   * purged, and the trailing re-anchor writes it over the shared cells, as the live relocation did. A merge
   * that was there before the restore, or that a listener made during it, still turns the area away.
   *
   * @param {PhysicalRowMergeSnapshot} area The area, with its anchor.
   * @param {Set<MergedCellCoords>} restoredMerges The merges this restore has put back so far. The area's
   * merge is added to it.
   * @returns {boolean} `true` if the area was added.
   */ _restoreAnchoredArea = /*#__PURE__*/ new WeakSet(), /**
   * Returns where a merge with the given anchor draws under the current index cache: from the first of its rows
   * that is visible, as many rows as it has visible, and as many columns as it spans. Returns `null` for an
   * anchor with no visible top-left.
   *
   * @param {PhysicalRowMergeSnapshot} area The merge, with its anchor.
   * @returns {MergeAreaGeometry|null}
   */ _placeAnchoredArea = /*#__PURE__*/ new WeakSet(), /**
   * Checks whether `mergeSelection()` can merge the range once it has unmerged the merges inside it,
   * so a refused merge changes nothing. The merges it ignores are the ones `unmergeRange()` removes.
   *
   * @param {CellRange} cellRange Selection cell range.
   * @returns {boolean}
   */ _canMergeSelection = /*#__PURE__*/ new WeakSet(), /**
   * Attaches the public fields of a merge step: the merged range and the values the merge is about to
   * collapse, as the undo step has always exposed them. It takes effect only in the outermost
   * operation, so `mergeSelection()` calls it too.
   *
   * @param {CellRange} cellRange Cell range to merge.
   */ _describeMerge = /*#__PURE__*/ new WeakSet(), /**
   * The body of `mergeRange()`, run inside its operation.
   *
   * @param {CellRange} cellRange Cell range to merge.
   * @param {boolean} auto `true` if is called automatically.
   * @param {boolean} preventPopulation `true`, if the method should not run `populateFromArray`.
   * @returns {Array|boolean}
   */ _mergeRange = /*#__PURE__*/ new WeakSet(), /**
   * Removes the `hidden` and `spanned` flags `#mergeRange()` wrote for a merge that `add()` then refused.
   * A cell that a merge in the collection covers keeps the flag that merge gives it: `hidden` on its
   * covered cells, `spanned` on its top-left.
   *
   * @param {object} mergeParent The refused merge: `row`, `col`, `rowspan` and `colspan`.
   */ _removeRefusedMergeMeta = /*#__PURE__*/ new WeakSet(), /**
   * Eagerly removes the merge-related cell meta (`hidden`, `copyable`, `spanned`, `rowspan`,
   * `colspan`) for every cell covered by the provided merged cell. Done at the moment the merge
   * is dropped — rather than lazily in `afterGetCellMeta` — so the stale flags cannot linger in
   * the cached meta and leak into consumers that read it directly (e.g. `toHTML`) when the
   * following render is suspended/batched and never actually runs.
   *
   * The rows are the ones the merge owns — its anchor — plus the ones it draws over while it is in
   * the lookup matrix. Its visual coordinates alone are not enough: while rows are trimmed they
   * describe only the visible part, and a merge with every row trimmed keeps the ones it had before
   * the trim, which then address no row at all, or another record the trim slid into place
   * (DEV-3135). The anchor alone is not enough either: after a sort, the block a merge draws can
   * cover other records' rows, and `afterGetCellMeta` stores `hidden`/`copyable` on those too.
   *
   * `hidden` and `copyable` are removed from every one of those cells. The span keys are removed from
   * the current top-left cell, as before, and from any other cell of the left column that stores
   * them: `afterGetCellMeta` writes them on whichever cell is the visible top-left when it runs, and
   * after a re-anchor that is not the original one.
   *
   * @param {MergedCellCoords} mergedCell The merged cell whose meta should be reset.
   */ _resetMergedCellMeta = /*#__PURE__*/ new WeakSet(), /**
   * Returns the merge keys to remove from a cell of a merge's left column: `hidden` and `copyable`,
   * plus the span keys on the top-left cell or wherever the cell stores them.
   */ _getLeftColumnKeys = /*#__PURE__*/ new WeakSet(), /**
   * Returns, for every merge in the lookup matrix whose drawn block covers rows it does not own, those
   * rows and the merge's physical columns.
   */ _collectForeignDrawnRows = /*#__PURE__*/ new WeakSet(), /**
   * Removes `hidden` and `copyable` from the rows of other records a merge drew over before a row
   * index change and no longer draws over after it: the merge no longer covers them, so nothing else
   * would. The meta is removed through the meta manager, by physical index and without the remove-meta
   * hooks — it is the plugin's own bookkeeping, and a trimmed row has no visual index to report.
   */ _clearRowsLeftBehind = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical rows under the merge's visual coordinates, skipping the ones that address
   * no row.
   */ _getDrawnPhysicalRows = /*#__PURE__*/ new WeakSet(), /**
   * Returns the function that removes one meta key from a cell of the given physical row. A trimmed
   * row has no visual index to hand the `beforeRemoveCellMeta`/`afterRemoveCellMeta` hooks, so its
   * meta is removed through the meta manager, by physical index and without the hooks.
   */ _getCellMetaRemover = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a recorded merge list still describes the live merges.
   *
   * @param {Array} recorded The list a capture returned.
   * @param {MergedCellCoords[]} merges The live merges.
   * @returns {boolean}
   */ _matchesMerges = /*#__PURE__*/ new WeakSet(), /**
   * Collects the physical cells the recorded merges cover: every row of the anchor in every physical column the
   * merge spanned when it was captured. A merge with no anchor or no recorded columns is left out.
   *
   * @param {Array} entries The recorded merges.
   * @returns {Set<number>} The cells, packed as `physicalRow * DRAWN_CELL_COLUMN_STRIDE + physicalColumn`.
   */ _collectRecordedCoveredCells = /*#__PURE__*/ new WeakSet(), /**
   * Removes `hidden` and `copyable` from the cells the merges of the other side of a step covered and the
   * restored side does not. `restoreState()` runs after UndoRedo restored the index maps, so the visual columns
   * of a live merge name the wrong physical columns and a set built from them cannot see the cell a redo takes
   * out of a merge. The recorded merges carry their physical columns, so the two sides are compared by those.
   * A cell the restored side's changed merges cover keeps what they put on it. The cell one of them is drawn
   * from loses `hidden` and `copyable` and keeps its span keys, because `afterGetCellMeta` never writes
   * `copyable` back on a top-left. A covered cell a merge of the other side was drawn from loses its span keys
   * and keeps its covered flags, because the hook never takes a span off a covered cell. One an unchanged merge
   * covers may be cleaned, and `afterGetCellMeta` stores the flags again on the next read.
   *
   * The span keys go too, and neither removal waits for the `hidden` or `spanned` mark. The merge stored both
   * marks through `setCellMeta()`, so on the undo of a merge the UndoRedo journal has already taken them back,
   * while the `copyable`, `rowspan` and `colspan` the hook wrote are not in the journal. The recorded other side
   * is the proof that a merge covered the cell. A recorded `copyable`, `rowspan` or `colspan` still stays.
   *
   * @param {Array} state The merges on the restored side of the step.
   * @param {Array} other The merges on the other side of the step.
   */ _clearCoveredFlagsOfCellsReleasedByStep = /*#__PURE__*/ new WeakSet(), /**
   * Does what {@link MergeCells#clearCoveredFlagsOfCellsReleasedByStep} does, after a replay that inserted or
   * removed rows or columns. The physical indexes the other side records are numbered like the grid before that
   * replay, so each merge's anchor rows and recorded columns are first mapped to the restored grid through the
   * rows and columns the step inserted or removed. Neither the live merges nor their visual columns can stand in:
   * the replay runs in the physical order and the column order is restored before this runs. A merge whose
   * mapped cells equal those of a restored merge is one the step left alone, and both are left out.
   *
   * @param {Array} state The merges on the restored side of the step.
   * @param {Array} other The merges on the other side of the step.
   * @param {Function} toRestoredIndex Maps a physical index of `other` to the restored grid.
   */ _clearMergeKeysOfCellsReleasedByReplay = /*#__PURE__*/ new WeakSet(), /**
   * Removes the merge keys from cells a merge covered on the other side of an undo step. A cell the restored
   * side covers keeps what its merge put on it, except the cell a restored merge is drawn from: it loses `hidden`
   * and `copyable` and keeps its span keys, because `afterGetCellMeta` never writes `copyable` back on a top-left.
   * A covered cell a merge of the other side was drawn from loses its span keys and keeps its covered flags,
   * because the hook never takes a span off a covered cell. Neither removal waits for the `hidden` or `spanned`
   * mark (see {@link MergeCells#clearCoveredFlagsOfCellsReleasedByStep}).
   *
   * @param {Set<number>} released The cells a merge covered on the other side of the step.
   * @param {Set<number>} leftTopLefts The cells the merges of the other side were drawn from.
   * @param {Set<number>} covered The cells the restored merges cover.
   * @param {Set<number>} restoredTopLefts The cells the restored merges are drawn from.
   */ _clearMergeKeysOfReleasedCells = /*#__PURE__*/ new WeakSet(), /**
   * Collects the physical cell each recorded merge is drawn from (`#getTopLeftPhysicalRow()` in the anchor's
   * column). A merge with no anchor, or with no visible top-left, is left out.
   *
   * @param {Array} entries The recorded merges.
   * @returns {Set<number>} The cells, packed as `physicalRow * DRAWN_CELL_COLUMN_STRIDE + physicalColumn`.
   */ _collectRecordedTopLeftCells = /*#__PURE__*/ new WeakSet(), /**
   * Takes out the live merges the step made and puts back the ones it took, leaving every other live
   * merge alone.
   *
   * @param {Array} target The merges on the restored side of the step.
   * @param {Array} from The merges on the other side of the step.
   * @returns {boolean} `false` when a merge the step made cannot be told apart among the live ones (its
   *   rows are all trimmed, so the lookup does not reach it); nothing is changed then.
   */ _restoreChangedMerges = /*#__PURE__*/ new WeakSet(), /**
   * Adds one recorded merge back to the collection, with its anchor.
   *
   * @param {object} entry The recorded merge.
   */ _addRecordedMerge = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a merge anchor has a visible top-left: its column is not hidden from the index space
   * and at least one of its rows is not trimmed. The rule `#reanchorMergesToVisibleRows()` purges
   * by.
   *
   * @param {MergeAnchor} anchor The anchor.
   * @returns {boolean}
   */ _hasVisibleTopLeft = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical row of the cell a merge is drawn from: the first row of its anchor that has a visual
   * index, or `null` when there is none or the anchor's column has none. The one rule behind the re-anchor,
   * the purge and the record of the cells the merges are drawn from, so the three cannot drift apart.
   *
   * @param {MergeAnchor} anchor The anchor.
   * @returns {number | null}
   */ _getTopLeftPhysicalRow = /*#__PURE__*/ new WeakSet(), /**
   * The body of `unmergeRange()`, run inside its operation.
   *
   * @param {CellRange} cellRange Selection cell range.
   * @param {boolean} auto `true` if called automatically by the plugin.
   */ _unmergeRange = /*#__PURE__*/ new WeakSet(), /**
   * `afterMergeCells` hook callback. Captures the physical anchor of the just-created merge so it can
   * be re-anchored on later trimming changes (covers user/API merges; config merges are also captured
   * in the ready step and `updatePlugin()`).
   *
   * @param {CellRange} _cellRange The merged range (unused).
   * @param {{ row: number, col: number, rowspan: number, colspan: number }} mergeParent The merged cell.
   */ _onAfterMergeCellsCapture = /*#__PURE__*/ new WeakMap(), /**
   * Row index mapper `cacheUpdated` callback. Re-anchors every merge onto its physical anchor's current
   * visual position after any index-mapper cache change — a visibility change (Filters / `trimRows` /
   * `nestedRows` collapse / `hiddenRows`) or an index-sequence change (a sort / move). The re-anchor is
   * anchor-based and idempotent, and this hook fires after the mapper cache has been (re)built —
   * including once at the end of a batched `suspendOperations`/`resumeOperations` block — so it is the
   * authoritative place to position merges: it covers a plain filter, a sort and a filter batched
   * together, and a standalone batched sort (where re-anchoring inside the in-batch `afterColumnSort`
   * hook used to read a stale, pre-sort cache). Row/column moves additionally translate (and split)
   * spans in their `afterRowMove`/`afterColumnMove` hooks; this re-anchor runs on top of that authoritative
   * translation as a no-op.
   *
   * @param {{ trimmedIndexesChanged: boolean, hiddenIndexesChanged: boolean, indexesSequenceChanged:
   *   boolean }} changes Cache flags.
   */ _onRowIndexCacheUpdated = /*#__PURE__*/ new WeakMap(), /**
   * Row index mapper `beforeCacheUpdate` callback. Records, while the mapping still describes what is
   * on screen, the rows of other records each merge draws over (see
   * {@link MergeCells#foreignRowsBeforeCacheUpdate}), and, when a trim or a filter changes, the cells the merges
   * are drawn from.
   *
   * @param {{ trimmedIndexesChanged: boolean }} changes Cache flags.
   */ _onBeforeRowIndexCacheUpdate = /*#__PURE__*/ new WeakMap(), /**
   * Captures the physical rows and the physical left column of a single merge from its current visual
   * coords. While row trimming is active the merge's visual `row`/`rowspan` are a derived value (set by
   * {@link MergeCells#reanchorMergesToVisibleRows}) that describes only the visible part, so
   * re-deriving the physical rows from it would shrink the authoritative anchor captured earlier — the
   * previously stored `physicalRows` are kept instead. The column is never distorted by row trimming,
   * so it is always refreshed (covering column insert/remove performed while a filter is active). A
   * merge with no anchor yet (e.g. created during an active filter) is captured from the rows it
   * covers on screen. A merge made under a trim also owns the trimmed rows between them (see
   * {@link MergeCells#fillTrimmedGaps}): it draws one continuous block, so an anchor that left such a row
   * out would draw over it once the rows come back, and stop short of its own last row.
   *
   * @param {MergedCellCoords} merge The merge to capture.
   * @param {boolean} [trimmingActive] Whether row trimming is currently active (computed if omitted).
   * @param {boolean} [takeTrimmedGaps] Whether a new anchor takes the trimmed rows between the rows the
   * merge covers. The bulk captures leave it off, which keeps a row move's fragments as they were.
   */ _captureAnchorOf = /*#__PURE__*/ new WeakSet(), /**
   * Adds to the rows a merge covers on screen the trimmed rows between them. The covered rows are
   * consecutive in the visual order, which is the row index sequence without its trimmed rows, so every
   * row of the sequence between the first covered row and the last one is either covered or trimmed.
   * The anchor is that stretch of the sequence, which is the order the rows take once trimming is lifted.
   *
   * @param {number[]} drawnRows The physical rows the merge covers on screen, in visual order.
   * @returns {number[]} The anchor's physical rows, in visual order.
   */ _fillTrimmedGaps = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical rows that the anchors of the other merges own in the columns the given merge
   * spans. A merge in another column owns the same rows without any conflict.
   *
   * @param {MergedCellCoords} merge The merge that asks.
   * @returns {Set<number>}
   */ _getRowsOwnedBesides = /*#__PURE__*/ new WeakSet(), /**
   * Captures the physical rows and left column of every merge (after a bulk (re)generation).
   */ _captureMergeAnchors = /*#__PURE__*/ new WeakSet(), /**
   * Captures an anchor only for merges that do not have one yet. Used by the row insert/remove hooks,
   * which mirror the physical renumbering onto the existing anchors themselves: re-deriving those from
   * the merges there would read coordinates the shift has just rewritten from a mid-edit state, and
   * would discard the trimmed rows of a partially trimmed merge.
   */ _captureMissingMergeAnchors = /*#__PURE__*/ new WeakSet(), /**
   * Remaps the cached physical rows of every merge's anchor after a row insert. While trimming is
   * active {@link MergeCells#captureAnchorOf} preserves the stored `physicalRows` verbatim, so the
   * structural edit's physical renumbering has to be mirrored onto the cache here or re-anchoring
   * would later target stale rows. Rows at or after the insertion point move down by `count`, and a
   * merge the new rows landed strictly inside of grows to cover them — the same test as the
   * `indexOfChange > mergeStart` branch in {@link MergedCellCoords#shift}, against the same visual
   * geometry, so the anchor and the shift can never disagree about whether a merge grew.
   *
   * The grown rows are spliced into the list in visual order rather than appended. The list is ordered
   * by visual position and {@link MergeCells#reanchorMergesToVisibleRows} reads its first still-visible
   * entry as the merge's top-left, so appending a row that sits visually above the ones already there
   * would move the top-left onto the wrong row of the span.
   *
   * @param {number} pivot The physical row the new rows were inserted at.
   * @param {number} count The number of inserted rows.
   * @param {number} insertedRow The visual row the new rows were inserted at.
   */ _remapRowAnchorsAfterInsert = /*#__PURE__*/ new WeakSet(), /**
   * Remaps the cached physical rows of every merge's anchor after a row remove. Removed rows drop out
   * of each anchor and the survivors are renumbered down by how many removed rows sat above them. A
   * merge whose rows were all removed keeps an empty anchor — {@link MergeCells#onAfterRemoveRow}
   * uses that as the signal to let `shiftCollections` drop it.
   *
   * @param {number[]} physicalRows Physical indexes of the removed rows.
   */ _remapRowAnchorsAfterRemove = /*#__PURE__*/ new WeakSet(), /**
   * Drops every merge whose anchor no longer lists a row. The anchor is the authoritative description
   * of a merge, so one that owns no row is gone whatever its visual coordinates still say — and for a
   * merge purged from the matrix while all of its rows were trimmed those coordinates are stale,
   * frozen at the moment it was purged. `shiftCollections` decides from exactly them, so leaving the
   * decision to it lets the two disagree and keep a merge that owns nothing in the collection, which a
   * later reorder would translate back into the matrix at that stale position.
   */ _dropMergesWithoutRows = /*#__PURE__*/ new WeakSet(), /**
   * Applies a remapping function to the cached physical rows of every merge's anchor. Merges with no
   * anchor are left untouched.
   *
   * @param {function(number[], MergedCellCoords): number[]} mapPhysicalRows Maps the old physical rows
   * to the new ones, given the merge they belong to.
   */ _remapAnchors = /*#__PURE__*/ new WeakSet(), /**
   * Maps every physical row to its slot in the row index sequence. Trimming does not remove a row
   * from that sequence, so the slot is where a trimmed row reappears once trimming is lifted, and
   * comparing slots is the only way to measure how far apart two rows are when one of them has no
   * visual index.
   *
   * @returns {number[]} Physical row index -> its position in the row index sequence.
   */ _buildRowSequencePositions = /*#__PURE__*/ new WeakSet(), /**
   * Splits a merge's rows into the runs the row index sequence puts them in: a maximal set of the
   * merge's own rows with no other row sitting between them.
   *
   * A run is the unit a trimmed row may travel within. Distance alone is not enough to place one: a
   * row the merge does not own can sit between two of the rows it does own, and pairing them across
   * that row builds an anchor the merge cannot draw. The span is one continuous block from its
   * top-left, so once trimming is lifted the block covers the foreign row and stops short of the
   * merge's own row beyond it. Rows are never paired across a run boundary for that reason.
   *
   * @param {number[]} physicalRows The anchor's physical rows.
   * @param {number[]} rowSequencePositions Physical row -> its slot in the row index sequence.
   * @returns {number[][]} The runs, each ordered by sequence position.
   */ _groupRowsBySequenceRuns = /*#__PURE__*/ new WeakSet(), /**
   * Decides which visible row of a merge each of its trimmed rows travels with when a row move splits
   * the merge. A trimmed row travels within its sequence run, and every visible row of a run ends up
   * in the same fragment — a run has no foreign row inside it, so its visible rows are visually
   * adjacent — which means the run, not the individual row, is what the answer turns on. Each run's
   * trimmed rows are therefore handed to the first visible row of that run, and the fragment picks
   * them up from it. A run with no visible row cannot be placed at all, and its rows are dropped,
   * which is what the merge did with every one of them before.
   *
   * Distance inside a run is deliberately not measured. Two carriers of one run cannot end up in
   * different fragments, so a nearest-carrier rule would compute a choice that nothing can observe,
   * and its tie-break would be a branch no test could ever pin.
   *
   * The row sequence, rather than the physical index, is what defines a run. `moveIndexes` leaves
   * every row it did not move where it was in the sequence and re-inserts the moved ones among the
   * rows that are not trimmed, so the sequence is exactly the order the rows come back in. Physical
   * distance says nothing about the move, and ties in the ordinary case.
   *
   * @param {number[]} physicalRows The anchor's physical rows.
   * @param {number[]} rowSequencePositions Physical row -> its slot in the row index sequence.
   * @returns {Map<number, number[]>} Visible physical row -> the trimmed physical rows it carries.
   */ _attributeTrimmedRows = /*#__PURE__*/ new WeakSet(), /**
   * Whether the block a merge draws describes exactly the rows it owns and can see. It does for every
   * merge whose visible rows sit in one visual run, and it does not for a merge whose rows a sort
   * scattered: the span is one continuous block from its top-left, so it reaches over rows belonging
   * to whatever sits between them.
   *
   * The distinction matters because the fragments of a split are cut from the drawn block. Only when
   * the block is the merge's own rows is a fragment's content its own by construction, which is what
   * lets {@link MergeCells#reanchorFragmentsAfterSplit} anchor a fragment from the rows it draws.
   *
   * @param {number[]} drawnRows Physical rows the merge drew before the move.
   * @param {Map<number, number[]>} trimmedRowsByCarrier Keyed by the merge's visible own rows.
   * @returns {boolean}
   */ _describesOwnRows = /*#__PURE__*/ new WeakSet(), /**
   * Counts the contiguous visual runs a merge's rows form after the move, through the same helper the
   * collection splits by, so the plugin and the split can never disagree about whether a merge broke.
   *
   * @param {number[]} physicalRows Physical rows the merge covered before the move.
   * @returns {number} How many runs those rows form in the new visual order.
   */ _countVisualRuns = /*#__PURE__*/ new WeakSet(), /**
   * Works out what the row move now in progress does to every merge, before
   * `translateAfterAxisMove` replaces the merge objects. Two answers come out of it: the trimmed-row
   * attribution each merge's fragments will need, and the rows whose single-cell fragment has to
   * survive the collection's singleton drop because it still carries trimmed rows.
   *
   * The attribution has to be computed here rather than in `beforeRowMove`, because it reads the row
   * sequence the move produced.
   *
   * @param {Map<MergedCellCoords, number[]>} snapshot The pre-move physical spans.
   * @param {number[]} rowSequencePositions Physical row -> its slot in the row index sequence.
   * @returns {{ context: RowMoveContext, carriers: Map<MergedCellCoords, Set<number>> }}
   */ _planRowMoveTranslation = /*#__PURE__*/ new WeakSet(), /**
   * Picks out, per merge, the physical columns whose single-cell fragment has to survive the
   * collection's singleton drop after a column reorder, because the merge still owns trimmed rows.
   *
   * The trimming re-anchor shrinks a merge's own `rowspan` to its visible count, so a merge trimmed
   * down to one visible row *is* `rowspan: 1`, and a column translation copies that value onto every
   * fragment it produces. A `colspan: 1` fragment of such a merge then reads as a singleton, even when
   * the reorder touched none of the merge's columns. It is a merge again the moment its rows come
   * back, so every physical column of a merge that owns a trimmed row is retained.
   *
   * Unlike the row move, no attribution and no ownership guard is needed here. A column reorder never
   * changes which rows a merge covers, so {@link MergeCells#transferAnchorsAfterAxisMove} hands every
   * fragment the whole anchor either way, and a retained single cell is treated exactly like a wider
   * fragment of the same merge. A merge with *no* visible row is retained too when an incremental trim
   * left it at `rowspan: 1`; the re-anchor pass the handlers run afterwards keeps it out of the lookup
   * matrix, as it keeps every other fully trimmed merge. A merge that owns a single row is never
   * retained: with nothing trimmed *below* its one row, a one-column fragment of it is a genuine
   * single cell.
   *
   * @param {Map<MergedCellCoords, number[]>} snapshot The pre-reorder physical columns of every merge.
   * @returns {Map<MergedCellCoords, Set<number>>} All physical columns of every merge that owns more
   * than one row, at least one of them trimmed. Empty when no row is trimmed.
   */ _planColumnMoveRetention = /*#__PURE__*/ new WeakSet(), /**
   * Picks out the rows that actually carry a trimmed row.
   *
   * @param {Map<number, number[]>} trimmedRowsByCarrier Visible physical row -> the rows it carries.
   * @returns {Set<number>} The rows whose carried list is not empty.
   */ _carrierRowsOf = /*#__PURE__*/ new WeakSet(), /**
   * Anchors every fragment a split row move produced. Each fragment gets the rows it draws — which for
   * a fragment are its own by construction — plus the trimmed rows attributed to them.
   *
   * The list is ordered by row-sequence slot, and that sort is load-bearing rather than cosmetic. When
   * a trimmed row's nearest carrier sits *below* it, appending the carried rows leaves the carrier at
   * the head of the list, and {@link MergeCells#reanchorMergesToVisibleRows} reads the head as the
   * merge's top-left — so the merge would come back one row too low, over a row it does not own. That
   * is the same defect the row-insert remap avoids by splicing rather than appending.
   *
   * @param {MergedCellCoords[]} fragments The merges the split produced.
   * @param {MergeAnchor} anchor The anchor of the merge they came from.
   * @param {RowMoveTranslation} plan What the move does to that merge.
   * @param {number[]} rowSequencePositions Physical row -> its slot in the row index sequence.
   */ _reanchorFragmentsAfterSplit = /*#__PURE__*/ new WeakSet(), /**
   * Carries the physical anchors across a reorder. `translateAfterAxisMove` replaces every merge with
   * a new object, and the anchors are keyed on object identity, so without this the replacements would
   * be anchored from their post-move visual coordinates — which, while rows are trimmed, describe only
   * the visible part of the merge. The trimmed rows would then be lost for good, and clearing the
   * filter would no longer restore the merge.
   *
   * A column reorder never changes which rows a merge covers, so every fragment it produces inherits
   * the rows of the merge it came from. A row reorder does change them: an unsplit merge carries its
   * whole list over, and a split one hands each fragment the rows it draws plus the trimmed rows
   * {@link MergeCells#attributeTrimmedRows} attributed to them.
   *
   * The split is read from the plan, not from the number of fragments received. A merge the move broke
   * into a two-row run and a single cell comes back as one fragment, because the collection drops the
   * single cell — carrying the whole anchor onto that survivor would give it the dropped fragment's
   * rows as well, and the merge would reach over them once trimming is lifted.
   *
   * A row reorder can also swap two of the rows a merge keeps, so the carried list is re-ordered to
   * match the new visual order. Carrying it verbatim leaves the list's head on a row that is no longer
   * the topmost, and while trimming is active {@link MergeCells#captureAnchorOf} preserves that stale
   * order rather than re-deriving it — the next re-anchor then reads the wrong row as the top-left and
   * drops the merge a row too low, over one it does not own.
   *
   * @param {Map<MergedCellCoords, MergedCellCoords[]>} replacements Map of the merge before the
   * reorder -> the merges that replaced it.
   * @param {'column' | 'row'} axis The reordered axis.
   * @param {RowMoveContext} [rowMoveContext] What the move does to each merge, computed by
   * {@link MergeCells#planRowMoveTranslation} before the fragments existed. Row moves only.
   */ _transferAnchorsAfterAxisMove = /*#__PURE__*/ new WeakSet(), /**
   * Re-orders the visible entries of an anchor's row list into ascending visual order, leaving every
   * trimmed entry in the slot it already occupies. Only the visible entries can be placed, since a
   * trimmed row has no visual index to sort by, and only they decide the merge's top-left.
   *
   * The list is returned untouched unless those visible rows form one unbroken visual run — see the
   * note inside.
   *
   * @param {number[]} physicalRows The anchor's physical rows.
   * @returns {number[]}
   */ _sortVisibleRowsByVisualOrder = /*#__PURE__*/ new WeakSet(), /**
   * Whether any row is currently trimmed (Filters / `trimRows` / `nestedRows`). Trimming compresses
   * the visual row space, so while it is active a merge's visual `row` may be a re-anchored, derived
   * value rather than an authoritative one.
   *
   * @returns {boolean}
   */ _isRowTrimmingActive = /*#__PURE__*/ new WeakSet(), /**
   * Derives every merge's visual `row`/`col`/`rowspan` from its captured physical rows. The merge is
   * placed on the visual position of the first of those rows that is still visible, and spans as
   * many visual rows as it has visible physical rows. Trimming compresses the visual row space — a trimmed
   * row has no visual index at all — so a merge that kept its full `rowspan` while some of its rows
   * were trimmed would reach past its own data and onto the rows below, colliding with whatever merge
   * lives there. The full span is preserved in the anchor, so the merge is restored whole once its
   * rows come back. Hidden (as opposed to trimmed) rows keep their visual index, so they do not shrink
   * the span here; the renderer clips them out of the rendered `rowspan` instead.
   *
   * Merges with no captured anchor are left untouched. Merges with a hidden anchor column or with
   * every row trimmed have no visible top-left, so they are purged from the lookup matrix (and
   * re-added once they become visible again) to avoid leaving a stale entry that a later filter could
   * resolve to as a phantom merge.
   *
   * The axis-move handlers call this once more, by hand, after the anchors are carried over.
   * `translateAfterAxisMove` rebuilds the matrix from every replacement it produces, and a merge whose
   * rows are all trimmed is replaced like any other: its stale visual coordinates are written back
   * into the matrix, where they now describe whatever physical rows surfaced at that slot, and the
   * replacement is a new object, so the `#purgedMerges` flag that would force it back into the matrix
   * once its rows return is lost with the old one. The row index mapper's `cacheUpdated` pass ran
   * before `afterRowMove` and could not see the replacements, and a column reorder never fires it at
   * all. The extra pass purges and re-flags every merge without a visible top-left and leaves the
   * visible ones alone, since their replacements already sit on the coordinates derived here.
   *
   * "First in the list" is the merge's top-left because the list is kept in **visual order**: it is
   * captured in that order, and every structural edit that adds to it preserves it (see
   * {@link MergeCells#remapRowAnchorsAfterInsert}). Reading the smallest visual index instead would
   * make the result order-independent, but it would also re-anchor merges on a *sorted* grid, where
   * the list's head is the row that was the top-left when the merge was made — and pulling every
   * merge up to its highest visible row lets two of them collide in the lookup matrix.
   *
   * A merge whose visible physical rows are not consecutive in the visual order (only reachable by
   * sorting or moving rows: the anchor of a merge made under a trim already holds the trimmed rows
   * between its own, see {@link MergeCells#fillTrimmedGaps}) still spans one continuous visual block from its
   * first visible row, as it did before this derivation was introduced.
   */ _reanchorMergesToVisibleRows = /*#__PURE__*/ new WeakSet(), /**
   * Finishes the merges' bookkeeping after a row move, a column move or a column freeze, once the anchors
   * are carried over.
   *
   * While a row is trimmed, `translateAfterAxisMove` wrote every fully trimmed merge back into the lookup
   * matrix; see the re-anchor's note on why nothing else takes it out again after a reorder. The re-anchor
   * also clears the covered flags of every top-left.
   *
   * Without trimming there is nothing to re-anchor, but the move can leave a cell with the meta the merge
   * stored on it: the covered flags on the cell a fragment is drawn from, and on a cell no merge covers any
   * more, and the span keys on a cell that no merge is drawn from any more. All of them are cleaned here.
   * While a row is trimmed the span keys are cleaned by comparing the cells the merges were drawn from before
   * the move (`#drawnFromBeforeMove`) with the cells they are drawn from now.
   *
   * @param {Map<MergedCellCoords, MergedCellCoords[]>} replacements Map of the merge before the move -> the
   * merges that replaced it.
   * @param {Map<MergedCellCoords, number[]>} snapshot The physical indexes along `axis` each merge covered
   * before the move.
   * @param {'column' | 'row'} axis The moved axis.
   */ _settleMergesAfterAxisMove = /*#__PURE__*/ new WeakSet(), /**
   * Cleans the cells a move took out of every merge, and the cell a merge was drawn from before the move.
   *
   * The covered flags go from the cells a move took out of every merge: a merge the move broke into single
   * cells, or a row or column that left it. No merge covers such a cell any more, so nothing else ever
   * cleans it. The span keys go from every cell of that footprint that no merge is drawn from.
   *
   * Only a merge the move split or dropped is walked in full. A merge replaced by one block of the same size
   * covers the same cells, and its current top-left is cleaned by the caller, but the move can still have
   * changed which cell is the top-left (a reorder inside the block), so only the cell it was drawn from
   * before the move is checked for span keys.
   *
   * @param {Map<MergedCellCoords, MergedCellCoords[]>} replacements Map of the merge before the move -> the
   * merges that replaced it.
   * @param {Map<MergedCellCoords, number[]>} snapshot The physical indexes along `axis` each merge covered
   * before the move.
   * @param {'column' | 'row'} axis The moved axis.
   */ _cleanReleasedCells = /*#__PURE__*/ new WeakSet(), /**
   * Cleans a cell a move may have released from a merge: the covered flags when no merge covers it, and the
   * span keys when no merge is drawn from it. A cell a merge is drawn from is left as it is.
   *
   * @param {number | null} physicalRow The physical row of the cell.
   * @param {number | null} physicalColumn The physical column of the cell.
   */ _clearReleasedCell = /*#__PURE__*/ new WeakSet(), /**
   * Removes `spanned`, `rowspan` and `colspan` from a cell that a merge was drawn from before and is not drawn
   * from now. While one was, `afterGetCellMeta` stored the span on the cell, and nothing backs it any more.
   *
   * The keys are removed only where `spanned` is stored on the cell itself: that is the mark of a cell a merge
   * was drawn from, and the hook wrote `rowspan` and `colspan` next to it. A `rowspan` or `colspan` stored on a
   * cell without it is not the merge's. Of the two, a recorded one (set through `setCellMeta()` or the `cell`
   * option) stays, because the hook writes them without recording them. A span that the `columns` option or a
   * `cells` function gives the cell is not stored on the cell by the merge, and the `cells` function
   * applies it again on the next read.
   * The meta is removed through the meta manager, by physical index and without the remove-meta hooks.
   *
   * A caller that knows from a recorded undo step that a merge covered the cell skips the `spanned` check: the
   * UndoRedo journal takes `spanned` back before `restoreState()` runs, and it never held `rowspan` or `colspan`.
   *
   * @param {number} physicalRow The physical row of the cell.
   * @param {number} physicalColumn The physical column of the cell.
   * @param {boolean} [wasInMerge=false] `true` when a recorded undo step shows that a merge covered the cell.
   */ _clearSpanKeysOfCell = /*#__PURE__*/ new WeakSet(), /**
   * Returns the physical cell a merge is drawn from, packed into one number, or `null` when none is: every
   * row of the merge is trimmed, or its column is. It is the first row of the merge's anchor that has
   * a visual index, the derivation the re-anchor makes (both call `#getTopLeftPhysicalRow()`), so it reads the
   * anchor and not the merge's visual coordinates, which are stale while a merge is purged and while an undo has
   * restored the index maps but not the merges yet. A merge with no anchor falls back to its visual
   * coordinates, the only description it has.
   *
   * @param {MergedCellCoords} merge The merge.
   * @returns {number | null}
   */ _getDrawnFromCellKey = /*#__PURE__*/ new WeakSet(), /**
   * Collects the physical cells the merges are drawn from now.
   *
   * @returns {Set<number>} The cells, packed by {@link MergeCells#getDrawnFromCellKey}.
   */ _snapshotDrawnFromCells = /*#__PURE__*/ new WeakSet(), /**
   * Tells whether a move that permutes the visual indexes of `window` cannot change the cells a merge covers.
   *
   * @param {MergedCellCoords} merge The merge.
   * @param {MoveWindow | null} window The visual indexes the move permutes, or `null` for none excluded.
   * @returns {boolean}
   */ _isOutsideMoveWindow = /*#__PURE__*/ new WeakSet(), /**
   * Collects the physical cells the merges cover now, the top-left cells included. A merge covers the
   * physical rows of its anchor, trimmed ones too, in the physical columns under its visual columns. A merge
   * whose rows are all trimmed is included: its anchor rows and its columns still describe it, and a column
   * move splits it like any other.
   *
   * A move permutes only the visual indexes inside its window, so the merges outside it cover the same cells
   * before and after and are left out. A row move cannot reach a merge whose rows are all trimmed.
   *
   * @param {{ axis: 'column' | 'row', from: number, to: number } | null} [window] The visual indexes a move
   * permutes, or `null` for every merge.
   * @returns {Set<number>} The cells, packed like {@link MergeCells#snapshotDrawnFromCells}.
   */ _snapshotCoveredCells = /*#__PURE__*/ new WeakSet(), /**
   * Removes `hidden` and `copyable` from the cells the merges covered before a move or an undo and do not cover
   * now. The untrimmed path walks the footprint the move released (`#cleanReleasedCells`); while a row is trimmed
   * that footprint cannot be rebuilt from the visual coordinates, so the cells covered before and after are
   * compared. A cell another merge still covers may be cleaned too: `afterGetCellMeta` stores the flags again
   * on the next read.
   *
   * @param {{ cells: Set<number>, window: MoveWindow | null }} before The cells the merges covered before the
   * change, and the window they were collected for.
   */ _clearCoveredFlagsOfCellsNoLongerCovered = /*#__PURE__*/ new WeakSet(), /**
   * Removes the span keys from the cells the merges were drawn from before a change and are not drawn from
   * now. Whatever replaced or moved the merges (a trim, a move, an undo), the cells no merge is drawn from
   * are the ones to clean, so the comparison is between sets of cells and not between merge objects, which a
   * move and an undo replace. The cells every merge is drawn from now are left alone, whichever merge it is.
   * The meta manager is asked only for the cells that changed.
   *
   * @param {Set<number>} before The cells the merges were drawn from before the change.
   */ _clearSpanKeysOfCellsNoLongerDrawnFrom = /*#__PURE__*/ new WeakSet(), /**
   * Removes `hidden` and `copyable` from a cell that a merge covered before and does not cover now: the cell a
   * merge is drawn from, or a cell a move took out of every merge.
   * While one did, `afterGetCellMeta` stored both on the cell. They do not describe the top-left any more,
   * and `hidden` makes AutoRowSize skip the cell, so the text of the merge was never measured.
   *
   * The flags are removed only where `hidden` is stored on the cell itself: that is the mark of a cell a
   * merge covered, and the hook wrote `copyable` next to it. A `copyable` the user stored on the cell through
   * `setCellMeta()` or the `cell` option stays, because the hook writes its flag without recording it. Only a
   * recorded `false` is still the user's value: the hook overwrote a recorded `true` while the merge covered the cell.
   * The meta is removed through the meta manager, by physical index and without the remove-meta hooks.
   * The check costs one meta lookup per merge and no lookup in the merge collection.
   *
   * A caller that knows from a recorded undo step that a merge covered the cell skips the `hidden` check: the
   * UndoRedo journal takes `hidden` back before `restoreState()` runs, and it never held `copyable`.
   *
   * @param {number} physicalRow The physical row of the cell the merge is drawn from.
   * @param {number} physicalColumn The physical column of the cell the merge is drawn from.
   * @param {boolean} [wasInMerge=false] `true` when a recorded undo step shows that a merge covered the cell.
   */ _clearCoveredFlagsOfTopLeftCell = /*#__PURE__*/ new WeakSet(), /**
   * The area highlight was committed for the old merges. The next view render recomputes it once,
   * before this draw paints. Selection-change hooks do not run. `afterIsMultipleSelection` does,
   * the same way a plain render asks whether the range is one cell.
   */ _recommitSelectionHighlight = /*#__PURE__*/ new WeakSet(), /**
   * The `modifyGetCellCoords` hook callback.
   *
   * @param {number} row Row index.
   * @param {number} column Visual column index.
   * @param {boolean} topmost Indicates if the requested element belongs to the topmost layer.
   * @param {string} [source] String that identifies how this coords change will be processed.
   * @returns {Array|undefined} Visual coordinates of the merge.
   */ _onModifyGetCellCoords = /*#__PURE__*/ new WeakMap(), /**
   * The `afterGetCellMeta` hook callback.
   *
   * @param {number} row Row index.
   * @param {number} col Column index.
   * @param {object} cellProperties The cell properties object.
   */ _onAfterGetCellMeta = /*#__PURE__*/ new WeakMap(), /**
   * `afterViewportRowCalculatorOverride` hook callback.
   *
   * @param {object} calc The row calculator object.
   */ _onAfterViewportRowCalculatorOverride = /*#__PURE__*/ new WeakMap(), /**
   * `afterViewportColumnCalculatorOverride` hook callback.
   *
   * @param {object} calc The column calculator object.
   */ _onAfterViewportColumnCalculatorOverride = /*#__PURE__*/ new WeakMap(), /**
   * The `modifyAutofillRange` hook callback.
   *
   * @param {number[]} fullArea The drag + base area coordinates (`[startRow, startColumn, endRow, endColumn]`).
   * @param {number[]} baseArea The selection area coordinates (`[startRow, startColumn, endRow, endColumn]`).
   * @returns {number[]} The new drag area (`[startRow, startColumn, endRow, endColumn]`).
   */ _onModifyAutofillRange = /*#__PURE__*/ new WeakMap(), /**
   * `afterCreateCol` hook callback.
   *
   * @param {number} column Column index.
   * @param {number} count Number of created columns.
   */ _onAfterCreateCol = /*#__PURE__*/ new WeakMap(), /**
   * `afterRemoveCol` hook callback.
   *
   * @param {number} column Column index.
   * @param {number} count Number of removed columns.
   */ _onAfterRemoveCol = /*#__PURE__*/ new WeakMap(), /**
   * `afterCreateRow` hook callback.
   *
   * @param {number} row Row index.
   * @param {number} count Number of created rows.
   * @param {string} source Source of change.
   */ _onAfterCreateRow = /*#__PURE__*/ new WeakMap(), /**
   * `afterRemoveRow` hook callback.
   *
   * @param {number} row Row index.
   * @param {number} count Number of removed rows.
   * @param {number[]} physicalRows Physical indexes of the removed rows.
   */ _onAfterRemoveRow = /*#__PURE__*/ new WeakMap(), /**
   * `beforeColumnMove` hook callback. Captures physical column positions of every merge
   * so they can be translated onto the new visual order in `afterColumnMove`.
   *
   * @param {number[]} columns Visual column indexes being moved.
   * @param {number} finalIndex Drop target visual index.
   * @param {number} dropIndex Drop index from drag.
   * @param {boolean} movePossible Whether the move is allowed.
   */ _onBeforeColumnMove = /*#__PURE__*/ new WeakMap(), /**
   * Records the cells the merges are drawn from right before a move or a freeze, for the cleanup that
   * {@link MergeCells#settleMergesAfterAxisMove} runs while a row is trimmed. Without a trimmed row that method
   * cleans the cells the move released from the move snapshot, and the walk is not made.
   */ _captureDrawnFromBeforeMove = /*#__PURE__*/ new WeakSet(), /**
   * Returns the visual indexes a move of `indexes` to `finalIndex` permutes: from the lowest of them and the drop
   * position to the highest of them and the end of the dropped block.
   *
   * @param {'column' | 'row'} axis The moved axis.
   * @param {number[]} indexes The visual indexes being moved.
   * @param {number} finalIndex The visual index of the first moved index after the move.
   * @returns {MoveWindow | null} `null` for an empty move.
   */ _getMoveWindow = /*#__PURE__*/ new WeakSet(), /**
   * `afterColumnMove` hook callback. Translates merges using the pre-move snapshot
   * and the now-updated column index mapping. Auto-splits merges whose physical
   * columns are no longer contiguous.
   *
   * @param {number[]} columns Visual column indexes that were moved.
   * @param {number} finalIndex Drop target visual index.
   * @param {number} dropIndex Drop index from drag.
   * @param {boolean} movePossible Whether the move was allowed.
   * @param {boolean} orderChanged Whether the move actually changed the order.
   */ _onAfterColumnMove = /*#__PURE__*/ new WeakMap(), /**
   * `beforeRowMove` hook callback. Captures physical row positions of every merge
   * so they can be translated onto the new visual order in `afterRowMove`.
   *
   * @param {number[]} rows Visual row indexes being moved.
   * @param {number} finalIndex Drop target visual index.
   * @param {number} dropIndex Drop index from drag.
   * @param {boolean} movePossible Whether the move is allowed.
   */ _onBeforeRowMove = /*#__PURE__*/ new WeakMap(), /**
   * `afterRowMove` hook callback. Translates merges using the pre-move snapshot
   * and the now-updated row index mapping. Auto-splits merges whose physical
   * rows are no longer contiguous.
   *
   * The trimmed rows of a merge the move splits are attributed to its fragments here, and not in
   * `beforeRowMove`, because the attribution is read from the row sequence the move produced.
   *
   * @param {number[]} rows Visual row indexes that were moved.
   * @param {number} finalIndex Drop target visual index.
   * @param {number} dropIndex Drop index from drag.
   * @param {boolean} movePossible Whether the move was allowed.
   * @param {boolean} orderChanged Whether the move actually changed the order.
   */ _onAfterRowMove = /*#__PURE__*/ new WeakMap(), /**
   * `beforeColumnFreeze` / `beforeColumnUnfreeze` hook callback. `manualColumnFreeze`
   * reorders the visual sequence directly through the column index mapper, so we
   * need to translate merges through it the same way as for `manualColumnMove`.
   *
   * @param {number} column Visual column index being frozen/unfrozen.
   * @param {boolean} performed Whether the (un)freeze will actually run.
   */ _onBeforeColumnFreeze = /*#__PURE__*/ new WeakMap(), /**
   * `afterColumnFreeze` / `afterColumnUnfreeze` hook callback.
   *
   * @param {number} column Visual column index that was frozen/unfrozen.
   * @param {boolean} performed Whether the (un)freeze actually ran.
   */ _onAfterColumnFreeze = /*#__PURE__*/ new WeakMap(), /**
   * Forgets everything remembered about the paste currently being processed.
   */ _resetPasteState = /*#__PURE__*/ new WeakSet(), /**
   * `beforePaste` hook callback. Records whether the clipboard holds a single cell, which decides
   * whether the merge the paste lands on is kept or dropped. `onPaste` has already squared the
   * clipboard off with `padRowsToWidest`, so the first row's length is the block's width.
   *
   * @param {Array} pastedData The clipboard contents as a 2D array.
   */ _onBeforePaste = /*#__PURE__*/ new WeakMap(), /**
   * `beforeChange` hook callback. Decides what a paste does to the merges it covers, while the
   * values are still on their way in.
   *
   * A multi-cell clipboard cannot fit inside a merge, so every merge the write touches is recorded
   * here and dropped in `afterChange` once the data has landed. The drop runs inside the paste's
   * own operation, so the paste's undo step restores the merge together with the data.
   *
   * A single-cell clipboard leaves the merge alone. That needs an intervention of its own, because
   * a selection touching a merge is expanded to the merge's whole rectangle and the CopyPaste
   * plugin then tiles the clipboard across it - so one pasted value arrives as one change per
   * covered cell. Every change addressing a covered cell is discarded, leaving only the merge's
   * top-left cell to be written.
   *
   * The snapshot survives until the paste's own `afterChange` consumes it, and nothing else may
   * clear it. `afterChange` is NOT reliably the next thing to run: as soon as any pasted cell
   * carries a validator - which `type: 'numeric'`, `type: 'date'`, `dropdown` and `autocomplete`
   * all install - `validateChanges` defers `applyChanges` to a microtask, so `afterPaste` fires
   * first and a validator writing a correction can even open a nested `beforeChange` in between.
   * Clearing the snapshot from either of those made this whole fix inert on a validated column.
   *
   * @param {Array} changes The changes array. Mutated in place to discard changes.
   * @param {string} source Determines the source of the change.
   */ _onBeforeChange = /*#__PURE__*/ new WeakMap(), /**
   * Resolves one change entry to the merge area it writes into, or `false` when it writes into
   * none. Entries another `beforeChange` listener nulled out address no cell and resolve to
   * `false`.
   *
   * @param {Array} change One `[row, prop, ...]` change entry, or `null`.
   * @returns {MergedCellCoords|false} The merge area covering the change, or `false`.
   */ _mergeAtChange = /*#__PURE__*/ new WeakSet(), /**
   * Collects every merge area that a set of changes actually writes into.
   *
   * Each change is resolved individually rather than through the rectangle they span, because a
   * merge can sit inside that rectangle and still receive nothing: `populateFromArray` drops the
   * change for every cell that is `readOnly`, `skipRowOnPaste` or `skipColumnOnPaste`, so a merge
   * covering only such cells would be dropped with no value written into it. Resolving per change
   * still catches a merge that the write only clips, because `MergedCellsCollection#get` matches
   * from any covered cell and not just the top-left one.
   *
   * @param {Array} changes The changes array.
   * @returns {Array} Array of `{ row, col, rowspan, colspan }` objects.
   */ _collectMergesFromChanges = /*#__PURE__*/ new WeakSet(), /**
   * Discards every change addressing a cell that a merge covers but does not anchor, by nulling it
   * out in place. Nulling an entry is the documented way for a `beforeChange` listener to drop a
   * change: the value is never written and the UndoRedo plugin filters the entry out too, so no
   * phantom undo step is recorded either.
   *
   * @param {Array} changes The changes array, mutated in place.
   */ _discardChangesOnCoveredCells = /*#__PURE__*/ new WeakSet(), /**
   * `afterChange` hook callback. Propagates merged cells after an autofill, and drops the merges a
   * paste has overwritten.
   *
   * @param {Array} changes The changes array.
   * @param {string} source Determines the source of the change.
   */ _onAfterChange = /*#__PURE__*/ new WeakMap(), /**
   * Drops the merges that this plugin's `beforeChange` listener recorded for the paste that has
   * just landed, so the pasted values stop being covered and start rendering.
   *
   * Each merge is unmerged through its own range rather than the written rectangle, because
   * `unmergeRange` matches by a merge's top-left corner and the written rectangle need not contain
   * it. `auto` is on: the geometry is already known-good, and the drop is part of the paste's own
   * undo step.
   */ _unmergeAfterPaste = /*#__PURE__*/ new WeakSet(), /**
   * `beforeDrawAreaBorders` hook callback.
   *
   * @param {Array} corners Visual coordinates of the area corners.
   * @param {string} className Class name for the area.
   */ _onBeforeDrawAreaBorders = /*#__PURE__*/ new WeakMap(), /**
   * `afterDrawSelection` hook callback.
   *
   * @param {number} currentRow Visual row index of the currently processed cell.
   * @param {number} currentColumn Visual column index of the currently cell.
   * @param {Array} cornersOfSelection Array of the current selection.
   * @param {number|undefined} layerLevel Number indicating which layer of selection is currently processed.
   * @returns {string|undefined}
   */ _onAfterDrawSelection = /*#__PURE__*/ new WeakMap(), /**
   * Allows to prevent opening the editor while more than one merged cell is selected.
   *
   * @param {number} row Visual row index of the edited cell.
   * @param {number} column Visual column index of the edited cell.
   * @param {string | null} initialValue The initial editor value.
   * @param {MouseEvent | KeyboardEvent} event The event which was responsible for opening the editor.
   * @returns {boolean | undefined}
   */ _onBeforeBeginEditing = /*#__PURE__*/ new WeakMap(), /**
   * Runs before a cell is rendered and takes the content window off a cell that has one, so the cell renderer
   * finds the cell the way it left it. The renderer keeps the registry of the cells that have a window, so a
   * cell that never had one costs a single lookup.
   *
   * @param {HTMLTableCellElement} TD The cell about to be rendered.
   */ _onBeforeRenderer = /*#__PURE__*/ new WeakMap(), /**
   * The column widths epoch (`TableView#getColumnWidthEpoch`) the content windows were last refreshed for.
   */ _columnWidthEpoch = /*#__PURE__*/ new WeakMap(), /**
   * Runs before the grid is drawn. Under `renderMode: 'onChange'` a cell whose value, meta and band did not
   * change is not painted, and the width of the content window of a merged block that crosses a freeze line
   * is part of none of those: a resized or re-stretched column inside the block would leave the frozen pane
   * with the old width. When the column widths changed since the last draw, the cells of such blocks are
   * marked as changed, so this draw repaints them.
   */ _onBeforeViewRender = /*#__PURE__*/ new WeakMap(), /**
   * Marks the cells of the merged blocks that cross the `fixedColumnsStart` or `fixedColumnsEnd` freeze line as
   * changed.
   */ _markBlocksCrossingFrozenColumnsChanged = /*#__PURE__*/ new WeakSet(), /**
   * Opts the table out of single-pass rendering while merged cells are present. A virtualized merged
   * cell's height depends on which rows are in the viewport — the very thing the predicted layout is
   * trying to compute — so merge tables keep the legacy measure-then-render path. The opt-out is about
   * the layout model only: the engine still recycles its rows on a vertical scroll and offers the
   * cells outside merged blocks a stable paint identity (`Viewport#allowsRowRecycling`); the blocks'
   * own cells stay viewport-bound through the `spanned` meta flag.
   *
   * @returns {boolean}
   */ _onModifySinglePassLayout = /*#__PURE__*/ new WeakMap(), /**
   * Gives the cell that carries a merged block's span in a row the height of the rows it spans. Walkontable
   * writes a row's height on the row's first cell, and without row headers that cell can be a block's cell
   * that spans several rows; only the whole span's height holds those rows up when they have no height of
   * their own. Walkontable also pins each such row on the row element, at its own height or the default one,
   * so the browser cannot split the span's height between the rows differently in each pane.
   *
   * Only the span of the cell the row starts with counts. Taking the tallest span of every block in the
   * viewport's part of the row (as before) gave a one-row cell the height of a two-row block next to it, and
   * the top overlay then drew the frozen rows taller than the master.
   *
   * @param {number} height The row height value provided by the Core.
   * @param {number} row The visual row index.
   * @param {string} overlayType The overlay type that is currently rendered.
   * @returns {number}
   */ _onModifyRowHeightByOverlayName = /*#__PURE__*/ new WeakMap(), /**
   * Returns the first (visual) column the table of the given overlay renders, or `null` when it renders none.
   *
   * @param {string} overlayType The overlay type that is currently rendered.
   * @returns {number|null}
   */ _getFirstRenderedColumnOfTable = /*#__PURE__*/ new WeakSet(), /**
   * Returns the (visual) row on which the renderer puts a block's span in the given overlay: the block's first
   * row that is not hidden, moved down to the overlay's first rendered row under the `virtualized` rendering.
   *
   * @param {number} blockRow Visual row index of the block's top-left cell.
   * @param {string} overlayType The overlay type that is currently rendered.
   * @returns {number|null}
   */ _getSpanCarrierRow = /*#__PURE__*/ new WeakSet();
/**
 * @plugin MergeCells
 * @class MergeCells
 *
 * @description
 * Plugin, which allows merging cells in the table (using the initial configuration, API or context menu).
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *  data: getData(),
 *  mergeCells: [
 *    {row: 0, col: 3, rowspan: 3, colspan: 3},
 *    {row: 2, col: 6, rowspan: 2, colspan: 2},
 *    {row: 4, col: 8, rowspan: 3, colspan: 3}
 *  ],
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   data={getData()}
 *   // enable plugin
 *   mergeCells={[
 *    {row: 0, col: 3, rowspan: 3, colspan: 3},
 *    {row: 2, col: 6, rowspan: 2, colspan: 2},
 *    {row: 4, col: 8, rowspan: 3, colspan: 3}
 *   ]}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   data: getData(),
 *   // Enable plugin
 *   mergeCells: [
 *     { row: 0, col: 3, rowspan: 3, colspan: 3 },
 *     { row: 2, col: 6, rowspan: 2, colspan: 2 },
 *     { row: 4, col: 8, rowspan: 3, colspan: 3 },
 *   ],
 * };
 * ```
 *
 * ```html
 * <hot-table [settings]="settings"></hot-table>
 * ```
 * :::
 */ export class MergeCells extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the default settings applied when the plugin is enabled without explicit configuration.
   */ static get DEFAULT_SETTINGS() {
        const cells = [];
        return {
            [defaultMainSettingSymbol]: 'cells',
            virtualized: false,
            cells
        };
    }
    /**
   * Checks if the plugin is enabled in the handsontable settings. This method is executed in {@link Hooks#beforeInit}
   * hook and if it returns `true` then the {@link MergeCells#enablePlugin} method is called.
   *
   * @returns {boolean}
   */ isEnabled() {
        return !!this.hot.getSettings()[PLUGIN_KEY];
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        this.mergedCellsCollection = new MergedCellsCollection(this);
        this.autofillCalculations = new AutofillCalculations(this);
        this.selectionCalculations = new SelectionCalculations(this);
        this.addHook('modifyGetCellCoords', _class_private_field_get(this, _onModifyGetCellCoords));
        this.addHook('modifyGetCoordsElement', _class_private_field_get(this, _onModifyGetCellCoords));
        this.addHook('beforeRenderer', _class_private_field_get(this, _onBeforeRenderer));
        this.addHook('afterRenderer', (TD, row, col)=>_class_private_field_get(this, _cellRenderer).after(TD, row, col));
        this.addHook('beforeViewRender', _class_private_field_get(this, _onBeforeViewRender));
        registerMenuEntries(this, ()=>[
                toggleMergeItem(this)
            ], {
            contextMenu: {}
        });
        this.addHook('afterGetCellMeta', _class_private_field_get(this, _onAfterGetCellMeta));
        this.addHook('afterViewportRowCalculatorOverride', _class_private_field_get(this, _onAfterViewportRowCalculatorOverride));
        this.addHook('afterViewportColumnCalculatorOverride', _class_private_field_get(this, _onAfterViewportColumnCalculatorOverride));
        this.addHook('modifyAutofillRange', _class_private_field_get(this, _onModifyAutofillRange));
        this.addHook('afterCreateCol', _class_private_field_get(this, _onAfterCreateCol));
        this.addHook('afterRemoveCol', _class_private_field_get(this, _onAfterRemoveCol));
        this.addHook('afterCreateRow', _class_private_field_get(this, _onAfterCreateRow));
        this.addHook('afterRemoveRow', _class_private_field_get(this, _onAfterRemoveRow));
        this.addHook('beforeColumnMove', _class_private_field_get(this, _onBeforeColumnMove));
        this.addHook('afterColumnMove', _class_private_field_get(this, _onAfterColumnMove));
        this.addHook('beforeRowMove', _class_private_field_get(this, _onBeforeRowMove));
        this.addHook('afterRowMove', _class_private_field_get(this, _onAfterRowMove));
        this.addHook('beforeColumnFreeze', _class_private_field_get(this, _onBeforeColumnFreeze));
        this.addHook('afterColumnFreeze', _class_private_field_get(this, _onAfterColumnFreeze));
        this.addHook('beforeColumnUnfreeze', _class_private_field_get(this, _onBeforeColumnFreeze));
        this.addHook('afterColumnUnfreeze', _class_private_field_get(this, _onAfterColumnFreeze));
        // Runs last among the `beforePaste` listeners: another listener may rewrite `pastedData` in
        // place (a supported contract), and the single-cell decision has to see the final block.
        this.addHook('beforePaste', _class_private_field_get(this, _onBeforePaste), 1000);
        // Runs at 900: after every ordinary `beforeChange` listener, so the recorded geometry is
        // measured against the change set that actually survives. A listener that vetoes part of a
        // paste by nulling its entries therefore shrinks – or empties – what this records, instead of
        // dropping a merge the write never reaches.
        this.addHook('beforeChange', _class_private_field_get(this, _onBeforeChange), 900);
        this.addHook('afterChange', _class_private_field_get(this, _onAfterChange));
        this.addHook('beforeDrawBorders', _class_private_field_get(this, _onBeforeDrawAreaBorders));
        this.addHook('afterDrawSelection', _class_private_field_get(this, _onAfterDrawSelection));
        this.addHook('beforeBeginEditing', _class_private_field_get(this, _onBeforeBeginEditing));
        this.addHook('modifyRowHeightByOverlayName', _class_private_field_get(this, _onModifyRowHeightByOverlayName));
        this.addHook('modifySinglePassLayout', _class_private_field_get(this, _onModifySinglePassLayout));
        this.addHook('afterMergeCells', _class_private_field_get(this, _onAfterMergeCellsCapture));
        this.registerShortcuts();
        // React to the row trimming map changing (Filters / `trimRows` / `nestedRows` collapse), so a
        // merge whose anchor row gets hidden is re-anchored onto the still-visible rows.
        this.hot.rowIndexMapper.addLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onBeforeRowIndexCacheUpdate));
        this.hot.rowIndexMapper.addLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        this.hot.selection.setCellBlockProvider(_class_private_field_get(this, _cellBlockProvider));
        _class_private_field_set(this, _settingsPassOwed, true);
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance.
   */ disablePlugin() {
        this.hot.selection.setCellBlockProvider(null);
        this.hot.rowIndexMapper.removeLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onBeforeRowIndexCacheUpdate));
        this.hot.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, null);
        _class_private_field_set(this, _drawnFromBeforeCacheUpdate, null);
        _class_private_field_set(this, _drawnFromBeforeMove, null);
        _class_private_field_set(this, _coveredBeforeMove, null);
        this.clearCollections();
        _class_private_field_get(this, _appliedMergeKeys).clear();
        _class_private_field_get(this, _appliedAreas).clear();
        _class_private_method_get(this, _resetPasteState, resetPasteState).call(this);
        this.unregisterShortcuts();
        this.hot.render();
        _class_private_field_set(this, _initialized, false);
        super.disablePlugin();
    }
    /**
   * Destroys the plugin instance. Removes the row index mapper local hook explicitly, because
   * `BasePlugin#destroy` only clears `addHook`-managed hooks, not raw `addLocalHook` registrations,
   * and releases the per-paste state, which `BasePlugin#destroy` cannot reach either - its
   * `objectEach` sweep only sees enumerable own properties, never `#` fields.
   */ destroy() {
        // `BasePlugin#destroy()` never calls `disablePlugin()`, and it nulls the collection the provider
        // reads, so a plugin destroyed ahead of the grid would leave Selection calling into it.
        this.hot?.selection?.setCellBlockProvider(null);
        this.hot?.rowIndexMapper.removeLocalHook('beforeCacheUpdate', _class_private_field_get(this, _onBeforeRowIndexCacheUpdate));
        this.hot?.rowIndexMapper.removeLocalHook('cacheUpdated', _class_private_field_get(this, _onRowIndexCacheUpdated));
        _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, null);
        _class_private_field_set(this, _drawnFromBeforeCacheUpdate, null);
        _class_private_field_set(this, _drawnFromBeforeMove, null);
        _class_private_field_set(this, _coveredBeforeMove, null);
        _class_private_method_get(this, _resetPasteState, resetPasteState).call(this);
        super.destroy();
    }
    /**
   * Updates the plugin's state.
   *
   * This method is executed when [`updateSettings()`](@/api/core.md#updatesettings) is invoked with any of the
   * following configuration options:
   *  - [`mergeCells`](@/api/options.md#mergecells)
   */ updatePlugin() {
        // Copy before `disablePlugin()` clears the field, so `generateFromSettings()` can tell a
        // re-applied area from a newly declared one.
        const alreadyAppliedMerges = new Set(_class_private_field_get(this, _appliedMergeKeys));
        const appliedAreas = new Map(_class_private_field_get(this, _appliedAreas));
        this.dropDeferredDataWork();
        if (this.isDataLoadPending()) {
            this.disablePlugin();
            this.enablePlugin();
            alreadyAppliedMerges.forEach((key)=>_class_private_field_get(this, _appliedMergeKeys).add(key));
            appliedAreas.forEach((area, key)=>_class_private_field_get(this, _appliedAreas).set(key, area));
            // Recorded only on a drawn grid. On a grid still being built the ready step runs the pass instead.
            if (this.deferDataWork()) {
                _class_private_field_set(this, _settingsPassOwed, false);
            }
            super.updatePlugin();
            return;
        }
        // Taken out of the list before `disablePlugin()`, so their meta is not reset and nothing is
        // written to their cells.
        const keptMerges = _class_private_method_get(this, _takeKeptMerges, takeKeptMerges).call(this, alreadyAppliedMerges);
        this.disablePlugin();
        this.enablePlugin();
        const keptMergeKeys = _class_private_method_get(this, _restoreKeptMerges, restoreKeptMerges).call(this, keptMerges);
        // `disablePlugin()` cleared the records, and a kept merge is not generated again, so nothing else
        // writes its record back.
        keptMergeKeys.forEach((key)=>{
            if (appliedAreas.has(key)) {
                _class_private_field_get(this, _appliedAreas).set(key, appliedAreas.get(key));
            }
        });
        _class_private_field_set(this, _settingsPassOwed, false);
        this.generateFromSettings(alreadyAppliedMerges, keptMergeKeys);
        _class_private_field_set(this, _initialized, true);
        _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
        super.updatePlugin();
    }
    /**
   * Runs the settings pass that `updatePlugin()` held back while core's `_applySettingsAndData()`
   * applied the settings before loading their data (`isDataLoadPending()`); an update made later in that
   * call, once the data is loaded, builds its merges at once. With `apply` set, the declared merges are built against the data the grid holds now,
   * so they are validated against its size and their covered cells are cleared in it. Without it,
   * no merge is built and no cell is written, and the areas applied before stay recorded as
   * applied. Does nothing when no pass is pending.
   *
   * @private
   * @param {boolean} apply Whether to build the declared merges.
   */ runDeferredSettingsPass(apply) {
        if (!this.takeDeferredDataWork()) {
            return;
        }
        if (apply) {
            this.generateFromSettings(new Set(_class_private_field_get(this, _appliedMergeKeys)));
        }
        _class_private_field_set(this, _initialized, true);
        _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
    }
    /**
   * Runs the settings pass of an enable that nothing else ran: at init, and after a direct `enablePlugin()`
   * call. Core runs it once after each enable or update, when the data is loaded and the editor manager
   * exists. `updatePlugin()` runs its own pass, or hands it to the sheets bar, so the step does nothing then.
   *
   * Applying the declared merges used to draw the grid twice: `generateFromSettings()` clears the cells each
   * area covers through `setDataAtCell()`, which renders on its own, and the merge then needs a render of its
   * own to span them. Batching collapses the two into a single draw, and at init core holds even that one for
   * the first render. With no declared area there is nothing to apply, so no draw is asked for (#5687).
   *
   * @private
   */ onGridReady() {
        if (!_class_private_field_get(this, _settingsPassOwed)) {
            return;
        }
        _class_private_field_set(this, _settingsPassOwed, false);
        this.dropDeferredDataWork();
        if (this.getSetting('cells').length > 0) {
            this.hot.suspendRender();
            try {
                this.generateFromSettings();
                // Load-bearing: `resumeRender()` draws through the view, which picks fast-vs-full from
                // `forceFullRender`, and only `Core#render` sets it. Without this the batched draw can be
                // a fast one, which skips the cell renderers that apply the spans.
                this.hot.render();
            } finally{
                // Suspend/resume by hand rather than through `Core#batchRender`, which has no `finally`:
                // the clearing write runs user code (`beforeChange`, a validator), and a throw there would
                // otherwise leave the render-suspend counter raised for the rest of the instance's life.
                // Only that counter is restored here — the throw still propagates, as it did before.
                this.hot.resumeRender();
            }
        }
        _class_private_field_set(this, _initialized, true);
        _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
    }
    /**
   * If the browser is recognized as Chrome, force an additional repaint to prevent showing the effects of a Chrome bug.
   *
   * Issue described in https://github.com/handsontable/dev-handsontable/issues/521.
   *
   * @private
   */ ifChromeForceRepaint() {
        if (!isChrome()) {
            return;
        }
        const rowsToRefresh = [];
        let rowIndexesToRefresh = [];
        this.mergedCellsCollection.mergedCells.forEach((mergedCell)=>{
            const { row, rowspan } = mergedCell;
            for(let r = row + 1; r < row + rowspan; r++){
                rowIndexesToRefresh.push(r);
            }
        });
        // Remove duplicates
        rowIndexesToRefresh = [
            ...new Set(rowIndexesToRefresh)
        ];
        rowIndexesToRefresh.forEach((rowIndex)=>{
            const renderableRowIndex = this.hot.rowIndexMapper.getRenderableFromVisualIndex(rowIndex);
            if (renderableRowIndex === null) {
                return;
            }
            this.hot.view._wt.wtOverlays.getOverlays(true).map((overlay)=>overlay.name === 'master' ? overlay : overlay.clone.wtTable).forEach((wtTableRef)=>{
                const rowToRefresh = wtTableRef.getRow(renderableRowIndex);
                if (rowToRefresh) {
                    // Modify the TR's `background` property to later modify it asynchronously.
                    // The background color is getting modified only with the alpha, so the change should not be visible (and is
                    // covered by the TDs' background color).
                    rowToRefresh.style.background = getStyle(rowToRefresh, 'backgroundColor')?.replace(')', ', 0.99)') ?? '';
                    rowsToRefresh.push(rowToRefresh);
                }
            });
        });
        // Asynchronously revert the TRs' `background` property to force a fresh repaint.
        this.hot._registerTimeout(()=>{
            rowsToRefresh.forEach((rowElement)=>{
                rowElement.style.background = getStyle(rowElement, 'backgroundColor')?.replace(', 0.99)', '') ?? '';
            });
        }, 1);
    }
    /**
   * Validates a single setting object, represented by a single merged cell information object.
   *
   * @private
   * @param {object} setting An object with `row`, `col`, `rowspan` and `colspan` properties.
   * @returns {boolean}
   */ validateSetting(setting) {
        if (!setting) {
            return false;
        }
        if (MergedCellCoords.containsNegativeValues(setting)) {
            warn(MergedCellCoords.NEGATIVE_VALUES_WARNING(setting));
            return false;
        }
        if (MergedCellCoords.isOutOfBounds(setting, this.hot.countRows(), this.hot.countCols())) {
            warn(MergedCellCoords.IS_OUT_OF_BOUNDS_WARNING(setting));
            return false;
        }
        if (MergedCellCoords.isSingleCell(setting)) {
            warn(MergedCellCoords.IS_SINGLE_CELL(setting));
            return false;
        }
        if (MergedCellCoords.containsZeroSpan(setting)) {
            warn(MergedCellCoords.ZERO_SPAN_WARNING(setting));
            return false;
        }
        return true;
    }
    /**
   * Generates the merged cells from the settings provided to the plugin.
   *
   * @private
   * @param {Set<string>} [alreadyAppliedMerges] Keys of the merge areas that were already applied before
   * this call, in the {@link toMergeAreaKey} form — normally a copy of `#appliedMergeKeys` taken before
   * `disablePlugin()` cleared it. Those areas keep their merge but skip the data population, because
   * their cells were cleared when they were first applied. Defaults to an empty set, so a first
   * application populates every area.
   * @param {Set<string>} [keptMergeKeys] Keys of the areas whose merges `updatePlugin()` kept as they
   * were, so they are neither validated nor applied again.
   */ generateFromSettings(alreadyAppliedMerges = new Set(), keptMergeKeys = new Set()) {
        const validSettings = this.getSetting('cells').filter((mergeCellInfo)=>!keptMergeKeys.has(toMergeAreaKey(mergeCellInfo)) && this.validateSetting(mergeCellInfo));
        const nonOverlappingSettings = this.mergedCellsCollection.filterOverlappingMergeCells(validSettings);
        const populatedNulls = [];
        nonOverlappingSettings.forEach((mergeCellInfo)=>{
            const { row, col, rowspan, colspan } = mergeCellInfo;
            const from = this.hot._createCellCoords(row, col);
            const to = this.hot._createCellCoords(row + rowspan - 1, col + colspan - 1);
            const mergeRange = this.hot._createCellRange(from, from, to);
            const mergeCountBefore = this.mergedCellsCollection.mergedCells.length;
            const mergeAreaKey = toMergeAreaKey(mergeCellInfo);
            const isReapplied = alreadyAppliedMerges.has(mergeAreaKey);
            // Merging without data population. Runs for every area, re-applied or not — `updatePlugin()`
            // clears the collection first, so skipping this would drop the merge entirely.
            _class_private_field_set(this, _isReapplyingArea, isReapplied);
            try {
                this.mergeRange(mergeRange, true, true);
            } finally{
                _class_private_field_set(this, _isReapplyingArea, false);
            }
            // `MergedCellsCollection#add` appends, so the merge created here is the first one past the old
            // length; an `afterMergeCells` listener may have appended more after it.
            const createdMerge = this.mergedCellsCollection.mergedCells[mergeCountBefore];
            const footprint = createdMerge && _class_private_method_get(this, _getAnchorFootprint, getAnchorFootprint).call(this, createdMerge);
            if (footprint) {
                _class_private_field_get(this, _mergeAreas).set(createdMerge, {
                    key: mergeAreaKey,
                    rowspan,
                    footprint
                });
                _class_private_field_get(this, _appliedAreas).set(mergeAreaKey, {
                    rowspan,
                    colspan,
                    footprint,
                    isGrown: _class_private_method_get(this, _hasGrownPastArea, hasGrownPastArea).call(this, createdMerge, rowspan)
                });
            }
            // A first application clears the whole area, exactly as before. A re-applied one clears only
            // the cells that still hold a value: writing `null` over a cell that is already empty changes
            // no data, but still emits `beforeChange`/`afterChange`, and that is what loops an integration
            // resending its settings in response to those hooks (#7555).
            _class_private_field_get(this, _appliedMergeKeys).add(mergeAreaKey);
            for(let r = row; r < row + rowspan; r++){
                for(let c = col; c < col + colspan; c++){
                    // Not resetting a cell representing a merge area's value.
                    if (r === row && c === col) {
                        continue;
                    }
                    if (!isReapplied || _class_private_method_get(this, _getStoredValueAt, getStoredValueAt).call(this, r, c) !== null) {
                        populatedNulls.push([
                            r,
                            c,
                            null
                        ]);
                    }
                }
            }
        });
        // There are no merged cells. Thus, no data population is needed.
        if (populatedNulls.length === 0) {
            return;
        }
        // TODO: Change the `source` argument to a more meaningful value, e.g. `${this.pluginName}.clearCells`.
        this.hot.setDataAtCell(populatedNulls, undefined, undefined, this.pluginName ?? undefined);
    }
    /**
   * Clears the merged cells from the merged cell container.
   */ clearCollections() {
        arrayEach(this.mergedCellsCollection.mergedCells, (mergedCell)=>{
            _class_private_method_get(this, _resetMergedCellMeta, resetMergedCellMeta).call(this, mergedCell);
        });
        this.mergedCellsCollection.clear();
    }
    /**
   * Returns the geometry of every merged cell the lookup matrix holds, as plain
   * `{ row, col, rowspan, colspan }` records. A merge whose rows are all trimmed stays in the
   * merge list at its last visual position, but the lookup matrix no longer holds it, so it is
   * left out: restored at that stale position it would come back over unrelated rows.
   *
   * @private
   * @returns {MergeAreaGeometry[]}
   */ getVisibleMergedAreas() {
        const collection = this.mergedCellsCollection;
        return collection.mergedCells.filter((mergedCell)=>collection.get(mergedCell.row, mergedCell.col) === mergedCell).map(({ row, col, rowspan, colspan })=>({
                row,
                col,
                rowspan,
                colspan
            }));
    }
    /**
   * Describes the block that a covered cell is drawn for, when the block's top-left cell is hidden. A merge
   * is drawn from the first row and the first column of it that are not hidden, so a block whose first row
   * or first column is hidden has no cell of its own to draw on: the renderer draws it on the covered cell
   * at that row and column. That cell carries the block's text, and the rows it sits in must be as tall as
   * the text needs, so a reader that sizes rows from the cells (AutoRowSize) asks which block a cell
   * carries.
   *
   * Answers `null` for a cell no block is drawn on: one that no merge covers, the block's own top-left
   * cell (nothing is hidden there), a covered cell of a block drawn elsewhere, and a block whose rows or
   * columns are all hidden (nothing is drawn).
   *
   * @private
   * @param {number} row Visual row index of the cell.
   * @param {number} column Visual column index of the cell.
   * @returns {object|null} The block's top-left cell (`row`, `col`), and `colspan`, the number of columns the
   * block spans from `column` on, or `null`.
   */ getBlockDrawnOn(row, column) {
        const block = this.mergedCellsCollection.get(row, column);
        if (block === false) {
            return null;
        }
        const drawnOn = _class_private_method_get(this, _getCellDrawnOn, getCellDrawnOn).call(this, block);
        if (drawnOn === null || drawnOn.row !== row || drawnOn.col !== column) {
            return null;
        }
        return {
            row: block.row,
            col: block.col,
            colspan: drawnOn.colspan
        };
    }
    /**
   * Lists the covered cells that merged blocks are drawn on, one for each block whose top-left cell is
   * hidden (see {@link MergeCells#getBlockDrawnOn}). A block in the lookup matrix only: one whose rows are
   * all trimmed is left out, as it is drawn nowhere.
   *
   * @private
   * @returns {Array<object>} The visual `row` and `col` of each cell, `colspan`, the number of columns its block
   * spans from `col` on, and `originRow` and `originCol`, the block's top-left cell.
   */ getCellsBlocksAreDrawnOn() {
        const collection = this.mergedCellsCollection;
        const cells = [];
        collection.mergedCells.forEach((block)=>{
            if (collection.get(block.row, block.col) !== block) {
                return;
            }
            const drawnOn = _class_private_method_get(this, _getCellDrawnOn, getCellDrawnOn).call(this, block);
            if (drawnOn !== null) {
                cells.push({
                    ...drawnOn,
                    originRow: block.row,
                    originCol: block.col
                });
            }
        });
        return cells;
    }
    /**
   * Returns every merged cell the plugin holds, each with the physical rows it owns and its physical left
   * column when the plugin has captured them. Its visual coordinates only describe it under the row and
   * column order they were read with; the anchor still names the same cells after a sort, a move, or a data
   * load that renumbered the visual rows. A merge whose rows are all trimmed is kept when it has an anchor,
   * which still names its cells. Without one, the lookup matrix no longer holds it and its stale position
   * would name unrelated rows, so it is left out, as {@link MergeCells#getVisibleMergedAreas} leaves it out.
   *
   * @private
   * @returns {Array<MergeAreaGeometry|PhysicalRowMergeSnapshot>}
   */ _exportMergedAreas() {
        const collection = this.mergedCellsCollection;
        const areas = [];
        collection.mergedCells.forEach((mergedCell)=>{
            const { row, col, rowspan, colspan } = mergedCell;
            const anchor = _class_private_field_get(this, _mergeAnchors).get(mergedCell);
            if (anchor) {
                areas.push({
                    row,
                    col,
                    rowspan,
                    colspan,
                    physicalRows: anchor.physicalRows.slice(),
                    physicalColumn: anchor.physicalColumn
                });
            } else if (collection.get(row, col) === mergedCell) {
                areas.push({
                    row,
                    col,
                    rowspan,
                    colspan
                });
            }
        });
        return areas;
    }
    /**
   * Restores the given areas. An area that carries a physical anchor ({@link MergeCells#_exportMergedAreas})
   * comes back the way the grid holds a live merge, the way an undo puts one back: it is added to the
   * collection with that anchor, drawn where the anchor places it under the index cache in force now (see
   * {@link MergeCells#reanchorMergesToVisibleRows}), and kept outside the lookup matrix while none of its rows
   * is visible, so it is drawn again once they return. A merge whose rows a sort drew past the last row, one a
   * filter left with a single visible cell, and one whose rows a filter hid all come back whole. An area whose
   * anchor names a row or column past the data, or whose columns run past the last one (the data shrank while it
   * was stored), is skipped, and so is one drawn over a merge that was in the lookup matrix before this call or
   * that a listener made during it. Anchored areas of this call never turn each other away: two that the current
   * order draws over each other both come back, as the live grid holds them. A restored merge that is drawn fires
   * `beforeMergeCells`/`afterMergeCells` with `auto: true`, and no cell is written.
   *
   * An area without an anchor is merged by its visual geometry through the automatic path, the one the
   * settings use: no cell is written, and the hooks report `auto: true`. It is skipped, without the settings
   * validation's warning, when it does not fit the grid or overlaps a merge already in the lookup matrix.
   *
   * Call it with the row and column order the merges belong to already in the cache: inside a batch the cache
   * still holds the order from before it.
   *
   * @private
   * @param {Array<MergeAreaGeometry|PhysicalRowMergeSnapshot>} areas The areas to merge, by visual indexes or
   * by their physical anchors.
   */ restoreMergedAreas(areas) {
        const rowCount = this.hot.countRows();
        const colCount = this.hot.countCols();
        const restoredMerges = new Set();
        areas.forEach((area)=>{
            if (hasPhysicalAnchor(area)) {
                _class_private_method_get(this, _restoreAnchoredArea, restoreAnchoredArea).call(this, area, restoredMerges);
                return;
            }
            if (area.row + area.rowspan > rowCount || area.col + area.colspan > colCount) {
                return;
            }
            const range = toMergeAreaRange(this.hot, area);
            if (this.mergedCellsCollection.getWithinRange(range, true).length > 0) {
                return;
            }
            this.mergeRange(range, true, true);
        });
        if (restoredMerges.size > 0) {
            _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        }
    }
    /**
   * Returns `true` if a range is mergeable.
   *
   * @private
   * @param {object} newMergedCellInfo Merged cell information object to test.
   * @param {boolean} [auto=false] `true` if triggered at initialization.
   * @returns {boolean}
   */ canMergeRange(newMergedCellInfo, auto = false) {
        // A one-cell area is never a merge, on any path. The automatic paths (settings, undo) restore
        // areas that were merges when they were recorded, so a single cell reaching them means the
        // recorded geometry described only the visible part of a merge whose other rows were trimmed
        // away. Creating it would silently shrink the merge to that one cell. Rejected without a warning
        // here: unlike a hand-written setting, there is nothing for the developer to correct.
        if (auto) {
            return !MergedCellCoords.isSingleCell(newMergedCellInfo);
        }
        return this.validateSetting(newMergedCellInfo);
    }
    /**
   * Merges the selection provided as a cell range.
   *
   * @param {CellRange} [cellRange] Selection cell range.
   */ mergeSelection(cellRange = this.hot.getSelectedRangeActive()) {
        if (!cellRange) {
            return;
        }
        cellRange.setDirection(this.hot.isRtl() ? 'NE-SW' : 'NW-SE');
        const { from, to } = cellRange;
        // The unmerge of the merges inside the range is part of this merge: one user action, one undo step.
        // It is asked first, against the merges the unmerge leaves: a merge refused after the unmerge has
        // already dissolved the merges inside the range, and that alone was an undo step (DEV-159).
        if (_class_private_method_get(this, _canMergeSelection, canMergeSelection).call(this, cellRange)) {
            this.runOperation('merge_cells', ()=>{
                _class_private_method_get(this, _describeMerge, describeMerge).call(this, cellRange);
                this.unmergeRange(cellRange, true);
                this.mergeRange(cellRange);
            });
        }
        if (from.row !== null && from.col !== null && to.row !== null && to.col !== null) {
            this.hot.selectCell(from.row, from.col, to.row, to.col, false);
        }
    }
    /**
   * Unmerges the selection provided as a cell range.
   *
   * @param {CellRange} [cellRange] Selection cell range.
   */ unmergeSelection(cellRange = this.hot.getSelectedRangeActive()) {
        if (!cellRange) {
            return;
        }
        const { from, to } = cellRange;
        this.unmergeRange(cellRange, true);
        if (from.row !== null && from.col !== null && to.row !== null && to.col !== null) {
            this.hot.selectCell(from.row, from.col, to.row, to.col, false);
        }
    }
    /**
   * Merges cells in the provided cell range.
   *
   * @private
   * @param {CellRange} cellRange Cell range to merge.
   * @param {boolean} [auto=false] `true` if is called automatically, e.g. At initialization.
   * @param {boolean} [preventPopulation=false] `true`, if the method should not run `populateFromArray` at the end,
   *   but rather return its arguments.
   * @returns {Array|boolean|null} Returns an array of [row, column, dataUnderCollection] if preventPopulation is set to
   *   true. Otherwise, it returns `null` when the range was merged and `false` when the merge was refused.
   * @fires Hooks#beforeMergeCells
   * @fires Hooks#afterMergeCells
   */ mergeRange(cellRange, auto = false, preventPopulation = false) {
        return this.runOperation('merge_cells', ()=>{
            _class_private_method_get(this, _describeMerge, describeMerge).call(this, cellRange);
            return _class_private_method_get(this, _mergeRange, mergeRange).call(this, cellRange, auto, preventPopulation);
        });
    }
    /**
   * Unmerges the selection provided as a cell range. If no cell range is provided, it uses the current selection.
   *
   * @private
   * @param {CellRange} cellRange Selection cell range.
   * @param {boolean} [auto=false] `true` if called automatically by the plugin.
   * @fires Hooks#beforeUnmergeCells
   * @fires Hooks#afterUnmergeCells
   */ unmergeRange(cellRange, auto = false) {
        this.runOperation('unmerge_cells', ()=>_class_private_method_get(this, _unmergeRange, unmergeRange).call(this, cellRange, auto), {
            cellRange: deepClone(cellRange)
        });
    }
    /**
   * Returns the merges and their anchors, for UndoRedo. When they did not change since the previous
   * capture, the previous list itself is returned.
   *
   * @private
   * @param {*} previous The value the previous capture returned.
   * @returns {Array|undefined}
   */ captureState(previous) {
        if (!this.mergedCellsCollection) {
            return undefined;
        }
        const { mergedCells } = this.mergedCellsCollection;
        // Compared in place first: a capture runs on every operation, the internal batches of the render
        // path included, and must not allocate while the merges stay as they were.
        if (isMergeState(previous) && _class_private_method_get(this, _matchesMerges, matchesMerges).call(this, previous, mergedCells)) {
            return previous;
        }
        return mergedCells.map((merge)=>{
            const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
            return {
                row: merge.row,
                col: merge.col,
                rowspan: merge.rowspan,
                colspan: merge.colspan,
                anchor: anchor ? {
                    physicalRows: anchor.physicalRows.slice(),
                    physicalColumn: anchor.physicalColumn
                } : null,
                physicalColumns: Array.from({
                    length: merge.colspan
                }, (_, offset)=>this.hot.toPhysicalColumn(merge.col + offset))
            };
        });
    }
    /**
   * Lists the physical columns of the merges that differ between the two sides of an undo step, for
   * the UndoRedo check of a `columns` settings update.
   *
   * @private
   * @param {*} state The merges on one side of the step.
   * @param {*} other The merges on the other side.
   * @returns {number[]|null} `null` when a merge's columns are not known.
   */ getStateColumns(state, other) {
        if (!isMergeState(state) || !isMergeState(other)) {
            return null;
        }
        const changed = state.filter((entry)=>!isMergeListed(other, entry)).concat(other.filter((entry)=>!isMergeListed(state, entry)));
        const columns = new Set();
        for (const { physicalColumns } of changed){
            if (physicalColumns === undefined) {
                return null;
            }
            for (const physicalColumn of physicalColumns){
                if (physicalColumn === null) {
                    return null;
                }
                columns.add(physicalColumn);
            }
        }
        return Array.from(columns);
    }
    /**
   * Puts back the merges a `captureState()` call recorded. It runs after UndoRedo restored the index
   * maps, so the recorded geometry addresses the same cells again; the merged cells' meta travels in
   * the UndoRedo journal. No merge hook fires: the merges are restored, not made.
   *
   * Given the step's other side, only the merges the step changed are written back, so a merge made
   * outside any step since – an `updateSettings({ mergeCells })` – survives the undo. After a replay
   * that inserted or removed rows or columns the live merges are numbered like the restored side, not
   * like the other one, so the whole list is restored instead.
   *
   * @private
   * @param {*} state The recorded merges.
   * @param {object} [context] The step being restored.
   */ restoreState(state, context) {
        if (!isMergeState(state) || !this.mergedCellsCollection) {
            return;
        }
        const other = context?.other;
        const isReplayed = context?.reordered === true;
        // The restore replaces merges, and a step can leave the cell a merge was drawn from in no merge.
        const drawnFromBefore = _class_private_method_get(this, _snapshotDrawnFromCells, snapshotDrawnFromCells).call(this);
        if (!isMergeState(other) || isReplayed || !_class_private_method_get(this, _restoreChangedMerges, restoreChangedMerges).call(this, state, other)) {
            this.mergedCellsCollection.clear();
            _class_private_field_set(this, _mergeAnchors, new WeakMap());
            _class_private_field_set(this, _purgedMerges, new WeakSet());
            state.forEach((entry)=>_class_private_method_get(this, _addRecordedMerge, addRecordedMerge).call(this, entry));
        }
        _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        _class_private_method_get(this, _clearSpanKeysOfCellsNoLongerDrawnFrom, clearSpanKeysOfCellsNoLongerDrawnFrom).call(this, drawnFromBefore);
        if (isMergeState(other) && !isReplayed) {
            _class_private_method_get(this, _clearCoveredFlagsOfCellsReleasedByStep, clearCoveredFlagsOfCellsReleasedByStep).call(this, state, other);
        } else if (isMergeState(other) && context?.toRestoredIndex) {
            // A replay that inserted or removed rows or columns renumbered the physical indexes the other side records.
            _class_private_method_get(this, _clearMergeKeysOfCellsReleasedByReplay, clearMergeKeysOfCellsReleasedByReplay).call(this, state, other, context.toRestoredIndex);
        }
        this.hot.markAllCellsChanged();
    }
    /**
   * Merges or unmerges, based on the cell range provided as `cellRange`.
   *
   * @private
   * @param {CellRange} cellRange The cell range to merge or unmerged.
   */ toggleMerge(cellRange) {
        const { from, to } = cellRange.clone().normalize();
        if (from.row === null || from.col === null || to.row === null || to.col === null) {
            return;
        }
        const mergedCell = this.mergedCellsCollection.get(from.row, from.col);
        const mergedCellCoversWholeRange = mergedCell !== false && mergedCell.row === from.row && mergedCell.col === from.col && mergedCell.row + mergedCell.rowspan - 1 === to.row && mergedCell.col + mergedCell.colspan - 1 === to.col;
        if (mergedCellCoversWholeRange) {
            this.unmergeRange(cellRange);
        } else {
            this.mergeSelection(cellRange);
        }
    }
    /**
   * Merges the specified range.
   *
   * @param {number} startRow Visual start row of the merged cell.
   * @param {number} startColumn Visual start column of the merged cell.
   * @param {number} endRow Visual end row of the merged cell.
   * @param {number} endColumn Visual end column of the merged cell.
   * @fires Hooks#beforeMergeCells
   * @fires Hooks#afterMergeCells
   */ merge(startRow, startColumn, endRow, endColumn) {
        const start = this.hot._createCellCoords(startRow, startColumn);
        const end = this.hot._createCellCoords(endRow, endColumn);
        this.mergeRange(this.hot._createCellRange(start, start, end));
    }
    /**
   * Unmerges the merged cell in the provided range.
   *
   * @param {number} startRow Visual start row of the merged cell.
   * @param {number} startColumn Visual start column of the merged cell.
   * @param {number} endRow Visual end row of the merged cell.
   * @param {number} endColumn Visual end column of the merged cell.
   * @fires Hooks#beforeUnmergeCells
   * @fires Hooks#afterUnmergeCells
   */ unmerge(startRow, startColumn, endRow, endColumn) {
        const start = this.hot._createCellCoords(startRow, startColumn);
        const end = this.hot._createCellCoords(endRow, endColumn);
        this.unmergeRange(this.hot._createCellRange(start, start, end));
    }
    /**
   * Register shortcuts responsible for toggling a merge.
   *
   * @private
   */ registerShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const gridContext = shortcutManager.getContext('grid');
        if (!gridContext) {
            return;
        }
        gridContext.addShortcut({
            keys: [
                [
                    'Control',
                    'm'
                ]
            ],
            callback: ()=>{
                const range = this.hot.getSelectedRangeActive();
                if (range && !range.isSingleHeader()) {
                    this.toggleMerge(range);
                    this.hot.render();
                }
            },
            // Un-merging clears every cell but the top-left one, so the chord takes the shared cell-content
            // guard. The right ALT on some systems triggers ALT+CTRL, which is why the modifier is tested.
            runOnlyIf: (event)=>!event?.altKey && canAccessCellContent(this.hot),
            group: SHORTCUTS_GROUP
        });
    }
    /**
   * Unregister shortcuts responsible for toggling a merge.
   *
   * @private
   */ unregisterShortcuts() {
        const shortcutManager = this.hot.getShortcutManager();
        const gridContext = shortcutManager.getContext('grid');
        gridContext?.removeShortcutsByGroup(SHORTCUTS_GROUP);
    }
    /**
   * Modify viewport start when needed.
   *
   * @private
   * @param {object} calc The row calculator object.
   * @param {number} nrOfColumns Number of visual columns.
   */ modifyViewportRowStart(calc, nrOfColumns) {
        const rowMapper = this.hot.rowIndexMapper;
        const visualStartRow = rowMapper.getVisualFromRenderableIndex(calc.startRow) ?? 0;
        const mergedCellsWithinRow = this.mergedCellsCollection.getByVisualRow(visualStartRow);
        for(let i = 0; i < mergedCellsWithinRow.length; i += 1){
            const mergeParentForViewportStart = mergedCellsWithinRow[i];
            const nearestNotHiddenRow = rowMapper.getNearestNotHiddenIndex(mergeParentForViewportStart.row, 1);
            const renderableIndexAtMergeStart = nearestNotHiddenRow !== null ? rowMapper.getRenderableFromVisualIndex(nearestNotHiddenRow) : null;
            if (renderableIndexAtMergeStart !== null && renderableIndexAtMergeStart < calc.startRow) {
                calc.startRow = renderableIndexAtMergeStart;
                this.modifyViewportRowStart(calc, nrOfColumns);
                return;
            }
        }
    }
    /**
   * Modify viewport end when needed.
   *
   * @private
   * @param {object} calc The row calculator object.
   * @param {number} nrOfColumns Number of visual columns.
   */ modifyViewportRowEnd(calc, nrOfColumns) {
        const rowMapper = this.hot.rowIndexMapper;
        const visualEndRow = rowMapper.getVisualFromRenderableIndex(calc.endRow) ?? 0;
        const mergedCellsWithinRow = this.mergedCellsCollection.getByVisualRow(visualEndRow);
        for(let i = 0; i < mergedCellsWithinRow.length; i += 1){
            const mergeParentForViewportEnd = mergedCellsWithinRow[i];
            const mergeEnd = mergeParentForViewportEnd.row + mergeParentForViewportEnd.rowspan - 1;
            const nearestRow = rowMapper.getNearestNotHiddenIndex(mergeEnd, -1);
            if (nearestRow !== null) {
                const renderableIndexAtMergeEnd = rowMapper.getRenderableFromVisualIndex(nearestRow);
                if (renderableIndexAtMergeEnd !== null && renderableIndexAtMergeEnd > calc.endRow) {
                    calc.endRow = renderableIndexAtMergeEnd;
                    this.modifyViewportRowEnd(calc, nrOfColumns);
                    return;
                }
            }
        }
    }
    /**
   * Modify viewport start when needed.
   *
   * @private
   * @param {object} calc The column calculator object.
   * @param {number} nrOfRows Number of visual rows.
   */ modifyViewportColumnStart(calc, nrOfRows) {
        const columnMapper = this.hot.columnIndexMapper;
        const visualStartCol = columnMapper.getVisualFromRenderableIndex(calc.startColumn) ?? 0;
        const mergedCellsWithinColumn = this.mergedCellsCollection.getByVisualColumn(visualStartCol);
        for(let i = 0; i < mergedCellsWithinColumn.length; i += 1){
            const mergeParentForViewportStart = mergedCellsWithinColumn[i];
            const nearestCol = columnMapper.getNearestNotHiddenIndex(mergeParentForViewportStart.col, 1);
            if (nearestCol !== null) {
                const renderableIndexAtMergeStart = columnMapper.getRenderableFromVisualIndex(nearestCol);
                if (renderableIndexAtMergeStart !== null && renderableIndexAtMergeStart < calc.startColumn) {
                    calc.startColumn = renderableIndexAtMergeStart;
                    this.modifyViewportColumnStart(calc, nrOfRows);
                    return;
                }
            }
        }
    }
    /**
   * Modify viewport end when needed.
   *
   * @private
   * @param {object} calc The column calculator object.
   * @param {number} nrOfRows Number of visual rows.
   */ modifyViewportColumnEnd(calc, nrOfRows) {
        const columnMapper = this.hot.columnIndexMapper;
        const visualEndCol = columnMapper.getVisualFromRenderableIndex(calc.endColumn) ?? 0;
        const mergedCellsWithinColumn = this.mergedCellsCollection.getByVisualColumn(visualEndCol);
        for(let i = 0; i < mergedCellsWithinColumn.length; i += 1){
            const mergeParentForViewportEnd = mergedCellsWithinColumn[i];
            const mergeEnd = mergeParentForViewportEnd.col + mergeParentForViewportEnd.colspan - 1;
            const nearestCol = columnMapper.getNearestNotHiddenIndex(mergeEnd, -1);
            if (nearestCol !== null) {
                const renderableIndexAtMergeEnd = columnMapper.getRenderableFromVisualIndex(nearestCol);
                if (renderableIndexAtMergeEnd !== null && renderableIndexAtMergeEnd > calc.endColumn) {
                    calc.endColumn = renderableIndexAtMergeEnd;
                    this.modifyViewportColumnEnd(calc, nrOfRows);
                    return;
                }
            }
        }
    }
    /**
   * Translates merged cell coordinates to renderable indexes.
   *
   * @private
   * @param {number} parentRow Visual row index.
   * @param {number} rowspan Rowspan.
   * @param {number} parentColumn Visual column index.
   * @param {number} colspan Colspan.
   * @returns {Array<number>} A two-element array of `[renderableRow, renderableColumn]`.
   */ translateMergedCellToRenderable(parentRow, rowspan, parentColumn, colspan) {
        const { rowIndexMapper: rowMapper, columnIndexMapper: columnMapper } = this.hot;
        let firstNonHiddenRow;
        let firstNonHiddenColumn;
        if (rowspan === 0) {
            firstNonHiddenRow = rowMapper.getNearestNotHiddenIndex(parentRow, 1);
        } else {
            firstNonHiddenRow = rowMapper.getNearestNotHiddenIndex(parentRow + rowspan - 1, -1);
        }
        if (colspan === 0) {
            firstNonHiddenColumn = columnMapper.getNearestNotHiddenIndex(parentColumn, 1);
        } else {
            firstNonHiddenColumn = columnMapper.getNearestNotHiddenIndex(parentColumn + colspan - 1, -1);
        }
        const renderableRow = parentRow >= 0 && firstNonHiddenRow !== null ? rowMapper.getRenderableFromVisualIndex(firstNonHiddenRow) ?? parentRow : parentRow;
        const renderableColumn = parentColumn >= 0 && firstNonHiddenColumn !== null ? columnMapper.getRenderableFromVisualIndex(firstNonHiddenColumn) ?? parentColumn : parentColumn;
        return [
            renderableRow,
            renderableColumn
        ];
    }
    constructor(...args){
        super(...args), _class_private_method_init(this, _takeKeptMerges), _class_private_method_init(this, _hasGrownArea), _class_private_method_init(this, _keepAreasReachingKeptMerges), _class_private_method_init(this, _adoptRecreatedMerges), _class_private_method_init(this, _hasGrownPastArea), _class_private_method_init(this, _restoreKeptMerges), _class_private_method_init(this, _getAnchorFootprint), _class_private_method_init(this, _getStoredValueAt), _class_private_method_init(this, _getCellDrawnOn), _class_private_method_init(this, _restoreAnchoredArea), _class_private_method_init(this, _placeAnchoredArea), _class_private_method_init(this, _canMergeSelection), _class_private_method_init(this, _describeMerge), _class_private_method_init(this, _mergeRange), _class_private_method_init(this, _removeRefusedMergeMeta), _class_private_method_init(this, _resetMergedCellMeta), _class_private_method_init(this, _getLeftColumnKeys), _class_private_method_init(this, _collectForeignDrawnRows), _class_private_method_init(this, _clearRowsLeftBehind), _class_private_method_init(this, _getDrawnPhysicalRows), _class_private_method_init(this, _getCellMetaRemover), _class_private_method_init(this, _matchesMerges), _class_private_method_init(this, _collectRecordedCoveredCells), _class_private_method_init(this, _clearCoveredFlagsOfCellsReleasedByStep), _class_private_method_init(this, _clearMergeKeysOfCellsReleasedByReplay), _class_private_method_init(this, _clearMergeKeysOfReleasedCells), _class_private_method_init(this, _collectRecordedTopLeftCells), _class_private_method_init(this, _restoreChangedMerges), _class_private_method_init(this, _addRecordedMerge), _class_private_method_init(this, _hasVisibleTopLeft), _class_private_method_init(this, _getTopLeftPhysicalRow), _class_private_method_init(this, _unmergeRange), _class_private_method_init(this, _captureAnchorOf), _class_private_method_init(this, _fillTrimmedGaps), _class_private_method_init(this, _getRowsOwnedBesides), _class_private_method_init(this, _captureMergeAnchors), _class_private_method_init(this, _captureMissingMergeAnchors), _class_private_method_init(this, _remapRowAnchorsAfterInsert), _class_private_method_init(this, _remapRowAnchorsAfterRemove), _class_private_method_init(this, _dropMergesWithoutRows), _class_private_method_init(this, _remapAnchors), _class_private_method_init(this, _buildRowSequencePositions), _class_private_method_init(this, _groupRowsBySequenceRuns), _class_private_method_init(this, _attributeTrimmedRows), _class_private_method_init(this, _describesOwnRows), _class_private_method_init(this, _countVisualRuns), _class_private_method_init(this, _planRowMoveTranslation), _class_private_method_init(this, _planColumnMoveRetention), _class_private_method_init(this, _carrierRowsOf), _class_private_method_init(this, _reanchorFragmentsAfterSplit), _class_private_method_init(this, _transferAnchorsAfterAxisMove), _class_private_method_init(this, _sortVisibleRowsByVisualOrder), _class_private_method_init(this, _isRowTrimmingActive), _class_private_method_init(this, _reanchorMergesToVisibleRows), _class_private_method_init(this, _settleMergesAfterAxisMove), _class_private_method_init(this, _cleanReleasedCells), _class_private_method_init(this, _clearReleasedCell), _class_private_method_init(this, _clearSpanKeysOfCell), _class_private_method_init(this, _getDrawnFromCellKey), _class_private_method_init(this, _snapshotDrawnFromCells), _class_private_method_init(this, _isOutsideMoveWindow), _class_private_method_init(this, _snapshotCoveredCells), _class_private_method_init(this, _clearCoveredFlagsOfCellsNoLongerCovered), _class_private_method_init(this, _clearSpanKeysOfCellsNoLongerDrawnFrom), _class_private_method_init(this, _clearCoveredFlagsOfTopLeftCell), _class_private_method_init(this, _recommitSelectionHighlight), _class_private_method_init(this, _captureDrawnFromBeforeMove), _class_private_method_init(this, _getMoveWindow), _class_private_method_init(this, _resetPasteState), _class_private_method_init(this, _mergeAtChange), _class_private_method_init(this, _collectMergesFromChanges), _class_private_method_init(this, _discardChangesOnCoveredCells), _class_private_method_init(this, _unmergeAfterPaste), _class_private_method_init(this, _markBlocksCrossingFrozenColumnsChanged), _class_private_method_init(this, _getFirstRenderedColumnOfTable), _class_private_method_init(this, _getSpanCarrierRow), _class_private_field_init(this, _cellBlockProvider, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _cellRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnMoveSnapshot, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _rowMoveSnapshot, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _initialized, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _settingsPassOwed, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedMergeKeys, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _mergeAnchors, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _purgedMerges, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _mergeAreas, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _appliedAreas, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isReapplyingArea, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _foreignRowsBeforeCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _drawnFromBeforeCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _drawnFromBeforeMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _coveredBeforeMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isSingleCellPaste, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _pasteUnmergeSnapshot, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterMergeCellsCapture, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onRowIndexCacheUpdated, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRowIndexCacheUpdate, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyGetCellCoords, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterGetCellMeta, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterViewportRowCalculatorOverride, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterViewportColumnCalculatorOverride, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyAutofillRange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterCreateCol, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRemoveCol, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterCreateRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRemoveRow, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterColumnMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRowMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterRowMove, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeColumnFreeze, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterColumnFreeze, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforePaste, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterChange, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeDrawAreaBorders, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onAfterDrawSelection, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeBeginEditing, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeRenderer, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _columnWidthEpoch, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeViewRender, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifySinglePassLayout, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onModifyRowHeightByOverlayName, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _cellBlockProvider, {
            getBlocks: ()=>this.mergedCellsCollection.getVisibleMergedCells(),
            // The lookup matrix leaves out the merges whose rows are all trimmed.
            getBlockAt: (row, column)=>this.mergedCellsCollection.get(row, column) || null
        }), _class_private_field_set(this, _cellRenderer, createMergeCellRenderer(this)), _class_private_field_set(this, _columnMoveSnapshot, null), _class_private_field_set(this, _rowMoveSnapshot, null), _class_private_field_set(this, _initialized, false), _class_private_field_set(this, _settingsPassOwed, false), _class_private_field_set(this, _appliedMergeKeys, new Set()), _class_private_field_set(this, _mergeAnchors, new WeakMap()), _class_private_field_set(this, _purgedMerges, new WeakSet()), _class_private_field_set(this, _mergeAreas, new WeakMap()), _class_private_field_set(this, _appliedAreas, new Map()), _class_private_field_set(this, _isReapplyingArea, false), _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, null), _class_private_field_set(this, _drawnFromBeforeCacheUpdate, null), _class_private_field_set(this, _drawnFromBeforeMove, null), _class_private_field_set(this, _coveredBeforeMove, null), _class_private_field_set(this, _isSingleCellPaste, false), _class_private_field_set(this, _pasteUnmergeSnapshot, []), _class_private_field_set(this, _onAfterMergeCellsCapture, (_cellRange, mergeParent)=>{
            const merge = this.mergedCellsCollection.get(mergeParent.row, mergeParent.col);
            if (merge) {
                _class_private_method_get(this, _captureAnchorOf, captureAnchorOf).call(this, merge, _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this), !_class_private_field_get(this, _isReapplyingArea));
            }
        }), _class_private_field_set(this, _onRowIndexCacheUpdated, ({ trimmedIndexesChanged, hiddenIndexesChanged, indexesSequenceChanged, indexesChangeSource })=>{
            const foreignRowsBefore = _class_private_field_get(this, _foreignRowsBeforeCacheUpdate);
            const drawnFromBefore = _class_private_field_get(this, _drawnFromBeforeCacheUpdate);
            _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, null);
            _class_private_field_set(this, _drawnFromBeforeCacheUpdate, null);
            // The hook is removed in `disablePlugin`/`destroy`, but keep a defensive guard in case a final
            // `updateCache` still reaches us after `this.hot` has been dropped.
            if (!this.hot || !_class_private_field_get(this, _initialized)) {
                return;
            }
            if (trimmedIndexesChanged || hiddenIndexesChanged || indexesSequenceChanged) {
                _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
                // An insert or a remove renumbers the physical rows the recording holds, and the plugin shifts its anchors
                // only afterwards, so the two do not describe the same rows yet. The row count cannot tell: the index
                // mapper changes the sequence before this hook, so it already holds the new count on both sides.
                if (drawnFromBefore && indexesChangeSource !== 'insert' && indexesChangeSource !== 'remove') {
                    _class_private_method_get(this, _clearSpanKeysOfCellsNoLongerDrawnFrom, clearSpanKeysOfCellsNoLongerDrawnFrom).call(this, drawnFromBefore);
                }
            }
            // A changed row count means an insert or a remove renumbered the physical rows the recording holds.
            if (foreignRowsBefore && foreignRowsBefore.rowCount === this.hot.rowIndexMapper.getNumberOfIndexes()) {
                _class_private_method_get(this, _clearRowsLeftBehind, clearRowsLeftBehind).call(this, foreignRowsBefore.merges);
            }
        }), _class_private_field_set(this, _onBeforeRowIndexCacheUpdate, ({ trimmedIndexesChanged })=>{
            _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, null);
            _class_private_field_set(this, _drawnFromBeforeCacheUpdate, null);
            if (!this.hot || !_class_private_field_get(this, _initialized) || this.mergedCellsCollection.mergedCells.length === 0) {
                return;
            }
            // Only a trim or a filter moves the cell a merge is drawn from: a sort, a hidden row and a forced update leave
            // the first visible row of every anchor where it was.
            if (trimmedIndexesChanged) {
                _class_private_field_set(this, _drawnFromBeforeCacheUpdate, _class_private_method_get(this, _snapshotDrawnFromCells, snapshotDrawnFromCells).call(this));
            }
            const merges = _class_private_method_get(this, _collectForeignDrawnRows, collectForeignDrawnRows).call(this);
            if (merges.size > 0) {
                _class_private_field_set(this, _foreignRowsBeforeCacheUpdate, {
                    rowCount: this.hot.rowIndexMapper.getNumberOfIndexes(),
                    merges
                });
            }
        }), _class_private_field_set(this, _onModifyGetCellCoords, (row, column, topmost, source)=>{
            if (row < 0 || column < 0) {
                return;
            }
            const mergeParent = this.mergedCellsCollection.get(row, column);
            if (!mergeParent) {
                return;
            }
            const { row: mergeRow, col: mergeColumn, colspan, rowspan } = mergeParent;
            const topStartRow = mergeRow;
            const topStartColumn = mergeColumn;
            const bottomEndRow = mergeRow + rowspan - 1;
            const bottomEndColumn = mergeColumn + colspan - 1;
            if (source === 'render' && this.getSetting('virtualized')) {
                const overlayName = this.hot.view.getActiveOverlayName();
                const firstRenderedRow = getFirstRenderedRowOfOverlay(this.hot, overlayName);
                const firstRenderedColumn = getFirstRenderedColumnOfOverlay(this.hot, overlayName);
                return [
                    clamp(firstRenderedRow, topStartRow, bottomEndRow),
                    clamp(firstRenderedColumn, topStartColumn, bottomEndColumn),
                    // A clone's cell lookup (`topmost`) needs the block's real last row and last column: the bottom overlay
                    // renders rows below the master's rendered range, and `Table#getCell` resolves the block to a clone's
                    // first row or column only when the extent reaches it. A lookup made outside a draw also reports the
                    // master as the active overlay, so a clamp to that overlay's columns would end before the end band.
                    topmost ? bottomEndRow : clamp(this.hot.getLastRenderedVisibleRow(), topStartRow, bottomEndRow),
                    topmost ? bottomEndColumn : clamp(getLastRenderedColumnOfOverlay(this.hot, overlayName), topStartColumn, bottomEndColumn)
                ];
            }
            return [
                topStartRow,
                topStartColumn,
                bottomEndRow,
                bottomEndColumn
            ];
        }), _class_private_field_set(this, _onAfterGetCellMeta, (row, col, cellProperties)=>{
            const mergeParent = this.mergedCellsCollection.get(row, col);
            if (mergeParent) {
                if (mergeParent.row !== row || mergeParent.col !== col) {
                    cellProperties.copyable = false;
                    cellProperties.hidden = true;
                } else {
                    cellProperties.rowspan = mergeParent.rowspan;
                    cellProperties.colspan = mergeParent.colspan;
                    cellProperties.spanned = true;
                }
            }
        }), _class_private_field_set(this, _onAfterViewportRowCalculatorOverride, (calc)=>{
            if (this.getSetting('virtualized')) {
                return;
            }
            const nrOfColumns = this.hot.countCols();
            this.modifyViewportRowStart(calc, nrOfColumns);
            this.modifyViewportRowEnd(calc, nrOfColumns);
        }), _class_private_field_set(this, _onAfterViewportColumnCalculatorOverride, (calc)=>{
            if (this.getSetting('virtualized')) {
                return;
            }
            const nrOfRows = this.hot.countRows();
            this.modifyViewportColumnStart(calc, nrOfRows);
            this.modifyViewportColumnEnd(calc, nrOfRows);
        }), _class_private_field_set(this, _onModifyAutofillRange, (fullArea, baseArea)=>{
            const dragDirection = this.autofillCalculations.getDirection(baseArea, fullArea);
            if (this.autofillCalculations.dragAreaOverlapsCollections(baseArea, fullArea, dragDirection)) {
                return baseArea;
            }
            const from = this.hot._createCellCoords(baseArea[0], baseArea[1]);
            const to = this.hot._createCellCoords(baseArea[2], baseArea[3]);
            const range = this.hot._createCellRange(from, from, to);
            const mergedCellsWithinSelectionArea = this.mergedCellsCollection.getWithinRange(range);
            if (mergedCellsWithinSelectionArea.length === 0) {
                return fullArea;
            }
            const fillArea = this.autofillCalculations.snapDragArea(baseArea, fullArea, dragDirection, mergedCellsWithinSelectionArea);
            this.autofillCalculations.captureFillArea(fillArea);
            return fillArea;
        }), _class_private_field_set(this, _onAfterCreateCol, (column, count)=>{
            this.mergedCellsCollection.shiftCollections('right', column, count);
            _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
            // `shiftCollections` rebuilt the matrix from every merge, re-adding any currently purged
            // (fully hidden) merge; re-anchor to drop those stale footprints again.
            _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        }), _class_private_field_set(this, _onAfterRemoveCol, (column, count)=>{
            this.mergedCellsCollection.shiftCollections('left', column, count);
            _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
            // `shiftCollections` rebuilt the matrix from every merge, re-adding any currently purged
            // (fully hidden) merge; re-anchor to drop those stale footprints again.
            _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        }), _class_private_field_set(this, _onAfterCreateRow, (row, count, source)=>{
            if (source === 'auto') {
                return;
            }
            // Inserting renumbers physical rows at/after the insertion point up by `count`; mirror that onto
            // the anchors, which stay the authoritative description of the merge. The remap has to run before
            // the re-anchor at the end of this hook, and it cannot be replaced by re-deriving the anchors from
            // the merges: the index mapper emits its cache update *before* this hook, so a re-anchor has
            // already run against a grid whose row count changed while the merges had not been shifted yet,
            // leaving their visual geometry mid-edit.
            const pivot = this.hot.toPhysicalRow(row);
            if (pivot !== null) {
                _class_private_method_get(this, _remapRowAnchorsAfterInsert, remapRowAnchorsAfterInsert).call(this, pivot, count, row);
            }
            this.mergedCellsCollection.shiftCollections('down', row, count);
            _class_private_method_get(this, _captureMissingMergeAnchors, captureMissingMergeAnchors).call(this);
            // `shiftCollections` rebuilt the matrix from every merge, re-adding any currently purged
            // (fully hidden) merge; re-anchor to drop those stale footprints again, and to overwrite the
            // geometry the shift derived from the mid-edit coordinates with one derived from the anchors.
            _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        }), _class_private_field_set(this, _onAfterRemoveRow, (row, count, physicalRows)=>{
            // Removing renumbers each surviving physical row down by how many removed rows sat above it;
            // mirror that onto the anchors, which stay the authoritative description of the merge. The remap
            // runs before the shift so the anchors, not the shift, decide which merges are gone: while rows
            // inside a merge are trimmed it occupies fewer visual rows than it owns, and the shift sees only
            // the visual ones, so removing all of a merge's visible rows must not take the trimmed ones with
            // it. A merge left owning nothing is dropped here instead, so the shift never has to rule on one.
            const remapped = Array.isArray(physicalRows);
            if (remapped) {
                _class_private_method_get(this, _remapRowAnchorsAfterRemove, remapRowAnchorsAfterRemove).call(this, physicalRows);
                _class_private_method_get(this, _dropMergesWithoutRows, dropMergesWithoutRows).call(this);
            }
            this.mergedCellsCollection.shiftCollections('up', row, count, (mergedCell)=>!remapped || !_class_private_field_get(this, _mergeAnchors).has(mergedCell));
            _class_private_method_get(this, _captureMissingMergeAnchors, captureMissingMergeAnchors).call(this);
            // `shiftCollections` rebuilt the matrix from every merge, re-adding any currently purged
            // (fully hidden) merge; re-anchor to drop those stale footprints again, and to overwrite the
            // geometry the shift derived from the mid-edit coordinates with one derived from the anchors.
            _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        }), _class_private_field_set(this, _onBeforeColumnMove, (columns, finalIndex, _dropIndex, movePossible)=>{
            if (!movePossible || !_class_private_field_get(this, _initialized)) {
                _class_private_field_set(this, _columnMoveSnapshot, null);
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            _class_private_field_set(this, _columnMoveSnapshot, this.mergedCellsCollection.capturePhysicalSpans('column'));
            _class_private_method_get(this, _captureDrawnFromBeforeMove, captureDrawnFromBeforeMove).call(this, _class_private_method_get(this, _getMoveWindow, getMoveWindow).call(this, 'column', columns, finalIndex));
        }), _class_private_field_set(this, _onAfterColumnMove, (_columns, _finalIndex, _dropIndex, _movePossible, orderChanged)=>{
            const snapshot = _class_private_field_get(this, _columnMoveSnapshot);
            _class_private_field_set(this, _columnMoveSnapshot, null);
            if (!orderChanged || !snapshot) {
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            const replacements = this.mergedCellsCollection.translateAfterAxisMove('column', snapshot, _class_private_method_get(this, _planColumnMoveRetention, planColumnMoveRetention).call(this, snapshot));
            _class_private_method_get(this, _transferAnchorsAfterAxisMove, transferAnchorsAfterAxisMove).call(this, replacements, 'column');
            _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
            _class_private_method_get(this, _settleMergesAfterAxisMove, settleMergesAfterAxisMove).call(this, replacements, snapshot, 'column');
            this.hot.render();
        }), _class_private_field_set(this, _onBeforeRowMove, (rows, finalIndex, _dropIndex, movePossible)=>{
            if (!movePossible || !_class_private_field_get(this, _initialized)) {
                _class_private_field_set(this, _rowMoveSnapshot, null);
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            // Deliberately the merge's own visual rows, not its anchor's physical rows. Supplying the anchor
            // here looks more faithful and is worse: `translateAfterAxisMove` drops every row with no visual
            // index, so a merge whose rows are all trimmed would translate to nothing and be deleted from the
            // collection outright, with no filter change able to bring it back. Read from the visual span it
            // keeps its stale-but-present coordinates, survives the move, and the re-anchor that follows puts
            // it back on the rows the transferred anchor names. A trimmed row inside a partly visible merge
            // makes no difference either way, since it has no visual index to translate.
            _class_private_field_set(this, _rowMoveSnapshot, this.mergedCellsCollection.capturePhysicalSpans('row'));
            _class_private_method_get(this, _captureDrawnFromBeforeMove, captureDrawnFromBeforeMove).call(this, _class_private_method_get(this, _getMoveWindow, getMoveWindow).call(this, 'row', rows, finalIndex));
        }), _class_private_field_set(this, _onAfterRowMove, (_rows, _finalIndex, _dropIndex, _movePossible, orderChanged)=>{
            const snapshot = _class_private_field_get(this, _rowMoveSnapshot);
            _class_private_field_set(this, _rowMoveSnapshot, null);
            if (!orderChanged || !snapshot) {
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            // Nothing to plan without a merge that owns a trimmed row, and the plan walks the whole row
            // sequence to build its position map — which on a large grid is real allocation on every drop.
            // Skipping it leaves the split on the path it took before, which is the right answer when no row
            // is trimmed: a fragment then draws exactly the rows it owns.
            const plan = this.mergedCellsCollection.mergedCells.length > 0 && _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this) ? _class_private_method_get(this, _planRowMoveTranslation, planRowMoveTranslation).call(this, snapshot, _class_private_method_get(this, _buildRowSequencePositions, buildRowSequencePositions).call(this)) : null;
            const replacements = this.mergedCellsCollection.translateAfterAxisMove('row', snapshot, plan?.carriers);
            _class_private_method_get(this, _transferAnchorsAfterAxisMove, transferAnchorsAfterAxisMove).call(this, replacements, 'row', plan?.context);
            _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
            _class_private_method_get(this, _settleMergesAfterAxisMove, settleMergesAfterAxisMove).call(this, replacements, snapshot, 'row');
            this.hot.render();
        }), _class_private_field_set(this, _onBeforeColumnFreeze, (_column, performed)=>{
            if (!performed || !_class_private_field_get(this, _initialized)) {
                _class_private_field_set(this, _columnMoveSnapshot, null);
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            _class_private_field_set(this, _columnMoveSnapshot, this.mergedCellsCollection.capturePhysicalSpans('column'));
            _class_private_method_get(this, _captureDrawnFromBeforeMove, captureDrawnFromBeforeMove).call(this);
        }), _class_private_field_set(this, _onAfterColumnFreeze, (_column, performed)=>{
            const snapshot = _class_private_field_get(this, _columnMoveSnapshot);
            _class_private_field_set(this, _columnMoveSnapshot, null);
            if (!performed || !snapshot) {
                _class_private_field_set(this, _drawnFromBeforeMove, null);
                _class_private_field_set(this, _coveredBeforeMove, null);
                return;
            }
            const replacements = this.mergedCellsCollection.translateAfterAxisMove('column', snapshot, _class_private_method_get(this, _planColumnMoveRetention, planColumnMoveRetention).call(this, snapshot));
            _class_private_method_get(this, _transferAnchorsAfterAxisMove, transferAnchorsAfterAxisMove).call(this, replacements, 'column');
            _class_private_method_get(this, _captureMergeAnchors, captureMergeAnchors).call(this);
            _class_private_method_get(this, _settleMergesAfterAxisMove, settleMergesAfterAxisMove).call(this, replacements, snapshot, 'column');
            this.hot.render();
        }), _class_private_field_set(this, _onBeforePaste, (pastedData)=>{
            _class_private_field_set(this, _isSingleCellPaste, pastedData?.length === 1 && pastedData[0]?.length === 1);
        }), _class_private_field_set(this, _onBeforeChange, (changes, source)=>{
            if (source !== 'CopyPaste.paste' || !Array.isArray(changes) || changes.length === 0) {
                return;
            }
            if (_class_private_field_get(this, _isSingleCellPaste)) {
                _class_private_field_set(this, _pasteUnmergeSnapshot, []);
                _class_private_method_get(this, _discardChangesOnCoveredCells, discardChangesOnCoveredCells).call(this, changes);
                return;
            }
            _class_private_field_set(this, _pasteUnmergeSnapshot, _class_private_method_get(this, _collectMergesFromChanges, collectMergesFromChanges).call(this, changes));
        }), _class_private_field_set(this, _onAfterChange, (changes, source)=>{
            if (source === 'Autofill.fill') {
                this.autofillCalculations.recreateAfterDataPopulation(changes);
                return;
            }
            if (source === 'CopyPaste.paste') {
                _class_private_method_get(this, _unmergeAfterPaste, unmergeAfterPaste).call(this);
            }
        }), _class_private_field_set(this, _onBeforeDrawAreaBorders, (corners, className)=>{
            if (className && className === 'area') {
                const selectedRange = this.hot.getSelectedRangeActive();
                if (!selectedRange) {
                    return;
                }
                const mergedCellsWithinRange = this.mergedCellsCollection.getWithinRange(selectedRange);
                arrayEach(mergedCellsWithinRange, (mergedCell)=>{
                    if (selectedRange.getBottomEndCorner().row === mergedCell.getLastRow() && selectedRange.getBottomEndCorner().col === mergedCell.getLastColumn()) {
                        corners[2] = mergedCell.row;
                        corners[3] = mergedCell.col;
                    }
                });
            }
        }), _class_private_field_set(this, _onAfterDrawSelection, (currentRow, currentColumn, cornersOfSelection, layerLevel)=>{
            // Nothing's selected (hook might be triggered by the custom borders)
            if (!cornersOfSelection) {
                return;
            }
            return this.selectionCalculations.getSelectedMergedCellClassName(currentRow, currentColumn, cornersOfSelection, layerLevel);
        }), _class_private_field_set(this, _onBeforeBeginEditing, (row, column, initialValue, event)=>{
            if (!(event instanceof MouseEvent)) {
                return;
            }
            const selection = this.hot.getSelectedRangeActive();
            if (!selection) {
                return;
            }
            const mergeCell = this.mergedCellsCollection.getByRange(selection);
            if (!mergeCell) {
                return;
            }
            const from = this.hot._createCellCoords(mergeCell.row, mergeCell.col);
            const to = this.hot._createCellCoords(mergeCell.row + mergeCell.rowspan - 1, mergeCell.col + mergeCell.colspan - 1);
            return this.hot.selection.getLayerLevel() === 0 && selection.isEqual(this.hot._createCellRange(from, from, to));
        }), _class_private_field_set(this, _onBeforeRenderer, (TD)=>{
            _class_private_field_get(this, _cellRenderer).before(TD);
        }), _class_private_field_set(this, _columnWidthEpoch, 0), _class_private_field_set(this, _onBeforeViewRender, ()=>{
            _class_private_method_get(this, _recommitSelectionHighlight, recommitSelectionHighlight).call(this);
            const epoch = this.hot.view.getColumnWidthEpoch();
            if (epoch === _class_private_field_get(this, _columnWidthEpoch)) {
                return;
            }
            _class_private_field_set(this, _columnWidthEpoch, epoch);
            if (this.hot.getSettings().renderMode === 'onChange') {
                _class_private_method_get(this, _markBlocksCrossingFrozenColumnsChanged, markBlocksCrossingFrozenColumnsChanged).call(this);
            }
        }), _class_private_field_set(this, _onModifySinglePassLayout, ()=>false), _class_private_field_set(this, _onModifyRowHeightByOverlayName, (height, row, overlayType)=>{
            if (this.hot.getSettings().rowHeaders || // merged cells do not work with the bottom overlays
            overlayType === 'bottom' || overlayType === 'bottom_inline_start_corner' || overlayType === 'bottom_inline_end_corner') {
                return height;
            }
            const firstColumn = _class_private_method_get(this, _getFirstRenderedColumnOfTable, getFirstRenderedColumnOfTable).call(this, overlayType);
            if (firstColumn === null) {
                return height;
            }
            const mergedCell = this.mergedCellsCollection.get(row, firstColumn);
            if (!mergedCell || _class_private_method_get(this, _getSpanCarrierRow, getSpanCarrierRow).call(this, mergedCell.row, overlayType) !== row) {
                return height;
            }
            // The rows from the carrier to the block's end (hidden ones add nothing). A carrier the `virtualized`
            // rendering moved down to the overlay's first rendered row is the exception: it still shows the block at
            // its full height, so it counts the block's whole row count from itself.
            const isMovedByVirtualization = row !== this.hot.rowIndexMapper.getNearestNotHiddenIndex(mergedCell.row, 1);
            let rowsToSum = isMovedByVirtualization ? mergedCell.rowspan : mergedCell.row + mergedCell.rowspan - row;
            if (overlayType === 'top' || overlayType === 'top_inline_start_corner' || overlayType === 'top_inline_end_corner') {
                // The top overlay renders the first `fixedRowsTop` rows by visual index (hidden ones add no height in the
                // sum), so the clamp counts visual rows: the not-hidden count would cut a row off the span for every
                // hidden row above the block.
                rowsToSum = Math.min(rowsToSum, this.hot.view.countFixedRowsTop() - row);
            }
            if (rowsToSum <= 1) {
                return height;
            }
            return Math.max(height ?? 0, sumCellsHeights(this.hot, row, rowsToSum));
        });
    }
}
function takeKeptMerges(alreadyAppliedMerges) {
    const isTrimmed = _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this);
    if (alreadyAppliedMerges.size === 0 || !isTrimmed && !_class_private_method_get(this, _hasGrownArea, hasGrownArea).call(this)) {
        return [];
    }
    const declaredAreas = new Map();
    const unplaceableKeys = new Set();
    const visibleRows = this.hot.countRows();
    const allRows = this.hot.rowIndexMapper.getNumberOfIndexes();
    this.getSetting('cells').forEach((area)=>{
        const rowAfterArea = area.row + area.rowspan;
        const key = toMergeAreaKey(area);
        declaredAreas.set(key, area);
        if (isTrimmed && rowAfterArea > visibleRows && rowAfterArea <= allRows) {
            unplaceableKeys.add(key);
        }
    });
    _class_private_method_get(this, _adoptRecreatedMerges, adoptRecreatedMerges).call(this, declaredAreas, alreadyAppliedMerges);
    const candidates = this.mergedCellsCollection.mergedCells.filter((merge)=>{
        const area = _class_private_field_get(this, _mergeAreas).get(merge);
        return area !== undefined && alreadyAppliedMerges.has(area.key) && declaredAreas.has(area.key) && area.footprint === _class_private_method_get(this, _getAnchorFootprint, getAnchorFootprint).call(this, merge);
    });
    const keptMerges = new Set(candidates.filter((merge)=>{
        const area = _class_private_field_get(this, _mergeAreas).get(merge);
        return unplaceableKeys.has(area.key) || _class_private_method_get(this, _hasGrownPastArea, hasGrownPastArea).call(this, merge, area.rowspan);
    }));
    _class_private_method_get(this, _keepAreasReachingKeptMerges, keepAreasReachingKeptMerges).call(this, keptMerges, candidates, declaredAreas);
    const keptList = candidates.filter((merge)=>keptMerges.has(merge));
    this.mergedCellsCollection.dropMerges(keptList);
    return keptList;
}
function hasGrownArea() {
    for (const area of _class_private_field_get(this, _appliedAreas).values()){
        if (area.isGrown) {
            return true;
        }
    }
    return false;
}
function keepAreasReachingKeptMerges(keptMerges, candidates, declaredAreas) {
    const reaches = (area, merge)=>{
        return this.mergedCellsCollection.get(merge.row, merge.col) === merge && areMergesOverlapping(area, merge);
    };
    let hasAdded = keptMerges.size > 0;
    while(hasAdded){
        hasAdded = false;
        for (const merge of candidates){
            const area = declaredAreas.get(_class_private_field_get(this, _mergeAreas).get(merge).key);
            if (!keptMerges.has(merge) && Array.from(keptMerges).some((kept)=>reaches(area, kept))) {
                keptMerges.add(merge);
                hasAdded = true;
            }
        }
    }
}
function adoptRecreatedMerges(declaredAreas, alreadyAppliedMerges) {
    if (!_class_private_method_get(this, _hasGrownArea, hasGrownArea).call(this)) {
        return;
    }
    const areasByFootprint = new Map();
    _class_private_field_get(this, _appliedAreas).forEach(({ rowspan, colspan, footprint }, key)=>{
        if (declaredAreas.has(key) && alreadyAppliedMerges.has(key)) {
            areasByFootprint.set(footprint, {
                key,
                rowspan,
                colspan
            });
        }
    });
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const footprint = _class_private_field_get(this, _mergeAreas).has(merge) ? undefined : _class_private_method_get(this, _getAnchorFootprint, getAnchorFootprint).call(this, merge);
        const area = footprint === undefined ? undefined : areasByFootprint.get(footprint);
        if (footprint !== undefined && area !== undefined && area.colspan === merge.colspan) {
            _class_private_field_get(this, _mergeAreas).set(merge, {
                key: area.key,
                rowspan: area.rowspan,
                footprint
            });
        }
    });
}
function hasGrownPastArea(merge, declaredRowspan) {
    return (_class_private_field_get(this, _mergeAnchors).get(merge)?.physicalRows.length ?? 0) > declaredRowspan;
}
function restoreKeptMerges(keptMerges) {
    const keptMergeKeys = new Set();
    if (keptMerges.length === 0) {
        return keptMergeKeys;
    }
    this.mergedCellsCollection.restoreMerges(keptMerges);
    keptMerges.forEach((merge)=>{
        const { key } = _class_private_field_get(this, _mergeAreas).get(merge);
        _class_private_field_get(this, _purgedMerges).add(merge);
        _class_private_field_get(this, _appliedMergeKeys).add(key);
        keptMergeKeys.add(key);
    });
    _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
    return keptMergeKeys;
}
function getAnchorFootprint(merge) {
    const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
    return anchor ? `${anchor.physicalColumn}:${anchor.physicalRows.join(',')}` : undefined;
}
function getStoredValueAt(row, column) {
    const physicalRow = this.hot.toPhysicalRow(row);
    if (physicalRow === null) {
        return undefined;
    }
    // `getSourceDataAtCell()` takes a physical row but a *visual* column — it runs `colToProp()`,
    // which translates to physical itself. Translating the column here as well would translate it
    // twice and read a different cell whenever the two orders differ.
    return this.hot.getSourceDataAtCell(physicalRow, column);
}
function getCellDrawnOn(block) {
    const drawnRow = this.hot.rowIndexMapper.getNearestNotHiddenIndex(block.row, 1);
    const drawnColumn = this.hot.columnIndexMapper.getNearestNotHiddenIndex(block.col, 1);
    if (drawnRow === null || drawnColumn === null || drawnRow === block.row && drawnColumn === block.col) {
        return null;
    }
    if (drawnRow >= block.row + block.rowspan || drawnColumn >= block.col + block.colspan) {
        return null;
    }
    return {
        row: drawnRow,
        col: drawnColumn,
        colspan: block.col + block.colspan - drawnColumn
    };
}
function restoreAnchoredArea(area, restoredMerges) {
    const { rowIndexMapper, columnIndexMapper } = this.hot;
    const { physicalRows, physicalColumn, colspan } = area;
    if (physicalColumn >= columnIndexMapper.getNumberOfIndexes() || physicalRows.some((physicalRow)=>physicalRow >= rowIndexMapper.getNumberOfIndexes())) {
        return false;
    }
    const leftColumn = this.hot.toVisualColumn(physicalColumn);
    if (leftColumn !== null && leftColumn + colspan > this.hot.countCols()) {
        return false;
    }
    const collection = this.mergedCellsCollection;
    const geometry = _class_private_method_get(this, _placeAnchoredArea, placeAnchoredArea).call(this, area);
    let merge;
    if (geometry === null) {
        const { row, col, rowspan, colspan } = area;
        merge = collection.addOutsideMatrix({
            row,
            col,
            rowspan,
            colspan
        });
    } else {
        if (collection.overlapsLiveMerge(geometry, (mergedCell)=>restoredMerges.has(mergedCell))) {
            return false;
        }
        const range = toMergeAreaRange(this.hot, geometry);
        this.hot.runHooks('beforeMergeCells', range, true);
        const atTopLeft = collection.get(geometry.row, geometry.col);
        if (atTopLeft && restoredMerges.has(atTopLeft)) {
            merge = collection.addOutsideMatrix(geometry);
            _class_private_field_get(this, _purgedMerges).add(merge);
        } else {
            merge = collection.add(geometry, true);
        }
        if (merge) {
            this.hot.runHooks('afterMergeCells', range, geometry, true);
        }
    }
    if (!merge) {
        return false;
    }
    _class_private_field_get(this, _mergeAnchors).set(merge, {
        physicalRows: physicalRows.slice(),
        physicalColumn
    });
    restoredMerges.add(merge);
    return true;
}
function placeAnchoredArea({ physicalRows, physicalColumn, colspan }) {
    const col = this.hot.toVisualColumn(physicalColumn);
    const visualRows = physicalRows.map((physicalRow)=>this.hot.toVisualRow(physicalRow)).filter((visualRow)=>visualRow !== null);
    if (col === null || visualRows.length === 0) {
        return null;
    }
    return {
        row: visualRows[0],
        col,
        rowspan: visualRows.length,
        colspan
    };
}
function canMergeSelection(cellRange) {
    const topStart = cellRange.getTopStartCorner();
    const bottomEnd = cellRange.getBottomEndCorner();
    if (topStart.row === null || topStart.col === null || bottomEnd.row === null || bottomEnd.col === null) {
        return false;
    }
    const mergeParent = {
        row: topStart.row,
        col: topStart.col,
        rowspan: bottomEnd.row - topStart.row + 1,
        colspan: bottomEnd.col - topStart.col + 1
    };
    return this.canMergeRange(mergeParent) && this.mergedCellsCollection.canAdd(mergeParent, false, this.mergedCellsCollection.getWithinRange(cellRange));
}
function describeMerge(cellRange) {
    const scope = this.hot._getOperationScope();
    const topStart = cellRange.getTopStartCorner();
    const bottomEnd = cellRange.getBottomEndCorner();
    scope.describe({
        cellRange: deepClone(cellRange)
    });
    // Read only while a step is recorded: a merge from the settings is not one, and pays nothing.
    if (scope.getRecordingTransaction() !== null && topStart.row !== null && topStart.col !== null && bottomEnd.row !== null && bottomEnd.col !== null) {
        scope.describe({
            data: this.hot.getData(topStart.row, topStart.col, bottomEnd.row, bottomEnd.col)
        });
    }
}
function mergeRange(cellRange, auto, preventPopulation) {
    const topStart = cellRange.getTopStartCorner();
    const bottomEnd = cellRange.getBottomEndCorner();
    if (topStart.row === null || topStart.col === null || bottomEnd.row === null || bottomEnd.col === null) {
        return false;
    }
    const mergeParent = {
        row: topStart.row,
        col: topStart.col,
        rowspan: bottomEnd.row - topStart.row + 1,
        colspan: bottomEnd.col - topStart.col + 1
    };
    const clearedData = [];
    let populationInfo = null;
    // The collection's check runs here, before any cell meta is written: once `add()` refused a merge,
    // the `hidden` and `spanned` flags written for it would stay on unmerged cells and make the refused
    // merge an undo step of its own (DEV-159).
    if (!this.canMergeRange(mergeParent, auto) || !this.mergedCellsCollection.canAdd(mergeParent, auto)) {
        return false;
    }
    this.hot.runHooks('beforeMergeCells', cellRange, auto);
    rangeEach(0, mergeParent.rowspan - 1, (i)=>{
        rangeEach(0, mergeParent.colspan - 1, (j)=>{
            let clearedValue = null;
            if (!clearedData[i]) {
                clearedData[i] = [];
            }
            if (i === 0 && j === 0) {
                // Same contract as `#getStoredValueAt`: physical row, visual column.
                // `getSourceDataAtCell` runs `colToProp()`, which translates the column itself.
                clearedValue = this.hot.getSourceDataAtCell(this.hot.toPhysicalRow(mergeParent.row), mergeParent.col);
            } else {
                this.hot.setCellMeta(mergeParent.row + i, mergeParent.col + j, 'hidden', true);
            }
            clearedData[i][j] = clearedValue;
        });
    });
    this.hot.setCellMeta(mergeParent.row, mergeParent.col, 'spanned', true);
    const mergedCellAdded = this.mergedCellsCollection.add(mergeParent, auto);
    if (mergedCellAdded) {
        if (preventPopulation) {
            populationInfo = [
                mergeParent.row,
                mergeParent.col,
                clearedData
            ];
        } else {
            // TODO: Change the `source` argument to a more meaningful value, e.g. `${this.pluginName}.clearCells`.
            this.hot.populateFromArray(mergeParent.row, mergeParent.col, clearedData, undefined, undefined, this.pluginName ?? undefined);
        }
        if (!auto) {
            this.ifChromeForceRepaint();
        }
        this.hot.runHooks('afterMergeCells', cellRange, mergeParent, auto);
        return populationInfo;
    }
    // Reached only when a `beforeMergeCells` or `setCellMeta` listener added a merge over this range
    // after the check above. The flags written for this merge must not stay on the cells.
    _class_private_method_get(this, _removeRefusedMergeMeta, removeRefusedMergeMeta).call(this, mergeParent);
    return false;
}
function removeRefusedMergeMeta(mergeParent) {
    rangeEach(mergeParent.row, mergeParent.row + mergeParent.rowspan - 1, (row)=>{
        rangeEach(mergeParent.col, mergeParent.col + mergeParent.colspan - 1, (column)=>{
            const isTopLeft = row === mergeParent.row && column === mergeParent.col;
            const owner = this.mergedCellsCollection.get(row, column);
            const isOwnerTopLeft = !!owner && owner.row === row && owner.col === column;
            if (isTopLeft && !isOwnerTopLeft) {
                this.hot.removeCellMeta(row, column, 'spanned');
            }
            if (!isTopLeft && (!owner || isOwnerTopLeft)) {
                this.hot.removeCellMeta(row, column, 'hidden');
            }
        });
    });
}
function resetMergedCellMeta(mergedCell) {
    const anchor = _class_private_field_get(this, _mergeAnchors).get(mergedCell);
    const leftColumn = (anchor && this.hot.toVisualColumn(anchor.physicalColumn)) ?? mergedCell.col;
    const isPurged = _class_private_field_get(this, _purgedMerges).has(mergedCell);
    const topLeftRow = isPurged ? null : this.hot.toPhysicalRow(mergedCell.row);
    const physicalRows = new Set(anchor?.physicalRows);
    if (!isPurged) {
        _class_private_method_get(this, _getDrawnPhysicalRows, getDrawnPhysicalRows).call(this, mergedCell).forEach((physicalRow)=>physicalRows.add(physicalRow));
    }
    const columns = [];
    const columnCount = this.hot.countCols();
    rangeEach(leftColumn, leftColumn + mergedCell.colspan - 1, (visual)=>{
        // A shrinking `loadData`/`updateData` leaves the merge on columns the grid no longer has, and
        // `toPhysicalColumn()` answers `null` for them. Such an index is its own physical index - the
        // rule `Core#setCellMeta` writes by and `Core#removeCellMeta` reads by - so the meta the merge
        // left there (kept by `updateData`) is still cleared.
        const physical = visual < columnCount ? this.hot.toPhysicalColumn(visual) : visual;
        if (physical !== null) {
            columns.push({
                visual,
                physical
            });
        }
    });
    physicalRows.forEach((physicalRow)=>{
        const removeCellMeta = _class_private_method_get(this, _getCellMetaRemover, getCellMetaRemover).call(this, physicalRow);
        columns.forEach(({ visual, physical })=>{
            const keys = visual === leftColumn ? _class_private_method_get(this, _getLeftColumnKeys, getLeftColumnKeys).call(this, physicalRow, physical, physicalRow === topLeftRow) : COVERED_CELL_META_KEYS;
            keys.forEach((key)=>removeCellMeta(visual, physical, key));
        });
    });
}
function getLeftColumnKeys(physicalRow, physicalColumn, isTopLeft) {
    if (isTopLeft) {
        return MERGE_META_KEYS;
    }
    const storedMeta = this.hot._getMetaManager().getCellMetaIfExists(physicalRow, physicalColumn);
    if (!storedMeta) {
        return COVERED_CELL_META_KEYS;
    }
    return MERGE_META_KEYS.filter((key)=>COVERED_CELL_META_KEYS.includes(key) || hasOwnProperty(storedMeta, key));
}
function collectForeignDrawnRows() {
    const foreignRows = new Map();
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
        if (!anchor || _class_private_field_get(this, _purgedMerges).has(merge)) {
            return;
        }
        const ownRows = new Set(anchor.physicalRows);
        const rows = _class_private_method_get(this, _getDrawnPhysicalRows, getDrawnPhysicalRows).call(this, merge).filter((physicalRow)=>!ownRows.has(physicalRow));
        if (rows.length === 0) {
            return;
        }
        const columns = [];
        rangeEach(merge.col, merge.col + merge.colspan - 1, (visualColumn)=>{
            const physicalColumn = this.hot.toPhysicalColumn(visualColumn);
            if (physicalColumn !== null) {
                columns.push(physicalColumn);
            }
        });
        foreignRows.set(merge, {
            rows,
            columns
        });
    });
    return foreignRows;
}
function clearRowsLeftBehind(foreignRows) {
    const metaManager = this.hot._getMetaManager();
    foreignRows.forEach(({ rows, columns }, merge)=>{
        const drawnRows = new Set(_class_private_field_get(this, _purgedMerges).has(merge) ? [] : _class_private_method_get(this, _getDrawnPhysicalRows, getDrawnPhysicalRows).call(this, merge));
        rows.forEach((physicalRow)=>{
            if (drawnRows.has(physicalRow)) {
                return;
            }
            columns.forEach((physicalColumn)=>{
                COVERED_CELL_META_KEYS.forEach((key)=>metaManager.removeCellMeta(physicalRow, physicalColumn, key));
            });
        });
    });
}
function getDrawnPhysicalRows(mergedCell) {
    const physicalRows = [];
    rangeEach(mergedCell.row, mergedCell.row + mergedCell.rowspan - 1, (visualRow)=>{
        const physicalRow = this.hot.toPhysicalRow(visualRow);
        if (physicalRow !== null) {
            physicalRows.push(physicalRow);
        }
    });
    return physicalRows;
}
function getCellMetaRemover(physicalRow) {
    const visualRow = this.hot.toVisualRow(physicalRow);
    if (visualRow === null) {
        const metaManager = this.hot._getMetaManager();
        return (_visualColumn, physicalColumn, key)=>metaManager.removeCellMeta(physicalRow, physicalColumn, key);
    }
    return (visualColumn, _physicalColumn, key)=>this.hot.removeCellMeta(visualRow, visualColumn, key);
}
function matchesMerges(recorded, merges) {
    return recorded.length === merges.length && merges.every((merge, index)=>{
        const entry = recorded[index];
        return entry.row === merge.row && entry.col === merge.col && entry.rowspan === merge.rowspan && entry.colspan === merge.colspan && areAnchorsEqual(entry.anchor, _class_private_field_get(this, _mergeAnchors).get(merge));
    });
}
function collectRecordedCoveredCells(entries) {
    const cells = new Set();
    entries.forEach(({ anchor, physicalColumns })=>{
        if (anchor === null || physicalColumns === undefined) {
            return;
        }
        physicalColumns.forEach((physicalColumn)=>{
            if (physicalColumn !== null) {
                anchor.physicalRows.forEach((physicalRow)=>{
                    cells.add(physicalRow * DRAWN_CELL_COLUMN_STRIDE + physicalColumn);
                });
            }
        });
    });
    return cells;
}
function clearCoveredFlagsOfCellsReleasedByStep(state, other) {
    const left = other.filter((entry)=>!isMergeListed(state, entry));
    if (left.length === 0) {
        return;
    }
    const restored = state.filter((entry)=>!isMergeListed(other, entry));
    _class_private_method_get(this, _clearMergeKeysOfReleasedCells, clearMergeKeysOfReleasedCells).call(this, _class_private_method_get(this, _collectRecordedCoveredCells, collectRecordedCoveredCells).call(this, left), _class_private_method_get(this, _collectRecordedTopLeftCells, collectRecordedTopLeftCells).call(this, left), _class_private_method_get(this, _collectRecordedCoveredCells, collectRecordedCoveredCells).call(this, restored), _class_private_method_get(this, _collectRecordedTopLeftCells, collectRecordedTopLeftCells).call(this, restored));
}
function clearMergeKeysOfCellsReleasedByReplay(state, other, toRestoredIndex) {
    const mapped = other.map((entry)=>{
        const mappedEntry = mapRecordedMerge(entry, toRestoredIndex);
        // A merge that lost a row or a column to the mapping covered a cell the restored grid lacks, so it is
        // not the same merge as one of the restored side with the cells that are left.
        const isWhole = mappedEntry.anchor?.physicalRows.length === entry.anchor?.physicalRows.length && !mappedEntry.physicalColumns?.includes(null);
        return {
            entry: mappedEntry,
            key: isWhole ? getFootprintKey(mappedEntry) : null
        };
    });
    const restoredKeys = new Set(state.map(getFootprintKey));
    const left = mapped.filter(({ key })=>key === null || !restoredKeys.has(key)).map(({ entry })=>entry);
    if (left.length === 0) {
        return;
    }
    const mappedKeys = new Set(mapped.map(({ key })=>key));
    const restored = state.filter((entry)=>{
        const key = getFootprintKey(entry);
        return key === null || !mappedKeys.has(key);
    });
    _class_private_method_get(this, _clearMergeKeysOfReleasedCells, clearMergeKeysOfReleasedCells).call(this, _class_private_method_get(this, _collectRecordedCoveredCells, collectRecordedCoveredCells).call(this, left), _class_private_method_get(this, _collectRecordedTopLeftCells, collectRecordedTopLeftCells).call(this, left), _class_private_method_get(this, _collectRecordedCoveredCells, collectRecordedCoveredCells).call(this, restored), _class_private_method_get(this, _collectRecordedTopLeftCells, collectRecordedTopLeftCells).call(this, restored));
}
function clearMergeKeysOfReleasedCells(released, leftTopLefts, covered, restoredTopLefts) {
    released.forEach((key)=>{
        const isRestoredTopLeft = restoredTopLefts.has(key);
        const isCovered = covered.has(key);
        // A restored merge drawn from the cell keeps its span keys; one that covers it keeps its covered flags.
        const clearsCoveredFlags = !isCovered || isRestoredTopLeft;
        const clearsSpanKeys = !isRestoredTopLeft && (!isCovered || leftTopLefts.has(key));
        if (!clearsCoveredFlags && !clearsSpanKeys) {
            return;
        }
        const physicalRow = Math.trunc(key / DRAWN_CELL_COLUMN_STRIDE);
        const physicalColumn = key % DRAWN_CELL_COLUMN_STRIDE;
        if (clearsCoveredFlags) {
            _class_private_method_get(this, _clearCoveredFlagsOfTopLeftCell, clearCoveredFlagsOfTopLeftCell).call(this, physicalRow, physicalColumn, true);
        }
        if (clearsSpanKeys) {
            _class_private_method_get(this, _clearSpanKeysOfCell, clearSpanKeysOfCell).call(this, physicalRow, physicalColumn, true);
        }
    });
}
function collectRecordedTopLeftCells(entries) {
    const cells = new Set();
    entries.forEach(({ anchor })=>{
        const physicalRow = anchor === null ? null : _class_private_method_get(this, _getTopLeftPhysicalRow, getTopLeftPhysicalRow).call(this, anchor);
        if (anchor !== null && physicalRow !== null) {
            cells.add(physicalRow * DRAWN_CELL_COLUMN_STRIDE + anchor.physicalColumn);
        }
    });
    return cells;
}
function restoreChangedMerges(target, from) {
    const liveToRemove = from.filter((entry)=>!isMergeListed(target, entry)).map((entry)=>this.mergedCellsCollection.mergedCells.find((merge)=>merge.row === entry.row && merge.col === entry.col && merge.rowspan === entry.rowspan && merge.colspan === entry.colspan && areAnchorsEqual(entry.anchor, _class_private_field_get(this, _mergeAnchors).get(merge))));
    if (liveToRemove.some((merge)=>merge !== undefined && this.mergedCellsCollection.get(merge.row, merge.col) !== merge)) {
        return false;
    }
    // `add()` does not check a restored merge for overlap, so one made outside any step over the same
    // cells would stay under it.
    const toAdd = target.filter((entry)=>!isMergeListed(from, entry));
    const liveToKeep = this.mergedCellsCollection.mergedCells.filter((merge)=>!liveToRemove.includes(merge) && !_class_private_field_get(this, _purgedMerges).has(merge));
    if (toAdd.some((entry)=>(entry.anchor === null || _class_private_method_get(this, _hasVisibleTopLeft, hasVisibleTopLeft).call(this, entry.anchor)) && liveToKeep.some((merge)=>areMergesOverlapping(entry, merge)))) {
        return false;
    }
    liveToRemove.forEach((merge)=>{
        if (merge !== undefined) {
            this.mergedCellsCollection.remove(merge.row, merge.col);
        }
    });
    toAdd.forEach((entry)=>_class_private_method_get(this, _addRecordedMerge, addRecordedMerge).call(this, entry));
    // A put-back merge lands at the end. Keep the order the state lists, as a full rebuild would; a
    // merge made outside any step stays after them.
    const toKey = ({ row, col, rowspan, colspan })=>`${row},${col},${rowspan},${colspan}`;
    const positions = new Map();
    target.forEach((entry, position)=>positions.set(toKey(entry), position));
    this.mergedCellsCollection.mergedCells.sort((left, right)=>(positions.get(toKey(left)) ?? target.length) - (positions.get(toKey(right)) ?? target.length));
    return true;
}
function addRecordedMerge({ row, col, rowspan, colspan, anchor }) {
    // A merge whose rows are all trimmed keeps its stale coordinates, and another merge can be drawn
    // there now – placed in the lookup matrix first, it would turn that merge away. The re-anchor
    // leaves it out of the matrix anyway.
    const merge = anchor !== null && !_class_private_method_get(this, _hasVisibleTopLeft, hasVisibleTopLeft).call(this, anchor) ? this.mergedCellsCollection.addOutsideMatrix({
        row,
        col,
        rowspan,
        colspan
    }) : this.mergedCellsCollection.add({
        row,
        col,
        rowspan,
        colspan
    }, true);
    if (merge && anchor !== null) {
        _class_private_field_get(this, _mergeAnchors).set(merge, {
            physicalRows: anchor.physicalRows.slice(),
            physicalColumn: anchor.physicalColumn
        });
    }
}
function hasVisibleTopLeft(anchor) {
    return _class_private_method_get(this, _getTopLeftPhysicalRow, getTopLeftPhysicalRow).call(this, anchor) !== null;
}
function getTopLeftPhysicalRow(anchor) {
    if (this.hot.toVisualColumn(anchor.physicalColumn) === null) {
        return null;
    }
    return anchor.physicalRows.find((physicalRow)=>this.hot.toVisualRow(physicalRow) !== null) ?? null;
}
function unmergeRange(cellRange, auto) {
    const mergedCells = this.mergedCellsCollection.getWithinRange(cellRange);
    if (mergedCells.length === 0) {
        return;
    }
    this.hot.runHooks('beforeUnmergeCells', cellRange, auto);
    arrayEach(mergedCells, (currentCollection)=>{
        this.mergedCellsCollection.remove(currentCollection.row, currentCollection.col);
        _class_private_method_get(this, _resetMergedCellMeta, resetMergedCellMeta).call(this, currentCollection);
    });
    this.hot.runHooks('afterUnmergeCells', cellRange, auto);
    this.hot.render();
}
function captureAnchorOf(merge, trimmingActive = _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this), takeTrimmedGaps = false) {
    const physicalColumn = this.hot.toPhysicalColumn(merge.col);
    if (physicalColumn === null) {
        return;
    }
    const existing = _class_private_field_get(this, _mergeAnchors).get(merge);
    if (trimmingActive && existing) {
        _class_private_field_get(this, _mergeAnchors).set(merge, {
            physicalRows: existing.physicalRows,
            physicalColumn
        });
        return;
    }
    const drawnRows = _class_private_method_get(this, _getDrawnPhysicalRows, getDrawnPhysicalRows).call(this, merge);
    const physicalRows = trimmingActive && takeTrimmedGaps ? _class_private_method_get(this, _fillTrimmedGaps, fillTrimmedGaps).call(this, merge, drawnRows) : drawnRows;
    if (physicalRows.length > 0) {
        _class_private_field_get(this, _mergeAnchors).set(merge, {
            physicalRows,
            physicalColumn
        });
    }
}
function fillTrimmedGaps(merge, drawnRows) {
    if (drawnRows.length < 2) {
        return drawnRows;
    }
    const sequence = this.hot.rowIndexMapper.getIndexesSequence();
    const first = sequence.indexOf(drawnRows[0]);
    const last = sequence.indexOf(drawnRows[drawnRows.length - 1], first);
    // Nothing sits between the covered rows, or the sequence does not hold them (not expected).
    if (first === -1 || last <= first || last - first + 1 === drawnRows.length) {
        return drawnRows;
    }
    const stretch = sequence.slice(first, last + 1);
    const drawn = new Set(drawnRows);
    const owned = _class_private_method_get(this, _getRowsOwnedBesides, getRowsOwnedBesides).call(this, merge);
    // Take the stretch only when every row in it is covered or trimmed and none belongs to another
    // merge. A visible row that is not covered means the index cache and the sequence disagree (inside
    // a batch), and a row another merge owns would end up in two anchors.
    const isFillable = stretch.every((row)=>drawn.has(row) || this.hot.rowIndexMapper.isTrimmed(row) && !owned.has(row));
    return isFillable ? stretch : drawnRows;
}
function getRowsOwnedBesides(merge) {
    const rows = new Set();
    this.mergedCellsCollection.mergedCells.forEach((other)=>{
        const sharesColumns = other.col < merge.col + merge.colspan && merge.col < other.col + other.colspan;
        if (other !== merge && sharesColumns) {
            _class_private_field_get(this, _mergeAnchors).get(other)?.physicalRows.forEach((row)=>rows.add(row));
        }
    });
    return rows;
}
function captureMergeAnchors() {
    const trimmingActive = _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this);
    this.mergedCellsCollection.mergedCells.forEach((merge)=>_class_private_method_get(this, _captureAnchorOf, captureAnchorOf).call(this, merge, trimmingActive));
}
function captureMissingMergeAnchors() {
    const trimmingActive = _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this);
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        if (!_class_private_field_get(this, _mergeAnchors).has(merge)) {
            _class_private_method_get(this, _captureAnchorOf, captureAnchorOf).call(this, merge, trimmingActive);
        }
    });
}
function remapRowAnchorsAfterInsert(pivot, count, insertedRow) {
    const lastInsertedRow = insertedRow + count - 1;
    _class_private_method_get(this, _remapAnchors, remapAnchors).call(this, (physicalRows)=>{
        const remapped = physicalRows.map((physicalRow)=>physicalRow >= pivot ? physicalRow + count : physicalRow);
        let drawnTop = null;
        let drawnSpan = 0;
        remapped.forEach((physicalRow)=>{
            const visualRow = this.hot.toVisualRow(physicalRow);
            if (visualRow === null) {
                return;
            }
            if (drawnTop === null) {
                drawnTop = visualRow;
            }
            drawnSpan += 1;
        });
        // Whether the new rows landed inside the merge is decided by the block the merge *draws* —
        // derived here the same way {@link MergeCells#reanchorMergesToVisibleRows} derives it, rather
        // than read from `row`/`rowspan`, which are mid-edit: the index mapper has already re-anchored
        // against the new row count while the merges have not been shifted yet.
        //
        // The merge's own rows cannot answer it. A sort scatters them, and "one of them is above the
        // new rows and another is below" is then true for an insert that landed in a gap between two
        // of them, far outside the block the merge draws — which grew the merge over rows it does not
        // own and dragged its top-left up to them.
        if (drawnTop === null || insertedRow <= drawnTop || insertedRow > drawnTop + drawnSpan - 1) {
            return remapped;
        }
        const inserted = Array.from({
            length: count
        }, (_, offset)=>pivot + offset);
        // The new rows occupy one unbroken visual block, so they belong just before the first row the
        // merge already owned that sits below that block. Splicing there rather than appending is what
        // keeps the list in visual order, which is the order the top-left is read from. A trimmed row
        // has no visual index, so it cannot decide the splice point.
        let insertAt = remapped.length;
        remapped.some((physicalRow, index)=>{
            const visualRow = this.hot.toVisualRow(physicalRow);
            if (visualRow === null || visualRow <= lastInsertedRow) {
                return false;
            }
            insertAt = index;
            return true;
        });
        return remapped.slice(0, insertAt).concat(inserted, remapped.slice(insertAt));
    });
}
function remapRowAnchorsAfterRemove(physicalRows) {
    const removed = new Set(physicalRows);
    // The shift of a surviving row is how many removed rows sit above it, which a sorted copy answers
    // with a binary search rather than a full scan per row every merge owns. `afterRemoveRow` makes no
    // promise about the order it reports the removed rows in, hence the copy rather than the argument.
    const ascending = [
        ...physicalRows
    ].sort((rowA, rowB)=>rowA - rowB);
    _class_private_method_get(this, _remapAnchors, remapAnchors).call(this, (anchoredRows)=>anchoredRows.filter((physicalRow)=>!removed.has(physicalRow)).map((physicalRow)=>physicalRow - countBelow(ascending, physicalRow)));
}
function dropMergesWithoutRows() {
    const dropped = this.mergedCellsCollection.mergedCells.filter((merge)=>_class_private_field_get(this, _mergeAnchors).get(merge)?.physicalRows.length === 0);
    if (dropped.length === 0) {
        return;
    }
    dropped.forEach((merge)=>{
        _class_private_field_get(this, _mergeAnchors).delete(merge);
        _class_private_field_get(this, _purgedMerges).delete(merge);
    });
    this.mergedCellsCollection.dropMerges(dropped);
}
function remapAnchors(mapPhysicalRows) {
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
        if (!anchor) {
            return;
        }
        _class_private_field_get(this, _mergeAnchors).set(merge, {
            physicalRows: mapPhysicalRows(anchor.physicalRows, merge),
            physicalColumn: anchor.physicalColumn
        });
    });
}
function buildRowSequencePositions() {
    const positions = [];
    this.hot.rowIndexMapper.getIndexesSequence().forEach((physicalRow, position)=>{
        positions[physicalRow] = position;
    });
    return positions;
}
function groupRowsBySequenceRuns(physicalRows, rowSequencePositions) {
    const ordered = physicalRows.filter((physicalRow)=>rowSequencePositions[physicalRow] !== undefined).slice().sort((rowA, rowB)=>rowSequencePositions[rowA] - rowSequencePositions[rowB]);
    const runs = [];
    ordered.forEach((physicalRow, index)=>{
        const isAdjacent = index > 0 && rowSequencePositions[physicalRow] === rowSequencePositions[ordered[index - 1]] + 1;
        if (isAdjacent) {
            runs[runs.length - 1].push(physicalRow);
        } else {
            runs.push([
                physicalRow
            ]);
        }
    });
    return runs;
}
function attributeTrimmedRows(physicalRows, rowSequencePositions) {
    const trimmedRowsByCarrier = new Map();
    physicalRows.forEach((physicalRow)=>{
        if (this.hot.toVisualRow(physicalRow) !== null) {
            trimmedRowsByCarrier.set(physicalRow, []);
        }
    });
    _class_private_method_get(this, _groupRowsBySequenceRuns, groupRowsBySequenceRuns).call(this, physicalRows, rowSequencePositions).forEach((run)=>{
        const carrierRow = run.find((physicalRow)=>trimmedRowsByCarrier.has(physicalRow));
        if (carrierRow === undefined) {
            return;
        }
        const carriedRows = trimmedRowsByCarrier.get(carrierRow) ?? [];
        run.forEach((physicalRow)=>{
            if (!trimmedRowsByCarrier.has(physicalRow)) {
                carriedRows.push(physicalRow);
            }
        });
        trimmedRowsByCarrier.set(carrierRow, carriedRows);
    });
    return trimmedRowsByCarrier;
}
function describesOwnRows(drawnRows, trimmedRowsByCarrier) {
    const presentRows = drawnRows.filter((physicalRow)=>physicalRow !== null);
    return presentRows.length > 0 && presentRows.length === trimmedRowsByCarrier.size && presentRows.every((physicalRow)=>trimmedRowsByCarrier.has(physicalRow));
}
function countVisualRuns(physicalRows) {
    const visualRows = physicalRows.map((physicalRow)=>this.hot.toVisualRow(physicalRow)).filter((visualRow)=>visualRow !== null).sort((rowA, rowB)=>rowA - rowB);
    return MergedCellsCollection.detectContiguousRuns(visualRows).length;
}
function planRowMoveTranslation(snapshot, rowSequencePositions) {
    const plans = new Map();
    const carriers = new Map();
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
        const physicalRows = snapshot.get(merge);
        if (!anchor || !physicalRows) {
            return;
        }
        const trimmedRowsByCarrier = _class_private_method_get(this, _attributeTrimmedRows, attributeTrimmedRows).call(this, anchor.physicalRows, rowSequencePositions);
        // The snapshot is the merge's drawn block, which for a merge whose rows a sort scattered reaches
        // over rows it does not own. Its fragments would then be anchored onto those foreign rows, so
        // such a merge is reported as unsplit and left to the guarded single-fragment path, exactly as
        // it was before the split learned to distribute trimmed rows.
        const describesOwnRows1 = _class_private_method_get(this, _describesOwnRows, describesOwnRows).call(this, physicalRows, trimmedRowsByCarrier);
        const isSplit = describesOwnRows1 && _class_private_method_get(this, _countVisualRuns, countVisualRuns).call(this, physicalRows) > 1;
        plans.set(merge, {
            trimmedRowsByCarrier,
            isSplit
        });
        const carrierRows = _class_private_method_get(this, _carrierRowsOf, carrierRowsOf).call(this, trimmedRowsByCarrier);
        // Retention needs the same guard as the split, and for a sharper reason. It is deliberately not
        // gated on `isSplit` — a merge trimmed down to one visible cell draws a single cell without any
        // help from the move, and the collection would drop it as a singleton on a move that does not
        // even touch it. But retaining a *scattered* merge's single cell hands it to the unsplit path,
        // which copies the whole anchor onto it, and the merge then draws its full span from a cell that
        // is one of several its rows are spread across — over rows it does not own. Such a fragment is
        // left to be dropped, as it was before any of this.
        if (describesOwnRows1 && carrierRows.size > 0) {
            carriers.set(merge, carrierRows);
        }
    });
    return {
        context: {
            plans,
            positions: rowSequencePositions
        },
        carriers
    };
}
function planColumnMoveRetention(snapshot) {
    const retained = new Map();
    if (!_class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this)) {
        return retained;
    }
    snapshot.forEach((physicalColumns, merge)=>{
        const anchorRows = _class_private_field_get(this, _mergeAnchors).get(merge)?.physicalRows ?? [];
        // A merge that owns a single row has nothing to come back: its one-column fragment is a genuine
        // single cell, as it is on the row axis, where retention needs a visible row still carrying
        // trimmed ones.
        const ownsTrimmedRow = anchorRows.length > 1 && anchorRows.some((physicalRow)=>this.hot.toVisualRow(physicalRow) === null);
        if (ownsTrimmedRow) {
            retained.set(merge, new Set(physicalColumns));
        }
    });
    return retained;
}
function carrierRowsOf(trimmedRowsByCarrier) {
    const carrierRows = new Set();
    trimmedRowsByCarrier.forEach((trimmedRows, carrierRow)=>{
        if (trimmedRows.length > 0) {
            carrierRows.add(carrierRow);
        }
    });
    return carrierRows;
}
function reanchorFragmentsAfterSplit(fragments, anchor, plan, rowSequencePositions) {
    fragments.forEach((fragment)=>{
        const physicalRows = [];
        rangeEach(fragment.rowspan - 1, (offset)=>{
            const physicalRow = this.hot.toPhysicalRow(fragment.row + offset);
            // A fragment's own rows are in range by construction, but the mapper answers a row it cannot
            // resolve with `null`, and letting that through would put `NaN` in the comparator below and
            // leave the sort order to the engine — which the re-anchor then reads a top-left from.
            if (physicalRow === null) {
                return;
            }
            physicalRows.push(physicalRow);
            (plan.trimmedRowsByCarrier.get(physicalRow) ?? []).forEach((trimmedRow)=>physicalRows.push(trimmedRow));
        });
        physicalRows.sort((rowA, rowB)=>rowSequencePositions[rowA] - rowSequencePositions[rowB]);
        _class_private_field_get(this, _mergeAnchors).set(fragment, {
            physicalRows,
            physicalColumn: anchor.physicalColumn
        });
    });
}
function transferAnchorsAfterAxisMove(replacements, axis, rowMoveContext = null) {
    replacements.forEach((newMerges, source)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(source);
        if (!anchor) {
            return;
        }
        const plan = rowMoveContext?.plans.get(source);
        if (axis === 'row' && rowMoveContext && plan?.isSplit) {
            _class_private_method_get(this, _reanchorFragmentsAfterSplit, reanchorFragmentsAfterSplit).call(this, newMerges, anchor, plan, rowMoveContext.positions);
            return;
        }
        if (axis === 'row' && newMerges.length !== 1) {
            return;
        }
        const physicalRows = axis === 'row' ? _class_private_method_get(this, _sortVisibleRowsByVisualOrder, sortVisibleRowsByVisualOrder).call(this, anchor.physicalRows) : [
            ...anchor.physicalRows
        ];
        newMerges.forEach((merge)=>{
            _class_private_field_get(this, _mergeAnchors).set(merge, {
                physicalRows: [
                    ...physicalRows
                ],
                physicalColumn: anchor.physicalColumn
            });
        });
    });
}
function sortVisibleRowsByVisualOrder(physicalRows) {
    const visible = physicalRows.filter((physicalRow)=>this.hot.toVisualRow(physicalRow) !== null).sort((rowA, rowB)=>this.hot.toVisualRow(rowA) - this.hot.toVisualRow(rowB));
    // Only a merge whose visible rows sit in one unbroken run may be re-ordered. Such a merge draws
    // exactly the rows it owns, so putting its topmost first is simply the truth. A merge whose rows
    // a sort has scattered draws a block that reaches over rows it does not own, and moving its head
    // onto the topmost of them would drag that block up the grid — the derivation this plugin refuses
    // precisely because it lets two merges claim the same cells (see the re-anchor's own note).
    const isUnbrokenRun = visible.every((physicalRow, offset)=>offset === 0 || this.hot.toVisualRow(physicalRow) === this.hot.toVisualRow(visible[offset - 1]) + 1);
    if (!isUnbrokenRun) {
        return [
            ...physicalRows
        ];
    }
    let next = 0;
    return physicalRows.map((physicalRow)=>{
        if (this.hot.toVisualRow(physicalRow) === null) {
            return physicalRow;
        }
        const placed = visible[next];
        next += 1;
        return placed;
    });
}
function isRowTrimmingActive() {
    const { rowIndexMapper } = this.hot;
    return rowIndexMapper.getNotTrimmedIndexesLength() < rowIndexMapper.getNumberOfIndexes();
}
function reanchorMergesToVisibleRows() {
    const { mergedCells } = this.mergedCellsCollection;
    // `cacheUpdated` fires on every filter/trim toggle, so bail out cheaply when there is nothing to
    // re-anchor.
    if (mergedCells.length === 0) {
        return;
    }
    const relocations = [];
    const purges = [];
    mergedCells.forEach((merge)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
        if (!anchor) {
            return;
        }
        const visualColumn = this.hot.toVisualColumn(anchor.physicalColumn);
        const topLeftPhysicalRow = _class_private_method_get(this, _getTopLeftPhysicalRow, getTopLeftPhysicalRow).call(this, anchor);
        const visualRow = topLeftPhysicalRow === null ? null : this.hot.toVisualRow(topLeftPhysicalRow);
        let visualRowspan = 0;
        if (topLeftPhysicalRow !== null) {
            anchor.physicalRows.forEach((physicalRow)=>{
                if (this.hot.toVisualRow(physicalRow) !== null) {
                    visualRowspan += 1;
                }
            });
        }
        // No visible top-left (every row trimmed, or the anchor column is hidden): drop the stale matrix
        // entry so a later filter showing a different physical row at the same visual slot does not
        // resolve to this phantom merge. Always re-purge (removing an absent footprint is a cheap no-op)
        // so the entry stays gone even after `shiftCollections` rebuilds the matrix from every merge on a
        // structural edit.
        if (visualColumn === null || visualRow === null || topLeftPhysicalRow === null) {
            _class_private_field_get(this, _purgedMerges).add(merge);
            purges.push(merge);
            return;
        }
        // The cell the merge is drawn from now may be one it covered a moment ago, whether or not the
        // merge's geometry moved: a swap of the trimmed row keeps both the visual row and the span.
        _class_private_method_get(this, _clearCoveredFlagsOfTopLeftCell, clearCoveredFlagsOfTopLeftCell).call(this, topLeftPhysicalRow, anchor.physicalColumn);
        // Force a relocation for a merge that re-enters the viewport so it is re-added to the matrix even
        // when it lands on the same visual coordinates it had before being purged.
        const wasPurged = _class_private_field_get(this, _purgedMerges).delete(merge);
        if (wasPurged || merge.row !== visualRow || merge.col !== visualColumn || merge.rowspan !== visualRowspan) {
            relocations.push({
                mergedCell: merge,
                row: visualRow,
                col: visualColumn,
                rowspan: visualRowspan
            });
        }
    });
    if (purges.length > 0) {
        this.mergedCellsCollection.removeFromMatrix(purges);
    }
    if (relocations.length > 0) {
        this.mergedCellsCollection.relocateInMatrix(relocations);
    }
}
function settleMergesAfterAxisMove(replacements, snapshot, axis) {
    const drawnFromBeforeMove = _class_private_field_get(this, _drawnFromBeforeMove);
    const coveredBeforeMove = _class_private_field_get(this, _coveredBeforeMove);
    _class_private_field_set(this, _drawnFromBeforeMove, null);
    _class_private_field_set(this, _coveredBeforeMove, null);
    if (_class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this)) {
        _class_private_method_get(this, _reanchorMergesToVisibleRows, reanchorMergesToVisibleRows).call(this);
        if (drawnFromBeforeMove) {
            _class_private_method_get(this, _clearSpanKeysOfCellsNoLongerDrawnFrom, clearSpanKeysOfCellsNoLongerDrawnFrom).call(this, drawnFromBeforeMove);
        }
        if (coveredBeforeMove) {
            _class_private_method_get(this, _clearCoveredFlagsOfCellsNoLongerCovered, clearCoveredFlagsOfCellsNoLongerCovered).call(this, coveredBeforeMove);
        }
        return;
    }
    this.mergedCellsCollection.mergedCells.forEach(({ row, col })=>{
        const physicalRow = this.hot.toPhysicalRow(row);
        const physicalColumn = this.hot.toPhysicalColumn(col);
        if (physicalRow !== null && physicalColumn !== null) {
            _class_private_method_get(this, _clearCoveredFlagsOfTopLeftCell, clearCoveredFlagsOfTopLeftCell).call(this, physicalRow, physicalColumn);
        }
    });
    _class_private_method_get(this, _cleanReleasedCells, cleanReleasedCells).call(this, replacements, snapshot, axis);
}
function cleanReleasedCells(replacements, snapshot, axis) {
    const isColumn = axis === 'column';
    replacements.forEach((fragments, merge)=>{
        const movedPhysicals = snapshot.get(merge);
        if (!movedPhysicals || movedPhysicals.length === 0) {
            return;
        }
        const isKeptWhole = fragments.length === 1 && fragments[0].rowspan === merge.rowspan && fragments[0].colspan === merge.colspan;
        // The snapshot lists the moved axis in visual order, so its first entry is the cell a merge kept whole was
        // drawn from before the move, and that cell sits on the merge's first index of the other axis.
        const crossSpan = isColumn ? merge.rowspan : merge.colspan;
        const crossCount = isKeptWhole ? 1 : crossSpan;
        const movedCount = isKeptWhole ? 1 : movedPhysicals.length;
        for(let crossOffset = 0; crossOffset < crossCount; crossOffset++){
            // The other axis was not moved, so the merge's visual span on it still names the same physical indexes.
            const crossPhysical = isColumn ? this.hot.toPhysicalRow(merge.row + crossOffset) : this.hot.toPhysicalColumn(merge.col + crossOffset);
            for(let movedIndex = 0; movedIndex < movedCount; movedIndex++){
                const movedPhysical = movedPhysicals[movedIndex];
                if (isColumn) {
                    _class_private_method_get(this, _clearReleasedCell, clearReleasedCell).call(this, crossPhysical, movedPhysical);
                } else {
                    _class_private_method_get(this, _clearReleasedCell, clearReleasedCell).call(this, movedPhysical, crossPhysical);
                }
            }
        }
    });
}
function clearReleasedCell(physicalRow, physicalColumn) {
    if (physicalRow === null || physicalColumn === null) {
        return;
    }
    const visualRow = this.hot.toVisualRow(physicalRow);
    const visualColumn = this.hot.toVisualColumn(physicalColumn);
    if (visualRow === null || visualColumn === null) {
        return;
    }
    const merge = this.mergedCellsCollection.get(visualRow, visualColumn);
    if (merge === false) {
        _class_private_method_get(this, _clearCoveredFlagsOfTopLeftCell, clearCoveredFlagsOfTopLeftCell).call(this, physicalRow, physicalColumn);
    }
    if (merge === false || merge.row !== visualRow || merge.col !== visualColumn) {
        _class_private_method_get(this, _clearSpanKeysOfCell, clearSpanKeysOfCell).call(this, physicalRow, physicalColumn);
    }
}
function clearSpanKeysOfCell(physicalRow, physicalColumn, wasInMerge = false) {
    const metaManager = this.hot._getMetaManager();
    const storedMeta = metaManager.getCellMetaIfExists(physicalRow, physicalColumn);
    const hasMark = !!storedMeta && hasOwnProperty(storedMeta, 'spanned');
    if (!storedMeta || !wasInMerge && !hasMark) {
        return;
    }
    if (hasMark) {
        metaManager.removeCellMeta(physicalRow, physicalColumn, 'spanned');
    }
    [
        'rowspan',
        'colspan'
    ].forEach((key)=>{
        if (!metaManager.getCellMetaKeyState(physicalRow, physicalColumn, key).hadOwn) {
            metaManager.removeCellMeta(physicalRow, physicalColumn, key);
        }
    });
}
function getDrawnFromCellKey(merge) {
    if (_class_private_field_get(this, _purgedMerges).has(merge)) {
        return null;
    }
    const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
    let physicalRow;
    let physicalColumn;
    if (anchor) {
        physicalRow = _class_private_method_get(this, _getTopLeftPhysicalRow, getTopLeftPhysicalRow).call(this, anchor);
        physicalColumn = anchor.physicalColumn;
    } else {
        physicalRow = this.hot.toPhysicalRow(merge.row);
        physicalColumn = this.hot.toPhysicalColumn(merge.col);
    }
    if (physicalRow === null || physicalColumn === null) {
        return null;
    }
    return physicalRow * DRAWN_CELL_COLUMN_STRIDE + physicalColumn;
}
function snapshotDrawnFromCells() {
    const cells = new Set();
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const key = _class_private_method_get(this, _getDrawnFromCellKey, getDrawnFromCellKey).call(this, merge);
        if (key !== null) {
            cells.add(key);
        }
    });
    return cells;
}
function isOutsideMoveWindow(merge, window) {
    if (window === null) {
        return false;
    }
    if (window.axis === 'column') {
        return merge.col > window.to || merge.col + merge.colspan - 1 < window.from;
    }
    return _class_private_field_get(this, _purgedMerges).has(merge) || merge.row > window.to || merge.row + merge.rowspan - 1 < window.from;
}
function snapshotCoveredCells(window = null) {
    const cells = new Set();
    this.mergedCellsCollection.mergedCells.forEach((merge)=>{
        const anchor = _class_private_field_get(this, _mergeAnchors).get(merge);
        if (!anchor || _class_private_method_get(this, _isOutsideMoveWindow, isOutsideMoveWindow).call(this, merge, window)) {
            return;
        }
        rangeEach(merge.col, merge.col + merge.colspan - 1, (visualColumn)=>{
            const physicalColumn = this.hot.toPhysicalColumn(visualColumn);
            if (physicalColumn !== null) {
                anchor.physicalRows.forEach((physicalRow)=>{
                    cells.add(physicalRow * DRAWN_CELL_COLUMN_STRIDE + physicalColumn);
                });
            }
        });
    });
    return cells;
}
function clearCoveredFlagsOfCellsNoLongerCovered(before) {
    if (before.cells.size === 0) {
        return;
    }
    const after = _class_private_method_get(this, _snapshotCoveredCells, snapshotCoveredCells).call(this, before.window);
    before.cells.forEach((key)=>{
        if (!after.has(key)) {
            _class_private_method_get(this, _clearCoveredFlagsOfTopLeftCell, clearCoveredFlagsOfTopLeftCell).call(this, Math.trunc(key / DRAWN_CELL_COLUMN_STRIDE), key % DRAWN_CELL_COLUMN_STRIDE);
        }
    });
}
function clearSpanKeysOfCellsNoLongerDrawnFrom(before) {
    if (before.size === 0) {
        return;
    }
    const after = _class_private_method_get(this, _snapshotDrawnFromCells, snapshotDrawnFromCells).call(this);
    before.forEach((key)=>{
        if (!after.has(key)) {
            _class_private_method_get(this, _clearSpanKeysOfCell, clearSpanKeysOfCell).call(this, Math.trunc(key / DRAWN_CELL_COLUMN_STRIDE), key % DRAWN_CELL_COLUMN_STRIDE);
        }
    });
}
function clearCoveredFlagsOfTopLeftCell(physicalRow, physicalColumn, wasInMerge = false) {
    const metaManager = this.hot._getMetaManager();
    const storedMeta = metaManager.getCellMetaIfExists(physicalRow, physicalColumn);
    const hasMark = !!storedMeta && hasOwnProperty(storedMeta, 'hidden');
    if (!storedMeta || !wasInMerge && !hasMark) {
        return;
    }
    if (hasMark) {
        metaManager.removeCellMeta(physicalRow, physicalColumn, 'hidden');
    }
    // The merge stores `hidden` through `setCellMeta()`, but the hook writes `copyable` straight onto the stored
    // object and never records it. A recorded `copyable` is left alone (a recorded `true` was already overwritten by the hook).
    if (!metaManager.getCellMetaKeyState(physicalRow, physicalColumn, 'copyable').hadOwn) {
        metaManager.removeCellMeta(physicalRow, physicalColumn, 'copyable');
    }
}
function recommitSelectionHighlight() {
    if (!this.mergedCellsCollection.takeSelectionHighlightStale()) {
        return;
    }
    if (!this.hot.selection.isSelected()) {
        return;
    }
    this.hot.selection.commitHighlightsDirectly();
}
function captureDrawnFromBeforeMove(window = null) {
    const isTrimmed = _class_private_method_get(this, _isRowTrimmingActive, isRowTrimmingActive).call(this);
    _class_private_field_set(this, _drawnFromBeforeMove, isTrimmed ? _class_private_method_get(this, _snapshotDrawnFromCells, snapshotDrawnFromCells).call(this) : null);
    _class_private_field_set(this, _coveredBeforeMove, isTrimmed ? {
        cells: _class_private_method_get(this, _snapshotCoveredCells, snapshotCoveredCells).call(this, window),
        window
    } : null);
}
function getMoveWindow(axis, indexes, finalIndex) {
    if (indexes.length === 0) {
        return null;
    }
    // A loop, not `Math.min(...indexes)`: a move can carry every row of a large grid.
    let from = finalIndex;
    let to = finalIndex + indexes.length - 1;
    indexes.forEach((index)=>{
        from = Math.min(from, index);
        to = Math.max(to, index);
    });
    return {
        axis,
        from,
        to
    };
}
function resetPasteState() {
    _class_private_field_set(this, _isSingleCellPaste, false);
    _class_private_field_set(this, _pasteUnmergeSnapshot, []);
}
function mergeAtChange(change) {
    if (!Array.isArray(change)) {
        return false;
    }
    const [row, prop] = change;
    // A `columns[].data` accessor function reaches `prop` as the function itself, which
    // `propToCol` cannot resolve. Core normalizes the change tuple the same way at every read
    // site (`core.ts` `processChanges`, `applyChanges`).
    const column = this.hot.propToCol(prop);
    // A property that names no column cannot sit inside a merge area.
    if (column === null) {
        return false;
    }
    return this.mergedCellsCollection.get(row, column);
}
function collectMergesFromChanges(changes) {
    const found = new Map();
    changes.forEach((change)=>{
        const mergedCell = _class_private_method_get(this, _mergeAtChange, mergeAtChange).call(this, change);
        if (mergedCell !== false && !found.has(mergedCell)) {
            const { row, col, rowspan, colspan } = mergedCell;
            found.set(mergedCell, {
                row,
                col,
                rowspan,
                colspan
            });
        }
    });
    return [
        ...found.values()
    ];
}
function discardChangesOnCoveredCells(changes) {
    changes.forEach((change, index)=>{
        const mergedCell = _class_private_method_get(this, _mergeAtChange, mergeAtChange).call(this, change);
        if (mergedCell === false) {
            return;
        }
        const [row, prop] = change;
        if (mergedCell.row !== row || mergedCell.col !== this.hot.propToCol(prop)) {
            changes[index] = null;
        }
    });
}
function unmergeAfterPaste() {
    const snapshot = _class_private_field_get(this, _pasteUnmergeSnapshot);
    _class_private_field_set(this, _pasteUnmergeSnapshot, []);
    if (snapshot.length === 0) {
        return;
    }
    // `unmergeRange` renders on its own, so a multi-merge paste would otherwise redraw once per
    // merge. `batchRender` cannot be used: it has no `try`/`finally`, and `unmergeRange` runs the
    // `beforeUnmergeCells`/`afterUnmergeCells` hooks whether `auto` is set or not (`auto` is only
    // forwarded to them). `runHooks` does not catch, so one throwing listener would skip
    // `resumeRender()` and the grid would never draw again.
    this.hot.suspendRender();
    try {
        snapshot.forEach((mergeArea)=>{
            this.unmergeRange(toMergeAreaRange(this.hot, mergeArea), true);
        });
    } finally{
        this.hot.resumeRender();
    }
}
function markBlocksCrossingFrozenColumnsChanged() {
    const countCols = this.hot.countCols();
    // Both edges are visual column indexes, like the blocks' columns: the not-hidden count of the start band
    // would move the edge left of the freeze line for every hidden column in the band.
    const startEdge = Math.min(this.hot.view.countFixedColumnsStart(), countCols);
    const endEdge = countCols - this.hot.view.countFixedColumnsEnd();
    this.mergedCellsCollection.mergedCells.forEach(({ row, col, colspan })=>{
        const lastColumn = col + colspan - 1;
        if (col < startEdge && lastColumn >= startEdge || col < endEdge && lastColumn >= endEdge) {
            this.hot.markCellChanged(row, col);
        }
    });
}
function getFirstRenderedColumnOfTable(overlayType) {
    if (overlayType === 'master') {
        return this.hot.getFirstRenderedVisibleColumn();
    }
    const activeOverlay = this.hot.view.getOverlayByName(overlayType);
    const overlayWtTable = activeOverlay?.clone?.wtTable;
    if (!overlayWtTable) {
        return null;
    }
    return this.hot.columnIndexMapper.getVisualFromRenderableIndex(overlayWtTable.getFirstRenderedColumn());
}
function getSpanCarrierRow(blockRow, overlayType) {
    const carrierRow = this.hot.rowIndexMapper.getNearestNotHiddenIndex(blockRow, 1);
    if (carrierRow === null || !this.getSetting('virtualized')) {
        return carrierRow;
    }
    return Math.max(carrierRow, getFirstRenderedRowOfOverlay(this.hot, overlayType));
}
