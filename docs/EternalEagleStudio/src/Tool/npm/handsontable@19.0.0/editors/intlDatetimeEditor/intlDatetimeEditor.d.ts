import type { CellProperties } from '../../settings';
import { TextEditor } from '../textEditor';
export declare const EDITOR_TYPE = "intl-datetime";
/**
 * @private
 * @class IntlDatetimeEditor
 */
export declare class IntlDatetimeEditor extends TextEditor {
    /**
     * Returns the unique editor type identifier for the intl-datetime editor.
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
     * Prepares the editor, replacing the display value with the raw ISO source data for the native input.
     */
    prepare(row: number, col: number, prop: string | number, td: HTMLTableCellElement, value: unknown, cellProperties: CellProperties): void;
    /**
     * Creates the editor's element as a native datetime-local input that shows seconds.
     */
    createElements(type?: string): void;
    /**
     * Sets the editor value, normalizing to the `YYYY-MM-DDTHH:mm:ss` form the native input expects,
     * and warns if the value is not a valid ISO date-time string.
     */
    setValue(value?: unknown): void;
    /**
     * Returns the editor value, canonicalizing to `YYYY-MM-DDTHH:mm:ss` (native input may omit seconds).
     */
    getValue(): string;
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
