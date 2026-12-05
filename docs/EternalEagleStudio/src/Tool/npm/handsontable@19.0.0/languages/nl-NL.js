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
 * Authors: Tomas Rapkauskas, Anton Brouwer, webjazznl
 * Last updated: Dec 5, 2022
 *
 * Description: Definition file for Dutch - The Netherlands language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'nl-NL'
}, _define_property(_obj, C.OK, 'OK'), _define_property(_obj, C.CANCEL, 'Annuleren'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Rij boven invoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Rij onder invoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Kolom links invoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Kolom rechts invoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Rij verwijderen',
    'Rijen verwijderen'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Kolom verwijderen',
    'Kolommen verwijderen'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Ongedaan maken'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Opnieuw uitvoeren'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Alleen lezen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Kolom leegmaken'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Uitlijning'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Links'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Gecentreerd'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Rechts'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Uitvullen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'Boven'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'Midden'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'Onder'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Kolom blokkeren'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Kolom blokkering opheffen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Randen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Boven'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Rechts'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Onder'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Links'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Rand(en) verwijderen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Opmerking toevoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Opmerking bewerken'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Opmerking verwijderen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Opmerking Alleen-lezen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Cellen samenvoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Samenvoeging van cellen opheffen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Kopiëren'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS, [
    'Kopiëren met koptekst',
    'Kopiëren met kopteksten'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS, [
    'Kopiëren met groepskoptekst',
    'Kopiëren met groepskopteksten'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY, [
    'Kopiëren koptekst',
    'Kopiëren kopteksten'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Knippen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Exporteren'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'Naar CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'Naar Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Exporteren…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Geneste rij invoegen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Geneste rij ontkoppelen'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Kolom verbergen',
    'Kolommen verbergen'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Kolom zichbaar maken',
    'Kolommen zichtbaar maken'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Rij verbergen',
    'Rijen verbergen'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Rij zichtbaar maken',
    'Rijen zichtbaar maken'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Geen'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'Is leeg'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Is niet leeg'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'Is gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'Is niet gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Begint met'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Eindigt op'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Bevat'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Bevat niet'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Is groter'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Is groter of gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Is kleiner dan'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Is kleiner dan of gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'Is tussen'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Ligt niet tussen'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Na'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Na of gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Voor'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Voor of gelijk aan'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'Vandaag'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'Morgen'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'Gisteren'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Cellen leegmaken'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filteren op conditie'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filteren op waarde'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'En'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'Of'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Alles selecteren'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Niets selecteren'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'OK'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Annuleren'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Zoeken'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Waarde'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Tweede waarde'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginering'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Aantal rijen'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] van [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Pagina [currentPage] van [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Ga naar eerste pagina'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Ga naar vorige pagina'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Ga naar volgende pagina'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Ga naar laatste pagina'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Bladen'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Blad toevoegen'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Alle bladen'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Bladacties: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Bladnaam'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Verwijderen'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Dupliceren'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Naam wijzigen'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Naar rechts verplaatsen'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Naar links verplaatsen'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Bladen terug scrollen'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Bladen vooruit scrollen'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'Blad [name] geactiveerd'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Bladnaam niet gewijzigd: [name] is al in gebruik'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Bladnaam niet gewijzigd'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'Blad [name] gedupliceerd als [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'Blad [name] verplaatst naar positie [position] van [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'Blad'), _define_property(_obj, C.LOADING_TITLE, 'Laden...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Sluiten'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Geen gegevens beschikbaar'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Er is nog niets te tonen.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Geen resultaten gevonden'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Het lijkt erop dat uw huidige filters alle resultaten verbergen.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Filters resetten'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Gegevens laden'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Even geduld.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Gegevens konden niet worden geladen'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Rijen konden niet worden aangemaakt'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Rijen konden niet worden bijgewerkt'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Rijen konden niet worden verwijderd'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Verzoek mislukt'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Opnieuw laden'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Rij [row] selecteren'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Alle rijen selecteren ([selected] van [total] geselecteerd)'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Alles aanvinken ([checked] van [total] aangevinkt)'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Rij [row] geselecteerd'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Selectie van rij [row] opgeheven'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, '[selected] van [total] rijen geselecteerd'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Geselecteerde rijen verwijderen ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Rijselectie wissen'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Vastgezette rijen bovenaan'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Vastgezette rijen onderaan'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Vastgezette kolommen aan het begin'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Vastgezette kolommen aan het einde'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Rij [label] uitgevouwen, getoonde uitgevouwen rijen: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Rij [label] samengevouwen'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Gesorteerd op [label], oplopend'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Gesorteerd op [label], aflopend'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Sortering verwijderd van [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Formule-editor'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Formule-invoer'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Celadres'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Formulesuggesties'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'om te accepteren.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'om te navigeren'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Functiehulp'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Hulp bij de functie [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Voorbeeld'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Over'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'optioneel'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'herhaalbaar'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Meer informatie'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Sluiten'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Ongeldig celadres: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Kan [text] niet selecteren'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Fout in [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, 'Nog [count] cel bevat nu een fout.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, 'Nog [count] cellen bevatten nu fouten.'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});