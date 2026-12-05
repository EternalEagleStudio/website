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
    get IMPORTED_CLASS_PREFIX () {
        return IMPORTED_CLASS_PREFIX;
    },
    get alignmentClassNames () {
        return alignmentClassNames;
    },
    get argbToCssHex () {
        return argbToCssHex;
    },
    get borderEntry () {
        return borderEntry;
    },
    get fontFillRule () {
        return fontFillRule;
    },
    get styleHash () {
        return styleHash;
    }
});
const _readOnlyStyle = require("../../utils/xlsxEngine/readOnlyStyle");
const IMPORTED_CLASS_PREFIX = 'htImported-';
/**
 * Excel's horizontal alignment values, mapped to the Handsontable alignment classes.
 *
 * Every read of these three tables goes through `Object.hasOwn`. They are plain objects, so a
 * workbook naming `constructor`, `toString` or `valueOf` — all legal text in an XML attribute —
 * would otherwise resolve to an inherited `Object.prototype` member and put a function into a class
 * list or a border width.
 */ const HORIZONTAL_CLASS = {
    left: 'htLeft',
    center: 'htCenter',
    right: 'htRight',
    justify: 'htJustify'
};
/**
 * Excel's vertical alignment values, mapped to the Handsontable alignment classes.
 */ const VERTICAL_CLASS = {
    top: 'htTop',
    middle: 'htMiddle',
    bottom: 'htBottom'
};
/**
 * Excel's border styles, mapped to the pixel widths the `customBorders` plugin takes.
 */ const BORDER_WIDTH = {
    thin: 1,
    medium: 2,
    thick: 3
};
/**
 * The width an unknown or unmapped border style falls back to.
 */ const DEFAULT_BORDER_WIDTH = 1;
/**
 * Reads one of the lookup tables above only when the key is the table's own, never an inherited
 * `Object.prototype` member.
 */ function lookup(table, key) {
    return Object.hasOwn(table, key) ? table[key] : undefined;
}
/**
 * Shape a color read from a workbook must have before it may reach a CSS declaration: six or eight
 * hexadecimal digits and nothing else. The xlsx engine hands back the raw `rgb` attribute of the
 * file, so an attacker-authored workbook can put arbitrary text there.
 */ const ARGB_PATTERN = /^[0-9a-fA-F]{6}$|^[0-9a-fA-F]{8}$/;
function argbToCssHex(argb) {
    if (!ARGB_PATTERN.test(argb)) {
        return null;
    }
    const rgb = argb.length === 8 ? argb.slice(2) : argb;
    return `#${rgb.toLowerCase()}`;
}
function alignmentClassNames(alignment) {
    const classes = [];
    const horizontal = alignment?.horizontal ? lookup(HORIZONTAL_CLASS, alignment.horizontal) : undefined;
    const vertical = alignment?.vertical ? lookup(VERTICAL_CLASS, alignment.vertical) : undefined;
    if (horizontal) {
        classes.push(horizontal);
    }
    if (vertical) {
        classes.push(vertical);
    }
    return classes;
}
function styleHash(declarations) {
    /* eslint-disable no-bitwise */ let hash = 5381;
    for(let index = 0; index < declarations.length; index++){
        hash = (hash * 33 ^ declarations.charCodeAt(index)) >>> 0;
    }
    return hash.toString(36);
/* eslint-enable no-bitwise */ }
/**
 * Pushes one color declaration onto a rule's parts, skipping a color the workbook did not set, the
 * export's own read-only sentinel on a read-only cell, and any value that is not a plain hex color.
 */ function pushColorDeclaration(parts, property, argb, sentinel) {
    if (!argb || argb === sentinel) {
        return;
    }
    const color = argbToCssHex(argb);
    if (color !== null) {
        parts.push(`${property}:${color}`);
    }
}
function fontFillRule(style, options) {
    const parts = [];
    const { font, fill } = style;
    if (font?.bold) {
        parts.push('font-weight:bold');
    }
    if (font?.italic) {
        parts.push('font-style:italic');
    }
    if (font?.underline) {
        parts.push('text-decoration:underline');
    }
    pushColorDeclaration(parts, 'color', font?.color?.argb, options.readOnly ? _readOnlyStyle.READ_ONLY_TEXT_ARGB : null);
    pushColorDeclaration(parts, 'background-color', fill?.fgColor?.argb, options.readOnly ? _readOnlyStyle.READ_ONLY_FILL_ARGB : null);
    if (parts.length === 0) {
        return null;
    }
    const declarations = parts.join(';');
    return {
        className: `${IMPORTED_CLASS_PREFIX}${styleHash(declarations)}`,
        declarations
    };
}
function borderEntry(border, row, col) {
    if (!border) {
        return null;
    }
    const sides = [
        [
            'top',
            'top'
        ],
        [
            'bottom',
            'bottom'
        ],
        [
            'left',
            'start'
        ],
        [
            'right',
            'end'
        ]
    ];
    const entry = {
        row,
        col
    };
    let hasSide = false;
    sides.forEach(([excelSide, gridSide])=>{
        const side = border[excelSide];
        if (side) {
            entry[gridSide] = {
                width: lookup(BORDER_WIDTH, side.style) ?? DEFAULT_BORDER_WIDTH,
                color: (side.color?.argb ? argbToCssHex(side.color.argb) : null) ?? '#000000'
            };
            hasSide = true;
        }
    });
    return hasSide ? entry : null;
}
