import { TextEditor } from '../textEditor';
export declare const EDITOR_TYPE = "time";
/**
 * @private
 * @class TimeEditor
 */
export declare class TimeEditor extends TextEditor {
    /**
     * Returns the unique editor type identifier for the time editor.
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
     * Creates the editor's textarea element as a native time input.
     */
    createElements(type?: string): void;
    /**
     * Sets the editor value and warns if the value does not match the 24-hour time format required by the native time input.
     */
    setValue(value?: unknown): void;
    /**
     * Focuses the native input and selects its text. Firefox does not move the focus on `select()`
     * for this input type.
     */
    focus(): void;
    /**
     * Closes the editor and the native picker it showed.
     *
     * The blur comes after the base `close()`, which hands the keyboard back to the grid while the input
     * still has the focus.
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
