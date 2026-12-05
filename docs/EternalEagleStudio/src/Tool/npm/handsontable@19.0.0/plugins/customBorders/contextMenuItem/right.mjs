import * as C from '../../../i18n/constants.mjs';
import { checkSelectionBorders } from '../utils.mjs';
/**
 * @param {CustomBorders} customBordersPlugin The plugin instance.
 * @returns {object}
 */ export default function right(customBordersPlugin) {
    const borderDirection = customBordersPlugin.hot.isRtl() ? 'start' : 'end';
    return {
        key: 'borders:right',
        name () {
            return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_BORDERS_RIGHT);
        },
        checked () {
            return checkSelectionBorders(this, borderDirection);
        },
        callback (key, selected) {
            const hasBorder = checkSelectionBorders(this, borderDirection);
            customBordersPlugin.prepareBorder(selected, borderDirection, hasBorder);
        }
    };
}
