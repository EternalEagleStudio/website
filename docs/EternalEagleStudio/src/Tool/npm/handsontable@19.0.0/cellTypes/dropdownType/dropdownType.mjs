import { DropdownEditor } from '../../editors/dropdownEditor/index.mjs';
import { dropdownRenderer } from '../../renderers/dropdownRenderer/index.mjs';
import { dropdownValidator } from '../../validators/dropdownValidator/index.mjs';
import { valueGetter, valueSetter } from './accessors/index.mjs';
export const CELL_TYPE = 'dropdown';
export const DropdownCellType = {
    CELL_TYPE,
    editor: DropdownEditor,
    renderer: dropdownRenderer,
    validator: dropdownValidator,
    filter: false,
    strict: true,
    valueGetter,
    valueSetter,
    parsePastedValue: true,
    // See `autocompleteType.ts`: one-line-with-ellipsis by default (DEV-28), overridable per column
    // with `textEllipsis: false`.
    textEllipsis: true
};
