import { DIALOG_CLASS_NAME } from '../constants.mjs';
import { throwWithCause } from '../../../helpers/errors.mjs';
import { htmlToPlainText } from '../../../helpers/string.mjs';
import { buildTemplate } from '../../../helpers/dom/template.mjs';
import { resolveButtonType } from '../../../helpers/uiButton.mjs';
/**
 * The `confirmTemplate` function returns the confirm dialog template.
 *
 * @param {object} vars The variables to use for the template.
 * @param {string} vars.id The ID of the confirm.
 * @param {string} vars.title The title of the confirm.
 * @param {string} vars.description The description of the confirm.
 * @param {object[]} vars.buttons The buttons to display in the confirm.
 *   - `text`: The text of the button.
 *   - `type`: The type of the button ('primary' | 'secondary').
 *   - `callback`: The callback to trigger when the button is clicked.
 * @returns {object} The template.
 */ export function confirmTemplate({ id = '', title = '', description = '', buttons = [] }) {
    /**
   * Returns the template spec.
   *
   * @returns {TemplateSpec} The template.
   */ function template() {
        return {
            tag: 'div',
            ref: 'contentElement',
            className: `${DIALOG_CLASS_NAME}__content-wrapper-inner`,
            attrs: {
                tabindex: '-1'
            },
            children: [
                {
                    tag: 'div',
                    className: `${DIALOG_CLASS_NAME}__content`,
                    children: [
                        {
                            tag: 'h2',
                            className: `${DIALOG_CLASS_NAME}__title`,
                            attrs: {
                                id: `${id}-dialog-confirm-title`
                            },
                            text: htmlToPlainText(title)
                        },
                        {
                            tag: 'p',
                            className: `${DIALOG_CLASS_NAME}__description`,
                            attrs: {
                                id: `${id}-dialog-confirm-description`
                            },
                            text: htmlToPlainText(description)
                        }
                    ]
                },
                buttons.length > 0 && {
                    tag: 'div',
                    ref: 'buttonsContainer',
                    className: `${DIALOG_CLASS_NAME}__buttons`,
                    children: buttons.map((button)=>({
                            tag: 'button',
                            className: `ht-button ht-button--${resolveButtonType(button.type)}`,
                            text: htmlToPlainText(button.text)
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
        const elements = buildTemplate(template(), rootDocument);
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
            throwWithCause('Compile the template first.');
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
