import type { HotInstance } from '../../core/types';
import type { AutoScrollTarget, VisualHfIndexMapping } from './internalTypes';
import type { CellAddress, CellPick, CellPickListener, CellRange, GridDirection as Direction, GridSelection, GridSize, HeaderPick, HeaderPickListener, OutsideClickCommitMode, RangeHighlight, RangePick, RangePickListener, Unsubscribe } from './gridContract';
/**
 * Construction options for `HandsontableAdapter`.
 */
export interface HandsontableAdapterOptions {
    /**
     * The Handsontable instance the adapter drives.
     */
    hot: HotInstance;
    /**
     * The element highlight overlays are appended to (the Handsontable root element).
     */
    overlayHost: HTMLElement;
    /**
     * The engine sheet name used when building cell addresses.
     */
    sheetName?: string;
    /**
     * Visual/HyperFormula index translation built from the Formulas plugin axis syncers.
     */
    indexMapping: VisualHfIndexMapping;
    /**
     * The injected `hyperformula-ui` module namespace. Typed `unknown` so this declaration does not
     * name the package; the plugin validated it before building the adapter.
     */
    core: unknown;
    /**
     * Returns the engine sheet dimensions in HyperFormula space, or `null` when unknown.
     */
    getSheetDimensions?: () => {
        rows: number;
        cols: number;
    } | null;
    /**
     * Returns the raw cell text (formula source or stringified value) at HyperFormula coordinates.
     */
    readCellText: (hfRow: number, hfCol: number) => string;
}
/**
 * The surface of the FormulaBuilder plugin the adapter delegates to.
 */
export interface FormulaBuilderPluginLike {
    /**
     * Returns the currently selected (active) formula cell in visual coordinates, or `null`.
     *
     * @returns {{ row: number, col: number } | null}
     */
    getActiveFormulaCell(): {
        row: number;
        col: number;
    } | null;
    /**
     * Subscribes to grid selection changes reported in visual coordinates.
     *
     * @param {Function} callback Receives the selection or `null` on deselect.
     * @returns {Function} Unsubscribe function.
     */
    onFormulaCellSelection(callback: (selection: {
        active: {
            row: number;
            col: number;
        };
        range: {
            startRow: number;
            startCol: number;
            endRow: number;
            endCol: number;
        };
    } | null) => void): () => void;
    /**
     * Subscribes to inline edit session starts.
     *
     * @param {Function} callback Receives the editor mount element and the typed seed.
     * @returns {Function} Unsubscribe function.
     */
    onInlineEditStart(callback: (event: {
        mount: HTMLElement;
        seed: string;
    }) => void): () => void;
    /**
     * Subscribes to editor close events.
     *
     * @param {Function} callback Invoked when the inline editor closes.
     * @returns {Function} Unsubscribe function.
     */
    onEditorClose(callback: () => void): () => void;
    /**
     * Subscribes to bar-to-inline editing handoff requests.
     *
     * @param {Function} callback Invoked when editing should switch to the inline editor.
     * @returns {Function} Unsubscribe function.
     */
    onSwitchToInline(callback: () => void): () => void;
    /**
     * Commits the inline edit with the given value, optionally moving the selection.
     *
     * @param {string} value The value to save.
     * @param {string} [direction] Optional post-commit selection step direction.
     */
    commitInlineEdit(value: string, direction?: Direction): void;
    /**
     * Saves the value into every cell of the selected ranges, as Ctrl/Cmd+Enter does in the grid's
     * own editors.
     *
     * @param {string} value The value to save.
     */
    commitInlineEditToSelection(value: string): void;
    /**
     * Cancels the inline edit and restores grid focus.
     */
    cancelInlineEdit(): void;
    /**
     * Shows or hides the inline editor overlay.
     *
     * @param {boolean} visible Whether the editor should be visible.
     */
    setInlineEditorVisible(visible: boolean): void;
    /**
     * Selects the first formula cell of the grid (viewport first, then a capped full-grid scan).
     */
    selectFirstFormulaCell(): void;
    /**
     * Selects a single cell in visual coordinates.
     *
     * @param {number} row The visual row index.
     * @param {number} col The visual column index.
     * @returns {boolean} `false` when the grid did not select the cell.
     */
    selectFormulaCell(row: number, col: number): boolean;
    /**
     * Selects a cell range in visual coordinates.
     *
     * @param {number} startRow The visual start row index.
     * @param {number} startCol The visual start column index.
     * @param {number} endRow The visual end row index.
     * @param {number} endCol The visual end column index.
     * @returns {boolean} `false` when the grid did not select the range.
     */
    selectFormulaCells(startRow: number, startCol: number, endRow: number, endCol: number): boolean;
}
/**
 * Records (or clears, with `null`) the adapter of a plugin instance.
 *
 * @param {object} plugin The plugin instance.
 * @param {HandsontableAdapter | null} adapter The adapter, or `null` on teardown.
 */
export declare function setFormulaBuilderAdapter(plugin: object, adapter: HandsontableAdapter | null): void;
/**
 * Returns the adapter of an enabled plugin instance, or `null` while it is disabled.
 *
 * @param {object} plugin The plugin instance.
 * @returns {HandsontableAdapter | null}
 */
export declare function getFormulaBuilderAdapter(plugin: object): HandsontableAdapter | null;
/**
 * Implements the `hyperformula-ui` `IGridAdapter` contract against a live Handsontable
 * instance: geometry and highlight rendering, visual/HyperFormula index translation,
 * pick event brokering, and editor lifecycle delegation back to the plugin.
 */
export declare class HandsontableAdapter {
    #private;
    /**
     * Outside-click commits are handled natively by Handsontable's editor manager.
     */
    readonly outsideClickCommitMode: OutsideClickCommitMode;
    /**
     * @param {HandsontableAdapterOptions} options Construction options.
     * @param {FormulaBuilderPluginLike} plugin The owning plugin surface.
     */
    constructor(options: HandsontableAdapterOptions, plugin: FormulaBuilderPluginLike);
    /**
     * Returns the element that scrolls the grid: the master holder, or a scrolling ancestor of the
     * grid. The element that scrolls the rows wins; with the window scrolling the rows, the element
     * that scrolls the columns. Returns `null` when the window owns both axes, because a page scroll
     * needs no element to follow: the editor moves with the page. The reference drag scrolls the
     * page through `getAutoScrollTarget()`.
     *
     * @returns {HTMLElement | null}
     */
    getScrollHolder(): HTMLElement | null;
    /**
     * Returns what the reference drag's edge auto-scroller scrolls, per axis: the element that owns the
     * axis, or a stand-in for the window's viewport when the window owns it. With one owner for both
     * axes that owner is returned; with a pixel `width` and no `height` the window scrolls the rows and
     * the holder the columns, so the target takes its vertical members from the viewport and its
     * horizontal ones from the holder. The holder alone spans every row there, so a pointer below the
     * window still sat inside it and the page never scrolled.
     *
     * @returns {AutoScrollTarget | null}
     */
    getAutoScrollTarget(): AutoScrollTarget | null;
    /**
     * Resolves the cell address at the given viewport coordinates. The reference drag calls this
     * while it auto-scrolls, with the pointer held past the viewport edge, so the position is
     * resolved with `getCellCoordsFromMousePosition()`, which clamps to the nearest rendered cell -
     * `elementFromPoint()` finds the scrollbar or the page out there, and the range would stop
     * growing at the last rendered cell.
     *
     * @param {number} x The horizontal viewport coordinate.
     * @param {number} y The vertical viewport coordinate.
     * @returns {CellAddress | null}
     */
    getCellAddressAt(x: number, y: number): CellAddress | null;
    /**
     * Formats a cell address or range as an A1-style reference string.
     *
     * @param {CellAddress | CellRange} ref The reference to format.
     * @returns {string}
     */
    formatRef(ref: CellAddress | CellRange): string;
    /**
     * Replaces the persistent reference highlights, rendered as the grid's own custom
     * selections. This runs on every keystroke and caret move while editing, so an
     * unchanged highlight set is detected and skipped without touching the grid, and a
     * changed one triggers only a fast (reposition-only) view render.
     *
     * @param {RangeHighlight[]} items The highlights to render.
     */
    setHighlights(items: RangeHighlight[]): void;
    /**
     * Grows a picked range to cover every merged cell it touches, the way the grid's own selection
     * grows over a merge (MergeCells expands it in `beforeSelectionHighlightSet`). Without it a drag
     * from A3 onto a merged A1:B2 inserted `A1:A3`, a range that cuts the merge. The range is read in
     * HyperFormula space and returned in it; a corner that has no visual index leaves it as it is.
     *
     * @param {CellRange} range The picked range, in HyperFormula coordinates.
     * @returns {CellRange} The range covering every merge it touches.
     */
    expandRangeOverMerges(range: CellRange): CellRange;
    /**
     * Renders the ephemeral (drag preview) highlight.
     *
     * @param {CellRange} range The range to highlight.
     * @param {string} color The highlight color.
     */
    highlightRange(range: CellRange, color: string): void;
    /**
     * Clears the ephemeral (drag preview) highlight.
     */
    clearEphemeralHighlight(): void;
    /**
     * Clears every highlight.
     */
    clearHighlights(): void;
    /**
     * Applies the consumer's theming class to the overlay host (the grid's root wrapper) so CSS
     * variables scoped under it (e.g. reference palette overrides) cascade to the highlighted cells
     * and their selection borders. A class the host already carries is left alone, and only a class
     * the adapter added is removed: the plugin passes the grid theme class, which core owns on the
     * wrapper and swaps on a theme change.
     *
     * @param {string | null} className The class name, or `null` to remove it.
     */
    setOverlayClassName(className: string | null): void;
    /**
     * Subscribes to single-cell picks.
     *
     * @param {Function} callback The pick listener.
     * @returns {Function} Unsubscribe function.
     */
    onCellPick(callback: CellPickListener): Unsubscribe;
    /**
     * Subscribes to range picks.
     *
     * @param {Function} callback The pick listener.
     * @returns {Function} Unsubscribe function.
     */
    onRangePick(callback: RangePickListener): Unsubscribe;
    /**
     * Emits a single-cell pick (called by the plugin's pick controller).
     *
     * @param {CellPick} pick The pick payload.
     */
    emitCellPick(pick: CellPick): void;
    /**
     * Emits a range pick (called by the plugin's pick controller).
     *
     * @param {RangePick} pick The pick payload.
     */
    emitRangePick(pick: RangePick): void;
    /**
     * Subscribes to header picks.
     *
     * @param {Function} callback The pick listener.
     * @returns {Function} Unsubscribe function.
     */
    onHeaderPick(callback: HeaderPickListener): Unsubscribe;
    /**
     * Emits a header pick (called by the plugin's pick controller).
     *
     * @param {HeaderPick} pick The pick payload.
     */
    emitHeaderPick(pick: HeaderPick): void;
    /**
     * No-op: outside clicks commit natively (see `outsideClickCommitMode`).
     *
     * @returns {Function} Unsubscribe function.
     */
    onOutsideCellClick(): Unsubscribe;
    /**
     * No-op: reference selection needs no adapter-side arming.
     */
    enterRefSelectionMode(): void;
    /**
     * Clears the drag preview when reference selection mode ends.
     */
    exitRefSelectionMode(): void;
    /**
     * Returns the grid size in HyperFormula (sheet) space - the space of every address
     * the core consumes it against (`FormulaBar` navigation bounds, `expandHeaderSpan`
     * whole-axis refs). Falls back to the visual counts when the engine dimensions are
     * unavailable; with trimmed rows the two spaces differ.
     *
     * @returns {GridSize}
     */
    getGridSize(): GridSize;
    /**
     * Returns the address of the data edge from a start cell in a direction (Ctrl+Arrow semantics).
     *
     * @param {CellAddress} from The start address in HyperFormula coordinates.
     * @param {string} direction The step direction.
     * @returns {CellAddress}
     */
    getDataEdge(from: CellAddress, direction: Direction): CellAddress;
    /**
     * Returns the address one step away from a start cell in a direction, clamped to the grid.
     *
     * @param {CellAddress} from The start address in HyperFormula coordinates.
     * @param {string} direction The step direction.
     * @returns {CellAddress}
     */
    stepCell(from: CellAddress, direction: Direction): CellAddress;
    /**
     * Scrolls the viewport the minimal distance needed to reveal the given cell.
     *
     * @param {CellAddress} address The cell address in HyperFormula coordinates.
     */
    scrollCellIntoView(address: CellAddress): void;
    /**
     * Returns the active cell address, or `null` when nothing is selected.
     *
     * @returns {CellAddress | null}
     */
    getActiveCell(): CellAddress | null;
    /**
     * Subscribes to selection changes, reported in HyperFormula coordinates.
     *
     * @param {Function} callback Receives the normalized selection or `null`.
     * @returns {Function} Unsubscribe function.
     */
    onSelectionChange(callback: (selection: GridSelection | null) => void): Unsubscribe;
    /**
     * Returns the raw formula text of a cell.
     *
     * @param {CellAddress} address The cell address in HyperFormula coordinates.
     * @returns {string}
     */
    getCellFormula(address: CellAddress): string;
    /**
     * Opens the inline editor on the active cell, optionally seeding it, through Handsontable's editor
     * manager, the way a key or a double-click opens it: the `beforeBeginEditing` veto, the read-only,
     * header, and hidden-cell checks, and a fresh prepare after `loadData()`/`updateData()` all apply.
     * Returns whether an editor actually opened, so the formula bar never believes an edit session
     * started on a cell that cannot be edited.
     *
     * @param {CellAddress} _address Unused; Handsontable always edits the active cell.
     * @param {string} [seed] Initial editor content.
     * @returns {boolean} Whether the editor opened.
     */
    beginEdit(_address: CellAddress, seed?: string): boolean;
    /**
     * Selects the first formula cell of the grid (the `IGridAdapter` `selectFirstCell` contract).
     */
    selectFirstCell(): void;
    /**
     * Moves the grid selection to a single cell.
     *
     * @param {CellAddress} address The target address in HyperFormula coordinates.
     * @returns {boolean | void} `false` when the grid shows no row or column to move to, hides it
     * (HiddenRows, HiddenColumns, another Pagination page), caps it away (`maxRows`), or does not select
     * it, which the address box announces as unavailable.
     */
    setActiveCell(address: CellAddress): boolean | void;
    /**
     * Moves the grid selection to a range.
     *
     * @param {CellRange} range The target range in HyperFormula coordinates.
     * @returns {boolean | void} `false` when the range holds no index the grid shows, which the
     * address box announces as unavailable.
     */
    setSelection(range: CellRange): boolean | void;
    /**
     * Subscribes to inline edit session starts.
     *
     * @param {Function} callback Receives the editor mount element and the typed seed.
     * @returns {Function} Unsubscribe function.
     */
    onInlineEditStart(callback: (mount: HTMLElement, seed: string) => void): Unsubscribe;
    /**
     * Subscribes to inline editor close events.
     *
     * @param {Function} callback Invoked when the inline editor closes.
     * @returns {Function} Unsubscribe function.
     */
    onInlineEditClose(callback: () => void): Unsubscribe;
    /**
     * Subscribes to bar-to-inline handoff requests.
     *
     * @param {Function} callback Invoked when editing should switch to the inline editor.
     * @returns {Function} Unsubscribe function.
     */
    onSwitchToInline(callback: () => void): Unsubscribe;
    /**
     * Commits the current edit with the given value.
     *
     * @param {string} value The value to save.
     * @param {string} [direction] Optional post-commit selection step direction.
     */
    commit(value: string, direction?: Direction): void;
    /**
     * Commits the current edit into every selected cell (Ctrl/Cmd+Enter).
     *
     * @param {string} value The value to save.
     */
    commitFill(value: string): void;
    /**
     * Cancels the current edit.
     */
    cancel(): void;
    /**
     * Shows or hides the inline editor overlay.
     *
     * @param {boolean} visible Whether the editor should be visible.
     */
    setInlineEditorVisible(visible: boolean): void;
    /**
     * Releases hooks, owned custom selections, header tints, and generated styles.
     */
    destroy(): void;
    /**
     * Drops the cached reference-highlight border width, so the next highlight reads it from the
     * theme again. Called on a theme change, which keeps this adapter.
     */
    resetBorderWidth(): void;
}
