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
    get isMaxLengthActive () {
        return _maxLengthValidator.isMaxLengthActive;
    },
    get maxLengthValidator () {
        return _maxLengthValidator.maxLengthValidator;
    },
    get withMaxLength () {
        return _maxLengthValidator.withMaxLength;
    }
});
const _maxLengthValidator = require("./maxLengthValidator");
