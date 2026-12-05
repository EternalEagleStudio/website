import type { HandsontableAdapter } from './handsontableAdapter';
import type { PickingEditor } from './gridContract';
/**
 * Row/column coordinates in visual space.
 */
interface GridCoords {
    row: number;
    col: number;
}
/**
 * Handsontable's `beforeOnCellMouseDown`/`beforeOnCellMouseOver` event controller.
 */
interface SelectionController {
    row: boolean;
    column: boolean;
    cell: boolean;
}
/**
 * Dependencies injected by the plugin into {@link CellPickController}.
 */
export interface CellPickControllerDeps {
    /**
     * The injected `hyperformula-ui` module namespace.
     */
    core: unknown;
    /**
     * Returns the live adapter, or `null` before enable/after destroy.
     *
     * @returns {HandsontableAdapter | null}
     */
    getAdapter(): HandsontableAdapter | null;
    /**
     * Returns the live core formula editor, or `null` when not editing.
     *
     * @returns {PickingEditor | null}
     */
    getActiveEditor(): PickingEditor | null;
    /**
     * Returns the visual coordinates of the cell the formula bar edits, or `null`.
     *
     * @returns {GridCoords | null}
     */
    getBarSelected(): GridCoords | null;
    /**
     * Maps visual coordinates to HyperFormula coordinates.
     *
     * @param {GridCoords} coords The visual coordinates.
     * @returns {GridCoords}
     */
    toHfCoords(coords: GridCoords): GridCoords;
    /**
     * Requests the bar-to-inline editing handoff.
     */
    emitSwitchToInline(): void;
    /**
     * Returns Handsontable's active editor instance.
     *
     * @returns {unknown}
     */
    getHostActiveEditor(): unknown;
    /**
     * Hands the keyboard back to the grid after a pick of an in-cell edit. A drag released outside the
     * grid leaves the grid unlistened (the `click` after the release unlistens it), so the implementation
     * must listen after that click. A pick of a bar-hosted edit does not call it, wherever it was
     * released: the focus stays in the bar, and a listening grid would run its shortcuts on the keys
     * typed there.
     */
    relisten(): void;
    /**
     * Takes the keyboard from the grid again after a pick of a bar-hosted edit. The grid's own cell
     * `mousedown` handler calls `listen()` before the pick claims the press, so without it the keys
     * typed in the bar would run the grid's shortcuts. The implementation must run
     * after the `click` that follows the release.
     */
    unlisten(): void;
    /**
     * Whether the open edit is hosted by the formula bar (the in-cell editor is hidden).
     *
     * @returns {boolean}
     */
    isBarHostedEdit(): boolean;
    /**
     * Returns the master overlay scroll holder, or `null`.
     *
     * @returns {HTMLElement | null}
     */
    getScrollHolder(): HTMLElement | null;
    /**
     * Returns the host document.
     *
     * @returns {Document}
     */
    getRootDocument(): Document;
    /**
     * Returns the visual columns a column header covers: one column, or a nested-header group's span.
     *
     * @param {GridCoords} coords The header coordinates (a negative row).
     * @returns {{ start: number, end: number }}
     */
    getColumnHeaderSpan(coords: GridCoords): {
        start: number;
        end: number;
    };
    /**
     * Returns the first visual row the viewport shows in full, which a drag held on a column header
     * clamps to. Frozen rows count as shown, so a grid with frozen rows reports its first row.
     *
     * @returns {number}
     */
    firstVisibleRow(): number;
    /**
     * Returns the first visual column the viewport shows in full, which a drag held on a row header
     * clamps to. Frozen columns count as shown, so a grid with frozen columns reports its first column.
     *
     * @returns {number}
     */
    firstVisibleCol(): number;
    /**
     * Runs the callback in a later task, after the event being dispatched now has reached every
     * listener.
     *
     * @param {Function} callback The callback.
     */
    deferTask(callback: () => void): void;
}
/**
 * Owns click/drag reference picking on the grid, cells and headers alike.
 *
 * A pick claims the whole mouse gesture: its listeners run first (order index `-1`, see the
 * plugin's `AGENTS.md`), set every flag of the selection controller, and stop the event's
 * immediate propagation. The core then skips its own selection handling and every
 * `afterOnCell*` listener - so NestedHeaders never selects a group span under a header pick -
 * and DragToScroll, which runs later in the same hook, sees the stopped event and stays out of
 * the drag that the pick's own edge auto-scroller drives.
 *
 * Handsontable reports header coordinates as negative (`{row: -1}` on a column
 * header, `{col: -1}` on a row header, both negative on the corner - bailed on),
 * so a negative-axis mousedown routes to the header tracker instead of the cell
 * tracker. An eligible header mousedown also arms a one-shot document-capture
 * click swallow - the DropdownMenu plugin opens its menu from a root-element
 * `click` on the header's button, which a suppressed mousedown alone does not stop.
 */
export declare class CellPickController {
    #private;
    /**
     * `beforeOnCellMouseDown` hook listener.
     *
     * @param {MouseEvent | undefined} event The mouse event.
     * @param {GridCoords} coords The visual cell coordinates.
     * @param {HTMLTableCellElement | undefined} cellEl The clicked cell element.
     * @param {SelectionController} eventController Handsontable's selection suppressor.
     */
    onBeforeMouseDown: (event: MouseEvent | undefined, coords: GridCoords, cellEl: HTMLTableCellElement | undefined, eventController: SelectionController) => void;
    /**
     * `beforeOnCellMouseOver` and `beforeOnCellMouseOverOutside` hook listener.
     *
     * @param {MouseEvent | undefined} event The mouse event.
     * @param {GridCoords} coords The visual cell coordinates.
     * @param {HTMLTableCellElement | undefined} cellEl The hovered cell element.
     * @param {SelectionController} eventController Handsontable's selection suppressor.
     */
    onBeforeMouseOver: (event: MouseEvent | undefined, coords: GridCoords, cellEl: HTMLTableCellElement | undefined, eventController: SelectionController) => void;
    /**
     * Document `mousemove` listener driving drag auto-scroll and stuck-drag recovery.
     *
     * @param {MouseEvent} event The mouse event.
     */
    onDocMouseMove: (event: MouseEvent) => void;
    /**
     * Document capture-phase `scroll` listener re-extending an active reference drag.
     */
    onDocScroll: () => void;
    /**
     * Window `blur` listener finishing a drag interrupted by focus loss.
     */
    onWindowBlur: () => void;
    /**
     * Document `mouseup` listener finishing the active drag.
     */
    onDocMouseUp: () => void;
    /**
     * Document `touchend`/`touchcancel` listener finishing a touch pick. On a touch device the press
     * reaches the grid from `touchend` (Walkontable defers it there), and Walkontable then cancels the
     * compatibility mouse events, so no `mouseup` ever finishes the pick.
     *
     * @param {TouchEvent} event The touch event.
     */
    onDocTouchEnd: (event: TouchEvent) => void;
    /**
     * @param {CellPickControllerDeps} deps Injected plugin dependencies.
     */
    constructor(deps: CellPickControllerDeps);
    /**
     * Whether a header pick drag is in progress (consulted by the `beforeColumnSort` guard).
     *
     * @returns {boolean}
     */
    isHeaderPickActive(): boolean;
    /**
     * Cancels any active drag and disarms the click swallow. A drag cancelled while the button is still
     * held (Escape closed the edit mid-drag) stays claimed until the button is released: the grid saw
     * the press as its own, so every later `mouseover` would extend a native range selection from the
     * edited cell.
     */
    reset(): void;
}
export {};
