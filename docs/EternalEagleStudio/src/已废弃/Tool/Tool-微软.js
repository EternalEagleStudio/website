'use strict';

/**
 * Tool.js
 * Mini Package Manager
 *
 * 作者：你 😆
 *
 * 功能：
 * 1. 包注册
 * 2. 版本管理
 * 3. latest解析
 * 4. 动态import
 * 5. Alias别名
 */

const Packages = {

	Mermaid: {

		latest: "12.1.0",

		versions: {

			"11.6.0":
				"/Tool/npm/mermaid@11.6.0/index.js",

			"12.0.0":
				"/Tool/npm/mermaid@12.0.0/index.js",

			"12.1.0":
				"/Tool/npm/mermaid@12.1.0/index.js"

		}

	},

	Escaping: {

		latest: "1.0.0",

		versions: {

			"1.0.0":
				"/Tool/Escaping.js"

		}

	},

	LogAPP: {

		latest: "0.1.0",

		versions: {

			"0.1.0":
				"/Tool/LogAPP.js"

		}

	}

};

class Tool {

	static Packages = Packages;

	/**
	 * 获取最新版本路径
	 */
	static get(name) {

		const pkg = Packages[name];

		if (!pkg) {

			throw new Error(
				`找不到模块：${name}`
			);

		}

		return pkg.versions[pkg.latest];

	}

	/**
	 * 获取指定版本
	 */
	static version(
		name,
		version
	) {

		const pkg = Packages[name];

		if (!pkg) {

			throw new Error(
				`找不到模块：${name}`
			);

		}

		return pkg.versions[version];

	}

	/**
	 * 动态导入最新版
	 */
	static async import(name) {

		return await import(
			Tool.get(name)
		);

	}

	/**
	 * 动态导入指定版本
	 */
	static async importVersion(
		name,
		version
	) {

		return await import(
			Tool.version(
				name,
				version
			)
		);

	}

	/**
	 * 打印注册表
	 */
	static list() {

		return Object.keys(
			Packages
		);

	}

}

export default Tool;