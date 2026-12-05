// Generated from `features.json` by `npm run generate:feature-manifest`. Do not edit it by hand.
// The XLSX tokens a gate checks (`licensing: "token"`, `gate` "call" or "degrade"), in the order
// `features.json` declares them.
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
    get EXPORT_FILE_CAPABILITY_IDS () {
        return EXPORT_FILE_CAPABILITY_IDS;
    },
    get IMPORT_FILE_CAPABILITY_IDS () {
        return IMPORT_FILE_CAPABILITY_IDS;
    },
    get XLSX_CAPABILITY_IDS () {
        return XLSX_CAPABILITY_IDS;
    },
    get XLSX_FLAG_BY_ID () {
        return XLSX_FLAG_BY_ID;
    },
    get XLSX_TIERS_BY_ID () {
        return XLSX_TIERS_BY_ID;
    }
});
const XLSX_CAPABILITY_IDS = Object.freeze([
    'xlsx:import',
    'xlsx:export',
    'xlsx:formulas',
    'xlsx:layout',
    'xlsx:number_formats',
    'xlsx:comments',
    'xlsx:styles',
    'xlsx:conditional_formatting',
    'xlsx:data_validation',
    'xlsx:protection'
]);
const IMPORT_FILE_CAPABILITY_IDS = Object.freeze([
    'xlsx:import',
    'xlsx:formulas',
    'xlsx:layout',
    'xlsx:comments',
    'xlsx:styles',
    'xlsx:conditional_formatting',
    'xlsx:data_validation',
    'xlsx:protection'
]);
const EXPORT_FILE_CAPABILITY_IDS = Object.freeze([
    'xlsx:export',
    'xlsx:formulas',
    'xlsx:layout',
    'xlsx:number_formats',
    'xlsx:comments',
    'xlsx:styles',
    'xlsx:conditional_formatting',
    'xlsx:data_validation',
    'xlsx:protection'
]);
const XLSX_FLAG_BY_ID = Object.freeze({
    'xlsx:import': 'import',
    'xlsx:export': 'export',
    'xlsx:formulas': 'formulas',
    'xlsx:layout': 'layout',
    'xlsx:number_formats': 'numberFormats',
    'xlsx:comments': 'comments',
    'xlsx:styles': 'styles',
    'xlsx:conditional_formatting': 'conditionalFormatting',
    'xlsx:data_validation': 'dataValidation',
    'xlsx:protection': 'protection'
});
const XLSX_TIERS_BY_ID = Object.freeze({
    'xlsx:import': Object.freeze([
        'professional'
    ]),
    'xlsx:export': Object.freeze([
        'professional'
    ]),
    'xlsx:formulas': Object.freeze([
        'professional'
    ]),
    'xlsx:layout': Object.freeze([
        'professional'
    ]),
    'xlsx:number_formats': Object.freeze([
        'professional'
    ]),
    'xlsx:comments': Object.freeze([
        'professional'
    ]),
    'xlsx:styles': Object.freeze([
        'professional'
    ]),
    'xlsx:conditional_formatting': Object.freeze([
        'professional'
    ]),
    'xlsx:data_validation': Object.freeze([
        'professional'
    ]),
    'xlsx:protection': Object.freeze([
        'professional'
    ])
});
