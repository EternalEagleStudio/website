import { BasePlugin } from '../base';
import type { HotInstance } from '../../core/types';
import type { FormulaBuilderStepDirection, FormulaEditorHandle } from './types';
export declare const PLUGIN_KEY = "formulaBuilder";
export declare const PLUGIN_PRIORITY = 265;
/**
 * A selection range in visual coordinates.
 */
interface VisualRange {
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
}
/**
 * A formula-cell selection reported to the formula bar.
 */
interface FormulaCellSelection {
    active: {
        row: number;
        col: number;
    };
    range: VisualRange;
}
/**
 * Shortens an error message for speech: its first line, up to the end of the first sentence after the
 * error code, capped at `MAX_SPOKEN_ERROR_LENGTH` at a word boundary. The error popup reads the full
 * message from the cell's mark, so nothing is lost visually.
 *
 * @param {string} message The message `hyperformula-ui` built (`#CODE — message`, or a bare code).
 * @returns {string}
 */
export declare function toSpokenErrorMessage(message: string): string;
/**
 * @plugin FormulaBuilder
 * @class FormulaBuilder
 *
 * @description
 * This plugin provides a spreadsheet-style formula editing experience on top of the
 * {@link Formulas} plugin: a formula bar, an inline formula cell editor with colored
 * references, cell/range/header reference picking by mouse or keyboard, and formula
 * error indicators rendered in the grid.
 *
 * The plugin requires the {@link Formulas} plugin to be enabled with a configured engine,
 * and the `hyperformula-ui` module to be passed in via the `builder` setting.
 *
 * Reference highlights render through the grid's own selection machinery (custom
 * selections), so they follow frozen panes, scrolling, and hidden or reordered rows
 * and columns natively, and the plugin leaves the grid root element's inline styles
 * untouched.
 *
 * Every row and column index the public methods take or return is a visual index.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * import * as FormulaBuilderModule from 'hyperformula-ui';
 * import { HyperFormula } from 'hyperformula';
 *
 * const hot = new Handsontable(container, {
 *   // the formula editor on every cell
 *   editor: 'formula',
 *   formulas: {
 *     engine: HyperFormula,
 *   },
 *   formulaBuilder: {
 *     builder: FormulaBuilderModule,
 *     showFormulaBar: true,
 *   },
 * });
 * ```
 * :::
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   hotEditor="formula"
 *   formulas={{ engine: HyperFormula }}
 *   formulaBuilder={{ builder: FormulaBuilderModule, showFormulaBar: true }}
 * />
 * ```
 * :::
 * ::: only-for angular
 * ```ts
 * hotSettings: Handsontable.GridSettings = {
 *   editor: 'formula',
 *   formulas: { engine: HyperFormula },
 *   formulaBuilder: { builder: FormulaBuilderModule, showFormulaBar: true },
 * };
 * ```
 * :::
 */
export declare class FormulaBuilder extends BasePlugin {
    #private;
    /**
     * Returns the plugin key used to identify this plugin in Handsontable settings.
     */
    static get PLUGIN_KEY(): string;
    /**
     * Returns the priority order used to determine the order in which plugins are initialized.
     */
    static get PLUGIN_PRIORITY(): number;
    /**
     * The editor aliases the plugin provides. `validateSettings()` accepts them for a registered
     * plugin before any grid exists, while the editor registry learns them from the first instance.
     */
    static get EDITORS(): string[];
    /**
     * Returns the setting keys that, when present in an `updateSettings` config object, trigger
     * the plugin update. `formulas` is included because the plugin borrows the engine from the
     * Formulas plugin at enable time - a Formulas reconfiguration must re-run the enable cycle
     * so the plugin never keeps a stale engine reference.
     */
    static get SETTING_KEYS(): string[];
    /**
     * Returns the list of plugin dependencies required before this plugin can be initialized.
     */
    static get PLUGIN_DEPS(): string[];
    /**
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * @param {HotInstance} hotInstance The Handsontable instance.
     */
    constructor(hotInstance: HotInstance);
    /**
     * Check if the plugin is enabled in the handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enable plugin for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Disable plugin for this Handsontable instance.
     */
    disablePlugin(): void;
    /**
     * Update plugin state after Handsontable settings update. A settings update that changes
     * nothing the plugin was built from keeps the built plugin (see `AppliedConfig` in the source).
     */
    updatePlugin(): void;
    /**
     * Destroy plugin instance.
     */
    destroy(): void;
    /**
     * Re-parents the suggestions popup into a custom host element.
     *
     * @param {HTMLElement | string} container The host element or a CSS selector.
     */
    attachSuggestionsHost(container: HTMLElement | string): void;
    /**
     * Restores the suggestions popup to its default anchored placement.
     */
    detachSuggestionsHost(): void;
    /**
     * Re-parents the function help popup into a custom host element.
     *
     * @param {HTMLElement | string} container The host element or a CSS selector.
     */
    attachFnHelpHost(container: HTMLElement | string): void;
    /**
     * Restores the function help popup to its default anchored placement.
     */
    detachFnHelpHost(): void;
    /**
     * Mounts the formula editor into the inline wrapper (called by the editor shim).
     *
     * @private
     * @param {HTMLElement} mount The wrapper element.
     * @param {string} seed The initial editor content.
     * @returns {boolean} Whether the formula editor was mounted. Without a builder (its creation failed,
     * or the Formulas plugin detached the engine) the shim mounts a plain textarea instead.
     */
    handleInlineEditStart(mount: HTMLElement, seed: string): boolean;
    /**
     * Saves the given value through Handsontable's editor manager and, with a direction, moves the
     * selection the way the grid's own editors do: Enter and Shift+Enter (`down`, `up`) follow
     * `enterMoves`, Tab and Shift+Tab (`right`, `left`) follow `tabMoves`, and both move within a
     * selected range instead of collapsing it. Nothing moves when the save was rejected (a validator
     * with `allowInvalid: false`), because the editor then stays open on the invalid value.
     *
     * @private
     * @param {string} value The value to save.
     * @param {string} [direction] Optional post-commit selection step direction.
     */
    commitInlineEdit(value: string, direction?: FormulaBuilderStepDirection): void;
    /**
     * Saves the given value into every cell of the selected ranges through Handsontable's editor, the
     * way Ctrl/Cmd+Enter does in the grid's own editors. The ranges stay selected, and after a successful
     * save the focus moves within them by `enterMoves`, as it does there.
     *
     * @private
     * @param {string} value The value to save.
     */
    commitInlineEditToSelection(value: string): void;
    /**
     * Cancels the edit and restores the original value. The selection is left as it is, ranges and
     * layers included, the way Escape leaves it in the grid's own editors; only the focus goes back
     * to the grid.
     *
     * @private
     */
    cancelInlineEdit(): void;
    /**
     * Tears the inline edit session down (called by the editor shim on close).
     *
     * @private
     */
    handleInlineEditClose(): void;
    /**
     * Returns the live formula editor, or `null` when not editing.
     *
     * @private
     * @returns {FormulaEditorHandle | null}
     */
    getActiveEditor(): FormulaEditorHandle | null;
    /**
     * Subscribes to inline edit session starts.
     *
     * @private
     * @param {Function} callback Receives the editor mount element and the typed seed.
     * @returns {Function} Unsubscribe function.
     */
    onInlineEditStart(callback: (event: {
        mount: HTMLElement;
        seed: string;
    }) => void): () => void;
    /**
     * Subscribes to bar-to-inline handoff requests.
     *
     * @private
     * @param {Function} callback Invoked when editing should switch to the inline editor.
     * @returns {Function} Unsubscribe function.
     */
    onSwitchToInline(callback: () => void): () => void;
    /**
     * Returns the active formula cell in visual coordinates, or `null`.
     *
     * @private
     * @returns {{ row: number, col: number } | null}
     */
    getActiveFormulaCell(): {
        row: number;
        col: number;
    } | null;
    /**
     * Subscribes to formula-cell selection changes in visual coordinates.
     *
     * @private
     * @param {Function} callback Receives the selection or `null` on deselect.
     * @returns {Function} Unsubscribe function.
     */
    onFormulaCellSelection(callback: (selection: FormulaCellSelection | null) => void): () => void;
    /**
     * Selects a cell using the formula editor. The cell the grid focused last comes first, when it
     * is still in range, shown, and uses the formula editor. Otherwise the rendered viewport is
     * scanned first, then the rest of the grid up to a fixed cell budget - an
     * uncapped scan would resolve cell meta for every cell of a large grid on the
     * UI thread before giving up.
     *
     * @private
     */
    selectFirstFormulaCell(): void;
    /**
     * Selects a single cell in visual coordinates.
     *
     * @private
     * @param {number} row The visual row index.
     * @param {number} col The visual column index.
     * @returns {boolean} `false` when the grid did not select the cell.
     */
    selectFormulaCell(row: number, col: number): boolean;
    /**
     * Selects a cell range in visual coordinates.
     *
     * @private
     * @param {number} startRow The visual start row index.
     * @param {number} startCol The visual start column index.
     * @param {number} endRow The visual end row index.
     * @param {number} endCol The visual end column index.
     * @returns {boolean} `false` when the grid did not select the range.
     */
    selectFormulaCells(startRow: number, startCol: number, endRow: number, endCol: number): boolean;
    /**
     * Subscribes to editor close events.
     *
     * @private
     * @param {Function} callback Invoked when the inline editor closes.
     * @returns {Function} Unsubscribe function.
     */
    onEditorClose(callback: () => void): () => void;
    /**
     * Returns the raw cell text: the formula source of a formula cell, or the stringified value.
     *
     * @param {number} row The visual row index.
     * @param {number} col The visual column index.
     * @returns {string}
     */
    getRawCellText(row: number, col: number): string;
    /**
     * Shows or hides the inline editor overlay (formula bar handoff).
     *
     * @private
     * @param {boolean} visible Whether the editor should be visible.
     */
    setInlineEditorVisible(visible: boolean): void;
}
export {};
