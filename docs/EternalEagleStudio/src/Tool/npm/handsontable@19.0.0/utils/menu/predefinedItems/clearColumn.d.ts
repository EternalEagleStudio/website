import type { HotInstance } from '../../../core/types';
export declare const KEY = "clear_column";
type ClearColumnSelection = {
    start: {
        row: number | null;
        col: number | null;
    };
    end: {
        row: number | null;
        col: number | null;
    };
};
/**
 * @returns {object}
 */
export default function clearColumnItem(): {
    key: string;
    name(this: HotInstance): string;
    callback(this: HotInstance, key: string, selection?: ClearColumnSelection[]): void;
    disabled(this: HotInstance): boolean;
};
export {};
