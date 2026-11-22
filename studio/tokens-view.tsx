import * as React from 'react'

export type UiThemePreset = 'neutral' | 'cobalt' | 'stone'
export type UiColorMode = 'light' | 'dark'

const SWATCHES = [
  {token: '--background', role: 'Page & modal canvas'},
  {token: '--foreground', role: 'Primary text ink'},
  {token: '--card', role: 'Elevated card surface'},
  {token: '--popover', role: 'Floating menus & popovers'},
  {token: '--primary', role: 'Primary actions & active state'},
  {token: '--secondary', role: 'Secondary controls & chips'},
  {token: '--muted', role: 'Subtle containers & skeletons'},
  {token: '--accent', role: 'Hover & highlighted items'},
  {token: '--destructive', role: 'Destructive & error states'},
  {token: '--success', role: 'Healthy & verified badges'},
  {token: '--warning', role: 'Quota & caution alerts'},
  {token: '--info', role: 'Informational status'},
  {token: '--border', role: 'Structural hairlines'},
  {token: '--input', role: 'Control borders'},
  {token: '--ring', role: 'Keyboard focus rings'},
]

export function TokensView({
  preset,
  mode,
  radius,
  onPresetChange,
  onModeChange,
  onRadiusChange,
  tokensCss,
  themesCss,
}: {
  preset: UiThemePreset
  mode: UiColorMode
  radius: string
  onPresetChange: (preset: UiThemePreset) => void
  onModeChange: (mode: UiColorMode) => void
  onRadiusChange: (radius: string) => void
  tokensCss: string
  themesCss: string
}) {
  const [copied, setCopied] = React.useState(false)

  const snippet =
    preset === 'neutral'
      ? `/* tokens.css — Neutral preset (${mode}, --radius: ${radius}) */\n:root {\n  --radius: ${radius};\n}\n\n${tokensCss}`
      : `/* Apply data-ui-theme="${preset}" on <html> and import @superslate/ui/themes.css */\n:root {\n  --radius: ${radius};\n}\n\n${themesCss}`

  const handleCopy = () => {
    void navigator.clipboard.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
      <section className="studio-panel">
        <div className="studio-panel-head">
          <span>OKLCH SEMANTIC TOKENS · {preset.toUpperCase()} · {mode.toUpperCase()}</span>
          <div className="studio-preview-controls">
            <div className="studio-seg" role="group" aria-label="Theme preset">
              {(['neutral', 'cobalt', 'stone'] as const).map(item => (
                <button
                  key={item}
                  type="button"
                  className={`studio-seg-btn ${preset === item ? 'active' : ''}`}
                  onClick={() => onPresetChange(item)}
                >
                  {item[0]!.toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
            <div className="studio-seg" role="group" aria-label="Token mode">
              {(['light', 'dark'] as const).map(item => (
                <button
                  key={item}
                  type="button"
                  className={`studio-seg-btn ${mode === item ? 'active' : ''}`}
                  onClick={() => onModeChange(item)}
                >
                  {item[0]!.toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>
            <div className="studio-seg" role="group" aria-label="Corner radius">
              {[
                {label: '0px', value: '0px'},
                {label: '6px', value: '0.375rem'},
                {label: '10px', value: '0.625rem'},
                {label: '14px', value: '0.875rem'},
              ].map(item => (
                <button
                  key={item.label}
                  type="button"
                  className={`studio-seg-btn ${radius === item.value ? 'active' : ''}`}
                  onClick={() => onRadiusChange(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="studio-swatch-grid">
          {SWATCHES.map(swatch => (
            <div key={swatch.token} className="studio-swatch-cell">
              <div
                className="studio-swatch-bar"
                style={{backgroundColor: `var(${swatch.token})`}}
              />
              <div>
                <div className="studio-swatch-name">{swatch.token}</div>
                <div className="studio-swatch-role">{swatch.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="studio-panel">
        <div className="studio-panel-head">
          <span>COPYABLE CSS TOKENS ({preset === 'neutral' ? 'tokens.css' : 'themes.css'})</span>
          <button
            type="button"
            className={`studio-copy-btn ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? 'Copied' : 'Copy CSS'}
          </button>
        </div>
        <div className="studio-code-body">
          <pre>
            <code>{snippet}</code>
          </pre>
        </div>
      </section>
    </div>
  )
}
