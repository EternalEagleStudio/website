"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "toSingleLine", {
    enumerable: true,
    get: function() {
        return toSingleLine;
    }
});
const _array = require("../helpers/array");
function toSingleLine(strings, ...expressions) {
    const result = (0, _array.arrayReduce)(Array.from(strings), (previousValue, currentValue, index)=>{
        const valueWithoutWhiteSpaces = currentValue.replace(/\r?\n\s*/g, '');
        const expression = expressions[index];
        // A row or column index of 0 is a value to print; `null`, `undefined` and `false` print nothing.
        const expressionForIndex = expression || expression === 0 ? expression : '';
        return previousValue + valueWithoutWhiteSpaces + expressionForIndex;
    }, '');
    return result.trim();
}
