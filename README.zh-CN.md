<div align="center">

# WebMCP FormKit

**把普通 HTML 表单变成声明式 WebMCP 工具表面。**

[English](README.md)

</div>

Chrome 的实验性 Lighthouse Agentic Browsing 审计已经开始把“网页是否方便智能体使用”作为一种网页质量信号。对很多站点来说，最低成本的入口不是重写产品，而是在已有表单上补充声明式 WebMCP 元数据。

`webmcp-formkit` 就是为这件事做的本地 CLI。

它会扫描静态 HTML，推断可用的 WebMCP 属性，报告缺失项，并可自动注入：

- `toolname`
- `tooldescription`
- `toolparamdescription`

不需要 API key。不跑浏览器。不调用模型。

## 为什么做这个

大多数网站已经有很多有价值的表单：注册、搜索、联系、询价、预约、销售线索、客服、结账步骤、后台操作。

人类可以从标签和上下文理解这些表单。智能体需要更稳定的契约。Chrome 的 WebMCP 方向让这一点变得具体：同一个表单既可以继续服务用户，也可以用声明式元数据暴露给智能体。

这个项目刻意保持很窄。它不是通用可访问性扫描器、视觉检查器、MCP server 测试器，也不是 SEO 套件。它只做一件事：让表单更容易被智能体理解。

## 30 秒演示

```bash
npx github:maxi-maxima/webmcp-formkit demo
```

演示会生成一个小站点，注入 WebMCP 元数据，并写出：

```text
reports/demo/site/index.html
reports/demo/webmcp-formkit.json
reports/demo/webmcp-formkit.md
```

## 扫描站点

```bash
npx github:maxi-maxima/webmcp-formkit scan ./dist --out reports/webmcp
```

输出 JSON：

```bash
npx github:maxi-maxima/webmcp-formkit scan ./dist --json
```

## 注入属性

```bash
npx github:maxi-maxima/webmcp-formkit inject ./dist --out reports/webmcp
```

`inject` 会原地更新 HTML 文件。建议在构建产物或单独分支上运行，然后 review diff。

示例结果：

```html
<form action="/signup" method="post"
  toolname="submit_signup"
  tooldescription="Submit signup form">
  <label for="email">Email</label>
  <input id="email" name="email" type="email" required
    toolparamdescription="Email">
</form>
```

## 检查项

| 检查项 | 级别 | 含义 |
| --- | --- | --- |
| `missing-toolname` | warning | 表单缺少 WebMCP 工具名。 |
| `missing-tooldescription` | warning | 表单缺少给智能体看的说明。 |
| `field-missing-name` | error | 字段缺少 `name`，智能体无法稳定提交。 |

## 推断规则

`webmcp-formkit` 只使用本地 HTML 里的保守线索：

- 已存在的 `toolname`
- 表单 `id`
- 表单 `action`
- 提交按钮文字
- 字段 label、`aria-label`、placeholder
- 已存在的 `toolparamdescription`

它不会把你的 HTML 上传到任何地方。

## 命令

```bash
webmcp-formkit demo [--out reports/demo]
webmcp-formkit scan <path> [--out reports/webmcp-formkit] [--json]
webmcp-formkit inject <path> [--out reports/webmcp-formkit]
```

## 退出码

当前版本重点是生成报告，只有 CLI 或运行时错误才会返回非零。CI 阈值会放到后续版本。

## 调研依据

这个工具是在调研 Chrome/WebMCP 的 agentic browsing 方向后做的，尤其是声明式表单元数据和 Lighthouse Agentic Browsing 审计。判断不是“每个网站都要变成 MCP server”，而是“表单是当前网页和智能体可执行动作之间最小、最实用的桥”。

## 开发

```bash
npm install
npm run check
node dist/cli.js demo --out reports/demo
npm pack --dry-run --ignore-scripts
```

## 许可证

MIT
