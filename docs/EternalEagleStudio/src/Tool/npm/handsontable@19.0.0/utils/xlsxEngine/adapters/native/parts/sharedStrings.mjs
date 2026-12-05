function _check_private_redeclaration(obj, privateCollection) {
    if (privateCollection.has(obj)) {
        throw new TypeError("Cannot initialize the same private elements twice on an object");
    }
}
function _class_apply_descriptor_get(receiver, descriptor) {
    if (descriptor.get) {
        return descriptor.get.call(receiver);
    }
    return descriptor.value;
}
function _class_apply_descriptor_set(receiver, descriptor, value) {
    if (descriptor.set) {
        descriptor.set.call(receiver, value);
    } else {
        if (!descriptor.writable) {
            throw new TypeError("attempted to set read only private field");
        }
        descriptor.value = value;
    }
}
function _class_extract_field_descriptor(receiver, privateMap, action) {
    if (!privateMap.has(receiver)) {
        throw new TypeError("attempted to " + action + " private field on non-instance");
    }
    return privateMap.get(receiver);
}
function _class_private_field_get(receiver, privateMap) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "get");
    return _class_apply_descriptor_get(receiver, descriptor);
}
function _class_private_field_init(obj, privateMap, value) {
    _check_private_redeclaration(obj, privateMap);
    privateMap.set(obj, value);
}
function _class_private_field_set(receiver, privateMap, value) {
    var descriptor = _class_extract_field_descriptor(receiver, privateMap, "set");
    _class_apply_descriptor_set(receiver, descriptor, value);
    return value;
}
import { MAX_WORKBOOK_CELLS, throwLimitExceeded } from '../../../limits.mjs';
import { needsSpacePreserve } from '../xml/escapes.mjs';
import { collectRichTextRuns } from '../xml/richText.mjs';
import { tokenizeXml } from '../xml/tokenizer.mjs';
import { XmlWriter } from '../xml/writer.mjs';
import { MAIN_NS } from './package.mjs';
var /**
   * Distinct strings in first-seen order.
   */ _strings = /*#__PURE__*/ new WeakMap(), /**
   * Index by string.
   */ _index = /*#__PURE__*/ new WeakMap(), /**
   * Total references, the `count` attribute.
   */ _count = /*#__PURE__*/ new WeakMap();
/**
 * The shared-string table of a workbook being written. Every string cell adds its text here and
 * writes the returned index; identical texts share one entry.
 */ export class SharedStringTable {
    /**
   * Adds a string and returns its index.
   */ add(text) {
        _class_private_field_set(this, _count, _class_private_field_get(this, _count) + 1);
        const existing = _class_private_field_get(this, _index).get(text);
        if (existing !== undefined) {
            return existing;
        }
        const index = _class_private_field_get(this, _strings).length;
        _class_private_field_get(this, _strings).push(text);
        _class_private_field_get(this, _index).set(text, index);
        return index;
    }
    /**
   * Total references.
   */ get count() {
        return _class_private_field_get(this, _count);
    }
    /**
   * Distinct strings.
   */ get uniqueCount() {
        return _class_private_field_get(this, _strings).length;
    }
    /**
   * Serializes `xl/sharedStrings.xml`.
   */ toXml() {
        const w = new XmlWriter().open('sst', {
            xmlns: MAIN_NS,
            count: _class_private_field_get(this, _count),
            uniqueCount: _class_private_field_get(this, _strings).length
        });
        _class_private_field_get(this, _strings).forEach((text)=>{
            w.open('si').leaf('t', needsSpacePreserve(text) ? {
                'xml:space': 'preserve'
            } : undefined, text).close();
        });
        return w.close().toString();
    }
    constructor(){
        _class_private_field_init(this, _strings, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _index, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _count, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _strings, []);
        _class_private_field_set(this, _index, new Map());
        _class_private_field_set(this, _count, 0);
    }
}
/**
 * Parses `xl/sharedStrings.xml`. Runs are joined into one string; phonetic runs are skipped.
 */ export function parseSharedStrings(xml) {
    const strings = [];
    const rich = [];
    tokenizeXml(xml, collectRichTextRuns('si', ()=>{}, (text, isRich)=>{
        // A workbook can never address more distinct strings than it can address cells, since every
        // reference is a cell's `<v>`. Bounding the table by `MAX_WORKBOOK_CELLS` keeps two parallel
        // arrays from growing past what `MAX_INFLATED_ENTRY_BYTES` (512 MB, four times the whole-file
        // cap) alone would let through before any per-sheet cap has run.
        if (strings.length >= MAX_WORKBOOK_CELLS) {
            throwLimitExceeded(`The shared-string table declares more than ${MAX_WORKBOOK_CELLS} entries, ` + 'above the limit this reader accepts.');
        }
        strings.push(text);
        rich.push(isRich);
    }));
    return {
        strings,
        rich
    };
}
