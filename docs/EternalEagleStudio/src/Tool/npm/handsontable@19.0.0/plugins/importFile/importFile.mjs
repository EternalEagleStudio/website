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
import { BasePlugin } from '../base/index.mjs';
import { throwWithCause } from '../../helpers/errors.mjs';
import { isObject } from '../../helpers/object.mjs';
import { IMPORT_FILE_CAPABILITY_IDS } from '../../utils/xlsxEngine/licenseCapabilities.mjs';
import { getLicenseState, getXlsxEntitlement } from '../../core/license.mjs';
import { formatMissingCapabilitiesWarning, scopeXlsxEntitlement } from '../../utils/xlsxEngine/xlsxEntitlement.mjs';
import { warn } from '../../helpers/console.mjs';
import { detectXlsxEngine, resolveEngineOverride, tryDetectXlsxEngine } from '../../utils/xlsxEngine/detect.mjs';
import { DROPPED_FEATURES, DroppedFeatures, ENGINE_DISPLAY_NAMES } from '../../utils/xlsxEngine/capabilities.mjs';
import { mapWorkbook, resolveImportOptions } from './mapper.mjs';
import { applyImportResult, installImportedStyles, removeImportedStyles, toNamedExpressionInput } from './applier.mjs';
import { hasCellType } from '../../cellTypes/registry.mjs';
import { convertToInferredTypes, inferColumnTypes } from '../../utils/columnTypeInference/index.mjs';
import { LICENSE } from './feature.generated.mjs';
import { assertLicensedCall } from '../../utils/licenseNotification.mjs';
import { hasLicenseCapability } from '../../utils/licenseCapabilities/index.mjs';
export const PLUGIN_KEY = 'importFile';
export const PLUGIN_PRIORITY = 245;
/**
 * The source the DataProvider plugin passes to `loadData()` for a fetch.
 */ const DATA_PROVIDER_LOAD_SOURCE = 'dataProvider';
/**
 * Narrows the raw `importFile` setting to the settings object, or `undefined` for `true`/absent.
 */ function getPluginSettings(settings) {
    return isObject(settings) ? settings : undefined;
}
/**
 * The engine module configured for `format` under `engines`, keyed by format name the way the
 * option is documented and the way `exportFile` reads its own `engines`.
 */ function configuredEngine(hot, format) {
    return getPluginSettings(hot.getSettings()[PLUGIN_KEY])?.engines?.[format];
}
/**
 * Detects the engine from the per-call override or the plugin settings for `format`. Returns
 * `null` instead of throwing when nothing usable was injected.
 */ function tryDetectEngine(hot, override, format) {
    return tryDetectXlsxEngine(resolveEngineOverride(override, configuredEngine(hot, format)), PLUGIN_KEY);
}
/**
 * Detects the engine from the per-call override or the plugin settings and checks it can read the
 * given format. An `engines` map that names no engine for `format`, or names `null`, falls back to
 * the built-in engine – `detectXlsxEngine` reads both the same way – which is what
 * `supportsImportFormat` predicts and what `exportFile` does for the same configuration. Throws a
 * Handsontable error when the injected value does not duck-type to a known engine, or when the
 * detected engine cannot read the format.
 */ function requireEngine(hot, format, override) {
    const injected = resolveEngineOverride(override, configuredEngine(hot, format));
    const detected = detectXlsxEngine(injected, PLUGIN_KEY);
    if (!detected.capabilities.readFormats.includes(format)) {
        throwWithCause(`The ${ENGINE_DISPLAY_NAMES[detected.kind]} xlsx engine cannot import "${format}" files. ` + `Supported formats: ${detected.capabilities.readFormats.join(', ')}.`);
    }
    return detected;
}
/**
 * The sheet names a Formulas engine holds, lower-cased. A formula naming any other sheet cannot
 * resolve in the grid, so the mapper imports its cached value.
 */ function engineSheetNames(engine) {
    const names = typeof engine?.getSheetNames === 'function' ? engine.getSheetNames() : [];
    return new Set(names.map((name)=>name.toLowerCase()));
}
/**
 * Builds the mapper's sizing of an engine sheet (`MapperContext.sheetExtent`): the rows and columns
 * `getSheetDimensions` answers for the sheet of that name. `undefined` for an engine that cannot
 * tell, so the mapper sizes a span by the imported window alone.
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @returns {Function|undefined}
 */ function engineSheetExtent(engine) {
    if (typeof engine?.getSheetId !== 'function' || typeof engine.getSheetDimensions !== 'function') {
        return undefined;
    }
    return (sheetName)=>{
        const sheetId = engine.getSheetId?.(sheetName);
        if (typeof sheetId !== 'number') {
            return undefined;
        }
        const { width, height } = engine.getSheetDimensions?.(sheetId) ?? {
            width: 0,
            height: 0
        };
        return {
            rows: height,
            cols: width
        };
    };
}
/**
 * The named expressions a Formulas engine defines, lower-cased: the workbook-scoped ones and the
 * ones scoped to the grid's own sheet, which HyperFormula resolves first on that sheet. A formula
 * using a name the file defines and the engine does not shows `#NAME?`, so the mapper imports its
 * cached value; a name the engine defines is compared with the file's (`namedExpressionComparison`).
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @param {string|null|undefined} sheetName The engine's name for the grid's sheet.
 * @returns {Set<string>}
 */ function engineNamedExpressions(engine, sheetName) {
    if (typeof engine?.listNamedExpressions !== 'function') {
        return new Set();
    }
    const sheetId = sheetIdOf(engine, sheetName);
    const scoped = sheetId === undefined ? [] : engine.listNamedExpressions(sheetId);
    return new Set([
        ...engine.listNamedExpressions(),
        ...scoped
    ].map((name)=>name.toLowerCase()));
}
/**
 * The engine's id of the grid's sheet, or `undefined` when it holds none of that name.
 *
 * @param {object} engine The Formulas plugin's engine.
 * @param {string|null|undefined} sheetName The engine's name for the grid's sheet.
 * @returns {number|undefined}
 */ function sheetIdOf(engine, sheetName) {
    const sheetId = typeof sheetName === 'string' ? engine.getSheetId?.(sheetName) : undefined;
    return typeof sheetId === 'number' ? sheetId : undefined;
}
/**
 * The scope HyperFormula resolves a name in on the grid's sheet: the sheet's id when the engine
 * defines the name there (it shadows a workbook-scoped one), `undefined` (workbook scope) otherwise.
 *
 * @param {object} engine The Formulas plugin's engine.
 * @param {string} name The name.
 * @param {number|undefined} sheetId The engine's id of the grid's sheet.
 * @returns {number|undefined}
 */ function resolvingScope(engine, name, sheetId) {
    if (sheetId === undefined || typeof engine.listNamedExpressions !== 'function') {
        return undefined;
    }
    const lowered = name.toLowerCase();
    return engine.listNamedExpressions(sheetId).some((listed)=>listed.toLowerCase() === lowered) ? sheetId : undefined;
}
/**
 * Whether a Formulas engine takes a workbook-scoped named expression, through HyperFormula's
 * `isItPossibleToAddNamedExpression`, or `undefined` when the engine has no such method, so no name
 * is handed over.
 */ function namedExpressionCheck(engine) {
    const check = engine?.isItPossibleToAddNamedExpression;
    if (typeof check !== 'function') {
        return undefined;
    }
    // `isItPossibleToAddNamedExpression` checks the name and refuses relative references only: a
    // definition that does not parse (`=A1:`) passes it and registers as a name that evaluates to an
    // error, so the formula is validated as well. Both parse the formula, and HyperFormula's parser
    // throws on a deeply nested one: a throw answers no, so the name is left out instead of the whole
    // import failing.
    return (name, expression)=>{
        const input = toNamedExpressionInput(expression);
        // A string constant HyperFormula's parser refuses (`"a""b"`) is added as the text it spells.
        return (input !== expression || isValidFormula(engine, expression)) && answersTrue(()=>check.call(engine, name, input));
    };
}
/**
 * Whether a Formulas engine defines a name with this expression, in the scope HyperFormula resolves
 * it in on the grid's sheet (that sheet's own name first, else the workbook's), both read in the
 * engine's normalized form (`normalizeFormula` writes exactly what `getNamedExpressionFormula`
 * answers: canonical sheet case, upper-case functions), or `undefined` when the engine cannot answer,
 * so a name it defines is trusted as it is.
 *
 * A name the engine holds as a constant (`addNamedExpression('TaxRate', 0.07)`) stores no formula,
 * and the export writes it as a literal (`0.07`, `"text"`, `TRUE()`). Its value is compared instead
 * with what the file's expression evaluates to (`sameConstant`).
 *
 * @param {NamedExpressionEngine|null|undefined} engine The Formulas plugin's engine.
 * @param {string|null|undefined} sheetName The engine's name for the grid's sheet, which
 * `calculateFormula` evaluates the file's expression against.
 * @returns {NamedExpressionPredicate|undefined}
 */ function namedExpressionComparison(engine, sheetName) {
    if (typeof engine?.getNamedExpressionFormula !== 'function' || typeof engine.normalizeFormula !== 'function') {
        return undefined;
    }
    return (name, expression)=>{
        const input = toNamedExpressionInput(expression);
        const text = input === expression ? undefined : input.slice(1);
        if (text === undefined && !isValidFormula(engine, expression)) {
            return false;
        }
        const sheetId = sheetIdOf(engine, sheetName);
        const scope = resolvingScope(engine, name, sheetId);
        const stored = engine.getNamedExpressionFormula?.(name, scope);
        if (stored === undefined) {
            return sameConstant(engine, {
                name,
                scope,
                expression,
                text
            }, sheetId);
        }
        return text === undefined && answersTrue(()=>stored === engine.normalizeFormula?.(expression));
    };
}
/**
 * Whether a name the engine holds as a constant has the value the file's expression evaluates to.
 * The expression is evaluated by `calculateFormula`, which changes nothing in the engine; a string
 * constant HyperFormula's parser refuses (`"a""b"`) is compared as the text it spells. A value the
 * engine cannot compute (no sheet to evaluate against, an expression that throws) or a range never
 * matches, so the formulas over the name import their cached values.
 *
 * @param {NamedExpressionEngine} engine The Formulas plugin's engine.
 * @param {object} definition The name, the scope the engine resolves it in, the file's definition
 * (`=` included) and, for a string constant, the text it spells.
 * @param {number|undefined} sheetId The engine's id of the grid's sheet.
 * @returns {boolean}
 */ function sameConstant(engine, { name, scope, expression, text }, sheetId) {
    if (typeof engine.getNamedExpressionValue !== 'function' || typeof engine.calculateFormula !== 'function' || sheetId === undefined) {
        return false;
    }
    let computed = text;
    if (text === undefined) {
        try {
            computed = engine.calculateFormula(expression, sheetId);
        } catch  {
            return false;
        }
    }
    const held = engine.getNamedExpressionValue(name, scope);
    if (held === computed) {
        return true;
    }
    // An error value (`#N/A`) is a fresh `DetailedCellError` on every read; its code identifies it.
    return isCellError(held) && isCellError(computed) && held.value === computed.value;
}
/**
 * Whether a value is one of HyperFormula's error values, which carry their code in `value`.
 *
 * @param {*} value The value.
 * @returns {boolean}
 */ function isCellError(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value) && typeof value.value === 'string' && typeof value.type === 'string';
}
/**
 * Whether a Formulas engine registers a function, through HyperFormula's
 * `getRegisteredFunctionNames()` (the names in the engine's own language, custom functions
 * included), or `undefined` when the engine has no such method, so every function is trusted. The
 * list is read once, on the first question.
 *
 * The instance's list leaves out `OFFSET`, which HyperFormula parses into a reference rather than
 * calls, so its name in the engine's language is added (`protectedFunctionNames`): an `OFFSET`
 * array master read as calling an unregistered function kept its covered cells, and its spill
 * showed `#SPILL!`. The class's whole static list is not added: it holds every plugin registered on
 * the class, also the ones an engine built with `functionPlugins` leaves out.
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @returns {Function|undefined}
 */ function functionRegistryCheck(engine) {
    if (typeof engine?.getRegisteredFunctionNames !== 'function') {
        return undefined;
    }
    let names = null;
    return (name)=>{
        if (names === null) {
            const registered = [
                ...engine.getRegisteredFunctionNames?.() ?? [],
                ...protectedFunctionNames(engine)
            ];
            names = new Set(registered.map((fn)=>fn.toUpperCase()));
        }
        return names.has(name);
    };
}
/**
 * The functions HyperFormula provides on every engine, whatever plugins it loads, that
 * `getRegisteredFunctionNames()` leaves out: `OFFSET`, parsed into a reference.
 */ const PROTECTED_FUNCTION_IDS = [
    'OFFSET'
];
/**
 * The names of `PROTECTED_FUNCTION_IDS` in the engine's language, translated by the engine's class
 * (`engine.constructor.getLanguage(language).getFunctionTranslation(id)`), or none when it cannot
 * answer.
 *
 * @param {object} engine The Formulas plugin's engine.
 * @returns {string[]}
 */ function protectedFunctionNames(engine) {
    const EngineClass = engine.constructor;
    try {
        const language = engine.getConfig?.()?.language;
        if (typeof EngineClass?.getLanguage !== 'function' || typeof language !== 'string') {
            return [];
        }
        const translations = EngineClass.getLanguage(language);
        return PROTECTED_FUNCTION_IDS.map((id)=>translations?.getFunctionTranslation?.(id)).filter((fn)=>typeof fn === 'string');
    } catch  {
        // An engine whose class cannot translate the names keeps the instance's list.
        return [];
    }
}
/**
 * Whether a Formulas engine reads an error code as an error, through the error table of its
 * language (`engine.constructor.getLanguage(language).errors`; `#CALC!` is in none of
 * HyperFormula's), or `undefined` when the engine cannot answer, so every code is trusted.
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @returns {Function|undefined}
 */ function errorCodeCheck(engine) {
    const codes = engineErrorCodes(engine);
    return codes.size === 0 ? undefined : (code)=>codes.has(code);
}
/**
 * The error codes of a Formulas engine's language, or none when its class cannot name them.
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @returns {Set<string>}
 */ function engineErrorCodes(engine) {
    const EngineClass = engine?.constructor;
    try {
        const language = engine?.getConfig?.()?.language;
        if (typeof EngineClass?.getLanguage !== 'function' || typeof language !== 'string') {
            return new Set();
        }
        const errors = Object.values(EngineClass.getLanguage(language)?.errors ?? {});
        return new Set(errors.filter((code)=>typeof code === 'string'));
    } catch  {
        // An engine whose class cannot name its errors trusts every code.
        return new Set();
    }
}
/**
 * Whether a Formulas engine evaluates array arithmetic, read from HyperFormula's
 * `getConfig().useArrayArithmetic`, or `undefined` when the engine cannot answer (the mapper then
 * trusts it to spill a dynamic array).
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @returns {boolean|undefined}
 */ function engineArrayArithmetic(engine) {
    if (typeof engine?.getConfig !== 'function') {
        return undefined;
    }
    const enabled = engine.getConfig()?.useArrayArithmetic;
    return typeof enabled === 'boolean' ? enabled : undefined;
}
/**
 * Builds the mapper's live-array probe (`MapperContext.probeLiveArrays`) on the Formulas plugin's
 * engine, or `undefined` when the engine is not a HyperFormula instance that can be copied.
 *
 * The scratch engine is built with the engine's own class (`engine.constructor.buildFromSheets`),
 * so `importFile` imports nothing from HyperFormula and the base bundle keeps it external, and with
 * the engine's own config (array arithmetic, language, custom functions registered on the class).
 * It holds one sheet, named like the engine's sheet for the grid so a reference qualified with it
 * resolves, and the workbook-scoped named expressions the engine defines plus the ones the import
 * adds. A reference to any other engine sheet does not resolve in it, nor does a name the engine
 * scopes to the grid's sheet, nor a name over another engine sheet (`=Rates!$A$1` is `#REF!` there)
 * (`definesName` answers which names it holds): the mapper settles a master reading any of them
 * only on `#SPILL!`, and otherwise leaves it as written.
 *
 * @param {object|null|undefined} engine The Formulas plugin's engine.
 * @param {string|null|undefined} sheetName The engine's name for the grid's sheet.
 * @returns {Function|undefined}
 */ function liveArrayProbe(engine, sheetName) {
    const source = engine;
    const EngineClass = source?.constructor ?? null;
    if (typeof source?.getConfig !== 'function' || typeof EngineClass?.buildFromSheets !== 'function') {
        return undefined;
    }
    const held = source;
    const build = EngineClass.buildFromSheets.bind(EngineClass);
    return (data, namedExpressions)=>{
        const name = typeof sheetName === 'string' && sheetName !== '' ? sheetName : 'Sheet1';
        let scratch;
        try {
            scratch = build({
                [name]: data
            }, held.getConfig());
        } catch  {
            return null;
        }
        const add = (expressionName, expression)=>{
            if (answersTrue(()=>scratch.isItPossibleToAddNamedExpression(expressionName, expression))) {
                try {
                    scratch.addNamedExpression(expressionName, expression);
                } catch  {
                // A name the scratch engine refuses evaluates to `#NAME?` there; the master over it is
                // then an error and left as written.
                }
            }
        };
        let sheet;
        let defined;
        const addAll = ()=>{
            try {
                (typeof held.listNamedExpressions === 'function' ? held.listNamedExpressions() : []).forEach((heldName)=>{
                    add(heldName, held.getNamedExpressionFormula?.(heldName) ?? held.getNamedExpressionValue?.(heldName));
                });
            } catch  {
            // The engine could not list its names; the masters over them are left as written.
            }
            namedExpressions.forEach(({ name: added, formula })=>add(added, toNamedExpressionInput(`=${formula}`)));
        };
        try {
            // Suspended: on a running engine every add re-evaluated the whole scratch sheet. Not a batch,
            // where HyperFormula 3.3 walks the batch's undo entry on every add (quadratic in the names).
            if (typeof scratch.suspendEvaluation === 'function' && typeof scratch.resumeEvaluation === 'function') {
                scratch.suspendEvaluation();
                try {
                    addAll();
                } finally{
                    scratch.resumeEvaluation();
                }
            } else if (typeof scratch.batch === 'function') {
                scratch.batch(addAll);
            } else {
                addAll();
            }
            sheet = scratch.getSheetId(name);
        } catch  {
            // A scratch engine that fails its setup answers nothing; it is not leaked.
            scratch.destroy();
            return null;
        }
        return {
            masterState: (row, col)=>{
                const value = scratch.getCellValue({
                    sheet,
                    row,
                    col
                });
                if (!isCellError(value)) {
                    return null;
                }
                return value.type;
            },
            isPartOfArray: (row, col)=>answersTrue(()=>scratch.isCellPartOfArray({
                        sheet,
                        row,
                        col
                    })),
            spillsValueInto: (row, col)=>answersTrue(()=>scratch.isCellPartOfArray({
                        sheet,
                        row,
                        col
                    }) && (scratch.getCellValue({
                        sheet,
                        row,
                        col
                    }) ?? null) !== null),
            definesName: (lowered)=>{
                // Read once, on the first question; the scratch engine's names change no more. A name over a
                // sheet the scratch engine does not hold is `#REF!` there, so it counts as not defined: a
                // master over it reads outside the probe, like one that names the sheet itself.
                defined ??= new Set(scratch.listNamedExpressions().filter((held)=>{
                    const value = scratch.getNamedExpressionValue(held);
                    return !isCellError(value) || value.type !== 'REF';
                }).map((held)=>held.toLowerCase()));
                return defined.has(lowered);
            },
            destroy: ()=>scratch.destroy()
        };
    };
}
/**
 * Whether a Formulas engine parses the formula. An engine without `validateFormula` is not asked.
 * HyperFormula 3.3's parser overflows the stack (`RangeError`) on about 100 levels of nesting; a
 * formula it throws on is not valid.
 *
 * @param {NamedExpressionEngine|null|undefined} engine The Formulas plugin's engine.
 * @param {string} formula The formula, `=` included.
 * @returns {boolean}
 */ function isValidFormula(engine, formula) {
    return typeof engine?.validateFormula !== 'function' || answersTrue(()=>engine.validateFormula?.(formula));
}
/**
 * Whether a question to the Formulas engine answers `true`. A throw answers `false`.
 *
 * @param {Function} ask The question.
 * @returns {boolean}
 */ function answersTrue(ask) {
    try {
        return ask() === true;
    } catch  {
        return false;
    }
}
/**
 * Records `layoutDirection` as dropped when the workbook's sheet direction disagrees with the grid
 * the result is about to be applied to.
 *
 * Handsontable resolves `layoutDirection` once, while the instance is built, and `metaSchema.ts`
 * documents that a later `updateSettings` throws, so the applier cannot follow the workbook's
 * direction. Recording the mismatch here keeps it inside the plugin's one warning per call; nothing
 * is recorded when the result is not applied. The full reasoning is in this plugin's `AGENTS.md`.
 */ function recordLayoutDirectionMismatch(hot, mapped, apply, dropped) {
    if (!apply || mapped.layoutDirection === undefined) {
        return;
    }
    if (mapped.layoutDirection !== (hot.isRtl() ? 'rtl' : 'ltr')) {
        dropped.record(DROPPED_FEATURES.layoutDirection);
    }
}
/**
 * The cell meta keys only a specific cell type reads. A cell that falls back to `text` drops them,
 * so the grid holds no setting the type it ended up with cannot use.
 */ const TYPE_SPECIFIC_META_KEYS = [
    'source',
    'numericFormat',
    'dateFormat',
    'timeFormat',
    'dateTimeFormat',
    'checkedTemplate',
    'uncheckedTemplate'
];
/**
 * Returns `meta`, or a `text` copy of it when its `type` is not registered in the cell type
 * registry. The mapper shares one meta object between every cell of a format, so the copy is made
 * once per object (`fallbacks`) and the shared object itself is never mutated.
 */ function withRegisteredType(meta, fallbacks, dropped) {
    const { type } = meta;
    if (typeof type !== 'string' || hasCellType(type)) {
        return meta;
    }
    let fallback = fallbacks.get(meta);
    if (fallback === undefined) {
        const copy = {
            ...meta,
            type: 'text'
        };
        TYPE_SPECIFIC_META_KEYS.forEach((key)=>{
            delete copy[key];
        });
        fallback = copy;
        fallbacks.set(meta, fallback);
        dropped.recordUnsupported('cellType', type);
    }
    return fallback;
}
/**
 * Replaces every inferred cell type the cell type registry does not know with `text`, and records
 * `cellType:<name>` for each. A bundle that registers modules one by one may lack a type the
 * inference derives (`dropdown`, `date`, ...); applying it used to throw from `getCellType` after
 * `loadData` had already replaced the data, which left the grid half imported and made every later
 * `updateSettings` call throw the same error. Runs only for a result about to be applied.
 */ function fallBackUnregisteredCellTypes(mapped, dropped) {
    const fallbacks = new Map();
    const { columns, cellsMeta } = mapped;
    if (columns) {
        for(let index = 0; index < columns.length; index++){
            columns[index] = withRegisteredType(columns[index], fallbacks, dropped);
        }
    }
    if (cellsMeta) {
        for(let index = 0; index < cellsMeta.length; index++){
            const entry = cellsMeta[index];
            const meta = withRegisteredType(entry.meta, fallbacks, dropped);
            if (meta !== entry.meta) {
                cellsMeta[index] = {
                    ...entry,
                    meta
                };
            }
        }
    }
}
/**
 * The layout keys a result may carry whose plugin has to be registered for the setting to do
 * anything, keyed by the plugin name `getPlugin` takes.
 */ const LAYOUT_PLUGIN_FEATURES = [
    [
        'mergeCells',
        DROPPED_FEATURES.mergeCells
    ],
    [
        'hiddenRows',
        DROPPED_FEATURES.hiddenRows
    ],
    [
        'hiddenColumns',
        DROPPED_FEATURES.hiddenColumns
    ]
];
/**
 * Records `mergeCells`, `hiddenRows` or `hiddenColumns` as dropped when the result carries a
 * non-empty list for it and the plugin that applies it is not registered. The applier still writes
 * the setting, but nothing reads it, so the merge or the hidden row was lost without a word, while
 * a missing `Comments` or `CustomBorders` plugin was reported. Nothing is recorded for a result
 * that is not applied.
 */ function recordMissingLayoutPlugins(hot, mapped, apply, dropped) {
    if (!apply) {
        return;
    }
    LAYOUT_PLUGIN_FEATURES.forEach(([key, feature])=>{
        const list = mapped[key];
        if (list !== undefined && list.length > 0 && hot.getPlugin(key) === undefined) {
            dropped.record(feature);
        }
    });
}
/**
 * Hands the engine a plain `ArrayBuffer`. A typed array or a `DataView` is copied out of its
 * backing buffer by `byteOffset` and `byteLength`, so a view onto part of a larger buffer reads
 * only its own bytes. The built-in reader takes an `ArrayBuffer` alone and used to report a view
 * as a damaged file; ExcelJS accepted both.
 */ function toArrayBuffer(buffer) {
    if (!ArrayBuffer.isView(buffer)) {
        return buffer;
    }
    const { byteOffset, byteLength } = buffer;
    return buffer.buffer.slice(byteOffset, byteOffset + byteLength);
}
var /**
   * The ticket of the last applying import started on this instance. Each `apply: true` call takes
   * the next ticket before its first `await`, and a call whose ticket is no longer the latest when
   * its read ends is rejected instead of applied, so the import started last always wins.
   */ _latestApplyTicket = /*#__PURE__*/ new WeakMap(), /**
   * The apply ticket `disablePlugin()` took last. An import whose ticket is lower was still reading
   * when the plugin was disabled, so it is not applied even after the plugin is enabled again.
   */ _disabledAtTicket = /*#__PURE__*/ new WeakMap(), /**
   * The apply ticket the last `loadData()` took, when the grid loaded data other than an import's own
   * result (a sheet switch, a host reload). An import whose ticket is lower was still reading then, and
   * applying it would replace the data that was loaded in its place, on another sheet with a sheets bar.
   */ _dataReplacedAtTicket = /*#__PURE__*/ new WeakMap(), /**
   * Whether this plugin is loading an import's result, or running its `beforeImport` listeners, so a
   * `loadData()` made then takes no ticket: the import's own, or one a listener makes to clear the grid
   * before the result lands.
   */ _isApplying = /*#__PURE__*/ new WeakMap(), /**
   * Whether this plugin is loading an import's result into the grid (`applyImportResult()`). Unlike
   * `#isApplying`, it is not set while the `beforeImport` listeners run: settings a listener changes are
   * the host's own.
   */ _isApplyingResult = /*#__PURE__*/ new WeakMap(), /**
   * The style rules the stylesheet holds now, by class name: the ones the last import installed, or the
   * ones `_restoreImportedStyles()` put back.
   */ _installedStyles = /*#__PURE__*/ new WeakMap(), /**
   * The settings payload the plugin is passing to `updateSettings()` while it applies an import's result, or
   * `null`. A payload a listener passes in the meantime is another object (`_isImportSettings()`).
   */ _importSettings = /*#__PURE__*/ new WeakMap(), _importBuffer = /*#__PURE__*/ new WeakSet(), /**
   * Passes one settings payload of an import's result to `updateSettings()`, marked as the plugin's own
   * (`_isImportSettings()`) for as long as the call runs.
   *
   * @param {object} settings The payload.
   */ _applyImportSettings = /*#__PURE__*/ new WeakMap(), /**
   * Emits the warnings of one import call: the engine's dropped-features warning, and the
   * missing-capabilities warning, only when the import recorded a `license:<token>` entry (a feature
   * the file carried, the import was asked to bring over, and the license does not unlock) and the
   * console channel is on. The warning
   * names exactly those tokens, in the order the mapper recorded them (`XLSX_CAPABILITY_IDS` order).
   *
   * @param {DroppedFeatures} dropped The features recorded during the call.
   * @param {XlsxEngineKind} kind The engine that read the file.
   */ _warnDropped = /*#__PURE__*/ new WeakSet(), /**
   * Rejects an xlsx import when the license key names tiers and none of them includes `xlsx:import`.
   * Runs right after `#assertEnabled()`, before any engine detection or file read.
   */ _assertLicensed = /*#__PURE__*/ new WeakSet(), /**
   * Rejects a public call on a disabled plugin (`importFile: false`), the way every other plugin's
   * public methods return early on `!this.enabled`. The methods return promises, so this throws a
   * Handsontable error inside them rather than resolving with nothing.
   */ _assertEnabled = /*#__PURE__*/ new WeakSet(), /**
   * Takes the next apply ticket for an import that applies its result, or `null` for an
   * `apply: false` import. Must run before the call's first `await`.
   */ _takeApplyTicket = /*#__PURE__*/ new WeakSet(), /**
   * Rejects an applying import when a newer applying import started on this instance after it, so
   * an older file that finishes last cannot overwrite the newer one. No hook fires for it.
   */ _assertLatest = /*#__PURE__*/ new WeakSet(), /**
   * Takes an apply ticket when the grid loads data that is not an import's own result, so an import still
   * reading is not applied over it: a sheets bar switch loads another sheet's data, and the result would
   * land in that sheet. A DataProvider fetch takes none: it reloads the rows of the data the import was
   * started on, which the result replaces anyway.
   *
   * @param {Array} data The data being loaded.
   * @param {boolean} initialLoad Whether this is the grid's first load.
   * @param {string} [source] The source of the `loadData()` call.
   */ _onBeforeLoadData = /*#__PURE__*/ new WeakMap(), /**
   * Rejects a call whose grid was destroyed across an `await` or by a hook: `BasePlugin#destroy`
   * deletes `hot`, so continuing would surface as a raw `TypeError`. `phase` names the step the
   * destroy happened in: during the read, or after it and before the result was applied (a
   * `beforeImport` handler).
   */ _assertAlive = /*#__PURE__*/ new WeakSet();
/**
 * @plugin ImportFile
 * @class ImportFile
 *
 * @description
 * The `ImportFile` plugin loads a workbook file into the grid: data, column headers (nested headers
 * with `headerRows`), cell types derived from number formats, dropdown sources from list
 * validations, formulas, comments, read-only cells from sheet protection, merged cells, hidden rows
 * and columns, frozen panes, column widths and row heights. Cell styling is applied with
 * `importStyles: true`; conditional formatting is returned on the result and never applied.
 *
 * XLSX import works out of the box through the built-in engine. Pass an engine module through the
 * `engines` option to read through [ExcelJS](https://github.com/exceljs/exceljs) instead. The plugin
 * reports, in one console warning per import, what the file carried and the grid did not take:
 * what the engine could not read, and what the plugin could not apply. An import that a newer
 * import replaced while its file was being read, or that the plugin was disabled during, prints no
 * warning.
 *
 * @example
 * ::: only-for javascript
 * ```js
 * const hot = new Handsontable(container, {
 *   importFile: true,
 * });
 *
 * const result = await hot.getPlugin('importFile').importFromBlob('xlsx', file, {
 *   colHeaders: 'firstRow',
 * });
 * ```
 * :::
 */ export class ImportFile extends BasePlugin {
    /**
   * Returns the plugin key used to identify this plugin in Handsontable settings.
   */ static get PLUGIN_KEY() {
        return PLUGIN_KEY;
    }
    /**
   * Returns the priority order used to determine the order in which plugins are initialized.
   */ static get PLUGIN_PRIORITY() {
        return PLUGIN_PRIORITY;
    }
    /**
   * Returns the ids of the license capability tokens this plugin gates.
   *
   * @private
   * @returns {string[]}
   */ static get CAPABILITIES() {
        return IMPORT_FILE_CAPABILITY_IDS;
    }
    /**
   * Returns the license token of the plugin, its display name, where it is checked, and the tokens it
   * requires.
   */ static get LICENSE() {
        return LICENSE;
    }
    /**
   * Returns the setting keys that trigger a plugin update when changed via `updateSettings`.
   */ static get SETTING_KEYS() {
        return [
            PLUGIN_KEY
        ];
    }
    /**
   * Tells whether the plugin is loading an import's result into the grid. The sheets bar does not take the
   * settings written then as grid-level values, and records the import's own payloads as the visible sheet's
   * settings (`_isImportSettings()`). It answers `false` while the `beforeImport` listeners run: a setting a
   * listener changes is the host's own.
   *
   * @private
   * @returns {boolean}
   */ _isApplyingImport() {
        return _class_private_field_get(this, _isApplyingResult);
    }
    /**
   * Tells whether a settings payload is one the plugin itself passes to `updateSettings()` while it applies
   * an import's result. The sheets bar records those as the visible sheet's own settings. A payload a
   * listener passes during the import, from `afterLoadData` or `afterUpdateSettings` for example, is the
   * host's own, so it answers `false` for it.
   *
   * @private
   * @param {object} settings The payload `updateSettings()` received.
   * @returns {boolean}
   */ _isImportSettings(settings) {
        return _class_private_field_get(this, _importSettings) !== null && settings === _class_private_field_get(this, _importSettings);
    }
    /**
   * Returns a copy of the style rules the imported stylesheet holds, by class name. The sheets bar keeps
   * them per sheet: the cells of each sheet carry the classes of the file imported into that sheet, while
   * the grid has one stylesheet.
   *
   * @private
   * @returns {object}
   */ _exportImportedStyles() {
        return {
            ..._class_private_field_get(this, _installedStyles)
        };
    }
    /**
   * Replaces the imported stylesheet with the given rules, by class name, the way an import installs
   * them. Empty rules remove the stylesheet. The sheets bar calls it when a sheet arrives, with the rules
   * that sheet kept (`_exportImportedStyles()`).
   *
   * @private
   * @param {object} styles The rules, by class name.
   */ _restoreImportedStyles(styles) {
        _class_private_field_set(this, _installedStyles, installImportedStyles(this.hot, styles));
    }
    /**
   * Enabled unless the `importFile` option is `false`; the engine decides what it can import.
   */ isEnabled() {
        return this.hot.getSettings()[PLUGIN_KEY] !== false;
    }
    /**
   * Enables the plugin functionality for this Handsontable instance.
   */ enablePlugin() {
        if (this.enabled) {
            return;
        }
        this.addHook('beforeLoadData', _class_private_field_get(this, _onBeforeLoadData));
        super.enablePlugin();
    }
    /**
   * Disables the plugin functionality for this Handsontable instance and removes the stylesheet a
   * previous import installed, so `htImported-*` rules stop painting cells whose meta still carries
   * the class. Every import still reading is made stale too: the enabled check at apply time sees
   * only the state at the end of the read, so `importFile: false` and then `true` during a read let
   * that read apply.
   */ disablePlugin() {
        super.disablePlugin();
        removeImportedStyles(this.hot);
        _class_private_field_set(this, _installedStyles, {});
        _class_private_field_set(this, _latestApplyTicket, _class_private_field_get(this, _latestApplyTicket) + 1);
        _class_private_field_set(this, _disabledAtTicket, _class_private_field_get(this, _latestApplyTicket));
    }
    /**
   * Returns `true` when the format can be read: `xlsx`, through the built-in engine or the one
   * configured in `engines`. An engine of unknown shape reads nothing and answers `false`. `'xlsx'` also
   * answers `false` whenever an xlsx import would throw for the license: when the license key names
   * tiers and none of them includes `feat:import_file`, the plugin's own feature, or none includes
   * `xlsx:import`. A key that names no tier is not restricted.
   *
   * @param {string} format The import format, e.g. `'xlsx'`.
   * @returns {boolean}
   */ supportsImportFormat(format) {
        if (format === 'xlsx' && (!hasLicenseCapability(this.hot, LICENSE.capability) || !getXlsxEntitlement(this.hot).import)) {
            return false;
        }
        const detected = tryDetectEngine(this.hot, undefined, format);
        return detected !== null && detected.capabilities.readFormats.includes(format);
    }
    /**
   * Infers a cell type and format for every column of raw, untyped data: rows parsed from a CSV
   * file, pasted text split into cells, or values from an API. Works without an engine.
   *
   * Returns `{ columns, headerRow }`. Each column is `{ settings, confidence, inputFormat, title,
   * stats }`. `settings` holds the column options (`type`, `numericFormat`, `dateFormat`,
   * `dateTimeFormat`, `timeFormat`, `source`, and `data` for object rows) and can be passed to
   * `columns` as it is.
   * `confidence` is the share of values the type reads, `inputFormat` is how the raw values were
   * written, `title` is the header (see the `headerRow` option), and `stats` is set with the `stats`
   * option. A column that no type reads with at least `minConfidence` falls back to `'text'`.
   *
   * The result is deterministic: it reads `sampleSize` rows (the first ones, or with
   * `sampling: 'spread'` rows spaced evenly across the data) and settles an ambiguous column
   * (`1.234`, `12/03/2026`) with `options.locale`, which defaults to the grid's `locale`. The
   * `dateFormats` option lists date formats to read, and `booleanValues` lists words a checkbox
   * column reads as `true` and `false`.
   *
   * @example
   * ```js
   * const importFile = hot.getPlugin('importFile');
   * const result = importFile.inferColumnTypes(rows, { locale: 'de-DE', headerRow: 'auto' });
   *
   * hot.updateSettings({
   *   columns: result.columns.map(({ settings }) => settings),
   *   colHeaders: result.columns.map(({ title }) => title),
   *   data: importFile.convertToInferredTypes(rows, result),
   * });
   * ```
   * @throws {Error} When the license key names tiers and none of them includes Import from file.
   */ inferColumnTypes(data, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        return inferColumnTypes(data, {
            ...options,
            locale: options?.locale || this.hot.getSettings().locale
        });
    }
    /**
   * Returns a copy of `data` with every value converted to what its column's inferred cell type
   * stores: a number for `numeric`, `YYYY-MM-DD` for `date`, `YYYY-MM-DDTHH:mm:ss` for
   * `intl-datetime`, `HH:mm:ss` for `time`, and a boolean for `checkbox`. A `Date` converts to its
   * local date and time. A value the column cannot read, such as a `Total` row, is kept as it is, so the
   * cell type's validator marks it. When the result found a header row, that row is left out.
   * `data` itself is not changed.
   * @throws {Error} When the license key names tiers and none of them includes Import from file.
   */ convertToInferredTypes(data, result) {
        assertLicensedCall(this.hot, LICENSE);
        return convertToInferredTypes(data, result);
    }
    /**
   * Reads a workbook from an `ArrayBuffer` (or a view onto one, such as a `Uint8Array`) and maps it
   * into an `ImportResult`. Applies the result to the grid unless `options.apply` is `false`
   * or a `beforeImport` hook returns `false`.
   *
   * When a newer import that applies its result starts on the same instance before this one
   * finishes, this one is not applied and the returned promise rejects: the import started last
   * wins. An `apply: false` import neither cancels another import nor is cancelled by one. Turning
   * the plugin off (`importFile: false`) while the file is being read rejects the import too, even
   * when the plugin is turned back on before the read ends. So does a {@link Core#loadData} call made
   * while the file is being read, for example a sheets bar switch: the result is not applied over
   * the data loaded in the meantime.
   *
   * @param {string} format The import format, e.g. `'xlsx'`.
   * @param {ArrayBuffer|ArrayBufferView} buffer The file's bytes.
   * @param {ImportOptions} [options] Import options.
   * @returns {Promise<ImportResult>}
   * @throws {Error} The returned promise rejects when the license key names tiers and none of them includes Import from file.
   */ async importFromArrayBuffer(format, buffer, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        _class_private_method_get(this, _assertLicensed, assertLicensed).call(this, format);
        const detected = requireEngine(this.hot, format, options.engine);
        // Validated before the ticket is taken, so a call refused for an option never cancels an import
        // in flight.
        const resolved = resolveImportOptions(options);
        return _class_private_method_get(this, _importBuffer, importBuffer).call(this, format, buffer, resolved, detected, _class_private_method_get(this, _takeApplyTicket, takeApplyTicket).call(this, resolved));
    }
    /**
   * Reads a workbook from a `Blob` (e.g. a `File` from an `<input type="file">`) and maps it into
   * an `ImportResult`. Applies the result to the grid unless `options.apply` is `false` or a
   * `beforeImport` hook returns `false`.
   *
   * When a newer import that applies its result starts on the same instance before this one
   * finishes, this one is not applied and the returned promise rejects: the import started last
   * wins. An `apply: false` import neither cancels another import nor is cancelled by one. Turning
   * the plugin off (`importFile: false`) while the file is being read rejects the import too, even
   * when the plugin is turned back on before the read ends. So does a {@link Core#loadData} call made
   * while the file is being read, for example a sheets bar switch: the result is not applied over
   * the data loaded in the meantime.
   *
   * @param {string} format The import format, e.g. `'xlsx'`.
   * @param {Blob} blob The file.
   * @param {ImportOptions} [options] Import options.
   * @returns {Promise<ImportResult>}
   * @throws {Error} The returned promise rejects when the license key names tiers and none of them includes Import from file.
   */ async importFromBlob(format, blob, options = {}) {
        assertLicensedCall(this.hot, LICENSE);
        _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
        _class_private_method_get(this, _assertLicensed, assertLicensed).call(this, format);
        // Detected, validated and ticketed before the first `await`, so a call refused for its format,
        // its engine or an option never cancels an import in flight, and the order of the tickets is the
        // order of the calls.
        const detected = requireEngine(this.hot, format, options.engine);
        const resolved = resolveImportOptions(options);
        const ticket = _class_private_method_get(this, _takeApplyTicket, takeApplyTicket).call(this, resolved);
        const buffer = await blob.arrayBuffer();
        if (!this.hot) {
            throwWithCause('ImportFile: the Handsontable instance was destroyed while the file was being read.');
        }
        return _class_private_method_get(this, _importBuffer, importBuffer).call(this, format, buffer, resolved, detected, ticket);
    }
    /**
   * Removes the instance-owned stylesheet installed by a previous import before the base plugin
   * teardown runs.
   */ destroy() {
        // `BasePlugin#destroy` deletes `hot`; a second direct `destroy()` must not throw inside core's
        // teardown loop and leave the plugins after this one undestroyed.
        if (!this.hot) {
            return;
        }
        removeImportedStyles(this.hot);
        super.destroy();
    }
    constructor(...args){
        super(...args), /**
   * Reads, maps and (unless `apply: false`) applies one workbook. `ticket` is `null` for an
   * `apply: false` call, which never touches the grid and so takes no part in the ordering.
   */ _class_private_method_init(this, _importBuffer), _class_private_method_init(this, _warnDropped), _class_private_method_init(this, _assertLicensed), _class_private_method_init(this, _assertEnabled), _class_private_method_init(this, _takeApplyTicket), _class_private_method_init(this, _assertLatest), _class_private_method_init(this, _assertAlive), _class_private_field_init(this, _latestApplyTicket, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _disabledAtTicket, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _dataReplacedAtTicket, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isApplying, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _isApplyingResult, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _installedStyles, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _importSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _applyImportSettings, {
            writable: true,
            value: void 0
        }), _class_private_field_init(this, _onBeforeLoadData, {
            writable: true,
            value: void 0
        }), _class_private_field_set(this, _latestApplyTicket, 0), _class_private_field_set(this, _disabledAtTicket, 0), _class_private_field_set(this, _dataReplacedAtTicket, 0), _class_private_field_set(this, _isApplying, false), _class_private_field_set(this, _isApplyingResult, false), _class_private_field_set(this, _installedStyles, {}), _class_private_field_set(this, _importSettings, null), _class_private_field_set(this, _applyImportSettings, (settings)=>{
            _class_private_field_set(this, _importSettings, settings);
            try {
                this.hot.updateSettings(settings);
            } finally{
                _class_private_field_set(this, _importSettings, null);
            }
        }), _class_private_field_set(this, _onBeforeLoadData, (data, initialLoad, source)=>{
            if (_class_private_field_get(this, _isApplying) || source === DATA_PROVIDER_LOAD_SOURCE) {
                return;
            }
            _class_private_field_set(this, _latestApplyTicket, _class_private_field_get(this, _latestApplyTicket) + 1);
            _class_private_field_set(this, _dataReplacedAtTicket, _class_private_field_get(this, _latestApplyTicket));
        });
    }
}
async function importBuffer(format, buffer, resolved, detected, ticket) {
    const dropped = new DroppedFeatures();
    const workbook = await detected.adapter.read(toArrayBuffer(buffer), detected.module, dropped);
    // The read is the one async boundary: `BasePlugin#destroy` deletes `hot`, so a grid torn down
    // while the file was being parsed has nothing left to apply the result to.
    _class_private_method_get(this, _assertAlive, assertAlive).call(this, 'while the workbook was being read');
    _class_private_method_get(this, _assertLatest, assertLatest).call(this, ticket);
    const formulasPlugin = this.hot.getPlugin('formulas');
    const commentsPlugin = this.hot.getPlugin('comments');
    const customBordersPlugin = this.hot.getPlugin('customBorders');
    const formulasEnabled = formulasPlugin?.enabled === true;
    // The mapping reads named expression values from the engine, which it refuses while the Formulas plugin
    // holds its recalculation (`batchEvaluation`).
    if (formulasPlugin?.enabled) {
        formulasPlugin.flushEngineEvaluation();
    }
    // Scoped to the import's own tokens, so the warning and the `license:` entries never name an
    // export-only token (`xlsx:export`, `xlsx:number_formats`).
    const entitlement = scopeXlsxEntitlement(getXlsxEntitlement(this.hot), IMPORT_FILE_CAPABILITY_IDS);
    const mapped = mapWorkbook(workbook, resolved, {
        formulasEnabled,
        commentsEnabled: commentsPlugin?.enabled === true,
        customBordersEnabled: customBordersPlugin?.enabled === true,
        formulaSheetNames: formulasEnabled ? engineSheetNames(formulasPlugin?.engine) : undefined,
        formulaSheetName: formulasEnabled ? formulasPlugin?.sheetName ?? undefined : undefined,
        formulaNamedExpressions: formulasEnabled ? engineNamedExpressions(formulasPlugin?.engine, formulasPlugin?.sheetName) : undefined,
        canAddNamedExpression: formulasEnabled ? namedExpressionCheck(formulasPlugin?.engine) : undefined,
        definesNamedExpression: formulasEnabled ? namedExpressionComparison(formulasPlugin?.engine, formulasPlugin?.sheetName) : undefined,
        sheetExtent: formulasEnabled ? engineSheetExtent(formulasPlugin?.engine) : undefined,
        registersFunction: formulasEnabled ? functionRegistryCheck(formulasPlugin?.engine) : undefined,
        arrayArithmetic: formulasEnabled ? engineArrayArithmetic(formulasPlugin?.engine) : undefined,
        recognizesErrorCode: formulasEnabled ? errorCodeCheck(formulasPlugin?.engine) : undefined,
        probeLiveArrays: formulasEnabled ? liveArrayProbe(formulasPlugin?.engine, formulasPlugin?.sheetName) : undefined,
        entitlement
    }, dropped);
    recordLayoutDirectionMismatch(this.hot, mapped, resolved.apply, dropped);
    recordMissingLayoutPlugins(this.hot, mapped, resolved.apply, dropped);
    if (resolved.apply) {
        fallBackUnregisteredCellTypes(mapped, dropped);
    }
    const result = {
        ...mapped,
        dropped: dropped.list(),
        engine: {
            kind: detected.kind,
            version: detected.version
        }
    };
    if (!resolved.apply) {
        _class_private_method_get(this, _warnDropped, warnDropped).call(this, dropped, detected.kind);
        return result;
    }
    // `updateSettings({ importFile: false })` during the read disables the plugin without deleting
    // `hot`, and a late apply would put the imported stylesheet back on a disabled plugin.
    _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
    _class_private_method_get(this, _assertAlive, assertAlive).call(this, 'before the import was applied');
    // Warned only once the guards passed, so an import they reject logs nothing about data that never
    // reached the grid (review round 12).
    _class_private_method_get(this, _warnDropped, warnDropped).call(this, dropped, detected.kind);
    _class_private_field_set(this, _isApplying, true);
    let canceled;
    try {
        canceled = this.hot.runHooks('beforeImport', result, format) === false;
    } finally{
        _class_private_field_set(this, _isApplying, false);
    }
    if (canceled) {
        return result;
    }
    // A `beforeImport` handler may destroy the grid, or start a newer import.
    _class_private_method_get(this, _assertAlive, assertAlive).call(this, 'before the import was applied');
    _class_private_method_get(this, _assertLatest, assertLatest).call(this, ticket);
    _class_private_field_set(this, _isApplying, true);
    _class_private_field_set(this, _isApplyingResult, true);
    try {
        applyImportResult(this.hot, result, {
            importLayout: resolved.importLayout && entitlement.layout,
            updateSettings: _class_private_field_get(this, _applyImportSettings),
            onStylesInstalled: (styles)=>{
                _class_private_field_set(this, _installedStyles, styles);
            }
        });
    } finally{
        _class_private_field_set(this, _isApplying, false);
        _class_private_field_set(this, _isApplyingResult, false);
    }
    this.hot.runHooks('afterImport', result, format);
    return result;
}
function warnDropped(dropped, kind) {
    dropped.warn(kind);
    const tokens = dropped.licenseTokens();
    if (tokens.length > 0 && getLicenseState(this.hot).channels.console) {
        warn(formatMissingCapabilitiesWarning('import', tokens));
    }
}
function assertLicensed(format) {
    if (format === 'xlsx' && !getXlsxEntitlement(this.hot).import) {
        throwWithCause('ImportFile: the license does not unlock "xlsx:import".');
    }
}
function assertEnabled() {
    // A destroyed plugin is not `enabled` either; name the real cause rather than `importFile: false`.
    if (!this.hot) {
        throwWithCause('ImportFile: the Handsontable instance is destroyed, so nothing can be imported.');
    }
    if (!this.enabled) {
        throwWithCause('ImportFile: the plugin is disabled (`importFile: false`), so nothing can be imported.');
    }
}
function takeApplyTicket(options) {
    if (!options.apply) {
        return null;
    }
    _class_private_field_set(this, _latestApplyTicket, _class_private_field_get(this, _latestApplyTicket) + 1);
    return _class_private_field_get(this, _latestApplyTicket);
}
function assertLatest(ticket) {
    if (ticket === null || ticket === _class_private_field_get(this, _latestApplyTicket)) {
        return;
    }
    // A plugin still disabled names that cause, as it did before the disable took a ticket.
    _class_private_method_get(this, _assertEnabled, assertEnabled).call(this);
    if (ticket < _class_private_field_get(this, _disabledAtTicket)) {
        throwWithCause('ImportFile: the plugin was disabled while the file was being read, so its result was not ' + 'applied.');
    }
    if (ticket < _class_private_field_get(this, _dataReplacedAtTicket)) {
        throwWithCause('ImportFile: the grid\'s data was replaced while the file was being read, so its result was ' + 'not applied.');
    }
    throwWithCause('ImportFile: a newer import started before this one finished, so its result was not applied.');
}
function assertAlive(phase) {
    if (!this.hot) {
        throwWithCause(`ImportFile: the Handsontable instance was destroyed ${phase}.`);
    }
}
