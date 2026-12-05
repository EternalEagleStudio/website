import type { CellProperties } from '../../settings';
import { HandsontableEditor } from '../handsontableEditor';
export declare const EDITOR_TYPE = "autocomplete";
type ChoiceArray = unknown[];
/**
 * @private
 * @class AutocompleteEditor
 */
export declare class AutocompleteEditor extends HandsontableEditor {
    #private;
    /**
     * Returns the unique editor type identifier for the autocomplete editor.
     */
    static get EDITOR_TYPE(): string;
    /**
     * Query string to turn available values over.
     *
     * @type {string}
     */
    query: string | null;
    /**
     * Contains stripped choices.
     *
     * @type {string[]}
     */
    strippedChoices: ChoiceArray;
    /**
     * Contains raw choices.
     *
     * @type {Array}
     */
    rawChoices: ChoiceArray;
    /**
     * Gets current value from editable element.
     *
     * @returns {string}
     */
    getValue(): unknown;
    /**
     * Creates an editor's elements and adds necessary CSS classnames.
     */
    createElements(): void;
    /**
     * Prepares editor's metadata and configuration of the internal Handsontable's instance.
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
     * Begins editing and remembers the text the editor was seeded with from the cell.
     *
     * @param {*} [newInitialValue] The initial editor value. A string is text the user brought (a fast
     *   edit), anything else opens the editor on the cell's value.
     * @param {Event} [event] The event that started the edit.
     */
    beginEditing(newInitialValue?: unknown, event?: Event): void;
    /**
     * Opens the editor and adjust its size and internal Handsontable's instance.
     */
    open(): void;
    /**
     * Tells whether the edit being confirmed leaves the cell as it was. Besides the base rule, an edit
     * whose text the user never changed and whose list they never picked from is unchanged: `getValue()`
     * resolves a label into the FIRST entry that carries it, so the base comparison with the seeded label
     * fails for a key/value cell, and writing would replace an entry with another one of the same label.
     * Nothing is written then, the cell's value is validated as it is, and no `afterChange` fires.
     *
     * @private
     * @param {*} held The editor value after `trimWhitespace`.
     * @param {*} value The value that would be written, after `valueParser`.
     * @returns {boolean}
     */
    protected isEditUnchanged(held: unknown, value: unknown): boolean;
    /**
     * Re-seeds the unchanged-edit baseline after the open editor took the cell's value again
     * (`TextEditor#refreshValue()`, after `setSourceDataAtCell()` on the edited cell), and the opening
     * text with it.
     */
    protected resetValueBeforeEdit(): void;
    /**
     * The value the choice list contributes to the commit, or `undefined` to keep the typed text.
     *
     * A pick the user made with the arrow keys or a click is theirs, and is returned as-is. In strict
     * mode anything else is a match derived from the typed value, and this works that match out
     * afresh rather than trusting the highlight: `highlightBestMatchingChoice()` runs from a query
     * deferred 10 ms behind the keystrokes, so the highlight routinely describes older text than the
     * value being committed - including for the whole time a function `source` has a response
     * outstanding, which no amount of waiting inside a commit can fix.
     *
     * Returning the derived match rather than merely accepting or rejecting the highlight matters
     * under `allowInvalid: false`: for a typed `'Alf'` whose list still shows `'Alpha'`, answering
     * "no" would commit `'Alf'`, which the strict validator then rejects outright. `'Alfa'` is the
     * value strict mode owes the user, and it is already in hand here.
     *
     * Derived from `strippedChoices` - the list actually loaded into the inner grid - NOT from
     * `rawChoices`. `updateChoicesList()` is public API and can be handed an array that never came
     * from `source` (`queryChoices()`'s own empty-source branch does exactly that), and matching
     * against a set the user cannot see would drop the choice they can.
     *
     * @private
     * @returns {*}
     */
    resolveInnerSelectionValue(): unknown;
    /**
     * Closes the editor.
     */
    close(): void;
    /**
     * Hides the dropdown because the edited cell scrolled out of the rendered range, without ending the
     * edit. Drops in-flight responses exactly as `close()` does (a late one must not re-show the list or
     * steal focus), and lowers the combobox `aria-expanded` so a screen reader does not keep announcing
     * an open listbox while the list is hidden. The inherited `HandsontableEditor#hideForScroll` keeps
     * `beforeKeyDown` and the already-loaded choices, so the list re-shows populated and typing
     * re-queries once the cell scrolls back.
     *
     * @private
     * @returns {boolean}
     */
    hideForScroll(): boolean;
    /**
     * Re-shows the dropdown list after the edited cell scrolled back into the rendered range, keeping the
     * choices already loaded into the nested grid. Guarded on there being choices to show, so an empty
     * list stays hidden, matching the empty branch of {@link AutocompleteEditor#updateChoicesList}. The
     * re-measure is added to the base flip pass through {@link AutocompleteEditor#reflowDropdown}, and the
     * combobox `aria-expanded` is raised again.
     *
     * Known limitation: a `function` `source` whose response was still in flight when the cell scrolled
     * out was dropped by `hideForScroll()` and is not requested again, so for that one case the list stays
     * empty until the next keystroke re-queries. Re-querying here would fix it, but at the cost of a source
     * call on every scroll-back, so it is deliberately left to the keystroke.
     *
     * @private
     */
    showAfterScroll(): void;
    /**
     * Re-measures the dropdown to the choices it holds before the base flip pass reads its size, so the
     * list comes back at the right width and height after a scroll round-trip even if the column was
     * resized while the cell was out of range.
     *
     * @private
     */
    reflowDropdown(): void;
    /**
     * Verifies result of validation or closes editor if user's canceled changes.
     *
     * @param {boolean|undefined} result If `false` and the cell using allowInvalid option,
     *                                   then an editor won't be closed until validation is passed.
     */
    discardEditor(result?: boolean): void;
    /**
     * Prepares choices list based on applied argument.
     *
     * Does nothing when the editor is not editing, and ignores a `source` response that arrives after
     * the editor closed or after a newer query started.
     *
     * @param {string} query The query.
     */
    queryChoices(query: string): void;
    /**
     * Updates list of the possible completions to choose.
     *
     * @param {Array} choicesList The choices list to process.
     */
    updateChoicesList(choicesList: ChoiceArray): void;
    /**
     * Checks if the internal table should generate scrollbar or could be rendered without it.
     *
     * @private
     * @param {number} spaceAvailable The free space as height defined in px available for dropdown list.
     */
    limitDropdownIfNeeded(spaceAvailable: number): void;
    /**
     * Updates width and height of the internal Handsontable's instance.
     *
     * @private
     */
    updateDropdownDimensions(): void;
    /**
     * Sets new height of the internal Handsontable's instance.
     *
     * @private
     * @param {number} height The new dropdown height.
     */
    setDropdownHeight(height: number): void;
    /**
     * Creates new selection on specified row index, or deselects selected cells.
     *
     * @private
     * @param {number|undefined} index The visual row index.
     */
    highlightBestMatchingChoice(index: number | undefined): void;
    /**
     * Calculates the proposed/target editor height that should be set once the editor is opened.
     * The method may be overwritten in the child class to provide a custom size logic.
     *
     * @returns {number}
     */
    getTargetEditorHeight(): number;
    /**
     * Calculates the proposed/target editor width that should be set once the editor is opened.
     * The method may be overwritten in the child class to provide a custom size logic.
     *
     * @returns {number}
     */
    getTargetEditorWidth(): number;
    /**
     * Sanitizes value from potential dangerous tags.
     *
     * @private
     * @param {string} value The value to sanitize.
     * @returns {string}
     */
    stripValueIfNeeded(value: unknown): unknown;
    /**
     * Sanitizes an array of the values from potential dangerous tags.
     *
     * @private
     * @param {string[]} values The value to sanitize.
     * @returns {Array<string|{key: string, value: string}>}
     */
    stripValuesIfNeeded(values: unknown[]): unknown[];
    /**
     * OnBeforeKeyDown callback.
     *
     * @private
     * @param {KeyboardEvent} event The keyboard event object.
     */
    onBeforeKeyDown(event: KeyboardEvent): void;
}
export {};
