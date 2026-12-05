import type { CellValidationSnapshot } from '../../../model';
/**
 * One cell carrying a list validation, 0-based.
 */
export interface ValidationCell {
    row: number;
    col: number;
    validation: CellValidationSnapshot;
}
/**
 * Serializes `<dataValidations>`. Cells with the same formulae and `allowBlank` share one element,
 * which is what Excel itself writes for a validated column. Returns `''` for no validations.
 */
export declare function dataValidationsXml(cells: ValidationCell[]): string;
