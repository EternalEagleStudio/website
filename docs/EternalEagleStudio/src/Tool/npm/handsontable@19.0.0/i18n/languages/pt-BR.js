/**
 * @preserve
 * Authors: Júlio C. Zuppa
 * Last updated: Jan 12, 2018
 *
 * Description: Definition file for Portuguese - Brazil language-country.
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
    languageCode: 'pt-BR',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Cancelar',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Inserir linha acima',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Inserir linha abaixo',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Inserir coluna esquerda',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Inserir coluna direita',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Excluir linha',
        'Excluir linhas'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Excluir coluna',
        'Excluir colunas'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Desfazer',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Refazer',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Somente leitura',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Limpar coluna',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Alinhamento',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'Esquerda',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'Centralizado',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'Direita',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'Justificado',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'Superior',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'Meio',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'Inferior',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Congelar coluna',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Descongelar coluna',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Bordas',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Superior',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Direita',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Inferior',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Esquerda',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Excluir bordas(s)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Incluir comentário',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Editar comentário',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Remover comentário',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Comentário somente leitura',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Mesclar células',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Desfazer mesclagem de células',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Copiar',
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Recortar',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Exportar',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'Para CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'Para Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Exportando…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Inserir linha filha',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Desanexar da linha pai',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Ocultar coluna',
        'Ocultar colunas'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Exibir coluna',
        'Exibir colunas'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Ocultar linha',
        'Ocultar linhas'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Exibir linha',
        'Exibir linhas'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Nenhum',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'É vazio',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Não é vazio',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'É igual a',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'É diferente de',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Começa com',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Termina com',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Contém',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Não contém',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Maior que',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Maior ou igual a',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Menor que',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Maior ou igual a',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Está entre',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Não está entre',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'Depois',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'Depois ou igual a',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'Antes',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'Antes ou igual a',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Hoje',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Amanhã',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Ontem',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Células vazias',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Filtrar por condição',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Filtrar por valor',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'E',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Ou',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Selecionar tudo',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Deselecionar tudo',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Cancelar',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Localizar',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Valor',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Segundo valor',
    [_constants.PAGINATION_SECTION]: 'Paginação',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Linhas por página',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Auto',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] de [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Página [currentPage] de [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Ir para a primeira página',
    [_constants.PAGINATION_PREV_PAGE]: 'Ir para a página anterior',
    [_constants.PAGINATION_NEXT_PAGE]: 'Ir para a próxima página',
    [_constants.PAGINATION_LAST_PAGE]: 'Ir para a última página',
    [_constants.SHEETS_BAR_SECTION]: 'Planilhas',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Adicionar planilha',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Todas as planilhas',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Ações da planilha: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Nome da planilha',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Excluir',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Duplicar',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Renomear',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Mover para a direita',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Mover para a esquerda',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Rolar planilhas para trás',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Rolar planilhas para frente',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Planilha [name] ativada',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Nome da planilha não alterado: [name] já está em uso',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Nome da planilha não alterado',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Planilha [name] duplicada como [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Planilha [name] movida para a posição [position] de [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Planilha',
    [_constants.LOADING_TITLE]: 'Carregando...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Fechar',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Nenhum dado disponível',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Não há nada para exibir ainda.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Nenhum resultado encontrado',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Parece que seus filtros atuais estão ocultando todos os resultados.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Redefinir filtros',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Carregando dados',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Aguarde.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Não foi possível carregar os dados',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Não foi possível criar as linhas',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Não foi possível atualizar as linhas',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Não foi possível remover as linhas',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Falha na solicitação',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Recarregar',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Selecionar linha [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Selecionar todas as linhas ([selected] de [total] selecionadas)',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Marcar tudo ([checked] de [total] marcadas)',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Linha [row] selecionada',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Linha [row] desmarcada',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: '[selected] de [total] linhas selecionadas',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Remover linhas selecionadas ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Limpar seleção de linhas',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Linhas congeladas na parte superior',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Linhas congeladas na parte inferior',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Colunas congeladas no início',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Colunas congeladas no fim',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Linha [label] expandida, linhas expandidas exibidas: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Linha [label] recolhida',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Ordenado por [label], crescente',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Ordenado por [label], decrescente',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Ordenação removida de [label]',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Editor de fórmulas',
    [_constants.FORMULA_BUILDER_INPUT]: 'Entrada de fórmula',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Endereço da célula',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Sugestões de fórmulas',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: 'para aceitar.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: 'para navegar',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Ajuda da função',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Ajuda da função [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Exemplo',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Sobre',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'opcional',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'repetível',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Saiba mais',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Fechar',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Endereço de célula inválido: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Não é possível selecionar [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Erro em [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Mais [count] célula agora contém um erro.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Mais [count] células agora contêm erros.'
};
const _default = dictionary;
