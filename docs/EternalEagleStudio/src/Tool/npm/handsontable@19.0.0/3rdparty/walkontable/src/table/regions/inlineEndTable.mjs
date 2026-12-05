import Table from '../baseTable.mjs';
import { rowRangeQuery } from '../rangeQuery/virtualRange.mjs';
import stickyColumnsEnd from '../rangeQuery/stickyColumnsEnd.mjs';
import { mixin } from '../../../../../helpers/object.mjs';
import { CLONE_INLINE_END } from '../../overlay/index.mjs';
/**
 * Subclass of `Table` that provides the helper methods relevant to InlineEndOverlayTable, implemented through mixins
 * (in RTL mode the overlay sits on the left of the screen).
 *
 * @mixes rowRangeQuery
 * @mixes stickyColumnsEnd
 */ class InlineEndOverlayTable extends Table {
    /**
   * @param {TableDeps} deps The table module dependencies.
   */ constructor(deps){
        super(deps, CLONE_INLINE_END);
    }
}
mixin(InlineEndOverlayTable, rowRangeQuery);
mixin(InlineEndOverlayTable, stickyColumnsEnd);
export default InlineEndOverlayTable;
