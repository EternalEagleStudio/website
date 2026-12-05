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
    get ICON_CLASS () {
        return ICON_CLASS;
    },
    get ICON_EXTERNAL_CLASS () {
        return ICON_EXTERNAL_CLASS;
    },
    get ICON_FLIP_RTL_CLASS () {
        return ICON_FLIP_RTL_CLASS;
    },
    get ICON_NAMES () {
        return ICON_NAMES;
    },
    get getIconClassName () {
        return getIconClassName;
    },
    get getIconCssVariable () {
        return getIconCssVariable;
    },
    get isGlyphValue () {
        return isGlyphValue;
    },
    get splitIcons () {
        return splitIcons;
    },
    get toGlyphUrl () {
        return toGlyphUrl;
    }
});
const _string = require("../../../helpers/string");
const ICON_CLASS = 'ht-icon';
const ICON_EXTERNAL_CLASS = 'ht-icon--external';
const ICON_FLIP_RTL_CLASS = 'ht-icon--flip-rtl';
const ICON_NAMES = [
    'arrowRight',
    'arrowRightWithBar',
    'arrowLeft',
    'arrowLeftWithBar',
    'arrowDown',
    'menu',
    'selectArrow',
    'arrowNarrowUp',
    'arrowNarrowDown',
    'check',
    'checkbox',
    'caretHiddenLeft',
    'caretHiddenRight',
    'caretHiddenUp',
    'caretHiddenDown',
    'collapseOff',
    'collapseOn',
    'radio',
    'chipClose',
    'search',
    'plus',
    'menuList'
];
function getIconClassName(name) {
    return `${ICON_CLASS}-${(0, _string.toHyphen)(name)}`;
}
function getIconCssVariable(name) {
    return `--${ICON_CLASS}-${(0, _string.toHyphen)(name)}`;
}
/**
 * Image file extensions a bare path or URL is recognized by, optionally followed by a query
 * string or a fragment (`/icons/check.svg?v=2`, `check.png#dark`).
 */ const IMAGE_EXTENSIONS = new Set([
    'svg',
    'svgz',
    'png',
    'apng',
    'gif',
    'jpg',
    'jpeg',
    'jfif',
    'webp',
    'avif',
    'jxl',
    'bmp',
    'ico',
    'tif',
    'tiff'
]);
/**
 * Checks whether a value ends in a known image file extension, ignoring a trailing query string or
 * fragment.
 *
 * @param {string} value The trimmed value to check.
 * @returns {boolean}
 */ function hasImageExtension(value) {
    const path = value.split(/[?#]/, 1)[0];
    const dotIndex = path.lastIndexOf('.');
    return dotIndex !== -1 && IMAGE_EXTENSIONS.has(path.slice(dotIndex + 1).toLowerCase());
}
/**
 * The root `<svg` tag of a markup glyph when it does not declare the default SVG namespace. An
 * `xmlns:xlink` (or any other prefixed) declaration does not count. Without the default namespace
 * a browser parses the decoded `data:` URI as plain XML and the mask paints nothing.
 */ const SVG_ROOT_WITHOUT_XMLNS = /<svg(?![^>]*\sxmlns\s*=)(?=[\s/>])/i;
/**
 * Prefixes that only a URL or a path can start with. A class list cannot: none of them is a
 * valid start of a class token a stylesheet would write without escaping.
 */ const URL_PREFIXES = [
    'data:',
    'url(',
    'http://',
    'https://',
    'blob:',
    '//',
    '/',
    './',
    '../'
];
function isGlyphValue(value) {
    const trimmed = value.trim();
    if (trimmed.startsWith('<')) {
        return true;
    }
    const lower = trimmed.toLowerCase();
    if (URL_PREFIXES.some((prefix)=>lower.startsWith(prefix))) {
        return true;
    }
    // The generator quotes the URL (`url("...")`), so a space in a file name is valid there.
    if (hasImageExtension(trimmed)) {
        return true;
    }
    // An extension-less endpoint with a query (`api/icon?name=x`). A `/` alone is not enough: a
    // Tailwind-style fraction (`w-1/2`) is a class token.
    return !/\s/.test(trimmed) && trimmed.includes('/') && trimmed.includes('?');
}
function toGlyphUrl(value) {
    const trimmed = value.trim();
    if (trimmed.startsWith('<')) {
        // Only the first `<svg` (the root, after any XML prolog or comment) gets the namespace; a
        // nested `<svg>` inherits it.
        const markup = trimmed.replace(SVG_ROOT_WITHOUT_XMLNS, '<svg xmlns="http://www.w3.org/2000/svg"');
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    }
    if (trimmed.toLowerCase().startsWith('url(')) {
        // Tolerate a missing closing paren instead of silently dropping the URL's last character.
        const inner = trimmed.endsWith(')') ? trimmed.slice(4, -1) : trimmed.slice(4);
        return inner.trim().replace(/^["']|["']$/g, '').replace(/[\r\n]/g, '');
    }
    // A line break inside a bare URL is never valid, and would end the `url("...")` string the
    // generator writes it into.
    return trimmed.replace(/[\r\n]/g, '');
}
function splitIcons(icons) {
    const glyphs = {};
    const external = new Map();
    Object.entries(icons).forEach(([name, value])=>{
        if (!ICON_NAMES.includes(name)) {
            // `validateThemeConfig` already warns about an unknown key. It must not reach the generated
            // CSS either, where the key is written unescaped into a custom-property name and a class
            // selector - a stray `}` in a key would otherwise inject rules into the theme's stylesheet.
            return;
        }
        if (typeof value === 'function') {
            external.set(name, value);
        } else if (typeof value === 'string' && isGlyphValue(value)) {
            glyphs[name] = toGlyphUrl(value);
        } else if (typeof value === 'string' && value.trim() !== '') {
            external.set(name, value);
        }
    });
    return {
        glyphs,
        external
    };
}
