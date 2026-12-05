/**
 * @preserve
 * Authors: Andrea Cattaneo
 * Last updated: Sep 14, 2018
 *
 * Description: Definition file for Italian - Italy language-country.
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
    languageCode: 'it-IT',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Annulla',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Inserisci riga sopra',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Inserisci riga sotto',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Inserisci colonna a sinistra',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Inserisci colonna a destra',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Rimuovi riga',
        'Rimuovi righe'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Rimuovi colonna',
        'Rimuovi colonne'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Annulla',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Ripeti',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Sola lettura',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Svuota colonna',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Allineamento',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Sinistra',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Centro',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Destra',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Giustificato',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'In alto',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'A metà',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'In basso',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Blocca colonna',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Sblocca colonna',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Bordi',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Sopra',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Destra',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Sotto',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Sinistra',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Rimuovi bordo(i)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Aggiungi commento',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Modifica commento',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Rimuovi commento',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Commento in sola lettura',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Unisci celle',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Separa celle',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Copia',
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_HEADERS]: [
        'Copia con intestazione',
        'Copia con intestazioni'
    ],
    [_constants.CONTEXTMENU_ITEMS_COPY_WITH_COLUMN_GROUP_HEADERS]: 'Copia con intestazione completa',
    [_constants.CONTEXTMENU_ITEMS_COPY_COLUMN_HEADERS_ONLY]: [
        'Copia solo intestazione',
        'Copia solo intestazioni'
    ],
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Taglia',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Esporta',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'In CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'In Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Esportazione in corso…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Inserisci riga figlia',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Scollega da riga madre',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Nascondi colonna',
        'Nascondi colonne'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Mostra colonna',
        'Mostra colonne'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Nascondi riga',
        'Nascondi righe'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Mostra riga',
        'Mostra righe'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Nessuna',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'È vuoto',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Non è vuoto',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'È uguale a',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'È diverso da',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Inizia con',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Termina con',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Contiene',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Non contiene',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Maggiore',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Maggiore o uguale',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Minore',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Minore o uguale',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'È compreso tra',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Non è compreso tra',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Dopo',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Dopo o uguale a',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Prima',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Prima o uguale a',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Oggi',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Domani',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Ieri',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Celle vuote',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtra per condizione',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtra per valore',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'E',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'O',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Seleziona tutto',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Deseleziona tutto',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Annulla',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Cerca',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Valore',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Sostituisci con',
    [_constants.PAGINATION_SECTION]: 'Paginazione',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Numero righe',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] di [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Pagina [currentPage] di [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Vai alla prima pagina',
    [_constants.PAGINATION_PREV_PAGE]: 'Vai alla pagina precedente',
    [_constants.PAGINATION_NEXT_PAGE]: 'Vai alla pagina successiva',
    [_constants.PAGINATION_LAST_PAGE]: 'Vai all\'ultima pagina',
    [_constants.SHEETS_BAR_SECTION]: 'Fogli',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Aggiungi foglio',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Tutti i fogli',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Azioni foglio: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Nome del foglio',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Elimina',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Duplica',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Rinomina',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Sposta a destra',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Sposta a sinistra',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Scorri i fogli indietro',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Scorri i fogli avanti',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Foglio [name] attivato',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Nome del foglio non modificato: [name] è già in uso',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Nome del foglio non modificato',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Foglio [name] duplicato come [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Foglio [name] spostato in posizione [position] di [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Foglio',
    [_constants.LOADING_TITLE]: 'Caricamento...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Chiudi',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Nessun dato disponibile',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Non c\'è ancora nulla da visualizzare.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Nessun risultato trovato',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Sembra che i tuoi filtri attuali stiano nascondendo tutti i risultati.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Reimposta filtri',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Caricamento dati',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Attendere prego.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Impossibile caricare i dati',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Impossibile creare le righe',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Impossibile aggiornare le righe',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Impossibile rimuovere le righe',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Richiesta non riuscita',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Ricarica',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Seleziona riga [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Seleziona tutte le righe ([selected] di [total] selezionate)',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Seleziona tutto ([checked] di [total] selezionate)',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Riga [row] selezionata',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Riga [row] deselezionata',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '[selected] di [total] righe selezionate',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Rimuovi righe selezionate ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Cancella selezione righe',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Righe bloccate in alto',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Righe bloccate in basso',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Colonne bloccate all\'inizio',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Colonne bloccate alla fine',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Riga [label] espansa, righe espanse visualizzate: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Riga [label] compressa',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Ordinato per [label], crescente',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Ordinato per [label], decrescente',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Ordinamento rimosso da [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Editor di formule',
    [_constants.FORMULA_BUILDER_INPUT]: 'Input formula',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Indirizzo cella',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Suggerimenti formule',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'per accettare.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'per spostarti',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Guida della funzione',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Guida della funzione [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Esempio',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Descrizione',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'facoltativo',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'ripetibile',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Ulteriori informazioni',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Chiudi',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Indirizzo di cella non valido: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Impossibile selezionare [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Errore in [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Ora [count] altra cella contiene un errore.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Ora [count] altre celle contengono errori.'
};
const _default = dictionary;
