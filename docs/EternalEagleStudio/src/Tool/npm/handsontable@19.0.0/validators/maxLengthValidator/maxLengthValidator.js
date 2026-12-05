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
        return isMaxLengthActive;
    },
    get maxLengthValidator () {
        return maxLengthValidator;
    },
    get withMaxLength () {
        return withMaxLength;
    }
});
const _mixed = require("../../helpers/mixed");
const _string = require("../../helpers/string");
const _regExpValidator = require("../regExpValidator");
function isMaxLengthActive(maxLength) {
    return typeof maxLength === 'number' && maxLength >= 0 && Number.isFinite(maxLength);
}
/**
 * Narrows a validator to a regular expression.
 *
 * @param {*} validator The validator to check.
 * @returns {boolean}
 */ function isRegExpValidator(validator) {
    return (0, _mixed.isRegExp)(validator);
}
function maxLengthValidator(value, callback) {
    const { maxLength } = this;
    callback(typeof value !== 'string' || !isMaxLengthActive(maxLength) || (0, _string.getCharacterLength)(value) <= maxLength);
}
function withMaxLength(validator) {
    if (!validator) {
        return maxLengthValidator;
    }
    const configuredValidator = isRegExpValidator(validator) ? (0, _regExpValidator.regExpValidator)(validator) : validator;
    return function(value, callback) {
        maxLengthValidator.call(this, value, (withinLimit)=>{
            if (withinLimit) {
                configuredValidator.call(this, value, callback);
            } else {
                callback(false);
            }
        });
    };
}
