import * as React from 'react'
import {Toaster} from '../src/index'
import registryData from './generated/registry.json'
import {AgentPlayground} from './agent-playground'
import {BlocksShowcase} from './blocks'
import {COMPONENT_DEMOS} from './demos'
import {DocsView} from './docs-view'
import {TokensView, type UiColorMode, type UiThemePreset} from './tokens-view'

type StudioView = 'components' | 'docs' | 'agent' | 'blocks' | 'tokens'
type CodeTab = 'cli' | 'npm' | 'tsx' | 'css'
type InstallMode = 'cli' | 'npm' | 'skill'

interface RegistryFile {
  path: string
  content: string
}

interface RegistryItem {
  name: string
  title: string
  category: string
  zag: string | null
  description: string
  agentActions?: string[]
  dependencies: string[]
  registryDependencies: string[]
  files: RegistryFile[]
}

const ITEMS = registryData.items as RegistryItem[]
const SHARED = registryData.shared as Record<string, {content: string}>

function ContractMark() {
  return (
    <svg className="studio-brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="hdr-slate" x1="9" y1="5" x2="55" y2="59" gradientUnits="userSpaceOnUse">
          <stop stopColor="#102b57" />
          <stop offset=".42" stopColor="#07152b" />
          <stop offset="1" stopColor="#020508" />
        </linearGradient>
        <linearGradient id="hdr-edge" x1="11" y1="3" x2="54" y2="61" gradientUnits="userSpaceOnUse">
          <stop stopColor="#9bc3ff" />
          <stop offset=".24" stopColor="#5d96ef" />
          <stop offset=".7" stopColor="#21477f" />
          <stop offset="1" stopColor="#10213d" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="#020508" />
      <rect x="2.5" y="2.5" width="59" height="59" rx="12.5" fill="url(#hdr-slate)" stroke="url(#hdr-edge)" />
      <rect x="7.5" y="7.5" width="49" height="49" rx="9.5" fill="none" stroke="#9bc3ff" strokeOpacity=".16" />
      <path d="M47 16.5H26C19.5 16.5 15.5 19.5 15.5 24C15.5 28 18.5 30 24 31.8L28.5 33.3" fill="none" stroke="#edf4ff" strokeWidth="8.5" strokeLinecap="square" strokeLinejoin="round" />
      <path d="M35.5 30.7L40 32.2C45.5 34 48.5 36.5 48.5 41C48.5 45.5 44.5 48.5 38 48.5H17" fill="none" stroke="#edf4ff" strokeWidth="8.5" strokeLinecap="square" strokeLinejoin="round" />
      <rect x="29.75" y="29.75" width="4.5" height="4.5" rx=".75" fill="#6fa8ff" />
    </svg>
  )
}

function parseHash(): {view: StudioView; component: string; docSlug: string} {
  const hash = window.location.hash.replace(/^#/, '').trim()
  if (hash === 'docs' || hash.startsWith('docs/')) {
    const slug = hash.startsWith('docs/') ? hash.slice(5) : 'introduction'
    return {view: 'docs', component: 'dialog', docSlug: slug || 'introduction'}
  }
  if (hash === 'agent') return {view: 'agent', component: 'dialog', docSlug: 'introduction'}
  if (hash === 'blocks') return {view: 'blocks', component: 'dialog', docSlug: 'introduction'}
  if (hash === 'tokens') return {view: 'tokens', component: 'dialog', docSlug: 'introduction'}
  if (ITEMS.some(item => item.name === hash)) return {view: 'components', component: hash, docSlug: 'introduction'}
  return {view: 'components', component: 'dialog', docSlug: 'introduction'}
}

type CopyText = (id: string, text: string) => void

const VIEW_TABS = [
  {id: 'docs', label: 'Docs'},
  {id: 'components', label: `Components (${ITEMS.length})`},
  {id: 'agent', label: 'Agent Bridge'},
  {id: 'blocks', label: 'SaaS Blocks'},
  {id: 'tokens', label: 'Tokens'},
] as const

const INSTALL_COMMANDS: Record<InstallMode, string> = {
  cli: 'npx @superslate/ui init --with-agent',
  npm: 'npm install @superslate/ui',
  skill: 'npx skills add superslate-dev/ui --skill superslate-ui',
}

const RADIUS_OPTIONS = [
  {label: '0', value: '0px'},
  {label: '6', value: '0.375rem'},
  {label: '10', value: '0.625rem'},
  {label: '14', value: '0.875rem'},
]

function capitalize(word: string): string {
  return word[0]!.toUpperCase() + word.slice(1)
}

function useStudioDocumentTheme(
  studioTheme: 'dark' | 'light',
  uiMode: UiColorMode,
  uiPreset: UiThemePreset,
  radius: string,
): void {
  React.useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-studio-theme', studioTheme)
    root.setAttribute('data-ui-mode', uiMode)
    root.setAttribute('data-ui-theme', uiPreset)
    root.classList.toggle('dark', uiMode === 'dark')
    root.style.setProperty('--radius', radius)
  }, [studioTheme, uiMode, uiPreset, radius])
}

function hashFor(view: StudioView, selectedName: string, docSlug: string): string {
  if (view === 'components') return `#${selectedName}`
  if (view === 'docs') return `#docs/${docSlug}`
  return `#${view}`
}

function useHashSync(view: StudioView, selectedName: string, docSlug: string): void {
  React.useEffect(() => {
    const nextHash = hashFor(view, selectedName, docSlug)
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash)
    }
  }, [view, selectedName, docSlug])
}

function useCopyFeedback(): {copiedId: string | null; copyText: CopyText} {
  const [copiedId, setCopiedId] = React.useState<string | null>(null)
  const copyText: CopyText = (id, text) => {
    void navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(curr => (curr === id ? null : curr)), 1600)
  }
  return {copiedId, copyText}
}

interface StudioHeaderProps {
  view: StudioView
  onViewChange: (view: StudioView) => void
  studioTheme: 'dark' | 'light'
  onShellThemeChange: (theme: 'dark' | 'light') => void
}

function StudioHeader({view, onViewChange, studioTheme, onShellThemeChange}: StudioHeaderProps) {
  return (
    <header className="studio-header">
      <div className="studio-header-rails" aria-hidden="true" />
      <div className="studio-header-inner">
        <a className="studio-brand" href="https://superslate.dev/?ref=ui" aria-label="Superslate home">
          <ContractMark />
          <span className="studio-brand-word">superslate</span>
          <span className="studio-brand-scope">/ ui</span>
        </a>

        <nav className="studio-nav" aria-label="Studio views">
          {VIEW_TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              className={`studio-nav-tab ${view === tab.id ? 'active' : ''}`}
              onClick={() => onViewChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="studio-header-right">
          <div className="studio-ext-links">
            <a href="/ui/llms.txt" target="_blank" rel="noopener">
              llms.txt
            </a>
            <a href="https://github.com/superslate-dev/ui" target="_blank" rel="noopener">
              GitHub
            </a>
            <a href="https://superslate.dev/?ref=ui">Superslate ↗</a>
          </div>
          <div className="studio-seg" role="group" aria-label="Shell theme">
            {(['dark', 'light'] as const).map(theme => (
              <button
                key={theme}
                type="button"
                className={`studio-seg-btn ${studioTheme === theme ? 'active' : ''}`}
                onClick={() => onShellThemeChange(theme)}
              >
                {capitalize(theme)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}

interface StudioIntroProps {
  installMode: InstallMode
  onInstallModeChange: (mode: InstallMode) => void
  copiedId: string | null
  copyText: CopyText
}

function StudioIntro({installMode, onInstallModeChange, copiedId, copyText}: StudioIntroProps) {
  const heroCommand = INSTALL_COMMANDS[installMode]
  return (
    <section className="studio-band">
      <div className="studio-band-inner">
        <div className="studio-intro">
          <div className="studio-intro-copy">
            <span className="studio-spec">
              @SUPERSLATE/UI v{registryData.version} · ZAG.JS 1.49 · AGENT BRIDGE + WEBMCP · ZERO TAILWIND · MIT
            </span>
            <h1 className="studio-title">Agent-ready Zag.js primitives. Plain CSS Modules.</h1>
            <p className="studio-lede">
              {ITEMS.length} accessible React 19 primitives, composable headless behaviors, and
              a built-in WebMCP Agent Bridge with OKLCH tokens. Install from npm or copy source
              via CLI.
            </p>
          </div>
          <div className="studio-install-box">
            <div className="studio-seg" role="group" aria-label="Install mode">
              {([
                {id: 'cli', label: 'Source CLI'},
                {id: 'npm', label: 'npm Package'},
                {id: 'skill', label: 'Agent Skill'},
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  className={`studio-seg-btn ${installMode === opt.id ? 'active' : ''}`}
                  onClick={() => onInstallModeChange(opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              className={`studio-cmd ${copiedId === 'hero' ? 'copied' : ''}`}
              onClick={() => copyText('hero', heroCommand)}
            >
              <span className="studio-cmd-main">
                <span className="studio-cmd-prompt">$</span>
                <span className="studio-cmd-text">{heroCommand}</span>
              </span>
              <span className="studio-cmd-status">{copiedId === 'hero' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function matchesQuery(item: RegistryItem, q: string): boolean {
  return (
    item.name.includes(q) ||
    item.title.toLowerCase().includes(q) ||
    item.description.toLowerCase().includes(q) ||
    Boolean(item.zag && item.zag.includes(q))
  )
}

interface ComponentListGroupProps {
  title: string
  items: RegistryItem[]
  activeName: string
  tagFor: (item: RegistryItem) => string
  onSelect: (name: string) => void
}

function ComponentListGroup({title, items, activeName, tagFor, onSelect}: ComponentListGroupProps) {
  if (items.length === 0) return null
  return (
    <div className="studio-list-group">
      <div className="studio-group-title">{title} ({items.length})</div>
      {items.map(item => (
        <button
          key={item.name}
          type="button"
          className={`studio-comp-btn ${item.name === activeName ? 'active' : ''}`}
          onClick={() => onSelect(item.name)}
        >
          <span>{item.title}</span>
          <span className="studio-comp-tag">{tagFor(item)}</span>
        </button>
      ))}
    </div>
  )
}

interface ComponentSidebarProps {
  query: string
  onQueryChange: (query: string) => void
  activeName: string
  onSelect: (name: string) => void
}

function ComponentSidebar({query, onQueryChange, activeName, onSelect}: ComponentSidebarProps) {
  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return ITEMS
    return ITEMS.filter(item => matchesQuery(item, q))
  }, [query])

  return (
    <aside className="studio-panel studio-sidebar" aria-label="Component inventory">
      <div className="studio-panel-head">
        <span>PRIMITIVES</span>
        <span>{filteredItems.length} / {ITEMS.length}</span>
      </div>
      <div className="studio-search-wrap">
        <input
          type="search"
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          placeholder="Filter components…"
          aria-label="Filter components"
          className="studio-search"
        />
      </div>
      <ComponentListGroup
        title="INTERACTIVE"
        items={filteredItems.filter(item => item.category === 'interactive')}
        activeName={activeName}
        tagFor={item => (item.zag ? 'zag' : 'beh')}
        onSelect={onSelect}
      />
      <ComponentListGroup
        title="CORE PRIMITIVES"
        items={filteredItems.filter(item => item.category === 'core')}
        activeName={activeName}
        tagFor={() => 'css'}
        onSelect={onSelect}
      />
    </aside>
  )
}

function runtimeLabel(item: RegistryItem): string {
  if (item.zag) return item.zag
  return item.category === 'interactive' ? '@superslate/ui/behaviors' : 'zero external deps'
}

function ComponentHeader({item}: {item: RegistryItem}) {
  const agentActions = item.agentActions ?? []
  return (
    <div className="studio-comp-header">
      <div>
        <h2 className="studio-comp-title">{item.title}</h2>
        <p className="studio-comp-desc">{item.description}</p>
      </div>
      <div className="studio-pill-meta">
        <span className="studio-chip">{runtimeLabel(item)}</span>
        {agentActions.length > 0 && (
          <span className="studio-chip">
            agent: {agentActions.join(', ')}
          </span>
        )}
        <a
          className="studio-chip"
          href={`/ui/docs/components/${item.name}.md`}
          target="_blank"
          rel="noopener"
        >
          .md ↗
        </a>
        <a
          className="studio-chip"
          href={`/ui/r/${item.name}.json`}
          target="_blank"
          rel="noopener"
        >
          .json ↗
        </a>
      </div>
    </div>
  )
}

interface PreviewPanelProps {
  name: string
  uiPreset: UiThemePreset
  onPresetChange: (preset: UiThemePreset) => void
  uiMode: UiColorMode
  onModeChange: (mode: UiColorMode) => void
  radius: string
  onRadiusChange: (radius: string) => void
}

function PreviewPanel({name, uiPreset, onPresetChange, uiMode, onModeChange, radius, onRadiusChange}: PreviewPanelProps) {
  const demo = COMPONENT_DEMOS[name]
  return (
    <section className="studio-panel">
      <div className="studio-panel-head">
        <span>INTERACTIVE PREVIEW · {name.toUpperCase()}</span>
        <div className="studio-preview-controls">
          <div className="studio-seg" role="group" aria-label="Preview theme preset">
            {(['neutral', 'cobalt', 'stone'] as const).map(preset => (
              <button
                key={preset}
                type="button"
                className={`studio-seg-btn ${uiPreset === preset ? 'active' : ''}`}
                onClick={() => onPresetChange(preset)}
              >
                {capitalize(preset)}
              </button>
            ))}
          </div>
          <div className="studio-seg" role="group" aria-label="Preview light or dark mode">
            {(['light', 'dark'] as const).map(mode => (
              <button
                key={mode}
                type="button"
                className={`studio-seg-btn ${uiMode === mode ? 'active' : ''}`}
                onClick={() => onModeChange(mode)}
              >
                {capitalize(mode)}
              </button>
            ))}
          </div>
          <div className="studio-seg" role="group" aria-label="Preview border radius">
            {RADIUS_OPTIONS.map(opt => (
              <button
                key={opt.label}
                type="button"
                className={`studio-seg-btn ${radius === opt.value ? 'active' : ''}`}
                onClick={() => onRadiusChange(opt.value)}
              >
                r:{opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="studio-stage">
        {demo ? demo.render() : null}
      </div>
    </section>
  )
}

function codeTextFor(codeTab: CodeTab, item: RegistryItem): string {
  if (codeTab === 'npm') return COMPONENT_DEMOS[item.name]?.usage ?? ''
  const suffix = codeTab === 'tsx' ? '.tsx' : '.css'
  return item.files.find(f => f.path.endsWith(suffix))?.content ?? ''
}

interface CodePanelProps {
  item: RegistryItem
  codeTab: CodeTab
  onCodeTabChange: (tab: CodeTab) => void
  copiedId: string | null
  copyText: CopyText
}

function CodePanel({item, codeTab, onCodeTabChange, copiedId, copyText}: CodePanelProps) {
  const tsxFile = item.files.find(f => f.path.endsWith('.tsx'))
  const cssFile = item.files.find(f => f.path.endsWith('.css'))
  const addCommand = `npx @superslate/ui add ${item.name}`
  const activeCodeText = codeTextFor(codeTab, item)

  return (
    <section className="studio-panel">
      <div className="studio-panel-head">
        <div className="studio-code-tabs" role="tablist" aria-label="Install and source tabs">
          {([
            {id: 'cli', label: 'CLI'},
            {id: 'npm', label: 'npm Usage'},
            {id: 'tsx', label: tsxFile?.path.split('/').pop() ?? 'TSX'},
            {id: 'css', label: cssFile?.path.split('/').pop() ?? 'CSS'},
          ] as const).map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={codeTab === tab.id}
              className={`studio-code-tab ${codeTab === tab.id ? 'active' : ''}`}
              onClick={() => onCodeTabChange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {codeTab !== 'cli' && (
          <button
            type="button"
            className={`studio-copy-btn ${copiedId === codeTab ? 'copied' : ''}`}
            onClick={() => copyText(codeTab, activeCodeText)}
          >
            {copiedId === codeTab ? 'Copied' : 'Copy'}
          </button>
        )}
      </div>

      {codeTab === 'cli' ? (
        <div className="studio-cli-meta">
          <div>Copy the uncompiled TSX + CSS Module directly into your project:</div>
          <div className="studio-cli-line">
            <span>$ {addCommand}</span>
            <button
              type="button"
              className={`studio-copy-btn ${copiedId === 'add-cmd' ? 'copied' : ''}`}
              onClick={() => copyText('add-cmd', addCommand)}
            >
              {copiedId === 'add-cmd' ? 'Copied' : 'Copy'}
            </button>
          </div>
          {item.dependencies.length > 0 && (
            <div style={{fontFamily: 'var(--ss-font-mono)', fontSize: '0.78rem', color: 'var(--ss-muted)'}}>
              Peer packages: {item.dependencies.join(', ')}
            </div>
          )}
        </div>
      ) : (
        <div className="studio-code-body">
          <pre>
            <code>{activeCodeText}</code>
          </pre>
        </div>
      )}
    </section>
  )
}

function StudioFooter() {
  return (
    <footer className="studio-footer">
      <div className="studio-footer-inner">
        <span>© {new Date().getFullYear()} Supercollective · MIT open source</span>
        <div className="studio-footer-links">
          <a href="https://superslate.dev/?ref=ui">Superslate</a>
          <a href="https://docs.superslate.dev/">Docs</a>
          <a href="https://superslate.dev/avatars/">Avatars</a>
          <a href="/ui/llms.txt">llms.txt</a>
          <a href="/ui/r/registry.json">registry.json</a>
          <a href="https://www.npmjs.com/package/@superslate/ui" target="_blank" rel="noopener">
            npm
          </a>
          <a href="https://github.com/superslate-dev/ui" target="_blank" rel="noopener">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  )
}

export function App() {
  const initial = React.useMemo(() => parseHash(), [])
  const [view, setView] = React.useState<StudioView>(initial.view)
  const [selectedName, setSelectedName] = React.useState<string>(initial.component)
  const [docSlug, setDocSlug] = React.useState<string>(initial.docSlug)
  const [query, setQuery] = React.useState('')
  const [studioTheme, setStudioTheme] = React.useState<'dark' | 'light'>('dark')
  const [uiMode, setUiMode] = React.useState<UiColorMode>('dark')
  const [uiPreset, setUiPreset] = React.useState<UiThemePreset>('neutral')
  const [radius, setRadius] = React.useState('0.625rem')
  const [installMode, setInstallMode] = React.useState<InstallMode>('cli')
  const [codeTab, setCodeTab] = React.useState<CodeTab>('cli')
  const {copiedId, copyText} = useCopyFeedback()

  useStudioDocumentTheme(studioTheme, uiMode, uiPreset, radius)
  useHashSync(view, selectedName, docSlug)

  const activeItem = ITEMS.find(item => item.name === selectedName) ?? ITEMS[0]!

  return (
    <>
      <StudioHeader
        view={view}
        onViewChange={setView}
        studioTheme={studioTheme}
        onShellThemeChange={theme => {
          setStudioTheme(theme)
          setUiMode(theme)
        }}
      />

      <main className="studio-frame">
        <StudioIntro
          installMode={installMode}
          onInstallModeChange={setInstallMode}
          copiedId={copiedId}
          copyText={copyText}
        />

        <section className="studio-band">
          <div className="studio-band-inner">
            {view === 'components' && (
              <div className="studio-workbench">
                <ComponentSidebar
                  query={query}
                  onQueryChange={setQuery}
                  activeName={activeItem.name}
                  onSelect={setSelectedName}
                />

                <div className="studio-main-col">
                  <ComponentHeader item={activeItem} />
                  <PreviewPanel
                    name={activeItem.name}
                    uiPreset={uiPreset}
                    onPresetChange={setUiPreset}
                    uiMode={uiMode}
                    onModeChange={setUiMode}
                    radius={radius}
                    onRadiusChange={setRadius}
                  />
                  <CodePanel
                    item={activeItem}
                    codeTab={codeTab}
                    onCodeTabChange={setCodeTab}
                    copiedId={copiedId}
                    copyText={copyText}
                  />
                </div>
              </div>
            )}

            {view === 'docs' && (
              <DocsView
                version={registryData.version}
                items={ITEMS}
                activeSlug={docSlug}
                onSelectSlug={slug => setDocSlug(slug)}
                onOpenComponent={name => {
                  setSelectedName(name)
                  setView('components')
                }}
                onOpenAgentPlayground={() => setView('agent')}
              />
            )}

            {view === 'agent' && <AgentPlayground />}

            {view === 'blocks' && <BlocksShowcase />}

            {view === 'tokens' && (
              <TokensView
                preset={uiPreset}
                mode={uiMode}
                radius={radius}
                onPresetChange={setUiPreset}
                onModeChange={setUiMode}
                onRadiusChange={setRadius}
                tokensCss={SHARED['styles/tokens']?.content ?? ''}
                themesCss={SHARED['styles/themes']?.content ?? ''}
              />
            )}
          </div>
        </section>
      </main>

      <StudioFooter />

      <Toaster />
    </>
  )
}
