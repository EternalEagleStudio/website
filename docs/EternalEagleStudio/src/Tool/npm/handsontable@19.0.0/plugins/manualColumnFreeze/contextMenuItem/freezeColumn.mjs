import * as C from '../../../i18n/constants.mjs';
import { isPluginOff } from './isPluginOff.mjs';
import { followColumn } from './followColumn.mjs';
import { canFreezeFit, getStartBandCount, isInEndBand } from '../endBand.mjs';
/**
 * @param {ManualColumnFreeze} manualColumnFreezePlugin The plugin instance.
 * @returns {object}
 */ export default function freezeColumnItem(manualColumnFreezePlugin) {
    return {
        key: 'freeze_column',
        name () {
            const phrase = this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_FREEZE_COLUMN);
            return phrase;
        },
        callback (key, selected) {
            const [{ start: { col: selectedColumn } }] = selected;
            followColumn(this, selectedColumn, ()=>{
                manualColumnFreezePlugin.freezeColumn(selectedColumn);
            });
            this.render();
        },
        // The menu rebuilds its items on every open, so a disabled plugin contributes none. The
        // command executor never evicts what it registered, though, so `executeCommand('freeze_column')`
        // still reaches this entry — and `execute()` gates on `disabled`, not `hidden`.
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
            } else if (selection[0].from.col !== selection[0].to.col || selection[0].from.col <= getStartBandCount(this) - 1) {
                hide = true;
            } else if (isInEndBand(this, selection[0].from.col)) {
                // A column of the `fixedColumnsEnd` band is already pinned, to the other edge.
                hide = true;
            } else if (!canFreezeFit(this, selection[0].from.col)) {
                // With `limitFixedToViewport` the column does not fit next to the start band: it would keep scrolling.
                hide = true;
            }
            return hide;
        }
    };
}
