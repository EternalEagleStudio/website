(function webpackUniversalModuleDefinition(root, factory) {

      if(typeof exports === 'object' && typeof module === 'object') {
          module.exports = factory(require("handsontable"));
      }else if(typeof define === 'function' && define.amd) {
          
          define(["handsontable"], factory);

          } else {
          var a = typeof exports === 'object' ? factory(require("handsontable")) : factory(root["Handsontable"]);

          for(var i in a) (typeof exports === 'object' ? exports : root)[i] = a[i];

      }

      })(typeof self !== 'undefined' ? self : this, (__rspack_external__1) => {
          return (() => {
"use strict";
var __webpack_modules__ = ({
1(module) {
module.exports = __rspack_external__1;

},

});
// The module cache
var __webpack_module_cache__ = {};

// The require function
function __webpack_require__(moduleId) {

// Check if module is in cache
var cachedModule = __webpack_module_cache__[moduleId];
if (cachedModule !== undefined) {
return cachedModule.exports;
}
// Create a new module (and put it into the cache)
var module = (__webpack_module_cache__[moduleId] = {
exports: {}
});
// Execute the module function
__webpack_modules__[moduleId](module, module.exports, __webpack_require__);

// Return the exports of the module
return module.exports;

}

// webpack/runtime/compat_get_default_export
(() => {
// getDefaultExport function for compatibility with non-ESM modules
__webpack_require__.n = (module) => {
	var getter = module && module.__esModule ?
		() => (module['default']) :
		() => (module);
	__webpack_require__.d(getter, { a: getter });
	return getter;
};

})();
// webpack/runtime/define_property_getters
(() => {
__webpack_require__.d = (exports, definition) => {
	for(var key in definition) {
        if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
            Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
        }
    }
};
})();
// webpack/runtime/has_own_property
(() => {
__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
})();
// webpack/runtime/make_namespace_object
(() => {
// define __esModule on exports
__webpack_require__.r = (exports) => {
	if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
		Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
	}
	Object.defineProperty(exports, '__esModule', { value: true });
};
})();
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
__webpack_require__.r(__webpack_exports__);
__webpack_require__.d(__webpack_exports__, {
  "default": () => (__rspack_default_export)
});
/* import */ var handsontable__rspack_import_0 = __webpack_require__(1);
/* import */ var handsontable__rspack_import_0_default = /*#__PURE__*/__webpack_require__.n(handsontable__rspack_import_0);
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else {
        obj[key] = value;
    }
    return obj;
}
/**
 * @preserve
 * Authors: Handsoncode
 * Last updated: Dec 5, 2022
 *
 * Description: Definition file for Polish - Poland language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'pl-PL'
}, _define_property(_obj, C.OK, 'OK'), _define_property(_obj, C.CANCEL, 'Anuluj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NO_ITEMS, 'Brak dostępnych opcji'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Wstaw wiersz powyżej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Wstaw wiersz poniżej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Wstaw kolumnę z lewej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Wstaw kolumnę z prawej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Usuń wiersz',
    'Usuń wiersze'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Usuń kolumnę',
    'Usuń kolumny'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Cofnij'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Ponów'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Tylko do odczytu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Wyczyść kolumnę'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Wyrównanie'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Do lewej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Do środka'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Do prawej'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Wyjustuj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'Do góry'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'Wyśrodkuj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'Do dołu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Zablokuj kolumnę'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Odblokuj kolumnę'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Obramowanie'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Krawędź górna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Krawędź prawa'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Krawędź dolna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Krawędź lewa'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Usuń obramowanie(a)'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Dodaj komentarz'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Edytuj komentarz'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Usuń komentarz'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Komentarz tylko do odczytu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Scal komórki'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Rozdziel komórki'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Kopiuj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS, [
    'Kopiuj z nagłówkiem',
    'Kopiuj z nagłówkami'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS, [
    'Kopiuj z nagłówkiem grupowym',
    'Kopiuj z nagłówkami grupowymi'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY, [
    'Kopiuj sam nagłówek',
    'Kopiuj same nagłówki'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Wytnij'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Eksportuj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'Do CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'Do Excela'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Eksportowanie…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Wstaw wiersz podrzędny'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Odłącz od nadrzędnego'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Ukryj kolumnę',
    'Ukryj kolumny'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Pokaż kolumnę',
    'Pokaż kolumny'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Ukryj wiersz',
    'Ukryj wiersze'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Pokaż wiersz',
    'Pokaż wiersze'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Brak'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'Komórka jest pusta'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Komórka nie jest pusta'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'Jest równe'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'Jest różne od'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Tekst zaczyna się od'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Tekst kończy się na'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Tekst zawiera fragment'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Tekst nie zawiera fragmentu'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Większe niż'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Większe lub równe'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Mniejsze niż'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Mniejsze lub równe'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'Jest pomiędzy'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Nie jest pomiędzy'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Data późniejsza niż'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Data późniejsza lub równa'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Data wcześniejsza niż'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Data wcześniejsza lub równa'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'Dzisiaj'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'Jutro'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'Wczoraj'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Puste miejsca'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filtruj wg warunku'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filtruj wg wartości'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'Oraz'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'Lub'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Zaznacz wszystko'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Odznacz wszystko'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'OK'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Anuluj'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Szukaj'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Wartość'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Druga wartość'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginacja'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Liczba wierszy'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] z [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Strona [currentPage] z [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Przejdź do pierwszej strony'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Przejdź do poprzedniej strony'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Przejdź do następnej strony'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Przejdź do ostatniej strony'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Arkusze'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Dodaj arkusz'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Wszystkie arkusze'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Działania arkusza: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Nazwa arkusza'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Usuń'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Duplikuj'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Zmień nazwę'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Przesuń w prawo'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Przesuń w lewo'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Przewiń arkusze wstecz'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Przewiń arkusze do przodu'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'Arkusz [name] aktywowany'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Nazwa arkusza nie została zmieniona: [name] jest już zajęta'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Nazwa arkusza nie została zmieniona'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'Arkusz [name] zduplikowany jako [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'Arkusz [name] przeniesiony na pozycję [position] z [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'Arkusz'), _define_property(_obj, C.CHECKBOX_CHECKED, 'Zaznaczony'), _define_property(_obj, C.CHECKBOX_UNCHECKED, 'Odznaczony'), _define_property(_obj, C.LOADING_TITLE, 'Ładowanie...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Zamknij'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Brak dostępnych danych'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Nie ma jeszcze nic do wyświetlenia.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Nie znaleziono wyników'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Wygląda na to, że Twoje obecne filtry ukrywają wszystkie wyniki.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Resetuj filtry'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Wczytywanie danych'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Proszę czekać.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Nie udało się wczytać danych'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Nie udało się utworzyć wierszy'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Nie udało się zaktualizować wierszy'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Nie udało się usunąć wierszy'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Żądanie nie powiodło się'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Ponów pobieranie'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Zaznacz wiersz [row]'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Zaznacz wszystkie wiersze (zaznaczono [selected] z [total])'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Zaznacz wszystkie (zaznaczono [checked] z [total])'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Zaznaczono wiersz [row]'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Odznaczono wiersz [row]'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, 'Zaznaczono [selected] z [total] wierszy'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Usuń zaznaczone wiersze ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Wyczyść zaznaczenie wierszy'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Zablokowane wiersze u góry'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Zablokowane wiersze na dole'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Zablokowane kolumny na początku'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Zablokowane kolumny na końcu'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Rozwinięto wiersz [label], widoczne rozwinięte wiersze: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Zwinięto wiersz [label]'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Posortowano według [label], rosnąco'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Posortowano według [label], malejąco'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Usunięto sortowanie z [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Edytor formuł'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Pole formuły'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Adres komórki'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Podpowiedzi formuł'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'aby zatwierdzić.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'aby nawigować'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Pomoc funkcji'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Pomoc funkcji [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Przykład'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Opis'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'opcjonalny'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'powtarzalny'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Więcej informacji'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Zamknij'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Nieprawidłowy adres komórki: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Nie można zaznaczyć [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Błąd w [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, 'Jeszcze [count] komórka zawiera teraz błąd.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, 'Liczba innych komórek z błędem: [count].'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});