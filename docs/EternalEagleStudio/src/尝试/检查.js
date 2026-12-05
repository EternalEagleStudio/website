const fs = require('fs');
const path = require('path');

const 数据根目录 = './数据';
const 领域文件 = JSON.parse(fs.readFileSync('./领域.json', 'utf8'));
const 所有条目 = [];
const 错误报告 = [];

// 1. 收集所有标准子类
const 合法子类 = new Set();
领域文件.forEach(领域 => {
	if (领域.子类) 领域.子类.forEach(子 => 合法子类.add(子.id));
});

// 2. 遍历数据文件夹
function 遍历目录(当前路径) {
	const 文件们 = fs.readdirSync(当前路径);
	文件们.forEach(文件名 => {
		const 完整路径 = path.join(当前路径, 文件名);
		if (fs.statSync(完整路径).isDirectory()) {
			遍历目录(完整路径);
		} else if (文件名.endsWith('.json')) {
			try {
				const 数据 = JSON.parse(fs.readFileSync(完整路径, 'utf8'));
				数据.forEach(条目 => {
					条目._文件来源 = 完整路径;
					所有条目.push(条目);
				});
			} catch (e) {
				错误报告.push(`❌ JSON语法错误: ${完整路径}`);
			}
		}
	});
}
遍历目录(数据根目录);

// 3. 开始质检
const 所有ID = new Set();
所有条目.forEach(条目 => {
	const 错源 = `[${条目.id} @ ${条目._文件来源}]`;
	
	// 查重
	if (所有ID.has(条目.id)) 错误报告.push(`${错源} 存在重复 ID`);
	所有ID.add(条目.id);

	// 查子类合法性
	if (条目.子类 && !合法子类.has(条目.子类)) {
		错误报告.push(`${错源} 子类 "${条目.子类}" 在领域.json中不存在`);
	}

	// 查 msc三级 与 子类 匹配
	if (条目.msc三级 && 条目.子类 && !条目.msc三级.startsWith(条目.子类.substring(0,3))) {
		错误报告.push(`${错源} msc三级 "${条目.msc三级}" 与 子类 "${条目.子类}" 不匹配`);
	}
});

// 4. 查先修依赖
所有条目.forEach(条目 => {
	(条目.先修 || []).forEach(先修ID => {
		if (!所有ID.has(先修ID)) {
			错误报告.push(`❌ [${条目.id}] 的先修 "${先修ID}" 找不到对应条目`);
		}
	});
});

console.log(`共扫描 ${所有条目.length} 个条目。`);
if (错误报告.length === 0) {
	console.log("✅ 完美！没有发现任何格式和逻辑错误。");
} else {
	console.log(`发现 ${错误报告.length} 个错误：\n` + 错误报告.join('\n'));
}