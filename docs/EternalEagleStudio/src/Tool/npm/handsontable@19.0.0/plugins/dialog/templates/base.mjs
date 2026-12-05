import { DIALOG_CLASS_NAME } from '../constants.mjs';
import { throwWithCause } from '../../../helpers/errors.mjs';
import { buildTemplate } from '../../../helpers/dom/template.mjs';
/**
 * The `baseTemplate` function returns the base dialog template.
 *
 * @returns {object} The template.
 */ export function baseTemplate() {
    let fragment = null;
    const refs = {};
    /**
   * Compiles the template.
   *
   * @param {Document} rootDocument The document to build the nodes in.
   * @returns {object} The compiled template.
   */ function compile(rootDocument) {
        const elements = buildTemplate({
            tag: 'div',
            ref: 'contentElement',
            className: `${DIALOG_CLASS_NAME}__content`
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
            throwWithCause('Compile the template first.');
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
