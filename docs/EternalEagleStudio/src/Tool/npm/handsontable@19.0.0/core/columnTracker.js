"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "createColumnTracker", {
    enumerable: true,
    get: function() {
        return createColumnTracker;
    }
});
const _recordTracker = require("./recordTracker");
function createColumnTracker(getIndexMapper) {
    const tracker = (0, _recordTracker.createRecordTracker)(getIndexMapper);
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
