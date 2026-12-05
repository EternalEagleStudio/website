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
    get POWERED_BY_CLASS () {
        return POWERED_BY_CLASS;
    },
    get mountPoweredByBar () {
        return mountPoweredByBar;
    }
});
const _template = require("../../helpers/dom/template");
const _constants = require("../../core/layout/constants");
const _layoutManager = require("../../core/layout/layoutManager");
const _content = require("./content");
const POWERED_BY_CLASS = 'ht-license-powered-by';
const SCOPE_ID = 'licensePoweredBy';
const SHORTCUTS_CONTEXT_NAME = `plugin:${SCOPE_ID}`;
/**
 * Builds the "Powered by Handsontable DataGrid" bar: one native link wrapping the decorative logomark
 * and the text, so the link's accessible name is the visible text.
 *
 * @param {Document} ownerDocument The document to build the nodes in.
 * @returns {{ bar: HTMLElement, link: HTMLElement }}
 */ function buildPoweredByBar(ownerDocument) {
    const { refs } = (0, _template.buildTemplate)({
        tag: 'div',
        ref: 'bar',
        className: `handsontable ${POWERED_BY_CLASS}`,
        children: [
            {
                tag: 'a',
                ref: 'link',
                className: `${POWERED_BY_CLASS}__link`,
                attrs: {
                    href: _content.POWERED_BY_CONTENT.href,
                    target: '_blank',
                    rel: 'noopener noreferrer'
                },
                children: [
                    {
                        tag: 'span',
                        className: `${POWERED_BY_CLASS}__logo`,
                        attrs: {
                            'aria-hidden': 'true'
                        }
                    },
                    {
                        tag: 'span',
                        className: `${POWERED_BY_CLASS}__text`,
                        text: _content.POWERED_BY_CONTENT.text
                    }
                ]
            }
        ]
    }, ownerDocument);
    return refs;
}
function mountPoweredByBar(hotInstance) {
    const container = hotInstance.rootSlotBottomElement;
    if (!container) {
        return;
    }
    const { bar, link } = buildPoweredByBar(container.ownerDocument);
    bar.classList.add(_constants.SLOT_ITEM_CLASS);
    container.appendChild(bar);
    (0, _layoutManager.refreshSlotFilledState)(_constants.LAYOUT_SLOTS.BOTTOM, container);
    hotInstance.getFocusScopeManager().registerScope(SCOPE_ID, bar, {
        shortcutsContextName: SHORTCUTS_CONTEXT_NAME,
        runOnlyIf: ()=>bar.isConnected,
        onActivate: (focusSource)=>{
            if (focusSource === 'tab_from_above' || focusSource === 'tab_from_below') {
                link.focus();
            }
        }
    });
}
