import { type XlsxEngineCapabilities, type XlsxEngineKind } from './capabilities';
import type { XlsxEngineAdapter } from './adapters/types';
/**
 * The result of engine detection: which engine, its adapter and its capability row.
 */
export interface DetectedXlsxEngine {
    kind: XlsxEngineKind;
    version: string | null;
    module: unknown;
    adapter: XlsxEngineAdapter;
    capabilities: XlsxEngineCapabilities;
}
/**
 * Resolves the engine module one call runs on: the per-call override when the caller passed one,
 * otherwise the module configured for that format under the plugin's `engines` option.
 *
 * `null` and `undefined` mean the same thing on the override side — "no override" — so a per-call
 * `engine: null` never bypasses a configured engine. Both plugins resolve the override through this
 * helper so `importFile` and `exportFile` cannot drift apart again.
 */
export declare function resolveEngineOverride(override: unknown, configured: unknown): unknown;
/**
 * Detects which xlsx engine was injected. Duck-typed, never version-based. A nullish value –
 * `undefined` or `null` – selects the built-in engine; any other value must duck-type to a known
 * engine or the call throws. `null` is read as "no engine" here, and nowhere else, so an
 * `engines: { xlsx: null }` entry (what `xlsx: useExcelJs ? ExcelJS : null` writes) means the same
 * thing as an absent key to the `supports*Format` predicates, the export and the import alike.
 * Retries once on `injected.default` for ESM/CJS interop before giving up. `optionName` names the
 * plugin option the error message tells the user to configure, and is required so this shared helper
 * never carries one plugin's name as a default the other plugin inherits by accident.
 */
export declare function detectXlsxEngine(injected: unknown, optionName: string): DetectedXlsxEngine;
/**
 * Detects the engine the same way `detectXlsxEngine` does, but answers `null` instead of
 * throwing when the injected value does not duck-type to a known engine.
 *
 * This is what a `supports*Format` predicate runs on: both plugins have to answer `false` for a
 * configuration the matching call would reject, so the predicate and the call must resolve the
 * engine through the same code. Keeping the `try` here rather than in each plugin is what stops
 * `supportsExportFormat` and `supportsImportFormat` from drifting apart again.
 */
export declare function tryDetectXlsxEngine(injected: unknown, optionName: string): DetectedXlsxEngine | null;
