'use strict';

/**
 * Tool.js
 * Mini Package Manager（迷你包管理器）
 *
 * 作者：你 😆
 *
 * 职责：只做「查路径 / 查版本 / 动态 import」三件事。
 * 注册表数据已抽离到 ./软件包.js，可由「Tool管理器.html」可视化编辑、重新生成。
 *
 * 对外 API：
 *   Tool.获取最新版本路径(名称)      → 返回 string
 *   Tool.version(名称, 版本)         → 返回 string
 *   Tool.导入(名称)                  → Promise<模块>
 *   Tool.导入版本(名称, 版本)        → Promise<模块>
 *   Tool.list()                      → string[]（所有包名）
 *   Tool.已注册(名称)                → boolean
 *   Tool.版本列表(名称)              → string[]（某包所有版本号）
 *
 * 兼容导出：默认导出 Tool，同时导出 { Tool, 工具 }
 */

import { 软件包 } from './软件包.js';

class Tool {

	static 软件包 = 软件包;

	/**
	 * 获取某个包的最新版本文件路径
	 * @param {string} 名称 注册表中的包名
	 * @returns {string}
	 */
	static 获取最新版本路径(名称) {
		const 条目 = 软件包[名称];
		if (!条目) {
			throw new Error(`找不到模块：${名称}`);
		}
		const 路径 = 条目.versions[条目.latest];
		if (!路径) {
			throw new Error(`模块 ${名称} 的 latest（${条目.latest}）未在 versions 中登记`);
		}
		return 路径;
	}

	/**
	 * 获取指定版本的文件路径
	 * @param {string} 名称
	 * @param {string} 版本
	 * @returns {string}
	 */
	static version(名称, 版本) {
		const 条目 = 软件包[名称];
		if (!条目) {
			throw new Error(`找不到模块：${名称}`);
		}
		const 路径 = 条目.versions[版本];
		if (!路径) {
			throw new Error(`模块 ${名称} 不存在版本：${版本}`);
		}
		return 路径;
	}

	/**
	 * 动态 import 最新版
	 * @param {string} 名称
	 * @returns {Promise<any>}
	 */
	static async 导入(名称) {
		return await import(Tool.获取最新版本路径(名称));
	}

	/**
	 * 动态 import 指定版本
	 * @param {string} 名称
	 * @param {string} 版本
	 * @returns {Promise<any>}
	 */
	static async 导入版本(名称, 版本) {
		return await import(Tool.version(名称, 版本));
	}

	/**
	 * 列出所有已注册的包名
	 * @returns {string[]}
	 */
	static list() {
		return Object.keys(软件包);
	}

	/**
	 * 判断某个包是否已注册
	 * @param {string} 名称
	 * @returns {boolean}
	 */
	static 已注册(名称) {
		return Object.prototype.hasOwnProperty.call(软件包, 名称);
	}

	/**
	 * 列出某个包的所有版本号
	 * @param {string} 名称
	 * @returns {string[]}
	 */
	static 版本列表(名称) {
		const 条目 = 软件包[名称];
		if (!条目) {
			throw new Error(`找不到模块：${名称}`);
		}
		return Object.keys(条目.versions);
	}
}

export default Tool;
export { Tool, Tool as 工具 };