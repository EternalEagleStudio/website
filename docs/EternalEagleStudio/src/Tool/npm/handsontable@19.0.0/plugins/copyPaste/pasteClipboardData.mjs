/**
 * A writable snapshot of the clipboard content of a paste, passed to the `beforePasteParse` hook.
 *
 * A subset of `DataTransfer`. It holds every string flavor the paste event carries, such as
 * `text/plain` and `text/html`, and edits to it never reach the system clipboard. File entries are
 * not copied: read them from `event.clipboardData.files`. Like `DataTransfer`, it lowercases a type
 * and reads `'text'` as `'text/plain'` and `'url'` as `'text/uri-list'`.
 */ function _check_private_redeclaration(obj, privateCollection) {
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
/**
 * The flavor Handsontable writes on copy, with the source data of the copied cells.
 */ export const SOURCE_DATA_HTML_MIME_TYPE = 'application/ht-source-data-json-html';
/**
 * Flavors that are read explicitly. A browser can leave one out of `types` while still returning its
 * content from `getData()`, and the plugin needs all three.
 */ const KNOWN_TYPES = [
    'text/plain',
    'text/html',
    SOURCE_DATA_HTML_MIME_TYPE
];
/**
 * The name `DataTransfer.types` gives to the file entries. They are not strings and are not copied.
 */ const FILES_TYPE = 'Files';
/**
 * Maps a type the way `DataTransfer` does: lowercase, with `'text'` and `'url'` as the legacy names
 * of `text/plain` and `text/uri-list`.
 */ function normalizeType(type) {
    const lowerCased = String(type).toLowerCase();
    if (lowerCased === 'text') {
        return 'text/plain';
    }
    return lowerCased === 'url' ? 'text/uri-list' : lowerCased;
}
var /**
   * The clipboard the snapshot was built from.
   */ _source = /*#__PURE__*/ new WeakMap(), /**
   * What the callbacks currently see, by flavor.
   */ _values = /*#__PURE__*/ new WeakMap(), /**
   * What each flavor held when the snapshot was built, used to detect an edit by comparing strings.
   */ _initialValues = /*#__PURE__*/ new WeakMap(), /**
   * Flavors a callback set or cleared. Only these stop answering what the source answers.
   */ _edited = /*#__PURE__*/ new WeakMap();
/**
 * A writable snapshot of the clipboard that `beforePasteParse` callbacks edit.
 *
 * Copies the string flavors out of the source on construction, so editing it never touches the
 * (read-only) native clipboard. The plugin reads a flavor no callback touched straight from the source,
 * exactly as it did before the hook existed: a real `DataTransfer` answers `''` for a missing
 * `text/plain`, while the programmatic `paste()` answers `undefined`, and `parse('')` and `undefined`
 * lead to different outcomes.
 *
 * @private
 */ export class PasteClipboardSnapshot {
    /**
   * The flavors currently in the snapshot.
   */ get types() {
        return Array.from(_class_private_field_get(this, _values).keys());
    }
    /**
   * Returns the content of a flavor, or `''` when it is absent, as `DataTransfer` does.
   */ getData(type) {
        return _class_private_field_get(this, _values).get(normalizeType(type)) ?? '';
    }
    /**
   * Sets the content of a flavor.
   */ setData(type, value) {
        const normalizedType = normalizeType(type);
        _class_private_field_get(this, _values).set(normalizedType, String(value));
        _class_private_field_get(this, _edited).add(normalizedType);
    }
    /**
   * Removes one flavor, or all of them when called without an argument.
   */ clearData(type) {
        if (type === undefined) {
            Array.from(_class_private_field_get(this, _values).keys()).forEach((key)=>this.clearData(key));
            KNOWN_TYPES.forEach((key)=>_class_private_field_get(this, _edited).add(key));
            return;
        }
        const normalizedType = normalizeType(type);
        _class_private_field_get(this, _values).delete(normalizedType);
        _class_private_field_get(this, _edited).add(normalizedType);
    }
    /**
   * Whether a flavor holds another string than it did when the snapshot was built.
   */ isChanged(type) {
        const normalizedType = normalizeType(type);
        return this.getData(normalizedType) !== (_class_private_field_get(this, _initialValues).get(normalizedType) ?? '');
    }
    /**
   * Returns the content of a known flavor for the plugin to parse: `undefined` when there is none.
   *
   * A flavor no callback touched answers exactly what the source does, which is the behavior from
   * before the hook existed. A flavor a callback set or cleared answers what the callbacks left.
   */ resolve(type) {
        if (!_class_private_field_get(this, _edited).has(type)) {
            return _class_private_field_get(this, _source).getData(type);
        }
        return _class_private_field_get(this, _values).get(type);
    }
    /**
   * Copies the string flavors of `source`. With `copyEveryType` off nothing is copied, because a
   * paste with no callback reads the source directly.
   */ constructor(source, copyEveryType = true){
        _class_private_field_init(this, _source, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _values, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _initialValues, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _edited, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _values, new Map());
        _class_private_field_set(this, _initialValues, new Map());
        _class_private_field_set(this, _edited, new Set());
        _class_private_field_set(this, _source, source);
        if (!copyEveryType) {
            return;
        }
        const types = Array.from(source.types ?? []).filter((type)=>type !== FILES_TYPE).map(normalizeType);
        new Set(types.concat(KNOWN_TYPES)).forEach((type)=>{
            const value = source.getData(type);
            // A known flavor that is empty is not a flavor the clipboard carries. Listing it would put
            // `text/html` into `types` for a plain-text paste.
            if (value !== undefined && (value !== '' || types.includes(type))) {
                _class_private_field_get(this, _values).set(type, value);
                _class_private_field_get(this, _initialValues).set(type, value);
            }
        });
    }
}
