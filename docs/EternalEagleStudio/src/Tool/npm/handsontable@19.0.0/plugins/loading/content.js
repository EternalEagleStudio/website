// `LOADING_CLASS_NAME` comes straight from `helpers/constants`, NOT re-exported through
// `./loading`. This module and `./loading` import each other, and `DEFAULT_ICON_SPEC` below reads
// the class name at MODULE scope - a cyclic binding read that early lands in the temporal dead zone
// and throws `Cannot access '_constants' before initialization` when the ESM build is loaded by a
// wrapper. `PLUGIN_KEY` and `DEFAULT_ICON` stay cyclic because they are only read inside the
// function body, by which time both modules have finished initializing.
"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "loadingContent", {
    enumerable: true,
    get: function() {
        return loadingContent;
    }
});
const _constants = require("../../helpers/constants");
const _loading = require("./loading");
const _template = require("../../helpers/dom/template");
const _element = require("../../helpers/dom/element");
/**
 * The built-in spinner as a template spec, matching `DEFAULT_ICON` node for node.
 *
 * `ns` is load-bearing: an `<svg>` created through `createElement` without the SVG namespace is an
 * unknown HTML element and renders nothing at all, with no error. Descendants inherit it, so only
 * the root carries it.
 */ const DEFAULT_ICON_SPEC = {
    tag: 'svg',
    ns: _template.SVG_NS,
    className: `${_constants.LOADING_CLASS_NAME}__icon-svg`,
    attrs: {
        fill: 'none',
        viewBox: '0 0 16 16'
    },
    children: [
        {
            tag: 'path',
            attrs: {
                stroke: 'currentColor',
                'stroke-width': '2',
                d: 'M15 8a7 7 0 1 1-3.5-6.062'
            }
        }
    ]
};
function loadingContent({ id, icon, title, description, sanitizer = true, warnScope }, rootDocument = document) {
    const isDefaultIcon = icon === _loading.DEFAULT_ICON;
    const { refs } = (0, _template.buildTemplate)({
        tag: 'div',
        ref: 'content',
        className: `${_constants.LOADING_CLASS_NAME}__content`,
        children: [
            {
                tag: 'i',
                ref: 'icon',
                className: `${_constants.LOADING_CLASS_NAME}__icon`,
                children: isDefaultIcon ? [
                    DEFAULT_ICON_SPEC
                ] : []
            },
            {
                tag: 'div',
                className: `${_constants.LOADING_CLASS_NAME}__text`,
                children: [
                    {
                        tag: 'h2',
                        className: `${_constants.LOADING_CLASS_NAME}__title`,
                        attrs: {
                            id: `${id}-${_loading.PLUGIN_KEY}-title`
                        },
                        text: title
                    },
                    description ? {
                        tag: 'p',
                        className: `${_constants.LOADING_CLASS_NAME}__description`,
                        attrs: {
                            id: `${id}-${_loading.PLUGIN_KEY}-description`
                        },
                        text: description
                    } : null
                ]
            }
        ]
    }, rootDocument);
    if (!isDefaultIcon) {
        (0, _element.fastInnerHTML)(refs.icon, icon, sanitizer, 'loading', warnScope);
    }
    return refs.content;
}
