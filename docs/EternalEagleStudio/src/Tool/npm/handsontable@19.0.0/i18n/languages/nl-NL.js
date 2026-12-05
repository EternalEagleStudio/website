/**
 * @preserve
 * Authors: Tomas Rapkauskas, Anton Brouwer, webjazznl
 * Last updated: Dec 5, 2022
 *
 * Description: Definition file for Dutch - The Netherlands language-country.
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
    languageCode: 'nl-NL',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Annuleren',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Rij boven invoegen',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Rij onder invoegen',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Kolom links invoegen',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Kolom rechts invoegen',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Rij verwijderen',
        'Rijen verwijderen'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Kolom verwijderen',
        'Kolommen verwijderen'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Ongedaan maken',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Opnieuw uitvoeren',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Alleen lezen',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Kolom leegmaken',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Uitlijning',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Links',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Gecentreerd',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Rechts',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Uitvullen',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Boven',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Midden',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Onder',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Kolom blokkeren',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Kolom blokkering opheffen',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Randen',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Boven',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Rechts',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Onder',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Links',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Rand(en) verwijderen',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Opmerking toevoegen',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Opmerking bewerken',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Opmerking verwijderen',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Opmerking Alleen-lezen',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Cellen samenvoegen',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Samenvoeging van cellen opheffen',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopiëren',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'Kopiëren met koptekst',
        'Kopiëren met kopteksten'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: [
        'Kopiëren met groepskoptekst',
        'Kopiëren met groepskopteksten'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'Kopiëren koptekst',
        'Kopiëren kopteksten'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Knippen',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Exporteren',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Naar CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Naar Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Exporteren…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Geneste rij invoegen',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Geneste rij ontkoppelen',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Kolom verbergen',
        'Kolommen verbergen'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Kolom zichbaar maken',
        'Kolommen zichtbaar maken'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Rij verbergen',
        'Rijen verbergen'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Rij zichtbaar maken',
        'Rijen zichtbaar maken'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Geen',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Is leeg',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Is niet leeg',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Is gelijk aan',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Is niet gelijk aan',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Begint met',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Eindigt op',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Bevat',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Bevat niet',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Is groter',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Is groter of gelijk aan',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Is kleiner dan',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Is kleiner dan of gelijk aan',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Is tussen',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Ligt niet tussen',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Na',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Na of gelijk aan',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Voor',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Voor of gelijk aan',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Vandaag',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Morgen',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Gisteren',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Cellen leegmaken',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filteren op conditie',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filteren op waarde',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'En',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Of',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Alles selecteren',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Niets selecteren',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Annuleren',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Zoeken',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Waarde',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Tweede waarde',
    [_constants.PAGINATION_SECTION]: 'Paginering',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Aantal rijen',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] van [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Pagina [currentPage] van [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Ga naar eerste pagina',
    [_constants.PAGINATION_PREV_PAGE]: 'Ga naar vorige pagina',
    [_constants.PAGINATION_NEXT_PAGE]: 'Ga naar volgende pagina',
    [_constants.PAGINATION_LAST_PAGE]: 'Ga naar laatste pagina',
    [_constants.SHEETS_BAR_SECTION]: 'Bladen',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Blad toevoegen',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Alle bladen',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Bladacties: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Bladnaam',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Verwijderen',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Dupliceren',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Naam wijzigen',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Naar rechts verplaatsen',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Naar links verplaatsen',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Bladen terug scrollen',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Bladen vooruit scrollen',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Blad [name] geactiveerd',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Bladnaam niet gewijzigd: [name] is al in gebruik',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Bladnaam niet gewijzigd',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Blad [name] gedupliceerd als [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Blad [name] verplaatst naar positie [position] van [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Blad',
    [_constants.LOADING_TITLE]: 'Laden...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Sluiten',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Geen gegevens beschikbaar',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Er is nog niets te tonen.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Geen resultaten gevonden',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Het lijkt erop dat uw huidige filters alle resultaten verbergen.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Filters resetten',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Gegevens laden',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Even geduld.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Gegevens konden niet worden geladen',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Rijen konden niet worden aangemaakt',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Rijen konden niet worden bijgewerkt',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Rijen konden niet worden verwijderd',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Verzoek mislukt',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Opnieuw laden',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Rij [row] selecteren',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Alle rijen selecteren ([selected] van [total] geselecteerd)',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Alles aanvinken ([checked] van [total] aangevinkt)',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Rij [row] geselecteerd',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Selectie van rij [row] opgeheven',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '[selected] van [total] rijen geselecteerd',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Geselecteerde rijen verwijderen ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Rijselectie wissen',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Vastgezette rijen bovenaan',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Vastgezette rijen onderaan',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Vastgezette kolommen aan het begin',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Vastgezette kolommen aan het einde',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Rij [label] uitgevouwen, getoonde uitgevouwen rijen: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Rij [label] samengevouwen',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Gesorteerd op [label], oplopend',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Gesorteerd op [label], aflopend',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Sortering verwijderd van [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Formule-editor',
    [_constants.FORMULA_BUILDER_INPUT]: 'Formule-invoer',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Celadres',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Formulesuggesties',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'om te accepteren.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'om te navigeren',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Functiehulp',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Hulp bij de functie [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Voorbeeld',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Over',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'optioneel',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'herhaalbaar',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Meer informatie',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Sluiten',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Ongeldig celadres: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Kan [text] niet selecteren',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Fout in [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Nog [count] cel bevat nu een fout.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Nog [count] cellen bevatten nu fouten.'
};
const _default = dictionary;
