/**
 * @preserve
 * Authors: Edgars Voroboks, NullIsNot0
 * Last updated: Dec 5, 2022
 *
 * Description: Definition file for Latvian - Latvia language-country.
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
Object.defineProperty(exports, "default", {
    enumerable: true,
    get: function() {
        return _default;
    }
});
const _constants = /*#__PURE__*/ _interop_require_wildcard(require("../constants"));
function _getRequireWildcardCache(nodeInterop) {
    if (typeof WeakMap !== "function") return null;
    var cacheBabelInterop = new WeakMap();
    var cacheNodeInterop = new WeakMap();
    return (_getRequireWildcardCache = function(nodeInterop) {
        return nodeInterop ? cacheNodeInterop : cacheBabelInterop;
    })(nodeInterop);
}
function _interop_require_wildcard(obj, nodeInterop) {
    if (!nodeInterop && obj && obj.__esModule) {
        return obj;
    }
    if (obj === null || typeof obj !== "object" && typeof obj !== "function") {
        return {
            default: obj
        };
    }
    var cache = _getRequireWildcardCache(nodeInterop);
    if (cache && cache.has(obj)) {
        return cache.get(obj);
    }
    var newObj = {
        __proto__: null
    };
    var hasPropertyDescriptor = Object.defineProperty && Object.getOwnPropertyDescriptor;
    for(var key in obj){
        if (key !== "default" && Object.prototype.hasOwnProperty.call(obj, key)) {
            var desc = hasPropertyDescriptor ? Object.getOwnPropertyDescriptor(obj, key) : null;
            if (desc && (desc.get || desc.set)) {
                Object.defineProperty(newObj, key, desc);
            } else {
                newObj[key] = obj[key];
            }
        }
    }
    newObj.default = obj;
    if (cache) {
        cache.set(obj, newObj);
    }
    return newObj;
}
const dictionary = {
    languageCode: 'lv-LV',
    [_constants.OK]: 'Labi',
    [_constants.CANCEL]: 'Atcelt',
    [_constants.CONTEXTMENU_ITEMS_NO_ITEMS]: 'Nav pieejamu opciju',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Ievietot rindu augšā',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Ievietot rindu apakšā',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Ievietot kolonnu pa kreisi',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Ievietot kolonnu pa labi',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Dzēst rindu',
        'Dzēst rindas'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Dzēst kolonnu',
        'Dzēst kolonnas'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Atsaukt',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Pārtaisīt',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Lasīšanas režīms',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Notīrīt kolonnu',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Izvietojums',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Pa kreisi',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Centrēts',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Pa labi',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Izlīdzināts',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Augšā',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Pa vidu',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Apakšā',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Iesaldēt kolonnu',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Atsaldēt kolonnu',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Robežas',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Augšā',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Pa labi',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Apakšā',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Pa kreisi',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Noņemt robežu(-as)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Pievienot komentāru',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Labot komentāru',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Dzēst komentāru',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Tikai lasāms komentārs',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Apvienot šūnas',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Atvienot šunas',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopēt',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'Kopēt ar galveni',
        'Kopēt ar galvenēm'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: [
        'Kopēt ar grupas galveni',
        'Kopēt ar grupas galvenēm'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'Kopēt tikai galveni',
        'Kopēt tikai galvenes'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Izgriezt',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Eksportēt',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Kā CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Kā Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Eksportē…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Ievietot pakārtoto rindu',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Atdalīt no vecāka',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Palēpt kolonnu',
        'Palēpt kolonnas'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Rādīt kolonnu',
        'Rādīt kolonnas'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Palēpt rindu',
        'Paslēpt rindas'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Rādīt rindu',
        'Rādīt rindas'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Nekas',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Ir tukšs',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Nav tukšs',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Vienāds ar',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Nav vienāds ar',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Sākas ar',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Beidzas ar',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Satur',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Nesatur',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Lielāks par',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Lielāks vai vienāds ar',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Mazāks par',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Mazāks vai vienāds ar',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Ir starp',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Nav starp',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Pēc',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Pēc vai vienāds',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Pirms',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Pirms vai vienāds',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Šodien',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Rītdien',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Vakar',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Tukšas šūnas',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtrēt pēc nosacījuma',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtrēt pēc vērtības',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'Un',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Vai',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Izvēlēties visu',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Noņemt izvēli',
    [_constants.FILTERS_BUTTONS_OK]: 'Labi',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Atcelt',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Meklēt',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Vērtība',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Otra vērtība',
    [_constants.PAGINATION_SECTION]: 'Paginācija',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Rindu skaits',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] no [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Lapa [currentPage] no [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Pāriet uz pirmo lapu',
    [_constants.PAGINATION_PREV_PAGE]: 'Pāriet uz iepriekšējo lapu',
    [_constants.PAGINATION_NEXT_PAGE]: 'Pāriet uz nākamo lapu',
    [_constants.PAGINATION_LAST_PAGE]: 'Pāriet uz pēdējo lapu',
    [_constants.SHEETS_BAR_SECTION]: 'Lapas',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Pievienot lapu',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Visas lapas',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Lapas darbības: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Lapas nosaukums',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Dzēst',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Dublēt',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Pārdēvēt',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Pārvietot pa labi',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Pārvietot pa kreisi',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Ritināt lapas atpakaļ',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Ritināt lapas uz priekšu',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Lapa [name] aktivizēta',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Lapas nosaukums nav mainīts: [name] jau tiek izmantots',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Lapas nosaukums nav mainīts',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Lapa [name] dublēta kā [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Lapa [name] pārvietota uz [position]. vietu no [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Lapa',
    [_constants.LOADING_TITLE]: 'Ielādē...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Aizvērt',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Nav pieejamu datu',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Vēl nav ko rādīt.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Rezultāti nav atrasti',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Šķiet, ka jūsu pašreizējie filtri paslēpj visus rezultātus.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Atiestatīt filtrus',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Ielādē datus',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Lūdzu, uzgaidiet.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Nevarēja ielādēt datus',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Nevarēja izveidot rindas',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Nevarēja atjaunināt rindas',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Nevarēja noņemt rindas',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Pieprasījums neizdevās',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Pārlādēt',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Atlasīt rindu [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Atlasīt visas rindas (atlasītas [selected] no [total])',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Atzīmēt visu (atzīmētas [checked] no [total])',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Rinda [row] atlasīta',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Rindas [row] atlase atcelta',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: 'Atlasītas [selected] no [total] rindām',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Noņemt atlasītās rindas ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Notīrīt rindu atlasi',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Nofiksētās rindas augšpusē',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Nofiksētās rindas apakšā',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Nofiksētās kolonnas sākumā',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Nofiksētās kolonnas beigās',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Izvērsta rinda [label], parādītās izvērstās rindas: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Sakļauta rinda [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Kārtots pēc [label], augošā secībā',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Kārtots pēc [label], dilstošā secībā',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Kārtošana noņemta no [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Formulu redaktors',
    [_constants.FORMULA_BUILDER_INPUT]: 'Formulas ievade',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Šūnas adrese',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Formulu ieteikumi',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'lai apstiprinātu.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'lai pārvietotos',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Funkcijas palīdzība',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Funkcijas [name] palīdzība',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Piemērs',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Apraksts',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'neobligāts',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'atkārtojams',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Uzzināt vairāk',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Aizvērt',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Nederīga šūnas adrese: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Nevar atlasīt [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Kļūda šūnā [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Vēl [count] šūnā tagad ir kļūda.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Citu šūnu ar kļūdām skaits: [count].'
};
const _default = dictionary;
