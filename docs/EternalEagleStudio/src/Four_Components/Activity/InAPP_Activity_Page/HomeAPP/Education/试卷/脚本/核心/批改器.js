/* 脚本/核心/批改器.js —— 按题型分派判分逻辑 */
(function(全局){
'use strict';

var 工具 = 全局.工具;

var 判分器 = {};

/* 选择题：字母直接比对，大小写不敏感 */
判分器['选择题'] = function(题, 用户答案){
  if(用户答案 == null || 用户答案 === '') return false;
  return String(用户答案).toUpperCase() === 题.正确答案;
};

/* 填空题：先规范化比对，再数值比较（兼容 1/2 与 0.5） */
判分器['填空题'] = function(题, 用户答案){
  if(用户答案 == null || String(用户答案).trim() === '') return false;
  if(工具.规范化(用户答案) === 工具.规范化(题.正确答案)) return true;
  var x = 工具.转数值(用户答案);
  var y = 工具.转数值(题.正确答案);
  return !isNaN(x) && !isNaN(y) && Math.abs(x - y) < 1e-9;
};

/**
 * 预留题型：关键词采分（用于简答、翻译等主观题）
 * 题目对象需带 采分点: ['关键词1', '关键词2', ...]，通过比例默认 0.6
 */
判分器['关键词'] = function(题, 用户答案){
  if(用户答案 == null || String(用户答案).trim() === '') return false;
  var 文本 = 工具.规范化(用户答案);
  var 采分点 = 题.采分点 || [];
  if(!采分点.length) return false;
  var 命中 = 采分点.filter(function(k){
	return 文本.indexOf(工具.规范化(k)) >= 0;
  }).length;
  return 命中 / 采分点.length >= (题.通过比例 || 0.6);
};

/* 预留题型：写作 / 自评，返回 null 表示"需人工判断" */
判分器['自评'] = function(){ return null; };

/** 统一入口：按题.类型 分派 */
function 批改(题, 用户答案){
  var fn = 判分器[题.类型];
  return fn ? !!fn(题, 用户答案) : false;
}

/** 注册自定义题型 */
function 注册(类型, fn){
  判分器[类型] = fn;
}

全局.批改器 = {
  批改: 批改,
  注册: 注册,
  判分器: 判分器
};

})(window);