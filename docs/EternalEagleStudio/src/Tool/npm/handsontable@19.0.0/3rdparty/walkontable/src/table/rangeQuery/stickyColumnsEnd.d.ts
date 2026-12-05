import type Table from '../baseTable';
/**
 * Mixin for the subclasses of `Table` with implementations of
 * helper methods that are related to columns.
 * This mixin is meant to be applied in the subclasses of `Table`
 * that use sticky rendering of the last columns in the horizontal axis (`fixedColumnsEnd`).
 *
 * It is the column counterpart of `stickyRowsBottom`: the rendered columns are the LAST ones, so the
 * source index of the first rendered column is `totalColumns - renderedColumnsCount`. Row headers belong
 * to the inline-start tables only, so this mixin renders none.
 *
 * @type {object}
 */
declare const stickyColumnsEnd: {
    /**
     * Get the source index of the first rendered column. If no columns are rendered, returns an error code: -1.
     *
     * @returns {number}
     * @this Table
     */
    getFirstRenderedColumn(this: Table): number;
    /**
     * Get the source index of the first column fully visible in the viewport. If no columns are fully visible, returns an error code: -1.
     * Assumes that all rendered columns are fully visible.
     *
     * @returns {number}
     * @this Table
     */
    getFirstVisibleColumn(this: Table): number;
    /**
     * Get the source index of the first column partially visible in the viewport. If no columns are partially visible, returns an error code: -1.
     * Assumes that all rendered columns are fully visible.
     *
     * @returns {number}
     * @this Table
     */
    getFirstPartiallyVisibleColumn(this: Table): number;
    /**
     * Get the source index of the last rendered column. If no columns are rendered, returns an error code: -1.
     *
     * @returns {number}
     * @this Table
     */
    getLastRenderedColumn(this: Table): number;
    /**
     * Get the source index of the last column fully visible in the viewport. If no columns are fully visible, returns an error code: -1.
     * Assumes that all rendered columns are fully visible.
     *
     * @returns {number}
     * @this Table
     */
    getLastVisibleColumn(this: Table): number;
    /**
     * Get the source index of the last column partially visible in the viewport. If no columns are partially visible, returns an error code: -1.
     * Assumes that all rendered columns are fully visible.
     *
     * @returns {number}
     * @this Table
     */
    getLastPartiallyVisibleColumn(this: Table): number;
    /**
     * Get the number of rendered columns. The setting is already clamped against `fixedColumnsStart`
     * by `Settings#getSetting`.
     *
     * @returns {number}
     * @this Table
     */
    getRenderedColumnsCount(this: Table): number;
    /**
     * Get the number of fully visible columns in the viewport.
     * Assumes that all rendered columns are fully visible.
     *
     * @returns {number}
     * @this Table
     */
    getVisibleColumnsCount(this: Table): number;
    /**
     * Get the number of rendered row headers. Row headers belong to the inline-start tables only.
     *
     * @returns {number}
     * @this Table
     */
    getRowHeadersCount(this: Table): number;
};
export default stickyColumnsEnd;
