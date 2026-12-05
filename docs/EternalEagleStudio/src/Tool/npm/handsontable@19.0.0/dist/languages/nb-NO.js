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
 * Authors: Simon Borøy-Johnsen (TheSimoms)
 * Last updated: Dec 19, 2017
 *
 * Description: Definition file for Norwegian Bokmål - Norway language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'nb-NO'
}, _define_property(_obj, C.OK, 'OK'), _define_property(_obj, C.CANCEL, 'Avbryt'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Sett inn over'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Sett inn under'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Sett inn til venstre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Sett inn til høyre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Fjern rad',
    'Fjern rader'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Fjern kolonne',
    'Fjern kolonner'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Angre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Gjør om'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Skrivebeskyttet'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Tøm kolonne'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Juster'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Venstre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Midtstill'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Høyre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Tilpasset'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'Øverst'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'På midten'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'Nederst'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Frys kolonne'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Frigi kolonne'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Kantlinjer'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Over'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Til høyre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Under'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Til venstre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Fjern kantlinje(r)'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Legg til kommentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Endre kommentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Fjern kommentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Skrivebeskytt kommentar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Slå sammen celler'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Opphev sammenslåing'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Kopier'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Klipp ut'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Eksporter'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'Til CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'Til Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Eksporterer…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Sett inn underrad'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Frigi fra gruppe'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Skjul kolonne',
    'Skjul kolonner'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Vis kolonne',
    'Vis kolonner'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Skjul rad',
    'Skjul rader'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Vis rad',
    'Vis rader'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Ingen'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'Er tom'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Er ikke tom'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'Er lik'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'Er ikke lik'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Begynner med'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Slutter med'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Inneholder'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Inneholder ikke'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Større enn'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Større enn eller lik'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Mindre enn'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Mindre enn eller lik'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'Er mellom'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Er ikke mellom'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Etter'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Etter eller lik'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Før'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Før eller lik'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'I dag'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'I morgen'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'I går'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Tomme celler'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filtrer etter betingelse'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filtrer etter verdi'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'Og'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'Eller'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Velg alle'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Velg bort alle'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'OK'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Avbryt'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Søk'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Verdi'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Andre verdi'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginering'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Antall rader'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] av [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Side [currentPage] av [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Gå til første side'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Gå til forrige side'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Gå til neste side'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Gå til siste side'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Ark'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Legg til ark'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Alle ark'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Arkhandlinger: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Arknavn'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Slett'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Dupliser'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Gi nytt navn'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Flytt til høyre'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Flytt til venstre'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Rull ark bakover'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Rull ark fremover'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'Ark [name] aktivert'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Arknavnet ble ikke endret: [name] er allerede i bruk'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Arknavnet ble ikke endret'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'Ark [name] duplisert som [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'Ark [name] flyttet til posisjon [position] av [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'Ark'), _define_property(_obj, C.LOADING_TITLE, 'Laster...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Lukk'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Ingen data tilgjengelig'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Det er ingenting å vise ennå.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Ingen resultater funnet'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Det ser ut til at dine nåværende filtre skjuler alle resultater.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Tilbakestill filtre'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Laster inn data'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Vennligst vent.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Kunne ikke laste inn data'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Kunne ikke opprette rader'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Kunne ikke oppdatere rader'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Kunne ikke fjerne rader'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Forespørselen mislyktes'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Hent på nytt'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Velg rad [row]'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Velg alle rader ([selected] av [total] valgt)'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Merk alle ([checked] av [total] merket)'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Rad [row] valgt'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Rad [row] fravalgt'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, '[selected] av [total] rader valgt'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Fjern valgte rader ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Fjern radvalg'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Frosne rader øverst'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Frosne rader nederst'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Frosne kolonner i starten'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Frosne kolonner på slutten'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Utvidet rad [label], viste utvidede rader: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Slått sammen rad [label]'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Sortert etter [label], stigende'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Sortert etter [label], synkende'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Sortering fjernet fra [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Formelredigering'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Formelinndata'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Celleadresse'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Formelforslag'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'for å godta.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'for å navigere'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Funksjonshjelp'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Hjelp for funksjonen [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Eksempel'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Om'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'valgfritt'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'kan gjentas'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Finn ut mer'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Lukk'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Ugyldig celleadresse: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Kan ikke merke [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Feil i [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, '[count] celle til inneholder nå en feil.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, '[count] celler til inneholder nå feil.'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});