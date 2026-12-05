"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "valueGetter", {
    enumerable: true,
    get: function() {
        return valueGetter;
    }
});
const _object = require("../../../helpers/object");
const _cellSource = require("../../../utils/cellSource");
function valueGetter(value, row, column, cellMeta) {
    // Deliberately looser than `isKeyValueEntry()`: an entry carrying only `value` still renders as
    // that value, which is behavior this accessor has always had. The write path is stricter - it
    // resolves a label only against an entry that also carries a `key` - so a `{ value }`-only source
    // renders its label but stores it as a bare string. Aligning the two is a behavior change on an
    // undocumented source shape, so it is left alone here rather than made stricter (DEV-57 review).
    return (0, _object.isPlainObject)(value) && value.value !== undefined ? (0, _cellSource.getChoiceLabel)(value.value, cellMeta?.sourceLabel) : value;
}
