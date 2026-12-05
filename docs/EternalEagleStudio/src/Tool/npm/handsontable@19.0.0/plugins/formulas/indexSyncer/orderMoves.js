/**
 * One move of a block of engine lines: `count` lines from `start` go in front of the line at `target`,
 * as `moveRows()`/`moveColumns()` take it.
 */ "use strict";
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
    get LINES_PER_CHANGED_LINE () {
        return LINES_PER_CHANGED_LINE;
    },
    get ORDER_MOVES_MAX () {
        return ORDER_MOVES_MAX;
    },
    get ORDER_MOVES_WITHIN_WRITE () {
        return ORDER_MOVES_WITHIN_WRITE;
    },
    get ORDER_MOVE_MAX_LINES () {
        return ORDER_MOVE_MAX_LINES;
    },
    get chooseOrderMoves () {
        return chooseOrderMoves;
    },
    get planOrderMoves () {
        return planOrderMoves;
    }
});
const ORDER_MOVES_MAX = 30;
const ORDER_MOVE_MAX_LINES = 10000;
const ORDER_MOVES_WITHIN_WRITE = 4;
const LINES_PER_CHANGED_LINE = 40;
function planOrderMoves(engineOrder, maxMoves = ORDER_MOVES_MAX) {
    const size = engineOrder.length;
    const lineAtPlace = new Array(size);
    const moves = [];
    let currentLines = Array.from({
        length: size
    }, (_, place)=>place);
    let place = 0;
    engineOrder.forEach((newPlace, line)=>{
        lineAtPlace[newPlace] = line;
    });
    while(place < size){
        const from = currentLines.indexOf(lineAtPlace[place], place);
        let count = 1;
        while(place + count < size && currentLines[from + count] === lineAtPlace[place + count]){
            count += 1;
        }
        if (from !== place) {
            if (moves.length === maxMoves) {
                return null;
            }
            const passed = from - place;
            const carried = Math.min(count, passed);
            if (carried > ORDER_MOVE_MAX_LINES) {
                return null;
            }
            moves.push(count <= passed ? {
                start: from,
                count,
                target: place
            } : {
                start: place,
                count: passed,
                target: from + count
            });
            currentLines = currentLines.slice(0, place).concat(currentLines.slice(from, from + count), currentLines.slice(place, from), currentLines.slice(from + count));
        }
        place += count;
    }
    return moves;
}
function chooseOrderMoves(engineOrder) {
    const size = engineOrder.length;
    let changedLines = 0;
    engineOrder.forEach((place, line)=>{
        if (place !== line) {
            changedLines += 1;
        }
    });
    if (size === 0 || changedLines === 0) {
        return [];
    }
    const maxMoves = Math.min(ORDER_MOVES_MAX, ORDER_MOVES_WITHIN_WRITE + Math.floor(LINES_PER_CHANGED_LINE * changedLines / size));
    return planOrderMoves(engineOrder, maxMoves);
}
