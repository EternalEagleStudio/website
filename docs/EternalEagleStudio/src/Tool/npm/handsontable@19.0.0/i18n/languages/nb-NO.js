/**
 * @preserve
 * Authors: Simon Borøy-Johnsen (TheSimoms)
 * Last updated: Dec 19, 2017
 *
 * Description: Definition file for Norwegian Bokmål - Norway language-country.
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
    languageCode: 'nb-NO',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Avbryt',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Sett inn over',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Sett inn under',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Sett inn til venstre',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Sett inn til høyre',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Fjern rad',
        'Fjern rader'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Fjern kolonne',
        'Fjern kolonner'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Angre',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Gjør om',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Skrivebeskyttet',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Tøm kolonne',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Juster',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Venstre',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Midtstill',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Høyre',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Tilpasset',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Øverst',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'På midten',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Nederst',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Frys kolonne',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Frigi kolonne',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Kantlinjer',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Over',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Til høyre',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Under',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Til venstre',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Fjern kantlinje(r)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Legg til kommentar',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Endre kommentar',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Fjern kommentar',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Skrivebeskytt kommentar',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Slå sammen celler',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Opphev sammenslåing',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopier',
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Klipp ut',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Eksporter',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Til CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Til Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Eksporterer…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Sett inn underrad',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Frigi fra gruppe',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Skjul kolonne',
        'Skjul kolonner'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Vis kolonne',
        'Vis kolonner'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Skjul rad',
        'Skjul rader'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Vis rad',
        'Vis rader'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Ingen',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Er tom',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Er ikke tom',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Er lik',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Er ikke lik',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Begynner med',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Slutter med',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Inneholder',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Inneholder ikke',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Større enn',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Større enn eller lik',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Mindre enn',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Mindre enn eller lik',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Er mellom',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Er ikke mellom',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Etter',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Etter eller lik',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Før',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Før eller lik',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'I dag',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'I morgen',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'I går',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Tomme celler',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtrer etter betingelse',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtrer etter verdi',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'Og',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Eller',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Velg alle',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Velg bort alle',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Avbryt',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Søk',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Verdi',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Andre verdi',
    [_constants.PAGINATION_SECTION]: 'Paginering',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Antall rader',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] av [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Side [currentPage] av [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Gå til første side',
    [_constants.PAGINATION_PREV_PAGE]: 'Gå til forrige side',
    [_constants.PAGINATION_NEXT_PAGE]: 'Gå til neste side',
    [_constants.PAGINATION_LAST_PAGE]: 'Gå til siste side',
    [_constants.SHEETS_BAR_SECTION]: 'Ark',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Legg til ark',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Alle ark',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Arkhandlinger: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Arknavn',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Slett',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Dupliser',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Gi nytt navn',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Flytt til høyre',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Flytt til venstre',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Rull ark bakover',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Rull ark fremover',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Ark [name] aktivert',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Arknavnet ble ikke endret: [name] er allerede i bruk',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Arknavnet ble ikke endret',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Ark [name] duplisert som [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Ark [name] flyttet til posisjon [position] av [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Ark',
    [_constants.LOADING_TITLE]: 'Laster...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Lukk',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Ingen data tilgjengelig',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Det er ingenting å vise ennå.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Ingen resultater funnet',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Det ser ut til at dine nåværende filtre skjuler alle resultater.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Tilbakestill filtre',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Laster inn data',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Vennligst vent.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Kunne ikke laste inn data',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Kunne ikke opprette rader',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Kunne ikke oppdatere rader',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Kunne ikke fjerne rader',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Forespørselen mislyktes',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Hent på nytt',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Velg rad [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Velg alle rader ([selected] av [total] valgt)',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Merk alle ([checked] av [total] merket)',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Rad [row] valgt',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Rad [row] fravalgt',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '[selected] av [total] rader valgt',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Fjern valgte rader ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Fjern radvalg',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Frosne rader øverst',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Frosne rader nederst',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Frosne kolonner i starten',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Frosne kolonner på slutten',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Utvidet rad [label], viste utvidede rader: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Slått sammen rad [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Sortert etter [label], stigende',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Sortert etter [label], synkende',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Sortering fjernet fra [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Formelredigering',
    [_constants.FORMULA_BUILDER_INPUT]: 'Formelinndata',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Celleadresse',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Formelforslag',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'for å godta.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'for å navigere',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Funksjonshjelp',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Hjelp for funksjonen [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Eksempel',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Om',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'valgfritt',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'kan gjentas',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Finn ut mer',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Lukk',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Ugyldig celleadresse: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Kan ikke merke [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Feil i [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: '[count] celle til inneholder nå en feil.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: '[count] celler til inneholder nå feil.'
};
const _default = dictionary;
