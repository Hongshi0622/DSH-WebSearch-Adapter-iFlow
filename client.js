window.__ModuleLoader__.load({
  id: '@local/dsh-iflow-web-search',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'settings.iflowWebSearch';
    const ENTRY = 'iflow-web-search';
    // Convert remote service failures into exceptions for the UI.
    function unwrap(response) {
      if (!response.ok) throw new Error(response.error?.message || 'Remote request failed');
      return response.value;
    }
    // Localized labels and messages for the settings page.
    const messages = {
      en: { title: 'iFlow web search', description: 'Save the URL and count, then save the API key separately. Select iFlow under Plugins → Web search and fetch.', base: 'Base URL', warning: 'Your API key is sent to this address. Use only a trusted HTTPS endpoint.', count: 'Search result count (1–50)', key: 'API key', keyHint: 'The key is stored by the credentials service and cannot be read back here.', configured: 'A key is configured.', missing: 'No key is configured.', save: 'Save settings', saveKey: 'Save API key', removeKey: 'Remove stored key', saving: 'Saving…', saved: 'Saved.', removed: 'Stored key removed; an environment credential may still apply.', loading: 'Loading…', unavailable: 'The iFlow settings entry is unavailable. Check that the plugin is enabled.', readonly: 'Settings are read-only.', keyReadonly: 'This credential is read-only.', invalid: 'Enter a trusted HTTPS URL without credentials, query or fragment and an integer count from 1 to 50.', failure: 'Could not complete the operation:', retry: 'Retry', ref: 'Credential reference:' },
      zh: { title: 'iFlow 网页搜索', description: '分别保存服务地址、数量和 API Key，再进入“插件”中的“网页搜索与抓取”选择 iFlow 网页搜索。', base: '服务地址', warning: 'API Key 将发送到此地址，请仅填写可信的 HTTPS 地址。', count: '搜索结果数量（1–50）', key: 'API Key', keyHint: '密钥由凭据服务保存，此页面无法读取原文。', configured: '已配置密钥。', missing: '尚未配置密钥。', save: '保存设置', saveKey: '保存 API Key', removeKey: '移除已保存的密钥', saving: '正在保存…', saved: '已保存。', removed: '已移除存储的密钥；环境变量中的凭据仍可能生效。', loading: '加载中…', unavailable: 'iFlow 设置不可用，请检查插件是否已启用。', readonly: '设置为只读。', keyReadonly: '此凭据为只读。', invalid: '请输入不含用户名、密码、查询或片段的可信 HTTPS 地址，以及 1 到 50 的整数。', failure: '操作失败：', retry: '重试', ref: '凭据引用：' },
    };
    // Page styles use the host application's theme tokens.
    const styles = `
.iflow-page{max-width:680px;padding:24px;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family)}
.iflow-page h2{margin:0 0 8px;font-size:20px}.iflow-page p{color:var(--dsw-alias-label-secondary);line-height:1.5}
.iflow-page form,.iflow-group{display:flex;flex-direction:column;gap:12px;margin:24px 0}.iflow-page label{display:flex;flex-direction:column;gap:6px;font-weight:500}
.iflow-page input{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--dsw-alias-border-l4);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit}
.iflow-page button{align-self:flex-start;padding:7px 14px;border:1px solid var(--dsw-alias-border-l4);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;cursor:pointer}.iflow-page button:disabled{opacity:.5;cursor:not-allowed}.iflow-page .iflow-actions{display:flex;flex-wrap:wrap;gap:8px}.iflow-page .iflow-hint{font-size:13px;margin:0;color:var(--dsw-alias-label-secondary)}
`;
    return {
      inject: ['slots', 'locale', 'remote', 'remote.settings', 'remote.credentials'],
      // Register translations and the settings section with the host.
      apply(ctx) {
        const t = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, messages));
        // Manage settings, credential status, and operation feedback.
        function Page() {
          const [view, setView] = React.useState(null);
          const [writable, setWritable] = React.useState(false);
          const [base, setBase] = React.useState('');
          const [count, setCount] = React.useState('');
          const [key, setKey] = React.useState('');
          const [credential, setCredential] = React.useState(null);
          const [status, setStatus] = React.useState('');
          const [busy, setBusy] = React.useState(false);
          const [loading, setLoading] = React.useState(true);
          const ref = view?.value?.apiKeyEnv || 'IFLOW_API_KEY';
          // Load the settings entry and its credential metadata.
          async function load() {
            setLoading(true); setStatus('');
            try {
              const result = unwrap(await ctx.remote.settings.describe());
              const next = result.namespaces.find(item => item.ns === ENTRY);
              setWritable(result.writable); setView(next || null);
              if (next) {
                setBase(next.value?.baseURL ?? 'https://platform.iflow.cn');
                setCount(String(next.value?.count ?? 10));
                const name = next.value?.apiKeyEnv || 'IFLOW_API_KEY';
                const info = unwrap(await ctx.remote.credentials.describe([name]));
                setCredential(info[name] || null);
              }
            } catch (error) { setStatus(t('failure') + ' ' + String(error?.message || error)); }
            finally { setLoading(false); }
          }
          React.useEffect(() => { void load(); }, []);
          // Validate the endpoint and result count before saving settings.
          async function saveSettings(event) {
            event.preventDefault();
            let url;
            try { url = new URL(base); } catch {}
            const number = Number(count);
            if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !Number.isInteger(number) || number < 1 || number > 50 || !count.trim()) { setStatus(t('invalid')); return; }
            setBusy(true); setStatus('');
            try {
              const next = unwrap(await ctx.remote.settings.update(ENTRY, { baseURL: base.trim(), count: number }, view.revision));
              setView(next); setBase(next.value.baseURL); setCount(String(next.value.count)); setStatus(t('saved'));
            } catch (error) { setStatus(t('failure') + ' ' + String(error?.message || error)); }
            finally { setBusy(false); }
          }
          // Store or remove the key, then refresh its metadata.
          async function changeKey(remove) {
            setBusy(true); setStatus('');
            try {
              if (remove) unwrap(await ctx.remote.credentials.unset(ref));
              else unwrap(await ctx.remote.credentials.set(ref, key));
              setKey('');
              const info = unwrap(await ctx.remote.credentials.describe([ref]));
              setCredential(info[ref] || null); setStatus(t(remove ? 'removed' : 'saved'));
            } catch (error) { setStatus(t('failure') + ' ' + String(error?.message || error)); }
            finally { setBusy(false); }
          }
          // Render loading, settings, credential, and status controls.
          return h('section', { className: 'iflow-page' }, h('style', null, styles),
            h('h2', null, t('title')), h('p', null, t('description')),
            loading ? h('p', null, t('loading')) : !view ? h('div', null, h('p', null, t('unavailable')), h('button', { type: 'button', onClick: load }, t('retry'))) : h(React.Fragment, null,
              h('form', { onSubmit: saveSettings },
                h('label', null, t('base'), h('input', { type: 'url', required: true, value: base, disabled: busy || !writable, onChange: e => setBase(e.target.value) })),
                h('p', { className: 'iflow-hint' }, t('warning')),
                h('label', null, t('count'), h('input', { type: 'number', min: 1, max: 50, step: 1, required: true, value: count, disabled: busy || !writable, onChange: e => setCount(e.target.value) })),
                !writable && h('p', { className: 'iflow-hint' }, t('readonly')),
                h('button', { type: 'submit', disabled: busy || !writable }, t(busy ? 'saving' : 'save'))),
              h('div', { className: 'iflow-group' },
                h('label', null, t('key'), h('input', { type: 'password', autoComplete: 'new-password', value: key, disabled: busy || !credential?.writable, onChange: e => setKey(e.target.value) })),
                h('p', { className: 'iflow-hint' }, t('keyHint')), h('p', { className: 'iflow-hint' }, t('ref') + ' ' + ref),
                h('p', { className: 'iflow-hint' }, credential ? t(credential.configured ? 'configured' : 'missing') : t('loading')),
                credential && !credential.writable && h('p', { className: 'iflow-hint' }, t('keyReadonly')),
                h('div', { className: 'iflow-actions' }, h('button', { type: 'button', disabled: busy || !credential?.writable || !key, onClick: () => changeKey(false) }, t('saveKey')), h('button', { type: 'button', disabled: busy || !credential?.writable || !credential?.configured, onClick: () => changeKey(true) }, t('removeKey'))))),
            status && h('p', { role: 'status', 'aria-live': 'polite' }, status),
            view && status.startsWith(t('failure')) && h('button', { type: 'button', disabled: busy, onClick: load }, t('retry')));
        }
        ctx.slots.inject('settings.section', () => ctx.slots.register({ name: 'settings.section', id: 'iflow-web-search', order: 30, label: () => t('title'), locale: NS }, Page));
      },
    };
  },
});
