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
    get getWaitingEditorSaveChangeSets () {
        return getWaitingEditorSaveChangeSets;
    },
    get markEditorSaveChangeSets () {
        return markEditorSaveChangeSets;
    }
});
/**
 * The change sets an editor save made, per grid. A set is the array core lists in `_getWaitingChangeSets()`
 * while its validators run, so membership is by identity. Weak on both levels: a set core has written or
 * dropped, or a destroyed grid, leaves nothing behind.
 */ const editorSaveChangeSets = new WeakMap();
function markEditorSaveChangeSets(hot, save) {
    const waitingBefore = new Set(hot._getWaitingChangeSets().map(({ changes })=>changes));
    save();
    if (hot.isDestroyed) {
        return [];
    }
    const madeBySave = hot._getWaitingChangeSets().map(({ changes })=>changes).filter((changes)=>!waitingBefore.has(changes));
    madeBySave.forEach((changes)=>{
        let sets = editorSaveChangeSets.get(hot);
        if (!sets) {
            sets = new WeakSet();
            editorSaveChangeSets.set(hot, sets);
        }
        sets.add(changes);
    });
    return madeBySave;
}
function getWaitingEditorSaveChangeSets(hot) {
    const sets = editorSaveChangeSets.get(hot);
    if (!sets) {
        return [];
    }
    return hot._getWaitingChangeSets().map(({ changes })=>changes).filter((changes)=>sets.has(changes));
}
