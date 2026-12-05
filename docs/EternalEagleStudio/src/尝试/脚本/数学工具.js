// 渲染页面内的所有公式
function 渲染数学公式(容器元素) {
	if (typeof katex === 'undefined') return;

	const 公式节点们 = 容器元素.querySelectorAll('.卡片公式, .详情公式');
	公式节点们.forEach(节点 => {
		// 如果已经渲染过（包含 katex 标签），则跳过，防止重复渲染
		if (节点.querySelector('.katex')) return;

		let 原始文本 = 节点.innerText.replace(/\$\$/g, '').trim();
		if (原始文本) {
			try {
				katex.render(原始文本, 节点, {
					throwOnError: false,
					displayMode: true
				});
			} catch (e) {
				console.error("公式渲染出错:", 原始文本, e);
			}
		}
	});

	if (typeof renderMathInElement !== 'undefined') {
		renderMathInElement(容器元素, {
			delimiters: [
				{left: '$$', right: '$$', display: true},
				{left: '$', right: '$', display: false},
				{left: '\\(', right: '\\)', display: false},
				{left: '\\[', right: '\\]', display: true}
			],
			throwOnError: false
		});
	}
}

// 防抖函数
function 防抖(回调, 延迟 = 300) {
	let 计时器;
	return function (...参数) {
		clearTimeout(计时器);
		计时器 = setTimeout(() => 回调.apply(this, 参数), 延迟);
	};
}

// 安全转义 HTML
function 转义HTML(文本) {
	return String(文本 ?? '')
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

// 搜索词高亮
function 高亮关键词(文本, 关键词) {
	if (!关键词) return 转义HTML(文本);
	const 安全文本 = 转义HTML(文本);
	if (!安全文本) return '';
	// 使用正则全局替换，忽略大小写
	const 正则 = new RegExp(`(${关键词.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
	return 安全文本.replace(正则, '<mark class="搜索高亮">$1</mark>');
}