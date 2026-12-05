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
    get LEGACY_SEARCH_ICON_CLASS () {
        return LEGACY_SEARCH_ICON_CLASS;
    },
    get SELECTED_ITEM_CLASS () {
        return SELECTED_ITEM_CLASS;
    },
    get createListElement () {
        return createListElement;
    },
    get createListItemElement () {
        return createListItemElement;
    },
    get createSearchIcon () {
        return createSearchIcon;
    },
    get createSearchInputElement () {
        return createSearchInputElement;
    },
    get createSearchInputWrapper () {
        return createSearchInputWrapper;
    },
    get createSeparatorElement () {
        return createSeparatorElement;
    },
    get defocusItem () {
        return defocusItem;
    },
    get deselectAllItems () {
        return deselectAllItems;
    },
    get deselectItem () {
        return deselectItem;
    },
    get disableUncheckedCheckboxes () {
        return disableUncheckedCheckboxes;
    },
    get enableAllCheckboxes () {
        return enableAllCheckboxes;
    },
    get focusItemAt () {
        return focusItemAt;
    },
    get getDropdownWidth () {
        return getDropdownWidth;
    },
    get refreshSearchIcon () {
        return refreshSearchIcon;
    },
    get selectItem () {
        return selectItem;
    }
});
const _element = require("../../../helpers/dom/element");
const _a11y = require("../../../helpers/a11y");
const _icons = require("../../../themes/engine/icons");
const _utils = require("../utils/utils");
const classPrefix = 'ht-multi-select-editor';
const SEARCH_INPUT_WRAPPER_CLASS = `${classPrefix}-search-input-wrapper`;
const SEARCH_INPUT_CLASS = `${classPrefix}-search-input`;
const SEPARATOR_CLASS = `${classPrefix}-separator`;
const SEARCH_INPUT_PLACEHOLDER = 'Search...';
const SEARCH_INPUT_ARIA_LABEL = 'Search options';
const CHECKBOX_ID_PREFIX = `${classPrefix}-item-`;
const SELECTED_ITEM_CLASS = `${classPrefix}-item-selected`;
function selectItem(itemElement) {
    const checkbox = (0, _utils.getCheckboxElement)(itemElement);
    (0, _element.addClass)(itemElement, SELECTED_ITEM_CLASS);
    if (checkbox && !checkbox.checked) {
        checkbox.checked = true;
    }
}
function deselectItem(itemElement) {
    const checkbox = (0, _utils.getCheckboxElement)(itemElement);
    (0, _element.removeClass)(itemElement, SELECTED_ITEM_CLASS);
    if (checkbox && checkbox.checked) {
        checkbox.checked = false;
    }
}
function createSearchInputWrapper({ root }) {
    const wrapperElement = root.createElement('div');
    wrapperElement.className = SEARCH_INPUT_WRAPPER_CLASS;
    return wrapperElement;
}
const LEGACY_SEARCH_ICON_CLASS = 'ht-multi-select-editor-search-icon';
/**
 * The slot class `syncIcon()` keys the search icon on, so a refresh re-applies the mapping to the
 * existing element instead of appending a second icon to the wrapper.
 */ const SEARCH_ICON_SLOT_CLASS = 'ht-multi-select-editor-search-slot';
function createSearchIcon({ hotInstance }) {
    return (0, _icons.createIcon)(hotInstance, 'search', {
        className: `${LEGACY_SEARCH_ICON_CLASS} ${SEARCH_ICON_SLOT_CLASS}`
    });
}
function refreshSearchIcon({ hotInstance, wrapper }) {
    (0, _icons.syncIcon)(hotInstance, wrapper, SEARCH_ICON_SLOT_CLASS, 'search', {
        className: LEGACY_SEARCH_ICON_CLASS
    });
}
function createSearchInputElement({ root }) {
    const inputElement = root.createElement('input');
    (0, _element.setAttribute)(inputElement, [
        (0, _a11y.A11Y_LABEL)(SEARCH_INPUT_ARIA_LABEL),
        [
            'type',
            'text'
        ],
        [
            'size',
            3
        ],
        [
            'placeholder',
            SEARCH_INPUT_PLACEHOLDER
        ],
        [
            'id',
            SEARCH_INPUT_CLASS
        ]
    ]);
    (0, _element.addClass)(inputElement, SEARCH_INPUT_CLASS);
    return inputElement;
}
function createSeparatorElement({ root }) {
    const separatorElement = root.createElement('div');
    separatorElement.className = SEPARATOR_CLASS;
    return separatorElement;
}
function createListElement({ root }) {
    return root.createElement('ul');
}
function getDropdownWidth({ dropdownListElement }) {
    return dropdownListElement.offsetWidth;
}
function deselectAllItems({ dropdownListElement }) {
    dropdownListElement.querySelectorAll(`.${SELECTED_ITEM_CLASS}`).forEach((itemElement)=>deselectItem(itemElement));
}
function defocusItem({ dropdownListElement, index }) {
    const itemElement = dropdownListElement.children[index];
    if (itemElement) {
        const checkbox = (0, _utils.getCheckboxElement)(itemElement);
        if (checkbox) {
            checkbox.blur();
        }
    }
}
function focusItemAt({ dropdownListElement, index }) {
    const itemElement = dropdownListElement.children[index];
    if (itemElement) {
        const checkbox = (0, _utils.getCheckboxElement)(itemElement);
        if (checkbox) {
            checkbox.focus();
        }
    }
}
function disableUncheckedCheckboxes({ dropdownListElement }) {
    dropdownListElement.querySelectorAll('input[type="checkbox"]:not(:checked)').forEach((checkbox)=>{
        checkbox.dataset.disabled = 'true';
    });
}
function enableAllCheckboxes({ dropdownListElement }) {
    dropdownListElement.querySelectorAll('input[type="checkbox"]').forEach((checkbox)=>{
        checkbox.dataset.disabled = 'false';
    });
}
function createListItemElement({ rootDocument, instanceId, itemKey, itemValue, indexWithinList, checked = false, disabled = false, hotInstance }) {
    const itemElement = rootDocument.createElement('li');
    const innerContainer = rootDocument.createElement('div');
    const checkboxElement = rootDocument.createElement('input');
    const labelElement = rootDocument.createElement('label');
    checkboxElement.id = `${instanceId}-${CHECKBOX_ID_PREFIX}${indexWithinList}`;
    checkboxElement.type = 'checkbox';
    checkboxElement.dataset.value = itemValue;
    checkboxElement.dataset.index = String(indexWithinList);
    checkboxElement.dataset.disabled = disabled && !checked ? 'true' : 'false';
    if (itemKey) {
        checkboxElement.dataset.key = itemKey;
    }
    labelElement.htmlFor = checkboxElement.id;
    labelElement.textContent = itemValue;
    innerContainer.appendChild(checkboxElement);
    // Structurally the same as `checkboxRenderer`'s tick: an `<input>` can hold no
    // children, so the checked-state icon is a sibling instead, inserted right after it and before
    // the label. `_multi-select-editor.scss` drives its visibility with `input:checked + .ht-icon`
    // rather than the `.ht-multi-select-editor-item-selected` class `selectItem()`/`deselectItem()`
    // also toggle - that class is still applied, but only for the row's background highlight now.
    innerContainer.appendChild((0, _icons.createIcon)(hotInstance, 'checkbox'));
    innerContainer.appendChild(labelElement);
    itemElement.appendChild(innerContainer);
    return itemElement;
}
