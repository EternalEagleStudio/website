/**
 * The internal types of the FormulaBuilder plugin. No emitted declaration may name
 * `hyperformula-ui` (see `gridContract.ts`), so the package's module type stays private here.
 */ /**
 * The `hyperformula-ui` module namespace. Not exported: an exported alias would put the package
 * in this file's declaration, and every emitted declaration is compiled without the package
 * (see `gridContract.ts`). Each module that needs it for a `#` field declares its own.
 */ /**
 * The module members the plugin calls. The `builder` setting is checked for every one of them
 * before the plugin enables, so a package version that lacks one is reported by name instead of
 * failing later with `X is not a function`.
 */ export const REQUIRED_CORE_MEMBERS = [
    'FormulaBuilder',
    'PickEmitter',
    'RangeDragTracker',
    'HeaderDragTracker',
    'armTrailingClickSwallow',
    'expandHeaderSpan',
    'fillColor',
    'findDataEdge',
    'formatRef',
    'normalizeRange',
    'readCellText',
    'stepCell'
];
