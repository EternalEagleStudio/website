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
    get BINARY_WORKBOOK_CONTENT_TYPE () {
        return BINARY_WORKBOOK_CONTENT_TYPE;
    },
    get CONTENT_TYPES () {
        return CONTENT_TYPES;
    },
    get MAIN_NS () {
        return MAIN_NS;
    },
    get MAX_DEFINED_NAMES () {
        return MAX_DEFINED_NAMES;
    },
    get METADATA_PART () {
        return METADATA_PART;
    },
    get REL_TYPES () {
        return REL_TYPES;
    },
    get R_NS () {
        return R_NS;
    },
    get SPREADSHEET_MAIN_CONTENT_TYPES () {
        return SPREADSHEET_MAIN_CONTENT_TYPES;
    },
    get appXml () {
        return appXml;
    },
    get contentTypeOf () {
        return contentTypeOf;
    },
    get contentTypesXml () {
        return contentTypesXml;
    },
    get coreXml () {
        return coreXml;
    },
    get drawingHasAnchor () {
        return drawingHasAnchor;
    },
    get metadataXml () {
        return metadataXml;
    },
    get normalizeRelType () {
        return normalizeRelType;
    },
    get parseContentTypes () {
        return parseContentTypes;
    },
    get parseRels () {
        return parseRels;
    },
    get parseWorkbook () {
        return parseWorkbook;
    },
    get resolvePartPath () {
        return resolvePartPath;
    },
    get rootRelsXml () {
        return rootRelsXml;
    },
    get sheetRelsXml () {
        return sheetRelsXml;
    },
    get workbookRelsXml () {
        return workbookRelsXml;
    },
    get workbookXml () {
        return workbookXml;
    }
});
const _string = require("../../../../../helpers/string");
const _capabilities = require("../../../capabilities");
const _limits = require("../../../limits");
const _definedNames = require("../../../definedNames");
const _functionPrefixes = require("../../../functionPrefixes");
const _tokenizer = require("../xml/tokenizer");
const _reader = require("../zip/reader");
const _writer = require("../xml/writer");
const OFFICE_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
/**
 * The namespace Excel's "Strict Open XML Spreadsheet" writes every office relationship type under.
 * The tail after it is the same as under `OFFICE_REL`, so a strict type is read by rewriting its
 * prefix to the transitional one and comparing against `REL_TYPES` as usual. The package
 * relationship types (core properties) keep their namespace in a strict file and need no rewrite.
 */ // An XML namespace name compared as text and never fetched; ECMA-376 fixes it with `http`.
const STRICT_OFFICE_REL = 'http://purl.oclc.org/ooxml/officeDocument/relationships'; // NOSONAR
const REL_TYPES = {
    officeDocument: `${OFFICE_REL}/officeDocument`,
    worksheet: `${OFFICE_REL}/worksheet`,
    chartsheet: `${OFFICE_REL}/chartsheet`,
    dialogsheet: `${OFFICE_REL}/dialogsheet`,
    macrosheet: `${OFFICE_REL}/xlMacrosheet`,
    intlMacrosheet: `${OFFICE_REL}/xlIntlMacrosheet`,
    styles: `${OFFICE_REL}/styles`,
    sharedStrings: `${OFFICE_REL}/sharedStrings`,
    sheetMetadata: `${OFFICE_REL}/sheetMetadata`,
    comments: `${OFFICE_REL}/comments`,
    vmlDrawing: `${OFFICE_REL}/vmlDrawing`,
    drawing: `${OFFICE_REL}/drawing`,
    coreProperties: 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties',
    extendedProperties: `${OFFICE_REL}/extended-properties`,
    // Microsoft's own namespace, not the office one: a strict package keeps it as it is, so
    // `normalizeRelType()` has nothing to rewrite here.
    vbaProject: 'http://schemas.microsoft.com/office/2006/relationships/vbaProject',
    // The rich-value parts (`xl/richData`), Microsoft's own namespace too.
    richValue: 'http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue',
    richValueStructure: 'http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure'
};
const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const R_NS = OFFICE_REL;
const CONTENT_TYPES = {
    workbook: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml',
    worksheet: 'application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml',
    styles: 'application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml',
    sharedStrings: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml',
    sheetMetadata: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheetMetadata+xml',
    comments: 'application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml',
    vml: 'application/vnd.openxmlformats-officedocument.vmlDrawing',
    rels: 'application/vnd.openxmlformats-package.relationships+xml',
    xml: 'application/xml',
    core: 'application/vnd.openxmlformats-package.core-properties+xml',
    app: 'application/vnd.openxmlformats-officedocument.extended-properties+xml'
};
const SPREADSHEET_MAIN_CONTENT_TYPES = new Set([
    CONTENT_TYPES.workbook,
    'application/vnd.ms-excel.sheet.macroEnabled.main+xml',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml',
    'application/vnd.ms-excel.template.macroEnabled.main+xml',
    'application/vnd.ms-excel.addin.macroEnabled.main+xml'
].map((type)=>(0, _string.localeLowerCase)(type)));
const BINARY_WORKBOOK_CONTENT_TYPE = (0, _string.localeLowerCase)('application/vnd.ms-excel.sheet.binary.macroEnabled.main');
const METADATA_PART = 'xl/metadata.xml';
/**
 * The namespace of Excel's dynamic-array metadata (`xda:`).
 */ const DYNAMIC_ARRAY_NS = 'http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray';
/**
 * The `ext` uri Excel gives the `XLDAPR` (dynamic array properties) future metadata.
 */ const DYNAMIC_ARRAY_EXT_URI = '{bdbb8cdc-fa1e-496e-a857-3c3f30c029c3}';
function metadataXml() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + `<metadata xmlns="${MAIN_NS}" xmlns:xda="${DYNAMIC_ARRAY_NS}">` + '<metadataTypes count="1">' + '<metadataType name="XLDAPR" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" ' + 'merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1" ' + 'cellMeta="1"/>' + '</metadataTypes>' + '<futureMetadata name="XLDAPR" count="1"><bk><extLst>' + `<ext uri="${DYNAMIC_ARRAY_EXT_URI}"><xda:dynamicArrayProperties fDynamic="1" fCollapsed="0"/></ext>` + '</extLst></bk></futureMetadata>' + '<cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata>' + '</metadata>';
}
function contentTypesXml(sheets, hasSharedStrings, hasMetadata) {
    const w = new _writer.XmlWriter().open('Types', {
        xmlns: 'http://schemas.openxmlformats.org/package/2006/content-types'
    });
    w.leaf('Default', {
        Extension: 'rels',
        ContentType: CONTENT_TYPES.rels
    });
    w.leaf('Default', {
        Extension: 'xml',
        ContentType: CONTENT_TYPES.xml
    });
    if (sheets.some((s)=>s.hasComments)) {
        w.leaf('Default', {
            Extension: 'vml',
            ContentType: CONTENT_TYPES.vml
        });
    }
    w.leaf('Override', {
        PartName: '/xl/workbook.xml',
        ContentType: CONTENT_TYPES.workbook
    });
    sheets.forEach((sheet)=>{
        w.leaf('Override', {
            PartName: `/xl/worksheets/sheet${sheet.index}.xml`,
            ContentType: CONTENT_TYPES.worksheet
        });
    });
    w.leaf('Override', {
        PartName: '/xl/styles.xml',
        ContentType: CONTENT_TYPES.styles
    });
    if (hasSharedStrings) {
        w.leaf('Override', {
            PartName: '/xl/sharedStrings.xml',
            ContentType: CONTENT_TYPES.sharedStrings
        });
    }
    if (hasMetadata) {
        w.leaf('Override', {
            PartName: `/${METADATA_PART}`,
            ContentType: CONTENT_TYPES.sheetMetadata
        });
    }
    sheets.filter((s)=>s.hasComments).forEach((sheet)=>{
        w.leaf('Override', {
            PartName: `/xl/comments${sheet.index}.xml`,
            ContentType: CONTENT_TYPES.comments
        });
    });
    w.leaf('Override', {
        PartName: '/docProps/core.xml',
        ContentType: CONTENT_TYPES.core
    });
    w.leaf('Override', {
        PartName: '/docProps/app.xml',
        ContentType: CONTENT_TYPES.app
    });
    return w.close().toString();
}
/**
 * Serializes a `.rels` part from a relationship list.
 */ function relsXml(rels) {
    const w = new _writer.XmlWriter().open('Relationships', {
        xmlns: PACKAGE_REL
    });
    rels.forEach((rel)=>w.leaf('Relationship', {
            Id: rel.id,
            Type: rel.type,
            Target: rel.target
        }));
    return w.close().toString();
}
function rootRelsXml() {
    return relsXml([
        {
            id: 'rId1',
            type: REL_TYPES.officeDocument,
            target: 'xl/workbook.xml'
        },
        {
            id: 'rId2',
            type: REL_TYPES.coreProperties,
            target: 'docProps/core.xml'
        },
        {
            id: 'rId3',
            type: REL_TYPES.extendedProperties,
            target: 'docProps/app.xml'
        }
    ]);
}
function workbookRelsXml(sheets, hasSharedStrings, hasMetadata) {
    const rels = [
        {
            id: 'rId1',
            type: REL_TYPES.styles,
            target: 'styles.xml'
        }
    ];
    if (hasSharedStrings) {
        rels.push({
            id: `rId${rels.length + 1}`,
            type: REL_TYPES.sharedStrings,
            target: 'sharedStrings.xml'
        });
    }
    if (hasMetadata) {
        rels.push({
            id: `rId${rels.length + 1}`,
            type: REL_TYPES.sheetMetadata,
            target: 'metadata.xml'
        });
    }
    const sheetRelIds = sheets.map((sheet)=>{
        const id = `rId${rels.length + 1}`;
        rels.push({
            id,
            type: REL_TYPES.worksheet,
            target: `worksheets/sheet${sheet.index}.xml`
        });
        return id;
    });
    return {
        xml: relsXml(rels),
        sheetRelIds
    };
}
function sheetRelsXml(index) {
    return relsXml([
        {
            id: 'rId1',
            type: REL_TYPES.comments,
            target: `../comments${index}.xml`
        },
        {
            id: 'rId2',
            type: REL_TYPES.vmlDrawing,
            target: `../drawings/vmlDrawing${index}.vml`
        }
    ]);
}
function workbookXml(sheets, sheetRelIds, fullCalcOnLoad, definedNames, sheetNames, dropped) {
    const w = new _writer.XmlWriter().open('workbook', {
        xmlns: MAIN_NS,
        'xmlns:r': R_NS
    });
    w.leaf('workbookPr', {
        defaultThemeVersion: '164011'
    });
    w.open('bookViews').leaf('workbookView', {
        xWindow: 0,
        yWindow: 0,
        windowWidth: 12000,
        windowHeight: 24000
    }).close();
    w.open('sheets');
    sheets.forEach((sheet, i)=>{
        w.leaf('sheet', {
            name: sheet.name,
            sheetId: sheet.index,
            state: sheet.state === 'visible' ? undefined : sheet.state,
            'r:id': sheetRelIds[i]
        });
    });
    w.close();
    const { entries, skipped } = (0, _definedNames.selectWritableDefinedNames)(definedNames, sheetNames);
    if (skipped) {
        dropped.record(_capabilities.DROPPED_FEATURES.definedNamesUnsupported);
    }
    if (entries.length > 0) {
        w.open('definedNames');
        entries.forEach(({ name, localSheetId, formula })=>{
            w.formulaLeaf('definedName', (0, _functionPrefixes.addFunctionPrefixes)(formula), {
                name,
                localSheetId
            });
        });
        w.close();
    }
    w.leaf('calcPr', {
        calcId: '171027',
        fullCalcOnLoad: fullCalcOnLoad ? '1' : undefined
    });
    return w.close().toString();
}
function coreXml(author, now) {
    const stamp = now.toISOString().replace(/\.\d{3}/, '');
    const w = new _writer.XmlWriter().open('cp:coreProperties', {
        'xmlns:cp': 'http://schemas.openxmlformats.org/package/2006/metadata/core-properties',
        'xmlns:dc': 'http://purl.org/dc/elements/1.1/',
        'xmlns:dcterms': 'http://purl.org/dc/terms/',
        'xmlns:dcmitype': 'http://purl.org/dc/dcmitype/',
        'xmlns:xsi': 'http://www.w3.org/2001/XMLSchema-instance'
    });
    w.leaf('dc:creator', undefined, author);
    w.leaf('cp:lastModifiedBy', undefined, author);
    w.leaf('dcterms:created', {
        'xsi:type': 'dcterms:W3CDTF'
    }, stamp);
    w.leaf('dcterms:modified', {
        'xsi:type': 'dcterms:W3CDTF'
    }, stamp);
    return w.close().toString();
}
function appXml(sheetNames) {
    const w = new _writer.XmlWriter().open('Properties', {
        xmlns: 'http://schemas.openxmlformats.org/officeDocument/2006/extended-properties',
        'xmlns:vt': 'http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes'
    });
    w.leaf('Application', undefined, 'Handsontable');
    w.leaf('DocSecurity', undefined, '0');
    w.leaf('ScaleCrop', undefined, 'false');
    w.open('HeadingPairs').open('vt:vector', {
        size: 2,
        baseType: 'variant'
    });
    w.open('vt:variant').leaf('vt:lpstr', undefined, 'Worksheets').close();
    w.open('vt:variant').leaf('vt:i4', undefined, String(sheetNames.length)).close();
    w.close().close();
    w.open('TitlesOfParts').open('vt:vector', {
        size: sheetNames.length,
        baseType: 'lpstr'
    });
    sheetNames.forEach((name)=>w.leaf('vt:lpstr', undefined, name));
    w.close().close();
    w.leaf('LinksUpToDate', undefined, 'false');
    w.leaf('SharedDoc', undefined, 'false');
    w.leaf('HyperlinksChanged', undefined, 'false');
    w.leaf('AppVersion', undefined, '16.0300');
    return w.close().toString();
}
function parseContentTypes(xml) {
    const overrides = new Map();
    const defaults = new Map();
    const localName = (0, _tokenizer.createLocalName)();
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName, attrs) {
            const name = localName(rawName);
            if (name === 'Override' && attrs.PartName !== undefined) {
                // Folded like every archive lookup: OPC part names compare case-insensitively.
                const partName = (0, _reader.foldPartName)(attrs.PartName.startsWith('/') ? attrs.PartName.slice(1) : attrs.PartName);
                if (!overrides.has(partName)) {
                    overrides.set(partName, attrs.ContentType ?? '');
                }
            } else if (name === 'Default' && attrs.Extension !== undefined) {
                const extension = (0, _string.localeLowerCase)(attrs.Extension);
                if (!defaults.has(extension)) {
                    defaults.set(extension, attrs.ContentType ?? '');
                }
            }
        }
    });
    return {
        overrides,
        defaults
    };
}
function contentTypeOf(types, partPath) {
    const declared = types.overrides.get((0, _reader.foldPartName)(partPath));
    if (declared !== undefined) {
        return declared;
    }
    const fileName = partPath.slice(partPath.lastIndexOf('/') + 1);
    const dot = fileName.lastIndexOf('.');
    return dot === -1 ? undefined : types.defaults.get((0, _string.localeLowerCase)(fileName.slice(dot + 1)));
}
function normalizeRelType(type) {
    return type.startsWith(STRICT_OFFICE_REL) ? `${OFFICE_REL}${type.slice(STRICT_OFFICE_REL.length)}` : type;
}
function parseRels(xml) {
    const rels = [];
    const localName = (0, _tokenizer.createLocalName)();
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName, attrs) {
            if (localName(rawName) === 'Relationship') {
                rels.push({
                    id: attrs.Id ?? '',
                    type: normalizeRelType(attrs.Type ?? ''),
                    target: attrs.Target ?? ''
                });
            }
        }
    });
    return rels;
}
function resolvePartPath(basePart, target) {
    const segments = target.startsWith('/') ? [] : basePart.split('/').slice(0, -1);
    target.split('/').forEach((segment)=>{
        if (segment === '..') {
            segments.pop();
        } else if (segment !== '.' && segment !== '') {
            segments.push(segment);
        }
    });
    return segments.join('/');
}
/**
 * The namespaces a relationship id attribute (`r:id`) may sit in: the transitional one and Excel's
 * Strict Open XML one.
 */ const RELATIONSHIP_ID_NAMESPACES = new Set([
    OFFICE_REL,
    STRICT_OFFICE_REL
]);
/**
 * The prefixes an element's own `xmlns:*` attributes bind to a relationships namespace.
 */ function declaredRelationshipPrefixes(attrs) {
    return Object.keys(attrs).filter((key)=>key.startsWith('xmlns:') && RELATIONSHIP_ID_NAMESPACES.has(attrs[key])).map((key)=>key.slice('xmlns:'.length));
}
/**
 * Tracks which prefixes name the relationships namespace at the current depth of a part, and reads an
 * element's relationship id through them.
 *
 * The prefix is the file's choice, not `r`: a workbook that binds the namespace as
 * `xmlns:rel="..."` writes `rel:id`, and reading the literal `r:id` alone left every sheet of such a
 * file with no part. A declaration on the element itself or on any open ancestor counts, as XML
 * namespace scoping says. `r:id` is still accepted when nothing in scope binds the namespace, which
 * is how a file that omits the declaration has always read.
 */ function createRelationshipIdReader() {
    // The open elements that bind each prefix, as their depths, innermost last. Only the new
    // declarations are recorded: copying the whole list of prefixes in scope for every declaring
    // element made the scope quadratic in the number of declarations.
    const bindings = new Map();
    // What each open element declared, so `close` can unbind exactly that.
    const scopes = [];
    // What the element just opened declared. A self-closing element has no `close`, so its
    // declarations live here only and never reach `bindings`: kept in scope, they leaked to the
    // elements after it.
    let own = new Set();
    return {
        open (attrs, selfClosing) {
            const declared = declaredRelationshipPrefixes(attrs);
            own = new Set(declared);
            if (!selfClosing) {
                own.forEach((prefix)=>{
                    const depths = bindings.get(prefix);
                    if (depths) {
                        depths.push(scopes.length);
                    } else {
                        bindings.set(prefix, [
                            scopes.length
                        ]);
                    }
                });
                scopes.push([
                    ...own
                ]);
            }
        },
        close () {
            scopes.pop()?.forEach((prefix)=>{
                const depths = bindings.get(prefix);
                depths?.pop();
                if (depths?.length === 0) {
                    bindings.delete(prefix);
                }
            });
            own = new Set();
        },
        idOf (attrs) {
            let id;
            let idDepth = -1;
            // The element's own `*:id` attributes are few; the innermost binding among their prefixes wins.
            Object.keys(attrs).forEach((key)=>{
                if (!key.endsWith(':id')) {
                    return;
                }
                const prefix = key.slice(0, -':id'.length);
                const depths = bindings.get(prefix);
                const depth = own.has(prefix) ? Infinity : depths?.[depths.length - 1] ?? -1;
                if (depth > idDepth) {
                    id = attrs[key];
                    idDepth = depth;
                }
            });
            // No fallback to `''`: an absent id must stay distinguishable from the empty one Excel writes
            // for a legacy module sheet, or a broken worksheet entry is skipped as one.
            return id ?? attrs['r:id'];
        }
    };
}
const MAX_DEFINED_NAMES = 65536;
function parseWorkbook(xml, dropped) {
    const sheets = [];
    const definedNames = new Map();
    let date1904 = false;
    let pending = null;
    const localName = (0, _tokenizer.createLocalName)();
    const relationshipIds = createRelationshipIdReader();
    /**
   * Keeps the finished definition, or records one a scope cannot be resolved for.
   */ const finish = ()=>{
        if (!pending) {
            return;
        }
        const { name, sheetName, text, tooLong, orphan } = pending;
        const unsupported = tooLong || orphan;
        // A flagged entry has a key of its own, so it never displaces a valid name of the same scope.
        const key = `${sheetName ?? ''}\u0000${name}${unsupported ? '\u0000unsupported' : ''}`;
        pending = null;
        if (unsupported && dropped?.count(_capabilities.DROPPED_FEATURES.definedNamesUnsupported) === 0) {
            dropped.record(_capabilities.DROPPED_FEATURES.definedNamesUnsupported);
        }
        if (definedNames.size < MAX_DEFINED_NAMES) {
            if (!definedNames.has(key)) {
                definedNames.set(key, unsupported ? {
                    name,
                    formula: '',
                    sheetName,
                    unsupported: true
                } : {
                    name,
                    formula: text.trim(),
                    sheetName
                });
            }
        } else if (!definedNames.has(key) && dropped?.count(_capabilities.DROPPED_FEATURES.definedNamesTruncated) === 0) {
            dropped.record(_capabilities.DROPPED_FEATURES.definedNamesTruncated);
        }
    };
    (0, _tokenizer.tokenizeXml)(xml, {
        close (rawName) {
            relationshipIds.close();
            if (pending && localName(rawName) === 'definedName') {
                finish();
            }
        },
        text (text) {
            if (pending && !pending.tooLong && !pending.orphan) {
                pending.text += text;
                if (pending.text.length > _limits.MAX_FORMULA_LENGTH) {
                    pending.tooLong = true;
                    pending.text = '';
                }
            }
        },
        open (rawName, attrs, selfClosing) {
            const name = localName(rawName);
            relationshipIds.open(attrs, selfClosing);
            if (name === 'sheet') {
                const state = attrs.state === 'hidden' || attrs.state === 'veryHidden' ? attrs.state : 'visible';
                // The count is refused here, while the workbook part is still being tokenized and before a
                // single sheet part has been inflated: each entry costs a full inflate plus a tokenize of
                // the part it names, and they may all name the same part, so nothing else bounds the total.
                if (sheets.length >= _limits.MAX_WORKBOOK_SHEETS) {
                    (0, _limits.throwLimitExceeded)(`The workbook declares more than ${_limits.MAX_WORKBOOK_SHEETS} sheets, ` + 'above the limit this reader accepts.');
                }
                sheets.push({
                    name: attrs.name ?? '',
                    relId: relationshipIds.idOf(attrs),
                    state
                });
            } else if (name === 'workbookPr') {
                date1904 = attrs.date1904 === '1' || attrs.date1904 === 'true';
            } else if (name === 'definedName' && attrs.name && !attrs.name.startsWith('_xlnm.')) {
                let sheetName = null;
                let orphan = false;
                if (attrs.localSheetId !== undefined) {
                    const scope = /^\d+$/.test(attrs.localSheetId) ? sheets[Number(attrs.localSheetId)] : undefined;
                    // A scope that names no sheet cannot be kept as workbook-wide: that would redefine the
                    // name for every sheet. The name is kept flagged, with no definition.
                    if (scope) {
                        sheetName = scope.name;
                    } else {
                        orphan = true;
                    }
                }
                pending = {
                    name: attrs.name,
                    sheetName,
                    text: '',
                    tooLong: false,
                    orphan
                };
                if (selfClosing) {
                    finish();
                }
            }
        }
    });
    return {
        sheets,
        date1904,
        definedNames: [
            ...definedNames.values()
        ]
    };
}
/**
 * The elements of a drawing part (`xdr:wsDr`) that place something on the sheet, matched by the
 * name after any prefix.
 */ const DRAWING_ANCHORS = new Set([
    'twoCellAnchor',
    'oneCellAnchor',
    'absoluteAnchor',
    'pic'
]);
function drawingHasAnchor(xml) {
    let found = false;
    (0, _tokenizer.tokenizeXml)(xml, {
        open (rawName) {
            if (!found && DRAWING_ANCHORS.has(rawName.slice(rawName.indexOf(':') + 1))) {
                found = true;
            }
        }
    });
    return found;
}
