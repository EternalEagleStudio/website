import { type DroppedFeatures } from '../../../capabilities';
import type { XmlAttributes } from '../xml/tokenizer';
import type { DxfStyle, StyleTable } from './styles';
/**
 * A running priority the writer hands to rules that declare none.
 */
export interface PriorityCounter {
    next: number;
}
/**
 * A rule object as the `conditionalFormatting` export option carries it. The option is public and
 * untyped, so every member is read through the accessors below rather than asserted: they
 * state the contract once instead of casting at each of the dozen places a member is read.
 */
type RuleObject = Record<string, unknown>;
/**
 * The highest priority any rule of the sheet declares, or 0.
 */
export declare function maxRulePriority(blocks: Array<{
    rules: unknown[];
}>): number;
/**
 * Serializes one `<conditionalFormatting>` block. Rule kinds outside the PoC set are recorded as
 * `conditionalFormatting:<type>` and skipped; an empty block is not written at all.
 */
export declare function conditionalFormattingXml(ref: string, rules: unknown[], styles: StyleTable, priority: PriorityCounter, dropped: DroppedFeatures): string;
/**
 * Rebuilds the ExcelJS rule object for one `<cfRule>`, so a re-export can hand it back to the
 * `conditionalFormatting` option unchanged.
 */
export declare function cfRuleFromXml(attrs: XmlAttributes, formulae: string[], dxfs: DxfStyle[]): RuleObject;
/**
 * Rebuilds the rule for one `<cfRule>` as `cfRuleFromXml` does, or answers `null` - recording
 * `conditionalFormatting:<type>` - for a color scale, a data bar or an icon set. Their look lives
 * in child elements this reader does not read, and the bare `{ type, priority }` left without them
 * is a rule no writer can write: handed back to the ExcelJS export, it threw.
 */
export declare function readCfRule(attrs: XmlAttributes, formulae: string[], dxfs: DxfStyle[], dropped: DroppedFeatures): RuleObject | null;
export {};
