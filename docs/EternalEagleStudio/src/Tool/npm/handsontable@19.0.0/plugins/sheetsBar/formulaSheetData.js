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
    get collectFormulaTextChanges () {
        return collectFormulaTextChanges;
    },
    get getEngineCellKeys () {
        return getEngineCellKeys;
    },
    get getEngineColumnLayout () {
        return getEngineColumnLayout;
    },
    get isChangeTargetFrozen () {
        return isChangeTargetFrozen;
    },
    get listSheetRows () {
        return listSheetRows;
    },
    get readCell () {
        return readCell;
    },
    get toEngineContent () {
        return toEngineContent;
    },
    get writeFormulaTextChanges () {
        return writeFormulaTextChanges;
    }
});
const _object = require("../../helpers/object");
function listSheetRows(data, nested) {
    const rows = [];
    const visit = (container, parentPath)=>{
        container.forEach((row, index)=>{
            const path = parentPath.concat(index);
            rows.push({
                row,
                path
            });
            const children = nested && (0, _object.isObject)(row) ? row.__children : undefined;
            if (Array.isArray(children)) {
                visit(children, path);
            }
        });
    };
    visit(data, []);
    return rows;
}
/**
 * Lists the property paths of the plain-value leaves of an object, the way the grid lays out an object
 * row when no `columns` is set: one column per leaf, nested plain objects walked as `a.b`, and arrays,
 * functions, other objects and `__children` left out.
 *
 * @param {object} schema The first row.
 * @param {string} [parent] The path of the object.
 * @returns {string[]}
 */ function listLeafPaths(schema, parent = '') {
    let paths = [];
    Object.keys(schema).forEach((key)=>{
        const value = schema[key];
        if (key === '__children' || typeof value === 'function' || Array.isArray(value)) {
            return;
        }
        if ((0, _object.isObject)(value) && Object.getPrototypeOf(value) === Object.prototype) {
            paths = paths.concat(listLeafPaths(value, `${parent}${key}.`));
        } else if (typeof value !== 'object' || value === null) {
            paths.push(`${parent}${key}`);
        }
    });
    return paths;
}
function getEngineColumnLayout(data, settings) {
    const { columns, maxCols, dataSchema } = settings;
    if (typeof columns === 'function' || dataSchema !== undefined && dataSchema !== null) {
        return null;
    }
    const firstRow = data[0];
    const cap = typeof maxCols === 'number' ? maxCols : Infinity;
    if (firstRow === undefined || Array.isArray(firstRow)) {
        const width = Array.isArray(firstRow) ? firstRow.length : 0;
        const declared = Array.isArray(columns) ? Math.min(cap, columns.length) : Math.min(cap, width);
        if (declared >= width) {
            return {
                kind: 'rows'
            };
        }
        const keys = [];
        for(let column = 0; column < declared; column++){
            const entry = Array.isArray(columns) ? columns[column] : undefined;
            const key = (0, _object.isObject)(entry) && entry.data !== undefined ? entry.data : column;
            if (typeof key === 'number') {
                keys.push(key);
            }
        }
        return {
            kind: 'keys',
            keys
        };
    }
    if (!(0, _object.isObject)(firstRow)) {
        return null;
    }
    if (Array.isArray(columns)) {
        return {
            kind: 'keys',
            keys: columns.slice(0, cap).map((entry, column)=>{
                const key = (0, _object.isObject)(entry) ? entry.data : undefined;
                if (typeof key === 'string' || typeof key === 'number' || typeof key === 'function') {
                    return key;
                }
                return key === undefined ? column : undefined;
            })
        };
    }
    return {
        kind: 'keys',
        keys: listLeafPaths(firstRow).slice(0, cap)
    };
}
function readCell(row, key) {
    if (key === undefined || typeof row !== 'object' || row === null) {
        return undefined;
    }
    if (typeof key === 'function') {
        return key(row);
    }
    const record = row;
    if (typeof key === 'number' || Object.prototype.hasOwnProperty.call(record, key) || !key.includes('.')) {
        return record[key];
    }
    return key.split('.').reduce((value, part)=>(0, _object.isObject)(value) ? value[part] : undefined, record);
}
function getEngineCellKeys(row, layout) {
    if (layout.kind === 'rows') {
        return Array.isArray(row) ? row.map((_, index)=>index) : [];
    }
    if (Array.isArray(row)) {
        return layout.keys.filter((key)=>typeof key === 'number' && key < row.length);
    }
    return layout.keys;
}
function toEngineContent(data, settings) {
    const layout = getEngineColumnLayout(data, settings);
    const rows = listSheetRows(data, !!settings.nestedRows);
    if (layout?.kind === 'rows' && rows.length === data.length) {
        return data;
    }
    return rows.map(({ row })=>{
        if (layout === null) {
            return Array.isArray(row) ? row : [];
        }
        return getEngineCellKeys(row, layout).map((key)=>{
            const value = readCell(row, key);
            return value === undefined || (0, _object.isObject)(value) || typeof value === 'function' ? null : value;
        });
    });
}
function collectFormulaTextChanges(data, rewrite) {
    const changes = [];
    const scan = (value, path, keyParts)=>{
        if (typeof value === 'string') {
            if (keyParts.length > 0 && value.startsWith('=')) {
                const text = rewrite(value);
                if (text !== value) {
                    changes.push({
                        path,
                        key: keyParts.join('.'),
                        keyParts,
                        text
                    });
                }
            }
            return;
        }
        if (!(0, _object.isObject)(value) || Object.getPrototypeOf(value) !== Object.prototype) {
            return;
        }
        Object.keys(value).forEach((childKey)=>{
            if (childKey !== '__children') {
                scan(value[childKey], path, keyParts.concat(childKey));
            }
        });
    };
    listSheetRows(data, true).forEach(({ row, path })=>{
        if (Array.isArray(row)) {
            row.forEach((cell, index)=>{
                if (typeof cell === 'string' && cell.startsWith('=')) {
                    const text = rewrite(cell);
                    if (text !== cell) {
                        changes.push({
                            path,
                            key: index,
                            text
                        });
                    }
                }
            });
        } else {
            scan(row, path, []);
        }
    });
    return changes;
}
/**
 * Returns `target` with `value` at the dotted `parts`, writing in place where an object is not frozen and
 * into a copy where it is.
 *
 * @param {object} target The object or array.
 * @param {Array} parts The path.
 * @param {*} value The value.
 * @returns {object}
 */ function withValueAt(target, parts, value) {
    const [part, ...rest] = parts;
    const next = rest.length === 0 ? value : withValueAt(target[part], rest, value);
    if (rest.length > 0 && next === target[part]) {
        return target;
    }
    const result = Object.isFrozen(target) ? Array.isArray(target) ? target.slice() : {
        ...target
    } : target;
    result[part] = next;
    return result;
}
/**
 * Splits a cell key into the steps that lead to its value: an own property named exactly the key is one
 * step, as the grid reads it.
 *
 * @param {*} row The row.
 * @param {*} key The cell key.
 * @returns {Array}
 */ function toKeyParts(row, key) {
    if (typeof key === 'number' || Object.prototype.hasOwnProperty.call(row, key) || !key.includes('.')) {
        return [
            key
        ];
    }
    return key.split('.');
}
function isChangeTargetFrozen(data, change) {
    let row = data;
    change.path.forEach((index, depth)=>{
        row = depth > 0 ? row.__children[index] : row[index];
    });
    const parts = toKeyParts(row, change.key);
    let target = row;
    return parts.some((part, depth)=>{
        const frozen = Object.isFrozen(target);
        if (depth < parts.length - 1) {
            target = target[part];
        }
        return frozen;
    });
}
function writeFormulaTextChanges(data, changes) {
    return changes.reduce((current, { path, key, keyParts, text })=>{
        const parts = [];
        let row = current;
        path.forEach((index, depth)=>{
            if (depth > 0) {
                parts.push('__children');
                row = row.__children;
            }
            parts.push(index);
            row = row[index];
        });
        return withValueAt(current, parts.concat(keyParts ?? toKeyParts(row, key)), text);
    }, data);
}
