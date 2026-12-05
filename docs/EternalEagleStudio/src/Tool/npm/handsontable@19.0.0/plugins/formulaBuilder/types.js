/**
 * The public types of the FormulaBuilder plugin.
 *
 * Nothing here imports `hyperformula-ui`: the package is a devDependency of Handsontable, so a
 * published declaration that named it would fail to resolve (TS2307) in every application that
 * does not install it. The shapes below mirror the package's own types, and
 * `__tests__/formulaBuilder.types.ts` asserts that both directions stay assignable, so a package
 * change that breaks the mirror fails the type tests instead of reaching users.
 */ /**
 * A one-cell step direction (a commit with Enter, Shift+Enter, Tab, or Shift+Tab).
 */ "use strict";
Object.defineProperty(exports, "__esModule", {
    value: true
});
