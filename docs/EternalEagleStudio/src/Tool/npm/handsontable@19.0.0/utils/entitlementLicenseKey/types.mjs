/**
 * The license key formats a Handsontable build can be handed. Only
 * "entitlement" is read by this module; every other format is routed to the
 * legacy path.
 */ /**
 * What a license unlocks. `unrestricted` is the legacy-and-fallback shortcut -
 * every query answers "granted" for it, so the same API serves legacy keys
 * (unlock everything) and entitlement keys (unlock exactly the tokens the
 * payload lists) without the caller branching on the key family.
 *
 * The reader lists every token an entry carries. What they unlock is the
 * product's decision: Handsontable gates on the `tier:<name>` tokens alone
 * (`_getLicenseState` in `helpers/mixed.ts`) and does not read these grants.
 */ export { };
