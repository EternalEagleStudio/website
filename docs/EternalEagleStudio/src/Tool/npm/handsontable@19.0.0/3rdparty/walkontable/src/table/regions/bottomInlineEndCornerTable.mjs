import Table from '../baseTable.mjs';
import stickyRowsBottom from '../rangeQuery/stickyRowsBottom.mjs';
import stickyColumnsEnd from '../rangeQuery/stickyColumnsEnd.mjs';
import { mixin } from '../../../../../helpers/object.mjs';
import { CLONE_BOTTOM_INLINE_END_CORNER } from '../../overlay/index.mjs';
/**
 * Subclass of `Table` that provides the helper methods relevant to bottomInlineEndCornerOverlay
 * (in RTL mode the overlay sits on the left of the screen), implemented through mixins.
 *
 * @mixes stickyRowsBottom
 * @mixes stickyColumnsEnd
 */ class BottomInlineEndCornerOverlayTable extends Table {
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        super(deps, CLONE_BOTTOM_INLINE_END_CORNER);
    }
}
mixin(BottomInlineEndCornerOverlayTable, stickyRowsBottom);
mixin(BottomInlineEndCornerOverlayTable, stickyColumnsEnd);
export default BottomInlineEndCornerOverlayTable;
