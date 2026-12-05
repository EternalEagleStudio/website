/**
 * What a cell element showed after its last paint. The engine reuses TD elements by position and,
 * on a scroll, rotates the rows so an element follows its row; the stamp records which cell the
 * element painted (renderable and visual indexes, and the band identity the painter picked: the
 * overlay alone for a cell that may keep its element across a scroll, the full band for a merged
 * block's cell), under which grid-wide epoch and cell meta version, with which formatted value and
 * which renderer. A draw repaints the element only when any of these differs.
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
    get deleteCellPaintStamp () {
        return deleteCellPaintStamp;
    },
    get isSameCellPaint () {
        return isSameCellPaint;
    },
    get readCellPaintStamp () {
        return readCellPaintStamp;
    },
    get writeCellPaintStamp () {
        return writeCellPaintStamp;
    }
});
const stamps = new WeakMap();
function readCellPaintStamp(TD) {
    return stamps.get(TD);
}
function writeCellPaintStamp(TD, stamp) {
    stamps.set(TD, stamp);
}
function deleteCellPaintStamp(TD) {
    stamps.delete(TD);
}
function isSameCellPaint(previous, next) {
    return previous !== undefined && previous.renderedRow === next.renderedRow && previous.renderedColumn === next.renderedColumn && previous.visualRow === next.visualRow && previous.visualColumn === next.visualColumn && previous.band === next.band && previous.epoch === next.epoch && previous.version === next.version && previous.value === next.value && previous.renderer === next.renderer;
}
