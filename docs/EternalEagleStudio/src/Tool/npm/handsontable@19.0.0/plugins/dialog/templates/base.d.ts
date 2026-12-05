/**
 * The `baseTemplate` function returns the base dialog template.
 *
 * @returns {object} The template.
 */
export declare function baseTemplate(): {
    TEMPLATE_NAME: string;
    dialogA11YOptions(): {
        role: string;
    };
    compile: (rootDocument: Document) => import("../../../helpers/dom/template").BuiltTemplate<Record<string, HTMLElement>>;
    focusableElements: () => HTMLElement[];
};
