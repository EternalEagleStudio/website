"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "resolveRowHeaderWidths", {
    enumerable: true,
    get: function() {
        return resolveRowHeaderWidths;
    }
});
function resolveRowHeaderWidths(wtSettings) {
    const levels = wtSettings.getSetting('rowHeaders').length;
    if (levels === 0) {
        return [];
    }
    const setting = wtSettings.getSetting('rowHeaderWidth');
    const answer = wtSettings.getSetting('onModifyRowHeaderWidth', setting) ?? setting;
    const defaultColumnWidth = wtSettings.getSetting('defaultColumnWidth');
    const widths = new Array(levels);
    for(let level = 0; level < levels; level++){
        const width = Array.isArray(answer) ? answer[level] : answer;
        widths[level] = typeof width === 'number' && Number.isFinite(width) ? width : defaultColumnWidth;
    }
    return widths;
}
