/* 脚本/主程序.js —— 连接 UI、组卷器、计时器与批改器 */
(function(全局){
'use strict';

var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var 转义 = 全局.工具.转义;

/* ---------- 全局状态 ---------- */
var 状态 = {
  配置: { 学科:'语文', 难度:1, 题数:15 },
  试卷: null,      // 组卷器返回的试卷对象
  答案表: {},      // { 题序号: 用户答案 }
  已批改: false,
  统计结果: null
};

var 学科名 = { 语文:'语文', 数学:'数学', 英语:'英语' };
var 难度名 = { 1:'基础', 2:'高职', 3:'高考' };

var scrollEl  = $('#scroll');
var actionbar = $('#actionbar');
var btnSubmit = $('#btnSubmit');
var btnRegen  = $('#btnRegen');
var btnHome   = $('#btnHome');
var topTitle  = $('#topTitle');
var timerDisplay = $('#timerDisplay');

/* ---------- 出卷 ---------- */
function 生成新卷(){
  try {
	var 卷 = 全局.组卷器.组卷({
	  学科: 状态.配置.学科,
	  难度: 状态.配置.难度,
	  题数: 状态.配置.题数
	});
	状态.试卷 = 卷;
	状态.答案表 = {};
	状态.已批改 = false;
	状态.统计结果 = null;

	全局.计时器.开始();
	全局.计时器.启动走秒(更新顶栏计时);
	渲染();
	scrollEl.scrollTop = 0;
  } catch (e) {
	alert('出卷失败：\n' + e.message + '\n\n请检查题库是否完整引入了。');
	console.error(e);
  }
}

/* ---------- 顶栏计时 ---------- */
function 更新顶栏计时(总秒数){
  if(!状态.试卷){ timerDisplay.style.display = 'none'; return; }
  timerDisplay.style.display = '';
  var m = Math.floor(总秒数 / 60);
  var s = 总秒数 % 60;
  timerDisplay.textContent = (m < 10 ? '0' + m : m) + ':' + (s < 10 ? '0' + s : s);
  timerDisplay.classList.toggle('warn', 总秒数 >= 30 * 60);
}

/* ---------- 渲染 ---------- */
function 渲染(){
  if(!状态.试卷){
	topTitle.textContent = '智能试卷';
	btnHome.style.display = 'none';
	actionbar.style.display = 'none'; 
	timerDisplay.style.display = 'none';
	scrollEl.innerHTML = 设置页HTML();
	绑定设置页();
  } else {
	topTitle.textContent = 学科名[状态.试卷.学科] + '试卷';
	btnHome.style.display = '';
	actionbar.style.display = 'flex';  // 这里写死 flex，不会再消失
	btnSubmit.textContent = 状态.已批改 ? '已批改 ✓' : '提交批改';
	btnSubmit.disabled = 状态.已批改;
	scrollEl.innerHTML = 试卷HTML();
  }
}

function 设置页HTML(){
  var c = 状态.配置;
  return '' +
  '<div class="hero">' +
	'<div class="hero-icon">📝</div>' +
	'<div class="hero-title">智能出卷 · 即时批改</div>' +
	'<div class="hero-sub">语文 / 数学 / 英语 · 合格考 / 高职 / 高考</div>' +
  '</div>' +
  '<div class="card">' +
	'<div class="fld"><div class="fld-label">选择科目</div>' +
	  '<div class="seg" id="segSubject">' +
		'<button class="seg-btn' + (c.学科 === '语文' ? ' active' : '') + '" data-v="语文">语文</button>' +
		'<button class="seg-btn' + (c.学科 === '数学' ? ' active' : '') + '" data-v="数学">数学</button>' +
		'<button class="seg-btn' + (c.学科 === '英语' ? ' active' : '') + '" data-v="英语">英语</button>' +
	  '</div></div>' +
	'<div class="fld"><div class="fld-label">难度层次</div>' +
	  '<div class="seg" id="segLevel">' +
		'<button class="seg-btn' + (c.难度 === 1 ? ' active' : '') + '" data-v="1">合格考</button>' +
		'<button class="seg-btn' + (c.难度 === 2 ? ' active' : '') + '" data-v="2">高职单招</button>' +
		'<button class="seg-btn' + (c.难度 === 3 ? ' active' : '') + '" data-v="3">高考</button>' +
	  '</div></div>' +
	'<div class="fld"><div class="fld-label">题目数量</div>' +
	  '<div class="seg" id="segCount">' +
		'<button class="seg-btn' + (c.题数 === 5 ? ' active' : '') + '" data-v="5">5 题</button>' +
		'<button class="seg-btn' + (c.题数 === 8 ? ' active' : '') + '" data-v="8">8 题</button>' +
		'<button class="seg-btn' + (c.题数 === 15 ? ' active' : '') + '" data-v="15">15 题</button>' +
		'<button class="seg-btn' + (c.题数 === 20 ? ' active' : '') + '" data-v="20">20 题</button>' +
	  '</div></div>' +
  '</div>' +
  '<button class="btn primary block" id="btnGen">生成试卷</button>' +
  '<div style="height:16px"></div>';
}

function 绑定设置页(){
  [['#segSubject', '学科'], ['#segLevel', '难度'], ['#segCount', '题数']].forEach(function(对){
	var el = $(对[0]);
	if(!el) return;
	el.addEventListener('click', function(e){
	  var b = e.target.closest('.seg-btn');
	  if(!b) return;
	  $$('.seg-btn', el).forEach(function(x){ x.classList.toggle('active', x === b); });
	  状态.配置[对[1]] = (对[1] === '学科') ? b.dataset.v : Number(b.dataset.v);
	});
  });
  var g = $('#btnGen');
  if(g) g.addEventListener('click', 生成新卷);
}

function 试卷HTML(){
  var p = 状态.试卷;
  var out = '';
  if(状态.已批改) out += 成绩单HTML();
  
  out += '<div class="paper-titlebar">' +
		 '<div class="pt-name">' + 学科名[p.学科] + ' · ' + 难度名[p.难度] + '卷</div>' +
		 '<div class="pt-meta">共 ' + p.题目.length + ' 题 · 满分 ' + p.总分 + ' 分</div>' +
		 '</div>';
		 
  out += p.题目.map(题目HTML).join('');
  return out;
}

function 题目HTML(题){
  var ua = 状态.答案表[题.序号] || '';
  var body = '';

  if(题.类型 === '选择题'){
	body = '<div class="opts">' + 题.选项.map(function(o, i){
	  var L = 'ABCD'[i];
	  var cls = 'opt';
	  if(状态.已批改){
		if(L === 题.正确答案) cls += ' ok';
		else if(L === ua) cls += ' bad';
	  } else if(L === ua){
		cls += ' sel';
	  }
	  return '<button class="' + cls + '" data-q="' + 题.序号 + '" data-v="' + L + '">' + 转义(o) + '</button>';
	}).join('') + '</div>';
  } else {
	var ic = 'fillin';
	if(状态.已批改) ic += (题.判题结果 ? ' ok' : ' bad');
	body = '<input class="' + ic + '" data-q="' + 题.序号 + '" value="' + 转义(ua) +
		   '" placeholder="请输入你的答案" autocomplete="off" ' +
		   (状态.已批改 ? 'readonly' : '') + '>';
  }

  // 判题反馈 + 时间点信息
  var fb = '';
  if(状态.已批改){
	var ts = 全局.计时器.取单题统计(题.序号);
	var timeLine = '';
	if(ts){
	  timeLine = '<div class="qtime">⏱ 首次作答 ' + 全局.计时器.格式化时钟(ts.首次) +
				 ' · 最终修改 ' + 全局.计时器.格式化时钟(ts.末次) +
				 ' · 跨度 ' + 全局.计时器.格式化耗时(ts.跨度) +
				 ' · 修改 ' + ts.修改次数 + ' 次</div>';
	}
	fb = '<div class="qfb ' + (题.判题结果 ? 'ok' : 'err') + '">' +
		 '<div>' + (题.判题结果 ? '✅ 回答正确' : '❌ 回答错误') + '</div>' +
		 '<div>正确答案：<b>' + (题.类型 === '选择题' ? 题.正确答案 + '（' + 转义(题.正确答案文本) + '）' : 转义(题.正确答案)) + '</b></div>' +
		 (题.解析 ? '<div>解析：' + 转义(题.解析) + '</div>' : '') +
		 timeLine +
		 '</div>';
  }

  var stemHTML = 转义(题.题干).replace(/\n/g, '<br>');
  var cardCls = 'qcard' + (状态.已批改 ? (题.判题结果 ? ' right' : ' wrong') : '');

  return '' +
  '<div class="' + cardCls + '">' +
	'<div class="qhead">' +
	  '<span class="qno">' + 题.题号 + '</span>' +
	  '<span class="qtag">' + 转义(题.知识点) + '</span>' +
	  '<span class="qscore">' + 题.分值 + ' 分</span>' +
	  '<button class="hintdot" data-hint="' + 题.序号 + '" aria-label="查看提示">?</button>' +
	'</div>' +
	'<div class="qstem">' + stemHTML + '</div>' +
	body +
	'<div class="hintbox" data-hintbox="' + 题.序号 + '" style="display:none;">' +
	  '<div class="hint-title">💡 解题提示</div>' +
	  '<div>' + 转义(题.提示) + '</div>' +
	'</div>' +
	fb +
  '</div>';
}

/* ---------- 成绩单 ---------- */
function 成绩单HTML(){
  var r = 状态.统计结果;
  var rate = Math.round(r.得分 / r.总分 * 100);
  var lv, color;
  if(rate >= 85){ lv = '优秀'; color = '#16a34a'; }
  else if(rate >= 70){ lv = '良好'; color = '#2563eb'; }
  else if(rate >= 60){ lv = '及格'; color = '#f59e0b'; }
  else { lv = '待提升'; color = '#ef4444'; }

  var rows = Object.keys(r.知识点).map(function(name){
	var k = r.知识点[name];
	var pct = Math.round(k.对 / k.总 * 100);
	var c = pct >= 80 ? '#22c55e' : (pct >= 60 ? '#f59e0b' : '#ef4444');
	return '<div class="kp">' +
		   '<span class="kp-name">' + 转义(name) + '</span>' +
		   '<span class="kp-bar"><i class="kp-fill" style="width:' + pct + '%;background:' + c + '"></i></span>' +
		   '<span class="kp-val">' + k.对 + '/' + k.总 + '</span>' +
		   '</div>';
  }).join('');

  var tips = 生成建议(r.知识点).map(function(t){ return '<li>' + t + '</li>'; }).join('');
  var timePanel = 时间统计HTML();

  return '<div class="summary">' +
	'<div class="big-score" style="color:' + color + '">' + r.得分 + '<span class="small"> / ' + r.总分 + '</span></div>' +
	'<div class="sum-lv" style="color:' + color + '">' + lv + ' · 得分率 ' + rate + '%</div>' +
	'<div class="sum-title">知识点掌握情况</div>' + rows +
	'<div class="sum-title">作答时间分析</div>' + timePanel +
	'<div class="sum-title">学习建议</div>' +
	'<ul class="tips">' + tips + '</ul>' +
  '</div>';
}

function 时间统计HTML(){
  var p = 状态.试卷;
  var totalMs = 全局.计时器.取总耗时();
  var n = p.题目.length;
  var avgMs = n ? Math.round(totalMs / n) : 0;

  var slowest = null, fastest = null;
  p.题目.forEach(function(q){
	var ts = 全局.计时器.取单题统计(q.序号);
	if(!ts) return;
	if(!slowest || ts.跨度 > slowest.d) slowest = { q: q, d: ts.跨度 };
	if(!fastest || ts.跨度 < fastest.d) fastest = { q: q, d: ts.跨度 };
  });

  var cells =
	'<div class="timegrid">' +
	  '<div class="timecell"><div class="tlabel">总用时</div><div class="tvalue">' + 全局.计时器.格式化耗时(totalMs) + '</div></div>' +
	  '<div class="timecell"><div class="tlabel">平均每题</div><div class="tvalue">' + 全局.计时器.格式化耗时(avgMs) + '</div></div>' +
	  '<div class="timecell"><div class="tlabel">最耗时题目</div><div class="tvalue">' +
		(slowest ? ('第 ' + slowest.q.题号 + ' 题 · ' + 全局.计时器.格式化耗时(slowest.d)) : '—') + '</div></div>' +
	  '<div class="timecell"><div class="tlabel">最快速题目</div><div class="tvalue">' +
		(fastest ? ('第 ' + fastest.q.题号 + ' 题 · ' + 全局.计时器.格式化耗时(fastest.d)) : '—') + '</div></div>' +
	'</div>';

  var maxD = 1;
  p.题目.forEach(function(q){
	var ts = 全局.计时器.取单题统计(q.序号);
	if(ts && ts.跨度 > maxD) maxD = ts.跨度;
  });

  var timeline = '<div class="timeline">' + p.题目.map(function(q){
	var ts = 全局.计时器.取单题统计(q.序号);
	var d = ts ? ts.跨度 : 0;
	var w = Math.round(d / maxD * 100);
	return '<div class="tl-row">' +
		   '<span class="tl-no">' + q.题号 + '</span>' +
		   '<span class="tl-bar"><i class="tl-fill" style="width:' + w + '%"></i></span>' +
		   '<span class="tl-time">' + 全局.计时器.格式化耗时(d) + '</span>' +
		   '</div>';
  }).join('') + '</div>';

  return cells + timeline;
}

function 生成建议(知识点){
  var weak = [], mid = [], good = [];
  Object.keys(知识点).forEach(function(n){
	var r = 知识点[n].对 / 知识点[n].总;
	if(r < 0.6) weak.push(n);
	else if(r < 0.85) mid.push(n);
	else good.push(n);
  });
  var tips = [];
  if(weak.length) tips.push('<b>' + weak.join('、') + '</b> 掌握薄弱，建议先回看教材中的定义、公式和例题，再做 3～5 道同类基础题。');
  if(mid.length)  tips.push('<b>' + mid.join('、') + '</b> 基本掌握，失分多半出在审题或计算细节上，建议限时做 2～3 道中档题。');
  if(good.length) tips.push('<b>' + good.join('、') + '</b> 掌握良好，可以尝试综合题或压轴题，进一步训练解题速度。');
  if(!tips.length) tips.push('本次作答全部正确，非常棒！建议适当挑战更高难度的题目。');
  tips.push('养成"错题本"习惯：把错题的题干、错因、正确思路记录在一起，每周末重做一遍。');
  return tips;
}

/* ---------- 批改 ---------- */
function 提交批改(){
  var p = 状态.试卷;
  var blank = p.题目.filter(function(q){ return String(状态.答案表[q.序号] || '').trim() === ''; }).length;
  if(blank > 0 && !confirm('还有 ' + blank + ' 题未作答，确定提交批改吗？')) return;

  全局.计时器.停止();
  全局.计时器.停止走秒();

  var 得分 = 0;
  var 知识点 = {};

  p.题目.forEach(function(q){
	var ua = String(状态.答案表[q.序号] || '');
	var 结果 = 全局.批改器.批改(q, ua);
	q.判题结果 = 结果;
	
	if(结果) 得分 += q.分值;
	
	if(!知识点[q.知识点]) 知识点[q.知识点] = { 对: 0, 总: 0 };
	知识点[q.知识点].总++;
	if(结果) 知识点[q.知识点].对++;
  });

  状态.已批改 = true;
  状态.统计结果 = { 得分: 得分, 总分: p.总分, 知识点: 知识点 };
  渲染();
  scrollEl.scrollTop = 0;
}

/* ---------- 事件绑定 ---------- */
scrollEl.addEventListener('click', function(e){
  var hb = e.target.closest('.hintdot');
  if(hb){
	var id = hb.dataset.hint;
	var box = scrollEl.querySelector('[data-hintbox="' + id + '"]');
	if(box){ box.style.display = (box.style.display === 'none' ? 'block' : 'none'); hb.classList.add('seen'); }
	return;
  }
  var opt = e.target.closest('.opt');
  if(opt && !状态.已批改){
	var qid = opt.dataset.q;
	var val = opt.dataset.v;
	状态.答案表[qid] = val;
	全局.计时器.记录(qid);
	$$('.opt[data-q="' + qid + '"]', scrollEl).forEach(function(b){
	  b.classList.toggle('sel', b.dataset.v === val);
	});
	return;
  }
});

scrollEl.addEventListener('input', function(e){
  var inp = e.target.closest('.fillin');
  if(inp && !状态.已批改){
	状态.答案表[inp.dataset.q] = inp.value;
	全局.计时器.记录(inp.dataset.q);
  }
});

btnSubmit.addEventListener('click', function(){ if(!状态.已批改) 提交批改(); });
btnRegen.addEventListener('click', 生成新卷);
btnHome.addEventListener('click', function(){
  状态.试卷 = null;
  状态.答案表 = {};
  状态.已批改 = false;
  状态.统计结果 = null;
  全局.计时器.停止走秒();
  渲染();
  scrollEl.scrollTop = 0;
});

渲染();

})(window);