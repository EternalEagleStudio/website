import type { HotInstance } from '../../core/types';
import type { CellProperties } from '../../settings';
export declare const EDITOR_TYPE = "base";
export declare const EDITOR_STATE: Readonly<{
    VIRGIN: "STATE_VIRGIN";
    EDITING: "STATE_EDITING";
    WAITING: "STATE_WAITING";
    FINISHED: "STATE_FINISHED";
}>;
/**
 * The abstract base class for Handsontable DataGrid cell editors.
 *
 * Extend it to create an editor that controls how a cell enters edit mode, reads and writes values,
 * and returns focus to the grid. Concrete editors implement `init()`, `getValue()`, `setValue()`,
 * `open()`, `close()`, and `focus()`. `beginEditing()` passes the cell value to `setValue()`. An
 * editor that needs a string stringifies that value itself.
 *
 * @class BaseEditor
 * @see https://handsontable.com/docs/javascript-data-grid/cell-editor/
 * @see https://handsontable.com/docs/javascript-data-grid/cell-function/
 * @see https://handsontable.com/docs/javascript-data-grid/api/options/#editor
 * @see https://handsontable.com/docs/react-data-grid/api/hooks/#afterbeginediting
 */
export declare class BaseEditor {
    #private;
    /**
     * Returns the unique editor type identifier for the base editor.
     */
    static get EDITOR_TYPE(): string;
    /**
     * A reference to the source instance of the Handsontable.
     *
     * @type {Handsontable}
     */
    hot: HotInstance;
    /**
     * Editor's state.
     *
     * @type {string}
     */
    state: string;
    /**
     * Flag to store information about editor's opening status.
     *
     * @private
     *
     * @type {boolean}
     */
    _opened: boolean;
    /**
     * Defines the editor's editing mode. When false, then an editor works in fast editing mode.
     *
     * @private
     *
     * @type {boolean}
     */
    _fullEditMode: boolean;
    /**
     * Callback to call after closing editor.
     *
     * @private
     *
     * @type {Function}
     */
    _closeCallback: ((result: boolean) => void) | null;
    /**
     * Flag to specify if the editor should be closed after data change.
     *
     * @type {boolean}
     */
    _closeAfterDataChange: boolean;
    /**
     * Currently rendered cell's `TD` element.
     *
     * @type {HTMLTableCellElement}
     */
    TD: HTMLTableCellElement | null;
    /**
     * An element the editor renders OUTSIDE its own container – a dropdown, popover or third-party
     * picker appended to the document body. The grid treats this element and its whole subtree as a
     * part of the editor, so neither a click landing in it nor the browser focus moving into it
     * counts as a click or a focus loss outside the grid.
     *
     * @type {HTMLElement|null}
     */
    preventCloseElement?: HTMLElement | null;
    /**
     * Visual row index.
     *
     * @type {number}
     */
    row: number | null;
    /**
     * Visual column index.
     *
     * @type {number}
     */
    col: number | null;
    /**
     * Column property name or a column index, if datasource is an array of arrays.
     *
     * @type {number|string}
     */
    prop: number | string | null;
    /**
     * Original cell's value.
     *
     * @type {*}
     */
    originalValue: unknown;
    /**
     * Re-arms the unchanged-edit guard after the editor's content has been reloaded from the data
     * source, so the baseline describes what the editor shows now rather than what it showed when it
     * opened. Does nothing while the guard is disarmed.
     */
    protected resetValueBeforeEdit(): void;
    /**
     * Object containing the cell's properties.
     *
     * @type {object}
     */
    cellProperties: CellProperties;
    /**
     * Internal storage map for hook callbacks registered on this editor instance.
     */
    _hooksStorage: Record<string, Function[]>;
    /**
     * Registers a hook callback for the given hook name on this editor instance.
     */
    addHook: (...args: unknown[]) => unknown;
    /**
     * Removes all hook callbacks registered under the given key on this editor instance.
     */
    removeHooksByKey: (...args: unknown[]) => unknown;
    /**
     * Removes all hook callbacks registered on this editor instance.
     */
    clearHooks: (...args: unknown[]) => unknown;
    /**
     * @param {Handsontable} hotInstance A reference to the source instance of the Handsontable.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Fires callback after closing editor.
     *
     * @private
     * @param {boolean} result The editor value.
     */
    _fireCallbacks(result: boolean): void;
    /**
     * Initializes an editor's intance.
     */
    init(): void;
    /**
     * Required method to get current value from editable element.
     */
    getValue(): unknown;
    /**
     * Required method to set new value into editable element.
     *
     * `beginEditing()` passes the cell value after the value getter, or the string it was given.
     * When the editor needs a string, use `value == null ? '' : String(value)`.
     *
     * @param {*} value The editor value.
     */
    setValue(value?: unknown): void;
    /**
     * Required method to open editor.
     */
    open(_event?: Event): void;
    /**
     * Required method to close editor.
     */
    close(): void;
    /**
     * Required method to focus editor.
     */
    focus(): void;
    /**
     * Prepares editor's meta data.
     *
     * @param {number} row The visual row index.
     * @param {number} col The visual column index.
     * @param {number|string} prop The column property (passed when datasource is an array of objects).
     * @param {HTMLTableCellElement} td The rendered cell element.
     * @param {*} value The rendered value.
     * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
     */
    prepare(row: number, col: number, prop: string | number, td: HTMLTableCellElement, value: unknown, cellProperties: CellProperties): void;
    /**
     * Fallback method to provide extendable editors in ES5.
     *
     * @returns {Function}
     */
    extend(): unknown;
    /**
     * Saves value from editor into data storage.
     *
     * With `ctrlDown` the value goes into every cell of **every** selection layer, not only the layer
     * that holds the focus - the same reach the grid's own `Ctrl`/`Cmd`+`Enter` fill has when no
     * editor is open. The whole fill leaves through one `setDataAtCell()` call, so it fires one
     * `afterChange` and costs one undo step however many layers it spans.
     *
     * @param {*} value The editor value.
     * @param {boolean} ctrlDown If `true`, applies value to each cell in every selected range.
     */
    saveValue(value: unknown, ctrlDown?: boolean): void;
    /**
     * Begins editing on a highlighted cell and hides fillHandle corner if was present.
     *
     * In full edit mode, a string `newInitialValue` is passed to `setValue()` unchanged. Any other
     * value, including `undefined`, passes the cell value after the value getter.
     *
     * @param {*} newInitialValue The initial editor value.
     * @param {Event} event The keyboard event object.
     */
    beginEditing(newInitialValue?: unknown, event?: Event): void;
    /**
     * Finishes editing and start saving or restoring process for the editing cell, or for every selected range.
     *
     * @param {boolean} restoreOriginalValue If true, then closes editor without saving value from the editor into a cell.
     * @param {boolean} ctrlDown If true, then saveValue will save editor's value to each cell in every selected range.
     * @param {Function} callback The callback function, fired after editor closing.
     */
    finishEditing(restoreOriginalValue?: boolean, ctrlDown?: boolean, callback?: Function): void;
    /**
     * Tells whether the edit being confirmed leaves the cell as it was, so the confirm writes nothing. The
     * base rule compares the value the editor holds and the value that would be written with the seeds
     * taken when editing began. An editor whose `getValue()` resolves its text into another form (the
     * autocomplete editor turns a label into a key/value entry) adds its own rule.
     *
     * @private
     * @param {*} held The editor value after `trimWhitespace`.
     * @param {*} value The value that would be written, after `valueParser`.
     * @returns {boolean}
     */
    protected isEditUnchanged(held: unknown, value: unknown): boolean;
    /**
     * Closes an editor that waits for a validator whose answer no longer applies, because `loadData()`
     * replaced the data the editor saved its value to. Nothing is written, and the answer, when it
     * arrives, leaves the editor closed instead of reopening it on a record of the loaded data. Does
     * nothing unless the editor is waiting.
     *
     * The close callbacks are not run here: the caller is inside the load, before the new data is in, and
     * a callback that reads `true` as "saved" re-prepared the editor against the replaced data. They are
     * returned instead, for the caller to run with `false` once the load is done.
     *
     * @private
     * @returns {Function|null} Runs the close callbacks with `false`, or `null` when the editor was not waiting.
     */
    _endValidationWait(): (() => void) | null;
    /**
     * Finishes editing without saving value.
     */
    cancelChanges(): void;
    /**
     * Verifies result of validation or closes editor if user's canceled changes.
     *
     * A value the validator rejected under `allowInvalid: false` reopens the editor on the record the value was
     * typed into, at the visual row that record has when the validator answers (a sort, a move, a filter, or an
     * insert or removal can move it while the editor waits). A record a feature that can show it again keeps off
     * screen (a sort moved it to another Pagination page) is brought back first, through the reveal prepared when the
     * wait started (`Core#_prepareRowReveal()`), and the editor reopens there with the typed text. A page the user
     * moved to while the editor waited is kept, and the editor closes. When the record is gone, trimmed out of the
     * visual space (a filter, a collapse), or hidden for good (`hiddenRows`), the editor closes instead: no cell of
     * that record can be shown.
     * Nothing was written, so the close callbacks receive `false`.
     *
     * @param {boolean|undefined} result If `false` and the cell using allowInvalid option,
     *                                   then an editor won't be closed until validation is passed.
     */
    discardEditor(result?: boolean): void;
    /**
     * Adds a function run each time the editor finishes an edit: it closes (saved, canceled by Escape or by a
     * `beforeChange` veto, or its wait canceled without an answer) or reopens on a rejection. An edit can end
     * with no validation at all, so code that waits for the editor (a header sort) cannot rely on
     * `postAfterValidate` alone. Adding a function that is already there changes nothing.
     *
     * @private
     * @param {Function} listener The function to add.
     */
    _addFinishListener(listener: () => void): void;
    /**
     * Removes a function `_addFinishListener()` added.
     *
     * @private
     * @param {Function} listener The function to remove.
     */
    _removeFinishListener(listener: () => void): void;
    /**
     * Switch editor into full edit mode. In this state navigation keys don't close editor. This mode is activated
     * automatically after hit ENTER or F2 key on the cell or while editing cell press F2 key.
     */
    enableFullEditMode(): void;
    /**
     * Checks if editor is in full edit mode.
     *
     * @returns {boolean}
     */
    isInFullEditMode(): boolean;
    /**
     * Returns information whether the editor is open.
     *
     * @returns {boolean}
     */
    isOpened(): boolean;
    /**
     * Refreshes the editor's value from the source data. Overridden in editors that support it.
     */
    refreshValue?(): void;
    /**
     * Returns information whether the editor is waiting, eg.: for async validation.
     *
     * @returns {boolean}
     */
    isWaiting(): boolean;
    /**
     * Gets the object that provides information about the edited cell size and its position
     * relative to the table viewport.
     *
     * The rectangle has six integer properties:
     *  - `top` The top position relative to the table viewport
     *  - `start` The left (or right in RTL) position relative to the table viewport
     *  - `width` The cell's current width;
     *  - `maxWidth` The maximum cell's width after which the editor goes out of the table viewport
     *  - `height` The cell's current height;
     *  - `maxHeight` The maximum cell's height after which the editor goes out of the table viewport
     *
     * @returns {{top: number, start: number, width: number, maxWidth: number, height: number, maxHeight: number} | undefined}
     */
    getEditedCellRect(): {
        top: number;
        start: number;
        width: number;
        maxWidth: number;
        height: number;
        maxHeight: number;
    } | undefined;
    /**
     * Gets the `className` of the edited cell, if it exists.
     *
     * @returns {string}
     */
    getEditedCellsLayerClass(): string;
    /**
     * Gets the `HTMLTableCellElement` of the edited cell, if it exists.
     *
     * @returns {HTMLTableCellElement|null}
     */
    getEditedCell(): HTMLTableCellElement | null;
    /**
     * Returns name of the overlay, where editor is placed.
     *
     * @private
     * @returns {string}
     */
    checkEditorSection(): string;
}
