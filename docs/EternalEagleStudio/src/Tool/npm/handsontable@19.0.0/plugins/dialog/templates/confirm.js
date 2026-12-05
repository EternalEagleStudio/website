"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "confirmTemplate", {
    enumerable: true,
    get: function() {
        return confirmTemplate;
    }
});
const _constants = require("../constants");
const _errors = require("../../../helpers/errors");
const _string = require("../../../helpers/string");
const _template = require("../../../helpers/dom/template");
const _uiButton = require("../../../helpers/uiButton");
function confirmTemplate({ id = '', title = '', description = '', buttons = [] }) {
    /**
   * Returns the template spec.
   *
   * @returns {TemplateSpec} The template.
   */ function template() {
        return {
            tag: 'div',
            ref: 'contentElement',
            className: `${_constants.DIALOG_CLASS_NAME}__content-wrapper-inner`,
            attrs: {
                tabindex: '-1'
            },
            children: [
                {
                    tag: 'div',
                    className: `${_constants.DIALOG_CLASS_NAME}__content`,
                    children: [
                        {
                            tag: 'h2',
                            className: `${_constants.DIALOG_CLASS_NAME}__title`,
                            attrs: {
                                id: `${id}-dialog-confirm-title`
                            },
                            text: (0, _string.htmlToPlainText)(title)
                        },
                        {
                            tag: 'p',
                            className: `${_constants.DIALOG_CLASS_NAME}__description`,
                            attrs: {
                                id: `${id}-dialog-confirm-description`
                            },
                            text: (0, _string.htmlToPlainText)(description)
                        }
                    ]
                },
                buttons.length > 0 && {
                    tag: 'div',
                    ref: 'buttonsContainer',
                    className: `${_constants.DIALOG_CLASS_NAME}__buttons`,
                    children: buttons.map((button)=>({
                            tag: 'button',
                            className: `ht-button ht-button--${(0, _uiButton.resolveButtonType)(button.type)}`,
                            text: (0, _string.htmlToPlainText)(button.text)
                        }))
                }
            ]
        };
    }
    let fragment = null;
    const refs = {};
    /**
   * Compiles the template.
   *
   * @param {Document} rootDocument The document to build the nodes in.
   * @returns {object} The compiled template.
   */ function compile(rootDocument) {
        const elements = (0, _template.buildTemplate)(template(), rootDocument);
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
        const { contentElement, buttonsContainer } = refs;
        const elements = [];
        if (buttonsContainer) {
            elements.push(...Array.from(buttonsContainer.children));
        } else {
            elements.push(contentElement);
        }
        return elements;
    }
    return {
        TEMPLATE_NAME: 'confirm',
        dialogA11YOptions () {
            return {
                role: 'alertdialog',
                ariaLabelledby: `${id}-dialog-confirm-title`,
                ariaDescribedby: description ? `${id}-dialog-confirm-description` : undefined
            };
        },
        compile,
        focusableElements
    };
}
