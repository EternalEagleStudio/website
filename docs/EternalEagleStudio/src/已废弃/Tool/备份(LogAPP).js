'use strict';

alert("转义.js 已加载");

//日志输入输出

/**
 * 由 HTML 文件调用，最终输出到独立的 Div 方框里展示日志。
 * @param {对象} 由LogAPP 的解释器动态解释输入的内容
 * @param {标签} 
 * @param {内容} 
 * @param {位置} 
 * @returns 在 HTML 指定的 地方 创建 Div 方框层示日志
 */


/* ============ 1. LogLevel：必须定义在 class 之前（静态块会立刻读它） ============ */
const LogLevel = Object.freeze({
  DEBUG:'d', VERBOSE:'v', INFO:'i', TIP:'t',
  WARN:'w', ERROR:'e', FATAL:'f', SUCCESS:'s'
});
const 级别描述 = { d:'调试', v:'详细', i:'信息', t:'提示', w:'警告', e:'错误', f:'致命', s:'成功' };
const 级别颜色 = { d:'#8a93a6', v:'#4a90d9', i:'#3fb950', t:'#2bb3b3',
				   w:'#d29922', e:'#f85149', f:'#b62324', s:'#56d364' };

/* ============ 2. 工具函数 ============ */
function 转义(文本) {
  return String(文本).replace(/[&<>"']/g, c =>
	({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
}
function 序列化(项, 已见 = new WeakSet()) {
  if (项 === null || 项 === undefined) return String(项);
  if (typeof 项 === 'bigint') return 项.toString() + 'n';
  if (typeof 项 === 'symbol') return String(项.description);
  if (typeof 项 === 'function') return '[Function ' + (项.name || 'anonymous') + ']';
  if (项 instanceof Error) return (项.stack || (项.name + ': ' + 项.message));
  if (项 instanceof Date) return 项.toISOString();
  if (项 instanceof RegExp) return String(项);
  if (typeof 项 === 'object') {
	if (已见.has(项)) return '[Circular]';
	已见.add(项);
	try { return JSON.stringify(项, (k, v) =>
			(typeof v === 'object' && v !== null && 已见.has(v)) ? '[Circular]'
		  : (typeof v === 'bigint' ? v.toString() + 'n'
		  : (typeof v === 'function' ? '[Function]' : v))); }
	catch (e) { return '[Unserializable: ' + e.message + ']'; }
  }
  return String(项);
}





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

function 标签(水平代码) = {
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
	
	constructor() { throw new TypeError('不允许实例化 LogAPP'); }   // 等价 Java 私有构造
	
	/* --- 对应 Java: public static String getFormat() / setFormat() --- */
	static get 当前格式() { return LogAPP.#当前格式; }
	static 设置格式(名) {
		LogAPP.#当前格式 = String(名).toUpperCase();      // freeze 也管不到 #私有槽位
		LogAPP.#打印('—— 输出格式已切换为 ' + LogAPP.#当前格式 + ' ——');
	}
	
	/* --- 对应 Java: public static void log(String levelCode, String tag, Object first, Object... rest) --- */
	static log(级别码, 标签, 首个 = null, ...其余) {
		const { 消息, scope } = LogAPP.#解析参数(首个, 其余);
		const 记录 = { 时间: new Date(), 级别: 级别码 in 级别描述 ? 级别码 : 'd', 标签, 消息, scope };
		if (!LogAPP.#已初始化) { LogAPP.#缓冲.push(记录); }
		LogAPP.#渲染(记录);
	}
	
	/* --- 对应 Java: LogParamResolver（Error 走堆栈、第一个空闲字符串当 scope） --- */
	static #解析参数(首个, 其余) {
		const 片段 = [];
		let scope = null;
		if (首个 instanceof Error) 片段.push(序列化(首个));
		else if (首个 !== null && 首个 !== undefined) 片段.push(序列化(首个));
		for (const 项 of 其余) {
			const 像scope = 片段.length > 0 && typeof 项 === 'string' && /^[A-Za-z_][\w.\-]*$/.test(项);
			if (scope === null && 像scope) { scope = 项; continue; }
			片段.push(序列化(项));
		}
		return { 消息: 片段.join(' '), scope: scope || 'default' };
	}
	
	static #格式化(记录) {
		const 时 = 记录.时间.toISOString();
		if (LogAPP.#当前格式 === 'JSON') {
			return JSON.stringify({ 
				年:记录.时间.getFullYear(), 月:记录.时间.getMonth()+1,
				日:记录.时间.getDate(), 时:记录.时间.getHours(), 分:记录.时间.getMinutes(),
				秒:记录.时间.getSeconds(), 毫秒:记录.时间.getMilliseconds(),
				级别:记录.级别, 级别描述:级别描述[记录.级别], 标签:记录.标签,
				消息:记录.消息, scope:记录.scope 
			});
		}
		
		return '[' + 时 + '][' + 记录.级别 + '/' + 级别描述[记录.级别] + ']['
		 + 记录.标签 + '][' + 记录.scope + '] ' + 记录.消息;
	}
	
	static #渲染(记录) {
		const box = document.getElementById('log-box');
		const 行 = document.createElement('div');
		行.className = 'row';
		const 全 = LogAPP.#格式化(记录);
		const 短 = LogAPP.#当前格式 === 'JSON' ? 记录.消息 : 全.slice(全.indexOf('] ', 30) + 2);
		行.innerHTML =
			'<span class="t">' + 转义(记录.时间.toLocaleTimeString('zh-CN', { hour12:false })) + '.' +
				String(记录.时间.getMilliseconds()).padStart(3,'0') + '</span>' +
			'<span class="lv" style="color:' + 级别颜色[记录.级别] + '">' + 级别描述[记录.级别] + '</span>' +
			'<span class="tag">' + 转义(记录.标签) + '</span>' +
			'<span class="msg">' + 转义(短) +
				(记录.消息.length > 60 ? ' <span class="fold">展开</span>' : '') + '</span>' +
			'<span class="sc">' + 转义(记录.scope) + '</span>';
			box.appendChild(行);
			box.scrollTop = box.scrollHeight;
	}
	
	static #打印(文本) { LogAPP.log('t', 'System', 文本); }
	
	/* --- 静态初始化块：等价 Java 的 static { ... }，class 定义完立即执行一次 --- */
	static {
		// ① 动态生成 8 个短名门面 + 8 个长名别名（避免手写 16 个方法）
		for (const [名称, 码] of Object.entries(LogLevel)) {
			LogAPP[码] = (标签, 首个, ...r) => LogAPP.log(码, 标签, 首个, ...r);
			LogAPP[名称.toLowerCase()] = LogAPP[码];
		}
	// ② 需要读写 #私有槽位的方法，必须在类体内定义（静态块就是类体）
	LogAPP.初始化 = function () {
		LogAPP.#已初始化 = true;
		const n = LogAPP.#缓冲.length;
		for (const 记录 of LogAPP.#缓冲) LogAPP.#渲染(记录);   // 补写囤积的日志
		LogAPP.#缓冲.length = 0;
		LogAPP.#打印('初始化完成，补写缓冲日志 ' + n + ' 条；当前格式 ' + LogAPP.#当前格式);
	};
	// ③ 最后才 freeze —— 顺序错了，上面两行会静默失败/抛错
	Object.freeze(LogAPP);
	
	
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



export default new Proxy(LogAPP, {
	
	get(目标, 参数) {
		if (
			typeof 参数 === "string"
		) {
			// 代码块
			
			return (...参数) =>
				target.log(目标, ...参数);
		}
		
		return 目标[参数];
	}
});

//参数解析器(…参数) 