# CSS 知识库维护备忘

> 本文档只记录 CSS 特有的决策，通用架构、数据结构、部署方式见根目录 `说明书Documentation.md`。

## 1. 分类与 W3C 模块映射

| 分类 id | 分类名 | 对应 W3C 模块 |
|---|---|---|
| layout | 布局与定位 | CSS Box Model / Flexbox / Grid / Positioned Layout |
| boxmodel | 盒模型与尺寸 | CSS Box Model / Sizing |
| typography | 文本与排版 | CSS Fonts / Text |
| color-bg | 颜色与背景 | CSS Color / Backgrounds and Borders |
| animation | 动画与变换 | CSS Transitions / Animations / Transforms |
| selector | 选择器与伪类 | Selectors |
| variables | 自定义属性 (变量) | CSS Custom Properties / Properties and Values API |
| math-functions | 数学函数 | CSS Values and Units (math functions) |
| interaction | 交互与状态 | CSS UI |
| responsive | 响应式与单位 | Media Queries / Values and Units |
| modern-layout | 现代布局增强 | CSS Anchor Positioning / Grid (subgrid) |
| modern-animation | 现代动画与过渡 | View Transitions / Scroll-driven Animations |
| modern-condition | 条件与容器查询 | Conditional Rules / Containment / Selectors (:has) |
| modern-color | 现代颜色函数 | CSS Color 4/5 |
| modern-nesting | 原生嵌套与高亮 | CSS Nesting / Pseudo-Elements |

## 2. Baseline 标注约定

- `parse` 字段中必须标注 Baseline 状态与浏览器版本。
- **Widely available**：可直接作为核心卡片收录，无需回退提示。
- **Newly available**：收录，但 `parse` 中注明版本号，`use` 中建议 `@supports` 检测。
- **Limited**：收录但必须明确标注“非全浏览器可用”，并给出回退方案（如滚动驱动动画）。
- 暂不收录：跨文档视图过渡（Firefox 未实现）、`if()` 在 Safari 中的支持待核实——等 Baseline 状态更新后再收录。

## 3. 字段书写约定

- `props[].options[].syn` 中涉及 CSS 类型语法时，用单引号 `'<color>'` 而非双引号，避免 JSON 转义。
- 无赋值的项（如“中文名”）`syn` 写 `—`，不写空字符串。
- 术语引用用中文引号「」，避免与 JSON 字符串引号冲突。
- `syn` 中的换行必须用 `\n`，不要贴入实际换行符。

## 4. 分类拆分决策记录

- **variables 从 selector 独立**：原 `selector.json` 混有变量与选择器，变量内容（`var()`、`@property`、保证无效值）信息密度高，独立成类便于搜索和维护。
- **math-functions 从 responsive 独立**：`calc()`/`min()`/`max()`/`clamp()` 属于 CSS Values and Units 模块，与媒体查询/视口单位不是同一模块，独立更符合 W3C 组织方式。
- **modern-* 系列独立**：2026 年新近可用/有限可用的特性单独成类，避免与“广泛可用”的基础特性混排，便于读者区分“可放心用”与“需检测”。

## 5. 待办与待核实

- [ ] 核实 `if()` 在 Safari 中的支持情况，决定是否从“暂不收录”转为收录。
- [ ] 跟踪跨文档视图过渡的 Firefox 实现进度。
- [ ] 补充 `CSS Logical Properties`（margin-inline、padding-block 等）的卡片。
- [ ] 补充 `CSS Containment`（contain、content-visibility）的卡片。
- [ ] 对照 MDN CSS Reference 索引，检查 15 个分类是否有属性级遗漏。