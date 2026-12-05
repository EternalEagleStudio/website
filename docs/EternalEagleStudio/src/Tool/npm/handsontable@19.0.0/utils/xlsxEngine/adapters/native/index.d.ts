import type { XlsxEngineAdapter } from '../types';
/**
 * The built-in xlsx engine. It needs no injected module: the `module` argument of the adapter
 * contract is ignored, and `detectXlsxEngine` selects this adapter when nothing was injected.
 */
export declare const nativeAdapter: XlsxEngineAdapter;
