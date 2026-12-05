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
const _checkboxColumn = require("../../../utils/checkboxColumn");
function valueSetter(newValue, row, column, cellMeta, source) {
    // An `UndoRedo.*` write restores the old value verbatim (the rule in `utils/valueAccessors.ts`):
    // remapping it would store a value the cell never held, such as `false` for a loaded `'False'`.
    if (typeof source === 'string' && source.startsWith('UndoRedo.')) {
        return newValue;
    }
    // The transient read keeps a bulk write over a checkbox column from permanently materializing
    // one meta object per written cell - the setter runs per change and only reads the templates.
    const meta = this.getCellMetaTransient(row, column);
    const state = (0, _checkboxColumn.matchCheckboxTemplate)(newValue, meta);
    if (state === null) {
        return newValue;
    }
    const templates = (0, _checkboxColumn.getCheckboxTemplates)(meta);
    return state === 'checked' ? templates.checked : templates.unchecked;
}
