/**
 * A single cell address in HyperFormula's own index space.
 * Structurally matches HyperFormula's `SimpleCellAddress`.
 *
 * `sheet` is a required `number` here, unlike the internal `sheet: number | null` addresses below: this
 * is a public API and the caller states the target sheet explicitly, mirroring HyperFormula's own
 * `SimpleCellAddress`.
 */ /**
 * Minimal duck-type interface for a HyperFormula engine **class** (constructor / static API).
 * Describes only the static methods used during engine registration.
 */ export { };
