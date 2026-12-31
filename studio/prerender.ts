export interface PrerenderRegistryItem {
  name: string
  title: string
  category: string
  zag: string | null
  description: string
  agentActions?: string[]
}

export interface PrerenderRegistryData {
  version: string
  items: readonly PrerenderRegistryItem[]
}

const ROOT_DIV_RE = /<div id="root">\s*<\/div>/

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function renderItemList(items: readonly PrerenderRegistryItem[]): string {
  return items
    .map(item => {
      const machine = item.zag ? ` (${escapeHtml(item.zag)})` : ''
      const actions =
        item.agentActions && item.agentActions.length > 0
          ? ` Agent actions: ${item.agentActions.map(escapeHtml).join(', ')}.`
          : ''
      return [
        '<li>',
        `<a href="/ui/docs/components/${encodeURIComponent(item.name)}.md"><strong>${escapeHtml(item.title)}</strong></a>`,
        `${machine}: ${escapeHtml(item.description)}${actions}`,
        '</li>',
      ].join('')
    })
    .join('\n')
}

export function renderStudioShell(
  registry: PrerenderRegistryData,
  zagVersion: string,
  year = new Date().getFullYear(),
): string {
  const interactive = registry.items.filter(item => item.category === 'interactive')
  const core = registry.items.filter(item => item.category === 'core')
  const version = escapeHtml(registry.version)
  const zag = escapeHtml(zagVersion)

  return `
<header class="studio-header">
  <div class="studio-header-rails" aria-hidden="true"></div>
  <div class="studio-header-inner">
    <a class="studio-brand" href="https://superslate.dev/?ref=ui" aria-label="Superslate home">
      <span class="studio-brand-word">superslate</span>
      <span class="studio-brand-scope">/ ui</span>
    </a>
    <nav class="studio-nav" aria-label="Studio views">
      <a class="studio-nav-tab" href="#docs">Docs</a>
      <a class="studio-nav-tab active" href="#dialog">Components (${registry.items.length})</a>
      <a class="studio-nav-tab" href="#agent">Agent Bridge</a>
      <a class="studio-nav-tab" href="#blocks">SaaS Blocks</a>
      <a class="studio-nav-tab" href="#tokens">Tokens</a>
    </nav>
    <div class="studio-header-right">
      <div class="studio-ext-links">
        <a href="/ui/llms.txt">llms.txt</a>
        <a href="https://github.com/superslate-dev/ui" rel="noopener">GitHub</a>
        <a href="https://superslate.dev/?ref=ui">Superslate ↗</a>
      </div>
    </div>
  </div>
</header>
<main class="studio-frame">
  <section class="studio-band">
    <div class="studio-band-inner">
      <div class="studio-intro">
        <div class="studio-intro-copy">
          <span class="studio-spec">@SUPERSLATE/UI v${version} · ZAG.JS ${zag} · AGENT BRIDGE + WEBMCP · ZERO TAILWIND · MIT</span>
          <h1 class="studio-title">Agent-ready Zag.js primitives. Plain CSS Modules.</h1>
          <p class="studio-lede">
            ${registry.items.length} accessible React 19 primitives, composable headless behaviors, and a built-in WebMCP Agent Bridge with OKLCH tokens. Install from npm or copy the code with the CLI.
          </p>
        </div>
        <div class="studio-install-box">
          <pre><code>npx @superslate/ui init --with-agent</code></pre>
          <pre><code>npm install @superslate/ui</code></pre>
          <pre><code>npx skills add superslate-dev/ui --skill superslate-ui</code></pre>
        </div>
      </div>
    </div>
  </section>
  <section class="studio-band">
    <div class="studio-band-inner">
      <h2 class="studio-doc-h2">Interactive primitives (${interactive.length})</h2>
      <p class="studio-doc-p">
        WAI-ARIA compliant React 19 components driven by Zag.js finite state machines, styled with plain CSS Modules and OKLCH semantic tokens, with automatic runtime registration for AI agents.
      </p>
      <ul class="studio-doc-list">
${renderItemList(interactive)}
      </ul>
      <h2 class="studio-doc-h2">Core form and presentation primitives (${core.length})</h2>
      <ul class="studio-doc-list">
${renderItemList(core)}
      </ul>
      <h2 class="studio-doc-h2">Agent Bridge, WebMCP, behaviors, and testing</h2>
      <ul class="studio-doc-list">
        <li><a href="/ui/docs/agents.md"><strong>Agents &amp; WebMCP (@superslate/ui/agent)</strong></a>: inspect mounted controls with <code>snapshot()</code> and <code>query()</code>, run multi-step UI tasks with <code>act()</code>, expose WebMCP tools via <code>registerTools()</code>, and guard sensitive actions with <code>data-agent-confirm</code>, <code>data-agent-hidden</code>, and <code>data-agent-secret</code>.</li>
        <li><a href="/ui/docs/behaviors.md"><strong>Composable Behaviors (@superslate/ui/behaviors)</strong></a>: zero-dependency hooks and utilities for fuzzy ranking, typeahead, roving focus, 2D spatial navigation, dismissable layers, hotkeys, and ARIA live announcements.</li>
        <li><a href="/ui/docs/testing.md"><strong>Testing Kit (@superslate/ui/testing)</strong></a>: verify WAI-ARIA patterns with <code>checkPattern()</code> and validate agent-readiness with <code>assertAgentReady()</code>.</li>
      </ul>
    </div>
  </section>
</main>
<footer class="studio-footer">
  <div class="studio-footer-inner">
    <span>© ${year} Supercollective · MIT-licensed</span>
    <div class="studio-footer-links">
      <a href="https://superslate.dev/?ref=ui">Superslate</a>
      <a href="https://docs.superslate.dev/">Docs</a>
      <a href="https://superslate.dev/avatars/">Avatars</a>
      <a href="/ui/llms.txt">llms.txt</a>
      <a href="/ui/r/registry.json">registry.json</a>
      <a href="https://www.npmjs.com/package/@superslate/ui" rel="noopener">npm</a>
      <a href="https://github.com/superslate-dev/ui" rel="noopener">GitHub</a>
    </div>
  </div>
</footer>
`.trim()
}

export function injectPrerenderedStudioHtml(
  html: string,
  registry: PrerenderRegistryData,
  zagVersion: string,
): string {
  if (!ROOT_DIV_RE.test(html)) {
    throw new Error('studio/index.html is missing an empty <div id="root"></div> mount node')
  }
  const shell = renderStudioShell(registry, zagVersion)
  return html.replace(ROOT_DIV_RE, `<div id="root">\n${shell}\n</div>`)
}
