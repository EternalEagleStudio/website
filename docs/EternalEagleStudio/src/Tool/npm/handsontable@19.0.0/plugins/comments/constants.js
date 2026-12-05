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
    get EDITOR_TOP_OVERLAP () {
        return EDITOR_TOP_OVERLAP;
    },
    get META_COMMENT () {
        return META_COMMENT;
    },
    get META_COMMENT_VALUE () {
        return META_COMMENT_VALUE;
    },
    get META_READONLY () {
        return META_READONLY;
    },
    get META_STYLE () {
        return META_STYLE;
    }
});
const META_COMMENT = 'comment';
const META_COMMENT_VALUE = 'value';
const META_STYLE = 'style';
const META_READONLY = 'readOnly';
const EDITOR_TOP_OVERLAP = 1;
