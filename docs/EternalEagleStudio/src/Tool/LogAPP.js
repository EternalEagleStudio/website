'use strict';

alert("LogAPP.js 已加载");

// 导入 转义.js 来转义内容
import 转义 from './Escaping.js';

//日志输入输出

/**
 * 由 HTML 文件调用，最终输出到独立的 Div 方框里展示日志。
 * @param {对象} 由LogAPP 的解释器动态解释输入的内容
 * @param {标签} 
 * @param {内容} 
 * @param {位置} 
 * @returns 在 HTML 指定的 地方 创建 Div 方框层示日志
 */



const 水平代码 = {
	'DeBug' : 'd',
	'Info' : 'i',
	'Tip' : 't',
	'Verbose' : 'v',
	'Warn' : 'w',
	'Error' : 'e',
	'Fatal' : 'f',
	'Success' : 's'
};

const 级别颜色 = {
	d:'#8a93a6', 
	v:'#4a90d9', 
	i:'#3fb950', 
	t:'#2bb3b3',
	w:'#d29922', 
	e:'#f85149', 
	f:'#b62324', 
	s:'#56d364' 
};

function 标签(水平代码) {
	switch (水平代码) {
		case "d": return "调试信息";
		case "i": return "普通信息";
		case "w": return "警告信息";
		case "e": return "错误信息";
		case "t": return "提示信息";
		case "s": return "成功信息";
		case "v": return "详细信息";
		case "f": return "致命信息";
		default:  return 水平代码;
	}
	
	
	/**
	switch (expression) {
		case value1:
			// 代码
			break;
		default:
			// 默认代码
	}
	**/
};





class LogAPP {
	static #已初始化 = false;
	static #当前格式 = 'TXT';
	static #缓冲 = [];            // 未 init 时先囤，init 后补写
	
	// 禁止 new LogAPP() 
	constructor() { throw new TypeError('不允许实例化 LogAPP'); }   // 等价 Java 私有构造
	
	static log(标签, ...参数) {
		console.log(`[${标签}]`, ...参数);
	}
	
	/** 
	constructor(parameters) {
		// 构造函数
		
	}
	
	methodName() {
		// 方法体
		
	}
	**/
	
}



/**
 * 由 LogAPP.js文件 里的 LogAPP私有 调用，用于定义 LogAPP的各具体子类名。
 * 调用[Use] ：
 * @param LogAPP.子类名(标签[Tag], 内容[], ...参数[...args]);
 * 
 * /n
 * 
 * 解析 ：
 * @param 第一位置 ：标签[Tag]
 * @param 第二位置 ： 内容[]
 * @param 第三位置 ：...参数[...args]
 * 
 * /n
 * 
 * ...参数[...args] ：
 * @param {文字颜色} 默认 black
 * @param {边框颜色} 默认 yellow
 * @param {边框背景颜色} 默认 white
 * @param {位置} 默认 [left top(左上↖️角)]
 * 
 * /n
 * 
 * @returns 由 具体子类名 调用 渲染(标签, 内容, 文字颜色, 边框颜色, 边框背景颜色, 位置) ; 并传递数值。
 */

export default new Proxy(LogAPP, {
	
	get(目标, 子类名, 接收者) {
		
		// 1. 如果访问的是已经存在的静态方法（比如以后加了 init、clear 等），直接返回    
		if (子类名 in 目标) {
			return Reflect.get(目标, 子类名, 接收者); 
		}
		
		/**
		* 2. 子类名 不得也不应该转义！ (子类名 绝对等于 子类名)
		* 且 子类名 要绝对等于已有的 类名属性。
		**/
		const 支持的级别 = Object.values(水平代码); // ['d','i','t','v','w','e','f','s']
		
		if (typeof 子类名 === 'string' && 支持的级别.includes(子类名)) {
			// 代码块
			
			/** 
			 * 这一行，就是新建函数。
			 * return (...args) => {
			 *     return 目标.log(目标, 子类名, ...参数)
			 * }
			 * (...args) => {}  是 JS 语法，作用就是：当场创建一个函数对象。
			**/
			return function (标签 = 'Tag', 内容 = '', ...参数) {
				// 1. 拿到级别（闭包）
				const 水平 = 子类名;                     // "i" / "w" / "e"...
				
				const 最终内容 = 转义(内容);
				内容 = 最终内容;
				
				// 2. 从 ...参数 里按顺序取出可选参数
				// 参数顺序约定：文字颜色, 边框颜色, 边框背景颜色, 位置
				const 文字颜色     = 参数[0];
				const 边框颜色     = 参数[1];
				const 边框背景颜色 = 参数[2];
				const 位置         = 参数[3] || '居中';
				
				// 3. 处理默认值
				const 最终文字颜色 = 文字颜色 || 级别颜色[水平] || 'black';
				const 最终边框颜色 = 边框颜色 || 级别颜色[水平] || 'yellow';
				const 最终背景颜色 = 边框背景颜色 || 'white';
				
				// 4. 调用渲染
				渲染(标签, 内容, 最终文字颜色, 最终边框颜色, 最终背景颜色, 位置);
				
				// 5. 控制台输出
				console.log(`[${水平.toUpperCase()}] [${标签}]`, 最终内容);
			};
		}
		// 3. 其他未知属性
		console.warn(`LogAPP 不支持方法：${String(子类名)}`);
		alert(`LogAPP 不支持方法：${String(子类名)}`);
		return undefined;
	}
});




/**
 * 由 LogAPP.js文件 里的 具体子方法类名 调用，最终输出到独立的 Div 方框里展示日志。
 * 参数 ：
 * @param {标签} 默认 Tag
 * @param {内容} 默认 Null
 * @param {文字颜色} 默认 black
 * @param {边框颜色} 默认 yellow
 * @param {边框背景颜色} 默认 white
 * @param {位置} 默认 [left top(左上↖️角)], 可自定义{top,(right 或者 left)}的距离
 * @returns 在 HTML 指定的 地方 创建 Div 方框层并展示日志
 */

let 已创建 = false;

const 位置表 = {
	'left top'     : 'top: 0; left: 0;',
	'left bottom'  : 'top: 255px; left: 0;',
	'right top'    : 'top: 0; left: 255px;',
	'right bottom' : 'top: 255px; left: 255px;',
	
	// 四角
	'左上'  : 'top: 1rem; left: 1rem;',
	'右上'  : 'top: 1rem; right: 1rem;',
	'左下'  : 'bottom: 1rem; left: 1rem;',
	'右下'  : 'bottom: 1rem; right: 1rem;',
	
	// 居中
	'居中'  : 'top: 50%; left: 50%; transform: translate(-50%, -50%);',
	'顶部'  : 'top: 1rem; left: 50%; transform: translateX(-50%);',
	'底部'  : 'bottom: 1rem; left: 50%; transform: translateX(-50%);',
	'左侧'  : 'top: 50%; left: 1rem; transform: translateY(-50%);',
	'右侧'  : 'top: 50%; right: 1rem; transform: translateY(-50%);',
};
	
function 渲染(标签 = 'Tag', 内容 = 'Null', 文字颜色 = "black", 边框颜色 = "yellow", 边框背景颜色 = "white", 位置 = 'left top') {
	// 函数体
	
	const 定位样式 = (位置 in 位置表) ? 位置表[位置] : 位置;
	
	// 如果没有创建，则尝试创建
	if (已创建 == false) {
		// 代码块
		try {
			// 可能出错的代码
			function 创建(标签, 内容, 文字颜色, 边框颜色, 边框背景颜色, 位置) {
				// 函数体
				
				let 日志输出框 = document.createElement('div');
				日志输出框.setAttribute('id', '日志输出框');
				日志输出框.textContent = 内容;
				// 日志输出框.style.color = 文字颜色;
				
				// 使用模板字符串设置样式
				日志输出框.style.cssText = `
					color: ${文字颜色};
					border: 2px solid ${边框颜色};
					background-color: ${边框背景颜色};
					position: fixed;
					${定位样式}
					padding: 10px;
					z-index: 9999;
				`;
				document.body.appendChild(日志输出框);
				
				// 后面再确定已创建
				已创建 = true;
			}
			// 再调 创建() 函数
			创建(标签, 内容, 文字颜色, 边框颜色, 边框背景颜色, 位置);
		} catch (错误) {
			// 错误处理
			alert("LogAPP 的 UI 出现错误");
			throw new Error('LogAPP 的 UI 出现错误');
		}
	}
	
	else {
		// 代码块
		function 更新(标签, 内容, 文字颜色, 边框颜色, 边框背景颜色, 位置) {
			// 函数体
			document.getElementById('日志输出框').textContent = 内容;
			document.getElementById('日志输出框').style.color = 文字颜色;
			document.getElementById('日志输出框').style.borderColor = 边框颜色;
			document.getElementById('日志输出框').style.backgroundColor = 边框背景颜色;
		}
		
		// 再调 更新() 函数
		更新(标签, 内容, 文字颜色, 边框颜色, 边框背景颜色, 位置);
	}
}

//left top