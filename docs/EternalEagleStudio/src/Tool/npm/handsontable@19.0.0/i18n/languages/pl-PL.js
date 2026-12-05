/**
 * @preserve
 * Authors: Handsoncode
 * Last updated: Dec 5, 2022
 *
 * Description: Definition file for Polish - Poland language-country.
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
    languageCode: 'pl-PL',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Anuluj',
    [_constants.CONTEXTMENU_ITEMS_NO_ITEMS]: 'Brak dostępnych opcji',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Wstaw wiersz powyżej',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Wstaw wiersz poniżej',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Wstaw kolumnę z lewej',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Wstaw kolumnę z prawej',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Usuń wiersz',
        'Usuń wiersze'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Usuń kolumnę',
        'Usuń kolumny'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Cofnij',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Ponów',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Tylko do odczytu',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Wyczyść kolumnę',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Wyrównanie',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Do lewej',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Do środka',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Do prawej',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Wyjustuj',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Do góry',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Wyśrodkuj',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Do dołu',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Zablokuj kolumnę',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Odblokuj kolumnę',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Obramowanie',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Krawędź górna',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Krawędź prawa',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Krawędź dolna',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Krawędź lewa',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Usuń obramowanie(a)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Dodaj komentarz',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Edytuj komentarz',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Usuń komentarz',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Komentarz tylko do odczytu',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Scal komórki',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Rozdziel komórki',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopiuj',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'Kopiuj z nagłówkiem',
        'Kopiuj z nagłówkami'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: [
        'Kopiuj z nagłówkiem grupowym',
        'Kopiuj z nagłówkami grupowymi'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'Kopiuj sam nagłówek',
        'Kopiuj same nagłówki'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Wytnij',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Eksportuj',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Do CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Do Excela',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Eksportowanie…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Wstaw wiersz podrzędny',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Odłącz od nadrzędnego',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Ukryj kolumnę',
        'Ukryj kolumny'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Pokaż kolumnę',
        'Pokaż kolumny'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Ukryj wiersz',
        'Ukryj wiersze'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Pokaż wiersz',
        'Pokaż wiersze'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Brak',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Komórka jest pusta',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Komórka nie jest pusta',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Jest równe',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Jest różne od',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Tekst zaczyna się od',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Tekst kończy się na',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Tekst zawiera fragment',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Tekst nie zawiera fragmentu',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Większe niż',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Większe lub równe',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Mniejsze niż',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Mniejsze lub równe',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Jest pomiędzy',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Nie jest pomiędzy',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Data późniejsza niż',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Data późniejsza lub równa',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Data wcześniejsza niż',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Data wcześniejsza lub równa',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Dzisiaj',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Jutro',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Wczoraj',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Puste miejsca',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtruj wg warunku',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtruj wg wartości',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'Oraz',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Lub',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Zaznacz wszystko',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Odznacz wszystko',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Anuluj',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Szukaj',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Wartość',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Druga wartość',
    [_constants.PAGINATION_SECTION]: 'Paginacja',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Liczba wierszy',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] z [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Strona [currentPage] z [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Przejdź do pierwszej strony',
    [_constants.PAGINATION_PREV_PAGE]: 'Przejdź do poprzedniej strony',
    [_constants.PAGINATION_NEXT_PAGE]: 'Przejdź do następnej strony',
    [_constants.PAGINATION_LAST_PAGE]: 'Przejdź do ostatniej strony',
    [_constants.SHEETS_BAR_SECTION]: 'Arkusze',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Dodaj arkusz',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Wszystkie arkusze',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Działania arkusza: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Nazwa arkusza',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Usuń',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Duplikuj',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Zmień nazwę',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Przesuń w prawo',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Przesuń w lewo',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Przewiń arkusze wstecz',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Przewiń arkusze do przodu',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Arkusz [name] aktywowany',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Nazwa arkusza nie została zmieniona: [name] jest już zajęta',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Nazwa arkusza nie została zmieniona',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Arkusz [name] zduplikowany jako [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Arkusz [name] przeniesiony na pozycję [position] z [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Arkusz',
    [_constants.CHECKBOX_CHECKED]: 'Zaznaczony',
    [_constants.CHECKBOX_UNCHECKED]: 'Odznaczony',
    [_constants.LOADING_TITLE]: 'Ładowanie...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Zamknij',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Brak dostępnych danych',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Nie ma jeszcze nic do wyświetlenia.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Nie znaleziono wyników',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Wygląda na to, że Twoje obecne filtry ukrywają wszystkie wyniki.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Resetuj filtry',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Wczytywanie danych',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Proszę czekać.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Nie udało się wczytać danych',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Nie udało się utworzyć wierszy',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Nie udało się zaktualizować wierszy',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Nie udało się usunąć wierszy',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Żądanie nie powiodło się',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Ponów pobieranie',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Zaznacz wiersz [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Zaznacz wszystkie wiersze (zaznaczono [selected] z [total])',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Zaznacz wszystkie (zaznaczono [checked] z [total])',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Zaznaczono wiersz [row]',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Odznaczono wiersz [row]',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: 'Zaznaczono [selected] z [total] wierszy',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Usuń zaznaczone wiersze ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Wyczyść zaznaczenie wierszy',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Zablokowane wiersze u góry',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Zablokowane wiersze na dole',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Zablokowane kolumny na początku',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Zablokowane kolumny na końcu',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Rozwinięto wiersz [label], widoczne rozwinięte wiersze: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Zwinięto wiersz [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Posortowano według [label], rosnąco',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Posortowano według [label], malejąco',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Usunięto sortowanie z [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Edytor formuł',
    [_constants.FORMULA_BUILDER_INPUT]: 'Pole formuły',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Adres komórki',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Podpowiedzi formuł',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'aby zatwierdzić.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'aby nawigować',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Pomoc funkcji',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Pomoc funkcji [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Przykład',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Opis',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'opcjonalny',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'powtarzalny',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Więcej informacji',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Zamknij',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Nieprawidłowy adres komórki: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Nie można zaznaczyć [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Błąd w [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Jeszcze [count] komórka zawiera teraz błąd.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Liczba innych komórek z błędem: [count].'
};
const _default = dictionary;
