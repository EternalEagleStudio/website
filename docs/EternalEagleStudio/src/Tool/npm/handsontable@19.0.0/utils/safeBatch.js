"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "safeBatch", {
    enumerable: true,
    get: function() {
        return safeBatch;
    }
});
function safeBatch(hot, operations) {
    hot.suspendRender();
    // A listener of the execution hooks can throw from `suspendExecution` too; rendering resumes then
    // as well, and the execution is left resumed by `suspendExecution` itself.
    try {
        hot.suspendExecution();
        try {
            return operations();
        } finally{
            hot.resumeExecution();
        }
    } finally{
        hot.resumeRender();
    }
}
