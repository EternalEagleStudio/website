/**
 * Runs an engine mutation this plugin owns. The grids the engine's events name while it runs are
 * painted once, when the outermost mutation on that engine ends, whether it returns or throws. A paint
 * that throws does not stop the others. The first such error reaches the caller once all have run,
 * unless the mutation threw itself. A write to one engine does not count as a write to another. Paints
 * a previous write held back join them.
 *
 * A missing engine has nothing to scope, so `fn` just runs.
 *
 * @param {object|null|undefined} engine The engine being written.
 * @param {Function} fn The mutation.
 * @returns {*} What `fn` returns.
 */
export declare function withPluginEngineWrite<T>(engine: object | null | undefined, fn: () => T): T;
/**
 * Hands a grid's paint to the plugin write on the stack, when there is one.
 *
 * @param {object|null} engine The engine whose event named the grid.
 * @param {Function} paint Paints the grid. The same function for the same grid, so it runs once.
 * @returns {boolean} `false` when no plugin write is on the stack, and the caller paints itself.
 */
export declare function deferPaintToPluginEngineWrite(engine: object | null | undefined, paint: () => void): boolean;
/**
 * Keeps the grids the outermost plugin write on the stack names from painting when it ends. They paint
 * when the next outermost write on that engine ends, so a write that continues in a later turn (a sheet
 * filled at the next render) paints them once, after the data is in. Does nothing inside a nested write.
 *
 * @param {object} engine The engine being written.
 */
export declare function holdPluginEngineWritePaints(engine: object): void;
/**
 * Runs a write the plugin takes back before it returns (the Formulas validation probe). Every grid on the
 * engine asks `isPluginEngineProbe()` in its `valuesUpdated` listener and ignores the events of such a
 * write, so no `afterFormulasValuesUpdate` fires anywhere for values that never land.
 *
 * @param {object} engine The engine being written.
 * @param {Function} fn The write and its take-back.
 * @returns {*} What `fn` returns.
 */
export declare function withPluginEngineProbe<T>(engine: object, fn: () => T): T;
/**
 * Tells whether a write `withPluginEngineProbe()` runs is in progress on the engine.
 *
 * @param {object|null|undefined} engine The engine.
 * @returns {boolean}
 */
export declare function isPluginEngineProbe(engine: object | null | undefined): boolean;
