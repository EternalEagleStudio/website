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
    get ALIGNMENT_CLASS_NAMES () {
        return ALIGNMENT_CLASS_NAMES;
    },
    get clearStyleCaches () {
        return clearStyleCaches;
    },
    get cssColorToArgb () {
        return cssColorToArgb;
    },
    get getAlignmentFromClassName () {
        return getAlignmentFromClassName;
    },
    get getAlignmentFromMeta () {
        return getAlignmentFromMeta;
    },
    get getBorderFromMeta () {
        return getBorderFromMeta;
    },
    get getCssStyleFromElement () {
        return getCssStyleFromElement;
    },
    get getDropdownValidation () {
        return getDropdownValidation;
    },
    get getFillFromMeta () {
        return getFillFromMeta;
    },
    get getFontFromMeta () {
        return getFontFromMeta;
    }
});
const _mixed = require("../../../../helpers/mixed");
const _element = require("../../../../helpers/dom/element");
const _readOnlyStyle = require("../../../../utils/xlsxEngine/readOnlyStyle");
const _csscolor = require("./css-color");
// Per-export cache for detectExplicitBackgroundColor results.
// Keyed by document (WeakMap — avoids leaking document references) then by the
// joined className string. Cleared at the start of each export so CSS rule
// changes between exports are always picked up.
const backgroundColorByDoc = new WeakMap();
// Per-export cache for getCssStyleFromProbe results. Used both when the real cell element is not
// available (the cell is outside the render viewport) and, for the font-color baseline, from the
// rendered element path in getCssStyleFromElement. Keyed by document first so `clearStyleCaches`
// can drop everything for a document, then by the element the probe was mounted in (a grid's
// `.ht-root-wrapper`, or `document.body`), because a probe inherits from its mount.
const cssStyleProbeByDoc = new WeakMap();
function clearStyleCaches(doc) {
    backgroundColorByDoc.delete(doc);
    cssStyleProbeByDoc.delete(doc);
}
const ALIGNMENT_CLASS_NAMES = new Set([
    'htLeft',
    'htRight',
    'htCenter',
    'htJustify',
    'htTop',
    'htMiddle',
    'htBottom'
]);
/**
 * Converts a `getComputedStyle` color string (`rgb(r, g, b)` / `rgba(r, g, b, a)`)
 * to a CSS hex string (`#RRGGBB`), or `null` when the color is fully transparent.
 *
 * @private
 * @param {string} rgbStr Computed color string.
 * @returns {string|null}
 */ function rgbComputedToHex(rgbStr) {
    if (!rgbStr) {
        return null;
    }
    const m = rgbStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) {
        return null;
    }
    const alpha = (0, _mixed.isDefined)(m[4]) ? Number.parseFloat(m[4]) : 1;
    if (alpha === 0) {
        return null;
    }
    const r = Number.parseInt(m[1], 10).toString(16).padStart(2, '0');
    const g = Number.parseInt(m[2], 10).toString(16).padStart(2, '0');
    const b = Number.parseInt(m[3], 10).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`.toUpperCase();
}
/**
 * Detects whether any of the provided `metaClasses` explicitly sets a
 * `background-color` by mounting two temporary off-screen `<td>` elements —
 * one with the full class list, one with only alignment classes — inside a
 * `.handsontable` probe div appended to `document.body`. This preserves the
 * same CSS-rule scope as the real table without touching any actual cell in
 * the DOM. The probe is removed immediately after reading.
 *
 * @private
 * @param {Document} doc The owner document of the rendered cell.
 * @param {string[]} metaClasses All classes from the cell's `className` meta value.
 * @param {Window} view The element's owner window.
 * @returns {string|null} CSS hex color string, or `null` when no explicit background.
 */ function detectExplicitBackgroundColor(doc, metaClasses, view) {
    const cacheKey = metaClasses.join(' ');
    let docCache = backgroundColorByDoc.get(doc);
    if (!docCache) {
        docCache = new Map();
        backgroundColorByDoc.set(doc, docCache);
    }
    if (docCache.has(cacheKey)) {
        return docCache.get(cacheKey) ?? null;
    }
    // Off-screen probe with Handsontable CSS context. The grid's own cell rules are scoped to
    // `table.htCore > … > td` (#4363) and deliberately skip this class-less probe table; that is
    // fine because both cells miss them equally and only the full-vs-base *difference* is read —
    // the probe only needs the user's class rules (e.g. `.handsontable td.my-class`) to apply.
    const probe = doc.createElement('div');
    probe.className = 'handsontable';
    probe.style.cssText = 'position:absolute;top:-99999px;left:-99999px;visibility:hidden;pointer-events:none;';
    const table = doc.createElement('table');
    const tbody = doc.createElement('tbody');
    const tr = doc.createElement('tr');
    // Cell with all meta classes — the candidate background.
    const tdFull = doc.createElement('td');
    tdFull.className = cacheKey;
    // Baseline cell with only alignment classes — the default background.
    const tdBase = doc.createElement('td');
    tdBase.className = metaClasses.filter((c)=>ALIGNMENT_CLASS_NAMES.has(c)).join(' ');
    tr.appendChild(tdFull);
    tr.appendChild(tdBase);
    tbody.appendChild(tr);
    table.appendChild(tbody);
    probe.appendChild(table);
    doc.body.appendChild(probe);
    const bgFull = view.getComputedStyle(tdFull).backgroundColor;
    const bgBase = view.getComputedStyle(tdBase).backgroundColor;
    doc.body.removeChild(probe);
    const result = bgFull !== bgBase ? rgbComputedToHex(bgFull) : null;
    docCache.set(cacheKey, result);
    return result;
}
/**
 * Derives full CSS style information for a cell that has no rendered DOM element
 * (e.g. a cell outside the virtual-scroll viewport) by mounting a temporary probe
 * `<td>` with the same `metaClasses` inside a `.handsontable` context.
 *
 * Both a "full" cell (with all custom classes) and a "baseline" cell (with only
 * alignment classes) are probed simultaneously so that inherited-default values
 * (color, background) are not incorrectly attributed to the custom class.
 *
 * Results are cached per document + className so subsequent calls for the same
 * className are free.
 *
 * @private
 * @param {Document} doc The document to build the probe in.
 * @param {Window} view The associated window (for `getComputedStyle`).
 * @param {string[]} metaClasses All classes from the cell's `className` meta value.
 * @returns {{ fontBold: boolean, fontItalic: boolean, fontUnderline: boolean,
 *             fontColor: string|null, backgroundColor: string|null }}
 */ function getCssStyleFromProbe(doc, view, metaClasses, mount = doc.body) {
    const cacheKey = metaClasses.join(' ');
    let byMount = cssStyleProbeByDoc.get(doc);
    if (!byMount) {
        byMount = new WeakMap();
        cssStyleProbeByDoc.set(doc, byMount);
    }
    let docCache = byMount.get(mount);
    if (!docCache) {
        docCache = new Map();
        byMount.set(mount, docCache);
    }
    if (docCache.has(cacheKey)) {
        return docCache.get(cacheKey);
    }
    const probe = doc.createElement('div');
    probe.className = 'handsontable';
    probe.style.cssText = 'position:absolute;top:-99999px;left:-99999px;visibility:hidden;pointer-events:none;';
    const table = doc.createElement('table');
    const tbody = doc.createElement('tbody');
    const tr = doc.createElement('tr');
    // Cell with all meta classes — resolves the custom styling.
    const tdFull = doc.createElement('td');
    tdFull.className = cacheKey;
    // Baseline cell with only alignment classes — resolves inherited defaults.
    const tdBase = doc.createElement('td');
    tdBase.className = metaClasses.filter((c)=>ALIGNMENT_CLASS_NAMES.has(c)).join(' ');
    tr.appendChild(tdFull);
    tr.appendChild(tdBase);
    tbody.appendChild(tr);
    table.appendChild(tbody);
    probe.appendChild(table);
    mount.appendChild(probe);
    const styleFull = view.getComputedStyle(tdFull);
    const styleBase = view.getComputedStyle(tdBase);
    const bgFull = styleFull.backgroundColor;
    const bgBase = styleBase.backgroundColor;
    const colorFull = styleFull.color;
    const colorBase = styleBase.color;
    mount.removeChild(probe);
    const result = {
        fontBold: Number.parseInt(styleFull.fontWeight, 10) >= 700 || styleFull.fontWeight === 'bold',
        fontItalic: styleFull.fontStyle === 'italic',
        fontUnderline: (styleFull.textDecorationLine || styleFull.textDecoration || '').includes('underline'),
        fontColor: colorFull !== colorBase ? rgbComputedToHex(colorFull) : null,
        backgroundColor: bgFull !== bgBase ? rgbComputedToHex(bgFull) : null,
        baselineFontColor: colorBase
    };
    docCache.set(cacheKey, result);
    return result;
}
function getCssStyleFromElement(element, className, rootDocument = null, rootWindow = null) {
    if (!element) {
        if (!rootDocument || !rootWindow) {
            return null;
        }
        const metaClasses = (0, _element.normalizeClassNames)(className);
        if (!metaClasses.some((c)=>!ALIGNMENT_CLASS_NAMES.has(c))) {
            return null;
        }
        return getCssStyleFromProbe(rootDocument, rootWindow, metaClasses);
    }
    const view = element.ownerDocument?.defaultView;
    if (!view) {
        return null;
    }
    const style = view.getComputedStyle(element);
    const metaClasses = (0, _element.normalizeClassNames)(className);
    const hasCustomClass = metaClasses.some((c)=>!ALIGNMENT_CLASS_NAMES.has(c));
    // The baseline probe is mounted inside the cell's own root wrapper, so it inherits everything
    // the cell inherits (a container-scoped CSS variable included) and differs from the cell only by
    // what a rule or a renderer set on the cell itself. That is what gets exported: the cell's OWN
    // computed color, not the probe's, so a rule scoped beyond `.handsontable td.x`, a color a custom
    // renderer wrote, or a per-row variation under one class name all survive the way they did in
    // 18.x, while a bold-only class still exports no color.
    const mount = element.closest('.ht-root-wrapper') ?? element.ownerDocument.body;
    const baseline = hasCustomClass ? getCssStyleFromProbe(element.ownerDocument, view, metaClasses, mount).baselineFontColor : undefined;
    return {
        fontBold: Number.parseInt(style.fontWeight, 10) >= 700 || style.fontWeight === 'bold',
        fontItalic: style.fontStyle === 'italic',
        fontUnderline: (style.textDecorationLine || style.textDecoration || '').includes('underline'),
        fontColor: hasCustomClass && style.color !== baseline ? rgbComputedToHex(style.color) : null,
        backgroundColor: hasCustomClass ? detectExplicitBackgroundColor(element.ownerDocument, metaClasses, view) : null
    };
}
function cssColorToArgb(color) {
    if (!color || typeof color !== 'string') {
        return 'FF000000';
    }
    const normalized = color.trim().toLowerCase();
    const hex = normalized.startsWith('#') ? normalized.slice(1) : normalized;
    if (/^[0-9a-f]+$/.test(hex)) {
        if (hex.length === 3) {
            return `FF${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`.toUpperCase();
        }
        if (hex.length === 6) {
            return `FF${hex}`.toUpperCase();
        }
        if (hex.length === 8) {
            return hex.toUpperCase();
        }
    }
    const rgb = (0, _csscolor.namedOrFunctionalColorToRgb)(normalized);
    return rgb === null ? 'FF000000' : `FF${rgb}`;
}
function getAlignmentFromClassName(className) {
    if (!className) {
        return null;
    }
    return getAlignmentFromMeta({
        className
    });
}
function getAlignmentFromMeta(meta) {
    if (!meta?.className) {
        return null;
    }
    const classes = (0, _element.normalizeClassNames)(meta.className);
    const alignment = {};
    if (classes.includes('htLeft')) {
        alignment.horizontal = 'left';
    } else if (classes.includes('htCenter')) {
        alignment.horizontal = 'center';
    } else if (classes.includes('htRight')) {
        alignment.horizontal = 'right';
    } else if (classes.includes('htJustify')) {
        alignment.horizontal = 'justify';
    }
    if (classes.includes('htTop')) {
        alignment.vertical = 'top';
    } else if (classes.includes('htMiddle')) {
        alignment.vertical = 'middle';
    } else if (classes.includes('htBottom')) {
        alignment.vertical = 'bottom';
    }
    return Object.keys(alignment).length > 0 ? alignment : null;
}
/**
 * Maps a Handsontable border pixel width to the closest xlsx border style string.
 *
 * Excel does not support arbitrary pixel widths; it uses a fixed set of named styles.
 * The mapping used here:
 * - `1` → `'thin'`  (≈ 0.5 pt in Excel)
 * - `2` → `'medium'` (≈ 1.5 pt in Excel)
 * - `3+` → `'thick'` (≈ 2.25 pt in Excel)
 *
 * @private
 * @param {number} width Border width in pixels.
 * @returns {string} xlsx border style name.
 */ function borderWidthToExcelStyle(width) {
    if (width >= 3) {
        return 'thick';
    }
    if (width === 2) {
        return 'medium';
    }
    return 'thin';
}
function getBorderFromMeta(meta) {
    if (!meta?.borders) {
        return null;
    }
    const { borders } = meta;
    const excelBorder = {};
    const sides = [
        'top',
        'bottom',
        'left',
        'right'
    ];
    sides.forEach((side)=>{
        if (borders[side] && borders[side].width > 0) {
            excelBorder[side] = {
                style: borderWidthToExcelStyle(borders[side].width),
                color: {
                    argb: cssColorToArgb(borders[side].color)
                }
            };
        }
    });
    return Object.keys(excelBorder).length > 0 ? excelBorder : null;
}
function getFontFromMeta(meta, cssStyle = null) {
    const isReadOnly = meta?.readOnly === true;
    const bold = cssStyle?.fontBold || false;
    const italic = cssStyle?.fontItalic || false;
    const underline = cssStyle?.fontUnderline || false;
    const colorHex = cssStyle?.fontColor ?? null;
    if (!bold && !italic && !underline && !colorHex && !isReadOnly) {
        return null;
    }
    const font = {};
    if (bold) {
        font.bold = true;
    }
    if (italic) {
        font.italic = true;
    }
    if (underline) {
        font.underline = true;
    }
    if (colorHex) {
        font.color = {
            argb: cssColorToArgb(colorHex)
        };
    } else if (isReadOnly) {
        font.color = {
            argb: _readOnlyStyle.READ_ONLY_TEXT_ARGB
        };
    }
    return Object.keys(font).length > 0 ? font : null;
}
function getFillFromMeta(meta, cssStyle = null) {
    let bgColor = null;
    if (cssStyle?.backgroundColor) {
        bgColor = cssColorToArgb(cssStyle.backgroundColor);
    } else if (meta?.readOnly === true) {
        bgColor = _readOnlyStyle.READ_ONLY_FILL_ARGB;
    }
    if (!bgColor) {
        return null;
    }
    return {
        type: 'pattern',
        pattern: 'solid',
        fgColor: {
            argb: bgColor
        }
    };
}
function getDropdownValidation(meta, rangeRef) {
    if (!meta || !rangeRef) {
        return null;
    }
    const isDropdownType = meta.type === 'dropdown' || meta.type === 'autocomplete';
    if (!isDropdownType || !Array.isArray(meta.source)) {
        return null;
    }
    return {
        type: 'list',
        allowBlank: true,
        formulae: [
            rangeRef
        ]
    };
}
