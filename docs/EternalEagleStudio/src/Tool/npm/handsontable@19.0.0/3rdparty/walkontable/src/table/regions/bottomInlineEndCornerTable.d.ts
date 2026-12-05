import type { TableDeps } from '../baseTable';
import Table from '../baseTable';
/**
 * Subclass of `Table` that provides the helper methods relevant to bottomInlineEndCornerOverlay
 * (in RTL mode the overlay sits on the left of the screen), implemented through mixins.
 *
 * @mixes stickyRowsBottom
 * @mixes stickyColumnsEnd
 */
declare class BottomInlineEndCornerOverlayTable extends Table {
    /**
     * @param {TableDeps} deps The table module dependencies.
     */
    constructor(deps: TableDeps);
}
export default BottomInlineEndCornerOverlayTable;
