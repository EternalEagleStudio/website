/**
 * Adds appropriate CSS class to table cell, based on cellProperties.
 */ import { addClass, removeAttribute, removeClass, setAttribute } from '../../helpers/dom/element.mjs';
import { A11Y_INVALID, A11Y_READONLY } from '../../helpers/a11y.mjs';
import { isEmpty } from '../../helpers/mixed.mjs';
import { getTextTruncation, TEXT_ELLIPSIS_CLASS_NAME } from './textTruncation.mjs';
export const RENDERER_TYPE = 'base';
const NO_WORD_WRAP_CLASS_NAME = 'htNoWrap';
/**
 * @param {Core} hotInstance The Handsontable instance.
 * @param {HTMLTableCellElement} TD The rendered cell element.
 * @param {number} row The visual row index.
 * @param {number} col The visual column index.
 * @param {number|string} prop The column property (passed when datasource is an array of objects).
 * @param {*} value The rendered value.
 * @param {object} cellProperties The cell meta object (see {@link Core#getCellMeta}).
 */ export function baseRenderer(hotInstance, TD, row, col, prop, value, cellProperties) {
    const ariaEnabled = cellProperties.ariaTags;
    const classesToAdd = [];
    const classesToRemove = [];
    const attributesToRemove = [];
    const attributesToAdd = [];
    // Indicates that the base renderer has been called and should not be called again in TableView.cellRenderer.
    cellProperties._isBaseRendererCalled = true;
    if (cellProperties.className) {
        addClass(TD, cellProperties.className);
    }
    if (cellProperties.readOnly) {
        // `readOnlyStyling: false` withholds the class, so the cell looks like an editable one. Only
        // the appearance is affected - the `aria-readonly` attribute below is applied either way, and
        // nothing about what the cell rejects is decided here.
        if (cellProperties.readOnlyStyling !== false) {
            classesToAdd.push(cellProperties.readOnlyCellClassName);
        }
        if (ariaEnabled) {
            attributesToAdd.push(A11Y_READONLY());
        }
    } else if (ariaEnabled) {
        attributesToRemove.push(A11Y_READONLY()[0]);
    }
    if (cellProperties.valid === false && cellProperties.invalidCellClassName) {
        classesToAdd.push(cellProperties.invalidCellClassName);
        if (ariaEnabled) {
            attributesToAdd.push(A11Y_INVALID());
        }
    } else {
        classesToRemove.push(cellProperties.invalidCellClassName);
        if (ariaEnabled) {
            attributesToRemove.push(A11Y_INVALID()[0]);
        }
    }
    // An empty `noWordWrapClassName` keeps meaning "add no class at all", which is the documented way
    // to opt out of the no-wrap styling.
    if (cellProperties.wordWrap === false && cellProperties.noWordWrapClassName) {
        // The built-in class carries the `white-space: nowrap` rule, so a custom class name can't replace it.
        classesToAdd.push(NO_WORD_WRAP_CLASS_NAME, cellProperties.noWordWrapClassName);
    }
    if (isEmpty(value) && cellProperties.placeholder) {
        classesToAdd.push(cellProperties.placeholderCellClassName);
    }
    // A line count also gets the single-line class. The text renderer clamps the text inside a wrapper that
    // restores wrapping, so for it the class is inert. A renderer that doesn't write through the text
    // renderer (`html`, `password`) can't clamp, and the cell then falls back to a single line with an
    // ellipsis, the way any truthy `textEllipsis` behaved before the option accepted numbers.
    if (getTextTruncation(cellProperties).mode !== 'none') {
        classesToAdd.push(TEXT_ELLIPSIS_CLASS_NAME);
    }
    removeClass(TD, classesToRemove);
    addClass(TD, classesToAdd);
    removeAttribute(TD, attributesToRemove);
    setAttribute(TD, attributesToAdd);
}
baseRenderer.RENDERER_TYPE = RENDERER_TYPE;
