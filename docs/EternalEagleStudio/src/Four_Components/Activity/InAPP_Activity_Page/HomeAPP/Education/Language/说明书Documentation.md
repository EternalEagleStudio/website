📖 网页语言速查大全 - 系统说明书 (Documentation)

项目名称：衡鹰工作室 / EternalEagleStudio - 网页语言速查大全
架构模式：前端视图 (HTML/CSS/JS) + 清单渲染 (Manifest) + 分片数据源 (JSON Data) 分离架构
编写日期：2024-05-24（最后更新：2026-10-27）
文档版本：v3.0.0

---

## 1. 系统简介

本项目是一个用于快速查阅 Web 开发核心语言（HTML、CSS、JavaScript、PHP、Node.js）语法的轻量级知识库。

系统经历了重大架构升级，目前采用 **“清单 (Manifest) + 数据分片 (Data Shards)”** 的设计理念：
*   **HTML** 仅负责 UI 渲染与交互逻辑；
*   **`xxx_data.json` (清单)** 负责记录分类目录和索引；
*   **`data/*.json` (分片)** 按分类独立存储具体的语法卡片。

这种设计彻底解决了单 JSON 文件过大导致的加载卡顿问题，配合异步的 `Promise.allSettled` 并发请求，实现了毫秒级的按需加载与全局搜索。

**v3.0 核心更新**：
1. 五大语言数据源全面扩充，均已达到体系化级别（涵盖前端、后端、安全、性能、底层原理）。
2. 彻底修复了移动端长代码、长文本撑破卡片及挤压竖排的 Flexbox 溢出问题。
3. 页面生成器内置模板同步升级，新增「响应式防挤压」特性。

---

## 2. 目录结构规范

建议您在部署时，严格按照以下目录结构组织文件，以确保 `fetch()` 能够正确读取数据：

```text
？More？/Education/Language/ProgrammingLanguage/
│
├── 代码语言模板生成器.html       ← 可视化一键生成与打包工具
│
├── HTML/
│   ├── HTML.html                ← 前端视图
│   ├── HTML-NOTES.md               ← 新增，HTML 特有决策记录
│   ├── html_data.json           ← 清单文件
│   └── data/                    ← 分片数据目录 (12个分类)
│       ├── document.json        ← 文档与元信息
│       ├── global.json          ← 全局属性（新增）
│       ├── form.json            ← 表单控件
│       ├── text.json            ← 文本语义
│       ├── table.json           ← 表格
│       ├── media.json           ← 图片与音视频
│       ├── layout.json          ← 结构语义
│       ├── embed.json           ← 嵌入与图形
│       ├── interactive.json     ← 交互与高级
│       ├── security.json        ← 安全策略（CSP/SRI）（新增）
│       ├── a11y.json            ← 无障碍与 ARIA（新增）
│       └── legacy.json          ← 废弃与字符实体（新增）
│
├── CSS/
│   ├── CSS.html
│   ├── CSS-NOTES.md                ← 新增，CSS 特有决策记录
│   ├── css_data.json            ← 清单文件
│   └── data/                    ← 分片数据目录 (8个分类)
│       ├── layout.json          ← 布局与定位
│       ├── boxmodel.json        ← 盒模型与尺寸
│       ├── typography.json      ← 文本与排版
│       ├── color-bg.json        ← 颜色与背景（新增）
│       ├── animation.json       ← 动画与变换
│       ├── selector.json        ← 选择器与变量（新增）
│       ├── interaction.json     ← 交互与状态（新增）
│       └── responsive.json      ← 响应式与单位（新增）
│
├── JavaScript/
│   ├── JavaScript.html
│   ├── js_data.json             ← 清单文件
│   └── data/                    ← 分片数据目录 (8个分类)
│       ├── basics.json          ← 基础与数据类型（新增）
│       ├── function.json        ← 函数与作用域（新增）
│       ├── array.json           ← 数组与高阶方法（新增）
│       ├── object.json          ← 对象与类（新增）
│       ├── es6plus.json         ← ES6+ 现代特性（新增）
│       ├── async.json           ← 异步与事件循环
│       ├── dom.json             ← DOM与事件
│       └── browser.json         ← 网络与存储（新增）
│
├── PHP/
│   ├── PHP.html
│   ├── php_data.json            ← 清单文件
│   └── data/                    ← 分片数据目录 (8个分类)
│       ├── basics.json          ← 基础与超全局变量（新增）
│       ├── string_array.json    ← 字符串与数组（新增）
│       ├── function.json        ← 函数与闭包（新增）
│       ├── oop.json             ← 面向对象与命名空间（新增）
│       ├── file_request.json    ← 文件与请求处理（新增）
│       ├── database.json        ← 数据库操作 (PDO)
│       ├── security.json        ← 安全防御
│       └── session_error.json   ← 会话与错误处理（新增）
│
└── Node/
    ├── Node.html
    ├── node_data.json           ← 清单文件
    └── data/                    ← 分片数据目录 (8个分类)
        ├── basics.json          ← 全局对象与基础（新增）
        ├── module.json          ← 模块系统 Module（新增）
        ├── fs.json              ← 文件系统
        ├── path_url.json        ← 路径与 URL（新增）
        ├── http.json            ← HTTP 与网络
        ├── events_stream.json   ← 事件与流 Stream（新增）
        ├── crypto.json          ← 加密与安全
        └── process_os.json      ← 进程与系统操作（新增）
```

---

3. 数据结构定义与 API 约束力

本系统的数据源分为“清单文件”与“分片文件”两种，所有的数据必须严格遵守以下结构约束。

3.1 清单文件结构 (xxx_data.json)

清单文件用于告诉页面有哪些分类，以及去哪里加载对应的分片。

字段名 类型 必填 说明
version Number 是 版本号，当前为 2 或 3
title String 是 页面主标题
color String 是 主色调（HEX格式）
placeholder String 是 搜索框提示语
categories Array 是 核心。分类数组，包含所有分片的信息

categories 数组内的对象：

· id (String): 分类唯一标识（英文，用于数据关联）。
· name (String): 分类显示名称。
· file (String): 分片 JSON 文件的相对路径（如 data/layout.json）。

3.2 分片数据卡片结构 (data/*.json)

每个分片文件是一个 JSON 数组，数组中的每一个对象代表一张知识卡片。

字段名 (Key) 类型 必填 约束条件与说明
name String 是 方法名 / 标签名。作为卡片的主标题。
desc String 是 简介。简要说明该语法的作用。
syn String 是 赋值 / 语法。若需换行，必须使用 \n。
use String 是 如何使用。介绍应用场景或注意事项。
parse String 是 解析说明。解释底层原理或浏览器行为。
props Array 否 进阶属性组。用于渲染多级嵌套的枚举值或参数列表。

3.3 进阶结构：props 与 options

如果某个标签/属性有大量子选项，可以使用 props 进行结构化展示：

```json
"props": [
  {
    "key": "定位类型",              // 属性标题
    "val": "控制元素相对于谁进行偏移：", // 属性描述
    "syn": "position: absolute;",    // 可选的该组通用代码
    "options": [                     // 可选：枚举值列表
      { 
        "key": "relative", 
        "val": "相对定位，不脱离文档流", 
        "syn": "position: relative;" 
      }
    ]
  }
]
```

3.4 安全机制与约束力

1. 类型约束：所有字段必须为字符串，props 为数组。
2. 转义约束：syn 字段中若包含双引号 "，必须转义为 \"；包含 HTML 标签无需手动转义，前端的 esc() 函数会自动处理，防止 XSS 注入。
3. 空值约束：严禁必填字段缺失或值为 null，否则该条目将被前端过滤器直接丢弃。

---

4. 运行与部署指南

4.1 本地测试（非常重要）

⚠️ 警告：由于浏览器的 CORS（同源策略）限制，直接双击 HTML 文件（file:// 协议）无法通过 fetch() 读取本地的 JSON 文件。页面会提示“清单加载失败”。

· 正确方式：必须通过 HTTP 服务器运行。
  · VS Code：安装 Live Server 插件，右键 HTML 选择 "Open with Live Server"。
  · Python：在项目根目录运行 python -m http.server 8080，然后访问 http://127.0.0.1:8080。

4.2 线上部署

本项目为纯静态架构，无需任何后端环境，可直接部署至：

· GitHub Pages（推荐）
· Vercel / Netlify
· 任何支持静态托管的服务器 / 虚拟主机

---

5. 页面生成器使用说明 (代码语言模板生成器.html)

为了避免每次新建语言都要手写 HTML 和 CSS，项目中提供了一款强大的可视化生成工具：

1. 修改模板：生成器中内置了带有“分类筛选、异步加载”的完整 HTML 模板。
2. 移动端防挤压（v3 新增）：内置模板已包含 flex: 1 1 180px 和 word-break 等强力防溢出代码，生成的页面在手机端阅读体验极佳。
3. 预览与打包：点击预览可直接查看带 Mock 数据的真实效果；点击“打包 ZIP”，即可一键下载所有页面的 HTML 以及空的 JSON 清单模板。

---

6. 日常维护与扩展

6.1 如何新增语法卡片？

无需修改任何 HTML/CSS/JS，只需：

1. 找到对应的分片文件（如 CSS/data/layout.json）。
2. 在数组末尾追加一个符合第 3 节“数据结构”约束的对象。
3. 刷新页面即可看到新卡片，分类计数会自动更新。

6.2 如何新增一个分类？

以 JavaScript 为例：

1. 在 JavaScript/data/ 下新建 promise.json，内容写 []（或填入数据）。
2. 打开 js_data.json（清单），在 categories 数组中追加：
   { "id": "promise", "name": "Promise 专题", "file": "data/promise.json" }。
3. 刷新页面，顶部分类栏会自动多出一个按钮。

---

7. 常见问题排查 (FAQ)

· 问题：长代码（如很长的 URL 或函数名）把右侧边框撑破了，或者文字变成竖排单列？
  · 解答：这是移动端 Flexbox 布局的经典问题。在 v3.0 版本中已彻底修复，请确保 .f .v 有 min-width: 0，.prop-val 有 flex: 1 1 180px，且 .code 有 word-break: break-all。如果你是用生成器生成的页面，请重新打包最新版。
· 问题：页面显示“清单加载失败”？
  · 解答：90% 是因为直接双击打开了 HTML，请使用本地服务器（如 Live Server）运行；或者检查 xxx_data.json 的相对路径是否正确。
· 问题：卡片不显示或显示不全？
  · 解答：打开浏览器控制台（F12），检查该数据条目是否缺少必填字段（如 name），或者 JSON 格式是否有语法错误。

---

8. 更新日志 (Changelog)

· v3.0.0 (2026-10-27)
  · 数据大扩充：HTML、CSS、JS、Node.js、PHP 五大语言数据源全面系统化重构。
  · UI 修复：彻底解决移动端长文本、长代码的 Flexbox 布局溢出、挤压缩放问题。
  · 生成器升级：同步最新的防溢出 CSS 模板，强化 Mock 测试数据。
· v2.0.0 (2026-10-26)
  · 架构升级，全面采用清单（Manifest）加分片（Data Shards）的异步加载模式。
  · 引入可视化的「代码语言模板生成器」。

---

