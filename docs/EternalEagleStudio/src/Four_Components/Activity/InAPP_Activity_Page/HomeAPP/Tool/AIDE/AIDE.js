'use strict';

// 全局错误捕获，防白屏
window.onerror = function(msg, url, line) {
  alert("发生错误: " + msg + "\n行号: " + line);
  return false;
};

/* ============================================================
 * 1. 视图与路由
 * ============================================================ */
const views = ['view-home', 'view-templates', 'view-project-form', 'view-editor'];
const titleMap = { 'view-home': 'AIDE 编译器', 'view-templates': '模板', 'view-project-form': '新建工程', 'view-editor': '' };
const headerTitle = document.getElementById('header-title');
const btnBack = document.getElementById('btn-back');

function showView(id) {
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === id));
  headerTitle.textContent = titleMap[id] || '编辑代码';
  btnBack.style.visibility = (id === 'view-home') ? 'hidden' : 'visible';
  
  // 如果是切换到编辑器，必须让 CodeMirror 重新计算尺寸！
  if (id === 'view-editor' && window.cmInstance) {
	requestAnimationFrame(() => {
	  window.cmInstance.refresh();
	});
  }
}

btnBack.addEventListener('click', () => {
  const current = document.querySelector('.view.active').id;
  if (current === 'view-templates' || current === 'view-editor') showView('view-home');
  else if (current === 'view-project-form') showView('view-templates');
});
document.querySelector('[data-action="new-project"]').addEventListener('click', () => showView('view-templates'));

/* ============================================================
 * 2. 模板与表单交互
 * ============================================================ */
document.querySelectorAll('.template-card').forEach(card => {
  card.addEventListener('click', () => {
	document.getElementById('selected-template').value = card.dataset.template;
	document.getElementById('new-project-form').reset();
	document.querySelectorAll('.segment').forEach(btn => btn.classList.toggle('active', btn.dataset.lang === 'java'));
	document.getElementById('sdk-display').innerHTML = 'API 21 <span>&gt;</span>';
	document.getElementById('save-location-display').textContent = '点击选择本地目录...';
	showView('view-project-form');
  });
});

let selectedDirHandle = null;
document.getElementById('save-location-display').addEventListener('click', async () => {
  if (!window.showDirectoryPicker) return alert('浏览器不支持');
  try {
	selectedDirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
	document.getElementById('save-location-display').textContent = `已选择: ${selectedDirHandle.name}`;
  } catch (e) { }
});

const SDK_DATA = [16, 19, 21, 23, 29, 31, 34];
const sdkListEl = document.getElementById('sdk-list');
SDK_DATA.forEach(api => {
  const li = document.createElement('li');
  li.innerHTML = `<span>📱</span> API ${api}`;
  li.onclick = () => {
	document.getElementById('new-project-form').elements['minSdk'].value = api;
	document.getElementById('sdk-display').innerHTML = `API ${api} <span>&gt;</span>`;
	document.getElementById('sdk-modal').classList.remove('active');
  };
  sdkListEl.appendChild(li);
});
document.getElementById('sdk-display').onclick = () => document.getElementById('sdk-modal').classList.add('active');
document.getElementById('sdk-modal').onclick = (e) => {
  if (e.target.id === 'sdk-modal') e.target.classList.remove('active');
};
document.querySelectorAll('.segment').forEach(btn => {
  btn.onclick = () => {
	document.querySelectorAll('.segment').forEach(b => b.classList.remove('active'));
	btn.classList.add('active');
	document.getElementById('new-project-form').elements['language'].value = btn.dataset.lang;
  };
});

/* ============================================================
 * 3. CodeMirror 初始化与抽屉控制
 * ============================================================ */
// 把实例挂到 window 上，防止作用域丢失
window.cmInstance = CodeMirror(document.getElementById('code-editor'), {
  lineNumbers: true,
  mode: 'text/x-java',
  theme: 'monokai',
  autoCloseBrackets: true,
  lineWrapping: false, 
  indentUnit: 4,
  tabSize: 4
});
const cm = window.cmInstance;

// 抽屉控制
const drawer = document.getElementById('file-drawer');
const outlineDrawer = document.getElementById('outline-drawer');
const overlay = document.getElementById('drawer-overlay');

document.getElementById('btn-toggle-drawer').onclick = () => {
  drawer.classList.add('open');
  overlay.classList.add('open');
};
document.getElementById('btn-toggle-outline').onclick = () => {
  outlineDrawer.classList.add('open');
  overlay.classList.add('open');
};
overlay.onclick = () => {
  drawer.classList.remove('open');
  outlineDrawer.classList.remove('open');
  overlay.classList.remove('open');
};
document.getElementById('btn-close-outline').onclick = () => overlay.click();

// 底部操作按钮
document.getElementById('btn-undo').onclick = () => cm.undo();
document.getElementById('btn-redo').onclick = () => cm.redo();
document.getElementById('btn-save').onclick = () => { saveCurrentFile(); alert('已保存'); };

function getMode(filename) {
  if (filename.endsWith('.java')) return 'text/x-java';
  if (filename.endsWith('.kt') || filename.endsWith('.kts')) return 'text/x-kotlin';
  if (filename.endsWith('.gradle')) return 'text/x-groovy';
  if (filename.endsWith('.xml')) return 'application/xml';
  return 'text/plain';
}

// 编辑触发自动保存和大纲分析
cm.on('change', () => {
  if (!currentFilePath || !currentProject) return;
  currentProject.files[currentFilePath] = cm.getValue();
  
  // 触发大纲分析 (延迟300ms防抖)
  clearTimeout(window._analyzeTimer);
  window._analyzeTimer = setTimeout(analyzeCode, 300);

  // 触发自动保存
  clearTimeout(window._saveTimer);
  window._saveTimer = setTimeout(saveCurrentFile, 1000);
});

/* ============================================================
 * 4. 大纲分析核心逻辑
 * ============================================================ */
const outlineListEl = document.getElementById('outline-list');

function analyzeCode() {
  if (!currentFilePath) return;
  const code = cm.getValue();
  const ext = currentFilePath.split('.').pop();
  let outline = [];

  if (ext === 'java' || ext === 'kt') {
	const lines = code.split('\n');
	lines.forEach((line, i) => {
	  let m;
	  if ((m = line.match(/^\s*(?:public\s+|private\s+|protected\s+|internal\s+)?(?:class|interface|enum|object)\s+(\w+)/))) {
		outline.push({ type: '类', name: m[1], line: i + 1 });
	  } else if ((m = line.match(/^\s*(?:public|private|protected|internal|static|final|abstract|override|open|\s)*[\w<>\[\],\s]+\s+(\w+)\s*\(/))) {
		if(!['if', 'for', 'while', 'switch'].includes(m[1])){
		  outline.push({ type: '方法', name: m[1], line: i + 1 });
		}
	  }
	});
  }

  renderOutline(outline);
}

function renderOutline(items) {
  outlineListEl.innerHTML = '';
  if (!items.length) {
	outlineListEl.innerHTML = '<li style="color:#888;">无法提取大纲，或文件类型不支持。</li>';
	return;
  }
  items.forEach((it) => {
	const li = document.createElement('li');
	li.innerHTML = `<span>[${it.type}]</span> ${it.name} <span style="margin-left:auto; color:#888;">第 ${it.line} 行</span>`;
	li.onclick = () => {
	  cm.setCursor({ line: it.line - 1, ch: 0 });
	  cm.focus();
	  overlay.click(); // 关闭抽屉
	};
	outlineListEl.appendChild(li);
  });
}

/* ============================================================
 * 5. 文件系统与渲染
 * ============================================================ */
let currentProject = null;
let currentFilePath = null;
let fileTreeEl = document.getElementById('file-tree');

document.getElementById('new-project-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;
  const appName = form.elements['appName'].value.trim();
  const packageName = form.elements['packageName'].value.trim();
  
  if (!appName || !packageName) return alert('请填写完整');

  const data = {
	appName,
	packageName,
	language: form.elements['language'].value,
	minSdk: form.elements['minSdk'].value
  };

  const files = generateProjectFiles(data);
  let projectDir = null;

  if (selectedDirHandle) {
	try {
	  projectDir = await selectedDirHandle.getDirectoryHandle(appName, { create: true });
	  for (const [path, content] of Object.entries(files)) {
		await writeFileAt(projectDir, path, content);
	  }
	} catch (err) { alert('创建失败: ' + err.message); return; }
  }

  currentProject = { data, dirHandle: projectDir, files };
  showView('view-editor');
  renderFileTree(files);
  
  const firstFile = Object.keys(files).find(f => f.endsWith('.java') || f.endsWith('.kt')) || Object.keys(files)[0];
  openFile(firstFile);
});

function renderFileTree(files) {
  fileTreeEl.innerHTML = '';
  Object.keys(files).forEach(path => {
	const div = document.createElement('div');
	div.textContent = path;
	div.dataset.path = path;
	div.onclick = () => openFile(path);
	fileTreeEl.appendChild(div);
  });
}

function openFile(path) {
  currentFilePath = path;
  headerTitle.textContent = path.split('/').pop();
  
  cm.setOption('mode', getMode(path));
  cm.setValue(currentProject.files[path] || '');
  cm.clearHistory(); 
  
  document.querySelectorAll('.file-tree div').forEach(d => d.classList.toggle('active', d.dataset.path === path));
  
  overlay.click();
  analyzeCode();
}

async function saveCurrentFile() {
  if (!currentProject || !currentFilePath) return;
  if (currentProject.dirHandle) {
	try {
	  await writeFileAt(currentProject.dirHandle, currentFilePath, cm.getValue());
	  console.log('保存成功');
	} catch (e) { console.error(e); }
  }
}

function generateProjectFiles(data) {
  const { appName, packageName, language, minSdk } = data;
  const pkgPath = packageName.split('.').join('/');
  const isKotlin = language === 'kotlin';
  const ext = isKotlin ? 'kt' : 'java';
  const activityName = 'MainActivity';

  const buildGradle = `plugins {\n    id 'com.android.application'\n}\n\nandroid {\n    namespace '${packageName}'\n    compileSdk 34\n    defaultConfig {\n        applicationId "${packageName}"\n        minSdk ${minSdk}\n        targetSdk 34\n    }\n}\n\ndependencies {\n    implementation 'androidx.appcompat:appcompat:1.6.1'\n}`;
  const manifest = `<?xml version="1.0" encoding="utf-8"?>\n<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n    <application android:label="${appName}">\n        <activity android:name=".${activityName}" android:exported="true">\n            <intent-filter>\n                <action android:name="android.intent.action.MAIN" />\n                <category android:name="android.intent.category.LAUNCHER" />\n            </intent-filter>\n        </activity>\n    </application>\n</manifest>`;
  const activity = isKotlin 
	? `package ${packageName}\n\nimport android.os.Bundle\nimport androidx.appcompat.app.AppCompatActivity\n\nclass ${activityName} : AppCompatActivity() {\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n    }\n}\n`
	: `package ${packageName};\n\nimport android.os.Bundle;\nimport androidx.appcompat.app.AppCompatActivity;\n\npublic class ${activityName} extends AppCompatActivity {\n    @Override\n    protected void onCreate(Bundle savedInstanceState) {\n        super.onCreate(savedInstanceState);\n    }\n}\n`;

  return {
	'app/build.gradle': buildGradle,
	'app/src/main/AndroidManifest.xml': manifest,
	[`app/src/main/${isKotlin ? 'kotlin' : 'java'}/${pkgPath}/${activityName}.${ext}`]: activity
  };
}

async function writeFileAt(dirHandle, path, content) {
  const parts = path.split('/');
  const fileName = parts.pop();
  let dir = dirHandle;
  for (const part of parts) dir = await dir.getDirectoryHandle(part, { create: true });
  const fh = await dir.getFileHandle(fileName, { create: true });
  const w = await fh.createWritable();
  await w.write(content);
  await w.close();
}