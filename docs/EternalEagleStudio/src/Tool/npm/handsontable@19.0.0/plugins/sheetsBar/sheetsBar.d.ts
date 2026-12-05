import { BasePlugin } from '../base';
import { type SheetDescriptor } from './sheetModel';
import { isValidAnimationSetting, type SheetsBarAnimationSettings } from './ui/animationSettings';
export declare const PLUGIN_KEY = "sheetsBar";
export declare const PLUGIN_PRIORITY = 910;
/**
 * Source tag for operations initiated through the public plugin API.
 */
export declare const SOURCE_API = "SheetsBar.api";
/**
 * Source tag for operations initiated from the bar UI.
 */
export declare const SOURCE_UI = "SheetsBar.ui";
/**
 * A sheet definition accepted by the `sheets` setting.
 */
export interface SheetsBarSheetConfig {
    /**
     * The tab name. A name another sheet already has (compared case-insensitively) or a name that is too
     * long is changed on the tab, not in this entry, so read the names the tabs show with `getSheets()`.
     */
    name?: string;
    data?: unknown[];
    settings?: Record<string, unknown>;
}
/**
 * The object form of the `sheetsBar` setting.
 */
export interface SheetsBarSettings {
    sheets?: SheetsBarSheetConfig[] | null;
    activeSheet?: number;
    controls?: boolean;
    paging?: boolean;
    position?: 'top' | 'bottom';
    uiContainer?: HTMLElement | null;
    animation?: boolean | SheetsBarAnimationSettings;
}
export type { SheetsBarAnimationSettings } from './ui/animationSettings';
/**
 * @plugin SheetsBar
 * @class SheetsBar
 * @since 19.0.0
 *
 * @description
 * The plugin renders a tab bar below the grid, or above it with the `position` setting,
 * and lets the user switch between the sheets of a workbook. Each sheet has its own data,
 * settings overrides, and view state.
 *
 * While the plugin is enabled, change a sheet's settings with {@link SheetsBar#updateSheetSettings},
 * not with {@link Core#updateSettings}.
 *
 * @example
 *
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(document.getElementById('example'), {
 *   sheetsBar: {
 *     sheets: [
 *       { name: 'Q1 2025', data: [['Acme Corp', 4200000]] },
 *       { name: 'Q2 2025', data: [['Acme Corp', 4700000]] },
 *     ],
 *     activeSheet: 0,
 *   },
 *   afterSheetTabChange(oldSheetId, newSheetId, source) {
 *     console.log(`Switched to sheet ${newSheetId} (${source})`);
 *   },
 * });
 *
 * hot.getPlugin('sheetsBar').setActiveSheet('Q2 2025');
 * ```
 * :::
 *
 * ::: only-for react
 * ```jsx
 * <HotTable
 *   sheetsBar={{
 *     sheets: [
 *       { name: 'Q1 2025', data: [['Acme Corp', 4200000]] },
 *       { name: 'Q2 2025', data: [['Acme Corp', 4700000]] },
 *     ],
 *     activeSheet: 0,
 *   }}
 *   afterSheetTabChange={(oldSheetId, newSheetId, source) => {
 *     console.log(`Switched to sheet ${newSheetId} (${source})`);
 *   }}
 * />
 * ```
 * :::
 *
 * ::: only-for angular
 * ```ts
 * settings = {
 *   sheetsBar: {
 *     sheets: [
 *       { name: 'Q1 2025', data: [['Acme Corp', 4200000]] },
 *       { name: 'Q2 2025', data: [['Acme Corp', 4700000]] },
 *     ],
 *     activeSheet: 0,
 *   },
 *   afterSheetTabChange: (oldSheetId, newSheetId, source) => {
 *     console.log(`Switched to sheet ${newSheetId} (${source})`);
 *   },
 * };
 * ```
 * :::
 */
export declare class SheetsBar extends BasePlugin {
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
     * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
     * requires.
     */
    static get LICENSE(): import("../../utils/licenseCapabilities").PluginLicense;
    /**
     * Returns the default settings applied when the plugin is enabled without explicit configuration.
     */
    static get DEFAULT_SETTINGS(): {
        sheets: unknown;
        activeSheet: number;
        controls: boolean;
        paging: boolean;
        position: string;
        uiContainer: unknown;
        animation: unknown;
    };
    /**
     * Returns an object of validator functions used to type-check each settings property at runtime.
     */
    static get SETTINGS_VALIDATORS(): {
        sheets: (value: unknown) => boolean;
        activeSheet: (value: unknown) => value is number;
        controls: (value: unknown) => value is boolean;
        paging: (value: unknown) => value is boolean;
        position: (value: unknown) => value is "top" | "bottom";
        uiContainer: (value: unknown) => value is HTMLElement | null | undefined;
        animation: typeof isValidAnimationSetting;
    };
    /**
     * Checks if the plugin is enabled in the handsontable settings.
     *
     * @returns {boolean}
     */
    isEnabled(): boolean;
    /**
     * Enables the plugin functionality for this Handsontable instance.
     */
    enablePlugin(): void;
    /**
     * Updates the plugin state. This method is executed when {@link Core#updateSettings} is invoked.
     *
     * A framework wrapper sends its whole configuration on every render. When neither the workbook nor
     * anything the bar's elements were built from changed (`#readUiSettings`), the bar is left as it is and
     * only an `activeSheet` request is acted on: a teardown cancels an open rename and a drag, and the rest
     * of the name the user was typing landed in the selected cell.
     */
    updatePlugin(newSettings?: Record<string, unknown>): void;
    /**
     * Disables the plugin functionality for this Handsontable instance.
     *
     * A genuine teardown discards the workbook: it drops the model first and releases every
     * sheet's DataProvider context, so whatever the settings restore below starts (a restored
     * grid-level `dataProvider` fetches) already sees a grid without sheets. Then it puts the
     * grid-level settings back before the baseline is dropped: the active sheet's own settings are
     * applied to the grid at this point, and leaving them there would make the next enable read a
     * polluted grid as its neutral state — a sheet's `fixedColumnsStart` or `columns` would follow
     * the user into the rebuilt workbook. A preserved re-enable keeps the workbook and the active
     * sheet applied, so it does neither. The restore re-enters this method on a `sheetsBar: false`
     * teardown; the model is gone by then, which is what keeps the second pass from releasing and
     * restoring again.
     */
    disablePlugin(): void;
    /**
     * Destroys the plugin instance.
     */
    destroy(): void;
    /**
     * Returns descriptors of all sheets in tab order.
     *
     * @returns {object[]} One `{ id, name, isActive }` descriptor per sheet.
     */
    getSheets(): SheetDescriptor[];
    /**
     * Returns a sheet's source data, without switching to it. With `sheetsBar: true`, the sheets added
     * after the first one exist only in the plugin, and this is how you read them. With a declared
     * workbook, it returns the same array as the sheet's `data` in your `sheets` array.
     *
     * It returns the sheet's current array: no copy is made. For the active sheet, it is the array the grid works
     * on. Rows come in the sheet's source order, not in the sorted view order. The plugin can replace a sheet's
     * array later (for example, with a server response or a new top-level `data`), so call this method again each
     * time instead of keeping the array. A sheet that loads its rows through its own `dataProvider` returns only
     * the page it has loaded. While the sheet is active, change its data through {@link Core#setDataAtCell} or
     * {@link Core#loadData}, not in place, and do not add or remove rows of a hidden sheet's array in place either.
     *
     * Returns `null` when the bar is off or the sheet does not exist.
     *
     * @example
     * ```js
     * const sheetsBar = hot.getPlugin('sheetsBar');
     * const workbook = sheetsBar.getSheets().map(({ id, name }) => ({ name, data: sheetsBar.getSheetData(id) }));
     * ```
     *
     * @param {number|string} idOrName The sheet's id, or its name.
     * @returns {Array|null} The sheet's source data, or `null`.
     */
    getSheetData(idOrName: number | string): unknown[] | null;
    /**
     * Renames a sheet.
     *
     * Returns `false` when the bar is off, the id is unknown, the name has no visible character or is
     * unchanged, another sheet already uses the name (in the bar or in the sheet's formula engine), a
     * `beforeSheetTabRename` listener cancels the rename, the sheet's entry in your `sheets` array is frozen
     * (with a console warning), or it is called from a listener of a workbook change's before-hook. A name
     * that changes only the case of the letters is a rename.
     *
     * With the `Formulas` plugin, the references to the sheet are rewritten in the data of every sheet
     * that shares its formula engine, and the rename is one undo step.
     *
     * @param {number} id The sheet's id.
     * @param {string} name The new name. Trimmed, and cut to 50 characters.
     * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
     * @returns {boolean} `true` when the sheet was renamed.
     * @fires Hooks#beforeSheetTabRename
     * @fires Hooks#afterSheetTabRename
     */
    renameSheet(id: number, name: string, source?: string): boolean;
    /**
     * Duplicates a sheet, placing the copy directly after the original.
     *
     * The copy gets a deep clone of the sheet's data and settings, and a name based on the
     * original's. An instance of your own class stored in a cell is shared with the original. The
     * `formulas` setting is not cloned: the copy shares the original's engine, under a sheet name of its
     * own. Returns `null` when the bar is off, the id is unknown, a `beforeSheetTabAdd` listener cancels the
     * copy, your `sheets` array is frozen (with a console warning), or it is called from a listener of a
     * workbook change's before-hook.
     *
     * A copy of a server sheet (one with its own `dataProvider`) starts with a copy of the original's rows.
     * When the original has already loaded rows, the copy doesn't fetch on its first visit.
     *
     * @param {number} id The sheet to copy.
     * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
     * @returns {object|null} The copy's `{ id, name, isActive }` descriptor, or `null`.
     * @fires Hooks#beforeSheetTabAdd
     * @fires Hooks#afterSheetTabAdd
     */
    duplicateSheet(id: number, source?: string): SheetDescriptor | null;
    /**
     * Removes a sheet.
     *
     * Removing the active sheet first switches to its nearest neighbor, which fires the switch hooks.
     * Returns `false` when the bar is off, the id is unknown, the sheet is the last one, a
     * `beforeSheetTabRemove` listener cancels the removal, the switch to the neighbor is rejected, your
     * `sheets` array is frozen (with a console warning), or it is called from a listener of a workbook
     * change's before-hook, such as `beforeSheetTabChange`.
     *
     * @param {number} id The sheet to remove.
     * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
     * @returns {boolean} `true` when the sheet was removed.
     * @fires Hooks#beforeSheetTabRemove
     * @fires Hooks#afterSheetTabRemove
     */
    removeSheet(id: number, source?: string): boolean;
    /**
     * Updates a sheet's own settings, the way {@link Core#updateSettings} updates the grid's: the keys you
     * pass are merged into the settings the sheet already has, and an options object such as `columnSorting`
     * is merged into the one the sheet sets, as {@link Core#updateSettings} merges it. A key passed as
     * `undefined` is left out, as {@link Core#updateSettings} leaves it out, so a key a sheet declares cannot
     * be removed from it, only given another value. On the visible sheet the change applies at once; on any other sheet it applies
     * when the sheet is shown next, in place of what the sheet kept from your last visit for that key, such
     * as its sort, filters, or hidden columns. The rest of what it kept, such as the selection and the scroll
     * position, comes back as usual. The entry in your `sheets` array keeps the `settings` you declared.
     *
     * While the plugin is enabled, use this method, not {@link Core#updateSettings}, to change a sheet's settings.
     *
     * Returns `false` when the bar is off, the sheet does not exist, `settings` is not an object or changes
     * nothing, a sheet switch is in progress, or it is called from a listener of a workbook change's
     * before-hook. A `sheetsBar` key is ignored, because a sheet cannot reconfigure the bar, and so is `data`,
     * because a sheet's rows are its `data` in your `sheets` array.
     *
     * @param {number|string} idOrName The sheet's id, or its name.
     * @param {object} settings The settings to merge into the sheet's own.
     * @returns {boolean} `true` when the settings were updated.
     */
    updateSheetSettings(idOrName: number | string, settings: Record<string, unknown>): boolean;
    /**
     * Activates a sheet by id or name. Returns `false` when the bar is off, the sheet doesn't exist, is
     * already active, another switch is in progress, or a `beforeSheetTabChange` listener cancels the switch.
     *
     * The switch first saves the cell editor and the comment editor on the sheet you leave. It
     * returns `false`, and switches nothing, while a cell value waits for its validator, or while
     * the editor holds a value its validator rejected (`allowInvalid: false`). Validators answer
     * after the edit, so a call made while the editor of a cell with a validator is open returns
     * `false` even for a valid value: close the editor first and switch once `afterValidate` has
     * fired. It also returns `false` when it is called from a listener of a workbook change's
     * before-hook, such as `beforeSheetTabChange`, or of `afterSheetTabStateCapture`.
     *
     * @param {number|string} idOrName The sheet's id, or its name.
     * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
     * @returns {boolean} `true` when the sheet was activated.
     * @fires Hooks#beforeSheetTabChange
     * @fires Hooks#afterSheetTabStateCapture
     * @fires Hooks#afterSheetTabStateRestore
     * @fires Hooks#afterSheetTabChange
     */
    setActiveSheet(idOrName: number | string, source?: string): boolean;
    /**
     * Moves a sheet to a position in the tab order.
     *
     * The index counts sheets in tab order, not on screen, so it is the same under RTL.
     * Returns `false` when the bar is off, the id is unknown, the index is not an integer, is out of range
     * or is the sheet's current one, a `beforeSheetTabMove` listener cancels the move, or it is called from
     * a listener of a workbook change's before-hook.
     *
     * @param {number} id The sheet id.
     * @param {number} to The target index.
     * @param {string} [source='SheetsBar.api'] The operation source reported to the hooks.
     * @returns {boolean} `true` when the sheet moved.
     * @fires Hooks#beforeSheetTabMove
     * @fires Hooks#afterSheetTabMove
     */
    moveSheetToIndex(id: number, to: number, source?: string): boolean;
    /**
     * Appends a sheet and returns its descriptor, or `null` when the bar is off, `data` is not an array,
     * `settings` is not an object, a `beforeSheetTabAdd` listener cancels it, your `sheets` array is frozen
     * (with a console warning), or it is called from a listener of a workbook change's before-hook.
     *
     * Without `settings`, the new sheet joins the workbook's shared formula engine, if there is
     * one, under its own name. Formulas and cross-sheet references then work on it right away.
     *
     * The name is trimmed and cut to 50 characters. A name another sheet already has, in any letter
     * case, gets a number: `Budget` becomes `Budget (2)`. Without a name, the sheet gets a default name
     * in the grid's language, `Sheet{n}` in English. `n` counts the sheets the workbook has added or duplicated, so the
     * fourth sheet is `Sheet4`, and a name freed by a removed sheet is not reused. A number another sheet
     * already uses is skipped. Without `data`, the sheet has 1000 empty rows and 26 empty columns, or
     * 1000 empty object rows while it shows with NestedRows on.
     *
     * @param {string} [name] The sheet's name. Omitted, the sheet gets the default `Sheet{n}` name.
     * @param {Array} [data] The sheet's data: rows as arrays, or as objects. Omitted, the sheet starts blank,
     * with empty object rows while the sheet shows with NestedRows on.
     * @param {object} [settings] The sheet's settings. Omitted, the sheet inherits the
     * workbook's shared formula engine when one is configured.
     * @param {string} [source='SheetsBar.api'] Operation source tag, passed on to the hooks.
     * @returns {object|null} The new sheet's `{ id, name, isActive }` descriptor, or `null`.
     * @fires Hooks#beforeSheetTabAdd
     * @fires Hooks#afterSheetTabAdd
     */
    addSheet(name?: string, data?: unknown[], settings?: Record<string, unknown>, source?: string): SheetDescriptor | null;
}
