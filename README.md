# DSH WebSearch Adapter-iFlow

## 本仓库为实验性项目，当前内容已过时，请前往功能更加丰富的 [DSH WebService Adapter](https://github.com/Hongshi0622/DSH-WebService-Adapter)

一个 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 网页搜索适配器，通过 [iFlow 心流开放平台网页搜索 API](https://platform.iflow.cn/docs/web-search) 为 DSH 提供联网搜索能力。

## 功能

- 将 iFlow 注册为 DSH 网页搜索提供者，使用自己的 API Key。
- 在 DSH 设置页面配置 BaseURL、API Key 和每次搜索的结果数量。
- 将搜索结果中的标题、链接、摘要和发布日期转换为 DSH 可使用的格式。
- 仅替换搜索提供者，不改变网页内容抓取提供者。

## 安装

1. 下载或克隆本仓库到运行 DSH 的机器。
2. 在 DSH 的**插件**页面选择添加插件，选择本项目的本地目录并启用。
3. 如有需要，刷新页面；若更新后的插件未加载，请重启 DSH 服务后重试。

本项目目前以本地目录方式使用，尚未发布到 npm。安装时请保留项目目录，不要删除或移动被 DSH 引用的目录。

## 配置

1. 打开 **设置 → iFlow 网页搜索**。
2. 填写服务地址和搜索结果数量，点击 **保存设置**。
3. 填入自己的 API Key，点击 **保存 API Key**。密钥通过 DSH 凭据服务保存，页面不会回显其原文。
4. 在 **设置 → 插件 → 网页搜索与抓取** 中，将搜索提供者选择为 **iFlow 网页搜索**。
5. 新建会话并尝试联网搜索。

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| BaseURL | `https://platform.iflow.cn` | 支持自定义可信 HTTPS 服务地址；不允许 URL 中包含用户名、密码、查询参数或片段。 |
| API Key | 无 | 可在设置页面填写；默认凭据引用为 `IFLOW_API_KEY`，也可通过启动 DSH 的环境变量提供。 |
| 搜索结果数量 | `10` | 可配置 1–50；实际数量可能受调用方上限或服务端返回结果限制。 |

插件会在 BaseURL 路径后追加 `/api/search/webSearch`；若输入的地址已以该路径结尾，则不会重复追加。自定义服务须兼容 iFlow 网页搜索的请求与响应格式。

## 安全与费用

- **API Key 会发送到配置的 BaseURL**。只填写你信任的 HTTPS 地址，不要将密钥提交到仓库或发送到聊天记录中。
- 插件拒绝搜索请求的 HTTP 重定向，避免将密钥自动转发至重定向目标。
- 搜索请求会发送到所配置的第三方服务，可能产生费用；请查阅 [iFlow 积分说明](https://platform.iflow.cn/docs/credits)及服务方的最新条款。
- 搜索结果来自外部网站，应视为不可信内容。

## 项目结构

```text
├── index.js          # DSH Host 插件与搜索适配器
├── client.js         # DSH Web 设置页面
├── cordis.patch.yml  # 插件注册配置
├── locale/           # 插件信息的中英文文案
├── docs/             # 使用说明
├── icon.svg          # 插件图标
└── package.json      # 包清单和 DSH 客户端声明
```

## 当前状态

请求格式、结果映射和错误处理已使用模拟响应检查；真实 iFlow API 调用及设置页面的实际显示仍需在目标环境、使用有效密钥后验证。不同 DSH 版本的插件接口和设置界面可能有所差异。

## 相关链接

- [iFlow 网页搜索接口文档](https://platform.iflow.cn/docs/web-search)
- [iFlow API Key 管理](https://platform.iflow.cn/profile?tab=apiKey)
- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)

## AI 辅助声明

本项目由大型语言模型（LLM）辅助生成。使用和部署前，请自行审查代码并验证其是否满足安全与可靠性要求。
