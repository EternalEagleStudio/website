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
        return _utils.MENU_ITEM_MIXED;
    },
    get filterSeparators () {
        return filterSeparators;
    },
    get getItemCheckedState () {
        return getItemCheckedState;
    },
    get hasSubMenu () {
        return hasSubMenu;
    },
    get isDisabled () {
        return isDisabled;
    },
    get isItemCheckable () {
        return isItemCheckable;
    },
    get isItemChecked () {
        return isItemChecked;
    },
    get isItemDisabled () {
        return isItemDisabled;
    },
    get isItemHidden () {
        return isItemHidden;
    },
    get isItemSelectionDisabled () {
        return isItemSelectionDisabled;
    },
    get isItemSeparator () {
        return isItemSeparator;
    },
    get isItemSubMenu () {
        return isItemSubMenu;
    },
    get isSelectionDisabled () {
        return isSelectionDisabled;
    },
    get isSeparator () {
        return isSeparator;
    },
    get normalizeSelection () {
        return normalizeSelection;
    }
});
const _array = require("../../../helpers/array");
const _object = require("../../../helpers/object");
const _element = require("../../../helpers/dom/element");
const _predefinedItems = require("./../predefinedItems");
const _utils = require("../utils");
function normalizeSelection(selRanges) {
    return (0, _array.arrayMap)(selRanges, (range)=>({
            start: range.getTopStartCorner(),
            end: range.getBottomEndCorner()
        }));
}
function isItemSubMenu(itemToTest) {
    return (0, _object.hasOwnProperty)(itemToTest, 'submenu');
}
function isItemSeparator(itemToTest) {
    return new RegExp(_predefinedItems.SEPARATOR, 'i').test(itemToTest.name ?? '');
}
function isItemDisabled(itemToTest, hot) {
    return itemToTest.disabled === true || typeof itemToTest.disabled === 'function' && itemToTest.disabled.call(hot) === true;
}
function isItemSelectionDisabled(itemToTest) {
    return (0, _object.hasOwnProperty)(itemToTest, 'disableSelection');
}
function isSeparator(cell) {
    return (0, _element.hasClass)(cell, 'htSeparator');
}
function hasSubMenu(cell) {
    return (0, _element.hasClass)(cell, 'htSubmenu');
}
function isDisabled(cell) {
    return (0, _element.hasClass)(cell, 'htDisabled');
}
function isSelectionDisabled(cell) {
    return (0, _element.hasClass)(cell, 'htSelectionDisabled');
}
function isItemHidden(item, instance) {
    return !item.hidden || !(typeof item.hidden === 'function' && item.hidden.call(instance));
}
/**
 * @param {object[]} items The context menu items collection.
 * @param {string} separator The string which identifies the context menu separator item.
 * @returns {object[]}
 */ function shiftSeparators(items, separator) {
    const result = items.slice(0);
    for(let i = 0; i < result.length;){
        if (result[i].name === separator) {
            result.shift();
        } else {
            break;
        }
    }
    return result;
}
/**
 * @param {object[]} items The context menu items collection.
 * @param {string} separator The string which identifies the context menu separator item.
 * @returns {object[]}
 */ function popSeparators(items, separator) {
    let result = items.slice(0);
    result.reverse();
    result = shiftSeparators(result, separator);
    result.reverse();
    return result;
}
/**
 * Removes duplicated menu separators from the context menu items collection.
 *
 * Only a separator that follows another separator is dropped. Items are never compared by their
 * display name, so two neighboring items may share one label.
 *
 * @param {object[]} items The context menu items collection.
 * @param {string} separator The string which identifies the context menu separator item.
 * @returns {object[]}
 */ function removeDuplicatedSeparators(items, separator) {
    const result = [];
    (0, _array.arrayEach)(items, (value)=>{
        const item = value;
        const previous = result[result.length - 1];
        const isRepeatedSeparator = previous !== undefined && item.name === separator && previous.name === separator;
        if (!isRepeatedSeparator) {
            result.push(item);
        }
    });
    return result;
}
function filterSeparators(items, separator = _predefinedItems.SEPARATOR) {
    let result = items.slice(0);
    result = shiftSeparators(result, separator);
    result = popSeparators(result, separator);
    result = removeDuplicatedSeparators(result, separator);
    return result;
}
function isItemCheckable(itemToTest) {
    const { checked } = itemToTest;
    // Tested by type rather than by presence, and not by the resolved value. By presence, a custom
    // item carrying an unrelated property named `checked` (a string, say) would change role on
    // upgrade; by resolved value, an item would be a checkbox only while it happened to be checked,
    // so unchecking it would drop the `aria-checked="false"` that conveys the state.
    //
    // `MENU_ITEM_MIXED` is matched as that one literal rather than as "any string", which keeps the
    // rule above intact while closing the hole it would otherwise leave: a static `checked: 'mixed'`
    // draws a mark, and a mark on a plain `menuitem` is a mark a screen reader cannot explain.
    return itemToTest.checkable === true || typeof checked === 'boolean' || checked === _utils.MENU_ITEM_MIXED || typeof checked === 'function';
}
function isItemChecked(itemToTest, hot) {
    return getItemCheckedState(itemToTest, hot) === true;
}
function getItemCheckedState(itemToTest, hot) {
    const { checked } = itemToTest;
    const state = typeof checked === 'function' ? checked.call(hot) : checked;
    if (state === _utils.MENU_ITEM_MIXED) {
        return _utils.MENU_ITEM_MIXED;
    }
    return state === true;
}
