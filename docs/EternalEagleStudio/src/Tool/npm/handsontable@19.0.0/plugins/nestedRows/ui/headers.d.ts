import type { HotInstance } from '../../../core/types';
import type { NestedRows } from '../nestedRows';
import BaseUI from './_base';
import type { RowSetPosition } from '../data/dataManager';
/**
 * Minimal interface for DataManager methods used by HeadersUI.
 */
interface NestedRowsDataManager {
    getDataObject(rowIndex: number): Record<string, unknown> | null;
    getRowLevel(rowIndex: number): number;
    getRowSetPosition(rowIndex: number): RowSetPosition | null;
    hasChildren(rowObject: Record<string, unknown>): boolean;
    cache: {
        levelCount: number;
    };
}
/**
 * Minimal interface for CollapsingUI methods used by HeadersUI.
 */
interface NestedRowsCollapsingUI {
    areChildrenCollapsed(rowIndex: number): boolean;
}
/**
 * Class responsible for the UI in the Nested Rows' row headers.
 *
 * @private
 * @class HeadersUI
 * @augments BaseUI
 */
declare class HeadersUI extends BaseUI {
    #private;
    /**
     * Reference to the DataManager instance connected with the Nested Rows plugin.
     *
     * @type {object}
     */
    dataManager: NestedRowsDataManager | null;
    /**
     * Reference to the CollapsingUI instance connected with the Nested Rows plugin.
     *
     * @type {object}
     */
    collapsingUI: NestedRowsCollapsingUI | null;
    /**
     * Cache for the row headers width.
     *
     * @type {null|number}
     */
    rowHeaderWidthCache: number | null;
    /**
     * CSS classes used in the row headers.
     *
     * @type {object}
     */
    static get CSS_CLASSES(): {
        indicatorContainer: string;
        parent: string;
        indicator: string;
        emptyIndicator: string;
        button: string;
        expandButton: string;
        collapseButton: string;
    };
    /**
     * Initializes the headers UI component and sets up the data manager reference used to determine nesting levels for each row header.
     */
    constructor(nestedRowsPlugin: NestedRows, hotInstance: HotInstance);
    /**
     * Append nesting indicators and buttons to the row headers.
     *
     * @private
     * @param {number} row Row index.
     * @param {HTMLElement} TH TH 3element.
     */
    appendLevelIndicators(row: number, TH: HTMLTableCellElement): void;
    /**
     * Writes the treegrid row attributes (`aria-level`, `aria-posinset` and `aria-setsize`) on the
     * `TR` that holds the row header.
     *
     * They go on the row because none of them is supported on a `rowheader`. `aria-expanded` stays on
     * the header alone: the WAI-ARIA treegrid pattern puts it on the row or on a cell of the row, and
     * the header is the cell that takes the keyboard focus, so a second copy on the row would only be
     * read twice. A row is painted in the master table and in every overlay that covers it, and each
     * copy gets the same attributes.
     *
     * @private
     * @param {HTMLTableCellElement} TH Row header element.
     * @param {number|null} physicalRow Physical row index, or `null` to only clear the attributes.
     */
    updateRowAttributes(TH: HTMLTableCellElement, physicalRow: number | null): void;
    /**
     * Removes the treegrid row attributes from every row this instance has rendered.
     *
     * Walks the `TR` elements, not the row headers: the attributes are written from
     * `afterGetRowHeader`, which stops firing once `rowHeaders` is switched off, and Walkontable keeps
     * recycling the `TR` elements that still carry them.
     *
     * @private
     */
    removeRenderedRowAttributes(): void;
    /**
     * Removes the nesting-level indicator nodes (the collapse/expand button and the indent spacers)
     * appended to a row header's inner container. Only direct children of that container are taken,
     * which is where `appendLevelIndicators()` puts them; a deeper node with a matching class belongs
     * to someone else's markup.
     *
     * @private
     * @param {HTMLTableCellElement} TH TH element.
     */
    removeLevelIndicators(TH: HTMLTableCellElement): void;
    /**
     * Removes the nesting-level indicators from every row header this instance has rendered.
     *
     * Walks the DOM rather than resolving coordinates. A row header is painted in the master table and
     * in every overlay that covers its row - up to four copies for a frozen row - and `getCell()` can
     * name only two of them. The walk also has to work with no grid state at all: the plugin disables
     * itself from `beforeLoadData` on invalid data, which at construction fires before the view exists
     * and on a later `loadData()` fires after `replaceData()` destroyed the previous DataMap, so
     * anything that reaches `countRows()` - `getCell()` does, through the `fixedRowsTop` setting -
     * throws there.
     *
     * Only the headers of this instance are taken, never those of a grid rendered inside a cell.
     *
     * @private
     */
    removeRenderedLevelIndicators(): void;
    /**
     * Update the row header width according to number of levels in the dataset.
     *
     * @private
     * @param {number} deepestLevel Cached deepest level of nesting.
     * @param {boolean} [shouldRender=true] `false` only sizes the header, for a caller the Core is
     * about to render anyway - `updatePlugin()` runs on every `updateSettings()` carrying the
     * `nestedRows` key, which in React is every re-render, and a render here would double each one.
     */
    updateRowHeaderWidth(deepestLevel?: unknown, shouldRender?: boolean): void;
}
export default HeadersUI;
