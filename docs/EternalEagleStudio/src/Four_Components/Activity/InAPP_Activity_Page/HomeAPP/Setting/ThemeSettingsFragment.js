'use strict';




/** 
document.addEventListener('click', (上下文) => {
  alert("是谁被点了？" + 上下文.target.tagName);
  console.log("是谁被点了？", 上下文.target.tagName); 
});
**/

// 皮肤选择器

const 皮肤盒子 = document.getElementById('皮肤');
const 皮肤集合 = 皮肤盒子.querySelectorAll('input[name="皮肤"]');

皮肤集合.forEach((皮肤) => {
  let 样式;
  
  样式 = localStorage.getItem('样式') || 'system';
  document.documentElement.dataset.theme = 样式;
  
  const 单选框 = 皮肤;
  if (单选框.value == 样式) {
	  单选框.checked = true;
  }
  
  // 处理每个元素
  皮肤.addEventListener('change', (上下文) => {
	样式 = 上下文.target.value;
	
	alert(样式);
	
	switch (样式) {
	  case 'light':
	  case 'dark':
		  localStorage.setItem('样式', 样式);
		  document.documentElement.dataset.theme = 样式;
		  break;
		  
	  default:
 		 localStorage.removeItem('样式')
		  document.documentElement.removeAttribute('data-theme');
		  document.documentElement.style.removeProperty('--背景色');
	}
  });
});




// 文字大小选择器

const 文字大小集合 = document.getElementById('字体大小下拉框');

文字大小集合.addEventListener('change', (上下文) => {
  let 字体大小 = 上下文.target.value;
  alert(字体大小);
});





const root = document.documentElement;
const body = document.body;


/* ---------- 2. 代码编辑器 ---------- */
const editor = document.querySelector('#css-editor');
const applyBtn = document.querySelector('#apply-css');

function applyCssText(text) {
  text.split(';').forEach(item => {
	const i = item.indexOf(':');
	if (i < 0) return;
	const name = item.slice(0, i).trim();
	const value = item.slice(i + 1).trim();
	if (!name.startsWith('--') || !value) return;

	// 颜色类继承变量设 html 即可；布局类 inherits:false 必须两个都设
	root.style.setProperty(name, value);
	body.style.setProperty(name, value);
  });
}

applyBtn?.addEventListener('click', () => {
  applyCssText(editor.value);
});

/* ---------- 3. 控制台（受限解析，不用 eval） ---------- */
const consoleInput = document.querySelector('#console-input');
const consoleOutput = document.querySelector('#console-output');

function log(msg) {
  consoleOutput.textContent += `${msg}\n`;
}

function runCommand(raw) {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  if (!cmd) return;

  switch (cmd) {
	case 'set': {
	  const [name, ...rest] = args;
	  if (!name?.startsWith('--')) return log('用法：set --变量名 值');
	  const value = rest.join(' ');
	  root.style.setProperty(name, value);
	  body.style.setProperty(name, value);
	  return log(`已设置 ${name} = ${value}`);
	}
	case 'get': {
	  const name = args[0];
	  if (!name?.startsWith('--')) return log('用法：get --变量名');
	  const v = getComputedStyle(root).getPropertyValue(name).trim();
	  return log(`${name} = ${v || '(空)'}`);
	}
	case 'reset': {
	  const name = args[0];
	  if (!name?.startsWith('--')) return log('用法：reset --变量名');
	  root.style.removeProperty(name);
	  body.style.removeProperty(name);
	  return log(`已重置 ${name}`);
	}
	case 'theme': {
	  if (!['light', 'dark', 'system'].includes(args[0])) {
		return log('用法：theme light|dark|system');
	  }
	  applyTheme(args[0]);
	  return log(`主题切换为 ${args[0]}`);
	}
	case 'help':
	  return log('可用命令：set / get / reset / theme / help');
	default:
	  return log(`未知命令：${cmd}，输入 help 查看`);
  }
}

consoleInput?.addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const raw = consoleInput.value;
  log(`> ${raw}`);
  runCommand(raw);
  consoleInput.value = '';
});