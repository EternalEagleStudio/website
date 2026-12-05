import * as C from '../../../i18n/constants.mjs';
import { checkSelectionBorders } from '../utils.mjs';
/**
 * @param {CustomBorders} customBordersPlugin The plugin instance.
 * @returns {object}
 */ export default function left(customBordersPlugin) {
    const borderDirection = customBordersPlugin.hot.isRtl() ? 'end' : 'start';
    return {
        key: 'borders:left',
        name () {
            return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_BORDERS_LEFT);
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
