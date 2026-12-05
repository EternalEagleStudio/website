"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "valueSetter", {
    enumerable: true,
    get: function() {
        return valueSetter;
    }
});
const _mixed = require("../../../helpers/mixed");
const _cellSource = require("../../../utils/cellSource");
function valueSetter(newValue, row, column, cellMeta, source) {
    if ((0, _cellSource.isKeyValueEntry)(newValue)) {
        return newValue;
    }
    // A write with an `UndoRedo.*` source restores what the cell held before, verbatim – the rule
    // `utils/valueAccessors.ts` states, and honors for `emptyValue`. Resolving it here wrapped a restored
    // plain label as `{ key: <label>, value: <label> }`, a fabricated pair that a `strict` column then
    // rejected, so neither branch below may run on that path. The UndoRedo plugin's own undo and redo
    // no longer call the setter at all; this covers a caller that writes with that source itself.
    if (typeof source === 'string' && source.startsWith('UndoRedo.')) {
        return newValue;
    }
    // An emptied cell has to stay empty: resolving it would let a source entry carrying an empty
    // label stand in for "no value", which `allowEmpty` and the validator's own empty check read
    // differently. And a source with no key/value entries has nothing to resolve to, so it must not
    // pay for the scan - that is the common configuration, and `hasKeyValueChoices()` answers it
    // without touching a single character of any label.
    if (!(0, _mixed.isEmpty)(newValue) && (0, _cellSource.hasKeyValueChoices)(cellMeta?.source)) {
        const matchedChoice = (0, _cellSource.findChoiceByDisplayedValue)(cellMeta?.source, newValue, cellMeta?.allowHtml === true, cellMeta?.sourceLabel);
        if ((0, _cellSource.isKeyValueEntry)(matchedChoice)) {
            return matchedChoice;
        }
    }
    const sourceDataAtCell = this.getSourceDataAtCell(this.toPhysicalRow(row), this.toPhysicalColumn(column));
    // The same `isEmpty` gate as above, for the same reason. Clearing a cell that held an entry used
    // to wrap the blank as `{ key: null, value: null }`, which is an object rather than an empty cell:
    // `getSourceData()` handed it back for a cell the user had emptied, and `emptyValue` never ran at
    // all, because `utils/valueAccessors.ts` applies that only to an `''` this setter returns.
    if (!(0, _mixed.isEmpty)(newValue) && (0, _cellSource.isKeyValueEntry)(sourceDataAtCell)) {
        return {
            key: newValue,
            value: newValue
        };
    }
    return newValue;
}
