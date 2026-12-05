import type { CustomBordersPlugin } from '../utils';
import type { HotInstance } from '../../../core/types';
/**
 * @param {CustomBorders} customBordersPlugin The plugin instance.
 * @returns {object}
 */
export default function bottom(customBordersPlugin: CustomBordersPlugin): {
    key: string;
    name(this: HotInstance): string;
    checked(this: HotInstance): boolean;
    callback(this: HotInstance, key: string, selected: Record<string, unknown>[]): void;
};
