/* ============================================================
 * 1. 注入到预览 iframe 内部的探测脚本
 * ============================================================ */
const PROBE_SCRIPT = `
<script>
(function () {
  'use strict';
  const send = (type, payload) => {
	try { parent.postMessage({ __probe: true, type, payload }, '*'); } catch (e) {}
  };

  const consoleReport = { exists: false, methods: {}, native: {} };
  try {
	consoleReport.exists = typeof console !== 'undefined' && console !== null;
	if (consoleReport.exists) {
	  ['log','info','warn','error','debug','table','group','groupEnd','time','timeEnd','trace','dir','assert','count','clear'].forEach(function (m) {
		consoleReport.methods[m] = typeof console[m] === 'function';
		if (consoleReport.methods[m]) {
		  try { consoleReport.native[m] = /\\[native code\\]/.test(Function.prototype.toString.call(console[m])); } catch (e) { consoleReport.native[m] = null; }
		}
	  });
	}
  } catch (e) { consoleReport.error = e.message; }
  send('console-probe', consoleReport);

  if (consoleReport.exists) {
	['log','info','warn','error','debug','table','dir','trace'].forEach(function (m) {
	  const orig = console[m];
	  if (typeof orig !== 'function') return;
	  console[m] = function () {
		const args = Array.prototype.slice.call(arguments).map(function (a) {
		  try {
			if (typeof a === 'string') return a;
			if (a instanceof Error) return a.stack || a.message;
			if (typeof a === 'object' && a !== null) { try { return JSON.stringify(a); } catch (e) { return String(a); } }
			return String(a);
		  } catch (e) { return '[unserializable]'; }
		});
		
		const isVConsoleSystemLog = args.some(function(arg) {
		  return typeof arg === 'string' && arg.indexOf('[system]') === 0;
		});
		if (!isVConsoleSystemLog) {
		  send('console-call', { method: m, args: args });
		}
		
		return orig.apply(console, arguments);
	  };
	});
  }

  window.addEventListener('error', function (e) {
	send('error', { kind: 'error', message: e.message, filename: e.filename, lineno: e.lineno, colno: e.colno, stack: e.error && e.error.stack ? String(e.error.stack) : null });
  });
  window.addEventListener('unhandledrejection', function (e) {
	send('error', { kind: 'unhandledrejection', message: 'Unhandled Promise Rejection: ' + (e.reason && e.reason.message || String(e.reason)), stack: e.reason && e.reason.stack ? String(e.reason.stack) : null });
  });

  try {
	const seen = new Set();
	const obs = new PerformanceObserver(function (list) {
	  list.getEntries().forEach(function (entry) {
		if (seen.has(entry.name)) return;
		seen.add(entry.name);
		send('resource-timing', { url: entry.name, initiatorType: entry.initiatorType, duration: Math.round(entry.duration), transferSize: entry.transferSize });
	  });
	});
	obs.observe({ type: 'resource', buffered: true });
  } catch (e) {}

  if (typeof window.fetch === 'function') {
	const origFetch = window.fetch;
	window.fetch = function () {
	  const args = arguments;
	  const reqUrl = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url);
	  return origFetch.apply(this, args).then(function (resp) {
		try { send('resource-ct', { url: resp.url || reqUrl, contentType: resp.headers.get('content-type'), status: resp.status, source: 'fetch' }); } catch (e) {}
		return resp;
	  }).catch(function (err) {
		send('resource-ct', { url: reqUrl, contentType: null, error: String(err), source: 'fetch' });
		throw err;
	  });
	};
  }

  if (typeof XMLHttpRequest !== 'undefined') {
	const origOpen = XMLHttpRequest.prototype.open;
	const origSend = XMLHttpRequest.prototype.send;
	XMLHttpRequest.prototype.open = function (method, url) { this.__probe_url = url; return origOpen.apply(this, arguments); };
	XMLHttpRequest.prototype.send = function () {
	  const self = this;
	  this.addEventListener('load', function () {
		try { send('resource-ct', { url: self.responseURL || self.__probe_url, contentType: self.getResponseHeader('content-type'), status: self.status, source: 'xhr' }); } catch (e) {}
	  });
	  return origSend.apply(this, arguments);
	};
  }

  async function probeTagResources() {
	const urls = new Set();
	document.querySelectorAll('script[src], link[href], img[src]').forEach(function (el) {
	  const url = el.src || el.href;
	  if (url) urls.add(url);
	});
	for (const url of urls) {
	  try {
		const resp = await fetch(url, { method: 'GET', cache: 'force-cache' });
		send('resource-ct', { url: url, contentType: resp.headers.get('content-type'), status: resp.status, source: 'tag-preflight' });
	  } catch (e) {
		send('resource-ct', { url: url, contentType: null, error: '跨域或沙箱受限: ' + String(e), source: 'tag-preflight' });
	  }
	}
  }

  function detectCapabilities() {
	const caps = {};
	function check(name, fn) {
	  try { const v = fn(); caps[name] = { ok: v !== false, value: v }; }
	  catch (e) { caps[name] = { ok: false, error: e.message }; }
	}
	check('localStorage', function () { localStorage.setItem('__p__', '1'); const v = localStorage.getItem('__p__') === '1'; localStorage.removeItem('__p__'); return v; });
	check('sessionStorage', function () { sessionStorage.setItem('__p__', '1'); const v = sessionStorage.getItem('__p__') === '1'; sessionStorage.removeItem('__p__'); return v; });
	check('cookieEnabled', function () { return navigator.cookieEnabled; });
	check('indexedDB', function () { return typeof indexedDB !== 'undefined'; });
	check('fetch', function () { return typeof fetch === 'function'; });
	check('WebSocket', function () { return typeof WebSocket === 'function'; });
	check('Worker', function () { return typeof Worker === 'function'; });
	check('ServiceWorker', function () { return 'serviceWorker' in navigator; });
	check('WebAssembly', function () { return typeof WebAssembly === 'object'; });
	check('crypto.subtle', function () { return !!(window.crypto && crypto.subtle); });
	check('WebGL', function () { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); });
	check('Canvas2D', function () { return !!document.createElement('canvas').getContext('2d'); });
	check('clipboard', function () { return !!navigator.clipboard; });
	check('devicePixelRatio', function () { return window.devicePixelRatio; });
	check('screen', function () { return screen.width + 'x' + screen.height; });
	check('userAgent', function () { return navigator.userAgent; });
	check('Mermaid', function () { return typeof mermaid !== 'undefined' ? (mermaid.version || 'loaded') : false; });
	return caps;
  }

  async function probeMermaid() {
	if (typeof mermaid === 'undefined') { send('mermaid', { available: false }); return; }
	send('mermaid', { available: true, version: mermaid.version || null });
	const pre = document.querySelector('.mermaid');
	if (!pre) { send('mermaid-parse', { valid: false, error: '页面中未找到 .mermaid 元素' }); return; }
	try {
	  mermaid.initialize({ startOnLoad: false });
	  const code = pre.textContent.trim();
	  const parsed = await mermaid.parse(code);
	  const valid = parsed !== false;
	  send('mermaid-parse', { valid: valid, diagramType: parsed && parsed.diagramType ? parsed.diagramType : null });
	  if (valid) {
		const { svg } = await mermaid.render('probe-' + Date.now(), code);
		send('mermaid-render', { ok: true, svgLength: svg.length, svgPreview: svg.slice(0, 200) });
	  }
	} catch (e) { send('mermaid-parse', { valid: false, error: e.message || String(e) }); }
  }

  window.addEventListener('load', async function () {
	send('capabilities', detectCapabilities());
	await probeTagResources();
	await probeMermaid();
	send('probe-complete', { time: Date.now() });
  });
})();
</script>
`;

/* ============================================================
 * 2. 主页面逻辑
 * ============================================================ */
const iframe = document.getElementById('preview');
const editor = document.getElementById('editor');
const sandboxSelect = document.getElementById('sandboxMode');
const vconsoleToggle = document.getElementById('vconsoleToggle');

// 核心：安全计算当前页面所在目录 (兼容末尾带不带斜杠)
const CURRENT_DIR = new URL('.', window.location.href).href;

// 直接使用 CDN，保证百分百加载成功
const MERMAID_SRC = 'https://cdn.jsdelivr.net/npm/mermaid@12.1.0/dist/mermaid.min.js';

const report = { env: {}, console: [], resources: new Map(), errors: [], mermaid: {} };

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function classifyContentType(ct) {
  if (!ct) return { type: 'unknown', label: '不可读' };
  const lower = ct.toLowerCase();
  if (lower.includes('text/css')) return { type: 'css', label: 'CSS' };
  if (lower.includes('javascript') || lower.includes('ecmascript')) return { type: 'js', label: 'JS' };
  if (lower.includes('text/html')) return { type: 'html', label: 'HTML' };
  if (lower.includes('application/json')) return { type: 'json', label: 'JSON' };
  if (lower.includes('svg')) return { type: 'image', label: 'SVG' };
  if (lower.startsWith('image/')) return { type: 'image', label: 'IMAGE' };
  return { type: 'other', label: 'OTHER' };
}

function buildSrcdoc(userCode) {
  let vconsoleInjection = '';
  if (vconsoleToggle.checked) {
	vconsoleInjection = `
	  <script src="https://unpkg.com/vconsole@3.15.1/dist/vconsole.min.js"></script>
	  <script>
		if (window.VConsole) { window.vConsole = new VConsole(); }
	  </script>
	`;
  }

  // 核心：注入 <base> 标签，让用户写的相对路径基于当前真实目录解析
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">
<base href="${CURRENT_DIR}">
${vconsoleInjection}
${PROBE_SCRIPT}
</head><body>
${userCode}
<script src="${MERMAID_SRC}"></script>
</body></html>`;
}

function run() {
  clearReport();
  iframe.setAttribute('sandbox', sandboxSelect.value);
  iframe.srcdoc = buildSrcdoc(editor.value);
}

function clearReport() {
  report.env = {}; report.console = []; report.resources = new Map(); report.errors = []; report.mermaid = {};
  renderEnv(); renderConsole(); renderResources(); renderMermaid(); renderErrors();
  document.getElementById('urlProbeResult').innerHTML = '';
}

function renderEnv() {
  const el = document.getElementById('tab-env');
  const keys = Object.keys(report.env);
  if (!keys.length) { el.innerHTML = '<div style="color:#888">运行后显示环境能力…</div>'; return; }
  el.innerHTML = keys.map(k => {
	const v = report.env[k];
	let cls = 'val-warn', text;
	if (v && typeof v === 'object' && 'ok' in v) {
	  cls = v.ok ? 'val-ok' : 'val-no';
	  text = v.ok ? (v.value === true ? '✓ 可用' : '✓ ' + esc(String(v.value))) : '✗ ' + esc(v.error || '不可用');
	} else { text = esc(String(v)); }
	return `<div class="row"><span class="key">${esc(k)}</span>: <span class="${cls}">${text}</span></div>`;
  }).join('');
}

function renderConsole() {
  const el = document.getElementById('tab-console');
  if (!report.console.length) { el.innerHTML = '<div style="color:#888">暂无 console 输出…</div>'; return; }
  el.innerHTML = report.console.map(c => {
	const color = c.method === 'error' ? 'val-no' : c.method === 'warn' ? 'val-warn' : '';
	return `<div class="row"><span style="color:#888">[${esc(c.method)}]</span> <span class="${color}">${esc(c.args.join(' '))}</span></div>`;
  }).join('');
}

function upsertResource(url, patch) {
  let item = report.resources.get(url);
  if (!item) {
	item = { url, contentType: null, sources: new Set(), status: null, error: null, initiatorType: null, duration: null, transferSize: null };
	report.resources.set(url, item);
  }
  if (patch.source) item.sources.add(patch.source);
  if (patch.contentType !== undefined) item.contentType = patch.contentType;
  if (patch.status !== undefined && patch.status !== null) item.status = patch.status;
  if (patch.error) item.error = patch.error;
  if (patch.initiatorType) item.initiatorType = patch.initiatorType;
  if (patch.duration !== undefined) item.duration = patch.duration;
  if (patch.transferSize !== undefined) item.transferSize = patch.transferSize;
}

function renderResources() {
  const el = document.getElementById('resourceList');
  if (!report.resources.size) { el.innerHTML = '<div style="color:#888">暂无资源加载记录…</div>'; return; }
  el.innerHTML = Array.from(report.resources.values()).map(r => {
	const cls = classifyContentType(r.contentType);
	let ctText = r.contentType ? esc(r.contentType) : (r.error ? '受限（' + esc(r.error.slice(0, 50)) + '…）' : '未知');
	if (r.error && r.error.includes('Failed to fetch')) ctText = '受限（严格沙箱禁止 fetch 同源）';
	return `<div class="row">
	  <span class="tag tag-${cls.type}">${cls.label}</span>
	  <span class="key">${esc(r.url.length > 60 ? r.url.slice(0, 60) + '…' : r.url)}</span>
	  <div style="color:#aaa; margin-left:4px; margin-top:4px;">
		Content-Type: <span class="${r.contentType ? 'val-ok' : 'val-no'}">${ctText}</span>
		${r.status ? ' · status ' + r.status : ''} ${r.duration != null ? ' · ' + r.duration + 'ms' : ''}
	  </div>
	</div>`;
  }).join('');
}

function renderMermaid() {
  const el = document.getElementById('tab-mermaid');
  const m = report.mermaid;
  if (Object.keys(m).length === 0) { el.innerHTML = '<div style="color:#888">运行后显示 Mermaid 状态…</div>'; return; }
  let html = `<div class="row"><span class="key">Mermaid 库</span>: <span class="${m.available ? 'val-ok' : 'val-no'}">${m.available ? '已加载' + (m.version ? ' (v' + esc(m.version) + ')' : '') : '未加载'}</span></div>`;
  if (m.parse) {
	html += `<div class="row"><span class="key">语法解析</span>: <span class="${m.parse.valid ? 'val-ok' : 'val-no'}">${m.parse.valid ? '✓ 合法，类型: ' + esc(m.parse.diagramType || '未知') : '✗ ' + esc(m.parse.error || '无效')}</span></div>`;
  }
  if (m.render) {
	html += `<div class="row"><span class="key">SVG 渲染</span>: <span class="${m.render.ok ? 'val-ok' : 'val-no'}">${m.render.ok ? '✓ 生成 ' + m.render.svgLength + ' 字符' : '✗ 失败'}</span></div>`;
  }
  el.innerHTML = html;
}

function renderErrors() {
  const el = document.getElementById('tab-errors');
  if (!report.errors.length) { el.innerHTML = '<div style="color:#888">暂无错误…</div>'; return; }
  el.innerHTML = report.errors.map(e => `<div class="row val-no">
	<div>[${esc(e.kind)}] ${esc(e.message)}</div>
	${e.filename ? `<div style="color:#888">${esc(e.filename)}:${e.lineno}:${e.colno}</div>` : ''}
  </div>`).join('');
}

window.addEventListener('message', event => {
  if (event.source !== iframe.contentWindow) return;
  const data = event.data;
  if (!data || !data.__probe) return;
  const { type, payload } = data;

  switch (type) {
	case 'console-probe':
	  report.env['console'] = { ok: payload.exists, value: payload.exists ? '存在' : '不存在' };
	  if (payload.exists) {
		const missing = Object.keys(payload.methods).filter(m => !payload.methods[m]);
		report.env['console.methods'] = { ok: missing.length === 0, value: missing.length ? '缺少: ' + missing.join(', ') : '全部可用' };
	  }
	  renderEnv(); break;
	case 'console-call': report.console.push(payload); renderConsole(); break;
	case 'error': report.errors.push(payload); renderErrors(); break;
	case 'resource-timing': upsertResource(payload.url, { initiatorType: payload.initiatorType, duration: payload.duration, transferSize: payload.transferSize, source: 'performance' }); renderResources(); break;
	case 'resource-ct': upsertResource(payload.url, { contentType: payload.contentType, status: payload.status, error: payload.error, source: payload.source }); renderResources(); break;
	case 'capabilities': report.env = Object.assign({}, report.env, payload); renderEnv(); break;
	case 'mermaid': report.mermaid = Object.assign({}, report.mermaid, payload); renderMermaid(); break;
	case 'mermaid-parse': report.mermaid.parse = payload; renderMermaid(); break;
	case 'mermaid-render': report.mermaid.render = payload; renderMermaid(); break;
  }
});

document.getElementById('urlProbeBtn').onclick = async () => {
  const url = document.getElementById('urlInput').value.trim();
  const out = document.getElementById('urlProbeResult');
  if (!url) return;
  out.textContent = '请求中…';
  try {
	const resp = await fetch(url, { method: 'GET' });
	const ct = resp.headers.get('content-type');
	const cls = classifyContentType(ct);
	out.innerHTML = `<span class="tag tag-${cls.type}">${cls.label}</span> status ${resp.status} · Content-Type: <span class="val-ok">${esc(ct || '无')}</span>`;
  } catch (e) {
	out.innerHTML = `<span class="val-no">请求失败（可能是 CORS 限制）: ${esc(e.message)}</span>`;
  }
};

document.getElementById('runBtn').onclick = run;
document.getElementById('clearBtn').onclick = clearReport;

document.querySelectorAll('.tabs button').forEach(btn => {
  btn.onclick = () => {
	document.querySelectorAll('.tabs button').forEach(b => b.classList.remove('active'));
	document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
	btn.classList.add('active');
	document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  };
});

editor.value = `<h1>环境探测示例</h1>
<p>看看环境是否可用：</p>

<script>
  console.log('Hello 手机端，这条消息会同时发往下方 IDE 面板和 vConsole。');
  console.info('环境能力测试...');
  
  fetch('data:application/json,{"hello":"world"}')
	.then(r => {
	  console.log('fetch Content-Type =', r.headers.get('content-type'));
	  return r.json();
	})
	.then(d => console.log('fetch body =', d));
</script>

<link rel="stylesheet" href="data:text/css,body%7Bbackground%3A%23fafafa%7D">

<pre class="mermaid">
graph TD
  A[环境] --> B{console 可用?}
  B -->|是| C[输出日志]
  B -->|否| D[报错]
  C --> E[探测资源类型]
  E --> F[探测浏览器能力]
</pre>
`;

window.addEventListener('load', () => { setTimeout(run, 100); });