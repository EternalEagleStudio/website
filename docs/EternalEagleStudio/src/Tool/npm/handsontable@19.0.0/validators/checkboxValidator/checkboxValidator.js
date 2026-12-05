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
    get checkboxValidator () {
        return checkboxValidator;
    }
});
const _mixed = require("../../helpers/mixed");
const _checkboxColumn = require("../../utils/checkboxColumn");
const VALIDATOR_TYPE = 'checkbox';
function checkboxValidator(value, callback) {
    // The templates come first: a template may itself be empty (`uncheckedTemplate: ''`), and the
    // value it stands for is valid whatever `allowEmpty` says.
    if ((0, _checkboxColumn.matchCheckboxTemplate)(value, this) !== null) {
        callback(true);
        return;
    }
    callback((0, _mixed.isEmpty)(value) && this.allowEmpty !== false);
}
checkboxValidator.VALIDATOR_TYPE = VALIDATOR_TYPE;
