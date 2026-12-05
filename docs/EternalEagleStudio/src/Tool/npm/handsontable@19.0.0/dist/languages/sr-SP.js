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
 * Author: Ivan Zarkovic
 * Last updated: May 9, 2022
 *
 * Description: Deprecated alias of the `sr-Latn-RS` language. It keeps the old `sr-SP` language code working.
 * Keep the phrases identical to `sr-Latn-RS.ts`.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
/**
 * The Serbian dictionary registered under the deprecated `sr-SP` language code. Keep the phrases identical to
 * `sr-Latn-RS.ts`: each language file is also built as a standalone bundle, so this file cannot import it.
 *
 * @deprecated Since 19.0.0. The `SP` region subtag is deprecated by IANA. This language code will be removed
 * in 20.0.0. Use `srLatnRS` (the `sr-Latn-RS` language code) instead.
 */ var dictionary = (_obj = {
    languageCode: 'sr-SP'
}, _define_property(_obj, C.OK, 'U redu'), _define_property(_obj, C.CANCEL, 'Otkaži'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NO_ITEMS, 'Nema dostupnih opcija'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Unesi red iznad'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Unesi red ispod'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Unesi kolonu levo'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Unesi kolonu desno'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Ukloni red',
    'Ukloni redove'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Ukloni kolonu',
    'Ukloni kolone'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Poništi'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Ponovi'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Samo za čitanje'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Obriši kolonu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Poravnanje'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Levo'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Centar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Desno'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Složeno'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'Gore'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'Sredina'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'Dole'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Zamrzni kolonu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Odmrzni kolonu'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Ivica'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Gore'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Desno'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Dole'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Levo'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Ukloni ivicu(e)'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Dodaj komentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Izmeni komentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Obriši komentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Komentar samo za čitanje'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Spoji ćelije'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Odvoji ćelije'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Kopiraj'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS, [
    'Kopiraj sa zaglavljem',
    'Kopiraj sa zaglavljima'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS, [
    'Kopiraj sa zaglavljem grupe',
    'Kopiraj sa zaglavljima grupe'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY, [
    'Kopiraj samo zaglavlje',
    'Kopiraj samo zaglavlja'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Iseci'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Izvezi'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'Kao CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'Kao Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Izvoz…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Unesi ugnježdeni red'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Odvoji ugnježdeni red'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Sakrij kolonu',
    'Sakrij kolone'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Prikaži kolonu',
    'Prikaži kolone'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Sakrij red',
    'Sakrij redove'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Prikaži red',
    'Prikaži redove'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Nema'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'Je prazno'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Nije prazno'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'Je jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'Nije jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Počinje sa'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Završava se sa'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Sadrži'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Ne sadrži'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Veće od'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Veće od ili jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Manje od'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Manje od ili jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'Je između'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Nije između'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Posle'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Posle ili jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Pre'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Pre ili jednako'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'Danas'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'Sutra'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'Juče'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Prazne ćelije'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filtriraj po uslovu'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filtriraj po vrednosti'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'I'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'Ili'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Selektuj sve'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Poništi izbor'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'U redu'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Otkaži'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Pretraga'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Vrednost'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Druga vrednost'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginacija'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Broj redova'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] od [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Stranica [currentPage] od [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Idi na prvu stranicu'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Idi na prethodnu stranicu'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Idi na sledeću stranicu'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Idi na poslednju stranicu'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Listovi'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Dodaj list'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Svi listovi'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Radnje lista: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Naziv lista'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Obriši'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Dupliraj'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Preimenuj'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Pomeri desno'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Pomeri levo'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Pomeri listove unazad'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Pomeri listove unapred'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'List [name] aktiviran'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Naziv lista nije promenjen: [name] se već koristi'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Naziv lista nije promenjen'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'List [name] dupliran kao [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'List [name] premešten na poziciju [position] od [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'List'), _define_property(_obj, C.LOADING_TITLE, 'Učitavanje...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Zatvori'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Nema dostupnih podataka'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Još uvek nema ništa za prikaz.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Nema pronađenih rezultata'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Izgleda da vaši trenutni filteri skrivaju sve rezultate.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Resetuj filtere'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Učitavanje podataka'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Sačekajte.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Nije moguće učitati podatke'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Nije moguće kreirati redove'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Nije moguće ažurirati redove'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Nije moguće ukloniti redove'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Zahtev nije uspeo'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Ponovo učitaj'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Izaberi red [row]'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Izaberi sve redove (izabrano [selected] od [total])'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Označi sve (označeno [checked] od [total])'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Red [row] izabran'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Izbor reda [row] poništen'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, 'Izabrano [selected] od [total] redova'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Ukloni izabrane redove ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Poništi izbor redova'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Zamrznuti redovi na vrhu'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Zamrznuti redovi na dnu'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Zamrznute kolone na početku'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Zamrznute kolone na kraju'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Proširen red [label], prikazani prošireni redovi: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Skupljen red [label]'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Sortirano po [label], rastuće'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Sortirano po [label], opadajuće'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Sortiranje uklonjeno za [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Uređivač formula'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Unos formule'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Adresa ćelije'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Predlozi formula'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'za prihvatanje.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'za kretanje'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Pomoć za funkciju'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Pomoć za funkciju [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Primer'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Opis'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'opciono'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'ponovljivo'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Saznajte više'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Zatvori'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Nevažeća adresa ćelije: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Nije moguće izabrati [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Greška u [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, 'Još [count] ćelija sada sadrži grešku.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, 'Broj drugih ćelija sa greškom: [count].'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});