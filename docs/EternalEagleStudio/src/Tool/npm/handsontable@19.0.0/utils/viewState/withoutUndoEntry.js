"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "withoutUndoEntry", {
    enumerable: true,
    get: function() {
        return withoutUndoEntry;
    }
});
function withoutUndoEntry(hot, operation) {
    const undoRedo = hot.getPlugin('undoRedo');
    return hot._getOperationScope().suppress(()=>{
        if (!undoRedo?.enabled || undoRedo.ignoreNewActions) {
            return operation();
        }
        undoRedo.ignoreNewActions = true;
        try {
            return operation();
        } finally{
            undoRedo.ignoreNewActions = false;
        }
    });
}
