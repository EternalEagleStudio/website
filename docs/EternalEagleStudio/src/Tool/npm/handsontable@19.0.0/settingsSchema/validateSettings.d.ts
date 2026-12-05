import type { SettingsValidationResult, ValidateSettingsOptions } from './types';
/**
 * Checks a settings object against the settings schema and against what is registered on the
 * page, without applying anything. Use it before passing a stored, user-edited, or generated
 * configuration to `new Handsontable()` or `updateSettings()`.
 *
 * Each problem has a `path` (`columns[3].type`), a `code`, a `severity`, and a `message`. A `warning`
 * (`unknownDataProperty`, `pluginDisabled`) is a likely mistake that may be intended, and does not make
 * the settings invalid; every other code is an `error`. A minor release can add a code. The codes are:
 * `unknownOption` (with a "did you mean" hint when an option is close; also a misspelled key inside the
 * settings object of a plugin option that lists every key, as in `filters.serchMode`), `wrongLevel` (a grid-only
 * option inside `columns`, for example), `invalidType` and `invalidValue` (a value of the wrong
 * type, or outside the allowed set), `unknownCellType`, `unknownEditor`, `unknownRenderer` and
 * `unknownValidator` (a name that is not registered), `pluginNotRegistered` (an option of a
 * plugin the page does not register), `pluginDisabled` (an option of a plugin that is off),
 * `unknownDataProperty` (a `columns[].data` property that no data row has), and
 * `invalidSettings` (the input is not a settings object).
 *
 * The check never throws and never calls a function it finds in the settings (`columns`,
 * `cells`, a renderer). Custom keys stored in the cell meta are reported as `unknownOption`;
 * filter them out by `code` and `path` if your application uses them.
 *
 * ```js
 * import { validateSettings } from 'handsontable/settingsSchema';
 *
 * const { valid, problems } = validateSettings(JSON.parse(storedConfig));
 *
 * if (valid) {
 *   hot.updateSettings(JSON.parse(storedConfig));
 * }
 * ```
 *
 * @since 19.0.0
 * @param {*} settings The settings object to check.
 * @param {object} [options] The validation options.
 * @param {Core} [options.hot] The instance the settings are meant for. Its data rows and its
 * plugins' state are used when the settings do not carry them, as for an `updateSettings()` payload.
 * @param {'grid'|'columns'|'cells'|'cell'} [options.level='grid'] What the object is, named as in the
 * schema's levels: the grid settings, one entry of `columns`, the object a `cells` function returns, or
 * one entry of `cell`.
 * @returns {object} An object with `valid` (`true` when no problem of the `error` severity was found) and
 * `problems`, an array of `{ path, code, severity, message }`.
 */
export declare function validateSettings(settings: unknown, options?: ValidateSettingsOptions | null): SettingsValidationResult;
