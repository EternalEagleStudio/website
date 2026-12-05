import type { HotInstance } from '../../../core/types';
import type { CellProperties } from '../../../settings';
export declare const CLASS_PREFIX = "ht-multi-select";
export declare const CHIP_CLASS = "ht-multi-select-chip";
export declare const CHIP_REMOVE_CLASS = "ht-multi-select-chip-remove";
export declare const ARROW_CLASS = "ht-multi-select-arrow";
/**
 * Checks whether the user may remove chips from a cell.
 *
 * The remove button writes through `setDataAtCell`, which does not check `readOnly` itself, so the
 * button has to. A cell that names no editor (`editor: false` or `null`) refuses edits as well,
 * matching the checkbox renderer. The `editor` meta is read directly rather than resolved through
 * `Core#getCellEditor()`, which throws on an unknown editor name and would turn a misconfigured
 * column into a render-time failure.
 *
 * @param {CellProperties} cellProperties The cell meta object.
 * @returns {boolean} `true` when the chips can be removed.
 */
export declare function isChipRemovable(cellProperties: CellProperties): boolean;
/**
 * Checks whether the chips of a cell are drawn with a remove button.
 *
 * A cell that refuses edits draws none, unless `readOnlyStyling` is `false`: the cell must then look
 * exactly like an editable one, so the button stays, and the press-time check keeps it inert. The
 * checkbox renderer splits its look from its behavior the same way.
 *
 * @param {CellProperties} cellProperties The cell meta object.
 * @returns {boolean} `true` when the chips get a remove button.
 */
export declare function hasChipRemoveButton(cellProperties: CellProperties): boolean;
/**
 *
 */
export declare function getItemProperty(item: string | Record<string, string>, property: string): string;
/**
 *
 */
export declare function parseValue(value: unknown): (string | Record<string, string>)[];
/**
 * Creates the chip element for one selected item.
 *
 * @param {Document} rootDocument The document that owns the grid.
 * @param {string|object} item The selected item: a plain value, or a `key` and `value` object.
 * @param {boolean} isAriaEnabled `true` when the `ariaTags` option is enabled.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @param {string|number} prop The column property.
 * @param {HotInstance} hotInstance The Handsontable instance, used to render the remove icon.
 * @param {boolean} [hasRemoveButton=true] `false` to draw the chip without its remove button.
 * @returns {HTMLElement} The chip element.
 */
export declare function createChipElement(rootDocument: Document, item: string | Record<string, string>, isAriaEnabled: boolean, row: number, col: number, prop: string | number, hotInstance: HotInstance, hasRemoveButton?: boolean): HTMLElement;
/**
 *
 */
export declare function createOverflowIndicator(rootDocument: Document, count: number): HTMLElement;
/**
 * Creates the dropdown indicator shown at the cell's trailing edge.
 *
 * The indicator carries the edited cell's coordinates in its dataset so a single delegated listener
 * can serve every cell in the column — see `registerDropdownIndicatorEvents`.
 *
 * @param {Document} rootDocument The document that owns the grid.
 * @param {boolean} isAriaEnabled `true` when the `ariaTags` option is enabled.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @param {HotInstance} hotInstance The Handsontable instance, used to render the arrow icon.
 * @returns {HTMLElement} The indicator element.
 */
export declare function createDropdownIndicator(rootDocument: Document, isAriaEnabled: boolean, row: number, col: number, hotInstance: HotInstance): HTMLElement;
/**
 * Opens the editor when the dropdown indicator is clicked once, matching the autocomplete and
 * dropdown cell types. Registers one delegated listener per Handsontable instance.
 *
 * @param {HotInstance} hotInstance The Handsontable instance.
 */
export declare function registerDropdownIndicatorEvents(hotInstance: HotInstance): void;
/**
 *
 */
export declare function registerChipRemovingEvents(hotInstance: HotInstance, rendererType: string): void;
/**
 *
 */
export declare function cacheColumnWidthAndRegisterResizeHook(hotInstance: HotInstance, col: number): number;
/**
 *
 */
export declare function handleChipsOverflow(columnWidth: number, chipsContainer: HTMLElement, rootDocument: Document): void;
/**
 *
 */
export declare function removeValueByKey(array: (string | Record<string, string>)[], keyToRemove: string | undefined): (string | Record<string, string>)[];
