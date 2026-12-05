import { PasswordEditor } from '../../editors/passwordEditor';
import { passwordRenderer, valueFormatter } from '../../renderers/passwordRenderer';
export declare const CELL_TYPE: 'password';
export declare const PasswordCellType: {
    CELL_TYPE: "password";
    editor: typeof PasswordEditor;
    renderer: typeof passwordRenderer;
    copyable: boolean;
    valueFormatter: typeof valueFormatter;
};
