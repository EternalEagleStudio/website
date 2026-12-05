import type { HotInstance } from '../../../core/types';
export declare const KEY = "make_read_only";
/**
 * @returns {object}
 */
export default function readOnlyItem(): {
    key: string;
    checkable: boolean;
    checked(this: HotInstance): import("../utils").MenuItemCheckedState;
    name(this: HotInstance): string;
    callback(this: HotInstance): void;
    hidden(this: HotInstance): boolean;
    disabled(this: HotInstance): boolean;
};
