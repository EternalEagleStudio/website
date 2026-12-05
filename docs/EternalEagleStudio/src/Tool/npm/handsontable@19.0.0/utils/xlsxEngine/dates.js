/**
 * Milliseconds in one day, the unit a millisecond timestamp is divided by to become a whole-day
 * offset — and therefore the unit every conversion between a `Date` and an Excel serial goes
 * through.
 *
 * Declared here rather than in `helpers/dateTime.ts`: `src/index.ts` copies every export of that
 * module onto `Handsontable.helper`, and an xlsx serial constant does not belong there. The
 * Formulas plugin imports it from here too; this module imports nothing, so that pulls in no
 * engine code.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
function _export(target, all) {
    for(var name in all)Object.defineProperty(target, name, {
        enumerable: true,
        get: Object.getOwnPropertyDescriptor(all, name).get
    });
}
_export(exports, {
    get EXCEL_EPOCH_OFFSET () {
        return EXCEL_EPOCH_OFFSET;
    },
    get EXCEL_EPOCH_UTC () {
        return EXCEL_EPOCH_UTC;
    },
    get MS_PER_DAY () {
        return MS_PER_DAY;
    }
});
const MS_PER_DAY = 86400000;
const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);
const EXCEL_EPOCH_OFFSET = 25569;
