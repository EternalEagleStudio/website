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
    get handleMouseEvent () {
        return handleMouseEvent;
    },
    get mouseDown () {
        return mouseDown;
    },
    get mouseOver () {
        return mouseOver;
    },
    get mouseUp () {
        return mouseUp;
    }
});
const _event = require("./../helpers/dom/event");
/**
 * The cell that held the focus when the mouse went down, stored per Selection instance.
 *
 * `mouseDown` adds the clicked layer and moves the focus onto it, so by the time `mouseUp` runs
 * the previous focus is gone. `mouseUp` needs it to tell two intents apart: Ctrl+clicking the
 * focused cell deselects it, while Ctrl+clicking any other already-selected cell only moves the
 * focus there. The map is weak, so it holds no instance alive.
 */ const focusBeforeMouseDown = new WeakMap();
function mouseDown({ isShiftKey, isLeftClick, isRightClick, coords, selection, controller, cellCoordsFactory }) {
    const sel = selection;
    const currentSelection = sel.isSelected() ? sel.getSelectedRange().current() : null;
    const selectedCorner = sel.isSelectedByCorner();
    const selectedRow = sel.isSelectedByRowHeader();
    // Read before the click changes anything, and only for the mode that consumes it. Cloned
    // because the range keeps mutating its own highlight in place. The focus can sit on any layer,
    // not just the last one, because keyboard navigation rotates the active layer - so this is read
    // from the active range, not `current()`.
    focusBeforeMouseDown.set(sel, sel.isSelected() && sel.settings.selectionMode === 'multiple' ? sel.getActiveSelectedRange()?.highlight.clone() ?? null : null);
    sel.markSource('mouse');
    const coordsRow = coords.row ?? -1;
    const coordsCol = coords.col ?? -1;
    if (isShiftKey && currentSelection) {
        if (coordsRow >= 0 && coordsCol >= 0 && !controller.cell) {
            sel.setRangeEnd(coords);
        } else if (selectedCorner && coordsRow < 0 && !controller.column) {
            sel.setRangeEnd(cellCoordsFactory(currentSelection.to.row ?? 0, coordsCol));
        } else if (selectedRow && coordsCol < 0 && !controller.row) {
            sel.setRangeEnd(cellCoordsFactory(coordsRow, currentSelection.to.col ?? 0));
        } else if ((!selectedCorner && !selectedRow && coordsCol < 0 || selectedCorner && coordsCol < 0) && !controller.row) {
            sel.selectRows(Math.max(currentSelection.from.row ?? 0, 0), coordsRow, coordsCol);
        } else if ((!selectedCorner && !selectedRow && coordsRow < 0 || selectedRow && coordsRow < 0) && !controller.column) {
            sel.selectColumns(Math.max(currentSelection.from.col ?? 0, 0), coordsCol, coordsRow);
        }
    } else {
        const allowRightClickSelection = !sel.inInSelection(coords);
        const performSelection = isLeftClick || isRightClick && allowRightClickSelection;
        // clicked row header and when some column was selected
        if (coordsRow < 0 && coordsCol >= 0 && !controller.column) {
            if (performSelection) {
                sel.selectColumns(coordsCol, coordsCol, coordsRow);
            }
        // clicked column header and when some row was selected
        } else if (coordsCol < 0 && coordsRow >= 0 && !controller.row) {
            if (performSelection) {
                sel.selectRows(coordsRow, coordsRow, coordsCol);
            }
        } else if (coordsCol >= 0 && coordsRow >= 0 && !controller.cell) {
            if (performSelection) {
                sel.setRangeStart(coords);
            }
        } else if (coordsCol < 0 && coordsRow < 0) {
            sel.selectAll(true, true, {
                disableHeadersHighlight: true,
                focusPosition: {
                    row: 0,
                    col: 0
                }
            });
        }
    }
    sel.markEndSource();
}
function mouseOver({ isLeftClick, coords, selection, controller, cellCoordsFactory }) {
    if (!isLeftClick) {
        return;
    }
    const sel = selection;
    const selectedRow = sel.isSelectedByRowHeader();
    const selectedColumn = sel.isSelectedByColumnHeader();
    const countCols = sel.tableProps.countCols();
    const countRows = sel.tableProps.countRows();
    sel.markSource('mouse');
    if (selectedColumn && !controller.column) {
        sel.setRangeEnd(cellCoordsFactory(countRows - 1, coords.col ?? 0));
    } else if (selectedRow && !controller.row) {
        sel.setRangeEnd(cellCoordsFactory(coords.row ?? 0, countCols - 1));
    } else if (!controller.cell) {
        sel.setRangeEnd(coords);
    }
    sel.markEndSource();
}
/**
 * Redraws the selection after this handler changed its layers.
 *
 * The source stays `deselect` on every path, including the one that only moves the focus. It is
 * what the hooks have always reported here, and renaming it would change the public hook payload.
 *
 * @param {Selection} selection The Selection class instance.
 */ function refreshLayers(selection) {
    selection.markSource('deselect');
    selection.refresh();
    selection.markEndSource();
}
function mouseUp({ isLeftClick, selection, cellRangeMapper }) {
    const sel = selection;
    const focusedBefore = focusBeforeMouseDown.get(sel) ?? null;
    focusBeforeMouseDown.delete(sel);
    if (!isLeftClick || sel.settings.selectionMode !== 'multiple') {
        return;
    }
    const selectionRange = sel.getSelectedRange();
    const renderableRange = selectionRange.clone().map((range)=>cellRangeMapper.toRenderable(range));
    const lastRenderableRange = renderableRange.current();
    // DEV-1771 / DEV-2761: ctrl+click toggle behavior.
    //
    // When the newly added layer is a single cell, check whether that same cell already
    // existed as a standalone single-cell layer (in visual coords). If it did, the click
    // landed on a cell that was already selected, and the intent depends on where the focus
    // was before the click:
    //
    //   - it was on that very cell  -> the user is toggling it off, so every copy goes;
    //   - it was anywhere else      -> the user is moving the focus onto an already-selected
    //                                  cell, so the layer just clicked stays and only the
    //                                  stale copies behind it go.
    //
    // Removing every copy in the second case is what made the focus land on an unrelated cell
    // (DEV-2761): the cell the user clicked stopped being selected, so the focus fell back to
    // whichever layer happened to remain.
    //
    // With no duplicate at all the click just moves the active focus, and the refresh snaps
    // hover-extended ranges back to their bounds.
    //
    // The guard `isSingleCell()` (on the *visual* range, not the renderable one) prevents
    // a false-positive toggle when a range collapses to a single renderable cell because
    // hidden columns/rows make its `from` and `to` renderable coords identical.
    if (lastRenderableRange && renderableRange.size() > 1 && !lastRenderableRange.isHeader() && !sel.isMultiple(lastRenderableRange)) {
        const duplicateLayerIndexes = renderableRange.findAll(lastRenderableRange).filter(({ layer })=>selectionRange.peekByIndex(layer)?.isSingleCell()).map(({ layer })=>layer);
        if (duplicateLayerIndexes.length >= 2) {
            const clickedCell = selectionRange.current()?.highlight;
            // Deliberately blind to how fast the clicks arrive. `event.detail` would tell a double-click
            // apart, but it cannot tell one from a user clicking twice quickly on purpose, so keying on
            // it made "two ctrl+clicks deselect" depend on the OS double-click threshold. Every click is
            // judged the same way instead, which makes a ctrl+double-click behave as the two ctrl+clicks
            // it is.
            //
            // `isSet()` matters: `isEqual` compares the raw row and col, so two coordinates that carry
            // no position at all would read as equal to each other.
            const isTogglingOff = focusedBefore !== null && clickedCell?.isSet() === true && focusedBefore.isEqual(clickedCell);
            if (!isTogglingOff) {
                // `findAll` walks the layers in order, so every copy but the last one is stale. Keeping
                // the last one keeps the focus on the cell the user clicked.
                selectionRange.removeLayers(duplicateLayerIndexes.slice(0, -1));
                refreshLayers(selection);
                return;
            }
            if (duplicateLayerIndexes.length >= selectionRange.size()) {
                // All layers are being removed. Call deselect() before removing so that
                // the selection is still non-empty; deselect() would return early otherwise
                // and leave inProgress=true, causing the document-level mouseup handler to
                // call finish() with an empty selectedRange and crash.
                selection.deselect();
            } else {
                selectionRange.removeLayers(duplicateLayerIndexes);
                refreshLayers(selection);
            }
            return;
        }
        refreshLayers(selection);
    }
}
const handlers = new Map([
    [
        'touchstart',
        mouseDown
    ],
    [
        'touchend',
        mouseUp
    ],
    [
        'mousedown',
        mouseDown
    ],
    [
        'mouseover',
        mouseOver
    ],
    [
        'mousemove',
        mouseOver
    ],
    [
        'mouseup',
        mouseUp
    ]
]);
function handleMouseEvent(event, options) {
    const handler = handlers.get(event.type);
    if (handler) {
        handler({
            isShiftKey: event.shiftKey,
            isLeftClick: (0, _event.isLeftClick)(event) || event.type === 'touchstart',
            isRightClick: (0, _event.isRightClick)(event),
            ...options
        });
    }
}
