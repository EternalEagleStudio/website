/**
 * The JSON Schema of the Handsontable settings, and a validator that checks a settings object
 * against it and against what is registered on the page.
 *
 * ```js
 * import { settingsSchema, validateSettings } from 'handsontable/settingsSchema';
 * ```
 */ export { settingsSchema } from './settingsSchema/schema.mjs';
export { validateSettings } from './settingsSchema/validateSettings.mjs';
