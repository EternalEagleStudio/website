import { createRecordTracker } from './recordTracker.mjs';
/**
 * Creates a tracker that keeps the physical index of each followed column current on the column index mapper's
 * `indexesInserted` and `indexesRemoved` local hooks. A column a removal takes leaves its tracked column with a
 * `null` physical column. A move, a hide, and a trim do not change physical columns, so they need nothing. The
 * shift rules are those of the row tracker, which this one reuses on the other axis.
 *
 * @param {Function} getIndexMapper Returns the column index mapper.
 * @returns {object}
 */ export function createColumnTracker(getIndexMapper) {
    const tracker = createRecordTracker(getIndexMapper);
    const wrappers = new WeakMap();
    return {
        track (physicalColumn) {
            const record = tracker.track(physicalColumn);
            let column = wrappers.get(record);
            if (column === undefined) {
                column = {
                    id: record.id,
                    record,
                    get physicalColumn () {
                        return record.physicalRow;
                    }
                };
                wrappers.set(record, column);
            }
            return column;
        },
        release (column) {
            tracker.release(column.record);
        },
        get size () {
            return tracker.size;
        }
    };
}
