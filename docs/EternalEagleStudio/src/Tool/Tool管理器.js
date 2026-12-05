'use strict';

/**
 * Tool管理器.js
 * 与「Tool管理器.html」配套使用。
 * 职责：
 *   1. 请求用户授权与 Tool.js 同级的目录（读写权限）
 *   2. 读取 / 解析 / 渲染 / 编辑 软件包.js
 *   3. 扫描 npm 子目录，自动识别包名与版本（支持 @scope 作用域包）
 *   4. 保存回 软件包.js，或导出 软件包.json
 *   5. 调用 Tool.js 做自检
 */

import Tool from './Tool.js';
import { 软件包 as 默认软件包 } from './软件包.js';

/* ================= 状态 ================= */

let 目录句柄 = null;
let 注册表 = 深拷贝(默认软件包);

/* ================= 小工具 ================= */

const 元素 = id => document.getElementById(id);

function 深拷贝(值) {
	return JSON.parse(JSON.stringify(值));
}

function 日志(内容) {
	const 区 = 元素('日志');
	区.style.display = 'block';
	区.textContent += 内容 + '\n';
	区.scrollTop = 区.scrollHeight;
}

function 弹框(内容) {
	alert(内容);
}

function 询问(提示文字, 默认值) {
	const 值 = prompt(提示文字, 默认值 || '');
	return 值 == null ? null : 值.trim();
}

/* ============ 解析 / 生成 软件包.js ============ */

function 解析软件包源(源码) {
	const 定位 = 源码.search(/软件包\s*=\s*\{/);
	if (定位 < 0) throw new Error('源码中未找到「软件包 = { ... }」声明');
	const 起始 = 源码.indexOf('{', 定位);

	let 深度 = 0;
	let 结束 = -1;
	let 在字符串内 = false;
	let 引号 = '';
	let 转义中 = false;

	for (let i = 起始; i < 源码.length; i++) {
		const 字 = 源码[i];
		if (转义中) { 转义中 = false; continue; }
		if (在字符串内) {
			if (字 === '\\') 转义中 = true;
			else if (字 === 引号) 在字符串内 = false;
			continue;
		}
		if (字 === '"' || 字 === "'" || 字 === '`') { 在字符串内 = true; 引号 = 字; continue; }
		if (字 === '{') 深度++;
		else if (字 === '}') {
			深度--;
			if (深度 === 0) { 结束 = i; break; }
		}
	}
	if (结束 < 0) throw new Error('花括号不匹配，无法提取对象字面量');

	const 字面量 = 源码.slice(起始, 结束 + 1);
	const 对象 = new Function('return (' + 字面量 + ')')();

	for (const 名 in 对象) {
		const 条目 = 对象[名];
		if (!条目 || typeof 条目 !== 'object') throw new Error(`包 ${名} 的结构不合法`);
		if (!条目.versions || typeof 条目.versions !== 'object') throw new Error(`包 ${名} 缺少 versions`);
		if (!条目.latest) 条目.latest = Object.keys(条目.versions).pop() || '';
	}
	return 对象;
}

function 生成软件包源(数据) {
	const 行 = [
		'// 软件包.js',
		'// 本文件由「Tool管理器.html」生成，可手动编辑',
		'// 结构：{ 包名: { latest: "x.y.z", versions: { "x.y.z": "路径" } } }',
		'',
		'export const 软件包 = {'
	];
	const 包名们 = Object.keys(数据);
	包名们.forEach((名, 序号) => {
		const 条目 = 数据[名];
		行.push(`\t${JSON.stringify(名)}: {`);
		行.push(`\t\tlatest: ${JSON.stringify(条目.latest || '')},`);
		行.push(`\t\tversions: {`);
		const 版本们 = Object.keys(条目.versions);
		版本们.forEach((版, i) => {
			const 逗号 = i < 版本们.length - 1 ? ',' : '';
			行.push(`\t\t\t${JSON.stringify(版)}: ${JSON.stringify(条目.versions[版])}${逗号}`);
		});
		行.push(`\t\t}`);
		行.push(`\t}${序号 < 包名们.length - 1 ? ',' : ''}`);
	});
	行.push('};', '');
	return 行.join('\n');
}

/* ============ 加载 / 保存 ============ */

async function 读取目录下文件(文件名) {
	const 文件句柄 = await 目录句柄.getFileHandle(文件名);
	const 文件 = await 文件句柄.getFile();
	return await 文件.text();
}

async function 加载注册表() {
	if (!目录句柄) { 弹框('请先选择 Tool 目录'); return; }
	try {
		const 源码 = await 读取目录下文件('软件包.js');
		注册表 = 解析软件包源(源码);
		日志(`✅ 已读取 软件包.js（共 ${Object.keys(注册表).length} 个包）`);
	} catch (错误) {
		if (错误.name === 'NotFoundError') {
			日志('⚠ 目录中不存在 软件包.js，已使用内置默认值');
			注册表 = 深拷贝(默认软件包);
		} else {
			日志(`⚠ 读取 软件包.js 失败：${错误.message}`);
		}
	}
	渲染表格();
}

async function 保存为JS() {
	if (!目录句柄) { 弹框('请先选择 Tool 目录'); return; }
	const 源码 = 生成软件包源(注册表);
	const 文件句柄 = await 目录句柄.getFileHandle('软件包.js', { create: true });
	const 写入器 = await 文件句柄.createWritable();
	await 写入器.write(源码);
	await 写入器.close();
	日志(`✅ 已写入 ${目录句柄.name}/软件包.js`);
	弹框('已保存到与 Tool.js 同级的 软件包.js');
}

function 导出为JSON() {
	const 内容 = JSON.stringify(注册表, null, 2);
	const 块 = new Blob([内容], { type: 'application/json' });
	const 地址 = URL.createObjectURL(块);
	const 链 = document.createElement('a');
	链.href = 地址;
	链.download = '软件包.json';
	document.body.appendChild(链);
	链.click();
	链.remove();
	setTimeout(() => URL.revokeObjectURL(地址), 1000);
	日志('⬇ 已开始下载 软件包.json');
}

function 自检() {
	日志('🧪 开始 Tool 自检…');
	try {
		const 包名们 = Tool.list();
		日志('   Tool.list() → ' + JSON.stringify(包名们));
		for (const 名 of 包名们) {
			try {
				const 最新 = Tool.获取最新版本路径(名);
				const 全部版 = Tool.版本列表(名);
				日志(`   • ${名}  latest=${最新}  共 ${全部版.length} 个版本`);
			} catch (错误) {
				日志(`   • ${名}  ⚠ ${错误.message}`);
			}
		}
		日志('🧪 自检完成');
	} catch (错误) {
		日志('🧪 自检失败：' + 错误.message);
	}
}

/* ============ 目录扫描与版本解析（核心更新区） ============ */

// 比较两个语义化版本号
function 比较版本号(v1, v2) {
	const p1 = String(v1).split('.').map(Number);
	const p2 = String(v2).split('.').map(Number);
	for (let i = 0; i < Math.max(p1.length, p2.length); i++) {
		const n1 = p1[i] || 0;
		const n2 = p2[i] || 0;
		if (n1 > n2) return 1;
		if (n1 < n2) return -1;
	}
	return 0;
}

// 解析普通文件夹名（如 mermaid@12.1.0 或 highlight.js-11.12.0）
function 解析普通文件夹名(名) {
	// 尝试按 @ 分割（如 mermaid@12.1.0）
	if (名.includes('@')) {
		const idx = 名.lastIndexOf('@');
		return { 包名: 名.slice(0, idx), 版本: 名.slice(idx + 1) };
	}
	
	// 尝试按 - 分割（如 highlight.js-11.12.0）
	const 版本正则 = /-(\d+\.\d+\.\d+(?:-[a-zA-Z0-9.]+)?)$/;
	const 匹配 = 名.match(版本正则);
	if (匹配) {
		const 版本 = 匹配[1];
		const 包名 = 名.slice(0, 名.length - 版本.length - 1);
		if (包名) return { 包名, 版本 };
	}
	
	return null;
}

// 写入注册表的通用逻辑
let 新增包数 = 0;
let 新增版本数 = 0;
function 记录包(包名, 版本, 路径) {
	if (!注册表[包名]) {
		注册表[包名] = { latest: 版本, versions: {} };
		新增包数++;
	}
	if (!注册表[包名].versions[版本]) {
		注册表[包名].versions[版本] = 路径;
		新增版本数++;
		if (!注册表[包名].latest || 比较版本号(版本, 注册表[包名].latest) > 0) {
			注册表[包名].latest = 版本;
		}
	}
}

async function 扫描Npm目录() {
	if (!目录句柄) return;
	const 目录名 = 询问('要扫描的子目录名（默认 npm）：', 'npm');
	if (!目录名) return;

	const btn = 元素('扫描npm按钮');
	btn.disabled = true;
	日志(`🔍 开始扫描 ${目录名} 目录…`);
	新增包数 = 0;
	新增版本数 = 0;

	try {
		const npm句柄 = await 目录句柄.getDirectoryHandle(目录名);

		for await (const [名, 句柄] of npm句柄.entries()) {
			if (句柄.kind !== 'directory') continue;

			if (名.startsWith('@')) {
				// 👉 处理作用域包（如 @highlightjs 文件夹）
				for await (const [子名, 子句柄] of 句柄.entries()) {
					if (子句柄.kind !== 'directory') continue;
					
					const 解析 = 解析普通文件夹名(子名); // 解析 cdn-assets@11.12.0
					if (!解析) {
						日志(`   ⚠ 跳过无法识别的子文件夹：${名}/${子名}`);
						continue;
					}
					
					const 完整包名 = `${名}/${解析.包名}`; // @highlightjs/cdn-assets
					const 版本 = 解析.版本;
					// 拼接标准 URL 路径，带有实际的嵌套层级
					const 路径 = `/${目录句柄.name}/${目录名}/${名}/${子名}/index.js`;
					
					记录包(完整包名, 版本, 路径);
				}
			} else {
				// 👉 处理普通包（如 mermaid@12.1.0 文件夹）
				const 解析 = 解析普通文件夹名(名);
				if (!解析) {
					日志(`   ⚠ 跳过无法识别的文件夹：${名}`);
					continue;
				}
				const 路径 = `/${目录句柄.name}/${目录名}/${名}/index.js`;
				记录包(解析.包名, 解析.版本, 路径);
			}
		}

		日志(`✅ 扫描完成。新增 ${新增包数} 个包，新增 ${新增版本数} 个版本。`);
		渲染表格();

	} catch (错误) {
		if (错误.name === 'NotFoundError') {
			弹框(`目录 ${目录名} 不存在，请确认`);
		} else {
			弹框('扫描失败：' + 错误.message);
		}
	} finally {
		btn.disabled = false;
	}
}

/* ============ 渲染表格 ============ */

function 渲染表格() {
	const 区 = 元素('表格区');
	区.innerHTML = '';

	const 包名们 = Object.keys(注册表);
	if (包名们.length === 0) {
		区.innerHTML = '<div class="空提示">注册表为空，点「添加包」开始</div>';
		return;
	}

	const 表 = document.createElement('table');

	// —— 表头 ——
	const 表头 = document.createElement('thead');
	const 表头行 = document.createElement('tr');
	['包名', '版本 / 路径', 'latest', '操作'].forEach(文本 => {
		const 格 = document.createElement('th');
		格.textContent = 文本;
		表头行.appendChild(格);
	});
	表头.appendChild(表头行);
	表.appendChild(表头);

	// —— 表体 ——
	const 表体 = document.createElement('tbody');
	表体.addEventListener('click', 处理表格点击);
	表体.addEventListener('input', 处理表格输入);
	表体.addEventListener('change', 处理表格输入);

	for (const 名 of 包名们) {
		const 条目 = 注册表[名];
		// 自动对版本号降序排序
		const 版本们 = Object.keys(条目.versions).sort((a, b) => 比较版本号(b, a));
		const 行 = document.createElement('tr');

		// 包名
		const 包名格 = document.createElement('td');
		const 包名显示 = document.createElement('div');
		包名显示.className = '包名';
		包名显示.textContent = 名;
		包名格.appendChild(包名显示);
		const 计数 = document.createElement('div');
		计数.className = '迷你';
		计数.textContent = 版本们.length + ' 个版本';
		包名格.appendChild(计数);
		行.appendChild(包名格);

		// 版本 / 路径
		const 版本格 = document.createElement('td');
		if (版本们.length === 0) {
			const 空 = document.createElement('span');
			空.className = '迷你';
			空.textContent = '（暂无版本）';
			版本格.appendChild(空);
		}
		for (const 版 of 版本们) {
			const 版行 = document.createElement('div');
			版行.className = '版本行';

			const 版号 = document.createElement('span');
			版号.className = '版本号';
			版号.textContent = 版;
			版行.appendChild(版号);

			const 路径框 = document.createElement('input');
			路径框.type = 'text';
			路径框.value = 条目.versions[版];
			路径框.dataset.动作 = '改路径';
			路径框.dataset.包 = 名;
			路径框.dataset.版本 = 版;
			版行.appendChild(路径框);

			const 删版本钮 = document.createElement('button');
			删版本钮.type = 'button';
			删版本钮.className = '小按钮 危险按钮';
			删版本钮.textContent = '🗑';
			删版本钮.dataset.动作 = '删版本';
			删版本钮.dataset.包 = 名;
			删版本钮.dataset.版本 = 版;
			版行.appendChild(删版本钮);

			版本格.appendChild(版行);
		}
		const 加版本钮 = document.createElement('button');
		加版本钮.type = 'button';
		加版本钮.className = '小按钮 次要按钮';
		加版本钮.style.marginTop = '6px';
		加版本钮.textContent = '➕ 添加版本';
		加版本钮.dataset.动作 = '加版本';
		加版本钮.dataset.包 = 名;
		版本格.appendChild(加版本钮);
		行.appendChild(版本格);

		// latest
		const 最新格 = document.createElement('td');
		const 下拉 = document.createElement('select');
		下拉.dataset.动作 = '改最新';
		下拉.dataset.包 = 名;
		下拉.style.cssText = 'padding:4px 6px;border:1px solid #d0d7de;border-radius:4px;';
		for (const 版 of 版本们) {
			const 项 = document.createElement('option');
			项.value = 版;
			项.textContent = 版;
			if (版 === 条目.latest) 项.selected = true;
			下拉.appendChild(项);
		}
		最新格.appendChild(下拉);
		行.appendChild(最新格);

		// 操作
		const 操作格 = document.createElement('td');
		const 操作盒 = document.createElement('div');
		操作盒.style.cssText = 'display:flex;flex-direction:column;gap:5px;';

		const 查最新钮 = document.createElement('button');
		查最新钮.type = 'button';
		查最新钮.className = '小按钮 次要按钮';
		查最新钮.textContent = '🌐 查 npm 最新';
		查最新钮.dataset.动作 = '查最新';
		查最新钮.dataset.包 = 名;
		操作盒.appendChild(查最新钮);

		const 删包钮 = document.createElement('button');
		删包钮.type = 'button';
		删包钮.className = '小按钮 危险按钮';
		删包钮.textContent = '🗑 删除整包';
		删包钮.dataset.动作 = '删包';
		删包钮.dataset.包 = 名;
		操作盒.appendChild(删包钮);

		操作格.appendChild(操作盒);
		行.appendChild(操作格);

		表体.appendChild(行);
	}

	表.appendChild(表体);
	区.appendChild(表);
}

/* ============ 事件处理 ============ */

// 获取默认路径的函数（支持作用域包）
function 获取默认路径(名, 版) {
	if (名.startsWith('@')) {
		// 作用域包：如 @highlightjs/cdn-assets@11.12.0
		return `/Tool/npm/${名}@${版}/index.js`;
	}
	const 是纯小写 = 名 === 名.toLowerCase();
	return 是纯小写 ? `/Tool/npm/${名}@${版}/index.js` : `/Tool/${名}.js`;
}

async function 处理表格点击(事件) {
	const 按钮 = 事件.target.closest('button[data-动作]');
	if (!按钮) return;

	const 动作 = 按钮.dataset.动作;
	const 名 = 按钮.dataset.包;
	const 版 = 按钮.dataset.版本;

	if (动作 === '删版本') {
		if (!confirm(`删除 ${名}@${版}？`)) return;
		delete 注册表[名].versions[版];
		if (注册表[名].latest === 版) {
			const 剩余 = Object.keys(注册表[名].versions).sort((a,b)=>比较版本号(b,a));
			注册表[名].latest = 剩余.length ? 剩余[0] : '';
		}
		渲染表格();
		return;
	}

	if (动作 === '加版本') {
		const 新版本 = 询问(`为 ${名} 添加版本号：`, '');
		if (!新版本) return;
		if (注册表[名].versions[新版本]) { 弹框('该版本已存在'); return; }
		const 默认路径 = 注册表[名].versions[注册表[名].latest] || 获取默认路径(名, 新版本);
		const 路径 = 询问('文件路径：', 默认路径);
		if (路径 == null) return;
		注册表[名].versions[新版本] = 路径;
		if (!注册表[名].latest || 比较版本号(新版本, 注册表[名].latest) > 0) {
			注册表[名].latest = 新版本;
		}
		渲染表格();
		return;
	}

	if (动作 === '删包') {
		if (!confirm(`删除整个包 ${名}？`)) return;
		delete 注册表[名];
		渲染表格();
		return;
	}

	if (动作 === '查最新') {
		按钮.disabled = true;
		try {
			const 源 = 'https://registry.npmmirror.com';
			const 编码 = 名.startsWith('@')
				? 名.replace('/', '%2F')
				: encodeURIComponent(名);
			const 应答 = await fetch(`${源}/${编码}/latest`, {
				headers: { Accept: 'application/json' }
			});
			if (!应答.ok) throw new Error('HTTP ' + 应答.status);
			const 数据 = await 应答.json();
			const 最新版 = 数据.version;
			日志(`📡 ${名} 的 npm 最新版：${最新版}`);

			if (注册表[名].versions[最新版]) {
				弹框(`${名} 的最新版 ${最新版} 已在注册表中`);
			} else {
				const 默认路径 = 获取默认路径(名, 最新版);
				const 路径 = 询问(`发现新版本 ${最新版}，请确认登记路径：`, 默认路径);
				if (路径 != null) {
					注册表[名].versions[最新版] = 路径;
					注册表[名].latest = 最新版;
					渲染表格();
				}
			}
		} catch (错误) {
			弹框('查询失败：' + 错误.message);
		} finally {
			按钮.disabled = false;
		}
	}
}

function 处理表格输入(事件) {
	const 控件 = 事件.target.closest('[data-动作]');
	if (!控件) return;
	const 动作 = 控件.dataset.动作;
	const 名 = 控件.dataset.包;

	if (动作 === '改路径') {
		注册表[名].versions[控件.dataset.版本] = 控件.value;
	} else if (动作 === '改最新') {
		注册表[名].latest = 控件.value;
	}
}

/* ============ 事件绑定 ============ */

function 绑定事件() {

	元素('选择目录按钮').addEventListener('click', async () => {
		try {
			const 句柄 = await window.showDirectoryPicker({ mode: 'readwrite' });
			目录句柄 = 句柄;
			元素('目录状态').textContent = '当前目录：' + 句柄.name;
			['重新加载按钮', '添加包按钮', '保存JS按钮', '扫描npm按钮'].forEach(id => {
				元素(id).disabled = false;
			});
			await 加载注册表();
		} catch (错误) {
			if (错误.name !== 'AbortError') 弹框('选择目录失败：' + 错误.message);
		}
	});

	元素('重新加载按钮').addEventListener('click', async () => {
		try {
			await 加载注册表();
		} catch (错误) {
			弹框('加载失败：' + 错误.message);
		}
	});

	元素('扫描npm按钮').addEventListener('click', 扫描Npm目录);

	元素('自检按钮').addEventListener('click', 自检);

	元素('添加包按钮').addEventListener('click', () => {
		const 名 = 询问('新包名（如 mermaid 或 @highlightjs/cdn-assets）：');
		if (!名) return;
		if (注册表[名]) { 弹框('已存在同名包'); return; }
		const 版 = 询问('初始版本号：', '1.0.0');
		if (!版) return;
		const 默认路径 = 获取默认路径(名, 版);
		const 路径 = 询问('文件路径：', 默认路径);
		if (路径 == null) return;
		注册表[名] = { latest: 版, versions: { [版]: 路径 } };
		渲染表格();
	});

	元素('保存JS按钮').addEventListener('click', async () => {
		try {
			await 保存为JS();
		} catch (错误) {
			弹框('保存失败：' + 错误.message);
		}
	});

	元素('导出JSON按钮').addEventListener('click', 导出为JSON);
}

/* ============ 启动 ============ */

日志('已从 ./软件包.js 载入默认注册表；选择目录后可再从磁盘读取最新内容');
渲染表格();
绑定事件();