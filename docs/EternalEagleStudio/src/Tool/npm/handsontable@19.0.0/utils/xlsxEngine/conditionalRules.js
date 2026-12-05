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
    get isUnreadConditionalRuleKind () {
        return isUnreadConditionalRuleKind;
    },
    get isWritableConditionalRule () {
        return isWritableConditionalRule;
    },
    get timePeriodFormula () {
        return timePeriodFormula;
    }
});
const _capabilities = require("./capabilities");
/**
 * The rule kinds whose look lives in child elements (`<colorScale>`, `<dataBar>`, `<iconSet>`)
 * rather than in a formula and a differential style. ExcelJS renders each from the rule's `cfvo`
 * list (and a color scale from its `color` list too), and throws when the list is missing.
 */ const CFVO_RULE_KINDS = new Set([
    'colorScale',
    'dataBar',
    'iconSet'
]);
/**
 * The formula Excel stores for each `timePeriod` period, by the period. The same text ExcelJS
 * builds (`getTimePeriodFormula` in `cf-rule-xform.js`), so a rule that carries no formula of its
 * own is written identically by both engines. The keys are the whole of `ST_TimePeriod`.
 */ const TIME_PERIOD_FORMULAS = new Map([
    [
        'thisWeek',
        (tl)=>`AND(TODAY()-ROUNDDOWN(${tl},0)<=WEEKDAY(TODAY())-1,` + `ROUNDDOWN(${tl},0)-TODAY()<=7-WEEKDAY(TODAY()))`
    ],
    [
        'lastWeek',
        (tl)=>`AND(TODAY()-ROUNDDOWN(${tl},0)>=(WEEKDAY(TODAY())),` + `TODAY()-ROUNDDOWN(${tl},0)<(WEEKDAY(TODAY())+7))`
    ],
    [
        'nextWeek',
        (tl)=>`AND(ROUNDDOWN(${tl},0)-TODAY()>(7-WEEKDAY(TODAY())),` + `ROUNDDOWN(${tl},0)-TODAY()<(15-WEEKDAY(TODAY())))`
    ],
    [
        'yesterday',
        (tl)=>`FLOOR(${tl},1)=TODAY()-1`
    ],
    [
        'today',
        (tl)=>`FLOOR(${tl},1)=TODAY()`
    ],
    [
        'tomorrow',
        (tl)=>`FLOOR(${tl},1)=TODAY()+1`
    ],
    [
        'last7Days',
        (tl)=>`AND(TODAY()-FLOOR(${tl},1)<=6,FLOOR(${tl},1)<=TODAY())`
    ],
    [
        'lastMonth',
        (tl)=>`AND(MONTH(${tl})=MONTH(EDATE(TODAY(),0-1)),YEAR(${tl})=YEAR(EDATE(TODAY(),0-1)))`
    ],
    [
        'thisMonth',
        (tl)=>`AND(MONTH(${tl})=MONTH(TODAY()),YEAR(${tl})=YEAR(TODAY()))`
    ],
    [
        'nextMonth',
        (tl)=>`AND(MONTH(${tl})=MONTH(EDATE(TODAY(),0+1)),YEAR(${tl})=YEAR(EDATE(TODAY(),0+1)))`
    ]
]);
function timePeriodFormula(period, topLeft) {
    return TIME_PERIOD_FORMULAS.get(period)?.(topLeft);
}
/**
 * Whether `cfvo` is a list whose every entry is an object, the shape both writers read a
 * threshold from.
 */ function isCfvoList(cfvo) {
    return Array.isArray(cfvo) && cfvo.every((entry)=>typeof entry === 'object' && entry !== null);
}
function isWritableConditionalRule(candidate, dropped) {
    if (typeof candidate !== 'object' || candidate === null || Array.isArray(candidate)) {
        dropped.record(_capabilities.DROPPED_FEATURES.conditionalFormattingInvalid);
        return false;
    }
    const { type, formulae, timePeriod, cfvo, color } = candidate;
    const hasFormula = Array.isArray(formulae) && formulae.length > 0;
    if (typeof type !== 'string') {
        dropped.record(_capabilities.DROPPED_FEATURES.conditionalFormattingInvalid);
        return false;
    }
    if (type === 'expression' && !hasFormula) {
        dropped.record(_capabilities.DROPPED_FEATURES.conditionalFormattingExpression);
        return false;
    }
    const isUnknownPeriod = typeof timePeriod !== 'string' || !TIME_PERIOD_FORMULAS.has(timePeriod);
    if (type === 'timePeriod' && (typeof timePeriod !== 'string' || !hasFormula && isUnknownPeriod)) {
        dropped.record(_capabilities.DROPPED_FEATURES.conditionalFormattingTimePeriod);
        return false;
    }
    if (CFVO_RULE_KINDS.has(type) && (!isCfvoList(cfvo) || type === 'colorScale' && !Array.isArray(color))) {
        dropped.recordUnsupported('conditionalFormatting', type);
        return false;
    }
    return true;
}
function isUnreadConditionalRuleKind(type) {
    return CFVO_RULE_KINDS.has(type);
}
