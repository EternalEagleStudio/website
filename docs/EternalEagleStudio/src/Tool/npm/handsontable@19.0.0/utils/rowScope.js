/**
 * Which rows the "select all" checkbox acts on.
 *
 * - `'all'` - every row of the dataset, including the rows the Filters plugin filtered out.
 * - `'filtered'` - the rows that pass the active filters, on every page.
 * - `'currentPage'` - the rows of the page the Pagination plugin shows.
 */ "use strict";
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
    get collectRowsInScope () {
        return collectRowsInScope;
    },
    get computeHeaderCheckboxState () {
        return computeHeaderCheckboxState;
    },
    get isSelectAllScope () {
        return isSelectAllScope;
    },
    get resolveHeaderToggleTarget () {
        return resolveHeaderToggleTarget;
    },
    get summarizeHeaderCheckbox () {
        return summarizeHeaderCheckbox;
    }
});
function isSelectAllScope(value) {
    return value === 'all' || value === 'filtered' || value === 'currentPage';
}
function collectRowsInScope(host, scope) {
    const rows = [];
    const pushIfInScope = (physicalRow)=>{
        if (physicalRow === null || host.isExcludedByTrimRows(physicalRow) || host.isExcludedByHiddenRows(physicalRow) || !host.isRowSelectable(physicalRow)) {
            return;
        }
        rows.push(physicalRow);
    };
    if (scope === 'all') {
        const physicalRowsCount = host.countPhysicalRows();
        for(let physicalRow = 0; physicalRow < physicalRowsCount; physicalRow++){
            pushIfInScope(physicalRow);
        }
        return rows;
    }
    let first = 0;
    let last = host.countVisualRows() - 1;
    const pageRange = scope === 'currentPage' ? host.getCurrentPageRange() : null;
    if (pageRange) {
        [first, last] = pageRange;
    }
    for(let visualRow = first; visualRow <= last && visualRow >= 0; visualRow++){
        pushIfInScope(host.toPhysicalRow(visualRow));
    }
    return rows;
}
function computeHeaderCheckboxState(rowsInScope, isSelected) {
    const total = rowsInScope.length;
    let selected = 0;
    for(let i = 0; i < total; i++){
        if (isSelected(rowsInScope[i])) {
            selected += 1;
        }
    }
    return summarizeHeaderCheckbox(selected, total);
}
function summarizeHeaderCheckbox(selected, total) {
    let state = 'mixed';
    if (total === 0) {
        state = 'disabled';
    } else if (selected === 0) {
        state = 'unchecked';
    } else if (selected === total) {
        state = 'checked';
    }
    return {
        state,
        selected,
        total
    };
}
function resolveHeaderToggleTarget(state) {
    if (state === 'disabled') {
        return null;
    }
    return state !== 'checked';
}
