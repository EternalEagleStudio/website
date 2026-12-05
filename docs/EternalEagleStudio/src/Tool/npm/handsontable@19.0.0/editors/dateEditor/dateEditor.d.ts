import type { CellProperties } from '../../settings';
import { TextEditor } from '../textEditor';
export declare const EDITOR_TYPE = "date";
/**
 * @private
 * @class DateEditor
 */
export declare class DateEditor extends TextEditor {
    #private;
    /**
     * Returns the unique editor type identifier for the date editor.
     */
    static get EDITOR_TYPE(): string;
    /**
     * Turns off the `maxLength` cap of the text editor. This editor has its own input rules.
     *
     * @returns {boolean}
     */
    protected get capsLength(): boolean;
    /**
     * Initializes the editor and registers an afterSetTheme hook to close on theme changes.
     */
    init(): void;
    /**
     * Prepares the editor, replacing the display value with the raw ISO source data for the native date input.
     */
    prepare(row: number, col: number, prop: string | number, td: HTMLTableCellElement, value: unknown, cellProperties: CellProperties): void;
    /**
     * Creates the editor's textarea element as a native date input.
     */
    createElements(type?: string): void;
    /**
     * Begins editing, forgetting what the previous editing session did to the input.
     *
     * The state is reset here, not in `prepare()`: Escape closes the editor without moving the selection, so
     * the next keystroke on the same cell opens a new session without preparing the editor again.
     *
     * @param {*} newInitialValue The initial editor value.
     * @param {Event} event The keyboard event object.
     */
    beginEditing(newInitialValue?: unknown, event?: Event): void;
    /**
     * Finishes editing, keeping the cell's date when the native input holds an incomplete date.
     *
     * A native date input reports an empty value for an incomplete date, the same as for a cleared one.
     * Committing that empty value would erase the cell, so an incomplete entry restores the cell's date.
     * Every way out of the editor takes this path, so leaving it by a click, Tab, or Ctrl+Enter restores the
     * date too, and a Ctrl+Enter fill then writes nothing.
     *
     * @param {boolean} restoreOriginalValue If true, then closes editor without saving value from the editor into a cell.
     * @param {boolean} ctrlDown If true, then saveValue will save editor's value to each cell in every selected range.
     * @param {Function} callback The callback function, fired after editor closing.
     */
    finishEditing(restoreOriginalValue?: boolean, ctrlDown?: boolean, callback?: Function): void;
    /**
     * Sets the editor value, falling back to `defaultDate` when the value is empty, and warns if the value is not a valid ISO date string.
     */
    setValue(value?: unknown): void;
    /**
     * Focuses the date input element when the editor opens.
     *
     * Firefox does not move the focus on `select()` for a date input, so the focus is set explicitly.
     * `preventScroll` keeps the page from jumping to the input.
     */
    focus(): void;
    /**
     * Closes the editor and the native date picker it opened.
     *
     * There is no API to hide the picker, and Firefox keeps it open after the editor closes. Blurring the
     * input dismisses it. The blur comes after the base `close()`, which hands the keyboard back to the grid
     * while the input still has the focus. A blur leaves the focus on the page body, so the focus goes back
     * to the highlighted cell.
     */
    close(): void;
    /**
     * Opens the editor and shows the native picker, unless a key opened the editor.
     * A keyboard open leaves the picker closed so Tab and Escape keep reaching the grid.
     *
     * @param {Event} [event] The event that opened the editor.
     */
    open(event?: Event): void;
}
