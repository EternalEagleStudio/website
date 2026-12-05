/**
 * Wraps a regular expression in a validator function.
 *
 * @private
 * @param {RegExp} expression The regular expression that a valid value must match.
 * @returns {Function} The validator function.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "regExpValidator", {
    enumerable: true,
    get: function() {
        return regExpValidator;
    }
});
function regExpValidator(expression) {
    return function(cellValue, validatorCallback) {
        // Global (`g`) and sticky (`y`) flags make `RegExp#test` stateful through
        // `lastIndex`. Reset before every cell so repeated `validateCells()` runs
        // (and cells that share one pattern) get a stable result (DEV-110).
        expression.lastIndex = 0;
        validatorCallback(expression.test(cellValue));
    };
}
