/**
 * @preserve
 * Authors: Alexey Rogachev
 * Last updated: Feb 28, 2018
 *
 * Description: Definition file for Russian - Russia language-country.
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
    languageCode: 'ru-RU',
    [_constants.OK]: 'OK',
    [_constants.CANCEL]: 'Отмена',
    [_constants.CONTEXTMENU_ITEMS_ROW_ABOVE]: 'Вставить строку выше',
    [_constants.CONTEXTMENU_ITEMS_ROW_BELOW]: 'Вставить строку ниже',
    [_constants.CONTEXTMENU_ITEMS_INSERT_LEFT]: 'Вставить столбец слева',
    [_constants.CONTEXTMENU_ITEMS_INSERT_RIGHT]: 'Вставить столбец справа',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_ROW]: [
        'Удалить строку',
        'Удалить строки'
    ],
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COLUMN]: [
        'Удалить столбец',
        'Удалить столбцы'
    ],
    [_constants.CONTEXTMENU_ITEMS_UNDO]: 'Отменить',
    [_constants.CONTEXTMENU_ITEMS_REDO]: 'Повторить',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY]: 'Только для чтения',
    [_constants.CONTEXTMENU_ITEMS_CLEAR_COLUMN]: 'Очистить столбец',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT]: 'Выравнивание',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_LEFT]: 'По левому краю',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_CENTER]: 'По центру',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_RIGHT]: 'По правому краю',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_JUSTIFY]: 'По ширине',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_TOP]: 'По верхнему краю',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_MIDDLE]: 'По центру',
    [_constants.CONTEXTMENU_ITEMS_ALIGNMENT_BOTTOM]: 'По нижнему краю',
    [_constants.CONTEXTMENU_ITEMS_FREEZE_COLUMN]: 'Закрепить столбец',
    [_constants.CONTEXTMENU_ITEMS_UNFREEZE_COLUMN]: 'Открепить столбец',
    [_constants.CONTEXTMENU_ITEMS_BORDERS]: 'Границы',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_TOP]: 'Сверху',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_RIGHT]: 'Справа',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_BOTTOM]: 'Снизу',
    [_constants.CONTEXTMENU_ITEMS_BORDERS_LEFT]: 'Слева',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_BORDERS]: 'Удалить границу(ы)',
    [_constants.CONTEXTMENU_ITEMS_ADD_COMMENT]: 'Добавить комментарий',
    [_constants.CONTEXTMENU_ITEMS_EDIT_COMMENT]: 'Редактировать комментарий',
    [_constants.CONTEXTMENU_ITEMS_REMOVE_COMMENT]: 'Удалить комментарий',
    [_constants.CONTEXTMENU_ITEMS_READ_ONLY_COMMENT]: 'Комментарий только для чтения',
    [_constants.CONTEXTMENU_ITEMS_MERGE_CELLS]: 'Объединить ячейки',
    [_constants.CONTEXTMENU_ITEMS_UNMERGE_CELLS]: 'Разделить ячейки',
    [_constants.CONTEXTMENU_ITEMS_COPY]: 'Копировать',
    [_constants.CONTEXTMENU_ITEMS_CUT]: 'Вырезать',
    [_constants.CONTEXTMENU_ITEMS_EXPORT]: 'Экспортировать',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_CSV]: 'В CSV',
    [_constants.CONTEXTMENU_ITEMS_EXPORT_FILE_XLSX]: 'В Excel',
    [_constants.EXPORT_FILE_DIALOG_TITLE]: 'Экспорт…',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_INSERT_CHILD]: 'Вставить дочернюю строку',
    [_constants.CONTEXTMENU_ITEMS_NESTED_ROWS_DETACH_CHILD]: 'Отделить от родителя',
    [_constants.CONTEXTMENU_ITEMS_HIDE_COLUMN]: [
        'Скрыть столбец',
        'Скрыть столбцы'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_COLUMN]: [
        'Показать столбец',
        'Показать столбцы'
    ],
    [_constants.CONTEXTMENU_ITEMS_HIDE_ROW]: [
        'Скрыть строку',
        'Скрыть строки'
    ],
    [_constants.CONTEXTMENU_ITEMS_SHOW_ROW]: [
        'Показать строку',
        'Показать строки'
    ],
    [_constants.FILTERS_CONDITIONS_NONE]: 'Отсутствует',
    [_constants.FILTERS_CONDITIONS_EMPTY]: 'Пусто',
    [_constants.FILTERS_CONDITIONS_NOT_EMPTY]: 'Не пусто',
    [_constants.FILTERS_CONDITIONS_EQUAL]: 'Равно',
    [_constants.FILTERS_CONDITIONS_NOT_EQUAL]: 'Не равно',
    [_constants.FILTERS_CONDITIONS_BEGINS_WITH]: 'Начинается на',
    [_constants.FILTERS_CONDITIONS_ENDS_WITH]: 'Заканчивается на',
    [_constants.FILTERS_CONDITIONS_CONTAINS]: 'Содержит',
    [_constants.FILTERS_CONDITIONS_NOT_CONTAIN]: 'Не содержит',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN]: 'Больше чем',
    [_constants.FILTERS_CONDITIONS_GREATER_THAN_OR_EQUAL]: 'Больше или равно',
    [_constants.FILTERS_CONDITIONS_LESS_THAN]: 'Меньше чем',
    [_constants.FILTERS_CONDITIONS_LESS_THAN_OR_EQUAL]: 'Меньше или равно',
    [_constants.FILTERS_CONDITIONS_BETWEEN]: 'Между',
    [_constants.FILTERS_CONDITIONS_NOT_BETWEEN]: 'Не между',
    [_constants.FILTERS_CONDITIONS_AFTER]: 'После',
    [_constants.FILTERS_CONDITIONS_AFTER_OR_EQUAL]: 'После или равно',
    [_constants.FILTERS_CONDITIONS_BEFORE]: 'До',
    [_constants.FILTERS_CONDITIONS_BEFORE_OR_EQUAL]: 'До или равно',
    [_constants.FILTERS_CONDITIONS_TODAY]: 'Сегодня',
    [_constants.FILTERS_CONDITIONS_TOMORROW]: 'Завтра',
    [_constants.FILTERS_CONDITIONS_YESTERDAY]: 'Вчера',
    [_constants.FILTERS_VALUES_BLANK_CELLS]: 'Пустые ячейки',
    [_constants.FILTERS_DIVS_FILTER_BY_CONDITION]: 'Фильтр по условию',
    [_constants.FILTERS_DIVS_FILTER_BY_VALUE]: 'Фильтр по значению',
    [_constants.FILTERS_LABELS_CONJUNCTION]: 'И',
    [_constants.FILTERS_LABELS_DISJUNCTION]: 'Или',
    [_constants.FILTERS_BUTTONS_SELECT_ALL]: 'Выбрать все',
    [_constants.FILTERS_BUTTONS_CLEAR]: 'Отменить выбор',
    [_constants.FILTERS_BUTTONS_OK]: 'OK',
    [_constants.FILTERS_BUTTONS_CANCEL]: 'Отмена',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SEARCH]: 'Поиск',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_VALUE]: 'Значение',
    [_constants.FILTERS_BUTTONS_PLACEHOLDER_SECOND_VALUE]: 'Второе значение',
    [_constants.PAGINATION_SECTION]: 'Пагинация',
    [_constants.PAGINATION_PAGE_SIZE_SECTION]: 'Количество строк',
    [_constants.PAGINATION_PAGE_SIZE_AUTO]: 'Авто',
    [_constants.PAGINATION_COUNTER_SECTION]: '[start] - [end] из [total]',
    [_constants.PAGINATION_NAV_SECTION]: 'Страница [currentPage] из [totalPages]',
    [_constants.PAGINATION_FIRST_PAGE]: 'Перейти на первую страницу',
    [_constants.PAGINATION_PREV_PAGE]: 'Перейти на предыдущую страницу',
    [_constants.PAGINATION_NEXT_PAGE]: 'Перейти на следующую страницу',
    [_constants.PAGINATION_LAST_PAGE]: 'Перейти на последнюю страницу',
    [_constants.SHEETS_BAR_SECTION]: 'Листы',
    [_constants.SHEETS_BAR_ADD_SHEET]: 'Добавить лист',
    [_constants.SHEETS_BAR_ALL_SHEETS]: 'Все листы',
    [_constants.SHEETS_BAR_SHEET_MENU]: 'Действия с листом: [name]',
    [_constants.SHEETS_BAR_RENAME_SHEET]: 'Имя листа',
    [_constants.SHEETS_BAR_ITEMS_DELETE]: 'Удалить',
    [_constants.SHEETS_BAR_ITEMS_DUPLICATE]: 'Дублировать',
    [_constants.SHEETS_BAR_ITEMS_RENAME]: 'Переименовать',
    [_constants.SHEETS_BAR_ITEMS_MOVE_RIGHT]: 'Переместить вправо',
    [_constants.SHEETS_BAR_ITEMS_MOVE_LEFT]: 'Переместить влево',
    [_constants.SHEETS_BAR_PAGE_PREV]: 'Прокрутить листы назад',
    [_constants.SHEETS_BAR_PAGE_NEXT]: 'Прокрутить листы вперёд',
    [_constants.SHEETS_BAR_SHEET_CHANGED]: 'Лист [name] активирован',
    [_constants.SHEETS_BAR_RENAME_REJECTED]: 'Имя листа не изменено: [name] уже используется',
    [_constants.SHEETS_BAR_RENAME_NOT_CHANGED]: 'Имя листа не изменено',
    [_constants.SHEETS_BAR_SHEET_DUPLICATED]: 'Лист [name] дублирован как [copy]',
    [_constants.SHEETS_BAR_SHEET_MOVED]: 'Лист [name] перемещён на позицию [position] из [count]',
    [_constants.SHEETS_BAR_DEFAULT_SHEET_NAME]: 'Лист',
    [_constants.LOADING_TITLE]: 'Загрузка...',
    [_constants.NOTIFICATION_BUTTONS_CLOSE]: 'Закрыть',
    [_constants.EMPTY_DATA_STATE_TITLE]: 'Данные недоступны',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION]: 'Пока нечего отображать.',
    [_constants.EMPTY_DATA_STATE_TITLE_FILTERS]: 'Результаты не найдены',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_FILTERS]: 'Похоже, что ваши текущие фильтры скрывают все результаты.',
    [_constants.EMPTY_DATA_STATE_BUTTONS_FILTERS_RESET]: 'Сбросить фильтры',
    [_constants.EMPTY_DATA_STATE_TITLE_LOADING]: 'Загрузка данных',
    [_constants.EMPTY_DATA_STATE_DESCRIPTION_LOADING]: 'Подождите.',
    [_constants.DATA_PROVIDER_ERRORS_FETCH]: 'Не удалось загрузить данные',
    [_constants.DATA_PROVIDER_ERRORS_CREATE]: 'Не удалось создать строки',
    [_constants.DATA_PROVIDER_ERRORS_UPDATE]: 'Не удалось обновить строки',
    [_constants.DATA_PROVIDER_ERRORS_REMOVE]: 'Не удалось удалить строки',
    [_constants.DATA_PROVIDER_ERRORS_REQUEST_FAILED]: 'Запрос не выполнен',
    [_constants.DATA_PROVIDER_BUTTONS_REFETCH]: 'Повторить загрузку',
    [_constants.ROW_SELECTION_SELECT_ROW]: 'Выбрать строку [row]',
    [_constants.ROW_SELECTION_SELECT_ALL]: 'Выбрать все строки (выбрано [selected] из [total])',
    [_constants.CHECKBOX_HEADER_CHECK_ALL]: 'Отметить все (отмечено [checked] из [total])',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_SELECTED]: 'Строка [row] выбрана',
    [_constants.ROW_SELECTION_ANNOUNCE_ROW_DESELECTED]: 'Выбор строки [row] снят',
    [_constants.ROW_SELECTION_ANNOUNCE_COUNT]: 'Выбрано [selected] из [total] строк',
    [_constants.ROW_SELECTION_MENU_REMOVE]: 'Удалить выбранные строки ([count])',
    [_constants.ROW_SELECTION_MENU_CLEAR]: 'Снять выбор строк',
    [_constants.FREEZE_BAR_ROWS_TOP]: 'Закреплённые строки сверху',
    [_constants.FREEZE_BAR_ROWS_BOTTOM]: 'Закреплённые строки снизу',
    [_constants.FREEZE_BAR_COLUMNS_START]: 'Закреплённые столбцы в начале',
    [_constants.FREEZE_BAR_COLUMNS_END]: 'Закреплённые столбцы в конце',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_EXPANDED]: 'Развёрнута строка [label], показано развёрнутых строк: [count]',
    [_constants.NESTED_ROWS_ANNOUNCEMENT_COLLAPSED]: 'Свёрнута строка [label]',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_ASCENDING]: 'Сортировка по [label], по возрастанию',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_DESCENDING]: 'Сортировка по [label], по убыванию',
    [_constants.COLUMN_SORTING_ANNOUNCEMENT_REMOVED]: 'Сортировка по [label] снята',
    [_constants.FORMULA_BUILDER_EDITOR]: 'Редактор формул',
    [_constants.FORMULA_BUILDER_INPUT]: 'Ввод формулы',
    [_constants.FORMULA_BUILDER_CELL_ADDRESS]: 'Адрес ячейки',
    [_constants.FORMULA_BUILDER_SUGGESTIONS]: 'Подсказки формул',
    [_constants.FORMULA_BUILDER_ACCEPT_HINT]: '— принять.',
    [_constants.FORMULA_BUILDER_NAVIGATE_HINT]: '— перемещение',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP]: 'Справка по функции',
    [_constants.FORMULA_BUILDER_FUNCTION_HELP_FOR]: 'Справка по функции [name]',
    [_constants.FORMULA_BUILDER_FUNCTION_EXAMPLE]: 'Пример',
    [_constants.FORMULA_BUILDER_FUNCTION_DESCRIPTION]: 'Описание',
    [_constants.FORMULA_BUILDER_OPTIONAL_ARGUMENT]: 'необязательный',
    [_constants.FORMULA_BUILDER_REPEATABLE_ARGUMENT]: 'повторяемый',
    [_constants.FORMULA_BUILDER_LEARN_MORE]: 'Подробнее',
    [_constants.FORMULA_BUILDER_CLOSE]: 'Закрыть',
    [_constants.FORMULA_BUILDER_INVALID_ADDRESS]: 'Недопустимый адрес ячейки: [text]',
    [_constants.FORMULA_BUILDER_CELL_UNAVAILABLE]: 'Не удается выделить [text]',
    [_constants.FORMULA_BUILDER_CELL_ERROR]: 'Ошибка в [cell]: [message].',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERROR]: 'Ещё [count] ячейка теперь содержит ошибку.',
    [_constants.FORMULA_BUILDER_DEPENDENT_ERRORS]: 'Число других ячеек с ошибкой: [count].'
};
const _default = dictionary;
