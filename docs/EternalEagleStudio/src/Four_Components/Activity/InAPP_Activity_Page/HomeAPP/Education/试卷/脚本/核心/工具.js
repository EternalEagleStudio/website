/* 脚本/核心/工具.js —— 基础工具集 */
(function(全局){
'use strict';

/** 随机整数，闭区间 [a, b] */
function 随机整数(a, b){
  return a + Math.floor(Math.random() * (b - a + 1));
}

/** 从数组中随机取一个 */
function 随机取一(数组){
  return 数组[随机整数(0, 数组.length - 1)];
}

/** 原地洗牌，返回原数组 */
function 洗牌(数组){
  for(var i = 数组.length - 1; i > 0; i--){
	var j = 随机整数(0, i);
	var t = 数组[i]; 数组[i] = 数组[j]; 数组[j] = t;
  }
  return 数组;
}

/** HTML 转义 */
function 转义(s){
  return String(s).replace(/[&<>"']/g, function(c){
	return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

var 下标字 = '₀₁₂₃₄₅₆₇₈₉';

/** 数字 → 下标字符串，如 12 → ₁₂ */
function 下标(n){
  return String(n).split('').map(function(c){ return 下标字[+c]; }).join('');
}

/**
 * 带符号的项：3,'x'  → '+ 3x'；1,'x' → '+ x'；-2,'x' → '− 2x'；0 返回空串
 * 用 Unicode 减号 −，避免与连字符混淆
 */
function 带符号项(c, v){
  if(c === 0) return '';
  var s = c > 0 ? '+ ' : '− ';
  var a = Math.abs(c);
  return s + (a === 1 ? '' : a) + v;
}

/** 规范化：去空白、去标点、全角转半角、转小写（用于填空判分） */
function 规范化(s){
  return String(s)
	.replace(/[\s\u3000]/g, '')
	.replace(/[，,。.；;：:！!？?、""''“”‘’（）()《》<>【】\[\]]/g, '')
	.replace(/[Ａ-Ｚａ-ｚ０-９]/g, function(c){
	  return String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
	})
	.toLowerCase();
}

/** 尝试把字符串转成数值，支持 "3/4" 这种分数形式 */
function 转数值(s){
  var t = 规范化(s);
  var m = t.match(/^(-?\d+)\/(-?\d+)$/);
  if(m) return (+m[1]) / (+m[2]);
  if(/^-?\d+(\.\d+)?$/.test(t)) return +t;
  return NaN;
}

/** 组合数 C(n, k) */
function 组合数(n, k){
  if(k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  var r = 1;
  for(var i = 1; i <= k; i++) r = r * (n - k + i) / i;
  return Math.round(r);
}

全局.工具 = {
  随机整数: 随机整数,
  随机取一: 随机取一,
  洗牌: 洗牌,
  转义: 转义,
  下标: 下标,
  带符号项: 带符号项,
  规范化: 规范化,
  转数值: 转数值,
  组合数: 组合数
};

})(window);