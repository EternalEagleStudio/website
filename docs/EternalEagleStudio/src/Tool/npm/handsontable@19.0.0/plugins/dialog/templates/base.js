"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "baseTemplate", {
    enumerable: true,
    get: function() {
        return baseTemplate;
    }
});
const _constants = require("../constants");
const _errors = require("../../../helpers/errors");
const _template = require("../../../helpers/dom/template");
function baseTemplate() {
    let fragment = null;
    const refs = {};
    /**
   * Compiles the template.
   *
   * @param {Document} rootDocument The document to build the nodes in.
   * @returns {object} The compiled template.
   */ function compile(rootDocument) {
        const elements = (0, _template.buildTemplate)({
            tag: 'div',
            ref: 'contentElement',
            className: `${_constants.DIALOG_CLASS_NAME}__content`
        }, rootDocument);
        Object.assign(refs, elements.refs);
        fragment = elements.fragment;
        return elements;
    }
    /**
   * Gets the focusable elements of the template.
   *
   * @returns {HTMLElement[]} The focusable elements.
   */ function focusableElements() {
        if (fragment === null) {
            (0, _errors.throwWithCause)('Compile the template first.');
        }
        return [];
    }
    return {
        TEMPLATE_NAME: 'base',
        dialogA11YOptions () {
            return {
                role: 'dialog'
            };
        },
        compile,
        focusableElements
    };
}
