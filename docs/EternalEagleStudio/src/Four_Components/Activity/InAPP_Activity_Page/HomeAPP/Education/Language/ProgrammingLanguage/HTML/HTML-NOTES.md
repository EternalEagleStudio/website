# HTML 知识库维护备忘

> 只记录 HTML 特有的决策，通用架构、数据结构、部署方式见根目录 `说明书Documentation.md`。

## 1. 分类边界

| 分类 id | 讲什么 | 不讲什么 |
|---|---|---|
| document | head / meta / link / script 等标签的**语法与属性** | 脚本加载时序、CSP 指令体系 |
| global | 全局属性的**定义与映射** | data-* 作为跨语言通道的用法 |
| form | 表单控件的**类型、属性、校验** | 后端如何读取提交数据 |
| security | CSP 指令体系、SRI 机制**完整细节** | meta 作为 CSP 降级手段的局限 |
| interop | HTML **对外暴露的接口契约** | 其他语言的语法与 API |

## 2. interop 分类的写作约束

- **只写 HTML 侧契约**：讲「HTML 提供了什么钩子」，不讲「JS 怎么用这个钩子」「PHP 怎么读这个字段」。
- **交叉引用而非重复**：标签语法指向 document，CSP 指令指向 security，控件属性指向 form。
- **时序优先于 API**：defer/async/module 这类时序契约是重点，具体 DOM API 不在本类展开。
- **不追框架**：React/Vue 的注水细节、Next/Nuxt 的约定不收录，只写标准 HTML 能力。

## 3. 字段书写约定

- `syn` 中的双引号转义为 `\"`，换行用 `\n`。
- `props[].options[].syn` 涉及代码时用单引号包字符串内部，避免 JSON 转义。
- 无赋值的项（如「中文名」类元信息）`syn` 写 `—`。

## 4. 待办

- [ ] 补充「自定义元素与 Web Components 的挂载契约」（`is`、`slot`、`<template shadowrootmode>`）。
- [ ] 补充「与 PWA 的契约」（`link rel=manifest`、`theme-color`、Service Worker 注册时机）。
- [ ] 核实 `<search>` 元素在主流屏幕阅读器中的地标支持度。