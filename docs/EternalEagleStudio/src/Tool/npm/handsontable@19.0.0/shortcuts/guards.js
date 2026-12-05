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
    get canAccessCellContent () {
        return canAccessCellContent;
    },
    get canNavigateGrid () {
        return canNavigateGrid;
    },
    get hasRenderedCells () {
        return hasRenderedCells;
    },
    get isGridBodyCovered () {
        return isGridBodyCovered;
    },
    get keepCoveredCellsUnselectable () {
        return keepCoveredCellsUnselectable;
    }
});
const _rootInstance = require("../utils/rootInstance");
function hasRenderedCells(hot) {
    return hot.countRenderedRows() > 0 && hot.countRenderedCols() > 0;
}
function isGridBodyCovered(hot) {
    if (!(0, _rootInstance.isRootInstance)(hot)) {
        return false;
    }
    return hot.getFocusScopeManager().isGridBodyCovered();
}
function canAccessCellContent(hot) {
    return hasRenderedCells(hot) && !isGridBodyCovered(hot);
}
function canNavigateGrid(hot) {
    const { navigableHeaders } = hot.getSettings();
    if (isGridBodyCovered(hot)) {
        return navigableHeaders === true && hot.getSelectedRangeActive()?.highlight.isHeader() === true;
    }
    return navigableHeaders === true || hasRenderedCells(hot);
}
function keepCoveredCellsUnselectable(hot, commands) {
    const guarded = {};
    Object.keys(commands).forEach((name)=>{
        const run = commands[name];
        guarded[name] = (...args)=>{
            const highlight = isGridBodyCovered(hot) ? hot.getSelectedRangeActive()?.highlight : undefined;
            if (highlight?.isHeader() !== true) {
                return run(...args);
            }
            // Read before the command runs - the move mutates the very coords object read here.
            const { row, col } = highlight;
            const result = run(...args);
            if (typeof row === 'number' && typeof col === 'number' && hot.getSelectedRangeActive()?.highlight.isHeader() === false) {
                hot.selectCell(row, col);
            }
            return result;
        };
    });
    return guarded;
}
