import type { default as CellCoords } from '../3rdparty/walkontable/src/cell/coords';
import type { default as CellRange } from '../3rdparty/walkontable/src/cell/range';
import type { ImportedSelectionState, SelectionFocusPosition, SelectionSettings, SelectionState, SelectionTableProps } from './types';
import Highlight from './highlight/highlight';
import SelectionRange from './range';
import { type CellBlockProvider } from './cellBlocks';
/**
 * @typedef {object} SelectionState
 * @property {CellRange[]} ranges The array of all ranges.
 * @property {CellRange} activeRange The active range.
 * @property {number} activeSelectionLayer The active selection layer.
 * @property {number[]} selectedByRowHeader The state of the selected row headers.
 * @property {number[]} selectedByColumnHeader The state of the selected column headers.
 * @property {boolean} disableHeadersHighlight The state of the disable headers highlight.
 * @property {number[]} rowExtentSpansGrid The layers whose row extent spans the whole grid.
 * @property {number[]} columnExtentSpansGrid The layers whose column extent spans the whole grid.
 */
type IndexAxis = 'row' | 'column';
/**
 * @class Selection
 * @util
 */
declare class Selection {
    #private;
    /**
     * Triggers registered local hook callbacks for the given hook name, passing any additional arguments.
     */
    runLocalHooks: (...args: unknown[]) => void;
    /**
     * Registers a local hook callback for the given hook name on this instance.
     */
    addLocalHook: (...args: unknown[]) => this;
    /**
     * Handsontable settings instance.
     *
     * @type {GridSettings}
     */
    settings: SelectionSettings;
    /**
     * An additional object with dynamically defined properties which describes table state.
     *
     * @type {object}
     */
    tableProps: SelectionTableProps;
    /**
     * The flag which determines if the selection is in progress.
     *
     * @type {boolean}
     */
    inProgress: boolean;
    /**
     * Selection data layer (handle visual coordinates).
     *
     * @type {SelectionRange}
     */
    selectedRange: SelectionRange;
    /**
     * Visualization layer.
     *
     * @type {Highlight}
     */
    highlight: Highlight;
    /**
     * The collection of the selection layer levels where the whole row was selected using the row header or
     * the corner header.
     *
     * @type {Set<number>}
     */
    selectedByRowHeader: Set<number>;
    /**
     * The collection of the selection layer levels where the whole column was selected using the column header or
     * the corner header.
     *
     * @type {Set<number>}
     */
    selectedByColumnHeader: Set<number>;
    /**
     * Initializes the Selection manager with grid settings and table API references, and sets up transformation modules and highlight layers.
     */
    constructor(settings: SelectionSettings, tableProps: SelectionTableProps);
    /**
     * Updates the CSS class names used for row, column, header, and active header highlights based on
     * the current settings. Call this after settings change via `updateSettings()`.
     */
    updateHighlightClassNames(): void;
    /**
     * Gets all selection range layers of the selection.
     *
     * @returns {SelectionRange}
     */
    getSelectedRange(): SelectionRange;
    /**
     * Gets the active selection range layer.
     *
     * @returns {CellRange}
     */
    getActiveSelectedRange(): CellRange | undefined;
    /**
     * Gets the index of the active selection range layer.
     *
     * @returns {number}
     */
    getActiveSelectionLayerIndex(): number;
    /**
     * Sets the index of the active selection range layer.
     *
     * @param {number} layerIndex The index of the active selection range layer.
     */
    setActiveSelectionLayerIndex(layerIndex: number): void;
    /**
     * Marks the source of the selection. It can be one of the following values: `mouse`, or any other string.
     * Also clears the Tab-navigation flag, so a later command cannot inherit a stale Tab classification
     * if the previous transform threw before `markEndSource()`. Call `markTabNavigation()` after this
     * when the command itself is Tab / Shift+Tab.
     *
     * @param {'mouse' | 'unknown' | string} sourceName The source name.
     */
    markSource(sourceName: string): void;
    /**
     * Marks that the current selection transformation is driven by Tab / Shift+Tab navigation.
     */
    markTabNavigation(): void;
    /**
     * Returns whether the current selection transformation is driven by Tab / Shift+Tab navigation.
     *
     * @returns {boolean}
     */
    isDuringTabNavigation(): boolean;
    /**
     * Marks end of the selection source. It restores the selection source to default value which is 'unknown'.
     */
    markEndSource(): void;
    /**
     * Returns the source of the selection.
     *
     * @returns {'mouse' | 'unknown' | string}
     */
    getSelectionSource(): string;
    /**
     * Set the number of expected layers. The method is not obligatory to call. It is used mostly internally
     * to determine when the last selection layer of non-contiguous is applied, thus the viewport scroll is triggered.
     *
     * @param {number} layersCount The number of expected layers.
     */
    setExpectedLayers(layersCount: number): void;
    /**
     * Indicate that selection process began. It sets internally `.inProgress` property to `true`.
     */
    begin(): void;
    /**
     * Marks the selection as belonging to a destroyed grid, so a method that is still running when the
     * grid is destroyed stops at its next range instead of reading the destroyed grid.
     */
    destroy(): void;
    /**
     * Indicate that selection process finished. It sets internally `.inProgress` property to `false`.
     */
    finish(): void;
    /**
     * Check if the process of selecting the cell/cells is in progress.
     *
     * @returns {boolean}
     */
    isInProgress(): boolean;
    /**
     * Starts selection range on given coordinate object.
     *
     * @param {CellCoords} coords Visual coords.
     * @param {boolean} [multipleSelection] If `true`, selection will be worked in 'multiple' mode. This option works
     *                                      only when 'selectionMode' is set as 'multiple'. If the argument is not defined
     *                                      the default trigger will be used.
     * @param {boolean} [fragment=false] If `true`, the selection will be treated as a partial selection where the
     *                                   `setRangeEnd` method won't be called on every `setRangeStart` call.
     * @param {CellCoords} [highlightCoords] If set, allows changing the coordinates of the highlight/focus cell.
     */
    setRangeStart(coords: CellCoords, multipleSelection?: boolean, fragment?: boolean, highlightCoords?: CellCoords): void;
    /**
     * Starts selection range on given coordinate object.
     *
     * @param {CellCoords} coords Visual coords.
     * @param {boolean} [multipleSelection] If `true`, selection will be worked in 'multiple' mode. This option works
     *                                      only when 'selectionMode' is set as 'multiple'. If the argument is not defined
     *                                      the default trigger will be used.
     * @param {CellCoords} [highlightCoords] If set, allows changing the coordinates of the highlight/focus cell.
     */
    setRangeStartOnly(coords: CellCoords, multipleSelection?: boolean, highlightCoords?: CellCoords): void;
    /**
     * Ends selection range on given coordinate object.
     *
     * @param {CellCoords} coords Visual coords.
     * @param {number} [layerIndex] The layer index to set the end on. If not provided, the current layer level is used.
     */
    setRangeEnd(coords: CellCoords, layerIndex?: number): void;
    /**
     * Applies and commits the selection to all layers (using the Walkontable Selection API) based on the selection (CellRanges)
     * collected in the `selectedRange` module.
     *
     * @param {CellRange} [cellRange] The cell range to apply. If not provided, the current selection is used.
     * @param {number} [layerLevel] The layer level to apply. If not provided, the current layer level is used.
     */
    applyAndCommit(cellRange?: CellRange | undefined, layerLevel?: number): void;
    /**
     * Sets the selection focus position at the specified coordinates.
     *
     * @param {CellCoords} coords The CellCoords instance with defined visual coordinates.
     * @param {number} [layerIndex] The layer index to set the focus on.
     */
    setRangeFocus(coords: CellCoords, layerIndex?: number): void;
    /**
     * Selects cell relative to the current cell (if possible).
     *
     * @param {number} rowDelta Rows number to move, value can be passed as negative number.
     * @param {number} colDelta Columns number to move, value can be passed as negative number.
     * @param {boolean} [createMissingRecords=false] If `true` the new rows/columns will be created if necessary.
     * Otherwise, row/column will be created according to `minSpareRows/minSpareCols` settings of Handsontable.
     */
    transformStart(rowDelta: number, colDelta: number, createMissingRecords?: boolean): void;
    /**
     * Sets selection end cell relative to the current selection end cell (if possible).
     *
     * @param {number} rowDelta Rows number to move, value can be passed as negative number.
     * @param {number} colDelta Columns number to move, value can be passed as negative number.
     */
    transformEnd(rowDelta: number, colDelta: number): void;
    /**
     * Transforms the focus cell selection relative to the current focus position.
     *
     * @param {number} rowDelta Rows number to move, value can be passed as negative number.
     * @param {number} colDelta Columns number to move, value can be passed as negative number.
     */
    transformFocus(rowDelta: number, colDelta: number): void;
    /**
     * Opens a structural-change scope. Until the matching `resumeShifts()`, a shift asked for by a
     * scope opened INSIDE this one is held back and composed with this one's own shift - but only
     * once this one's data change has actually landed.
     *
     * `alter()` renumbers the index space before it repairs the selection, so an `alter()` fired from
     * a hook in between works on a selection that is stale for the enclosing call too. Its own repair
     * then clamps the out-of-range range back into the grid - doing the enclosing call's job - and the
     * enclosing shift lands one row further than the records actually moved (DEV-2755).
     *
     * Before that data change there is nothing owed and nothing to compose, so a nested call there
     * repairs the selection immediately, exactly as it did before this scope existed. That is the
     * ordinary shape of an `alter()` fired from `beforeAlter` or `beforeRemoveRow`.
     *
     * @param {boolean} [ownsIndexChange=true] `false` opens a scope whose count changes are not its
     * own - the rows and columns `Core` appends to keep `minSpareRows` and the like. Such a scope is
     * never stamped and never holds anything back; an `alter()` fired inside it opens its own scope.
     */
    suspendShifts(ownsIndexChange?: boolean): void;
    /**
     * Closes the innermost structural-change scope. Closing the OUTERMOST one empties the held shifts,
     * so a change that never reached a shift of its own - a removal that emptied the grid, a cancelled
     * action, a throwing hook - cannot leave an inner scope's repair for the next one to apply against
     * a different grid.
     *
     * @param {boolean} [applyHeld=true] `false` drops the held shifts instead of writing them. `alter()`
     * passes it when its action threw: writing them runs the selection hooks, and one that throws
     * there would replace the error already on its way out.
     */
    resumeShifts(applyHeld?: boolean): void;
    /**
     * Writes the shifts held back for scopes nested inside the innermost one, for a scope that repairs
     * the selection by `refresh()` rather than by a shift of its own (`ContextMenu.removeRow` and
     * `ContextMenu.removeColumn`). `refresh()` clamps against the grid as it is AFTER every nested
     * change, so a held shift written after it moves the selection one record too far.
     *
     * Holds off on the same rule as `shiftRows()`: while an enclosing scope still owes a repair.
     */
    flushHeldShifts(): void;
    /**
     * Records that the open scope's data change has landed, which is what orders it against the other
     * scopes and what arms the hold for anything nested inside it from here on.
     *
     * Called from the index mapper's `cacheUpdated` handler in `core.ts`, which runs after the
     * renumbering and BEFORE the public cache-update hook - so an `alter()` a consumer of that hook
     * fires already sees this scope as owing a repair, while one fired from a `before*` hook does not.
     *
     * A multi-group `alter()` lands several changes and re-stamps on each, so a shift asked for after
     * a group sorts behind anything nested before it.
     *
     * Only a change the scope OWNS stamps it. The handler also fires for count changes no `alter()`
     * makes - a spare row `setDataAtCell()` appends - and when it lands decides nothing: a `before*`
     * hook runs inside the same data call as the enclosing change, so such an append can land on
     * either side of it. `Core` runs those appends in a scope that does not own them.
     */
    markStructuralIndexChange(): void;
    /**
     * Transforms the last selection layer down or up by the index count.
     *
     * The write is DEFERRED while an enclosing structural-change scope still owes the selection a
     * repair - see `suspendShifts()`. The caller cannot read the shifted selection back on that path;
     * it is settled by the time the enclosing `alter()` returns.
     *
     * @param {number} visualRowIndex Visual row index from which the selection will be shifted.
     * @param {number} amount The number of rows to shift the selection.
     */
    shiftRows(visualRowIndex: number, amount: number): void;
    /**
     * Transforms the last selection layer left or right by the index count. Deferred under an
     * enclosing scope on the same rule as `shiftRows()`.
     *
     * @param {number} visualColumnIndex Visual column index from which the selection will be shifted.
     * @param {number} amount The number of columns to shift the selection.
     */
    shiftColumns(visualColumnIndex: number, amount: number): void;
    /**
     * Returns currently used layer level.
     *
     * @returns {number} Returns layer level starting from 0. If no selection was added to the table -1 is returned.
     */
    getLayerLevel(): number;
    /**
     * Returns `true` if currently there is a selection on the screen, `false` otherwise.
     *
     * @returns {boolean}
     */
    isSelected(): boolean;
    /**
     * Returns information if we have a multi-selection. This method check multi-selection only on the latest layer of
     * the selection.
     *
     * @param {CellRange} [cellRange] The cell range to check. If not provided, the latest selection layer is used.
     * @returns {boolean}
     */
    isMultiple(cellRange?: CellRange | undefined): unknown;
    /**
     * Registers the source of the blocks (merged cells) a cell range must cover whole. Pass `null` to
     * stop growing ranges. There is one slot, and MergeCells overwrites it whenever it is enabled.
     *
     * @private
     * @param {CellBlockProvider|null} provider The block source.
     */
    setCellBlockProvider(provider: CellBlockProvider | null): void;
    /**
     * Tells whether the `moveCells` move zone should show on the area (multi-cell) selection border:
     * the selection is movable (see {@link Selection##isSelectionMovable}) and spans more than one cell.
     *
     * @private
     * @returns {boolean}
     */
    isRangeMovable(): boolean;
    /**
     * Tells whether the `moveCells` move zone should show on the focus (single-cell) selection border:
     * the selection is movable (see {@link Selection##isSelectionMovable}) and there is exactly one
     * selected cell.
     *
     * @private
     * @returns {boolean}
     */
    isSingleCellMovable(): boolean;
    /**
     * Checks if the last selection involves changing the focus cell position only.
     *
     * @returns {boolean}
     */
    isFocusSelectionChanged(): boolean;
    /**
     * Returns `true` if the selection was applied by clicking to the row header. If the `layerLevel`
     * argument is passed then only that layer will be checked. Otherwise, it checks if any row header
     * was clicked on any selection layer level.
     *
     * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
     * @returns {boolean}
     */
    isSelectedByRowHeader(layerLevel?: number): boolean;
    /**
     * Returns `true` if the selection consists of entire rows (including their headers). If the `layerLevel`
     * argument is passed then only that layer will be checked. Otherwise, it checks the selection for all layers.
     *
     * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
     * @returns {boolean}
     */
    isEntireRowSelected(layerLevel?: number): boolean;
    /**
     * Returns `true` if the selection was applied by clicking to the column header. If the `layerLevel`
     * argument is passed then only that layer will be checked. Otherwise, it checks if any column header
     * was clicked on any selection layer level.
     *
     * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
     * @returns {boolean}
     */
    isSelectedByColumnHeader(layerLevel?: number): boolean;
    /**
     * Returns `true` if the selection consists of entire columns (including their headers). If the `layerLevel`
     * argument is passed then only that layer will be checked. Otherwise, it checks the selection for all layers.
     *
     * @param {number} [layerLevel=this.getLayerLevel()] Selection layer level to check.
     * @returns {boolean}
     */
    isEntireColumnSelected(layerLevel?: number): boolean;
    /**
     * Returns `true` if the selection was applied by clicking on the row or column header on any layer level.
     *
     * @returns {boolean}
     */
    isSelectedByAnyHeader(): boolean;
    /**
     * Returns `true` if the selection was applied by clicking on the left-top corner overlay.
     *
     * @returns {boolean}
     */
    isSelectedByCorner(): boolean;
    /**
     * Returns `true` if coords is within selection coords. This method iterates through all selection layers to check if
     * the coords object is within selection range.
     *
     * @param {CellCoords} coords The CellCoords instance with defined visual coordinates.
     * @returns {boolean}
     */
    inInSelection(coords: CellCoords): boolean;
    /**
     * Returns the visual layer index of the selected range containing the given coords, or `null`.
     * When multiple ranges overlap the coord, the topmost layer (highest index) wins.
     *
     * @param {CellCoords} coords The visual cell coordinates to test.
     * @returns {number | null} The highest-index (topmost) layer that contains `coords`, or `null` if none do.
     */
    getLayerContaining(coords: CellCoords): number | null;
    /**
     * Returns `true` if the cell corner should be visible.
     *
     * @private
     * @returns {boolean} `true` if the corner element has to be visible, `false` otherwise.
     */
    isCellCornerVisible(): boolean;
    /**
     * Returns `true` if the cell coordinates are visible (renderable).
     *
     * @private
     * @param {CellCoords} coords The cell coordinates to check.
     * @returns {boolean}
     */
    isCellVisible(coords: CellCoords): boolean;
    /**
     * Returns `true` if the area corner should be visible.
     *
     * @param {number} layerLevel The layer level.
     * @returns {boolean} `true` if the corner element has to be visible, `false` otherwise.
     */
    isAreaCornerVisible(layerLevel: number): unknown;
    /**
     * Tells whether the adjustment handles should render for the given highlight layer.
     *
     * @private
     * @param {number} layerLevel The area highlight layer level.
     * @returns {boolean}
     */
    isAdjustHandlesVisibleFor(layerLevel: number): boolean;
    /**
     * Returns the selection layer currently showing adjustment handles, or `null`.
     * This is an internal method used by the SelectionHandles plugin's hover and drag wiring, and is
     * not part of the public API.
     *
     * @private
     * @returns {number | null}
     */
    getHandlesHoveredLayer(): number | null;
    /**
     * Sets which selection layer currently shows adjustment handles and asks for a redraw of the
     * borders. This is an internal method called by the SelectionHandles plugin's hover wiring, and is
     * not part of the public API.
     *
     * The hovered layer is read only when the borders are drawn (`isAdjustHandlesVisibleFor`), so a
     * redraw is all it needs. It must not replay the selection through `refresh()`: a replay fires the
     * public selection hooks on every hover, and the Core scrolls the replayed range back into view,
     * which stalled and snapped back a wheel scroll made with the pointer over a selection.
     *
     * @private
     * @param {number | null} layer The hovered layer level, or `null` to hide all handles.
     */
    setHandlesHoveredLayer(layer: number | null): void;
    /**
     * Clear the selection by resetting the collected ranges and highlights.
     */
    clear(): void;
    /**
     * Re-reads the record the active highlight points at from its VISUAL coordinate.
     *
     * Called when a structural change (a row or column insert or remove) has renumbered the physical
     * space: the captured physical index then addresses a different record, while the visual
     * coordinate came through intact because the index mapper moved the visual space with it. So the
     * visual side is the trustworthy one here, and the record is read back from it - the same repair
     * `EditorManager#recaptureEditedRecord()` applies to the edited cell.
     *
     * Called for the same reason after a PERMUTATION (a sort, a row move), which rewrites the
     * visual-to-physical mapping while trimming nothing.
     *
     * This method is not part of the public API and should not be called by a consumer.
     *
     * @private
     */
    recaptureHighlightRecord(): void;
    /**
     * Deselects when a trimming index map has left the active highlight pointing at something other
     * than the record it was put on. Returns whether the selection was dropped.
     *
     * A trimmed row leaves the visual space entirely, unlike a hidden one, so the highlight's visual
     * coordinate can outlive the record it addressed. Writing through such a coordinate is what makes
     * `applyChanges()` APPEND records to the data set - a paste, a Ctrl+Enter commit or an autofill
     * all read the selection corners directly - so the selection is dropped rather than moved.
     *
     * Three shapes reach that corruption and all are checked here:
     *   - the record is gone, and the coordinate now addresses a different one that took its place;
     *   - the record survives further up, and the coordinate is left past the last row;
     *   - the highlight is fine but a CORNER of the range is left past the last row, which a paste
     *     still writes down to.
     *
     * ONE shape is deliberately not covered: a trim above the highlight that leaves the coordinate in
     * range while shifting the record out from under it (trimming row 0 with row 3 highlighted moves
     * that record to visual 2, and visual 3 now holds its neighbor). Closing it means deselecting on
     * every trim above the selection, which is a wider behavior change than this repair takes on.
     *
     * The rule reads the ACTIVE layer's highlight only. When it fires the whole selection goes, so a
     * stranded coordinate in a non-active layer of a multi-layer selection is not tracked.
     *
     * This method is not part of the public API and should not be called by a consumer.
     *
     * @private
     * @param {object} [options] Options.
     * @param {boolean} [options.unresolvableOnly=false] Drop only a coordinate that addresses nothing
     *                                                   at all, leaving one whose record merely
     *                                                   changed. Set while an editor is open, where
     *                                                   `EditorManager` keeps the selection on purpose
     *                                                   so the user can carry on typing into the cell
     *                                                   now under the cursor - a write there lands on
     *                                                   a real record, while an unresolvable
     *                                                   coordinate would append new ones.
     * @returns {boolean}
     */
    deselectIfHighlightStranded({ unresolvableOnly }?: {
        unresolvableOnly?: boolean;
    }): boolean;
    /**
     * Deselects all selected cells.
     */
    deselect(): void;
    /**
     * Selects all cells and headers.
     *
     * @param {boolean} [includeRowHeaders=false] `true` If the selection should include the row headers,
     * `false` otherwise.
     * @param {boolean} [includeColumnHeaders=false] `true` If the selection should include the column
     * headers, `false` otherwise.
     * @param {object} [options] Additional object with options.
     * @param {{row: number, col: number} | CellCoords | boolean} [options.focusPosition] The argument allows changing the cell/header
     * focus position. The value takes an object with a `row` and `col` properties from -N to N, where
     * negative values point to the headers and positive values point to the cell range. If `false`, the focus
     * position won't be changed. When the {@link Options#navigableHeaders} option is disabled (the default), a
     * `focusPosition` that points to a header is relocated to the nearest cell in the data set.
     * @param {boolean} [options.disableHeadersHighlight] If `true`, disables highlighting the headers even when
     * the logical coordinates points on them. This only suppresses the highlight shown on headers of a fully-selected
     * row or column. It doesn't affect the focus indicator on the individual cell or header that holds the focus,
     * which stays visible even when {@link Options#navigableHeaders} moves the focus onto a header.
     */
    selectAll(includeRowHeaders?: boolean, includeColumnHeaders?: boolean, options?: {
        focusPosition?: SelectionFocusPosition | CellCoords | boolean;
        disableHeadersHighlight?: boolean;
    }): void;
    /**
     * Make multiple, non-contiguous selection specified by `row` and `column` values or a range of cells
     * finishing at `endRow`, `endColumn`. The method supports two input formats, first as an array of arrays such
     * as `[[rowStart, columnStart, rowEnd, columnEnd]]` and second format as an array of CellRange objects.
     * If the passed ranges have another format the exception will be thrown.
     *
     * @param {Array[]|CellRange[]} selectionRanges The coordinates which define what the cells should be selected.
     * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
     */
    selectCells(selectionRanges: unknown[]): boolean;
    /**
     * Select column specified by `startColumn` visual index or column property or a range of columns finishing at
     * `endColumn`.
     *
     * @param {number|string} startColumn Visual column index or column property from which the selection starts.
     * @param {number|string} [endColumn] Visual column index or column property from to the selection finishes.
     * @param {number | { row: number, col: number }} [focusPosition=0] The argument allows changing the cell/header focus
     * position. The value can take visual row index from -N to N, where negative values point to the headers and positive
     * values point to the cell range. An object with `row` and `col` properties also can be passed to change the focus
     * position horizontally.
     * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
     */
    selectColumns(startColumn: number | string, endColumn?: number | string, focusPosition?: number | {
        row?: number;
        col?: number;
    }): boolean;
    /**
     * Select row specified by `startRow` visual index or a range of rows finishing at `endRow`.
     *
     * @param {number} startRow Visual row index from which the selection starts.
     * @param {number} [endRow] Visual row index from to the selection finishes.
     * @param {number | { row: number, col: number }} [focusPosition=0] The argument allows changing the cell/header focus
     * position. The value can take visual row index from -N to N, where negative values point to the headers and positive
     * values point to the cell range. An object with `row` and `col` properties also can be passed to change the focus
     * position horizontally.
     * @returns {boolean} Returns `true` if selection was successful, `false` otherwise.
     */
    selectRows(startRow: number, endRow?: number, focusPosition?: number | {
        row?: number;
        col?: number;
    }): boolean;
    /**
     * Allows importing the selection for all layers from the provided array of CellRange objects.
     * The method clears the current selection and sets the new one without triggering any
     * selection related hooks.
     *
     * @param {SelectionState} selectionState The selection state to import.
     */
    importSelection({ ranges, activeRange, activeSelectionLayer, selectedByRowHeader, selectedByColumnHeader, disableHeadersHighlight, rowExtentSpansGrid, columnExtentSpansGrid, }: ImportedSelectionState): void;
    /**
     * Exports all selection layers with other properties related to the selection state.
     *
     * @returns {SelectionState}
     */
    exportSelection(): SelectionState;
    /**
     * Captures every resolvable selection layer along one axis before a trimming mapper replaces its
     * visual-to-physical cache. Header coordinates remain untouched because they are sentinels.
     *
     * @private
     * @param {'row'|'column'} axis The mapper axis being updated.
     * @param {boolean} canRestore Whether this update's shape allows a restore at all. A `false` pushes
     *                             an empty entry, which keeps the push/pop pairing with
     *                             `discardPhysicalSelectionSnapshot()` intact for nested updates.
     * @param {boolean} [changesTrimming=true] Whether this update changes the trimmed indexes. Only such
     *                                         an update can grow a grid-tracking layer, so any other one
     *                                         pushes a shared empty entry instead of measuring every layer.
     */
    capturePhysicalSelection(axis: IndexAxis, canRestore?: boolean, changesTrimming?: boolean): void;
    /**
     * Rebuilds the selection from one axis's physical snapshot after a pure trimming update. This
     * directly commits highlights so selection hooks cannot prepare an editor while caches unwind.
     *
     * The snapshot is CONSUMED rather than popped: `discardPhysicalSelectionSnapshot()` owns the pop,
     * so a nested update's entry cannot be taken for this one's.
     *
     * @private
     * @param {'row'|'column'} axis The mapper axis that was updated.
     */
    restorePhysicalSelection(axis: IndexAxis): void;
    /**
     * Re-commits every layer's highlight from the current ranges without the selection-change hooks.
     *
     * The index-mapper callers run where those hooks are unsafe: `afterSelection` makes `EditorManager`
     * prepare an editor, which reads the source data through a `DataMap` that a data load may have torn
     * down, and the scroll answer would jump the viewport. MergeCells calls it from the next view render
     * after the merged cells change, because the area fill was committed while the range was still
     * several cells. `isMultiple()` still asks `afterIsMultipleSelection`. That hook is not a
     * selection-change hook.
     *
     * @private
     */
    commitHighlightsDirectly(): void;
    /**
     * Runs an `afterDeselect` that a restore owes, once the public cache-update hooks of the SAME axis
     * have run. Stays silent when anything re-selected in the meantime - a `Filters#filter()`
     * re-selecting the highlighted column is the case - because the selection the notification would
     * describe is back.
     *
     * @private
     * @param {'row'|'column'} axis The axis whose public cache-update hook has just run.
     */
    notifyDeferredDeselect(axis: IndexAxis): void;
    /**
     * Pops one axis's snapshot when its mapper update finishes, restored or not. Paired with the push
     * in `capturePhysicalSelection()` by `IndexMapper`'s `try/finally`, so a nested update cannot
     * discard the entry the outer update is still going to read.
     *
     * @private
     * @param {'row'|'column'} axis The mapper axis whose snapshot should be dropped.
     */
    discardPhysicalSelectionSnapshot(axis: IndexAxis): void;
    /**
     * Re-pins every layer whose extent covered the whole axis when the current index-mapper update
     * started to the axis as it is now. A full-column selection or a select-all therefore GROWS when
     * an untrim (a NestedRows expand, `untrimRows()`, `untrimAll()`) brings rows back (DEV-152), and it
     * is clamped onto the shorter axis when a trim takes rows away. For a non-active layer this is the
     * only repair that clamps it, because `deselectIfHighlightStranded()` reads the active layer only.
     *
     * Nothing else reads the far corner when the axis GROWS: it is still in range, so the selection
     * kept its old height and silently stopped being a whole column, and the next paste or fill skipped
     * the rows that came back.
     *
     * Only the layers `#spansWholeAxis()` accepted before the update are touched, so a full-column
     * selection the user shrank with `Shift+Up`, and a cell range that merely reached the last row,
     * keep naming the records they named. The highlight is left where it is.
     *
     * The grow is POSTPONED in two windows, and applied when the last of them closes:
     *
     *   - an `alter()` scope (`suspendShifts()`): NestedRows expands every parent for the length of an
     *     insert or remove (`collapsedRowsStash`), which arrives here as an ordinary untrim. Growing
     *     onto that transient height left highlights past the rows the removal then took away, and the
     *     next draw threw `TR was expected to be rendered but is not`. A consumer that untrims from an
     *     `afterRemoveRow` hook lands here too, and `alter()` only SHIFTS the selection afterwards, so
     *     the grow is applied by `resumeShifts()` once the shifts are written.
     *   - a data replacement (`suspendGridTrackingFits()`): `replaceData()` destroys the `DataMap`
     *     before `beforeUpdateData`, and a NestedRows parent collapsed there is untrimmed from that
     *     hook, so committing the highlights read cells through the destroyed `DataMap` and threw
     *     `Cannot read properties of null (reading 'rowIndexMapper')`.
     *
     * This method is not part of the public API and should not be called by a consumer.
     *
     * @private
     * @param {'row'|'column'} axis The mapper axis that was updated.
     */
    fitGridTrackingExtents(axis: IndexAxis): void;
    /**
     * Opens a data-replacement scope. Until the matching `resumeGridTrackingFits()`, a grid-tracking
     * grow is recorded instead of applied, because `Core` has torn the `DataMap` down and the highlight
     * commit reads cells through it.
     *
     * This method is not part of the public API and should not be called by a consumer.
     *
     * @private
     */
    suspendGridTrackingFits(): void;
    /**
     * Closes a data-replacement scope. Closing the last one applies the grows recorded meanwhile, unless
     * an `alter()` scope is still open, which applies them itself when it closes.
     *
     * This method is not part of the public API and should not be called by a consumer.
     *
     * @private
     * @param {boolean} [applyPending=true] `false` drops the recorded grows instead of applying them.
     * `Core` passes it when the data replacement threw.
     */
    resumeGridTrackingFits(applyPending?: boolean): void;
    /**
     * Refreshes the whole selection by clearing, reapplying and committing (calculating visual to renderable indexes)
     * the selection by using already added visual ranges. The method can be useful when underneath some indexes
     * was hidden/showed or dataset size was changed or the range of the cell ranges was modified. Then, to see the
     * changes in the selection the method may be needed to be called. The method modifies the visual ranges if needed.
     */
    refresh(): void;
    /**
     * Refreshes the whole selection by only recommitting values. In terms of the selection the committing
     * values means that the cell ranges are again recalculated to the renderable indexes - the visual
     * indexes are not touched. The method can be useful when underneath some indexes was hidden/showed
     * which affects the selection. In that cases the method may be needed to be called.
     */
    commit(): void;
}
export default Selection;
