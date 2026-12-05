/* 脚本/核心/计时.js —— 整套卷与单题作答时间点记录 */
(function(全局){
'use strict';

var 开始时刻 = null;
var 结束时刻 = null;
var 记录表 = {};        // { 题序号: {首次, 末次, 修改次数} }
var 走秒句柄 = null;
var 每秒回调 = null;

/** 开始新卷：清空所有记录 */
function 开始(){
  开始时刻 = Date.now();
  结束时刻 = null;
  记录表 = {};
}

/** 每次作答 / 修改时调用，记录该题的时间点 */
function 记录(题序号){
  var 现在 = Date.now();
  var r = 记录表[题序号];
  if(!r){
	记录表[题序号] = { 首次: 现在, 末次: 现在, 修改次数: 1 };
  } else {
	r.末次 = 现在;
	r.修改次数++;
  }
}

/** 提交批改时调用，冻结总耗时 */
function 停止(){
  结束时刻 = Date.now();
}

function 取总耗时(){
  if(!开始时刻) return 0;
  return (结束时刻 || Date.now()) - 开始时刻;
}

/** 单题统计：未作答返回 null */
function 取单题统计(题序号){
  var r = 记录表[题序号];
  if(!r) return null;
  return {
	首次: r.首次,
	末次: r.末次,
	跨度: r.末次 - r.首次,   // 从首次作答到最终确定的时间跨度
	修改次数: r.修改次数
  };
}

/** 全部统计，调试 / 导出用 */
function 取全部统计(){
  return {
	开始时刻: 开始时刻,
	结束时刻: 结束时刻,
	总耗时: 取总耗时(),
	每题: 记录表
  };
}

/** 毫秒 → 可读文本 */
function 格式化耗时(ms){
  if(ms == null) return '—';
  if(ms < 1000) return ms + ' 毫秒';
  var s = Math.round(ms / 1000);
  if(s < 60) return s + ' 秒';
  var m = Math.floor(s / 60);
  var rs = s % 60;
  return m + ' 分 ' + rs + ' 秒';
}

/** 时间戳 → HH:MM:SS */
function 格式化时钟(ts){
  if(!ts) return '—';
  var d = new Date(ts);
  function p(n){ return n < 10 ? '0' + n : '' + n; }
  return p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}

/** 启动顶栏计时器，每秒回调一次 onTick(总秒数) */
function 启动走秒(cb){
  每秒回调 = cb;
  停止走秒();
  走秒句柄 = setInterval(function(){
	if(每秒回调) 每秒回调(Math.floor(取总耗时() / 1000));
  }, 1000);
}

function 停止走秒(){
  if(走秒句柄){
	clearInterval(走秒句柄);
	走秒句柄 = null;
  }
}

全局.计时器 = {
  开始: 开始,
  记录: 记录,
  停止: 停止,
  取总耗时: 取总耗时,
  取单题统计: 取单题统计,
  取全部统计: 取全部统计,
  格式化耗时: 格式化耗时,
  格式化时钟: 格式化时钟,
  启动走秒: 启动走秒,
  停止走秒: 停止走秒
};

})(window);