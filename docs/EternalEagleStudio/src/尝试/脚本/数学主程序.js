// ==================== 全局状态 ====================
let 全局领域 = [];
let 全局形态列表 = [];
let 全局全部条目 = [];

let 当前大类 = '全部';
let 当前子类 = '全部';
let 当前形态 = '全部';
let 当前搜索词 = '';

const 侧边栏 = document.getElementById('侧边栏');
const 侧边遮罩 = document.getElementById('侧边遮罩');
const 菜单按钮 = document.getElementById('菜单按钮');
const 内容区 = document.getElementById('内容区');
const 搜索框 = document.getElementById('搜索框');
const 详情遮罩 = document.getElementById('详情遮罩');
const 详情面板 = document.getElementById('详情面板');
const 主题按钮 = document.getElementById('主题按钮');

// ==================== 初始化 ====================
document.addEventListener('DOMContentLoaded', async () => {
	初始化主题();
	
	if (typeof marked !== 'undefined') {
		marked.setOptions({
			highlight: function(code, lang) {
				if (typeof hljs !== 'undefined') {
					const language = hljs.getLanguage(lang) ? lang : 'plaintext';
					return hljs.highlight(code, { language }).value;
				}
				return code;
			},
			breaks: true,
			gfm: true
		});
	}

	try {
		// 1. 先获取领域骨架
		全局领域 = await 获取领域();
		if (!Array.isArray(全局领域)) 全局领域 = [];

		// 2. 获取索引中的形态
		const 索引数据 = await 获取索引();
		全局形态列表 = (索引数据 && 索引数据.形态) ? 索引数据.形态 : [];

		// 3. 把两个数组都传给加载器
		全局全部条目 = await 加载全部知识条目(全局形态列表, 全局领域);

		渲染侧边栏();
		渲染视图切换器();
		渲染卡片列表(全局全部条目);
	} catch (e) {
		内容区.innerHTML = `<div class="空状态">加载出错：${转义HTML(e.message)}</div>`;
	}
	绑定全局事件();
});

// ==================== 侧边栏渲染 ====================
function 渲染侧边栏() {
	let html = '<div class="侧边栏标题">知识目录</div>';
	
	html += `<div class="导航组">
		<div class="导航大类 ${当前大类 === '全部' ? '激活' : ''}" data-大类="全部">
			<span class="大类图标">∑</span> 全部知识点
		</div>
	</div>`;

	全局领域.forEach(大类 => {
		const 是否激活大类 = 当前大类 === 大类.id;
		html += `<div class="导航组">`;
		
		html += `<div class="导航大类 ${是否激活大类 ? '激活' : ''}" data-大类="${转义HTML(大类.id)}">
			<span class="大类展开图标">${大类.子类 && 大类.子类.length ? '▸' : ''}</span>
			<span class="大类图标">${大类.图标 || '·'}</span> 
			<span class="大类文本">${转义HTML(大类.名称)}</span>
		</div>`;
		
		if (大类.子类 && 大类.子类.length > 0) {
			html += `<div class="导航子类列表 ${是否激活大类 ? '展开' : ''}">`;
			html += `<div class="导航子类 ${是否激活大类 && 当前子类 === '全部' ? '激活' : ''}" data-大类="${转义HTML(大类.id)}" data-子类="全部">全部子类</div>`;
			
			大类.子类.forEach(子类 => {
				const 是否激活子类 = 是否激活大类 && 当前子类 === 子类.id;
				html += `<div class="导航子类 ${是否激活子类 ? '激活' : ''}" data-大类="${转义HTML(大类.id)}" data-子类="${转义HTML(子类.id)}">
					${转义HTML(子类.名称)}
				</div>`;
			});
			html += `</div>`;
		}
		html += `</div>`;
	});

	侧边栏.innerHTML = html;
}

// ==================== 视图切换器 ====================
function 渲染视图切换器() {
	let 容器 = document.getElementById('视图切换容器');
	if (!容器) {
		容器 = document.createElement('div');
		容器.id = '视图切换容器';
		容器.className = '视图切换容器';
		内容区.prepend(容器);
	}

	let html = `<div class="形态切换">`;
	html += `<button class="形态按钮 ${当前形态 === '全部' ? '激活' : ''}" data-形态="全部">全部视图</button>`;
	全局形态列表.forEach(形态 => {
		html += `<button class="形态按钮 ${当前形态 === 形态.id ? '激活' : ''}" data-形态="${转义HTML(形态.id)}">
			${形态.图标 || ''} ${转义HTML(形态.名称)}
		</button>`;
	});
	html += `</div>`;
	容器.innerHTML = html;
}

// ==================== 数据过滤与渲染 ====================
function 取当前视图条目() {
	let 条目 = 全局全部条目;

	if (当前大类 !== '全部') 条目 = 条目.filter(项 => 项.msc === 当前大类);
	if (当前子类 !== '全部') 条目 = 条目.filter(项 => 项.子类 === 当前子类);
	if (当前形态 !== '全部') 条目 = 条目.filter(项 => 项.形态 === 当前形态);

	return 条目;
}

function 渲染卡片列表(数据列表) {
	const 网格 = document.createElement('div');
	网格.className = '卡片网格';

	if (!数据列表 || 数据列表.length === 0) {
		网格.innerHTML = '<div class="空状态">当前目录或视图下暂无条目</div>';
	} else {
		数据列表.forEach(条目 => {
			const 卡片 = document.createElement('div');
			卡片.className = '数学卡片';
			卡片._原始数据 = 条目;
			
			const 标题 = 高亮关键词(条目.标题 || '无标题', 当前搜索词);
			const 说明 = 高亮关键词(条目.简要说明 || '', 当前搜索词);
			const 公式 = 条目.公式 || '';
			
			const 形态标签 = 条目.形态 ? `<span class="标签 形态标签">${转义HTML(条目.形态)}</span>` : '';
			const 其他标签 = (条目.标签 || []).map(标签 => `<span class="标签">${高亮关键词(标签, 当前搜索词)}</span>`).join('');

			卡片.innerHTML = `
				<div class="卡片头部">
					<h3 class="卡片标题">${标题}</h3>
					<div class="卡片标签">${形态标签}${其他标签}</div>
				</div>
				<div class="卡片公式">${公式}</div>
				<div class="卡片说明">${说明}</div>
			`;
			网格.appendChild(卡片);
		});
	}
	
	const 旧网格 = 内容区.querySelector('.卡片网格');
	if (旧网格) 旧网格.remove();
	内容区.appendChild(网格);
	渲染数学公式(内容区);
	内容区.scrollTop = 0;
}

// ==================== 详情 ====================
function 打开详情(条目) {
	if (!条目) return;
	
	const 先修条目们 = (条目.先修 || []).map(id => {
		const 先修条目 = 全局全部条目.find(项 => 项.id === id);
		if (先修条目) return `<span class="先修链接" data-先修id="${转义HTML(id)}">${转义HTML(先修条目.标题)}</span>`;
		return `<span class="先修缺失">${转义HTML(id)}（未收录）</span>`;
	});
	const 先修HTML = 先修条目们.length > 0 ? 先修条目们.join('、') : '<span class="次要文字">暂无</span>';

	const 后续条目们 = 全局全部条目.filter(项 => (项.先修 || []).includes(条目.id)).map(项 => {
		return `<span class="先修链接" data-先修id="${转义HTML(项.id)}">${转义HTML(项.标题)}</span>`;
	});
	const 后续HTML = 后续条目们.length > 0 ? 后续条目们.join('、') : '<span class="次要文字">暂无</span>';
	
	let 详情文本 = 条目.详情 || '';
	详情文本 = 详情文本.replace(/\\\(/g, '$').replace(/\\\)/g, '$');
	详情文本 = typeof marked !== 'undefined' ? marked.parse(详情文本) : 详情文本.replace(/\n/g, '<br>');

	详情面板.innerHTML = `
		<button class="关闭按钮" id="关闭详情按钮" type="button">✖</button>
		<h2 class="详情标题">${转义HTML(条目.标题 || '无标题')}</h2>
		<div class="详情公式">${条目.公式 || ''}</div>
		<div class="详情元信息">
			<div><strong>形态：</strong>${转义HTML(条目.形态 || '未标注')}</div>
			${条目.iso章节 ? `<div><strong>ISO 80000-2：</strong>${转义HTML(条目.iso章节)}</div>` : ''}
			<div><strong>直接先修：</strong>${先修HTML}</div>
			<div><strong>后续依赖：</strong>${后续HTML}</div>
		</div>
		<div class="详情内容">${详情文本}</div>
	`;

	详情遮罩.hidden = false;
	document.body.style.overflow = 'hidden';
	渲染数学公式(详情面板);

	document.getElementById('关闭详情按钮').onclick = 关闭详情;

	详情面板.querySelectorAll('.先修链接').forEach(链接 => {
		链接.addEventListener('click', () => {
			const 目标 = 全局全部条目.find(项 => 项.id === 链接.dataset.先修id);
			if (目标) {
				关闭详情();
				打开详情(目标);
			}
		});
	});
}

function 关闭详情() {
	详情遮罩.hidden = true;
	document.body.style.overflow = '';
}

// ==================== 事件绑定 ====================
function 绑定全局事件() {
	侧边栏.addEventListener('click', (e) => {
		const 子类项 = e.target.closest('.导航子类');
		if (子类项) {
			当前大类 = 子类项.dataset.大类;
			当前子类 = 子类项.dataset.子类;
			当前搜索词 = '';
			搜索框.value = '';
			渲染侧边栏();
			渲染视图切换器();
			渲染卡片列表(取当前视图条目());
			关闭抽屉();
			return;
		}

		const 大类项 = e.target.closest('.导航大类');
		if (大类项) {
			const 点击的大类 = 大类项.dataset.大类;
			if (当前大类 === 点击的大类) {
				当前大类 = '全部';
				当前子类 = '全部';
			} else {
				当前大类 = 点击的大类;
				当前子类 = '全部';
			}
			当前搜索词 = '';
			搜索框.value = '';
			渲染侧边栏();
			渲染视图切换器();
			渲染卡片列表(取当前视图条目());
		}
	});

	内容区.addEventListener('click', (e) => {
		const 形态按钮 = e.target.closest('.形态按钮');
		if (形态按钮) {
			当前形态 = 形态按钮.dataset.形态;
			渲染视图切换器();
			渲染卡片列表(取当前视图条目());
			return;
		}

		const 卡片 = e.target.closest('.数学卡片');
		if (卡片 && 卡片._原始数据) {
			打开详情(卡片._原始数据);
		}
	});

	搜索框.addEventListener('input', 防抖((e) => {
		当前搜索词 = e.target.value.trim();
		const 关键词 = 当前搜索词.toLowerCase();
		
		if (!关键词) {
			渲染卡片列表(取当前视图条目());
			return;
		}

		const 过滤结果 = 全局全部条目.filter(条目 => {
			const 标题 = (条目.标题 || '').toLowerCase();
			const 说明 = (条目.简要说明 || '').toLowerCase();
			const 标签 = (条目.标签 || []).join(' ').toLowerCase();
			return 标题.includes(关键词) || 说明.includes(关键词) || 标签.includes(关键词);
		});
		渲染卡片列表(过滤结果);
	}, 300));

	菜单按钮.addEventListener('click', () => {
		侧边栏.classList.add('展开');
		侧边遮罩.hidden = false;
	});
	侧边遮罩.addEventListener('click', 关闭抽屉);
	
	// 【修复】绑定主题按钮点击事件
	主题按钮.addEventListener('click', 切换主题);
	
	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && !详情遮罩.hidden) 关闭详情();
	});
}

function 关闭抽屉() {
	侧边栏.classList.remove('展开');
	侧边遮罩.hidden = true;
}

// ==================== 主题 ====================
function 初始化主题() {
	const 保存的主题 = localStorage.getItem('数学主题') || '浅色';
	document.documentElement.setAttribute('data-主题', 保存的主题);
	主题按钮.textContent = 保存的主题 === '浅色' ? '🌙' : '☀️';
	同步代码高亮主题(保存的主题);
}

function 切换主题() {
	const 当前主题 = document.documentElement.getAttribute('data-主题');
	const 新主题 = 当前主题 === '浅色' ? '深色' : '浅色';
	document.documentElement.setAttribute('data-主题', 新主题);
	localStorage.setItem('数学主题', 新主题);
	主题按钮.textContent = 新主题 === '浅色' ? '🌙' : '☀️';
	同步代码高亮主题(新主题);
}

function 同步代码高亮主题(主题) {
	const 亮色表 = document.getElementById('代码主题');
	const 暗色表 = document.getElementById('代码暗色主题');
	if (主题 === '深色') {
		亮色表.disabled = true;
		暗色表.disabled = false;
	} else {
		亮色表.disabled = false;
		暗色表.disabled = true;
	}
}