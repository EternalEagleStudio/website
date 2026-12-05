import { type HeaderCheckboxSummary } from '../../utils/rowScope';
/**
 * The row selection of a server-backed grid, in a form a server can apply: either "these rows" or
 * "every row except these". Returned by {@link RowSelection#getServerSelection}.
 */
export interface ServerRowSelection {
    /**
     * `true`: every row matching the current query is selected, except `toggledRowIds`.
     * `false`: only `toggledRowIds` are selected.
     */
    selectAll: boolean;
    /**
     * Row ids (as the `dataProvider.rowId` option resolves them) that differ from `selectAll`.
     */
    toggledRowIds: unknown[];
}
/**
 * Keeps a row selection by row id, with an exclusion model, so it survives page changes and
 * reloads, and a "select all" never needs the rows the server did not send.
 *
 * A row is selected when `selectAll` differs from whether its id is toggled.
 */
export declare class RowIdSelection {
    #private;
    /**
     * Checks whether the row with the id is selected.
     *
     * @param {*} rowId The row id.
     * @returns {boolean}
     */
    isSelected(rowId: unknown): boolean;
    /**
     * Selects or deselects the row with the id.
     *
     * @param {*} rowId The row id.
     * @param {boolean} selected The new state.
     */
    set(rowId: unknown, selected: boolean): void;
    /**
     * Forgets the row with the id, for a row that no longer exists (the server removed it). The row
     * neither counts as selected nor as deselected any more, under either model.
     *
     * @param {*} rowId The row id.
     */
    forget(rowId: unknown): void;
    /**
     * Selects every row, or clears the selection.
     *
     * @param {boolean} selected `true` to select every row, `false` to clear the selection.
     */
    setAll(selected: boolean): void;
    /**
     * Tells whether nothing is selected and nothing is toggled.
     *
     * @returns {boolean}
     */
    isEmpty(): boolean;
    /**
     * Summarizes the selection against the number of rows matching the query. With `selectAll`, the
     * count assumes every toggled id still matches the query; the server is the only one that knows.
     *
     * @param {number} totalRows The number of rows matching the query.
     * @returns {HeaderCheckboxSummary}
     */
    summarize(totalRows: number): HeaderCheckboxSummary;
    /**
     * Exports the selection. `toggledRowIds` lists the ids oldest first: a `Set` keeps the order they
     * were toggled in.
     *
     * @returns {ServerRowSelection}
     */
    export(): ServerRowSelection;
    /**
     * Replaces the selection.
     *
     * @param {ServerRowSelection} selection The selection to apply.
     */
    import(selection: ServerRowSelection): void;
}
