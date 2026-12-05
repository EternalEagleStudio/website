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
    get ERROR_CLASS_NAME () {
        return ERROR_CLASS_NAME;
    },
    get ERROR_MARKER_CLASS_NAME () {
        return ERROR_MARKER_CLASS_NAME;
    },
    get ERROR_MESSAGE_CLASS_NAME () {
        return ERROR_MESSAGE_CLASS_NAME;
    },
    get INDICATOR_CLASS_NAME () {
        return INDICATOR_CLASS_NAME;
    },
    get PENDING_CLASS_NAME () {
        return PENDING_CLASS_NAME;
    },
    get PENDING_MESSAGE_CLASS_NAME () {
        return PENDING_MESSAGE_CLASS_NAME;
    },
    get decorateCell () {
        return decorateCell;
    },
    get undecorateCell () {
        return undecorateCell;
    }
});
const _element = require("../../helpers/dom/element");
const _a11y = require("../../helpers/a11y");
const PENDING_CLASS_NAME = 'htAsyncPending';
const ERROR_CLASS_NAME = 'htAsyncError';
const INDICATOR_CLASS_NAME = 'htAsyncIndicator';
const ERROR_MESSAGE_CLASS_NAME = 'htAsyncErrorMessage';
const PENDING_MESSAGE_CLASS_NAME = 'htAsyncPendingMessage';
const ERROR_MARKER_CLASS_NAME = 'htAsyncErrorMarker';
/**
 * The classes of the elements the plugin adds to a cell.
 */ const ELEMENT_CLASS_NAMES = [
    INDICATOR_CLASS_NAME,
    ERROR_MESSAGE_CLASS_NAME,
    PENDING_MESSAGE_CLASS_NAME,
    ERROR_MARKER_CLASS_NAME
];
/**
 * Marks a cell element the plugin decorated, and holds the `title` the plugin wrote on it, so the
 * decoration can be taken off a recycled element without touching a `title` a renderer wrote.
 */ const DECORATION_ATTRIBUTE = 'data-ht-async';
/**
 * Creates one of the plugin's elements inside a cell.
 *
 * @param {Document} rootDocument The cell's document.
 * @param {string} className The element's class.
 * @param {string} text The element's text.
 * @returns {HTMLSpanElement}
 */ function createElement(rootDocument, className, text) {
    const element = rootDocument.createElement('span');
    element.className = className;
    if (text === '') {
        element.setAttribute('aria-hidden', 'true');
    } else {
        element.textContent = text;
    }
    return element;
}
function decorateCell(TD, status, message, ariaTags) {
    const rootDocument = TD.ownerDocument;
    if (status === 'pending') {
        TD.appendChild(createElement(rootDocument, INDICATOR_CLASS_NAME, ''));
        if (message !== '') {
            TD.appendChild(createElement(rootDocument, PENDING_MESSAGE_CLASS_NAME, message));
        }
        (0, _element.addClass)(TD, PENDING_CLASS_NAME);
        TD.setAttribute(DECORATION_ATTRIBUTE, '');
        if (ariaTags) {
            (0, _element.setAttribute)(TD, [
                (0, _a11y.A11Y_BUSY)()
            ]);
        }
        return;
    }
    (0, _element.addClass)(TD, ERROR_CLASS_NAME);
    TD.setAttribute(DECORATION_ATTRIBUTE, message);
    TD.appendChild(createElement(rootDocument, ERROR_MARKER_CLASS_NAME, ''));
    if (message !== '') {
        TD.setAttribute('title', message);
        // The `title` reaches a pointer only, and a screen reader drops it while the cell carries
        // `aria-describedby` (its column header). Visually hidden text is read with the cell's content.
        TD.appendChild(createElement(rootDocument, ERROR_MESSAGE_CLASS_NAME, message));
    }
    if (ariaTags) {
        (0, _element.setAttribute)(TD, [
            (0, _a11y.A11Y_INVALID)()
        ]);
    }
}
function undecorateCell(TD) {
    if (!TD.hasAttribute(DECORATION_ATTRIBUTE)) {
        return;
    }
    const title = TD.getAttribute(DECORATION_ATTRIBUTE);
    if (title !== '' && TD.getAttribute('title') === title) {
        TD.removeAttribute('title');
    }
    (0, _element.removeAttribute)(TD, [
        DECORATION_ATTRIBUTE
    ]);
    Array.from(TD.children).filter((child)=>ELEMENT_CLASS_NAMES.some((className)=>child.classList.contains(className))).forEach((child)=>child.remove());
}
