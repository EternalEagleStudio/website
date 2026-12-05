"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "dataValidationsXml", {
    enumerable: true,
    get: function() {
        return dataValidationsXml;
    }
});
const _cellRef = require("../../../cellRef");
const _writer = require("../xml/writer");
/**
 * Turns a set of cells into the space-separated `sqref` of vertical runs (`A2:A4 A6 C2`).
 */ function toSqref(cells) {
    const sorted = [
        ...cells
    ].sort((a, b)=>a.col - b.col || a.row - b.row);
    const runs = [];
    let start = null;
    let last = null;
    /**
   * Closes the current run into A1 notation.
   */ const flush = ()=>{
        if (start === null || last === null) {
            return;
        }
        const letter = (0, _cellRef.colIndexToLetter)(start.col + 1);
        const from = `${letter}${start.row + 1}`;
        runs.push(start.row === last.row ? from : `${from}:${letter}${last.row + 1}`);
    };
    sorted.forEach((cell)=>{
        if (last !== null && cell.col === last.col && cell.row === last.row + 1) {
            last = cell;
            return;
        }
        flush();
        start = cell;
        last = cell;
    });
    flush();
    return runs.join(' ');
}
function dataValidationsXml(cells) {
    if (cells.length === 0) {
        return '';
    }
    const groups = new Map();
    cells.forEach((cell)=>{
        const key = `${cell.validation.allowBlank ? 1 : 0}\u0000${cell.validation.formulae.join('\u0000')}`;
        const group = groups.get(key);
        if (group) {
            group.cells.push(cell);
        } else {
            groups.set(key, {
                validation: cell.validation,
                cells: [
                    cell
                ]
            });
        }
    });
    const w = new _writer.XmlWriter(false).open('dataValidations', {
        count: groups.size
    });
    groups.forEach(({ validation, cells: members })=>{
        w.open('dataValidation', {
            type: 'list',
            allowBlank: validation.allowBlank ? '1' : undefined,
            showErrorMessage: '1',
            sqref: toSqref(members)
        });
        validation.formulae.slice(0, 2).forEach((formula, index)=>w.formulaLeaf(`formula${index + 1}`, formula));
        w.close();
    });
    return w.close().toString();
}
