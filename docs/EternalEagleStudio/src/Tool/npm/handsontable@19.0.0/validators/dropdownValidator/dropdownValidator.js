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
    get VALIDATOR_TYPE () {
        return VALIDATOR_TYPE;
    },
    get dropdownValidator () {
        return dropdownValidator;
    }
});
const _autocompleteValidator = require("../autocompleteValidator/autocompleteValidator");
const VALIDATOR_TYPE = 'dropdown';
function dropdownValidator(value, callback) {
    // Not `this.strict`. The dropdown editor writes `strict: true` only onto the cell it prepares,
    // so reading it here made a `strict: false` column strict only in the cells the user had
    // selected (DEV-2911).
    (0, _autocompleteValidator.validateAgainstSource)(this, value, callback, true);
}
dropdownValidator.VALIDATOR_TYPE = VALIDATOR_TYPE;
