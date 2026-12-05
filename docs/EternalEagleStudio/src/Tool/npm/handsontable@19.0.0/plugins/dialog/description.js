"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "isSameDialogDescription", {
    enumerable: true,
    get: function() {
        return isSameDialogDescription;
    }
});
const _object = require("../../helpers/object");
function isSameDialogDescription(first, second) {
    if (first === second) {
        return true;
    }
    if (Array.isArray(first) && Array.isArray(second)) {
        return first.length === second.length && first.every((value, index)=>isSameDialogDescription(value, second[index]));
    }
    if ((0, _object.isPlainObject)(first) && (0, _object.isPlainObject)(second)) {
        const firstKeys = Object.keys(first);
        return firstKeys.length === Object.keys(second).length && firstKeys.every((key)=>key in second && isSameDialogDescription(first[key], second[key]));
    }
    return false;
}
