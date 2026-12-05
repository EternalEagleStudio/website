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
    get applyAvailableConditionsRule () {
        return applyAvailableConditionsRule;
    },
    get findAvailableConditionsProblems () {
        return findAvailableConditionsProblems;
    },
    get findOffListNames () {
        return findOffListNames;
    },
    get isAvailableConditionsSetting () {
        return isAvailableConditionsSetting;
    },
    get resolveAvailableConditionsRule () {
        return resolveAvailableConditionsRule;
    }
});
const _object = require("../../helpers/object");
const EXCLUDE_KEY = 'exclude';
/**
 * Checks if the value is an array of strings.
 */ function isNameList(value) {
    return Array.isArray(value) && value.every((name)=>typeof name === 'string');
}
/**
 * Checks if the value is an `{ exclude: string[] }` object with no other keys.
 */ function isExclusion(value) {
    return (0, _object.isPlainObject)(value) && Object.keys(value).length === 1 && (0, _object.hasOwnProperty)(value, EXCLUDE_KEY) && isNameList(value[EXCLUDE_KEY]);
}
/**
 * Checks if a rule is an allow-list. `Array.isArray()` alone does not narrow a `readonly` array
 * out of the union.
 */ function isAllowList(rule) {
    return Array.isArray(rule);
}
/**
 * Checks if the value is a single-column rule.
 */ function isRule(value) {
    return isNameList(value) || isExclusion(value);
}
function isAvailableConditionsSetting(value) {
    if (value === undefined || isRule(value)) {
        return true;
    }
    if (!(0, _object.isPlainObject)(value) || (0, _object.hasOwnProperty)(value, EXCLUDE_KEY)) {
        return false;
    }
    return Object.values(value).every((rule)=>rule === undefined || isRule(rule));
}
function resolveAvailableConditionsRule(setting, dataType) {
    if (isRule(setting)) {
        return setting;
    }
    if ((0, _object.isPlainObject)(setting) && (0, _object.hasOwnProperty)(setting, dataType)) {
        const rule = setting[dataType];
        return isRule(rule) ? rule : undefined;
    }
    return undefined;
}
function findAvailableConditionsProblems(setting, lists, separator) {
    const problems = [];
    const knownNames = new Set(Object.values(lists).flat());
    const reportNames = (rule)=>{
        (isAllowList(rule) ? rule : rule.exclude).forEach((name)=>{
            if (name !== separator && !knownNames.has(name)) {
                problems.push({
                    kind: 'unknownName',
                    name
                });
            }
        });
    };
    if (isRule(setting)) {
        reportNames(setting);
    } else if ((0, _object.isPlainObject)(setting)) {
        Object.entries(setting).forEach(([dataType, rule])=>{
            if (!(0, _object.hasOwnProperty)(lists, dataType)) {
                problems.push({
                    kind: 'unknownDataType',
                    dataType
                });
            }
            if (rule !== undefined) {
                reportNames(rule);
            }
        });
    }
    return problems;
}
/**
 * Drops leading, trailing, and doubled separators.
 */ function tidySeparators(names, separator) {
    const result = [];
    names.forEach((name)=>{
        if (name === separator && (result.length === 0 || result[result.length - 1] === separator)) {
            return;
        }
        result.push(name);
    });
    while(result[result.length - 1] === separator){
        result.pop();
    }
    return result;
}
function applyAvailableConditionsRule(defaultNames, rule, separator) {
    const [noneName] = defaultNames;
    let names;
    if (isAllowList(rule)) {
        const known = new Set(defaultNames);
        const picked = new Set();
        names = rule.filter((name)=>{
            if (name === separator) {
                return true;
            }
            if (!known.has(name) || picked.has(name)) {
                return false;
            }
            picked.add(name);
            return true;
        });
    } else {
        const excluded = new Set(rule.exclude);
        names = defaultNames.filter((name)=>name === separator || !excluded.has(name));
    }
    return tidySeparators([
        noneName,
        separator,
        ...names.filter((name)=>name !== noneName)
    ], separator);
}
function findOffListNames(rule, defaultNames, separator) {
    if (rule === undefined || !isAllowList(rule)) {
        return [];
    }
    const known = new Set(defaultNames);
    return rule.filter((name)=>name !== separator && !known.has(name));
}
