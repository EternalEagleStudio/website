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
import { MAX_NUM_FMT_CODE_LENGTH } from '../../../limits.mjs';
import { parseUnsignedIntAttr } from '../xml/numbers.mjs';
import { createLocalName, tokenizeXml } from '../xml/tokenizer.mjs';
import { XmlWriter } from '../xml/writer.mjs';
import { MAIN_NS } from './package.mjs';
/**
 * Number formats Excel keeps in its built-in table, in BOTH directions: a code that matches one
 * reuses the id and is not written to `<numFmts>`, and a cell pointing at the id reads back as
 * the code. Ids 5–8 (currency) and 41–44 (accounting) render in the install's currency, so the
 * writer never reuses them and a currency code is always custom. Those ids and the locale date ids
 * live in `LOCALE_NUM_FMTS`, which is read-only.
 */ export const BUILT_IN_NUM_FMTS = {
    0: 'General',
    1: '0',
    2: '0.00',
    3: '#,##0',
    4: '#,##0.00',
    9: '0%',
    10: '0.00%',
    11: '0.00E+00',
    12: '# ?/?',
    13: '# ??/??',
    14: 'mm-dd-yy',
    15: 'd-mmm-yy',
    16: 'd-mmm',
    17: 'mmm-yy',
    18: 'h:mm AM/PM',
    19: 'h:mm:ss AM/PM',
    20: 'h:mm',
    21: 'h:mm:ss',
    22: 'm/d/yy h:mm',
    37: '#,##0 ;(#,##0)',
    38: '#,##0 ;[Red](#,##0)',
    39: '#,##0.00 ;(#,##0.00)',
    40: '#,##0.00 ;[Red](#,##0.00)',
    45: 'mm:ss',
    46: '[h]:mm:ss',
    47: 'mmss.0',
    48: '##0.0E+0',
    49: '@'
};
/**
 * The locale-specific date and time ids (ECMA-376 §18.8.30: 27–36 and 50–58, defined for ja-JP,
 * zh-CN, zh-TW and ko-KR), resolved on READ ONLY. Excel renders each of them from the install's
 * locale (id 27 is `[$-411]ge.m.d`, a Japanese era date, on a ja-JP install), so no single code
 * is right; what matters here is that a cell carrying one reads back as a date or a time rather
 * than as a bare serial with `numFmt: null`, which neither the import's type inference nor the
 * reader's `date1904` shift treated as temporal. The stand-ins are chosen from the ja-JP column,
 * the locale the ids were introduced for: 32 and 33 are clock times in every locale that defines
 * them, 30 is a short date everywhere, and the rest are calendar dates there — 34, 35, 52, 53, 55
 * and 56 are `上午/下午 h"時"mm"分"` clock times in zh-TW and zh-CN, so a serial under one of
 * those imports as a date on such a workbook. Never handed to the writer: `builtInNumFmtId`
 * ignores this table, so a snapshot asking for `yyyy/m/d` gets a custom id, not slot 27.
 */ export const LOCALE_NUM_FMTS = {
    27: 'yyyy/m/d',
    28: 'yyyy/m/d',
    29: 'yyyy/m/d',
    30: 'm/d/yy',
    31: 'yyyy/m/d',
    32: 'h:mm',
    33: 'h:mm:ss',
    34: 'yyyy/m/d',
    35: 'yyyy/m/d',
    36: 'yyyy/m/d',
    50: 'yyyy/m/d',
    51: 'yyyy/m/d',
    52: 'yyyy/m/d',
    53: 'yyyy/m/d',
    54: 'yyyy/m/d',
    55: 'yyyy/m/d',
    56: 'yyyy/m/d',
    57: 'yyyy/m/d',
    58: 'yyyy/m/d',
    // The currency (5–8) and accounting (41–44) ids are locale-dependent too: Excel renders them in
    // the install's currency. The en-US codes stand in, so a cell pointing at one reads back as a
    // formatted number rather than with `numFmt: null`.
    5: '"$"#,##0_);\\("$"#,##0\\)',
    6: '"$"#,##0_);[Red]\\("$"#,##0\\)',
    7: '"$"#,##0.00_);\\("$"#,##0.00\\)',
    8: '"$"#,##0.00_);[Red]\\("$"#,##0.00\\)',
    41: '_(* #,##0_);_(* \\(#,##0\\);_(* "-"_);_(@_)',
    42: '_("$"* #,##0_);_("$"* \\(#,##0\\);_("$"* "-"_);_(@_)',
    43: '_(* #,##0.00_);_(* \\(#,##0.00\\);_(* "-"??_);_(@_)',
    44: '_("$"* #,##0.00_);_("$"* \\(#,##0.00\\);_("$"* "-"??_);_(@_)'
};
const BUILT_IN_BY_CODE = new Map(Object.entries(BUILT_IN_NUM_FMTS).map(([id, code])=>[
        code,
        Number(id)
    ]));
const FIRST_CUSTOM_NUM_FMT_ID = 164;
/**
 * The built-in id of a format code, or `undefined` when it is custom.
 */ export function builtInNumFmtId(code) {
    return BUILT_IN_BY_CODE.get(code);
}
/**
 * Orders two strings by UTF-16 code unit, the order `Array#sort` uses without a compare function.
 *
 * @param {string} a The first string.
 * @param {string} b The second string.
 * @returns {number}
 */ function compareCodeUnits(a, b) {
    if (a === b) {
        return 0;
    }
    return a < b ? -1 : 1;
}
/**
 * `JSON.stringify` with object keys in sorted order at every depth, so two objects that carry the
 * same values in a different property order serialize identically. Arrays keep their order, and
 * an `undefined` property is skipped as `JSON.stringify` skips it. Every key and value takes part,
 * whether or not the style model declares it.
 */ function stableStringify(value) {
    if (value === null || typeof value !== 'object') {
        return JSON.stringify(value) ?? 'undefined';
    }
    if (Array.isArray(value)) {
        return `[${value.map(stableStringify).join(',')}]`;
    }
    const record = value;
    const parts = [];
    // Code-unit order, stated explicitly: the key must not depend on the locale, which
    // `localeCompare` would make it do.
    Object.keys(record).sort(compareCodeUnits).forEach((key)=>{
        if (record[key] !== undefined) {
            parts.push(`${JSON.stringify(key)}:${stableStringify(record[key])}`);
        }
    });
    return `{${parts.join(',')}}`;
}
/**
 * The resolved styles of a workbook whose package carries no styles part at all.
 */ export const EMPTY_STYLES = {
    cellXfs: [
        {
            numFmt: null,
            style: null,
            locked: null
        }
    ],
    dxfs: []
};
const BORDER_EDGES = [
    'left',
    'right',
    'top',
    'bottom'
];
/**
 * Writes one `<font>` (or `<dxf>` font) body.
 */ function writeFont(w, font, withDefaults) {
    w.open('font');
    if (font.bold) {
        w.leaf('b');
    }
    if (font.italic) {
        w.leaf('i');
    }
    if (font.underline) {
        w.leaf('u');
    }
    // CT_Font is an `xsd:choice`, so any order is valid, but the Open XML SDK validator expects the
    // sequence Excel writes (b, i, strike, condense, extend, outline, shadow, u, vertAlign, sz,
    // color, name, family, charset, scheme) and flagged `sz` after `color`.
    if (withDefaults) {
        w.leaf('sz', {
            val: 11
        });
    }
    if (font.color) {
        w.leaf('color', {
            rgb: font.color.argb
        });
    }
    if (withDefaults) {
        w.leaf('name', {
            val: 'Calibri'
        });
    }
    w.close();
}
/**
 * Writes one `<border>` body. Every edge element is present; only a styled edge carries attributes.
 */ function writeBorder(w, border) {
    w.open('border');
    BORDER_EDGES.forEach((edge)=>{
        const side = border[edge];
        if (side) {
            w.open(edge, {
                style: side.style
            });
            if (side.color) {
                w.leaf('color', {
                    rgb: side.color.argb
                });
            }
            w.close();
        } else {
            w.leaf(edge);
        }
    });
    w.leaf('diagonal');
    w.close();
}
var /**
   * Index by order-insensitive key.
   */ _index = /*#__PURE__*/ new WeakMap(), /**
   * Index by `JSON.stringify` spelling, filled as spellings are met.
   */ _bySpelling = /*#__PURE__*/ new WeakMap();
/**
 * A deduplicating list keyed by a property-order-insensitive serialization: `{ horizontal,
 * vertical }` and `{ vertical, horizontal }` are one entry. `JSON.stringify` alone keyed on
 * insertion order and wrote one `<xf>` per spelling.
 *
 * The order-insensitive key is the SLOW path. `add` runs once per styled cell, and
 * `stableStringify` costs about 6x `JSON.stringify` (2M calls: 0.8 s against 4.9 s), so every
 * spelling seen is remembered under its plain `JSON.stringify` and a repeat of it costs what the
 * insertion-order key always cost. For the plain data a style is, equal `JSON.stringify` output
 * implies an equal sorted key, so the alias never merges two entries the sorted key keeps apart.
 */ class KeyedList {
    /**
   * Adds an item, returning its index (existing or new).
   */ add(item) {
        const spelling = JSON.stringify(item) ?? 'undefined';
        const known = _class_private_field_get(this, _bySpelling).get(spelling);
        if (known !== undefined) {
            return known;
        }
        const key = stableStringify(item);
        let index = _class_private_field_get(this, _index).get(key);
        if (index === undefined) {
            this.items.push(item);
            index = this.items.length - 1;
            _class_private_field_get(this, _index).set(key, index);
        }
        _class_private_field_get(this, _bySpelling).set(spelling, index);
        return index;
    }
    /**
   * Seeds the list with fixed entries.
   */ constructor(seed = []){
        _class_private_field_init(this, _index, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _bySpelling, {
            writable: true,
            value: void 0
        });
        /**
   * Entries in insertion order.
   */ this.items = [];
        _class_private_field_set(this, _index, new Map());
        _class_private_field_set(this, _bySpelling, new Map());
        seed.forEach((item)=>this.add(item));
    }
}
/**
 * Writes one non-default `<xf>` of `<cellXfs>`, with the `apply…` flag of every table it points
 * at away from the bootstrap row.
 */ function writeCellXf(w, xf) {
    w.open('xf', {
        numFmtId: xf.numFmtId,
        fontId: xf.fontId,
        fillId: xf.fillId,
        borderId: xf.borderId,
        xfId: 0,
        applyNumberFormat: xf.numFmtId !== 0 ? '1' : undefined,
        applyFont: xf.fontId !== 0 ? '1' : undefined,
        applyFill: xf.fillId !== 0 ? '1' : undefined,
        applyBorder: xf.borderId !== 0 ? '1' : undefined,
        applyAlignment: xf.alignment ? '1' : undefined,
        applyProtection: xf.locked === false ? '1' : undefined
    });
    if (xf.alignment) {
        w.leaf('alignment', {
            horizontal: xf.alignment.horizontal,
            vertical: xf.alignment.vertical === 'middle' ? 'center' : xf.alignment.vertical
        });
    }
    if (xf.locked === false) {
        w.leaf('protection', {
            locked: '0'
        });
    }
    w.close();
}
/**
 * Writes one `<dxf>`, the differential style a conditional-formatting rule points at.
 */ function writeDxf(w, dxf) {
    w.open('dxf');
    if (dxf.font) {
        writeFont(w, dxf.font, false);
    }
    // Child order inside `<dxf>` is font, numFmt, fill, border. Both halves must be present:
    // a format code with no registered id cannot be referenced.
    if (dxf.numFmt !== undefined && dxf.numFmtId !== undefined) {
        w.leaf('numFmt', {
            numFmtId: dxf.numFmtId,
            formatCode: dxf.numFmt
        });
    }
    if (dxf.fill && (dxf.fill.fgColor || dxf.fill.bgColor)) {
        w.open('fill').open('patternFill');
        if (dxf.fill.fgColor) {
            w.leaf('fgColor', {
                rgb: dxf.fill.fgColor.argb
            });
        }
        if (dxf.fill.bgColor) {
            w.leaf('bgColor', {
                rgb: dxf.fill.bgColor.argb
            });
        }
        w.close().close();
    }
    if (dxf.border) {
        writeBorder(w, dxf.border);
    }
    w.close();
}
var /**
   * Custom number formats by code, ids allocated from 164.
   */ _numFmts = /*#__PURE__*/ new WeakMap(), /**
   * Fonts; index 0 is the default Calibri 11.
   */ _fonts = /*#__PURE__*/ new WeakMap(), /**
   * Fills; indexes 0 and 1 are the mandatory `none` and `gray125`.
   */ _fills = /*#__PURE__*/ new WeakMap(), /**
   * Borders; index 0 is the empty border.
   */ _borders = /*#__PURE__*/ new WeakMap(), /**
   * Cell formats; index 0 is the all-default xf.
   */ _xfs = /*#__PURE__*/ new WeakMap(), /**
   * Conditional-formatting styles, referenced by `cfRule/@dxfId`.
   */ _dxfs = /*#__PURE__*/ new WeakMap(), /**
   * Writes `<numFmts>`, which a workbook using only built-in codes does not have at all. The code
   * is written VERBATIM (the attribute escaper handles `"`, `&` and `<`): a backslash in it is
   * Excel's own literal escape (`\ ` a literal space, `\%` a literal percent sign that does not
   * scale), and ExcelJS hands codes through untouched too, so any transform here makes the two
   * engines disagree on the same file.
   */ _writeNumFmts = /*#__PURE__*/ new WeakSet(), /**
   * Writes `<fonts>`. Index 0 is the bootstrap Calibri 11 the sheet expects to find there.
   */ _writeFonts = /*#__PURE__*/ new WeakSet(), /**
   * Writes `<fills>`. Indexes 0 and 1 are the mandatory `none` and `gray125`.
   */ _writeFills = /*#__PURE__*/ new WeakSet(), /**
   * Writes `<borders>`. Index 0 is the empty border, written from an empty edge set.
   */ _writeBorders = /*#__PURE__*/ new WeakSet(), /**
   * Writes `<cellXfs>`. Index 0 is the all-default xf `xfIndex` hands out for a cell with nothing
   * to say, and it carries no `apply…` flag at all.
   */ _writeCellXfs = /*#__PURE__*/ new WeakSet(), /**
   * Writes `<dxfs>`, which is present even when empty: `styles.xml` needs the bootstrap row.
   */ _writeDxfs = /*#__PURE__*/ new WeakSet(), /**
   * Returns the id for a format code, allocating a custom id from 164 upwards when needed.
   */ _numFmtId = /*#__PURE__*/ new WeakSet();
/**
 * The style tables of a workbook being written. Index 0 of every table is the mandatory default
 * Excel expects; `xfIndex` hands out `0` for a cell with nothing to say.
 */ export class StyleTable {
    /**
   * Returns the `s` attribute for a cell.
   */ xfIndex(request) {
        const { numFmt, style } = request;
        // `locked: true` is the OOXML default and writes no `<protection>`, so it is the same xf as null.
        const locked = request.locked === true ? null : request.locked;
        if (numFmt === null && style === null && locked === null) {
            return 0;
        }
        return _class_private_field_get(this, _xfs).add({
            numFmtId: numFmt === null || numFmt === '' ? 0 : _class_private_method_get(this, _numFmtId, numFmtId).call(this, numFmt),
            fontId: style?.font ? _class_private_field_get(this, _fonts).add(style.font) : 0,
            fillId: style?.fill ? _class_private_field_get(this, _fills).add(style.fill) : 0,
            borderId: style?.border ? _class_private_field_get(this, _borders).add(style.border) : 0,
            alignment: style?.alignment ?? null,
            locked
        });
    }
    /**
   * Returns the `dxfId` for a conditional-formatting rule style.
   */ dxfIndex(style) {
        // The number-format id is allocated HERE rather than while serializing, because `<numFmts>` is
        // written before `<dxfs>` — an id allocated during the dxf write would never reach the table.
        // ExcelJS allocates at the same point, in `addDxfStyle`, and shares the one id space.
        if (style.numFmt === undefined) {
            return _class_private_field_get(this, _dxfs).add(style);
        }
        return _class_private_field_get(this, _dxfs).add({
            ...style,
            numFmtId: _class_private_method_get(this, _numFmtId, numFmtId).call(this, style.numFmt)
        });
    }
    /**
   * Serializes `xl/styles.xml`. Child order is schema-fixed.
   */ toXml() {
        const w = new XmlWriter().open('styleSheet', {
            xmlns: MAIN_NS
        });
        _class_private_method_get(this, _writeNumFmts, writeNumFmts).call(this, w);
        _class_private_method_get(this, _writeFonts, writeFonts).call(this, w);
        _class_private_method_get(this, _writeFills, writeFills).call(this, w);
        _class_private_method_get(this, _writeBorders, writeBorders).call(this, w);
        w.open('cellStyleXfs', {
            count: 1
        }).leaf('xf', {
            numFmtId: 0,
            fontId: 0,
            fillId: 0,
            borderId: 0
        }).close();
        _class_private_method_get(this, _writeCellXfs, writeCellXfs).call(this, w);
        w.open('cellStyles', {
            count: 1
        }).leaf('cellStyle', {
            name: 'Normal',
            xfId: 0,
            builtinId: 0
        }).close();
        _class_private_method_get(this, _writeDxfs, writeDxfs).call(this, w);
        return w.close().toString();
    }
    constructor(){
        _class_private_method_init(this, _writeNumFmts);
        _class_private_method_init(this, _writeFonts);
        _class_private_method_init(this, _writeFills);
        _class_private_method_init(this, _writeBorders);
        _class_private_method_init(this, _writeCellXfs);
        _class_private_method_init(this, _writeDxfs);
        _class_private_method_init(this, _numFmtId);
        _class_private_field_init(this, _numFmts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fonts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fills, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _borders, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _xfs, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dxfs, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _numFmts, new Map());
        _class_private_field_set(this, _fonts, new KeyedList([
            null
        ]));
        _class_private_field_set(this, _fills, new KeyedList([
            'none',
            'gray125'
        ]));
        _class_private_field_set(this, _borders, new KeyedList([
            null
        ]));
        _class_private_field_set(this, _xfs, new KeyedList([
            {
                numFmtId: 0,
                fontId: 0,
                fillId: 0,
                borderId: 0,
                alignment: null,
                locked: null
            }
        ]));
        _class_private_field_set(this, _dxfs, new KeyedList());
    }
}
function writeNumFmts(w) {
    if (_class_private_field_get(this, _numFmts).size === 0) {
        return;
    }
    w.open('numFmts', {
        count: _class_private_field_get(this, _numFmts).size
    });
    _class_private_field_get(this, _numFmts).forEach((id, code)=>w.leaf('numFmt', {
            numFmtId: id,
            formatCode: code
        }));
    w.close();
}
function writeFonts(w) {
    w.open('fonts', {
        count: _class_private_field_get(this, _fonts).items.length
    });
    _class_private_field_get(this, _fonts).items.forEach((font)=>{
        if (font === null) {
            w.open('font').leaf('sz', {
                val: 11
            }).leaf('color', {
                theme: 1
            }).leaf('name', {
                val: 'Calibri'
            }).leaf('family', {
                val: 2
            }).leaf('scheme', {
                val: 'minor'
            }).close();
        } else {
            writeFont(w, font, true);
        }
    });
    w.close();
}
function writeFills(w) {
    w.open('fills', {
        count: _class_private_field_get(this, _fills).items.length
    });
    _class_private_field_get(this, _fills).items.forEach((fill)=>{
        w.open('fill');
        if (fill === 'none' || fill === 'gray125') {
            w.leaf('patternFill', {
                patternType: fill
            });
        } else {
            // No companion `<bgColor indexed="64"/>`: a solid pattern is fully described by its
            // foreground color, ExcelJS's writer emits none either, and emitting one made ExcelJS's
            // reader surface a `bgColor: { indexed: 64 }` on native-written bytes alone.
            w.open('patternFill', {
                patternType: 'solid'
            }).leaf('fgColor', {
                rgb: fill.fgColor.argb
            }).close();
        }
        w.close();
    });
    w.close();
}
function writeBorders(w) {
    w.open('borders', {
        count: _class_private_field_get(this, _borders).items.length
    });
    _class_private_field_get(this, _borders).items.forEach((border)=>writeBorder(w, border ?? {}));
    w.close();
}
function writeCellXfs(w) {
    w.open('cellXfs', {
        count: _class_private_field_get(this, _xfs).items.length
    });
    _class_private_field_get(this, _xfs).items.forEach((xf, index)=>{
        if (index === 0) {
            w.leaf('xf', {
                numFmtId: 0,
                fontId: 0,
                fillId: 0,
                borderId: 0,
                xfId: 0
            });
            return;
        }
        writeCellXf(w, xf);
    });
    w.close();
}
function writeDxfs(w) {
    if (_class_private_field_get(this, _dxfs).items.length === 0) {
        w.leaf('dxfs', {
            count: 0
        });
        return;
    }
    w.open('dxfs', {
        count: _class_private_field_get(this, _dxfs).items.length
    });
    _class_private_field_get(this, _dxfs).items.forEach((dxf)=>writeDxf(w, dxf));
    w.close();
}
function numFmtId(code) {
    const builtIn = builtInNumFmtId(code);
    if (builtIn !== undefined) {
        return builtIn;
    }
    const existing = _class_private_field_get(this, _numFmts).get(code);
    if (existing !== undefined) {
        return existing;
    }
    const id = FIRST_CUSTOM_NUM_FMT_ID + _class_private_field_get(this, _numFmts).size;
    _class_private_field_get(this, _numFmts).set(code, id);
    return id;
}
/**
 * Reads an `rgb` attribute as uppercase ARGB, or `undefined` for theme/indexed/auto colors the
 * model cannot carry.
 */ function argbOf(attrs) {
    const { rgb } = attrs;
    if (rgb === undefined || !/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(rgb)) {
        return undefined;
    }
    return {
        argb: (rgb.length === 6 ? `FF${rgb}` : rgb).toUpperCase()
    };
}
/**
 * Whether a boolean-valued element (`<b/>`, `<b val="0"/>`) is on.
 */ function flagOn(attrs) {
    return attrs.val === undefined || attrs.val !== '0' && attrs.val !== 'false';
}
/**
 * The four border edges as a set, for the type guard below.
 */ const BORDER_EDGE_SET = new Set(BORDER_EDGES);
/**
 * Whether an element name is one of the four border edges.
 */ function isBorderEdge(name) {
    return BORDER_EDGE_SET.has(name);
}
/**
 * The elements the font state machine owns. `<color>` is one of them: an edge color carries the
 * same element name and is applied separately, one level below its edge.
 */ const FONT_ELEMENTS = new Set([
    'font',
    'b',
    'i',
    'u',
    'color'
]);
/**
 * The elements the fill state machine owns.
 */ const FILL_ELEMENTS = new Set([
    'fill',
    'patternFill',
    'gradientFill',
    'fgColor',
    'bgColor'
]);
/**
 * The elements the cell-format state machine owns.
 */ const XF_ELEMENTS = new Set([
    'xf',
    'alignment',
    'protection'
]);
/**
 * The object itself when it carries anything, `null` when nothing was read into it.
 */ function nonEmpty(value) {
    return value && Object.keys(value).length > 0 ? value : null;
}
/**
 * Applies a `<color>` to a font, ignoring a theme or indexed color the model cannot carry.
 */ function applyFontColor(font, attrs) {
    const color = argbOf(attrs);
    if (color) {
        font.color = color;
    }
}
/**
 * Reads an `<alignment>`, or `null` when it declares neither axis, or only the spreadsheet defaults.
 *
 * `horizontal="general"` is what a cell with no `<alignment>` already means. LibreOffice writes it,
 * together with `vertical="bottom"`, on every `xf`, cell style 0 included. Read as an alignment,
 * every cell of a plain LibreOffice-saved file carried a style: the import reported `cellStyles`
 * where ExcelJS reported nothing, and `importStyles: true` put `htBottom` on every cell. So
 * `general` is no alignment, and a `bottom` written NEXT TO it is the same default spelled out.
 * A `bottom` on its own is kept: the export writes exactly that for an `htBottom` cell (it never
 * writes `general`), and dropping it lost the class on a round trip.
 */ function readAlignment(attrs) {
    const alignment = {};
    const isGeneral = attrs.horizontal === 'general';
    if (attrs.horizontal !== undefined && !isGeneral) {
        alignment.horizontal = attrs.horizontal;
    }
    if (attrs.vertical !== undefined && !(isGeneral && attrs.vertical === 'bottom')) {
        alignment.vertical = attrs.vertical === 'center' ? 'middle' : attrs.vertical;
    }
    return Object.keys(alignment).length > 0 ? alignment : null;
}
/**
 * Whether an `<alignment>` declares something other than the two axes, which the model does not
 * carry: wrapped or shrunk text, an indent, a rotation. The zeroed spellings LibreOffice writes on
 * every `xf` (`wrapText="false" indent="0" textRotation="0"`) are the defaults, not styling.
 */ function alignmentUncarried(attrs) {
    const on = (value)=>value !== undefined && value !== '0' && value !== 'false';
    return on(attrs.wrapText) || on(attrs.shrinkToFit) || on(attrs.indent) || on(attrs.textRotation);
}
/**
 * The text color of the Normal style in every Excel template: theme color 1 ("Text 1"), no tint.
 */ const DEFAULT_TEXT_COLOR_KEY = 'theme:1:';
/**
 * A key for a `<color>` the model cannot carry (a theme or an indexed one), or `null` for one it
 * carries (`rgb`) or that means the default (`auto`, the system foreground `indexed="64"`).
 */ function uncarriedColorKey(attrs) {
    if (argbOf(attrs) !== undefined) {
        return null;
    }
    if (attrs.theme !== undefined) {
        return `theme:${attrs.theme}:${attrs.tint ?? ''}`;
    }
    return attrs.indexed !== undefined && attrs.indexed !== '64' ? `indexed:${attrs.indexed}` : null;
}
var /**
   * Custom number formats by the id the file gives them.
   */ _customNumFmts = /*#__PURE__*/ new WeakMap(), /**
   * The workbook's fonts, by index.
   */ _fonts1 = /*#__PURE__*/ new WeakMap(), /**
   * Per font index, whether the font has a color the model cannot carry and that is not the
   * Normal style's own.
   */ _uncarriedFonts = /*#__PURE__*/ new WeakMap(), /**
   * The workbook's fills, by index.
   */ _fills1 = /*#__PURE__*/ new WeakMap(), /**
   * Per fill index, whether the fill paints something the model cannot carry: a theme or indexed
   * color, a pattern other than solid, a gradient.
   */ _uncarriedFills = /*#__PURE__*/ new WeakMap(), /**
   * The workbook's borders, by index.
   */ _borders1 = /*#__PURE__*/ new WeakMap(), /**
   * The resolved cell formats, in `<cellXfs>` order.
   */ _cellXfs = /*#__PURE__*/ new WeakMap(), /**
   * The conditional-formatting styles, in `<dxfs>` order.
   */ _dxfs1 = /*#__PURE__*/ new WeakMap(), /**
   * The open elements, innermost last. `#section()` reads the part's top-level table off it.
   */ _path = /*#__PURE__*/ new WeakMap(), /**
   * The `<font>` being read.
   */ _font = /*#__PURE__*/ new WeakMap(), /**
   * The uncarried color key of the `<font>` being read (`uncarriedColorKey`).
   */ _fontColorKey = /*#__PURE__*/ new WeakMap(), /**
   * The uncarried color key of font 0, the Normal style's font, once it is read.
   */ _normalFontColorKey = /*#__PURE__*/ new WeakMap(), /**
   * The `<fill>` being read, when it is one of the workbook's own.
   */ _fill = /*#__PURE__*/ new WeakMap(), /**
   * Whether the workbook `<fill>` being read paints something the model cannot carry.
   */ _fillUncarried = /*#__PURE__*/ new WeakMap(), /**
   * The `<border>` being read.
   */ _border = /*#__PURE__*/ new WeakMap(), /**
   * The border edge whose `<color>` child would apply, when one is open.
   */ _edge = /*#__PURE__*/ new WeakMap(), /**
   * The `<xf>` of `<cellXfs>` being read.
   */ _xf = /*#__PURE__*/ new WeakMap(), /**
   * The `<dxf>` being read.
   */ _dxf = /*#__PURE__*/ new WeakMap(), /**
   * The `<fill>` being read, when it belongs to a `<dxf>`.
   */ _dxfFill = /*#__PURE__*/ new WeakMap(), /**
   * Strips the prefix this part's root element carries. Per instance, so it learns the prefix of
   * the one part being read.
   */ _localName = /*#__PURE__*/ new WeakMap(), /**
   * Where a number-format code too long to keep is recorded, when the caller collects that.
   */ _dropped = /*#__PURE__*/ new WeakMap(), /**
   * The section (`fonts`, `dxfs`, …) the parser is currently inside.
   */ _section = /*#__PURE__*/ new WeakSet(), /**
   * Handles an element's open event, and its close event too when it is self-closing.
   */ _open = /*#__PURE__*/ new WeakSet(), /**
   * Routes an open element to the state machine that owns it.
   */ _openElement = /*#__PURE__*/ new WeakSet(), /**
   * Applies a `<color>` that belongs to a border edge, which lives one level below the edge
   * element and so is matched outside the font's own `<color>` handling.
   */ _applyEdgeColor = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<numFmt>`, which belongs either to the workbook's table or to a `<dxf>`. The code is
   * kept verbatim: stripping `\x` escapes turned `0.0\%` (a literal percent sign) into `0.0%` (a
   * scaling one, 12.5 shown as 1250.0%) and `0\d` into `0d`, which the import then typed as a
   * date. ExcelJS 4.4.0's reader does strip every `\x` (`numfmt-xform.js`), so the two engines disagree on
   * such a code; that divergence is pinned in `enginesParity.unit.js`.
   */ _openNumFmt = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<font>` or one of its children.
   */ _openFontChild = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<fill>` or one of its children.
   */ _openFillChild = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<patternFill>`. Only a solid pattern of the workbook's own table becomes a fill; its
   * color arrives with the `<fgColor>` child. Any other pattern but `none` and the bootstrap
   * `gray125` paints the cell with something the model cannot carry.
   */ _openPatternFill = /*#__PURE__*/ new WeakSet(), /**
   * Applies an `<fgColor>` to whichever fill is open. A workbook fill whose color the model cannot
   * carry is dropped whole, because the fill is nothing but that color, and noted as uncarried so
   * the import still reports `cellStyles`. A `<dxf>` fill's theme or indexed color is lost with
   * nothing recorded (`argbOf`); the import guide says conditional-format colors are read as rgb.
   */ _openFgColor = /*#__PURE__*/ new WeakSet(), /**
   * Applies a `<bgColor>`, which only a `<dxf>` fill carries.
   */ _openBgColor = /*#__PURE__*/ new WeakSet(), /**
   * Opens a `<border>` or one of its edges.
   */ _openBorderChild = /*#__PURE__*/ new WeakSet(), /**
   * Opens an `<xf>` of `<cellXfs>` or one of its children.
   */ _openXfChild = /*#__PURE__*/ new WeakSet(), /**
   * Handles an element's close event, whether the tokenizer fired it or `#open` did.
   */ _close = /*#__PURE__*/ new WeakSet(), /**
   * Routes a closing element to the table it completes.
   */ _closeElement = /*#__PURE__*/ new WeakSet(), /**
   * Files a finished `<font>` under the table it belongs to.
   */ _closeFont = /*#__PURE__*/ new WeakSet(), /**
   * Files a finished `<fill>` under the table it belongs to.
   */ _closeFill = /*#__PURE__*/ new WeakSet(), /**
   * Files a finished `<border>` under the table it belongs to.
   */ _closeBorder = /*#__PURE__*/ new WeakSet(), /**
   * Resolves a finished `<xf>` against the font, fill, border and number-format tables, which are
   * all complete by the time `<cellXfs>` is reached: the schema puts them before it.
   *
   * Font 0 is the Normal style's font, what every cell without a font of its own already shows, so
   * it is no font: Excel for Mac and LibreOffice 4.1 to 6.4 write it with `<color rgb="FF000000"/>`,
   * and read as a font it made every cell (a cell with no `s` uses xf 0) report `cellStyles` and
   * import black text. An xf that points at styling the model cannot carry (`#uncarriedFills`,
   * `#uncarriedFonts`, `alignmentUncarried`) resolves to a style with nothing in it, so the import
   * still reports `cellStyles` for it, as ExcelJS does, and applies nothing.
   */ _closeXf = /*#__PURE__*/ new WeakSet(), /**
   * Files a finished `<dxf>`, whose index is what a `cfRule/@dxfId` points at.
   */ _closeDxf = /*#__PURE__*/ new WeakSet();
/**
 * The state machine behind `parseStyles`. One instance reads one `xl/styles.xml`: the tokenizer is
 * forward-only, so every table is assembled from an element's open event, its children and its
 * close event, and the fields below are that half-built state.
 */ class StylesParser {
    /**
   * Reads the part and returns the tables it resolved.
   */ parse(xml) {
        tokenizeXml(xml, {
            open: (rawName, attrs, selfClosing)=>_class_private_method_get(this, _open, open).call(this, rawName, attrs, selfClosing),
            close: (rawName)=>_class_private_method_get(this, _close, close).call(this, rawName)
        });
        return {
            cellXfs: _class_private_field_get(this, _cellXfs).length > 0 ? _class_private_field_get(this, _cellXfs) : EMPTY_STYLES.cellXfs,
            dxfs: _class_private_field_get(this, _dxfs1)
        };
    }
    /**
   * Starts a reader for one `xl/styles.xml`.
   */ constructor(dropped){
        _class_private_method_init(this, _section);
        _class_private_method_init(this, _open);
        _class_private_method_init(this, _openElement);
        _class_private_method_init(this, _applyEdgeColor);
        _class_private_method_init(this, _openNumFmt);
        _class_private_method_init(this, _openFontChild);
        _class_private_method_init(this, _openFillChild);
        _class_private_method_init(this, _openPatternFill);
        _class_private_method_init(this, _openFgColor);
        _class_private_method_init(this, _openBgColor);
        _class_private_method_init(this, _openBorderChild);
        _class_private_method_init(this, _openXfChild);
        _class_private_method_init(this, _close);
        _class_private_method_init(this, _closeElement);
        _class_private_method_init(this, _closeFont);
        _class_private_method_init(this, _closeFill);
        _class_private_method_init(this, _closeBorder);
        _class_private_method_init(this, _closeXf);
        _class_private_method_init(this, _closeDxf);
        _class_private_field_init(this, _customNumFmts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fonts1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _uncarriedFonts, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fills1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _uncarriedFills, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _borders1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _cellXfs, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dxfs1, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _path, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _font, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fontColorKey, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _normalFontColorKey, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fill, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _fillUncarried, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _border, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _edge, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _xf, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dxf, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dxfFill, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _localName, {
            writable: true,
            value: void 0
        });
        _class_private_field_init(this, _dropped, {
            writable: true,
            value: void 0
        });
        _class_private_field_set(this, _customNumFmts, new Map());
        _class_private_field_set(this, _fonts1, []);
        _class_private_field_set(this, _uncarriedFonts, []);
        _class_private_field_set(this, _fills1, []);
        _class_private_field_set(this, _uncarriedFills, []);
        _class_private_field_set(this, _borders1, []);
        _class_private_field_set(this, _cellXfs, []);
        _class_private_field_set(this, _dxfs1, []);
        _class_private_field_set(this, _path, []);
        _class_private_field_set(this, _font, null);
        _class_private_field_set(this, _fontColorKey, null);
        _class_private_field_set(this, _normalFontColorKey, null);
        _class_private_field_set(this, _fill, null);
        _class_private_field_set(this, _fillUncarried, false);
        _class_private_field_set(this, _border, null);
        _class_private_field_set(this, _edge, null);
        _class_private_field_set(this, _xf, null);
        _class_private_field_set(this, _dxf, null);
        _class_private_field_set(this, _dxfFill, null);
        _class_private_field_set(this, _localName, createLocalName());
        _class_private_field_set(this, _dropped, dropped);
    }
}
function section() {
    return _class_private_field_get(this, _path)[1];
}
function open(rawName, attrs, selfClosing) {
    const name = _class_private_field_get(this, _localName).call(this, rawName);
    const parent = _class_private_field_get(this, _path)[_class_private_field_get(this, _path).length - 1];
    if (!selfClosing) {
        _class_private_field_get(this, _path).push(name);
    }
    _class_private_method_get(this, _openElement, openElement).call(this, name, attrs, parent);
    _class_private_method_get(this, _applyEdgeColor, applyEdgeColor).call(this, name, attrs);
    if (selfClosing) {
        // A self-closing element (`<b/>`, `<xf …/>`, `<protection locked="0"/>`) gets no close
        // event, so its close bookkeeping runs from here.
        _class_private_method_get(this, _close, close).call(this, name);
    }
}
function openElement(name, attrs, parent) {
    if (FONT_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openFontChild, openFontChild).call(this, name, attrs, parent);
    } else if (FILL_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openFillChild, openFillChild).call(this, name, attrs);
    } else if (name === 'border' || isBorderEdge(name)) {
        _class_private_method_get(this, _openBorderChild, openBorderChild).call(this, name, attrs);
    } else if (XF_ELEMENTS.has(name)) {
        _class_private_method_get(this, _openXfChild, openXfChild).call(this, name, attrs);
    } else if (name === 'numFmt') {
        _class_private_method_get(this, _openNumFmt, openNumFmt).call(this, attrs);
    } else if (name === 'dxf') {
        _class_private_field_set(this, _dxf, {});
    }
}
function applyEdgeColor(name, attrs) {
    if (name === 'color' && _class_private_field_get(this, _edge) && _class_private_field_get(this, _border)) {
        const side = _class_private_field_get(this, _border)[_class_private_field_get(this, _edge)];
        const color = argbOf(attrs);
        if (side && color) {
            side.color = color;
        }
    }
}
function openNumFmt(attrs) {
    if (attrs.formatCode === undefined) {
        return;
    }
    const { formatCode } = attrs;
    // Excel caps a code at `MAX_NUM_FMT_CODE_LENGTH` characters. A longer one is the file's own text
    // and was stored whole, and the import then ran its inference (and `recordUnsupported`, which
    // walks the code by code point) once per CELL: one 1 MB code on 20 000 cells took 139 s. It is
    // dropped here, recorded once per `<numFmt>` from a prefix that is enough for the bounded
    // dropped name, and its cells resolve as if no custom format had been declared.
    if (formatCode.length > MAX_NUM_FMT_CODE_LENGTH) {
        _class_private_field_get(this, _dropped)?.recordUnsupported('numFmt', formatCode.slice(0, MAX_NUM_FMT_CODE_LENGTH));
        return;
    }
    // A `<numFmt>` inside a `<dxf>` belongs to that rule's style, not to the workbook's
    // table, so it must not shadow an id the cell formats resolve against.
    if (_class_private_method_get(this, _section, section).call(this) === 'dxfs' && _class_private_field_get(this, _dxf)) {
        _class_private_field_get(this, _dxf).numFmt = formatCode;
    } else {
        // `xsd:unsignedInt` only: `Number()` keyed `0x10` as 16 and `1e3` as 1000, so a code
        // registered under an id the schema does not allow shadowed a real one.
        const id = parseUnsignedIntAttr(attrs.numFmtId);
        if (id !== null) {
            _class_private_field_get(this, _customNumFmts).set(id, formatCode);
        }
    }
}
function openFontChild(name, attrs, parent) {
    if (name === 'font') {
        _class_private_field_set(this, _font, {});
        _class_private_field_set(this, _fontColorKey, null);
        return;
    }
    const font = _class_private_field_get(this, _font);
    if (font === null) {
        return;
    }
    if (name === 'b' && flagOn(attrs)) {
        font.bold = true;
    } else if (name === 'i' && flagOn(attrs)) {
        font.italic = true;
    } else if (name === 'u' && attrs.val !== 'none') {
        font.underline = true;
    } else if (name === 'color' && parent === 'font') {
        applyFontColor(font, attrs);
        _class_private_field_set(this, _fontColorKey, uncarriedColorKey(attrs));
    }
}
function openFillChild(name, attrs) {
    if (name === 'fill') {
        _class_private_field_set(this, _fill, null);
        _class_private_field_set(this, _fillUncarried, false);
        _class_private_field_set(this, _dxfFill, _class_private_method_get(this, _section, section).call(this) === 'dxfs' ? {} : null);
    } else if (name === 'patternFill') {
        _class_private_method_get(this, _openPatternFill, openPatternFill).call(this, attrs);
    } else if (name === 'gradientFill') {
        _class_private_field_set(this, _fillUncarried, _class_private_method_get(this, _section, section).call(this) === 'fills');
    } else if (name === 'fgColor') {
        _class_private_method_get(this, _openFgColor, openFgColor).call(this, attrs);
    } else if (name === 'bgColor') {
        _class_private_method_get(this, _openBgColor, openBgColor).call(this, attrs);
    }
}
function openPatternFill(attrs) {
    if (_class_private_method_get(this, _section, section).call(this) !== 'fills') {
        return;
    }
    const { patternType } = attrs;
    if (patternType === 'solid') {
        _class_private_field_set(this, _fill, {
            type: 'pattern',
            pattern: 'solid',
            fgColor: {
                argb: 'FF000000'
            }
        });
    } else if (patternType !== undefined && patternType !== 'none' && patternType !== 'gray125') {
        _class_private_field_set(this, _fillUncarried, true);
    }
}
function openFgColor(attrs) {
    const fill = _class_private_field_get(this, _fill);
    const dxfFill = _class_private_field_get(this, _dxfFill);
    if (fill && _class_private_method_get(this, _section, section).call(this) === 'fills') {
        const color = argbOf(attrs);
        _class_private_field_set(this, _fill, color ? {
            ...fill,
            fgColor: color
        } : null);
        _class_private_field_set(this, _fillUncarried, color === undefined);
    } else if (dxfFill) {
        const color = argbOf(attrs);
        if (color) {
            dxfFill.fgColor = color;
        }
    }
}
function openBgColor(attrs) {
    const dxfFill = _class_private_field_get(this, _dxfFill);
    if (dxfFill) {
        const color = argbOf(attrs);
        if (color) {
            dxfFill.bgColor = color;
        }
    }
}
function openBorderChild(name, attrs) {
    if (name === 'border') {
        _class_private_field_set(this, _border, {});
        return;
    }
    if (!isBorderEdge(name)) {
        return;
    }
    const border = _class_private_field_get(this, _border);
    if (border && attrs.style !== undefined && attrs.style !== 'none') {
        border[name] = {
            style: attrs.style
        };
        _class_private_field_set(this, _edge, name);
    } else {
        _class_private_field_set(this, _edge, null);
    }
}
function openXfChild(name, attrs) {
    if (name === 'xf') {
        if (_class_private_method_get(this, _section, section).call(this) === 'cellXfs') {
            // Each index is read by its `xsd:unsignedInt` form, and one that is not one reads as the
            // schema default 0: `Number()` took `0x10` as 16 and `1e0` as 1, resolving a built-in date
            // format and a font the file never pointed at.
            _class_private_field_set(this, _xf, {
                numFmtId: parseUnsignedIntAttr(attrs.numFmtId) ?? 0,
                fontId: parseUnsignedIntAttr(attrs.fontId) ?? 0,
                fillId: parseUnsignedIntAttr(attrs.fillId) ?? 0,
                borderId: parseUnsignedIntAttr(attrs.borderId) ?? 0,
                alignment: null,
                locked: null,
                uncarried: false
            });
        }
        return;
    }
    const xf = _class_private_field_get(this, _xf);
    if (xf === null) {
        return;
    }
    if (name === 'alignment') {
        xf.alignment = readAlignment(attrs);
        xf.uncarried = alignmentUncarried(attrs);
    } else if (name === 'protection' && (attrs.locked === '0' || attrs.locked === 'false')) {
        xf.locked = false;
    }
}
function close(rawName) {
    const name = _class_private_field_get(this, _localName).call(this, rawName);
    if (_class_private_field_get(this, _path)[_class_private_field_get(this, _path).length - 1] === name) {
        _class_private_field_get(this, _path).pop();
    }
    _class_private_method_get(this, _closeElement, closeElement).call(this, name);
}
function closeElement(name) {
    if (name === 'font') {
        _class_private_method_get(this, _closeFont, closeFont).call(this);
    } else if (name === 'fill') {
        _class_private_method_get(this, _closeFill, closeFill).call(this);
    } else if (isBorderEdge(name)) {
        _class_private_field_set(this, _edge, null);
    } else if (name === 'border') {
        _class_private_method_get(this, _closeBorder, closeBorder).call(this);
    } else if (name === 'xf') {
        _class_private_method_get(this, _closeXf, closeXf).call(this);
    } else if (name === 'dxf') {
        _class_private_method_get(this, _closeDxf, closeDxf).call(this);
    }
}
function closeFont() {
    const font = nonEmpty(_class_private_field_get(this, _font));
    if (_class_private_method_get(this, _section, section).call(this) === 'dxfs' && _class_private_field_get(this, _dxf)) {
        _class_private_field_get(this, _dxf).font = font ?? undefined;
    } else if (_class_private_method_get(this, _section, section).call(this) === 'fonts') {
        const key = _class_private_field_get(this, _fontColorKey);
        if (_class_private_field_get(this, _fonts1).length === 0) {
            _class_private_field_set(this, _normalFontColorKey, key);
        }
        _class_private_field_get(this, _uncarriedFonts).push(key !== null && key !== _class_private_field_get(this, _normalFontColorKey) && key !== DEFAULT_TEXT_COLOR_KEY);
        _class_private_field_get(this, _fonts1).push(font);
    }
    _class_private_field_set(this, _font, null);
    _class_private_field_set(this, _fontColorKey, null);
}
function closeFill() {
    const dxfFill = _class_private_field_get(this, _dxfFill);
    if (_class_private_method_get(this, _section, section).call(this) === 'dxfs' && _class_private_field_get(this, _dxf) && dxfFill && (dxfFill.bgColor || dxfFill.fgColor)) {
        _class_private_field_get(this, _dxf).fill = {
            type: 'pattern',
            pattern: 'solid',
            ...dxfFill
        };
    } else if (_class_private_method_get(this, _section, section).call(this) === 'fills') {
        _class_private_field_get(this, _fills1).push(_class_private_field_get(this, _fill));
        _class_private_field_get(this, _uncarriedFills).push(_class_private_field_get(this, _fillUncarried));
    }
    _class_private_field_set(this, _fill, null);
    _class_private_field_set(this, _fillUncarried, false);
    _class_private_field_set(this, _dxfFill, null);
}
function closeBorder() {
    const border = nonEmpty(_class_private_field_get(this, _border));
    if (_class_private_method_get(this, _section, section).call(this) === 'dxfs' && _class_private_field_get(this, _dxf)) {
        _class_private_field_get(this, _dxf).border = border ?? undefined;
    } else if (_class_private_method_get(this, _section, section).call(this) === 'borders') {
        _class_private_field_get(this, _borders1).push(border);
    }
    _class_private_field_set(this, _border, null);
}
function closeXf() {
    const xf = _class_private_field_get(this, _xf);
    if (xf === null) {
        return;
    }
    const numFmt = xf.numFmtId === 0 ? null : _class_private_field_get(this, _customNumFmts).get(xf.numFmtId) ?? BUILT_IN_NUM_FMTS[xf.numFmtId] ?? LOCALE_NUM_FMTS[xf.numFmtId] ?? null;
    const isNormalFont = xf.fontId === 0;
    const resolvedFont = isNormalFont ? null : _class_private_field_get(this, _fonts1)[xf.fontId] ?? null;
    const resolvedFill = _class_private_field_get(this, _fills1)[xf.fillId] ?? null;
    const resolvedBorder = _class_private_field_get(this, _borders1)[xf.borderId] ?? null;
    const uncarried = xf.uncarried || _class_private_field_get(this, _uncarriedFills)[xf.fillId] === true || !isNormalFont && _class_private_field_get(this, _uncarriedFonts)[xf.fontId] === true;
    const hasStyle = uncarried || xf.alignment !== null || resolvedFont !== null || resolvedFill !== null || resolvedBorder !== null;
    _class_private_field_get(this, _cellXfs).push({
        numFmt: numFmt === 'General' ? null : numFmt,
        style: hasStyle ? {
            alignment: xf.alignment,
            font: resolvedFont,
            fill: resolvedFill,
            border: resolvedBorder
        } : null,
        locked: xf.locked
    });
    _class_private_field_set(this, _xf, null);
}
function closeDxf() {
    if (_class_private_field_get(this, _dxf)) {
        _class_private_field_get(this, _dxfs1).push(_class_private_field_get(this, _dxf));
        _class_private_field_set(this, _dxf, null);
    }
}
/**
 * Parses `xl/styles.xml` into resolved cell formats and conditional-formatting styles. A number-format
 * code above `MAX_NUM_FMT_CODE_LENGTH` is dropped and, when `dropped` is given, recorded there.
 */ export function parseStyles(xml, dropped = null) {
    return new StylesParser(dropped).parse(xml);
}
