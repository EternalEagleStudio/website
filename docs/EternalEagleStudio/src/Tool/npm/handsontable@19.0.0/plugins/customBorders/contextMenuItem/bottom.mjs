import * as C from '../../../i18n/constants.mjs';
import { checkSelectionBorders } from '../utils.mjs';
/**
 * @param {CustomBorders} customBordersPlugin The plugin instance.
 * @returns {object}
 */ export default function bottom(customBordersPlugin) {
    return {
        key: 'borders:bottom',
        name () {
            return this.getTranslatedPhrase(C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM);
        },
        checked () {
            return checkSelectionBorders(this, 'bottom');
        },
        callback (key, selected) {
            const hasBorder = checkSelectionBorders(this, 'bottom');
            customBordersPlugin.prepareBorder(selected, 'bottom', hasBorder);
        }
    };
}
