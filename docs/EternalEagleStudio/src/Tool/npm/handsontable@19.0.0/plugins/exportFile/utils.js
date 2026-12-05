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
    get buildExportDialogContent () {
        return buildExportDialogContent;
    },
    get expandNestedHeaderLayers () {
        return expandNestedHeaderLayers;
    },
    get warnRemovedColumnHeadersOption () {
        return warnRemovedColumnHeadersOption;
    }
});
const _template = require("../../helpers/dom/template");
const _constants = require("../../helpers/constants");
const _console = require("../../helpers/console");
function warnRemovedColumnHeadersOption(options) {
    if ('columnHeaders' in options) {
        (0, _console.removedWarnOnce)('ExportFile.columnHeaders', 'The `columnHeaders` export option was removed in Handsontable 19.0.0 and is ignored. ' + 'Use `colHeaders` instead.');
    }
}
function expandNestedHeaderLayers(layers) {
    return layers.map((layer)=>{
        const row = [];
        layer.forEach(({ label, colspan })=>{
            for(let i = 0; i < colspan; i++){
                row.push(label);
            }
        });
        return row;
    });
}
function buildExportDialogContent(title, rootDocument) {
    // Spinner SVG reused from the Loading plugin — same arc shape, same CSS class so the
    // `ht-loading__icon-svg` spin animation (defined in handsontable.css) applies automatically.
    const { fragment } = (0, _template.buildTemplate)({
        tag: 'div',
        className: `${_constants.LOADING_CLASS_NAME}__content`,
        children: [
            {
                tag: 'i',
                className: `${_constants.LOADING_CLASS_NAME}__icon`,
                children: [
                    {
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
                    }
                ]
            },
            {
                tag: 'div',
                className: `${_constants.LOADING_CLASS_NAME}__text`,
                children: [
                    {
                        tag: 'h2',
                        className: `${_constants.LOADING_CLASS_NAME}__title`,
                        text: title
                    }
                ]
            }
        ]
    }, rootDocument);
    return fragment;
}
