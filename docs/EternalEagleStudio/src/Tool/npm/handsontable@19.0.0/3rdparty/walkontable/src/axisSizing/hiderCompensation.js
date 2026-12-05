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
    get addContentHeightSlack () {
        return addContentHeightSlack;
    },
    get getHiderHeightCompensation () {
        return getHiderHeightCompensation;
    },
    get renderedBottomBorderWidth () {
        return renderedBottomBorderWidth;
    }
});
/**
 * The width the theme declares for the one horizontal gridline the summed row heights do not
 * account for, in CSS pixels. See `getHiderHeightCompensation` for which gridline that is.
 */ const DECLARED_UNCOUNTED_GRIDLINE_WIDTH = 1;
function renderedBottomBorderWidth(stylesHandler) {
    const readStyle = stylesHandler?.getStyleForTD;
    const rendered = Number.parseFloat(typeof readStyle === 'function' ? `${readStyle.call(stylesHandler, 'border-bottom-width')}` : '');
    return Number.isFinite(rendered) ? rendered : DECLARED_UNCOUNTED_GRIDLINE_WIDTH;
}
function getHiderHeightCompensation(wtSettings) {
    if (wtSettings.getSetting('externalRowCalculator')) {
        return 0;
    }
    // The pixel the declared `1` below stands for is the FIRST rendered body row's own `border-top`,
    // and since DEV-2786 a grid that renders a column header does not have one: the last head row's
    // `th` carries that gridline at every scroll position instead, so no body row abutting it draws a
    // top border and the summed row heights are not short. Keeping the `1` here made the hider a pixel
    // taller than its table, and `gatherLayoutInput` then predicted a vertical scrollbar the DOM never
    // grew - which is a StretchColumns failure, because the solver shrinks the columns to make room
    // for a bar that is never painted.
    //
    // The sub-pixel inflation is not carried over into this branch. The header's own fractional share
    // is accounted separately, by `Viewport#getColumnHeaderHeightFraction()` at both call sites.
    //
    // Read defensively: a standalone Walkontable host may not declare `columnHeaders` at all, the same
    // reason the styles-handler read below is guarded.
    const columnHeaders = wtSettings.getSetting('columnHeaders');
    if (Array.isArray(columnHeaders) && columnHeaders.length > 0) {
        return 0;
    }
    const stylesHandler = wtSettings.getSetting('stylesHandler');
    // A standalone Walkontable host may supply no styles handler at all, or one implementing only
    // part of the class Handsontable passes in — the engine's own test harness does exactly that.
    const renderedBorderWidth = renderedBottomBorderWidth(stylesHandler);
    const wholePixelWidth = Math.round(renderedBorderWidth);
    const inflation = renderedBorderWidth > wholePixelWidth ? renderedBorderWidth - wholePixelWidth : 0;
    return DECLARED_UNCOUNTED_GRIDLINE_WIDTH + inflation;
}
/**
 * The slack added to a summed content height so it cannot land a hair under the content it has to
 * hold, in CSS pixels.
 *
 * Summing the rows reproduces the browser's own sub-pixel snapping of each row only to about
 * 0.024px — measured across 5-row and 40-row grids at five zoom levels, and constant rather than
 * accumulating, because the rows all snap alike. That much is still enough to summon a full-size
 * scrollbar: at 67% zoom a hider 0.023px under its table gets one.
 *
 * The value is double the largest residue measured, and still one to two orders of magnitude below
 * one device pixel at every supported zoom (1.49px at 67%, 1px at 100%), which is what keeps it from
 * ever deciding a scrollbar on its own.
 */ const CONTENT_HEIGHT_SLACK = 0.05;
/**
 * How far a summed height may sit from a whole pixel and still count as one, in CSS pixels.
 *
 * Absorbs the binary floating-point error of repeated addition only — orders of magnitude below the
 * smallest real sub-pixel measurement, so it can never mistake a fractional total for a whole one.
 */ const WHOLE_PIXEL_TOLERANCE = 1e-6;
function addContentHeightSlack(value) {
    if (!Number.isFinite(value)) {
        return value;
    }
    // Not `Number.isInteger`: the sum is built by repeated addition, so a whole-pixel total can
    // arrive as 1189.9999999999998 and would then be treated as fractional.
    if (Math.abs(value - Math.round(value)) < WHOLE_PIXEL_TOLERANCE) {
        return value;
    }
    return value + CONTENT_HEIGHT_SLACK;
}
