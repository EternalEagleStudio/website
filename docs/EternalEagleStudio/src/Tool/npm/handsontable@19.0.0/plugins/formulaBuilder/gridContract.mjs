/**
 * The `hyperformula-ui` grid-adapter contract, restated for the plugin's own declarations.
 *
 * Every `.d.ts` Handsontable publishes is compiled by the `Emitted Types` check without the package
 * installed (it is a devDependency), so no emitted declaration may import it, internal ones
 * included: a deep import resolves them too. The shapes below are the package's, and
 * `__tests__/formulaBuilder.types.ts` asserts each of them against the package in both directions
 * plus the key sets, and that `HandsontableAdapter` satisfies the package's `IGridAdapter`. A type
 * that only a `#` field uses may keep importing the package: a private field emits as `#private`.
 */ /**
 * The part of the package's formula editor the reference picker calls.
 */ export { };
