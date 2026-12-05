// 加载索引数据
async function 获取索引() {
	try {
		const 响应 = await fetch('索引.json');
		if (!响应.ok) throw new Error('无法读取索引文件');
		return await 响应.json();
	} catch (错误) {
		console.error('加载索引失败:', 错误);
		return { 形态: [] };
	}
}

// 加载 MSC 领域骨架
async function 获取领域() {
	try {
		const 响应 = await fetch('领域.json');
		if (!响应.ok) throw new Error('无法读取领域文件');
		return await 响应.json();
	} catch (错误) {
		console.error('加载领域失败:', 错误);
		return [];
	}
}

// 核心：按“中文大类文件夹”和“形态文件”组合加载数据
async function 加载全部知识条目(形态列表, 领域列表) {
	const 全部条目 = [];
	const 请求队列 = [];

	// 防御性判断：如果参数不是数组，直接停止，防止报错
	if (!Array.isArray(形态列表) || !Array.isArray(领域列表)) {
		console.error("加载器错误：形态列表或领域列表不是数组", 形态列表, 领域列表);
		return [];
	}

	形态列表.forEach(形态 => {
		领域列表.forEach(领域 => {
			// 直接使用中文名称拼接路径，并对中文进行 URL 编码以防万一
			const 文件夹名 = encodeURIComponent(领域.名称);
			const 文件名 = encodeURIComponent(形态.id);
			const 路径 = `数据/${文件夹名}/${文件名}.json`;
			
			const 请求任务 = fetch(路径)
				.then(响应 => {
					// 如果这个学科没有这种形态的文件，直接跳过
					if (!响应.ok) return null; 
					return 响应.json();
				})
				.then(数据 => {
					if (数据 && Array.isArray(数据)) {
						数据.forEach(条目 => {
							// 自动补全形态和 msc 领域代码，JSON 里不用写
							条目.形态 = 形态.id;
							条目.msc = 领域.id;
							全部条目.push(条目);
						});
					}
				})
				.catch(() => {});
			
			请求队列.push(请求任务);
		});
	});

	await Promise.all(请求队列);
	return 全部条目;
}