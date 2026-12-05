import type { TableDeps } from '../baseTable';
import Table from '../baseTable';
/**
 * Subclass of `Table` that provides the helper methods relevant to InlineEndOverlayTable, implemented through mixins
 * (in RTL mode the overlay sits on the left of the screen).
 *
 * @mixes rowRangeQuery
 * @mixes stickyColumnsEnd
 */
declare class InlineEndOverlayTable extends Table {
    /**
     * @param {TableDeps} deps The table module dependencies.
     */
    constructor(deps: TableDeps);
}
export default InlineEndOverlayTable;
