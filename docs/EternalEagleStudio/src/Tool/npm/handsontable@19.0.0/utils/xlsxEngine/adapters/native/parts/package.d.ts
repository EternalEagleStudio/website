import { type DroppedFeatures } from '../../../capabilities';
import type { DefinedNameSnapshot, SheetSnapshot } from '../../../model';
/**
 * What the package layer needs to know about one sheet.
 */
export interface PackageSheet {
    index: number;
    name: string;
    state: SheetSnapshot['state'];
    hasComments: boolean;
}
/**
 * One `<Relationship>` of a `.rels` part.
 */
export interface Relationship {
    id: string;
    type: string;
    target: string;
}
/**
 * One `<sheet>` of `xl/workbook.xml`.
 */
export interface WorkbookSheetEntry {
    name: string;
    /**
     * The relationship id, `''` for a present but empty attribute (a legacy module sheet), or
     * `undefined` when the element carries none.
     */
    relId: string | undefined;
    state: SheetSnapshot['state'];
}
export declare const REL_TYPES: {
    readonly officeDocument: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument";
    readonly worksheet: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet";
    readonly chartsheet: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/chartsheet";
    readonly dialogsheet: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/dialogsheet";
    readonly macrosheet: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/xlMacrosheet";
    readonly intlMacrosheet: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/xlIntlMacrosheet";
    readonly styles: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles";
    readonly sharedStrings: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings";
    readonly sheetMetadata: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata";
    readonly comments: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments";
    readonly vmlDrawing: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/vmlDrawing";
    readonly drawing: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing";
    readonly coreProperties: "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties";
    readonly extendedProperties: "http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties";
    readonly vbaProject: "http://schemas.microsoft.com/office/2006/relationships/vbaProject";
    readonly richValue: "http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue";
    readonly richValueStructure: "http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure";
};
export declare const MAIN_NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
export declare const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
export declare const CONTENT_TYPES: {
    workbook: string;
    worksheet: string;
    styles: string;
    sharedStrings: string;
    sheetMetadata: string;
    comments: string;
    vml: string;
    rels: string;
    xml: string;
    core: string;
    app: string;
};
/**
 * The main-part content types of the five SpreadsheetML workbook kinds this reader reads: `.xlsx`,
 * `.xlsm`, `.xltx`, `.xltm` and the `.xlam` add-in. They share one XML schema — a template, an
 * add-in or a macro-enabled workbook differs only in what else the package carries — so each reads
 * the same way, and the VBA project an add-in carries is recorded as `vbaProject` like an `.xlsm`'s. Lower-cased, because
 * OPC compares a media type's type and subtype case-insensitively.
 */
export declare const SPREADSHEET_MAIN_CONTENT_TYPES: ReadonlySet<string>;
/**
 * The main-part content type of an Excel Binary Workbook (`.xlsb`), lower-cased. Its package has the
 * same layout as an `.xlsx`, but every part is BIFF12 records rather than XML.
 */
export declare const BINARY_WORKBOOK_CONTENT_TYPE: string;
/**
 * The package path of the metadata part that marks a formula cell as a dynamic array (`cm="1"`).
 */
export declare const METADATA_PART = "xl/metadata.xml";
/**
 * Serializes `xl/metadata.xml` exactly as Excel writes it for a workbook with dynamic arrays: one
 * `XLDAPR` metadata type whose single future-metadata block flags `fDynamic`, and one cell
 * metadata record pointing at it. A cell carries `cm="1"` (the 1-based index of that record).
 */
export declare function metadataXml(): string;
/**
 * Serializes `[Content_Types].xml`. The `vml` default is written only when some sheet carries
 * comments, the shared-strings override only when the table is non-empty, and the metadata override
 * only when a dynamic array was written.
 */
export declare function contentTypesXml(sheets: PackageSheet[], hasSharedStrings: boolean, hasMetadata: boolean): string;
/**
 * Serializes `_rels/.rels`.
 */
export declare function rootRelsXml(): string;
/**
 * Serializes `xl/_rels/workbook.xml.rels` and returns the id each sheet was given, in sheet order.
 */
export declare function workbookRelsXml(sheets: PackageSheet[], hasSharedStrings: boolean, hasMetadata: boolean): {
    xml: string;
    sheetRelIds: string[];
};
/**
 * Serializes `xl/worksheets/_rels/sheetN.xml.rels` for a sheet that carries comments.
 */
export declare function sheetRelsXml(index: number): string;
/**
 * Serializes `xl/workbook.xml`. Child order is schema-fixed: `workbookPr`, `bookViews`, `sheets`,
 * `definedNames`, `calcPr`. `fullCalcOnLoad` asks LibreOffice and Google Sheets to compute formulas
 * written without a cached result; Excel recalculates on its own.
 *
 * A defined name that is not a valid name, that spells a cell reference, or that is scoped to a
 * sheet `sheetNames` does not hold is left out, and `DROPPED_FEATURES.definedNamesUnsupported` is
 * recorded once. The definition is written the way a cell formula is: function prefixes added, then
 * escaped as element text. `<definedNames>` is omitted when nothing valid remains.
 */
export declare function workbookXml(sheets: PackageSheet[], sheetRelIds: string[], fullCalcOnLoad: boolean, definedNames: DefinedNameSnapshot[], sheetNames: string[], dropped: DroppedFeatures): string;
/**
 * Serializes `docProps/core.xml`, naming the author. Excel shows "Unknown" for a workbook that
 * names none.
 */
export declare function coreXml(author: string, now: Date): string;
/**
 * Serializes `docProps/app.xml`.
 */
export declare function appXml(sheetNames: string[]): string;
/**
 * What `[Content_Types].xml` declares: the per-part `<Override>` entries and the per-extension
 * `<Default>` entries, which together type every part of a package.
 */
export interface ContentTypes {
    /**
     * FOLDED part path (no leading slash, `foldPartName`) -> content type, from `<Override>`.
     */
    overrides: Map<string, string>;
    /**
     * Lower-cased file extension (no dot) → content type, from `<Default>`.
     */
    defaults: Map<string, string>;
}
/**
 * Parses `[Content_Types].xml` into its two maps, part paths normalized the way the archive keys its
 * entries (no leading slash).
 *
 * BOTH kinds of entry are read. Reading only the overrides left every part a `<Default>` types -
 * and `.rels` is always one of them - with no declared type at all, so a sheet whose `r:id` pointed
 * at `_rels/workbook.xml.rels` passed the worksheet-identity check and read back as an empty sheet.
 */
export declare function parseContentTypes(xml: string): ContentTypes;
/**
 * The content type a package declares for a part, or `undefined` when it declares none. An
 * `<Override>` wins over the `<Default>` for the part's extension, which is what the OPC spec says.
 *
 * The extension is taken from the last segment of the path, not from the whole path: a dot in a
 * DIRECTORY name (`xl/a.b/sheet`) otherwise yielded the extension `b/sheet`, which no `<Default>`
 * can declare, so the answer was right only by accident.
 */
export declare function contentTypeOf(types: ContentTypes, partPath: string): string | undefined;
/**
 * Rewrites a Strict Open XML relationship type to its transitional spelling, so every lookup
 * compares against `REL_TYPES` alone. A transitional type is returned as it is.
 */
export declare function normalizeRelType(type: string): string;
/**
 * Parses a `.rels` part. The type is normalized to its transitional spelling on the way in, which
 * is what lets a strict package resolve its workbook, sheets, styles and shared strings.
 */
export declare function parseRels(xml: string): Relationship[];
/**
 * Resolves a relationship target against the part that declares it. Targets are relative to the
 * source part's directory unless they start with `/`, where they start from the package root.
 *
 * Both kinds are walked segment by segment, so `..` and `.` collapse either way. An absolute target
 * used to lose only its leading slash: `/xl/../[Content_Types].xml` kept its `..`, matched an entry
 * carrying that literal name, and slipped past the parts a sheet may never resolve to.
 */
export declare function resolvePartPath(basePart: string, target: string): string;
/**
 * How many defined names `parseWorkbook` keeps. A name costs a few bytes of the workbook part, so
 * the part's own inflate budget bounds the list; this bounds the set the mapper builds from it.
 */
export declare const MAX_DEFINED_NAMES = 65536;
/**
 * Parses `xl/workbook.xml`: the sheet list in order, the `date1904` flag, and the names the
 * workbook defines (Excel's own `_xlnm.` names left out).
 *
 * A name past `MAX_DEFINED_NAMES` is left out and `DROPPED_FEATURES.definedNamesTruncated` is
 * recorded once. Dropped silently, a formula using such a name stayed live and showed `#NAME?`
 * with nothing in the import result to say why. A definition longer than `MAX_FORMULA_LENGTH` (the
 * cap a cell formula gets; its text stops growing as soon as it crosses the cap) and a name whose
 * `localSheetId` names no sheet are kept as the name alone, flagged `unsupported`, and
 * `DROPPED_FEATURES.definedNamesUnsupported` is recorded once. Left out, a formula over such a name
 * imported live and showed `#NAME?`; flagged, `importFile` imports its cached value.
 */
export declare function parseWorkbook(xml: string, dropped?: DroppedFeatures): {
    sheets: WorkbookSheetEntry[];
    date1904: boolean;
    definedNames: DefinedNameSnapshot[];
};
/**
 * Whether a drawing part places anything on the sheet. Google Sheets links an empty `<xdr:wsDr>`
 * from every sheet it writes, and recording `images` for the bare `<drawing>` reported lost
 * images on every Google file.
 */
export declare function drawingHasAnchor(xml: string): boolean;
