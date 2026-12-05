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
    get command () {
        return command;
    },
    get getSelectedCellLink () {
        return getSelectedCellLink;
    }
});
const _cellLinks = require("../../../utils/cellLinks");
function getSelectedCellLink(hot) {
    const highlight = hot.getSelectedRangeActive()?.highlight;
    if (!highlight || !highlight.isCell() || highlight.row === null || highlight.col === null) {
        return null;
    }
    return hot.getCell(highlight.row, highlight.col)?.querySelector(`a.${_cellLinks.LINK_CLASS_NAME}`) ?? null;
}
const command = {
    name: 'openCellLink',
    callback (hot) {
        const link = getSelectedCellLink(hot);
        if (link !== null) {
            hot.rootWindow.open(link.href, link.target || '_blank', 'noopener,noreferrer');
        }
    }
};
