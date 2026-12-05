import * as C from '../../../i18n/constants.mjs';
import { isPluginOff } from './isPluginOff.mjs';
import { followColumn } from './followColumn.mjs';
import { getStartBandCount, unfreezeWouldShiftEndBand } from '../endBand.mjs';
/**
 * @param {ManualColumnFreeze} manualColumnFreezePlugin The plugin instance.
 * @returns {object}
 */ export default function unfreezeColumnItem(manualColumnFreezePlugin) {
    return {
        key: 'unfreeze_column',
        name () {
            const phrase = this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN);
            return phrase;
        },
        callback (key, selected) {
            const [{ start: { col: selectedColumn } }] = selected;
            followColumn(this, selectedColumn, ()=>{
                manualColumnFreezePlugin.unfreezeColumn(selectedColumn);
            });
            this.render();
        },
        // The menu rebuilds its items on every open, so a disabled plugin contributes none. The
        // command executor never evicts what it registered, though, so
        // `executeCommand('unfreeze_column')` still reaches this entry — and `execute()` gates on
        // `disabled`, not `hidden`.
        disabled () {
            return isPluginOff(manualColumnFreezePlugin);
        },
        hidden () {
            const selection = this.getSelectedRange();
            let hide = false;
            if (isPluginOff(manualColumnFreezePlugin)) {
                hide = true;
            } else if (selection === undefined) {
                hide = true;
            } else if (selection.length > 1) {
                hide = true;
            } else {
                const fromCol = selection[0].from.col;
                const toCol = selection[0].to.col;
                const fixedColumnsStart = getStartBandCount(this);
                if (fromCol !== toCol || fromCol !== null && fromCol >= fixedColumnsStart) {
                    hide = true;
                } else if (unfreezeWouldShiftEndBand(this)) {
                    // The unfrozen column would slide into the `fixedColumnsEnd` band.
                    hide = true;
                }
            }
            return hide;
        }
    };
}
