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
 * Authors: Andrea Cattaneo
 * Last updated: Sep 14, 2018
 *
 * Description: Definition file for Italian - Italy language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'it-IT'
}, _define_property(_obj, C.OK, 'OK'), _define_property(_obj, C.CANCEL, 'Annulla'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Inserisci riga sopra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Inserisci riga sotto'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Inserisci colonna a sinistra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Inserisci colonna a destra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Rimuovi riga',
    'Rimuovi righe'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Rimuovi colonna',
    'Rimuovi colonne'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Annulla'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Ripeti'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Sola lettura'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Svuota colonna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Allineamento'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Sinistra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Centro'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Destra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Giustificato'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'In alto'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'A metà'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'In basso'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Blocca colonna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Sblocca colonna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Bordi'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Sopra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Destra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Sotto'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Sinistra'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Rimuovi bordo(i)'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Aggiungi commento'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Modifica commento'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Rimuovi commento'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Commento in sola lettura'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Unisci celle'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Separa celle'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Copia'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS, [
    'Copia con intestazione',
    'Copia con intestazioni'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS, 'Copia con intestazione completa'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY, [
    'Copia solo intestazione',
    'Copia solo intestazioni'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Taglia'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Esporta'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'In CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'In Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Esportazione in corso…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Inserisci riga figlia'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Scollega da riga madre'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Nascondi colonna',
    'Nascondi colonne'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Mostra colonna',
    'Mostra colonne'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Nascondi riga',
    'Nascondi righe'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Mostra riga',
    'Mostra righe'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Nessuna'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'È vuoto'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Non è vuoto'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'È uguale a'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'È diverso da'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Inizia con'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Termina con'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Contiene'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Non contiene'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Maggiore'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Maggiore o uguale'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Minore'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Minore o uguale'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'È compreso tra'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Non è compreso tra'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Dopo'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Dopo o uguale a'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Prima'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Prima o uguale a'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'Oggi'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'Domani'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'Ieri'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Celle vuote'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filtra per condizione'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filtra per valore'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'E'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'O'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Seleziona tutto'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Deseleziona tutto'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'OK'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Annulla'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Cerca'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Valore'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Sostituisci con'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginazione'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Numero righe'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] di [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Pagina [currentPage] di [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Vai alla prima pagina'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Vai alla pagina precedente'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Vai alla pagina successiva'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Vai all\'ultima pagina'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Fogli'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Aggiungi foglio'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Tutti i fogli'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Azioni foglio: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Nome del foglio'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Elimina'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Duplica'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Rinomina'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Sposta a destra'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Sposta a sinistra'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Scorri i fogli indietro'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Scorri i fogli avanti'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'Foglio [name] attivato'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Nome del foglio non modificato: [name] è già in uso'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Nome del foglio non modificato'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'Foglio [name] duplicato come [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'Foglio [name] spostato in posizione [position] di [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'Foglio'), _define_property(_obj, C.LOADING_TITLE, 'Caricamento...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Chiudi'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Nessun dato disponibile'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Non c\'è ancora nulla da visualizzare.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Nessun risultato trovato'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Sembra che i tuoi filtri attuali stiano nascondendo tutti i risultati.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Reimposta filtri'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Caricamento dati'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Attendere prego.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Impossibile caricare i dati'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Impossibile creare le righe'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Impossibile aggiornare le righe'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Impossibile rimuovere le righe'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Richiesta non riuscita'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Ricarica'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Seleziona riga [row]'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Seleziona tutte le righe ([selected] di [total] selezionate)'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Seleziona tutto ([checked] di [total] selezionate)'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Riga [row] selezionata'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Riga [row] deselezionata'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, '[selected] di [total] righe selezionate'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Rimuovi righe selezionate ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Cancella selezione righe'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Righe bloccate in alto'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Righe bloccate in basso'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Colonne bloccate all\'inizio'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Colonne bloccate alla fine'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Riga [label] espansa, righe espanse visualizzate: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Riga [label] compressa'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Ordinato per [label], crescente'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Ordinato per [label], decrescente'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Ordinamento rimosso da [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Editor di formule'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Input formula'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Indirizzo cella'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Suggerimenti formule'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'per accettare.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'per spostarti'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Guida della funzione'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Guida della funzione [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Esempio'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Descrizione'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'facoltativo'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'ripetibile'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Ulteriori informazioni'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Chiudi'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Indirizzo di cella non valido: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Impossibile selezionare [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Errore in [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, 'Ora [count] altra cella contiene un errore.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, 'Ora [count] altre celle contengono errori.'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});