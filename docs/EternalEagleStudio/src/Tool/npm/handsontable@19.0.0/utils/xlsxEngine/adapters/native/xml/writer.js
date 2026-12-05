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
    get XML_WRITER_FLUSH_THRESHOLD () {
        return XML_WRITER_FLUSH_THRESHOLD;
    },
    get XmlWriter () {
        return XmlWriter;
    }
});
const _errors = require("../../../../../helpers/errors");
const _escapes = require("./escapes");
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
function _class_private_method_get(receiver, privateSet, fn) {
    if (!privateSet.has(receiver)) {
        throw new TypeError("attempted to get private field on non-instance");
    }
    return fn;
}
function _class_private_method_init(obj, privateSet) {
    _check_private_redeclaration(obj, privateSet);
    privateSet.add(obj);
}
const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const XML_WRITER_FLUSH_THRESHOLD = 4096;
var /**
   * Joined chunks of everything written before the pending parts, in order.
   */ _chunks = /*#__PURE__*/ new WeakMap(), /**
   * Pending parts not yet joined into `#chunks`.
   */ _parts = /*#__PURE__*/ new WeakMap(), /**
   * How many parts have been joined into `#chunks` so far; `#flushed + #parts.length` is the
   * global index of the next part.
   */ _flushed = /*#__PURE__*/ new WeakMap(), /**
   * Open element names, innermost last.
   */ _stack = /*#__PURE__*/ new WeakMap(), /**
   * Global index of each open element's start tag, parallel to `#stack`.
   */ _openIndex = /*#__PURE__*/ new WeakMap(), /**
   * Appends one part, joining the pending parts into a chunk first once there are enough of them.
   * The flush runs BEFORE the append so the newest part is always pending — which is what lets
   * `close()` collapse an empty element by looking at the pending parts alone.
   */ _push = /*#__PURE__*/ new WeakSet(), /**
   * Serializes attributes, skipping `undefined` values.
   */ _attributes = /*#__PURE__*/ new WeakSet();
class XmlWriter {
    /**
   * Opens an element.
   */ open(name, attrs) {
        _class_private_method_get(this, _push, push).call(this, `<${name}${_class_private_method_get(this, _attributes, attributes).call(this, attrs)}>`);
        _class_private_field_get(this, _openIndex).push(_class_private_field_get(this, _flushed) + _class_private_field_get(this, _parts).length - 1);
        _class_private_field_get(this, _stack).push(name);
        return this;
    }
    /**
   * Closes the innermost open element. A start tag with nothing written after it collapses into
   * a self-closing tag.
   */ close() {
        const name = _class_private_field_get(this, _stack).pop();
        const openAt = _class_private_field_get(this, _openIndex).pop();
        if (name === undefined || openAt === undefined) {
            (0, _errors.throwWithCause)('XmlWriter#close was called with nothing open.');
        }
        // A start tag that was flushed always has something after it (`#push` flushes BEFORE it
        // appends), so only a start tag still pending can be the last part written.
        if (openAt === _class_private_field_get(this, _flushed) + _class_private_field_get(this, _parts).length - 1) {
            const local = openAt - _class_private_field_get(this, _flushed);
            const tag = _class_private_field_get(this, _parts)[local];
            _class_private_field_get(this, _parts)[local] = `${tag.slice(0, -1)}/>`;
        } else {
            _class_private_method_get(this, _push, push).call(this, `</${name}>`);
        }
        return this;
    }
    /**
   * Writes an element with optional text and no children.
   */ leaf(name, attrs, text) {
        if (text === undefined) {
            _class_private_method_get(this, _push, push).call(this, `<${name}${_class_private_method_get(this, _attributes, attributes).call(this, attrs)}/>`);
        } else {
            _class_private_method_get(this, _push, push).call(this, `<${name}${_class_private_method_get(this, _attributes, attributes).call(this, attrs)}>${(0, _escapes.escapeXmlText)(text)}</${name}>`);
        }
        return this;
    }
    /**
   * Writes an element holding formula text (`ST_Formula`), with optional attributes. Formula text is
   * escaped for markup only: the `_xHHHH_` convention `leaf` applies belongs to `ST_Xstring`, and
   * no reader decodes it inside a formula.
   */ formulaLeaf(name, formula, attrs) {
        _class_private_method_get(this, _push, push).call(this, `<${name}${_class_private_method_get(this, _attributes, attributes).call(this, attrs)}>${(0, _escapes.escapeXmlMarkup)(formula)}</${name}>`);
        return this;
    }
    /**
   * Writes text inside the open element.
   */ text(text) {
        _class_private_method_get(this, _push, push).call(this, (0, _escapes.escapeXmlText)(text));
        return this;
    }
    /**
   * Appends already-serialized XML.
   */ raw(xml) {
        // An empty chunk would keep `close()` from collapsing an otherwise empty element to `<x/>`.
        if (xml !== '') {
            _class_private_method_get(this, _push, push).call(this, xml);
        }
        return this;
    }
    /**
   * The document so far.
   */ toString() {
        return _class_private_field_get(this, _chunks).join('') + _class_private_field_get(this, _parts).join('');
    }
    /**
   * Starts a document, with the standalone declaration unless `withDeclaration` is `false`.
   */ constructor(withDeclaration = true){
        _class_private_method_init(this, _push);
        _class_private_method_init(this, _attributes);
        _class_private_field_init(this, _chunks, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _parts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _flushed, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _stack, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _openIndex, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _chunks, []);
        _class_private_field_set(this, _parts, []);
        _class_private_field_set(this, _flushed, 0);
        _class_private_field_set(this, _stack, []);
        _class_private_field_set(this, _openIndex, []);
        if (withDeclaration) {
            _class_private_method_get(this, _push, push).call(this, XML_DECLARATION);
        }
    }
}
function push(part) {
    if (_class_private_field_get(this, _parts).length >= XML_WRITER_FLUSH_THRESHOLD) {
        _class_private_field_get(this, _chunks).push(_class_private_field_get(this, _parts).join(''));
        _class_private_field_set(this, _flushed, _class_private_field_get(this, _flushed) + _class_private_field_get(this, _parts).length);
        _class_private_field_set(this, _parts, []);
    }
    _class_private_field_get(this, _parts).push(part);
}
function attributes(attrs) {
    if (!attrs) {
        return '';
    }
    let out = '';
    Object.keys(attrs).forEach((key)=>{
        const value = attrs[key];
        if (value === undefined) {
            return;
        }
        let rendered;
        if (typeof value === 'boolean') {
            rendered = value ? '1' : '0';
        } else {
            rendered = String(value);
        }
        out += ` ${key}="${(0, _escapes.escapeXmlAttr)(rendered)}"`;
    });
    return out;
}
