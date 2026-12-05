"use strict";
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
    get MOVABLE_META_KEYS () {
        return MOVABLE_META_KEYS;
    },
    get collectMovableMeta () {
        return collectMovableMeta;
    }
});
const _object = require("../helpers/object");
const _rendererClassNames = require("../helpers/rendererClassNames");
const MOVABLE_META_KEYS = [
    'className'
];
function collectMovableMeta(hot, fromRow, fromCol, toRow, toCol, forClearing = false) {
    const entries = [];
    for(let row = fromRow; row <= toRow; row++){
        for(let col = fromCol; col <= toCol; col++){
            // Transient: only the movable keys are copied out below and the meta object is discarded, so
            // materializing one per visited cell would retain memory the viewport cannot evict.
            const cellMeta = hot.getCellMetaTransient(row, col);
            let meta = null;
            for (const key of MOVABLE_META_KEYS){
                if ((0, _object.hasOwnProperty)(cellMeta, key)) {
                    // A moved `className` leaves the class names a renderer appended behind: the destination
                    // is drawn by its own renderer, and a copy would hand them over as the user's own.
                    const value = key === 'className' && !forClearing ? (0, _rendererClassNames.stripRendererClassNames)(cellMeta, cellMeta[key]) : cellMeta[key];
                    // A value that held only renderer class names has nothing of the user's to move. An empty
                    // value the user set is still moved.
                    if (value === '' && cellMeta[key] !== '') {
                        continue; // eslint-disable-line no-continue
                    }
                    meta = meta ?? {};
                    meta[key] = value;
                }
            }
            if (meta !== null) {
                entries.push({
                    row,
                    col,
                    meta
                });
            }
        }
    }
    return entries;
}
