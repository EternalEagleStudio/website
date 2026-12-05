import type { HotInstance } from './core/types';
import type { GridSettings } from './core/settings';
import type { CellProperties } from './settings';
import type { default as SelectionManager } from './selection/selection';
import type { BaseEditor } from './editors/baseEditor';
import EventManager from './eventManager';
/**
 * Manages the lifecycle of cell editors — opening, closing, and delegating keyboard events to
 * the active editor during user interaction with the grid.
 */
declare class EditorManager {
    #private;
    /**
     * Instance of {@link Handsontable}.
     *
     * @private
     * @type {Handsontable}
     */
    hot: HotInstance;
    /**
     * Reference to an instance's private GridSettings object.
     *
     * @private
     * @type {GridSettings}
     */
    tableMeta: GridSettings;
    /**
     * Instance of {@link Selection}.
     *
     * @private
     * @type {Selection}
     */
    selection: SelectionManager;
    /**
     * Instance of {@link EventManager}.
     *
     * @private
     * @type {EventManager}
     */
    eventManager: EventManager;
    /**
     * Determines if EditorManager is destroyed.
     *
     * @private
     * @type {boolean}
     */
    destroyed: boolean;
    /**
     * A reference to an instance of the activeEditor.
     *
     * @private
     * @type {BaseEditor}
     */
    activeEditor: BaseEditor | undefined;
    /**
     * Cell meta for the current edit cycle. Undefined until the first `prepareEditor()`,
     * and may be stale afterwards.
     *
     * @private
     * @type {CellProperties | undefined}
     */
    cellProperties: CellProperties | undefined;
    /**
     * @param {Core} hotInstance The Handsontable instance.
     * @param {TableMeta} tableMeta The table meta instance.
     * @param {Selection} selection The selection instance.
     */
    constructor(hotInstance: HotInstance, tableMeta: GridSettings, selection: SelectionManager);
    /**
     * Get active editor.
     *
     * @returns {BaseEditor}
     */
    getActiveEditor(): BaseEditor | undefined;
    /**
     * Opens a structural-change scope: until the matching `resumeStrandDiscards()`, a reconcile that
     * finds the editor stranded on an unresolvable coordinate tolerates it instead of discarding,
     * because the operation's own selection repair – `shiftRows()`/`shiftColumns()` for `alter()`,
     * `selection.refresh()` for `updateData()` – is still coming and may re-derive the editor's
     * coordinates.
     *
     * The scopes are depth-counted, so an `alter()` fired from a hook inside another `alter()`
     * cannot lift the outer call's protection when its own scope ends.
     *
     * **Every caller must pair this with `resumeStrandDiscards()` in a `finally`.** A scope left
     * open covers the rest of the task, and a trimming change that follows in it skips the discard
     * and appends records – so the pairing has to survive every exit, not just the ordinary one.
     * `alter()` alone has four: a `beforeAlter` veto, the `maxRows` guard, the switch's default
     * `throwWithCause()` and its own tail (DEV-2831).
     *
     * There is deliberately NO self-healing timer behind that contract. A zero-delay timeout was
     * tried and does not work: it runs in the NEXT task, while the `Filters#filter()` that reads
     * the scope and appends runs in THIS one, so it healed nothing that mattered while scheduling a
     * timeout per call.
     */
    suspendStrandDiscards(): void;
    /**
     * Closes one structural-change scope opened by `suspendStrandDiscards()`. When the outermost
     * scope closes, a trimming change that finds the editor unresolvable discards the pending edit
     * instead of tolerating it – which is what keeps a `Filters#filter()` following the operation
     * in the SAME task from committing through the stranded coordinates and appending records
     * (DEV-2739).
     */
    resumeStrandDiscards(): void;
    /**
     * Prepare text input to be displayed at given grid cell.
     */
    prepareEditor(): void;
    /**
     * Check is editor is opened/showed.
     *
     * @returns {boolean}
     */
    isEditorOpened(): boolean | undefined;
    /**
     * Open editor with initial value.
     *
     * @param {null|string} newInitialValue New value from which editor will start if handled property it's not the `null`.
     * @param {Event} event The event object.
     * @param {boolean} [enableFullEditMode=false] When true, an editor works in full editing mode. Mode disallows closing an editor
     *                                             when arrow keys are pressed.
     */
    openEditor(newInitialValue: string | null, event?: Event, enableFullEditMode?: boolean): void;
    /**
     * Close editor, finish editing cell.
     *
     * @param {boolean} restoreOriginalValue If `true`, then closes editor without saving value from the editor into a cell.
     * @param {boolean} isCtrlPressed If `true`, then editor will save value to each cell in every selected range.
     * @param {Function} callback The callback function, fired after editor closing.
     */
    closeEditor(restoreOriginalValue?: boolean, isCtrlPressed?: boolean, callback?: Function): void;
    /**
     * Close editor and save changes.
     *
     * @param {boolean} isCtrlPressed If `true`, then editor will save value to each cell in every selected range.
     */
    closeEditorAndSaveChanges(isCtrlPressed?: boolean): void;
    /**
     * Close editor and restore original value.
     *
     * @param {boolean} isCtrlPressed Indication of whether the CTRL button is pressed.
     */
    closeEditorAndRestoreOriginalValue(isCtrlPressed: boolean): void;
    /**
     * Clears reference to an instance of the active editor.
     *
     * @private
     */
    clearActiveEditor(): void;
    /**
     * Checks if the currently selected cell (pointed by selection highlight coords) is editable.
     * Editable cell is when:
     *   - the highlight is a cell, not a header;
     *   - the cell has defined an editor type;
     *   - the cell is not marked as read-only;
     *   - the cell is not hidden.
     *
     * @private
     * @returns {boolean}
     */
    isCellEditable(): boolean;
    /**
     * Controls selection's behavior after clicking `Enter`.
     *
     * @private
     * @param {KeyboardEvent} event The keyboard event object.
     */
    moveSelectionAfterEnter(event: KeyboardEvent): void;
    /**
     * Destroy the instance.
     */
    destroy(): void;
}
export default EditorManager;
