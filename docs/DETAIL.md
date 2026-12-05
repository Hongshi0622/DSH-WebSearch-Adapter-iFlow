# iFlow 网页搜索

在设置中的 iFlow 网页搜索页面填写 API Key、BaseURL 和每次搜索结果数量。默认 BaseURL 为 `https://platform.iflow.cn`，会附加 `/api/search/webSearch`；也可填写包含该路径的完整接口地址。仅支持 HTTPS，Key 会发送到所填写的地址，请只使用可信服务。

在网页搜索与抓取设置中将搜索提供者选择为 `iFlow 网页搜索`。也可在启动 DSH 的环境中设置 `IFLOW_API_KEY`。插件不会更改网页抓取提供者。实际结果数受调用方的上限和平台返回结果影响。

搜索请求适用平台的计费规则；请勿将密钥发到聊天记录中。更多信息见 https://platform.iflow.cn/docs/web-search 。
