/**
 * @preserve
 * Author: Ivan Zarkovic
 * Last updated: May 9, 2022
 *
 * Description: Deprecated alias of the `sr-Latn-RS` language. It keeps the old `sr-SP` language code working.
 * Keep the phrases identical to `sr-Latn-RS.ts`.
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
/**
 * The Serbian dictionary registered under the deprecated `sr-SP` language code. Keep the phrases identical to
 * `sr-Latn-RS.ts`: each language file is also built as a standalone bundle, so this file cannot import it.
 *
 * @deprecated Since 19.0.0. The `SP` region subtag is deprecated by IANA. This language code will be removed
 * in 20.0.0. Use `srLatnRS` (the `sr-Latn-RS` language code) instead.
 */ const dictionary = {
    languageCode: 'sr-SP',
    [_constants.OK]: 'U redu',
    [_constants.CANCEL]: 'Otkaži',
    [_constants.CONTEXTMENU_ITEMS_NO_ITEMS]: 'Nema dostupnih opcija',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Unesi red iznad',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Unesi red ispod',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Unesi kolonu levo',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Unesi kolonu desno',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Ukloni red',
        'Ukloni redove'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Ukloni kolonu',
        'Ukloni kolone'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Poništi',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Ponovi',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Samo za čitanje',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Obriši kolonu',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Poravnanje',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Levo',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Centar',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Desno',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Složeno',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Gore',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Sredina',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Dole',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Zamrzni kolonu',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Odmrzni kolonu',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Ivica',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Gore',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Desno',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Dole',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Levo',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Ukloni ivicu(e)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Dodaj komentar',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Izmeni komentar',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Obriši komentar',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Komentar samo za čitanje',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Spoji ćelije',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Odvoji ćelije',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopiraj',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'Kopiraj sa zaglavljem',
        'Kopiraj sa zaglavljima'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: [
        'Kopiraj sa zaglavljem grupe',
        'Kopiraj sa zaglavljima grupe'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'Kopiraj samo zaglavlje',
        'Kopiraj samo zaglavlja'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Iseci',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Izvezi',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Kao CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Kao Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Izvoz…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Unesi ugnježdeni red',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Odvoji ugnježdeni red',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Sakrij kolonu',
        'Sakrij kolone'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Prikaži kolonu',
        'Prikaži kolone'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Sakrij red',
        'Sakrij redove'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Prikaži red',
        'Prikaži redove'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Nema',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Je prazno',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Nije prazno',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Je jednako',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Nije jednako',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Počinje sa',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Završava se sa',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Sadrži',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Ne sadrži',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Veće od',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Veće od ili jednako',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Manje od',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Manje od ili jednako',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Je između',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Nije između',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Posle',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Posle ili jednako',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Pre',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Pre ili jednako',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Danas',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Sutra',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Juče',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Prazne ćelije',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtriraj po uslovu',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtriraj po vrednosti',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'I',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Ili',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Selektuj sve',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Poništi izbor',
    [_constants.FILTERS_BUTTONS_OK]: 'U redu',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Otkaži',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Pretraga',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Vrednost',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Druga vrednost',
    [_constants.PAGINATION_SECTION]: 'Paginacija',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Broj redova',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] od [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Stranica [currentPage] od [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Idi na prvu stranicu',
    [_constants.PAGINATION_PREV_PAGE]: 'Idi na prethodnu stranicu',
    [_constants.PAGINATION_NEXT_PAGE]: 'Idi na sledeću stranicu',
    [_constants.PAGINATION_LAST_PAGE]: 'Idi na poslednju stranicu',
    [_constants.SHEETS_BAR_SECTION]: 'Listovi',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Dodaj list',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Svi listovi',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Radnje lista: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Naziv lista',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Obriši',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Dupliraj',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Preimenuj',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Pomeri desno',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Pomeri levo',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Pomeri listove unazad',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Pomeri listove unapred',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'List [name] aktiviran',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Naziv lista nije promenjen: [name] se već koristi',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Naziv lista nije promenjen',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'List [name] dupliran kao [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'List [name] premešten na poziciju [position] od [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'List',
    [_constants.LOADING_TITLE]: 'Učitavanje...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Zatvori',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Nema dostupnih podataka',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Još uvek nema ništa za prikaz.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Nema pronađenih rezultata',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Izgleda da vaši trenutni filteri skrivaju sve rezultate.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Resetuj filtere',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Učitavanje podataka',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Sačekajte.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Nije moguće učitati podatke',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Nije moguće kreirati redove',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Nije moguće ažurirati redove',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Nije moguće ukloniti redove',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Zahtev nije uspeo',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Ponovo učitaj',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Izaberi red [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Izaberi sve redove (izabrano [selected] od [total])',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Označi sve (označeno [checked] od [total])',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Red [row] izabran',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Izbor reda [row] poništen',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: 'Izabrano [selected] od [total] redova',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Ukloni izabrane redove ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Poništi izbor redova',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Zamrznuti redovi na vrhu',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Zamrznuti redovi na dnu',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Zamrznute kolone na početku',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Zamrznute kolone na kraju',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Proširen red [label], prikazani prošireni redovi: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Skupljen red [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Sortirano po [label], rastuće',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Sortirano po [label], opadajuće',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Sortiranje uklonjeno za [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Uređivač formula',
    [_constants.FORMULA_BUILDER_INPUT]: 'Unos formule',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Adresa ćelije',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Predlozi formula',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'za prihvatanje.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'za kretanje',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Pomoć za funkciju',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Pomoć za funkciju [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Primer',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Opis',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'opciono',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'ponovljivo',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Saznajte više',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Zatvori',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Nevažeća adresa ćelije: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Nije moguće izabrati [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Greška u [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Još [count] ćelija sada sadrži grešku.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Broj drugih ćelija sa greškom: [count].'
};
const _default = dictionary;
