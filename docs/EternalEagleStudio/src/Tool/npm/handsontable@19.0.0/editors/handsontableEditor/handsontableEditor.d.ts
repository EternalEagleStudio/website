import type { HotInstance } from '../../core/types';
import type { CellProperties } from '../../settings';
import { TextEditor } from '../textEditor';
export declare const EDITOR_TYPE = "handsontable";
/**
 * @private
 * @class HandsontableEditor
 */
export declare class HandsontableEditor extends TextEditor {
    #private;
    /**
     * Returns the unique editor type identifier for the Handsontable editor.
     */
    static get EDITOR_TYPE(): string;
    /**
     * The internal Handsontable instance used as the editor's dropdown.
     *
     * @type {Core}
     */
    htEditor: HotInstance;
    /**
     * The container element for the internal Handsontable instance.
     *
     * @type {HTMLElement}
     */
    htContainer: HTMLElement;
    /**
     * The options object for the internal Handsontable instance.
     *
     * @type {object}
     */
    htOptions: Record<string, unknown>;
    /**
     * Registers a hook callback for the given hook name on this editor instance.
     */
    addHook: (...args: unknown[]) => unknown;
    /**
     * Removes all hook callbacks registered under the given key on this editor instance.
     */
    removeHooksByKey: (...args: unknown[]) => unknown;
    /**
     * The flag determining if the editor is flipped vertically (rendered on
     * the top of the edited cell) or not.
     *
     * @type {boolean}
     */
    isFlippedVertically: boolean;
    /**
     * The flag determining if the editor is flipped horizontally (rendered on
     * the inline start of the edited cell) or not.
     *
     * @type {boolean}
     */
    isFlippedHorizontally: boolean;
    /**
     * How the inner grid's current selection came about: `'user'` for an explicit pick (the arrow
     * keys or a click on a choice), `'auto'` for one the editor derived from the value being typed,
     * `null` for no selection.
     *
     * `finishEditing()` commits the inner grid's value over the typed one, and only the origin tells
     * the two apart - the selection itself looks the same either way.
     */
    protected innerSelectionOrigin: 'user' | 'auto' | null;
    /**
     * The height last written to the sub-grid, so a scroll that changes nothing writes nothing.
     *
     * Compared against the value this editor WROTE, never against `getDropdownHeight()`: that reads
     * `offsetHeight`, which comes back a pixel or two off the height that was set, so a gate on it
     * would never match and every scroll event would pay a sub-grid render.
     *
     * `protected` rather than private because {@link AutocompleteEditor} writes the height through
     * its own `setDropdownHeight()` and needs the same gate - without it a trimmed list re-wrote the
     * identical height twice per scroll event.
     */
    protected appliedDropdownHeight: number;
    /**
     * The value the inner grid contributes to the commit, or `undefined` to leave the typed value
     * alone.
     *
     * Here that is simply whatever the inner grid has selected: it is selected either by the user or
     * by `open()`, and both describe the list on screen by construction. `AutocompleteEditor` derives
     * its selection from the typed value through a DEFERRED query, so its selection can describe
     * older text than the value being committed, and it overrides this.
     *
     * @private
     * @returns {*}
     */
    resolveInnerSelectionValue(): unknown;
    /**
     * Opens the editor and adjust its size.
     */
    open(): void;
    /**
     * Closes the editor.
     */
    close(): void;
    /**
     * Hides the nested grid because the edited cell scrolled out of the rendered range, without ending
     * the edit. Only the display and the `_opened` flag change; the `beforeKeyDown` hook, the shortcut
     * group, and the nested grid's data and selection are all preserved (unlike {@link HandsontableEditor#close},
     * which tears them down). This is what lets the list re-show still populated, and typing and arrow
     * navigation keep working, after a scroll round-trip.
     *
     * @private
     * @returns {boolean} Always `true` - the hide is transient and the layer must be re-shown on scroll-back.
     */
    hideForScroll(): boolean;
    /**
     * Re-shows the nested grid after the edited cell scrolled back into the rendered range, re-anchoring
     * it to the cell. The grid's data and selection were preserved by {@link HandsontableEditor#hideForScroll},
     * so nothing is reloaded here.
     *
     * @private
     */
    showAfterScroll(): void;
    /**
     * Re-anchors the re-shown dropdown to the edited cell's new viewport position. Split from
     * {@link HandsontableEditor#showAfterScroll} so {@link AutocompleteEditor} can re-measure the list to
     * its choices before the flip pass reads its size.
     *
     * @private
     */
    reflowDropdown(): void;
    /**
     * Prepares editor's meta data and configuration of the internal Handsontable's instance.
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
     * Begins editing on a highlighted cell and hides fillHandle corner if was present.
     *
     * @param {*} newInitialValue The editor initial value.
     * @param {*} event The keyboard event object.
     */
    beginEditing(newInitialValue?: unknown, event?: Event): void;
    /**
     * Creates an editor's elements and adds necessary CSS classnames.
     */
    createElements(): void;
    /**
     * Finishes editing and start saving or restoring process for the editing cell, or for every selected range.
     *
     * @param {boolean} restoreOriginalValue If true, then closes editor without saving value from the editor into a cell.
     * @param {boolean} ctrlDown If true, then saveValue will save editor's value to each cell in every selected range.
     * @param {Function} callback The callback function, fired after editor closing.
     */
    finishEditing(restoreOriginalValue?: boolean, ctrlDown?: boolean, callback?: () => void): void;
    /**
     * Refreshes the editor's size and position, then moves the list along with it.
     *
     * @private
     * @param {boolean} force Indicates if the refreshing editor dimensions should be triggered.
     */
    refreshDimensions(force?: boolean): void;
    /**
     * Calculates the space above and below the editor and flips it vertically if needed.
     *
     * The list is positioned `fixed`, so the only edge that can cut it is the viewport's - not
     * the grid root's clip and not a scrolling ancestor. Free space is measured against the
     * window on both sides, not against the grid's workspace.
     *
     * @private
     * @returns {{ isFlipped: boolean, spaceAbove: number, spaceBelow: number}}
     */
    flipDropdownVerticallyIfNeeded(): {
        isFlipped: boolean;
        spaceAbove: number;
        spaceBelow: number;
    };
    /**
     * Caps the list at the free space on the side the flip just chose.
     *
     * A `fixed` box adds no scrollable overflow, so whatever hangs past the containing block cannot
     * be reached by scrolling the page - and the sub-grid's own holder only scrolls WITHIN the
     * height the list is given. An uncapped list therefore keeps its last rows permanently off
     * screen: measured at 19 of 20 options reachable in a 400px viewport, against 20 of 20 before
     * the list became `fixed`, where the overhang still added to the page's own scroll height.
     *
     * Capping to the free space rather than to the whole containing block keeps the edited cell
     * visible, which is what the `absolute` rules did.
     *
     * {@link AutocompleteEditor} overrides this to trim to whole rows against the choices it holds.
     *
     * @param {number} spaceAvailable The free space in px on the side the list is placed.
     */
    limitDropdownIfNeeded(spaceAvailable: number): void;
    /**
     * Re-applies the vertical flip the list already has, after its height changed.
     *
     * Both writers resolve `top` against the containing block and clamp it to that box, and both
     * need the NEW height to do it - which is why a changed height cannot be answered by editing
     * `style.top` by hand.
     *
     * @private
     */
    replaceDropdownVertically(): void;
    /**
     * Adjusts the editor's container to flip vertically, positioning it from
     * the bottom to the top of the edited cell.
     *
     * @private
     */
    flipDropdownVertically(): void;
    /**
     * Adjusts the editor's container to unflip vertically, positioning it from
     * the top to the bottom of the edited cell.
     *
     * @private
     */
    unflipDropdownVertically(): void;
    /**
     * Calculates the space on the inline-start and inline-end sides of the editor and flips it
     * horizontally if needed.
     *
     * @private
     * @returns {{ isFlipped: boolean, spaceInlineStart: number, spaceInlineEnd: number}}
     */
    flipDropdownHorizontallyIfNeeded(): {
        isFlipped: boolean;
        spaceInlineStart: number;
        spaceInlineEnd: number;
    };
    /**
     * Adjusts the editor's container to flip horizontally, positioning it from
     * the inline end (right) to the inline start (left) of the edited cell.
     *
     * @private
     */
    flipDropdownHorizontally(): void;
    /**
     * Adjusts the editor's container to unflip horizontally, positioning it from
     * the inline start (left) to the inline end (right) of the edited cell.
     *
     * @private
     */
    unflipDropdownHorizontally(): void;
    /**
     * Return the DOM height of the editor's container.
     *
     * @returns {number}
     */
    getDropdownHeight(): number;
    /**
     * Return the DOM width of the editor's container.
     *
     * @returns {number}
     */
    getDropdownWidth(): number;
    /**
     * Calculates the proposed/target editor width that should be set once the editor is opened.
     * The method may be overwritten in the child class to provide a custom size logic.
     *
     * @returns {number}
     */
    getTargetDropdownWidth(): number;
    /**
     * Calculates the proposed/target editor height that should be set once the editor is opened.
     * The method may be overwritten in the child class to provide a custom size logic.
     *
     * @returns {number}
     */
    getTargetDropdownHeight(): number;
    /**
     * Assigns afterDestroy callback to prevent memory leaks.
     *
     * @private
     */
    assignHooks(): void;
    /**
     * Register shortcuts responsible for handling editor.
     *
     * @private
     */
    registerShortcuts(): void;
    /**
     * Unregister shortcuts responsible for handling editor.
     *
     * @private
     */
    unregisterShortcuts(): void;
}
