import { normalizeCoordsIfNeeded, getMostTopStartPosition, getMostBottomEndPosition } from '../utils/utils.mjs';
import { GRID_SCOPE, GRID_GROUP, GRID_TAB_NAVIGATION_GROUP } from '../../shortcuts/contexts/index.mjs';
import { hasRenderedCells } from '../../shortcuts/guards.mjs';
import { getTabReentryCoords, setTabReentryCoords, setLeftByTab } from '../tabReentry.mjs';
/**
 * @param {Handsontable} hot The Handsontable instance.
 */ export function focusGridScope(hot) {
    const clampCoordsIfNeeded = normalizeCoordsIfNeeded(hot);
    const rowWrapState = {
        wrapped: false,
        flipped: false
    };
    let isSavingCoordsEnabled = true;
    let isEmptyDataStateActive = false;
    let isTabPressed = false;
    hot.addHook('afterSelection', ()=>{
        setLeftByTab(hot, false);
        if (isSavingCoordsEnabled) {
            setTabReentryCoords(hot, hot.getSelectedRangeActive()?.highlight);
        }
    });
    hot.addHook('afterDeselect', ()=>{
        setLeftByTab(hot, isTabPressed);
    });
    hot.addHook('afterDocumentKeyDown', ()=>{
        isTabPressed = false;
    });
    hot.addHook('afterLoadData', ()=>{
        setTabReentryCoords(hot, undefined);
        setLeftByTab(hot, false);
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
    const context = hot.getShortcutManager().getContext(GRID_SCOPE);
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
            relativeToGroup: GRID_GROUP,
            group: GRID_TAB_NAVIGATION_GROUP,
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
            relativeToGroup: GRID_GROUP,
            group: GRID_TAB_NAVIGATION_GROUP,
            callback (event) {
                const { tabNavigation, autoWrapRow } = hot.getSettings();
                isSavingCoordsEnabled = true;
                if (!tabNavigation || !hot.selection.isSelected() || autoWrapRow && rowWrapState.wrapped && rowWrapState.flipped || !autoWrapRow && rowWrapState.wrapped) {
                    if (autoWrapRow && rowWrapState.wrapped && rowWrapState.flipped) {
                        const newCoords = event.shiftKey ? getMostTopStartPosition(hot) : getMostBottomEndPosition(hot);
                        setTabReentryCoords(hot, newCoords);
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
            return !!(!navigableHeaders && hasRenderedCells(hot) || navigableHeaders && (hot.countRowHeaders() > 0 || hot.countColHeaders() > 0));
        },
        onActivate: (focusSource)=>{
            if (focusSource === 'tab_from_above') {
                const mostTopStartCoords = clampCoordsIfNeeded(getTabReentryCoords(hot)) ?? getMostTopStartPosition(hot);
                if (mostTopStartCoords) {
                    const result = hot.runHooks('modifyFocusOnTabNavigation', 'from_above', mostTopStartCoords);
                    const { row: topRow, col: topCol } = mostTopStartCoords;
                    if (result !== false && topRow !== null && topCol !== null) {
                        hot.selectCell(topRow, topCol);
                        hot.getFocusManager().focusOnHighlightedCell();
                    }
                }
            } else if (focusSource === 'tab_from_below') {
                const mostBottomEndCoords = clampCoordsIfNeeded(getTabReentryCoords(hot)) ?? getMostBottomEndPosition(hot);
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
