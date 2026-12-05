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
    get createRichValueLookup () {
        return createRichValueLookup;
    },
    get parseRichValueStructures () {
        return parseRichValueStructures;
    },
    get parseRichValues () {
        return parseRichValues;
    },
    get parseValueMetadata () {
        return parseValueMetadata;
    }
});
const _limits = require("../../../limits");
const _numbers = require("../xml/numbers");
const _tokenizer = require("../xml/tokenizer");
/**
 * The error codes of the `_error` rich value structure, by its `errorType` (MS-XLSX 2.3.6.1.3), which
 * is Excel's own `ERROR.TYPE` number minus one: 0 to 6 are the classic codes, 8 to 13 the ones Excel
 * stores only as a rich value. 7 (`#GETTING_DATA`) is a passing state no file keeps, and `#BUSY!` is
 * left out: `ERROR.TYPE` gives it no number, so none can be matched to it. An `errorType` not listed
 * here keeps the cached value the file carries, and records `cellValue:richValue`.
 */ const RICH_VALUE_ERROR_CODES = new Map([
    [
        0,
        '#NULL!'
    ],
    [
        1,
        '#DIV/0!'
    ],
    [
        2,
        '#VALUE!'
    ],
    [
        3,
        '#REF!'
    ],
    [
        4,
        '#NAME?'
    ],
    [
        5,
        '#NUM!'
    ],
    [
        6,
        '#N/A'
    ],
    [
        8,
        '#SPILL!'
    ],
    [
        9,
        '#CONNECT!'
    ],
    [
        10,
        '#BLOCKED!'
    ],
    [
        11,
        '#UNKNOWN!'
    ],
    [
        12,
        '#FIELD!'
    ],
    [
        13,
        '#CALC!'
    ]
]);
/**
 * The rich value structure types of a picture: `_localImage` is a picture placed in the cell
 * ("Place in Cell"), `_webimage` the result of `IMAGE()`.
 */ const PICTURE_STRUCTURE_TYPES = new Set([
    '_localImage',
    '_webimage'
]);
/**
 * The `metadataType` name of rich values in `xl/metadata.xml`.
 */ const RICH_VALUE_METADATA_TYPE = 'XLRICHVALUE';
/**
 * The local name of an element, its namespace prefix dropped: `metadata.xml` writes the rich-value
 * block as `xlrd:rvb`, and the prefix is the file's choice.
 */ function localName(name) {
    return name.slice(name.indexOf(':') + 1);
}
/**
 * Refuses a part that lists more entries than a workbook can have cells: every entry is reached
 * through a cell's `vm`, so a longer list is not a workbook this reader accepts, the bound the
 * shared-string table has too.
 *
 * @param {number} length The entries read so far.
 * @param {string} part What the entries are.
 */ function assertEntryCount(length, part) {
    if (length >= _limits.MAX_WORKBOOK_CELLS) {
        (0, _limits.throwLimitExceeded)(`The ${part} declares more than ${_limits.MAX_WORKBOOK_CELLS} entries, ` + 'above the limit this reader accepts.');
    }
}
function parseValueMetadata(xml) {
    const typeNames = [];
    const richValueBlocks = [];
    const valueBlocks = [];
    let section = null;
    let inBlock = false;
    let blockRecorded = false;
    // A block with no `rvb` or `rc` still takes its place in the list.
    const finishBlock = ()=>{
        if (!blockRecorded) {
            if (section === 'richFuture') {
                richValueBlocks.push(-1);
            } else if (section === 'value') {
                valueBlocks.push(null);
            }
        }
        inBlock = false;
    };
    // The tokenizer fires no `close` for a self-closing element, so `<bk/>` and an empty
    // `<valueMetadata/>` are finished from `open`: a skipped `<bk/>` shifted every later `vm` index.
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName, attrs, selfClosing) {
            const name = localName(rawName);
            if (selfClosing && (name === 'metadataTypes' || name === 'futureMetadata' || name === 'valueMetadata')) {
                return;
            }
            if (name === 'metadataTypes') {
                section = 'types';
            } else if (name === 'futureMetadata') {
                section = attrs.name === RICH_VALUE_METADATA_TYPE ? 'richFuture' : 'otherFuture';
            } else if (name === 'valueMetadata') {
                section = 'value';
            } else if (name === 'metadataType' && section === 'types') {
                assertEntryCount(typeNames.length, 'metadata part');
                typeNames.push(attrs.name ?? '');
            } else if (name === 'bk' && (section === 'richFuture' || section === 'value')) {
                inBlock = true;
                blockRecorded = false;
                if (selfClosing) {
                    finishBlock();
                }
            } else if (name === 'rvb' && section === 'richFuture' && inBlock && !blockRecorded) {
                assertEntryCount(richValueBlocks.length, 'metadata part');
                richValueBlocks.push((0, _numbers.parseUnsignedIntAttr)(attrs.i) ?? -1);
                blockRecorded = true;
            } else if (name === 'rc' && section === 'value' && inBlock && !blockRecorded) {
                const type = (0, _numbers.parseUnsignedIntAttr)(attrs.t);
                const index = (0, _numbers.parseUnsignedIntAttr)(attrs.v);
                assertEntryCount(valueBlocks.length, 'metadata part');
                valueBlocks.push(type === null || index === null ? null : {
                    type,
                    index
                });
                blockRecorded = true;
            }
        },
        close (rawName) {
            const name = localName(rawName);
            if (name === 'bk' && inBlock) {
                finishBlock();
            } else if (name === 'metadataTypes' || name === 'futureMetadata' || name === 'valueMetadata') {
                section = null;
            }
        }
    });
    return valueBlocks.map((block)=>{
        if (block === null || typeNames[block.type - 1] !== RICH_VALUE_METADATA_TYPE) {
            return -1;
        }
        return richValueBlocks[block.index] ?? -1;
    });
}
function parseRichValueStructures(xml) {
    const structures = [];
    let current = null;
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName, attrs, selfClosing) {
            const name = localName(rawName);
            if (name === 's') {
                assertEntryCount(structures.length, 'rich value structure part');
                current = {
                    type: attrs.t ?? '',
                    keys: []
                };
                structures.push(current);
                if (selfClosing) {
                    current = null;
                }
            } else if (name === 'k' && current !== null) {
                assertEntryCount(current.keys.length, 'rich value structure part');
                current.keys.push(attrs.n ?? '');
            }
        },
        close (rawName) {
            if (localName(rawName) === 's') {
                current = null;
            }
        }
    });
    return structures;
}
function parseRichValues(xml) {
    const values = [];
    let current = null;
    let text = null;
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName, attrs, selfClosing) {
            const name = localName(rawName);
            if (name === 'rv') {
                assertEntryCount(values.length, 'rich value part');
                current = {
                    structure: (0, _numbers.parseUnsignedIntAttr)(attrs.s) ?? -1,
                    values: []
                };
                values.push(current);
                if (selfClosing) {
                    current = null;
                }
            } else if (name === 'v' && current !== null) {
                assertEntryCount(current.values.length, 'rich value part');
                if (selfClosing) {
                    current.values.push('');
                } else {
                    text = '';
                }
            }
        },
        text (chunk) {
            if (text !== null) {
                text += chunk;
            }
        },
        close (rawName) {
            const name = localName(rawName);
            if (name === 'v' && current !== null && text !== null) {
                current.values.push(text);
                text = null;
            } else if (name === 'rv') {
                current = null;
            }
        }
    });
    return values;
}
function createRichValueLookup(valueMetadata, structures, richValues) {
    return {
        resolve (vm) {
            const richValue = richValues[valueMetadata[vm - 1] ?? -1];
            const structure = richValue === undefined ? undefined : structures[richValue.structure];
            if (structure === undefined) {
                return null;
            }
            if (PICTURE_STRUCTURE_TYPES.has(structure.type)) {
                return {
                    kind: 'picture'
                };
            }
            if (structure.type === '_error') {
                const errorType = (0, _numbers.parseUnsignedIntAttr)(richValue.values[structure.keys.indexOf('errorType')]);
                const code = errorType === null ? undefined : RICH_VALUE_ERROR_CODES.get(errorType);
                return code === undefined ? {
                    kind: 'other'
                } : {
                    kind: 'error',
                    code
                };
            }
            return {
                kind: 'other'
            };
        }
    };
}
