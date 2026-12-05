"use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "focusGridScope", {
    enumerable: true,
    get: function() {
        return focusGridScope;
    }
});
const _utils = require("../utils/utils");
const _contexts = require("../../shortcuts/contexts");
const _guards = require("../../shortcuts/guards");
const _tabReentry = require("../tabReentry");
function focusGridScope(hot) {
    const clampCoordsIfNeeded = (0, _utils.normalizeCoordsIfNeeded)(hot);
    const rowWrapState = {
        wrapped: false,
        flipped: false
    };
    let isSavingCoordsEnabled = true;
    let isEmptyDataStateActive = false;
    let isTabPressed = false;
    hot.addHook('afterSelection', ()=>{
        (0, _tabReentry.setLeftByTab)(hot, false);
        if (isSavingCoordsEnabled) {
            (0, _tabReentry.setTabReentryCoords)(hot, hot.getSelectedRangeActive()?.highlight);
        }
    });
    hot.addHook('afterDeselect', ()=>{
        (0, _tabReentry.setLeftByTab)(hot, isTabPressed);
    });
    hot.addHook('afterDocumentKeyDown', ()=>{
        isTabPressed = false;
    });
    hot.addHook('afterLoadData', ()=>{
        (0, _tabReentry.setTabReentryCoords)(hot, undefined);
        (0, _tabReentry.setLeftByTab)(hot, false);
    });
    hot.addHook('beforeRowWrap', (interruptedByAutoInsertMode, newCoords, isFlipped)=>{
        rowWrapState.wrapped = true;
        rowWrapState.flipped = isFlipped;
    });
    hot.addHook('beforeEmptyDataStateShow', ()=>{
        isEmptyDataStateActive = true;
    });
    hot.addHook('beforeEmptyDataStateHide', ()=>{
        isEmptyDataStateActive = false;
    });
    const context = hot.getShortcutManager().getContext(_contexts.GRID_SCOPE);
    context?.addShortcuts([
        {
            keys: [
                [
                    'Tab'
                ],
                [
                    'Shift',
                    'Tab'
                ]
            ],
            preventDefault: false,
            stopPropagation: false,
            relativeToGroup: _contexts.GRID_GROUP,
            group: _contexts.GRID_TAB_NAVIGATION_GROUP,
            position: 'before',
            callback () {
                const { tabNavigation } = hot.getSettings();
                isTabPressed = true;
                if (hot.getSelectedRangeActive() && !tabNavigation) {
                    isSavingCoordsEnabled = false;
                }
            }
        },
        {
            keys: [
                [
                    'Tab'
                ],
                [
                    'Shift',
                    'Tab'
                ]
            ],
            preventDefault: false,
            stopPropagation: false,
            relativeToGroup: _contexts.GRID_GROUP,
            group: _contexts.GRID_TAB_NAVIGATION_GROUP,
            callback (event) {
                const { tabNavigation, autoWrapRow } = hot.getSettings();
                isSavingCoordsEnabled = true;
                if (!tabNavigation || !hot.selection.isSelected() || autoWrapRow && rowWrapState.wrapped && rowWrapState.flipped || !autoWrapRow && rowWrapState.wrapped) {
                    if (autoWrapRow && rowWrapState.wrapped && rowWrapState.flipped) {
                        const newCoords = event.shiftKey ? (0, _utils.getMostTopStartPosition)(hot) : (0, _utils.getMostBottomEndPosition)(hot);
                        (0, _tabReentry.setTabReentryCoords)(hot, newCoords);
                    }
                    rowWrapState.wrapped = false;
                    rowWrapState.flipped = false;
                }
            },
            position: 'after'
        }
    ]);
    const container = hot.rootGridContentElement ?? hot.rootElement;
    hot.getFocusScopeManager().registerScope('grid', container, {
        contains: (target)=>{
            if (container === target || container.contains(target)) {
                return true;
            }
            if (target.closest('.htMenu') !== null) {
                // TODO: Skip switching focus scope to 'grid' for context and dropdown menus since
                // focus management is not implemented for them. Their focus management
                // is handled manually.
                return false;
            }
            return hot.rootPortalElement.contains(target);
        },
        runOnlyIf: ()=>{
            const { navigableHeaders } = hot.getSettings();
            if ((isEmptyDataStateActive || !navigableHeaders) && // Deliberately NOT `!hasRenderedCells()`: this asks whether BOTH counts are exactly zero, which
            // is narrower - the negation would also be true with one axis drawn and the other empty.
            hot.countRenderedRows() === 0 && hot.countRenderedCols() === 0 && hot.countRowHeaders() > 0 && hot.countColHeaders() > 0) {
                // When the corner is only rendered, and the EmptyDataState is active, deactivate the scope.
                return false;
            }
            return !!(!navigableHeaders && (0, _guards.hasRenderedCells)(hot) || navigableHeaders && (hot.countRowHeaders() > 0 || hot.countColHeaders() > 0));
        },
        onActivate: (focusSource)=>{
            if (focusSource === 'tab_from_above') {
                const mostTopStartCoords = clampCoordsIfNeeded((0, _tabReentry.getTabReentryCoords)(hot)) ?? (0, _utils.getMostTopStartPosition)(hot);
                if (mostTopStartCoords) {
                    const result = hot.runHooks('modifyFocusOnTabNavigation', 'from_above', mostTopStartCoords);
                    const { row: topRow, col: topCol } = mostTopStartCoords;
                    if (result !== false && topRow !== null && topCol !== null) {
                        hot.selectCell(topRow, topCol);
                        hot.getFocusManager().focusOnHighlightedCell();
                    }
                }
            } else if (focusSource === 'tab_from_below') {
                const mostBottomEndCoords = clampCoordsIfNeeded((0, _tabReentry.getTabReentryCoords)(hot)) ?? (0, _utils.getMostBottomEndPosition)(hot);
                if (mostBottomEndCoords) {
                    const result = hot.runHooks('modifyFocusOnTabNavigation', 'from_below', mostBottomEndCoords);
                    const { row: bottomRow, col: bottomCol } = mostBottomEndCoords;
                    if (result !== false && bottomRow !== null && bottomCol !== null) {
                        hot.selectCell(bottomRow, bottomCol);
                    }
                }
            }
        }
    });
}
