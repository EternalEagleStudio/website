import type { JsonSchemaObject } from './types';
/**
 * The JSON Schema (draft 2020-12) of the Handsontable settings: every grid option, the options of
 * a `columns` entry (`$defs.columnSettings`) and of a `cell` entry (`$defs.cellSettings`), and
 * the hooks. The object is frozen and JSON-serializable.
 *
 * A value JSON cannot hold, such as a function, is listed in the node's
 * `x-handsontable.runtimeTypes` and not in its `type`. Each option's `x-handsontable` also lists
 * the levels it is read at (`levels`), its plugin (`plugin`), and, for `type`, `editor`,
 * `renderer` and `validator`, the registry its names come from (`registry`). A JSON Schema
 * validator that rejects unknown keywords needs `x-handsontable` registered as an annotation.
 */
export declare const settingsSchema: JsonSchemaObject;
