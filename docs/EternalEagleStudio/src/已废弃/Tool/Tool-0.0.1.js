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

const 软件包 = {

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

	static 软件包 = 软件包;

	/**
	 * 获取最新版本路径
	 */
	static 获取最新版本路径(名称) {

		const 包名 = 软件包[名称];

		if (!包名) {

			throw new Error(
				`找不到模块：${名称}`
			);

		}

		return 包名.versions[包名.latest];

	}

	/**
	 * 获取指定版本
	 */
	static version(
		名称,
		version
	) {

		const 包名 = 软件包[名称];

		if (!包包) {

			throw new Error(
				`找不到模块：${名称}`
			);

		}

		return 包名.versions[version];

	}

	/**
	 * 动态导入最新版
	 */
	static async 导入(名称) {

		return await import(
			Tool.获取最新版本路径(名称)
		);

	}

	/**
	 * 动态导入指定版本
	 */
	static async 导入版本(
		名称,
		version
	) {

		return await import(
			Tool.version(
				名称,
				version
			)
		);

	}

	/**
	 * 打印注册表
	 */
	static list() {

		return Object.keys(
			软件包
		);

	}

}

export default Tool;