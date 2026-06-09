# 安全说明

`webmcp-formkit` 解析本地 HTML，并写出报告或更新后的 HTML 文件。它不会把源码上传到远程服务。

## 报告问题

如果你发现以下问题，请使用 GitHub security advisory 或私密 issue：

- 写入请求目标之外的任意文件
- 通过恶意 HTML 触发命令执行
- 路径或符号链接处理不安全

请不要在公开报告里包含真实密钥。
