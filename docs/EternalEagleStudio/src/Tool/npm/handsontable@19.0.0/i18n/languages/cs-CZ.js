/**
 * @preserve
 * Authors: Ashus
 * Last updated: Mar 22, 2022
 *
 * Description: Definition file for Czech - Czechia language-country.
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
    languageCode: 'cs-CZ',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Storno',
    [_constants.CONTEXTMENU_ITEMS_NO_ITEMS]: 'Žádné volby nejsou dostupné',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Vložit řádek nad',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Vložit řádek pod',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Vložit sloupec vlevo',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Vložit sloupec vpravo',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Smazat řádek',
        'Smazat řádky'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Smazat sloupec',
        'Smazat sloupce'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Zpět',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Znovu',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Pouze pro čtení',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Vymazat obsah sloupce',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Zarovnat',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Vlevo',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Na střed',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Vpravo',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Do bloku',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Nahoru',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Na střed',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Dolů',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Zmrazit sloupec',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Zrušit zmrazení sloupce',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Ohraničení',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Nahoře',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Vpravo',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Dole',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Vlevo',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Zrušit ohraničení',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Přidat komentář',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Upravit komentář',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Vymazat komentář',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Komenář pouze pro čtení',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Sloučit buňky',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Zrušit sloučení buněk',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Kopírovat',
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Vyjmout',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Exportovat',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Do CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Do Excelu',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Exportuji…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Vložit podřízený řádek',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Oddělit od nadřízeného',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Skrýt sloupec',
        'Skrýt sloupce'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Zobrazit sloupec',
        'Zobrazit sloupce'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Skrýt řádek',
        'Skrýt řádky'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Zobrazit řádek',
        'Zobrazit řádky'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Žádné',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Prázdné',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Neprázdné',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Rovná se',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Nerovná se',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Začíná na',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Končí na',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Obsahuje',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Neobsahuje',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Větší než',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Větší nebo se rovná',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Menší než',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Menší nebo se rovná',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Je v rozsahu',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Není v rozsahu',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Po',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Po nebo rovno',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Před',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Před nebo rovno',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Dnes',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Zítra',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Včera',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Prádné buňky',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtrovat dle stavu',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtrovat dle hodnoty',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'A',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Nebo',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Vybrat vše',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Odznačit vše',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Storno',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Hledat',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Hodnota',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Druhá hodnota',
    [_constants.PAGINATION_SECTION]: 'Stránkování',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Počet řádků',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] z [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Stránka [currentPage] z [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Přejít na první stránku',
    [_constants.PAGINATION_PREV_PAGE]: 'Přejít na předchozí stránku',
    [_constants.PAGINATION_NEXT_PAGE]: 'Přejít na další stránku',
    [_constants.PAGINATION_LAST_PAGE]: 'Přejít na poslední stránku',
    [_constants.SHEETS_BAR_SECTION]: 'Listy',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Přidat list',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Všechny listy',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Akce listu: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Název listu',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Odstranit',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Duplikovat',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Přejmenovat',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Přesunout doprava',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Přesunout doleva',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Posunout listy zpět',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Posunout listy vpřed',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'List [name] aktivován',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Název listu nebyl změněn: [name] se již používá',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Název listu nebyl změněn',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'List [name] duplikován jako [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'List [name] přesunut na pozici [position] z [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'List',
    [_constants.LOADING_TITLE]: 'Načítání...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Zavřít',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Žádná data nejsou k dispozici',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Zatím není co zobrazit.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Nebyly nalezeny žádné výsledky',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Vypadá to, že vaše současné filtry skrývají všechny výsledky.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Resetovat filtry',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Načítání dat',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Čekejte prosím.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Data se nepodařilo načíst',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Řádky se nepodařilo vytvořit',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Řádky se nepodařilo aktualizovat',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Řádky se nepodařilo odstranit',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Požadavek selhal',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Znovu načíst',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Vybrat řádek [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Vybrat všechny řádky (vybráno [selected] z [total])',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Zaškrtnout vše (zaškrtnuto [checked] z [total])',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Řádek [row] vybrán',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Výběr řádku [row] zrušen',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: 'Vybráno [selected] z [total] řádků',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Odstranit vybrané řádky ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Zrušit výběr řádků',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Ukotvené řádky nahoře',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Ukotvené řádky dole',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Ukotvené sloupce na začátku',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Ukotvené sloupce na konci',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Rozbalen řádek [label], zobrazené rozbalené řádky: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Sbalen řádek [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Seřazeno podle [label], vzestupně',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Seřazeno podle [label], sestupně',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Řazení odebráno ze sloupce [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Editor vzorců',
    [_constants.FORMULA_BUILDER_INPUT]: 'Vstup vzorce',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Adresa buňky',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Návrhy vzorců',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'pro potvrzení.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'pro pohyb',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Nápověda k funkci',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Nápověda k funkci [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Příklad',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Popis',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'volitelné',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'opakovatelné',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Další informace',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Zavřít',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Neplatná adresa buňky: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: '[text] nelze vybrat',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Chyba v [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Další [count] buňka nyní obsahuje chybu.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Počet dalších buněk s chybou: [count].'
};
const _default = dictionary;
