import EventManager from '../../eventManager';
import type { FormulaEditorHandle } from './types';
export declare const FORMULA_EDITOR_ALIAS = "formula";
export declare const EDITING_CELL_CLASS = "ht-formula-builder__editing-cell";
export declare const INLINE_EDITOR_CLASS = "ht-formula-builder__inline-editor";
/**
 * Constructor shape returned by the editor factory.
 */
interface BaseEditorCtor {
    new (instance: unknown): object;
}
/**
 * The state the formula editor shim keeps on Handsontable's editor instance. The plugin reads
 * the same instance through `hot.getActiveEditor()`, so this one interface describes it everywhere.
 */
export interface FormulaHostEditor {
    /**
     * The visual row of the edited cell.
     */
    row?: number;
    /**
     * The visual column of the edited cell.
     */
    col?: number;
    /**
     * The wrapper element the formula editor mounts into.
     */
    input: HTMLElement;
    /**
     * The printable-key seed captured by `setValue` before the formula editor attaches.
     */
    _pending?: string;
    /**
     * The cell's original value captured in `beforeOpen`; the `getValue` fallback.
     */
    _original?: string;
    /**
     * The formula editor's text when the latest `keydown` of the session started, before the formula
     * editor handled it. Every commit key of the formula editor is a `keydown`, so on a commit this is
     * the text before the commit closed its unbalanced parentheses.
     */
    _textAtKeyDown?: string;
    /**
     * The formula editor's text right after it was seeded with the cell's own value, or `undefined` when
     * the session started from other text (a typed key). The formula editor normalizes some formulas as
     * it reads them (`=1+N("note")` reads back as `=1+ N("note")`), so this text, not `_original`, is
     * what an untouched edit holds.
     */
    _seededText?: string;
    /**
     * Removes the `keydown` listener that records `_textAtKeyDown`, `null` between sessions.
     */
    _removeKeyDownSnapshot?: (() => void) | null;
    /**
     * Hides the inline editor while the formula bar edits the cell.
     */
    _hiddenByFormulaBar?: boolean;
    /**
     * The keyboard guard of the current edit session, `null` between sessions.
     */
    _keyboardGuard?: EventManager | null;
    /**
     * The plain-textarea fallback mounted when the plugin is disabled.
     */
    _fallbackInput?: HTMLTextAreaElement;
    /**
     * Re-measures and re-positions the editor.
     */
    refreshDimensions?(force?: boolean): void;
    /**
     * Replaces the editor value.
     */
    setValue?(value: string): void;
    /**
     * Opens the editor, optionally seeded with a value.
     */
    beginEditing?(value?: string): void;
    /**
     * Switches the editor to full edit mode (arrow keys move the caret).
     */
    enableFullEditMode?(): void;
    /**
     * Closes the editor, saving or restoring the value.
     */
    finishEditing?(restoreOriginal?: boolean, ctrlDown?: boolean, callback?: () => void): void;
    /**
     * Moves the focus into the editor.
     */
    focus?(): void;
}
/**
 * The surface of the FormulaBuilder plugin the editor shim delegates to.
 */
export interface FormulaEditorPluginSurface {
    /**
     * Whether the plugin is currently enabled.
     */
    enabled?: boolean;
    /**
     * Mounts the formula editor into the inline wrapper.
     *
     * @param {HTMLElement} mount The wrapper element.
     * @param {string} seed The initial editor content.
     * @returns {boolean} Whether the formula editor was mounted.
     */
    handleInlineEditStart(mount: HTMLElement, seed: string): boolean;
    /**
     * Tears the formula editor down after the shim closes.
     */
    handleInlineEditClose(): void;
    /**
     * Returns the live formula editor, or `null` when not editing.
     *
     * @returns {FormulaEditorHandle | null}
     */
    getActiveEditor(): FormulaEditorHandle | null;
}
/**
 * Editor shape consumed by {@link resolveInlineSeed}.
 */
interface SeedSourceEditor {
    isInFullEditMode?: () => boolean;
    _pending?: string;
}
/**
 * Returns the seed for an inline edit session: the cell value in full-edit mode (Enter or F2 opened
 * the editor), and an empty string in fast-edit mode (typing opened it, and the typed character
 * follows).
 *
 * @param {SeedSourceEditor} editor The editor instance.
 * @returns {string}
 */
export declare function resolveInlineSeed(editor: SeedSourceEditor): string;
/**
 * Builds the formula cell editor class: a Handsontable editor shim whose content
 * is the formula editor mounted by the plugin. The keyboard guard is created per
 * edit session (in `afterOpen`) and destroyed one task after close, so it still
 * guards the keystroke that closed the session.
 *
 * Save-value invariant: `getValue()` never fabricates a value - while the formula
 * editor is attached it returns the live buffer; once it is gone it falls back to
 * `_original` (captured in `beforeOpen`), never `_pending` (the printable-key seed).
 *
 * @returns {Function} The editor class.
 */
export declare function createFormulaCellEditor(): BaseEditorCtor;
/**
 * Returns the value a commit of the formula editor saves. The formula editor closes unbalanced
 * parentheses before it commits, so the value of an edit the user never changed differs from the
 * cell, and `BaseEditor`'s unchanged-value guard would write it (and fire `afterChange`). When the
 * text before the commit key is untouched (the cell's original value, or the text the formula editor
 * normalized it to when it was seeded) and the commit only appended closing parentheses to it, the
 * original value is saved instead, which the guard recognizes.
 *
 * @param {FormulaHostEditor} editor The editor instance.
 * @param {string} value The value the formula editor commits.
 * @returns {string}
 */
export declare function resolveCommitValue(editor: FormulaHostEditor, value: string): string;
/**
 * Checks whether the given editor (alias or class) is the formula editor. An application editor
 * registered under the alias is not: its cells use that editor, as the plugin's warning says, so the
 * plugin must not mark them, describe them, or drive them from the formula bar.
 *
 * @param {unknown} editor The editor alias or class.
 * @returns {boolean}
 */
export declare function isFormulaEditor(editor: unknown): boolean;
/**
 * Checks whether the `formula` alias belongs to an editor that is not the plugin's, which an
 * application may register under that name. The plugin warns about it only from `enablePlugin()`:
 * with the full bundle every grid builds the plugin, and a grid that never turns it on has no
 * conflict to report.
 *
 * @returns {boolean}
 */
export declare function isFormulaAliasForeign(): boolean;
/**
 * Registers the formula editor under its alias, once per page. Runs from the plugin
 * constructor, never from `enablePlugin()`: a cell configured with
 * `editor: 'formula'` must resolve whether or not the plugin managed to enable, or selecting it throws
 * `No registered editor found under "formula" name`. With the plugin off, the shim mounts a
 * plain textarea instead.
 */
export declare function registerFormulaEditor(): void;
export {};
