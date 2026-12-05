📖 网页语言速查大全 — 系统说明书

项目名称：衡鹰工作室 / EternalEagleStudio — 网页语言速查大全
架构模式：前端视图 (HTML/CSS/JS) + 清单渲染 (Manifest) + 分片数据源 (JSON Data) 分离架构
文档版本：v3.1.0
编写日期：2024-05-24
最后更新：2026-10-27

---

1. 系统简介

本项目是一个用于快速查阅 Web 开发核心语言语法的轻量级知识库，覆盖 HTML、CSS、JavaScript、PHP、Node.js 五大语言。

系统采用 「清单 (Manifest) + 数据分片 (Data Shards)」 的设计理念：

· HTML 只负责 UI 渲染与交互逻辑；
· xxx_data.json（清单） 记录分类目录与索引；
· data/*.json（分片） 按分类独立存储具体的语法卡片。

这种设计彻底解决了单 JSON 文件过大导致的加载卡顿问题，配合 Promise.allSettled 并发请求，实现毫秒级的按需加载与全局搜索。

v3.1 核心更新

1. JavaScript 数据源全面体系化：从 8 个分类扩展到 17 个分类、约 146 张卡片，覆盖基础、函数、数组、对象、ES6+、异步、DOM、网络存储、正则、错误调试、日期国际化、安全、手写实现、性能、工程化、设计模式、测试。
2. 新增 9 个 JS 专题分类：正则表达式、错误与调试、日期与国际化、安全与防御、手写实现、性能优化、模块与工程化、设计模式、测试。
3. 移动端防挤压：彻底修复长代码、长文本在 Flexbox/Grid 中的溢出与竖排问题（详见第 7 节）。
4. 数据合法性约束明确化：所有分片必须为合法 JSON 数组，缺必填字段的条目会被前端静默丢弃。

---

2. 目录结构规范

建议严格按以下结构组织文件，fetch() 的相对路径依赖于此：

```text
？More？/Education/Language/ProgrammingLanguage/
│
├── 代码语言模板生成器.html        ← 可视化一键生成与打包工具
│
├── HTML/
│   ├── HTML.html                  ← 前端视图
│   ├── HTML-NOTES.md              ← HTML 特有决策记录
│   ├── html_data.json             ← 清单文件
│   └── data/                      ← 分片目录（12 个分类）
│       ├── document.json          ← 文档与元信息
│       ├── global.json            ← 全局属性
│       ├── form.json              ← 表单控件
│       ├── text.json              ← 文本语义
│       ├── table.json             ← 表格
│       ├── media.json             ← 图片与音视频
│       ├── layout.json            ← 结构语义
│       ├── embed.json             ← 嵌入与图形
│       ├── interactive.json       ← 交互与高级
│       ├── security.json          ← 安全策略（CSP/SRI）
│       ├── a11y.json              ← 无障碍与 ARIA
│       └── legacy.json            ← 废弃与字符实体
│
├── CSS/
│   ├── CSS.html
│   ├── CSS-NOTES.md
│   ├── css_data.json
│   └── data/                      ← 分片目录（8 个分类）
│       ├── layout.json            ← 布局与定位
│       ├── boxmodel.json          ← 盒模型与尺寸
│       ├── typography.json        ← 文本与排版
│       ├── color-bg.json          ← 颜色与背景
│       ├── animation.json         ← 动画与变换
│       ├── selector.json          ← 选择器与变量
│       ├── interaction.json       ← 交互与状态
│       └── responsive.json        ← 响应式与单位
│
├── JavaScript/
│   ├── JavaScript.html
│   ├── JS-NOTES.md                ← JS 特有决策记录
│   ├── js_data.json               ← 清单文件（17 个分类）
│   └── data/                      ← 分片目录（17 个分类）
│       ├── basics.json            ← 基础与数据类型（10）
│       ├── function.json          ← 函数与作用域（13）
│       ├── array.json             ← 数组与高阶方法（9）
│       ├── object.json            ← 对象与类（12）
│       ├── es6plus.json           ← ES6+ 现代特性（11）
│       ├── async.json             ← 异步与事件循环（8）
│       ├── dom.json               ← DOM 与事件（12）
│       ├── browser.json           ← 网络与存储（12）
│       ├── regex.json             ← 正则表达式（7）
│       ├── error-debug.json       ← 错误与调试（6）
│       ├── date-i18n.json         ← 日期与国际化（6）
│       ├── security.json          ← 安全与防御（7）
│       ├── handwritten.json       ← 手写实现（8）
│       ├── perf.json              ← 性能优化（6）
│       ├── module-eng.json        ← 模块与工程化（6）
│       ├── design-patterns.json   ← 设计模式（7）
│       └── testing.json           ← 测试（6）
│
├── PHP/
│   ├── PHP.html
│   ├── php_data.json
│   └── data/                      ← 分片目录（8 个分类）
│       ├── basics.json
│       ├── string_array.json
│       ├── function.json
│       ├── oop.json
│       ├── file_request.json
│       ├── database.json
│       ├── security.json
│       └── session_error.json
│
└── Node/
	├── Node.html
	├── node_data.json
	└── data/                      ← 分片目录（8 个分类）
		├── basics.json
		├── module.json
		├── fs.json
		├── path_url.json
		├── http.json
		├── events_stream.json
		├── crypto.json
		└── process_os.json
```

括号内数字为当前卡片数（截至 v3.1）。新增卡片时无需改结构，只需在对应分片数组末尾追加对象。

---

3. 数据结构定义与 API 约束

数据源分为「清单文件」与「分片文件」，所有数据必须严格遵守以下结构。

3.1 清单文件结构（xxx_data.json）

字段 类型 必填 说明
version Number 是 版本号，当前为 2 或 3
title String 是 页面主标题
color String 是 主色调（HEX 格式，如 #e5c209）
placeholder String 是 搜索框提示语
categories Array 是 分类数组，包含所有分片信息

categories 数组内每项：

· id (String)：分类唯一标识，英文，用于数据关联与 URL 锚点；
· name (String)：分类显示名称；
· file (String)：分片 JSON 的相对路径，如 data/layout.json。

3.2 分片数据卡片结构（data/*.json）

每个分片是一个 JSON 数组，数组中的每个对象代表一张知识卡片。

字段 类型 必填 约束与说明
name String 是 方法名 / 标签名，作为卡片主标题
desc String 是 简介，简要说明语法作用
syn String 是 语法 / 赋值；换行必须用 \n
use String 是 如何使用，介绍应用场景或注意事项
parse String 是 解析说明，解释底层原理或浏览器行为
props Array 否 进阶属性组，用于渲染多级嵌套枚举或参数列表

3.3 进阶结构：props 与 options

```json
"props": [
  {
	"key": "定位类型",
	"val": "控制元素相对于谁进行偏移：",
	"syn": "position: absolute;",
	"options": [
	  {
		"key": "relative",
		"val": "相对定位，不脱离文档流",
		"syn": "position: relative;"
	  }
	]
  }
]
```

· props[].key：属性标题
· props[].val：属性描述
· props[].syn：该组通用代码（可选）
· props[].options：枚举值列表（可选）
· options[].key / val / syn：枚举项的名称、说明、示例代码

3.4 安全机制与约束力

1. 类型约束：name/desc/syn/use/parse 必须为字符串，props 必须为数组。
2. 转义约束：syn 中的双引号需转义为 \"；HTML 标签无需手动转义，前端 esc() 会自动处理，防止 XSS。
3. 空值约束：严禁必填字段缺失或为 null，否则该条目会被前端过滤器直接丢弃（不报错，但卡片不显示）。
4. JSON 合法性：分片必须是合法 JSON 数组，否则该分类整体加载失败，其余分类仍正常显示并给出提示。

---

4. 运行与部署指南

4.1 本地测试（非常重要）

⚠️ 警告：由于浏览器 CORS（同源策略）限制，直接双击 HTML（file:// 协议）无法通过 fetch() 读取本地 JSON，页面会提示「清单加载失败」。

正确方式：必须通过 HTTP 服务器运行。

· VS Code：安装 Live Server 插件，右键 HTML → "Open with Live Server"。
· Python：在项目根目录运行 python -m http.server 8080，访问 http://127.0.0.1:8080。
· Node：npx serve 或 npx http-server。

4.2 线上部署

纯静态架构，无需后端，可部署至：

· GitHub Pages（推荐）
· Vercel / Netlify
· 任何支持静态托管的服务器 / 虚拟主机

---

5. 页面生成器使用说明

代码语言模板生成器.html 是一款可视化工具，避免每次新建语言都手写 HTML/CSS。

1. 修改模板：内置带有「分类筛选、异步加载」的完整 HTML 模板。
2. 移动端防挤压（v3 新增）：模板已包含 flex: 1 1 180px、word-break、min-width: 0 等防溢出代码，手机端阅读体验良好。
3. 预览与打包：点击「预览」用 Mock 数据查看真实效果；点击「打包 ZIP」一键下载所有页面 HTML 与空 JSON 清单模板。

生成器支持的占位符：{{TITLE}}、{{COLOR}}、{{DATA_FILE}}、{{PLACEHOLDER}}。

---

6. 日常维护与扩展

6.1 新增一张语法卡片

无需修改任何 HTML/CSS/JS：

1. 找到对应分片（如 JavaScript/data/array.json）；
2. 在数组末尾追加一个符合第 3 节约束的对象；
3. 刷新页面即可看到新卡片，分类计数自动更新。

6.2 新增一个分类

以 JavaScript 为例：

1. 在 JavaScript/data/ 下新建 newtopic.json，内容写 []（或填入数据）；
2. 打开 js_data.json，在 categories 数组末尾追加：
   ```json
   { "id": "newtopic", "name": "新专题", "file": "data/newtopic.json" }
   ```
3. 刷新页面，顶部分类栏自动多出按钮。

6.3 新增一门语言

1. 用生成器生成该语言的 HTML 与空清单；
2. 按第 3 节结构编写分片；
3. 在生成器配置表中增加一行并重新打包，或手动复制一份 JavaScript.html 改写 MANIFEST_URL。

6.4 批量校验 JSON 合法性

修改多个分片后，建议用以下命令逐个校验：

```bash
for f in JavaScript/data/*.json; do
  node -e "JSON.parse(require('fs').readFileSync('$f','utf8'))" \
	&& echo "OK $f" || echo "FAIL $f"
done
```

校验清单文件：

```bash
node -e "JSON.parse(require('fs').readFileSync('JavaScript/js_data.json','utf8'))" \
  && echo "OK js_data"
```

6.5 维护节奏建议

· 每周或每两周检查一次各语言新版规范，更新对应分片；
· 每次批量修改后跑一遍 6.4 的校验脚本；
· 新增/删除分类时同步更新本说明书第 2 节的数据规模标注。

---

7. 数据规模概览（v3.1）

语言 分类数 卡片数（约） 说明
HTML 12 — 覆盖文档、表单、文本、表格、媒体、布局、嵌入、交互、安全、无障碍、废弃
CSS 8 — 覆盖布局、盒模型、排版、颜色背景、动画、选择器、交互、响应式
JavaScript 17 146 体系化覆盖前端到工程化，含手写实现、设计模式、测试
PHP 8 — 覆盖基础、字符串数组、函数、OOP、文件请求、数据库、安全、会话错误
Node.js 8 — 覆盖全局对象、模块、文件系统、路径 URL、HTTP、事件流、加密、进程

JS 的 17 个分类与卡片数明细见第 2 节目录树中的括号标注。

---

8. 常见问题排查（FAQ）

Q1：长代码（如很长的 URL 或函数名）把右侧边框撑破，或文字变成竖排单列？
这是移动端 Flexbox 的经典问题。v3.0 已修复：确保 .f .v 有 min-width: 0，.prop-val 有 flex: 1 1 180px，.code 有 word-break: break-all。若用生成器生成，请重新打包最新版。

Q2：页面显示「清单加载失败」？
90% 是直接双击打开了 HTML。请用本地服务器（Live Server / Python http.server）运行；若已用服务器，检查 xxx_data.json 的相对路径与文件名大小写。

Q3：卡片不显示或显示不全？
打开浏览器控制台（F12），检查：

· 该数据条目是否缺少必填字段（name 等）；
· JSON 是否有语法错误（多余逗号、未转义引号）；
· 对应分片是否在 categories 中被引用。

Q4：搜索某个关键词搜不到新卡片？
确认新卡片已保存到文件、刷新页面（浏览器可能缓存 JSON，前端已加 cache: "no-cache"，但仍建议强制刷新）。搜索会匹配 name/desc/syn/use/parse 以及 props 内的所有文本。

Q5：分类栏数量与卡片数对不上？
分类计数来自实际加载成功的分片。若某分片加载失败，该分类计数为 0，卡片列表顶部会出现「以下分类加载失败」提示。按提示修复对应文件即可。

Q6：如何确认所有分片都合法？
执行 6.4 的批量校验脚本，输出全部为 OK 即合法。

---

9. 更新日志（Changelog）

v3.1.0（2026-10-27）

· JavaScript 数据体系化：分类从 8 个扩展到 17 个，卡片约 146 张。
· 新增 9 个 JS 专题：正则表达式、错误与调试、日期与国际化、安全与防御、手写实现、性能优化、模块与工程化、设计模式、测试。
· 现有分片扩充：basics、function、object、dom、async、browser 均有新增卡片。
· 说明书同步更新：补充数据规模概览、批量校验脚本、维护节奏建议。

v3.0.0（2026-10-27）

· 数据大扩充：五大语言数据源全面系统化重构。
· UI 修复：彻底解决移动端长文本、长代码的 Flexbox 溢出与挤压缩放问题。
· 生成器升级：同步最新防溢出 CSS 模板，强化 Mock 测试数据。

v2.0.0（2026-10-26）

· 架构升级：全面采用「清单 + 分片」异步加载模式。
· 引入可视化工具：「代码语言模板生成器」。

---

10. 文件清单与维护责任

文件 作用 修改频率
xxx.html 前端视图，通常无需改动 极低
xxx_data.json 清单，新增/删除分类时改 低
data/*.json 分片数据，日常维护主战场 高
代码语言模板生成器.html 生成新语言页面 极低
说明书Documentation.md 本文件，架构或规模变化时更新 低

---

本说明书随项目迭代持续更新。若发现文档与代码不一致，以代码为准，并请同步修订本文档。