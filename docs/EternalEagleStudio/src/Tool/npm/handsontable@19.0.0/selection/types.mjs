/**
 * Internal types for the Selection module.
 */ /**
 * The state `Selection#importSelection()` accepts. Derived from {@link SelectionState} rather than
 * restated, so the two cannot drift apart.
 *
 * It differs on two points. `activeRange` is required, because the import reads its highlight. The
 * two grid-span arrays stay optional, because the method has always defaulted them and the
 * export/import pair is documented for external callers, who may hand back an older shape.
 */ export { };
