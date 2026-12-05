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
    get readWorkbook () {
        return readWorkbook;
    },
    get readWorkbookDefinedNames () {
        return readWorkbookDefinedNames;
    },
    get sheetRelationships () {
        return sheetRelationships;
    }
});
const _errors = require("../../../../helpers/errors");
const _string = require("../../../../helpers/string");
const _capabilities = require("../../capabilities");
const _limits = require("../../limits");
const _model = require("../../model");
const _threadedComments = require("../../threadedComments");
const _comments = require("./parts/comments");
const _package = require("./parts/package");
const _richValues = require("./parts/richValues");
const _sharedStrings = require("./parts/sharedStrings");
const _styles = require("./parts/styles");
const _worksheetReader = require("./parts/worksheetReader");
const _reader = require("./zip/reader");
const _streams = require("./zip/streams");
/**
 * The `.rels` part that belongs to a part, or `[]` when it has none.
 */ async function relsOf(archive, partPath) {
    const slash = partPath.lastIndexOf('/');
    const dir = slash === -1 ? '' : partPath.slice(0, slash + 1);
    const file = partPath.slice(slash + 1);
    const relsPath = `${dir}_rels/${file}.rels`;
    return archive.has(relsPath) ? (0, _package.parseRels)(await archive.text(relsPath)) : [];
}
/**
 * Indexes relationships by id, so a per-sheet lookup does not scan the whole list. A workbook
 * declaring N sheets and N relationships made that scan cost O(sheets x rels): 625 kB of XML spent
 * 15.6 s in it, while the same file with one relationship spent 2.2 s.
 *
 * It narrows what a duplicate id resolves to, on purpose: the FIRST relationship carrying an id
 * wins and `targetOf` then type-filters that one entry, where the scan it replaced filtered across
 * every relationship carrying the id. So a malformed workbook declaring `rId1` twice - styles
 * first, worksheet second - used to read the sheet and is now refused with "the sheet X has no
 * part". An id is unique per part by the OPC spec, so the file was already lying about which part
 * it names, and refusing it is the answer this reader gives every other ambiguous archive.
 */ function relsById(rels) {
    const byId = new Map();
    rels.forEach((rel)=>{
        if (!byId.has(rel.id)) {
            byId.set(rel.id, rel);
        }
    });
    return byId;
}
function sheetRelationships(entries, rels) {
    const byId = relsById(rels);
    return entries.map((entry)=>entry.relId === undefined ? undefined : byId.get(entry.relId));
}
/**
 * Finds the target of the first relationship of a type, resolved against the source part.
 */ function targetOf(rels, type, sourcePart) {
    const rel = rels.find((r)=>r.type === type);
    return rel ? (0, _package.resolvePartPath)(sourcePart, rel.target) : null;
}
/**
 * The part `[Content_Types].xml` names, for a package that declares one.
 */ const CONTENT_TYPES_PART = '[Content_Types].xml';
/**
 * The part names this reader refuses to read as a worksheet whatever the package says about them,
 * FOLDED (`foldPartName`), because OPC compares part names case-insensitively and so does the archive.
 *
 * `openPackage` collects the parts one read really resolved, which is not a floor: a workbook that
 * declares no shared-strings relationship never puts `xl/sharedStrings.xml` into that set, so what
 * the set refuses was decided by the attacker's own relationship list. These four names are the
 * package's own plumbing under the conventional layout and are never a sheet.
 */ const NEVER_WORKSHEET_PARTS = new Set([
    CONTENT_TYPES_PART,
    'xl/workbook.xml',
    'xl/styles.xml',
    'xl/sharedStrings.xml'
].map(_reader.foldPartName));
/**
 * Whether a FOLDED part path is a relationship part. `.rels` parts live under a `_rels/` directory
 * and carry that extension, and no package layout makes one a worksheet.
 */ function isRelationshipPart(partPath) {
    return partPath.endsWith('.rels') || partPath.startsWith('_rels/') || partPath.includes('/_rels/');
}
/**
 * Whether a part a sheet's `r:id` resolved to may be read as a worksheet.
 *
 * A relationship target is the file's own text, so it may name ANY part of the package: `xl/../../
 * [Content_Types].xml` normalizes back inside the archive and was tokenized as a worksheet, which
 * yielded an empty sheet with no diagnostic.
 *
 * The package-part test is a FLOOR, not a fallback. It used to run only where the package declared
 * no type, and the declaration is the attacker's text too: one
 * `<Default Extension="xml" ContentType="…spreadsheetml.worksheet+xml"/>` types every `.xml` part
 * of the package as a worksheet, so a sheet could point at `xl/workbook.xml`, the shared strings or
 * the styles and read back as an empty sheet again. The plumbing is refused first, and a declared
 * type can only narrow what is left. A package that declares nothing types no part at all, so
 * there the floor is the whole check - which is how a package carrying no `[Content_Types].xml`
 * still reads, as before.
 *
 * The declared type is compared case-insensitively: OPC compares a media type's type and subtype
 * that way, and `...spreadsheetml.Worksheet+xml` was refused over one capital letter. A part typed
 * only by the generic XML `<Default>` (`GENERIC_XML_CONTENT_TYPES`) is treated as undeclared: OPC
 * does not require an `<Override>` per sheet, the relationship that named the part already says it
 * is a worksheet, and such a package was refused as having "no worksheet part". The floor above
 * still applies to it.
 */ function isWorksheetPart(opened, partPath) {
    const folded = (0, _reader.foldPartName)(partPath);
    if (opened.packageParts.has(folded) || NEVER_WORKSHEET_PARTS.has(folded) || isRelationshipPart(folded)) {
        return false;
    }
    const declared = (0, _package.contentTypeOf)(opened.contentTypes, partPath);
    const normalized = declared === undefined ? undefined : (0, _string.localeLowerCase)(declared.trim());
    return normalized === undefined || GENERIC_XML_CONTENT_TYPES.has(normalized) || normalized === _package.CONTENT_TYPES.worksheet;
}
/**
 * The archive path a VBA project is stored under by every writer that stores one.
 */ const VBA_PROJECT_PART = 'xl/vbaProject.bin';
/**
 * The generic XML media types, lower-cased. A main part typed only by one of these — in practice
 * the `<Default Extension="xml" ContentType="application/xml"/>` every package declares — has no
 * kind declared at all, so it is treated like an undeclared one.
 */ const GENERIC_XML_CONTENT_TYPES = new Set([
    'application/xml',
    'text/xml'
]);
/**
 * Refuses a main part this reader cannot read, before a byte of it is tokenized.
 *
 * Acceptance used to be a ZIP with a workbook part at the officeDocument target, and the part's
 * declared type was never read: an `.xlsb` — the same package layout, BIFF12 records in place of
 * XML — tokenized to nothing and came back as a workbook with zero sheets, and any other OOXML
 * document moved into the layout read the same way. An `.xlsb` is named for what it is, by its
 * type or, where the package declares none, by its `.bin` main part. Any declared type outside
 * the five spreadsheet kinds is refused by name. A package that declares NO type for its main part
 * (or carries no `[Content_Types].xml` at all) still reads, as it always has — and so does one whose
 * only word on it is the generic XML `<Default>` every package carries for `.xml`, which says the
 * part is XML and nothing about which kind.
 */ function assertSpreadsheetMainPart(contentTypes, workbookPath) {
    const declared = (0, _package.contentTypeOf)(contentTypes, workbookPath);
    const normalized = declared === undefined ? undefined : (0, _string.localeLowerCase)(declared.trim());
    if (normalized === _package.BINARY_WORKBOOK_CONTENT_TYPE || (0, _string.localeLowerCase)(workbookPath).endsWith('.bin')) {
        (0, _errors.throwWithCause)('the file is an Excel Binary Workbook (.xlsb), which the built-in engine does not read. ' + 'Save it as .xlsx.');
    }
    if (normalized !== undefined && !GENERIC_XML_CONTENT_TYPES.has(normalized) && !_package.SPREADSHEET_MAIN_CONTENT_TYPES.has(normalized)) {
        (0, _errors.throwWithCause)(`the main part "${workbookPath}" is declared as "${declared}", ` + 'which is not a spreadsheet workbook.');
    }
}
/**
 * The media type an OpenDocument spreadsheet stores in its `mimetype` entry. A template carries the
 * same type with `-template` appended, so the comparison is by prefix.
 */ const OPENDOCUMENT_SPREADSHEET_TYPE = 'application/vnd.oasis.opendocument.spreadsheet';
/**
 * Refuses an archive with no workbook part, saying what the archive holds instead where that tells
 * the user what to do. An OpenDocument spreadsheet saved under an Excel name is named by its
 * `mimetype` entry. Entry names that use backslashes as separators are named too: `readZip`
 * rewrites them only when no name holds a slash, so a mix of both reaches this sentence. Anything
 * else keeps the plain sentence.
 */ async function refuseMissingWorkbook(archive, workbookPath) {
    const mimetype = archive.has('mimetype') ? (0, _string.localeLowerCase)((await archive.text('mimetype')).trim()) : '';
    if (mimetype.startsWith(OPENDOCUMENT_SPREADSHEET_TYPE)) {
        (0, _errors.throwWithCause)('the file is an OpenDocument spreadsheet (.ods), not an Excel workbook. Save it as .xlsx.');
    }
    const backslashed = workbookPath.replace(/\//g, '\\');
    const names = archive.names().filter((name)=>name.includes('\\'));
    const example = names.find((name)=>(0, _reader.foldPartName)(name) === (0, _reader.foldPartName)(backslashed)) ?? names[0];
    if (example !== undefined) {
        (0, _errors.throwWithCause)(`The archive has no workbook part at "${workbookPath}". Its entry names use backslashes ` + `as path separators (such as "${example}"), which the ZIP format does not allow.`);
    }
    (0, _errors.throwWithCause)(`The archive has no workbook part at "${workbookPath}".`);
}
async function readWorkbookDefinedNames(buffer) {
    const archive = await (0, _reader.readZip)(buffer);
    try {
        const rootRels = archive.has('_rels/.rels') ? (0, _package.parseRels)(await archive.text('_rels/.rels')) : [];
        const workbookPath = targetOf(rootRels, _package.REL_TYPES.officeDocument, '') ?? 'xl/workbook.xml';
        return archive.has(workbookPath) ? (0, _package.parseWorkbook)(await archive.text(workbookPath)).definedNames : [];
    } finally{
        archive.release();
    }
}
/**
 * Opens the archive and the workbook-level parts. Any failure here means the bytes are not a
 * workbook this reader understands.
 */ async function openPackage(buffer, dropped) {
    const archive = await (0, _reader.readZip)(buffer);
    const rootRels = archive.has('_rels/.rels') ? (0, _package.parseRels)(await archive.text('_rels/.rels')) : [];
    const workbookPath = targetOf(rootRels, _package.REL_TYPES.officeDocument, '') ?? 'xl/workbook.xml';
    const contentTypes = archive.has(CONTENT_TYPES_PART) ? (0, _package.parseContentTypes)(await archive.text(CONTENT_TYPES_PART)) : {
        overrides: new Map(),
        defaults: new Map()
    };
    assertSpreadsheetMainPart(contentTypes, workbookPath);
    if (!archive.has(workbookPath)) {
        await refuseMissingWorkbook(archive, workbookPath);
    }
    const { sheets, date1904, definedNames } = (0, _package.parseWorkbook)(await archive.text(workbookPath), dropped);
    const workbookRels = await relsOf(archive, workbookPath);
    const stylesPath = targetOf(workbookRels, _package.REL_TYPES.styles, workbookPath);
    const stringsPath = targetOf(workbookRels, _package.REL_TYPES.sharedStrings, workbookPath);
    const metadataPath = targetOf(workbookRels, _package.REL_TYPES.sheetMetadata, workbookPath);
    const richValuesPath = targetOf(workbookRels, _package.REL_TYPES.richValue, workbookPath);
    const structuresPath = targetOf(workbookRels, _package.REL_TYPES.richValueStructure, workbookPath);
    const packageParts = new Set([
        CONTENT_TYPES_PART,
        workbookPath
    ].map(_reader.foldPartName));
    [
        stylesPath,
        stringsPath,
        metadataPath,
        richValuesPath,
        structuresPath
    ].forEach((path)=>{
        if (path !== null) {
            packageParts.add((0, _reader.foldPartName)(path));
        }
    });
    return {
        archive,
        workbookPath,
        workbookRels,
        sheets,
        date1904,
        definedNames,
        packageParts,
        contentTypes,
        // Detected from the package's own index only: the project is binary and is never inflated.
        hasVbaProject: workbookRels.some((rel)=>rel.type === _package.REL_TYPES.vbaProject) || archive.has(VBA_PROJECT_PART),
        richValueParts: metadataPath !== null && richValuesPath !== null && structuresPath !== null ? {
            metadata: metadataPath,
            values: richValuesPath,
            structures: structuresPath
        } : null,
        styles: stylesPath && archive.has(stylesPath) ? (0, _styles.parseStyles)(await archive.text(stylesPath), dropped) : _styles.EMPTY_STYLES,
        sharedStrings: stringsPath && archive.has(stringsPath) ? (0, _sharedStrings.parseSharedStrings)(await archive.text(stringsPath)) : {
            strings: [],
            rich: []
        }
    };
}
/**
 * The sheet kinds a `<sheet>` may resolve to besides a worksheet, by relationship type, each with
 * the name it is dropped under. The model holds worksheets and nothing else, so such a sheet is
 * skipped and recorded; the sheets around it keep their order. A `<sheet>` of any of these kinds
 * used to refuse the WHOLE workbook with `the sheet "Chart1" has no part`, because the lookup
 * asked for a worksheet relationship and found none.
 */ const NON_WORKSHEET_SHEET_TYPES = new Map([
    [
        _package.REL_TYPES.chartsheet,
        _capabilities.DROPPED_FEATURES.chartSheets
    ],
    [
        _package.REL_TYPES.dialogsheet,
        _capabilities.DROPPED_FEATURES.dialogSheets
    ],
    [
        _package.REL_TYPES.macrosheet,
        _capabilities.DROPPED_FEATURES.macroSheets
    ],
    [
        _package.REL_TYPES.intlMacrosheet,
        _capabilities.DROPPED_FEATURES.macroSheets
    ]
]);
/**
 * A part's text, for a sheet about to tokenize it, charging the archive budget for every read of
 * the same part past the first.
 *
 * The memo inflates a shared part once, but each `<sheet>` naming it is tokenized again, and an
 * empty sheet charges a single cell: 2048 sheets over one 40 MB cell-less part sat inside every
 * budget, 64 of them took 36.7 s, and the whole list extrapolated to about twenty minutes. A repeat
 * costs what a copy of the part would (two bytes per character, the decoded charge), so the total
 * tokenized across the read stays under the inflated-bytes budget however the sheets alias.
 *
 * The repeats the sheet list announces are charged together with the FIRST read, before the part
 * is tokenized at all. Charged one by one as they came, 64 sheets over one 6 MB part were refused
 * only after about twenty full parses (1.4 s, 160 MB of heap) that the refusal then threw away. A
 * read nobody planned for (a comments part two sheets share) is still charged when it happens.
 */ async function partToTokenize(archive, partPath, ledger) {
    const text = await archive.text(partPath);
    const key = (0, _reader.foldPartName)(partPath);
    const used = (ledger.used.get(key) ?? 0) + 1;
    const paid = ledger.paid.get(key) ?? 0;
    // The first read pays for itself through the inflate; every planned or extra read is charged.
    const payFor = paid === 0 ? Math.max(ledger.planned.get(key) ?? 1, 1) : Math.max(used - paid, 0);
    const repeats = paid === 0 ? payFor - 1 : payFor;
    if (repeats > 0) {
        archive.chargeReread(partPath, text.length * 2 * repeats);
    }
    ledger.used.set(key, used);
    ledger.paid.set(key, paid + payFor);
    return text;
}
/**
 * The worksheet part a sheet's relationship names, or `null` when it names none.
 */ function worksheetPathOf(opened, sheetRel) {
    return targetOf(sheetRel ? [
        sheetRel
    ] : [], _package.REL_TYPES.worksheet, opened.workbookPath);
}
/**
 * The relationship ids of a sheet's drawing parts that place at least one anchor on it. A drawing
 * part is read (and charged like every other part) only to answer this: Google Sheets links an
 * empty `<xdr:wsDr>` from every sheet, so a bare `<drawing>` is no sign of an image. A drawing part
 * that cannot be tokenized is answered as holding one, so a picture is never reported kept on a
 * guess; a limit refusal still ends the read.
 */ async function imageDrawingIds(archive, sheetRels, sheetPath, ledger) {
    const ids = new Set();
    for (const rel of sheetRels){
        const drawingPath = rel.type === _package.REL_TYPES.drawing ? (0, _package.resolvePartPath)(sheetPath, rel.target) : null;
        if (drawingPath !== null && archive.has(drawingPath)) {
            // eslint-disable-next-line no-await-in-loop -- one part at a time, each charged as it is read.
            const xml = await partToTokenize(archive, drawingPath, ledger);
            let anchored;
            try {
                anchored = (0, _package.drawingHasAnchor)(xml);
            } catch  {
                anchored = true;
            }
            if (anchored) {
                ids.add(rel.id);
            }
        }
    }
    return ids;
}
/**
 * The lookup a sheet's value-metadata cells resolve through, built once per read from the parts
 * `OpenedPackage.richValueParts` names, or `null` when the workbook lacks one of them, one does not
 * parse, or one passes a limit. The parts are read only for a sheet that asks, so a workbook whose
 * sheets hold no such cell never inflates them. They are optional: a workbook that imported before
 * the reader knew them must not be refused over them, so a limit refusal costs only the error codes,
 * and the archive budget gives back what the refused part was charged (`zip/reader.ts`).
 */ function richValuesOf(opened, ledger) {
    const parts = opened.richValueParts;
    opened.richValues ??= (async ()=>{
        if (parts === null || !opened.archive.has(parts.metadata) || !opened.archive.has(parts.values) || !opened.archive.has(parts.structures)) {
            return null;
        }
        try {
            const valueMetadata = (0, _richValues.parseValueMetadata)(await partToTokenize(opened.archive, parts.metadata, ledger));
            const structures = (0, _richValues.parseRichValueStructures)(await partToTokenize(opened.archive, parts.structures, ledger));
            const richValues = (0, _richValues.parseRichValues)(await partToTokenize(opened.archive, parts.values, ledger));
            return (0, _richValues.createRichValueLookup)(valueMetadata, structures, richValues);
        } catch  {
            return null;
        }
    })();
    return opened.richValues;
}
/**
 * Settles the error cells of a sheet that carry value metadata. A rich error writes its own code
 * (`#SPILL!`, `#CALC!`, ...) over the cached `#VALUE!` Excel stores for it; a picture records
 * `images`; another rich value (a linked data type, an error type with no code) records
 * `cellValue:richValue`. A cell the parts
 * do not resolve keeps its cached value, and is taken for a picture when it has no formula or calls
 * `IMAGE`.
 */ function settleRichValueCells(cells, lookup, dropped) {
    cells.forEach(({ cell, vm, pictureIfUnresolved })=>{
        const resolved = lookup?.resolve(vm) ?? null;
        if (resolved === null ? pictureIfUnresolved : resolved.kind === 'picture') {
            dropped.record(_capabilities.DROPPED_FEATURES.images);
        } else if (resolved?.kind === 'other') {
            dropped.record(_capabilities.DROPPED_FEATURES.cellValueRichValue);
        } else if (resolved?.kind === 'error') {
            if (cell.formula === null) {
                cell.value = resolved.code;
            } else {
                cell.formula.result = resolved.code;
            }
        }
    });
}
/**
 * Reads one worksheet into the snapshot. The sheet's relationship is the one its `r:id` resolved
 * to, or `undefined` when the workbook declares none — which is refused here, as is a part the
 * archive does not hold.
 */ async function readSheet(opened, entry, sheetRel, snapshot, budget, dropped, ledger) {
    const sheetPath = worksheetPathOf(opened, sheetRel);
    if (sheetPath === null || !opened.archive.has(sheetPath)) {
        (0, _errors.throwWithCause)('The workbook could not be parsed by the native engine: ' + `the sheet "${entry.name}" has no part.`);
    }
    if (!isWorksheetPart(opened, sheetPath)) {
        (0, _errors.throwWithCause)('The workbook could not be parsed by the native engine: ' + `the sheet "${entry.name}" has no worksheet part.`);
    }
    // The sheet's rels and comments sit inside the same `try` as the sheet itself, so a malformed
    // companion part is reported with the same engine prefix as a malformed worksheet.
    try {
        const sheetRels = await relsOf(opened.archive, sheetPath);
        const commentsPath = targetOf(sheetRels, _package.REL_TYPES.comments, sheetPath);
        const comments = commentsPath && opened.archive.has(commentsPath) ? (0, _comments.parseComments)(await partToTokenize(opened.archive, commentsPath, ledger)) : new Map();
        comments.forEach((text, ref)=>{
            comments.set(ref, (0, _threadedComments.noteToComment)(text, dropped));
        });
        const imageDrawings = await imageDrawingIds(opened.archive, sheetRels, sheetPath, ledger);
        const xml = await partToTokenize(opened.archive, sheetPath, ledger);
        // A workbook with no rich-value parts leaves the cells to the parser, which judges them in place.
        const richValueCells = opened.richValueParts === null ? undefined : [];
        snapshot.sheets.push((0, _worksheetReader.parseWorksheet)(xml, {
            name: entry.name,
            state: entry.state,
            styles: opened.styles,
            sharedStrings: opened.sharedStrings,
            comments,
            imageDrawings,
            richValueCells,
            date1904: opened.date1904,
            dropped,
            budget
        }));
        if (richValueCells !== undefined && richValueCells.length > 0) {
            settleRichValueCells(richValueCells, await richValuesOf(opened, ledger), dropped);
        }
    } catch (error) {
        if ((0, _limits.isLimitError)(error)) {
            throw error;
        }
        (0, _errors.throwWithCause)(`The workbook could not be parsed by the native engine: ${error.message}`);
    }
}
/**
 * The dropped name a `<sheet>` is skipped under, or `undefined` for a sheet to read. A chart, dialog
 * or macro sheet is known by its relationship's type. A legacy module sheet has none at all: Excel
 * writes it as `<sheet name="Module1" r:id=""/>`, with no relationship and no part, and refusing it
 * refused the whole workbook (`the sheet "Module1" has no part`). It is a macro sheet, so it is
 * recorded under `macroSheets`. A NON-empty `r:id` that resolves to nothing is still refused, and so is
 * a `<sheet>` with no id attribute at all: only the present and empty form is a module sheet.
 */ function skippedSheetAs(entry, sheetRel) {
    if (sheetRel === undefined) {
        return entry.relId === '' ? _capabilities.DROPPED_FEATURES.macroSheets : undefined;
    }
    return NON_WORKSHEET_SHEET_TYPES.get(sheetRel.type);
}
/**
 * Reads every sheet the workbook declares, in order, into the snapshot. Sheets are read one at a
 * time so the cell caps can refuse a workbook before the next one is allocated. A sheet that is
 * not a worksheet (a chart, dialog, macro or legacy module sheet) is skipped and recorded as
 * dropped.
 */ async function readSheets(opened, snapshot, budget, dropped) {
    const sheetRels = sheetRelationships(opened.sheets, opened.workbookRels);
    const sheets = opened.sheets.map((entry, index)=>{
        const sheetRel = sheetRels[index];
        const skippedAs = skippedSheetAs(entry, sheetRel);
        return {
            entry,
            sheetRel,
            skippedAs
        };
    });
    const ledger = {
        planned: new Map(),
        paid: new Map(),
        used: new Map()
    };
    sheets.forEach(({ sheetRel, skippedAs })=>{
        const sheetPath = skippedAs === undefined ? worksheetPathOf(opened, sheetRel) : null;
        if (sheetPath !== null) {
            const key = (0, _reader.foldPartName)(sheetPath);
            ledger.planned.set(key, (ledger.planned.get(key) ?? 0) + 1);
        }
    });
    for (const { entry, sheetRel, skippedAs } of sheets){
        if (skippedAs !== undefined) {
            dropped.record(skippedAs);
        } else {
            // eslint-disable-next-line no-await-in-loop -- the per-sheet sequencing this function's JSDoc states.
            await readSheet(opened, entry, sheetRel, snapshot, budget, dropped, ledger);
        }
    }
}
async function readWorkbook(buffer, dropped) {
    (0, _streams.assertNativeEngineGlobals)();
    if (buffer.byteLength > _limits.MAX_INPUT_BYTES) {
        (0, _limits.throwLimitExceeded)(`The workbook is ${buffer.byteLength} bytes, ` + `above the ${_limits.MAX_INPUT_BYTES}-byte limit this reader accepts.`);
    }
    let opened;
    try {
        opened = await openPackage(buffer, dropped);
    } catch (error) {
        // A declared limit refused the file before any sheet was read (the sheet count, the total
        // inflated bytes): that refusal is the reader's own contract and is reported as it was raised.
        if ((0, _limits.isLimitError)(error)) {
            throw error;
        }
        (0, _errors.throwWithCause)(`The workbook could not be parsed by the native engine: ${error.message}`);
    }
    const snapshot = (0, _model.createWorkbookSnapshot)();
    const budget = {
        declaredCells: 0
    };
    snapshot.definedNames = opened.definedNames;
    if (opened.hasVbaProject) {
        dropped.record(_capabilities.DROPPED_FEATURES.vbaProject);
    }
    try {
        await readSheets(opened, snapshot, budget, dropped);
    } finally{
        // Every part is inflated at most once per read and held as a string until the read ends, so the
        // memo is dropped with the read rather than left on the archive.
        opened.archive.release();
    }
    if (budget.translatedFormulaChars) {
        snapshot.translatedFormulaChars = budget.translatedFormulaChars;
    }
    return snapshot;
}
