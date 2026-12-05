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
 * Authors: Júlio C. Zuppa
 * Last updated: Jan 12, 2018
 *
 * Description: Definition file for Portuguese - Brazil language-country.
 */ 
var C = (handsontable__rspack_import_0_default().languages.dictionaryKeys);
var _obj;
var dictionary = (_obj = {
    languageCode: 'pt-BR'
}, _define_property(_obj, C.OK, 'OK'), _define_property(_obj, C.CANCEL, 'Cancelar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_ABOVE, 'Inserir linha acima'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ROW_BELOW, 'Inserir linha abaixo'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_LEFT, 'Inserir coluna esquerda'), _define_property(_obj, C.CONTEXTMENU_ITEMS_INSERT_RIGHT, 'Inserir coluna direita'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_ROW, [
    'Excluir linha',
    'Excluir linhas'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COLUMN, [
    'Excluir coluna',
    'Excluir colunas'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNDO, 'Desfazer'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REDO, 'Refazer'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY, 'Somente leitura'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CLEAR_COLUMN, 'Limpar coluna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT, 'Alinhamento'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT, 'Esquerda'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER, 'Centralizado'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT, 'Direita'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY, 'Justificado'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_TOP, 'Superior'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE, 'Meio'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM, 'Inferior'), _define_property(_obj, C.CONTEXTMENU_ITEMS_FREEZE_COLUMN, 'Congelar coluna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN, 'Descongelar coluna'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS, 'Bordas'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_TOP, 'Superior'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_RIGHT, 'Direita'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_BOTTOM, 'Inferior'), _define_property(_obj, C.CONTEXTMENU_ITEMS_BORDERS_LEFT, 'Esquerda'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_BORDERS, 'Excluir bordas(s)'), _define_property(_obj, C.CONTEXTMENU_ITEMS_ADD_COMMENT, 'Incluir comentário'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EDIT_COMMENT, 'Editar comentário'), _define_property(_obj, C.CONTEXTMENU_ITEMS_REMOVE_COMMENT, 'Remover comentário'), _define_property(_obj, C.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT, 'Comentário somente leitura'), _define_property(_obj, C.CONTEXTMENU_ITEMS_MERGE_CELLS, 'Mesclar células'), _define_property(_obj, C.CONTEXTMENU_ITEMS_UNMERGE_CELLS, 'Desfazer mesclagem de células'), _define_property(_obj, C.CONTEXTMENU_ITEMS_COPY, 'Copiar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_CUT, 'Recortar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT, 'Exportar'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV, 'Para CSV'), _define_property(_obj, C.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX, 'Para Excel'), _define_property(_obj, C.EXPORT_FILE_DIALOG_TITLE, 'Exportando…'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD, 'Inserir linha filha'), _define_property(_obj, C.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD, 'Desanexar da linha pai'), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_COLUMN, [
    'Ocultar coluna',
    'Ocultar colunas'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_COLUMN, [
    'Exibir coluna',
    'Exibir colunas'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_HIDE_ROW, [
    'Ocultar linha',
    'Ocultar linhas'
]), _define_property(_obj, C.CONTEXTMENU_ITEMS_SHOW_ROW, [
    'Exibir linha',
    'Exibir linhas'
]), _define_property(_obj, C.FILTERS_CONDITIONS_NONE, 'Nenhum'), _define_property(_obj, C.FILTERS_CONDITIONS_EMPTY, 'É vazio'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EMPTY, 'Não é vazio'), _define_property(_obj, C.FILTERS_CONDITIONS_EQUAL, 'É igual a'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_EQUAL, 'É diferente de'), _define_property(_obj, C.FILTERS_CONDITIONS_BEGINS_WITH, 'Começa com'), _define_property(_obj, C.FILTERS_CONDITIONS_ENDS_WITH, 'Termina com'), _define_property(_obj, C.FILTERS_CONDITIONS_CONTAINS, 'Contém'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_CONTAIN, 'Não contém'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN, 'Maior que'), _define_property(_obj, C.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL, 'Maior ou igual a'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN, 'Menor que'), _define_property(_obj, C.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL, 'Maior ou igual a'), _define_property(_obj, C.FILTERS_CONDITIONS_BETWEEN, 'Está entre'), _define_property(_obj, C.FILTERS_CONDITIONS_NOT_BETWEEN, 'Não está entre'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER, 'Depois'), _define_property(_obj, C.FILTERS_CONDITIONS_AFTER_OR_EQUAL, 'Depois ou igual a'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE, 'Antes'), _define_property(_obj, C.FILTERS_CONDITIONS_BEFORE_OR_EQUAL, 'Antes ou igual a'), _define_property(_obj, C.FILTERS_CONDITIONS_TODAY, 'Hoje'), _define_property(_obj, C.FILTERS_CONDITIONS_TOMORROW, 'Amanhã'), _define_property(_obj, C.FILTERS_CONDITIONS_YESTERDAY, 'Ontem'), _define_property(_obj, C.FILTERS_VALUES_BLANK_CELLS, 'Células vazias'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_CONDITION, 'Filtrar por condição'), _define_property(_obj, C.FILTERS_DIVS_FILTER_BY_VALUE, 'Filtrar por valor'), _define_property(_obj, C.FILTERS_LABELS_CONJUNCTION, 'E'), _define_property(_obj, C.FILTERS_LABELS_DISJUNCTION, 'Ou'), _define_property(_obj, C.FILTERS_BUTTONS_SELECT_ALL, 'Selecionar tudo'), _define_property(_obj, C.FILTERS_BUTTONS_CLEAR, 'Deselecionar tudo'), _define_property(_obj, C.FILTERS_BUTTONS_OK, 'OK'), _define_property(_obj, C.FILTERS_BUTTONS_CANCEL, 'Cancelar'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SEARCH, 'Localizar'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_VALUE, 'Valor'), _define_property(_obj, C.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE, 'Segundo valor'), _define_property(_obj, C.PAGINATION_SECTION, 'Paginação'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_SECTION, 'Linhas por página'), _define_property(_obj, C.PAGINATION_PAGE_SIZE_AUTO, 'Auto'), _define_property(_obj, C.PAGINATION_COUNTER_SECTION, '[start] - [end] de [total]'), _define_property(_obj, C.PAGINATION_NAV_SECTION, 'Página [currentPage] de [totalPages]'), _define_property(_obj, C.PAGINATION_FIRST_PAGE, 'Ir para a primeira página'), _define_property(_obj, C.PAGINATION_PREV_PAGE, 'Ir para a página anterior'), _define_property(_obj, C.PAGINATION_NEXT_PAGE, 'Ir para a próxima página'), _define_property(_obj, C.PAGINATION_LAST_PAGE, 'Ir para a última página'), _define_property(_obj, C.SHEETS_BAR_SECTION, 'Planilhas'), _define_property(_obj, C.SHEETS_BAR_ADD_SHEET, 'Adicionar planilha'), _define_property(_obj, C.SHEETS_BAR_ALL_SHEETS, 'Todas as planilhas'), _define_property(_obj, C.SHEETS_BAR_SHEET_MENU, 'Ações da planilha: [name]'), _define_property(_obj, C.SHEETS_BAR_RENAME_SHEET, 'Nome da planilha'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DELETE, 'Excluir'), _define_property(_obj, C.SHEETS_BAR_ITEMS_DUPLICATE, 'Duplicar'), _define_property(_obj, C.SHEETS_BAR_ITEMS_RENAME, 'Renomear'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_RIGHT, 'Mover para a direita'), _define_property(_obj, C.SHEETS_BAR_ITEMS_MOVE_LEFT, 'Mover para a esquerda'), _define_property(_obj, C.SHEETS_BAR_PAGE_PREV, 'Rolar planilhas para trás'), _define_property(_obj, C.SHEETS_BAR_PAGE_NEXT, 'Rolar planilhas para frente'), _define_property(_obj, C.SHEETS_BAR_SHEET_CHANGED, 'Planilha [name] ativada'), _define_property(_obj, C.SHEETS_BAR_RENAME_REJECTED, 'Nome da planilha não alterado: [name] já está em uso'), _define_property(_obj, C.SHEETS_BAR_RENAME_NOT_CHANGED, 'Nome da planilha não alterado'), _define_property(_obj, C.SHEETS_BAR_SHEET_DUPLICATED, 'Planilha [name] duplicada como [copy]'), _define_property(_obj, C.SHEETS_BAR_SHEET_MOVED, 'Planilha [name] movida para a posição [position] de [count]'), _define_property(_obj, C.SHEETS_BAR_DEFAULT_SHEET_NAME, 'Planilha'), _define_property(_obj, C.LOADING_TITLE, 'Carregando...'), _define_property(_obj, C.NOTIFICATION_BUTTONS_CLOSE, 'Fechar'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE, 'Nenhum dado disponível'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION, 'Não há nada para exibir ainda.'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_FILTERS, 'Nenhum resultado encontrado'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_FILTERS, 'Parece que seus filtros atuais estão ocultando todos os resultados.'), _define_property(_obj, C.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET, 'Redefinir filtros'), _define_property(_obj, C.EMPTY_DATA_STATE_TITLE_LOADING, 'Carregando dados'), _define_property(_obj, C.EMPTY_DATA_STATE_DESCRIPTION_LOADING, 'Aguarde.'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_FETCH, 'Não foi possível carregar os dados'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_CREATE, 'Não foi possível criar as linhas'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_UPDATE, 'Não foi possível atualizar as linhas'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REMOVE, 'Não foi possível remover as linhas'), _define_property(_obj, C.DATA_PROVIDER_ERRORS_REQUEST_FAILED, 'Falha na solicitação'), _define_property(_obj, C.DATA_PROVIDER_BUTTONS_REFETCH, 'Recarregar'), _define_property(_obj, C.ROW_SELECTION_SELECT_ROW, 'Selecionar linha [row]'), _define_property(_obj, C.ROW_SELECTION_SELECT_ALL, 'Selecionar todas as linhas ([selected] de [total] selecionadas)'), _define_property(_obj, C.CHECKBOX_HEADER_CHECK_ALL, 'Marcar tudo ([checked] de [total] marcadas)'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_SELECTED, 'Linha [row] selecionada'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED, 'Linha [row] desmarcada'), _define_property(_obj, C.ROW_SELECTION_ANNOUNCE_COUNT, '[selected] de [total] linhas selecionadas'), _define_property(_obj, C.ROW_SELECTION_MENU_REMOVE, 'Remover linhas selecionadas ([count])'), _define_property(_obj, C.ROW_SELECTION_MENU_CLEAR, 'Limpar seleção de linhas'), _define_property(_obj, C.FREEZE_BAR_ROWS_TOP, 'Linhas congeladas na parte superior'), _define_property(_obj, C.FREEZE_BAR_ROWS_BOTTOM, 'Linhas congeladas na parte inferior'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_START, 'Colunas congeladas no início'), _define_property(_obj, C.FREEZE_BAR_COLUMNS_END, 'Colunas congeladas no fim'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_EXPANDED, 'Linha [label] expandida, linhas expandidas exibidas: [count]'), _define_property(_obj, C.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED, 'Linha [label] recolhida'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING, 'Ordenado por [label], crescente'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING, 'Ordenado por [label], decrescente'), _define_property(_obj, C.COLUMN_SORTING_ANNOUNCEMENT_REMOVED, 'Ordenação removida de [label]'), _define_property(_obj, C.FORMULA_BUILDER_EDITOR, 'Editor de fórmulas'), _define_property(_obj, C.FORMULA_BUILDER_INPUT, 'Entrada de fórmula'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ADDRESS, 'Endereço da célula'), _define_property(_obj, C.FORMULA_BUILDER_SUGGESTIONS, 'Sugestões de fórmulas'), _define_property(_obj, C.FORMULA_BUILDER_ACCEPT_HINT, 'para aceitar.'), _define_property(_obj, C.FORMULA_BUILDER_NAVIGATE_HINT, 'para navegar'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP, 'Ajuda da função'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_HELP_FOR, 'Ajuda da função [name]'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_EXAMPLE, 'Exemplo'), _define_property(_obj, C.FORMULA_BUILDER_FUNCTION_DESCRIPTION, 'Sobre'), _define_property(_obj, C.FORMULA_BUILDER_OPTIONAL_ARGUMENT, 'opcional'), _define_property(_obj, C.FORMULA_BUILDER_REPEATABLE_ARGUMENT, 'repetível'), _define_property(_obj, C.FORMULA_BUILDER_LEARN_MORE, 'Saiba mais'), _define_property(_obj, C.FORMULA_BUILDER_CLOSE, 'Fechar'), _define_property(_obj, C.FORMULA_BUILDER_INVALID_ADDRESS, 'Endereço de célula inválido: [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_UNAVAILABLE, 'Não é possível selecionar [text]'), _define_property(_obj, C.FORMULA_BUILDER_CELL_ERROR, 'Erro em [cell]: [message].'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERROR, 'Mais [count] célula agora contém um erro.'), _define_property(_obj, C.FORMULA_BUILDER_DEPENDENT_ERRORS, 'Mais [count] células agora contêm erros.'), _obj);
handsontable__rspack_import_0_default().languages.registerLanguageDictionary(dictionary);
/* export default */ const __rspack_default_export = (dictionary);

})();

__webpack_exports__ = __webpack_exports__.___;return __webpack_exports__;
})()

});