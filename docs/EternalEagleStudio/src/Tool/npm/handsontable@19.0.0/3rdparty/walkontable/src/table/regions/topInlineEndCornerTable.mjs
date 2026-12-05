import Table from '../baseTable.mjs';
import stickyRowsTop from '../rangeQuery/stickyRowsTop.mjs';
import stickyColumnsEnd from '../rangeQuery/stickyColumnsEnd.mjs';
import { mixin } from '../../../../../helpers/object.mjs';
import { CLONE_TOP_INLINE_END_CORNER } from '../../overlay/index.mjs';
/**
 * Subclass of `Table` that provides the helper methods relevant to topInlineEndCornerOverlay
 * (in RTL mode the overlay sits on the left of the screen), implemented through mixins.
 *
 * @mixes stickyRowsTop
 * @mixes stickyColumnsEnd
 */ class TopInlineEndCornerOverlayTable extends Table {
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        super(deps, CLONE_TOP_INLINE_END_CORNER);
    }
}
mixin(TopInlineEndCornerOverlayTable, stickyRowsTop);
mixin(TopInlineEndCornerOverlayTable, stickyColumnsEnd);
export default TopInlineEndCornerOverlayTable;
