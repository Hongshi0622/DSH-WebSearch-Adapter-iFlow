import z from '@deepseek-ai/schemastery'

// Declare the plugin and the live settings consumed by the provider.
export const name = 'iflow-web-search'
export const inject = ['web', 'credentials']
export const Config = z.object({
  apiKeyEnv: z.string().role('credential-ref').default('IFLOW_API_KEY').volatile(),
  baseURL: z.string().default('https://platform.iflow.cn').volatile(),
  count: z.number().step(1).min(1).max(50).default(10).volatile(),
})

// Register a search provider that resolves the current credential per request.
export function apply(ctx, config) {
  const credential = () => ctx.credentials.resolve(config.apiKeyEnv.get())
  ctx.web.registerSearchProvider({
    id: 'iflow-web-search',
    title: 'iFlow 网页搜索',
    description: { en: 'Search the web with iFlow.', zh: '使用心流开放平台搜索网页。' },
    available: () => true,
    ready: async () => Boolean((await credential())?.value),
    async search(request, signal) {
      const key = (await credential())?.value
      if (!key) throw new Error(`请在 iFlow 网页搜索设置中为 ${config.apiKeyEnv.get()} 配置 API Key。`)
      const count = config.count.get()
      const num = Math.min(count, request.maxResults ?? count)
      // Validate the destination before sending the credential.
      const base = new URL(config.baseURL.get().trim())
      if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash) {
        throw new Error('iFlow BaseURL 必须是 HTTPS 地址，且不能包含用户名、密码、查询参数或片段。')
      }
      const path = base.pathname.replace(/\/+$/, '')
      base.pathname = path.endsWith('/api/search/webSearch') ? path : `${path}/api/search/webSearch`
      // Send the iFlow JSON request without following redirects.
      const response = await fetch(base.href, {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ keywords: request.query, num }),
        signal,
        redirect: 'error',
      })
      if (!response.ok) throw new Error(`iFlow 网页搜索请求失败（HTTP ${response.status}）。`)
      let result
      try { result = await response.json() } catch { throw new Error('iFlow 网页搜索返回了无效的 JSON。') }
      if (result?.success !== true) throw new Error(`iFlow 网页搜索失败（业务错误码 ${String(result?.code ?? '未知')}）。`)
      if (!Array.isArray(result.data?.organic)) throw new Error('iFlow 网页搜索返回的结果格式无效。')
      // Map valid HTTP(S) search results into DSH source records.
      const sources = result.data.organic.flatMap(item => {
        if (!item || typeof item.link !== 'string') return []
        try { if (!['http:', 'https:'].includes(new URL(item.link).protocol)) return [] } catch { return [] }
        return [{ url: item.link, ...(typeof item.title === 'string' && { title: item.title }), ...(typeof item.snippet === 'string' && { snippet: item.snippet }), ...(typeof item.date === 'string' && { publishedAt: item.date }) }]
      })
      return { sources, truncated: false }
    },
  })
}
