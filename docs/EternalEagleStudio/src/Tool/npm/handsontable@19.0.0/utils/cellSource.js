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
    get findChoiceByDisplayedValue () {
        return findChoiceByDisplayedValue;
    },
    get getChoiceLabel () {
        return getChoiceLabel;
    },
    get hasKeyValueChoices () {
        return hasKeyValueChoices;
    },
    get isKeyValueEntry () {
        return isKeyValueEntry;
    },
    get isListableChoice () {
        return isListableChoice;
    },
    get isListableLabel () {
        return isListableLabel;
    }
});
const _object = require("../helpers/object");
const _mixed = require("../helpers/mixed");
const _string = require("../helpers/string");
function isKeyValueEntry(value) {
    return (0, _object.isKeyValueObject)(value);
}
function getChoiceLabel(value, sourceLabel) {
    if (!(0, _object.isPlainObject)(value) || !sourceLabel) {
        return value;
    }
    if (typeof sourceLabel === 'function') {
        return sourceLabel(value);
    }
    // The settings are not type-checked at runtime, so a plain JS `sourceLabel: true` or
    // `['address', 'city']` reaches here too. This runs on every render, sort, filter, and export of
    // the cell, so an unusable option leaves the value as it is rather than throwing on `.split()`.
    if (typeof sourceLabel !== 'string') {
        return value;
    }
    // Not `getProperty()` from `helpers/object`: it indexes into whatever the previous segment held,
    // so a `null` midway (`address.city` on `{ address: null }`) throws - and this runs on every render
    // of the cell. A segment that is not an object or an array ends the walk with `undefined` instead.
    // Arrays are walked by index, so `'aliases.0'` and `'addresses.0.city'` work as dot notation reads.
    return sourceLabel.split('.').reduce((current, segment)=>(0, _object.isPlainObject)(current) || Array.isArray(current) ? current[segment] : undefined, value);
}
function isListableChoice(choice, sourceLabel) {
    if (!sourceLabel || !isKeyValueEntry(choice) || !(0, _object.isPlainObject)(choice.value)) {
        return true;
    }
    return isListableLabel(choice, sourceLabel, getChoiceLabel(choice.value, sourceLabel));
}
function isListableLabel(choice, sourceLabel, label) {
    if (!sourceLabel || !isKeyValueEntry(choice) || !(0, _object.isPlainObject)(choice.value)) {
        return true;
    }
    return (0, _mixed.stringify)(label) !== '';
}
/**
 * Reduces one choice to the text a cell displays for it: a key/value entry contributes its `value`
 * half (relabeled by `sourceLabel` when it is an object), and tags are stripped unless the cell
 * allows HTML.
 *
 * @param {*} choice A single entry of a cell's resolved choices.
 * @param {boolean} allowHtml Whether the cell renders its choices as HTML.
 * @param {string|Function} [sourceLabel] The cell's `sourceLabel` option.
 * @returns {string} The displayed text of the choice.
 */ function toDisplayedText(choice, allowHtml, sourceLabel) {
    const value = isKeyValueEntry(choice) ? getChoiceLabel(choice.value, sourceLabel) : choice;
    // `stringify()` first, then strip - never `String()`. `String(null)` is `'null'`, so a choice
    // carrying `value: null` would claim the displayed text `'null'`, matching a paste of that
    // literal word and never matching the empty text the cell actually shows for it. `stringify()`
    // turns `null` and `undefined` into `''`, which is what the renderer and the lookup label below
    // both use, so the two halves of this branch agree.
    const text = (0, _mixed.stringify)(value);
    return allowHtml ? text : (0, _string.stripTags)(text);
}
function hasKeyValueChoices(choices) {
    return Array.isArray(choices) && choices.some(isKeyValueEntry);
}
function findChoiceByDisplayedValue(choices, value, allowHtml = false, sourceLabel) {
    if (!Array.isArray(choices)) {
        return undefined;
    }
    const label = (0, _mixed.stringify)(value);
    return choices.find((choice)=>toDisplayedText(choice, allowHtml, sourceLabel) === label);
}
