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
    get autocompleteValidator () {
        return autocompleteValidator;
    },
    get validateAgainstSource () {
        return validateAgainstSource;
    }
});
const _object = require("../../helpers/object");
const _cellSource = require("../../utils/cellSource");
const VALIDATOR_TYPE = 'autocomplete';
function autocompleteValidator(value, callback) {
    validateAgainstSource(this, value, callback, !!this.strict);
}
autocompleteValidator.VALIDATOR_TYPE = VALIDATOR_TYPE;
function validateAgainstSource(cellProperties, value, callback, strict) {
    // The shared guard, not a local copy. A fourth definition of "what is a key/value entry" lived
    // here and it is the same rule the setter and the editor resolve labels with - drift between them
    // is what let a pasted label reach this validator as a bare string (DEV-57).
    const isNullOrUndefined = (val)=>{
        if ((0, _cellSource.isKeyValueEntry)(val)) {
            return isNullOrUndefined(val.key) && isNullOrUndefined(val.value);
        }
        return val === null || val === undefined;
    };
    let valueToValidate = value;
    if (isNullOrUndefined(valueToValidate)) {
        valueToValidate = '';
    }
    if (valueToValidate === '') {
        callback(!!cellProperties.allowEmpty);
        return;
    }
    if (strict && cellProperties.source) {
        if (typeof cellProperties.source === 'function') {
            // The `source` option declares its query parameter as `string`; the validator forwards the
            // raw cell value unchanged (a number stays a number), matching the long-standing runtime
            // behavior, so the value is cast rather than coerced.
            cellProperties.source(valueToValidate, process(valueToValidate, callback));
        } else {
            process(valueToValidate, callback)(cellProperties.source);
        }
    } else {
        callback(true);
    }
}
/**
 * Function responsible for validation of autocomplete value.
 *
 * @param {*} value Value of edited cell.
 * @param {Function} callback Callback called with validation result.
 * @returns {Function}
 */ function process(value, callback) {
    const originalVal = value;
    return function(source) {
        let found = false;
        for(let s = 0, slen = source.length; s < slen; s++){
            if ((0, _object.isObjectEqual)(originalVal, source[s])) {
                found = true; // perfect match
                break;
            }
        }
        callback(found);
    };
}
