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
    get MENU_ITEM_MIXED () {
        return MENU_ITEM_MIXED;
    },
    get align () {
        return align;
    },
    get checkSelectionConsistency () {
        return checkSelectionConsistency;
    },
    get getAlignmentClassNames () {
        return getAlignmentClassNames;
    },
    get getAlignmentClasses () {
        return getAlignmentClasses;
    },
    get getAlignmentComparatorByClass () {
        return getAlignmentComparatorByClass;
    },
    get getDocumentOffsetByElement () {
        return getDocumentOffsetByElement;
    },
    get getReadOnlyStates () {
        return getReadOnlyStates;
    },
    get getSelectionCheckState () {
        return getSelectionCheckState;
    },
    get markLabelAsSelected () {
        return markLabelAsSelected;
    },
    get prepareHorizontalAlignClass () {
        return prepareHorizontalAlignClass;
    },
    get prepareVerticalAlignClass () {
        return prepareVerticalAlignClass;
    }
});
const _array = require("../../helpers/array");
const _element = require("../../helpers/dom/element");
const VERTICAL_ALIGNMENT_CLASS_NAMES = [
    'htTop',
    'htMiddle',
    'htBottom'
];
const HORIZONTAL_ALIGNMENT_CLASS_NAMES = [
    'htLeft',
    'htCenter',
    'htRight',
    'htJustify'
];
const MENU_ITEM_MIXED = 'mixed';
/**
 * Swaps the alignment class of one axis, leaving every other class name untouched.
 *
 * The class name is compared token by token. Matching substrings is not enough – it both destroys
 * custom classes that merely contain an alignment name (`htTopBar`) and, once a token is cut out of
 * the middle of the string, glues its two neighbors together (#7122).
 *
 * Every class name of the axis is dropped, including the one being applied. Returning early when the
 * picked alignment is already there would leave a competing class name of the same axis in place.
 *
 * @param {string|string[]|undefined} className The full element class name to process.
 * @param {string} alignment The alignment class name to apply.
 * @param {string[]} axisClassNames The alignment class names of the axis being changed.
 * @returns {string}
 */ function prepareAlignClass(className, alignment, axisClassNames) {
    const classNames = (0, _element.normalizeClassNames)(className).filter((name)=>name !== alignment && !axisClassNames.includes(name));
    return [
        ...classNames,
        alignment
    ].join(' ');
}
function prepareVerticalAlignClass(className, alignment) {
    return prepareAlignClass(className, alignment, VERTICAL_ALIGNMENT_CLASS_NAMES);
}
function prepareHorizontalAlignClass(className, alignment) {
    return prepareAlignClass(className, alignment, HORIZONTAL_ALIGNMENT_CLASS_NAMES);
}
function getAlignmentClassNames(className) {
    const alignmentClassNames = (0, _element.normalizeClassNames)(className).filter((name)=>HORIZONTAL_ALIGNMENT_CLASS_NAMES.includes(name) || VERTICAL_ALIGNMENT_CLASS_NAMES.includes(name));
    return alignmentClassNames.length > 0 ? alignmentClassNames.join(' ') : undefined;
}
function getAlignmentClasses(ranges, callback) {
    const classes = {};
    (0, _array.arrayEach)(ranges, (range)=>{
        range.forAll((row, col)=>{
            // Alignment classes should only collected within cell ranges. We skip header coordinates.
            if (row >= 0 && col >= 0) {
                if (!classes[row]) {
                    classes[row] = [];
                }
                classes[row][col] = callback(row, col);
            }
        });
    });
    return classes;
}
function getReadOnlyStates(ranges, callback) {
    const states = {};
    (0, _array.arrayEach)(ranges, (range)=>{
        range.forAll((row, col)=>{
            // Read-only states should only be collected within cell ranges. We skip header coordinates.
            if (row >= 0 && col >= 0) {
                if (!states[row]) {
                    states[row] = [];
                }
                states[row][col] = callback(row, col);
            }
        });
    });
    return states;
}
function align(ranges, type, alignment, cellDescriptor, propertySetter) {
    (0, _array.arrayEach)(ranges, (range)=>{
        range.forAll((row, col)=>{
            // Alignment classes should only collected within cell ranges. We skip header coordinates.
            if (row >= 0 && col >= 0) {
                applyAlignClassName(row, col, type, alignment, cellDescriptor, propertySetter);
            }
        });
    });
}
/**
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @param {string} type The type of the alignment axis ('horizontal' or 'vertical').
 * @param {string} alignment CSS class name to add.
 * @param {Function} cellDescriptor The function which fetches the cell meta object based in passed coordinates.
 * @param {Function} propertySetter The function which contains logic for added/removed alignment.
 */ function applyAlignClassName(row, col, type, alignment, cellDescriptor, propertySetter) {
    const { className: currentClassName } = cellDescriptor(row, col);
    const className = type === 'vertical' ? prepareVerticalAlignClass(currentClassName, alignment) : prepareHorizontalAlignClass(currentClassName, alignment);
    propertySetter(row, col, 'className', className);
}
function getSelectionCheckState(ranges, comparator) {
    let seenMatch = false;
    let seenMiss = false;
    if (Array.isArray(ranges)) {
        (0, _array.arrayEach)(ranges, (range)=>{
            range.forAll((row, col)=>{
                // Only cell ranges carry the meta a comparator reads. Header coordinates are skipped, as
                // they are in `checkSelectionConsistency()`, so a column selection is judged by its cells.
                if (row < 0 || col < 0) {
                    return;
                }
                const matches = comparator(row, col);
                if (matches === null) {
                    return;
                }
                if (matches) {
                    seenMatch = true;
                } else {
                    seenMiss = true;
                }
                if (seenMatch && seenMiss) {
                    return false;
                }
            });
            return !(seenMatch && seenMiss);
        });
    }
    if (seenMatch && seenMiss) {
        return MENU_ITEM_MIXED;
    }
    return seenMatch;
}
function checkSelectionConsistency(ranges, comparator) {
    let result = false;
    if (Array.isArray(ranges)) {
        (0, _array.arrayEach)(ranges, (range)=>{
            range.forAll((row, col)=>{
                // Selection consistency should only check within cell ranges. We skip header coordinates.
                if (row >= 0 && col >= 0 && comparator(row, col)) {
                    result = true;
                    return false;
                }
            });
            // `arrayEach` stops the moment a callback returns exactly `false`. A range with no match
            // must return anything else so the NEXT range still gets a chance - returning `result`
            // (`false` while nothing has matched yet) stopped the whole search after the FIRST range
            // that came up empty, so a match sitting in a later range (a multi-layer selection, e.g. a
            // Ctrl+click) was never found (DEV-136, reported by Bugbot). Only stop once a match is
            // actually found, which `!result` expresses: `false` (stop) once `result` is `true`.
            return !result;
        });
    }
    return result;
}
function getDocumentOffsetByElement(elementToCheck, baseDocument) {
    const offset = {
        top: 0,
        left: 0
    };
    if (baseDocument !== elementToCheck.ownerDocument) {
        const { frameElement } = baseDocument.defaultView;
        const { top, left } = frameElement.getBoundingClientRect();
        offset.top = top;
        offset.left = left;
    }
    return offset;
}
function getAlignmentComparatorByClass(htClassName) {
    return function(row, col) {
        const className = this.getCellMetaTransient(row, col).className;
        // Compared token by token. A substring match would report `htLeftPanel` as being aligned left.
        return (0, _element.normalizeClassNames)(className).includes(htClassName);
    };
}
function markLabelAsSelected(label) {
    // workaround for https://github.com/handsontable/handsontable/issues/1946
    return `<span class="selected">${String.fromCharCode(10003)}</span>${label}`;
}
