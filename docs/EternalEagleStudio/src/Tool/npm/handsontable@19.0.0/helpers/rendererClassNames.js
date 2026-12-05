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
    get adoptWrittenClassNames () {
        return adoptWrittenClassNames;
    },
    get recordRendererClassNames () {
        return recordRendererClassNames;
    },
    get stripRendererClassNames () {
        return stripRendererClassNames;
    }
});
const _element = require("./dom/element");
/**
 * The class names a renderer appended to the stored `className` of a cell, by cell meta object.
 * A weak map, so a meta object the grid drops takes its record with it.
 */ const rendererClassNames = new WeakMap();
function recordRendererClassNames(meta, classNames) {
    if (classNames.length === 0) {
        return;
    }
    const recorded = rendererClassNames.get(meta);
    if (recorded === undefined) {
        rendererClassNames.set(meta, classNames);
        return;
    }
    classNames.forEach((className)=>{
        if (!recorded.includes(className)) {
            recorded.push(className);
        }
    });
}
function adoptWrittenClassNames(meta, value) {
    const recorded = rendererClassNames.get(meta);
    if (recorded === undefined) {
        return;
    }
    const written = typeof value === 'string' || Array.isArray(value) ? (0, _element.normalizeClassNames)(value) : [];
    const remaining = recorded.filter((className)=>!written.includes(className));
    if (remaining.length === 0) {
        rendererClassNames.delete(meta);
    } else {
        rendererClassNames.set(meta, remaining);
    }
}
function stripRendererClassNames(meta, value) {
    const recorded = rendererClassNames.get(meta);
    if (recorded === undefined || typeof value !== 'string') {
        return value;
    }
    return (0, _element.normalizeClassNames)(value).filter((className)=>!recorded.includes(className)).join(' ');
}
