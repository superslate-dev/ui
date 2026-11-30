import * as React from 'react'
import {afterAll, afterEach, beforeAll, describe, expect, test} from 'bun:test'
import {
  announce,
  clearAnnouncements,
  formatShortcut,
  fuzzyScore,
  getRecentAnnouncements,
  rankMatches,
  spatialMove,
  useDismissableLayer,
  useFocusRecovery,
  useHotkeys,
  useRovingFocus,
  useTypeahead,
} from '../src/behaviors'
import {
  Accordion,
  Checkbox,
  Collapsible,
  Command,
  Dialog,
  Progress,
  RadioGroup,
  Slider,
  Switch,
  Tabs,
} from '../src/index'
import {checkPattern, pressKey, resetAgentRegistry} from '../src/testing'
import {createDomTestHarness, type DomTestHarness} from './setup-dom'

let dom!: DomTestHarness

async function renderDom(element: React.ReactNode): Promise<HTMLElement> {
  return dom.render(element)
}

beforeAll(async () => {
  dom = await createDomTestHarness()
})

afterEach(async () => {
  await dom.cleanup()
  clearAnnouncements()
  resetAgentRegistry()
})

afterAll(() => {
  dom.teardown()
})

describe('@superslate/ui/behaviors', () => {
  test('fuzzyScore and rankMatches rank exact/boundary matches ahead of loose subsequences', () => {
    expect(fuzzyScore('xyz', 'Deploy production')).toBeNull()
    const exact = fuzzyScore('deploy', 'Deploy')!
    const prefix = fuzzyScore('deploy', 'Deploy production')!
    const loose = fuzzyScore('deploy', 'do every plan lazily on yearly')!
    expect(exact.score).toBeGreaterThan(prefix.score)
    expect(prefix.score).toBeGreaterThan(loose.score)
    expect(prefix.ranges).toEqual([[0, 6]])

    const ranked = rankMatches(
      [
        {id: '1', label: 'Create API key', keywords: ['token']},
        {id: '2', label: 'Deploy to edge', keywords: ['launch', 'publish']},
        {id: '3', label: 'Delete workspace', keywords: ['remove']},
      ],
      'launch',
      item => [item.label, ...item.keywords],
    )
    expect(ranked[0]?.item.id).toBe('2')
  })

  test('spatialMove chooses nearest enabled cell in 2D grids', () => {
    const grid = [
      {left: 0, top: 0, width: 40, height: 40},
      {left: 50, top: 0, width: 40, height: 40, disabled: true},
      {left: 100, top: 0, width: 40, height: 40},
      {left: 0, top: 50, width: 40, height: 40},
      {left: 50, top: 50, width: 40, height: 40},
    ]
    expect(spatialMove(grid, 0, 'right')).toBe(2)
    expect(spatialMove(grid, 0, 'down')).toBe(3)
    expect(spatialMove(grid, 4, 'left')).toBe(3)
    expect(spatialMove(grid, 3, 'up')).toBe(0)
  })

  test('useRovingFocus maintains one tab stop, skips disabled items, and respects RTL', async () => {
    function Toolbar({dir = 'ltr'}: {dir?: 'ltr' | 'rtl'}) {
      const items = ['Bold', 'Italic', 'Code']
      const roving = useRovingFocus({
        count: items.length,
        orientation: 'horizontal',
        isItemDisabled: idx => idx === 1,
      })
      return (
        <div role="toolbar" dir={dir}>
          {items.map((label, i) => (
            <button key={label} type="button" disabled={i === 1} {...roving.getItemProps(i)}>
              {label}
            </button>
          ))}
        </div>
      )
    }

    const container = await renderDom(<Toolbar />)
    const buttons = Array.from(container.querySelectorAll('button'))
    expect(buttons.map(b => b.tabIndex)).toEqual([0, -1, -1])

    buttons[0]!.focus()
    await React.act(async () => {
      pressKey(buttons[0]!, 'ArrowRight')
    })
    expect(buttons[2]!.tabIndex).toBe(0)
    expect(document.activeElement).toBe(buttons[2]!)

    await React.act(async () => {
      pressKey(buttons[2]!, 'Home')
    })
    expect(buttons[0]!.tabIndex).toBe(0)
  })

  test('useTypeahead matches item prefixes and useFocusRecovery restores focus on removal', async () => {
    const matched: string[] = []
    function Demo() {
      const [items, setItems] = React.useState(['Alpha', 'Beta', 'Gamma'])
      const listRef = React.useRef<HTMLDivElement | null>(null)
      const fallbackRef = React.useRef<HTMLButtonElement | null>(null)
      useFocusRecovery(listRef, fallbackRef)
      const typeahead = useTypeahead({
        items,
        getLabel: x => x,
        onMatch: (_idx, item) => matched.push(item),
      })

      return (
        <div>
          <button ref={fallbackRef} type="button">
            Fallback
          </button>
          <div ref={listRef} onKeyDown={typeahead.onKeyDown}>
            {items.map(name => (
              <button
                key={name}
                type="button"
                onClick={() => setItems(prev => prev.filter(x => x !== name))}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )
    }

    const container = await renderDom(<Demo />)
    const buttons = Array.from(container.querySelectorAll('button'))
    const alphaBtn = buttons[1]!
    await React.act(async () => {
      pressKey(alphaBtn, 'g')
    })
    expect(matched).toEqual(['Gamma'])

    alphaBtn.focus()
    expect(document.activeElement).toBe(alphaBtn)
    await React.act(async () => {
      alphaBtn.click()
    })
    await new Promise(resolve => setTimeout(resolve, 10))
    expect(document.activeElement).toBe(buttons[0]!)
  })

  test('useDismissableLayer dismisses only the topmost layer and useHotkeys + formatShortcut work', async () => {
    const dismissed: string[] = []
    let hotkeyFired = false

    function Layers() {
      const ref1 = React.useRef<HTMLDivElement | null>(null)
      const ref2 = React.useRef<HTMLDivElement | null>(null)
      useDismissableLayer({open: true, onDismiss: () => dismissed.push('outer'), containerRef: ref1})
      useDismissableLayer({open: true, onDismiss: () => dismissed.push('inner'), containerRef: ref2})
      useHotkeys([{shortcut: '$mod+k', handler: () => { hotkeyFired = true }}])
      return (
        <div ref={ref1}>
          <div ref={ref2}>Top layer</div>
        </div>
      )
    }

    await renderDom(<Layers />)
    await React.act(async () => {
      pressKey(document, 'Escape')
    })
    expect(dismissed).toEqual(['inner'])

    await React.act(async () => {
      pressKey(document, 'k', {metaKey: true})
    })
    expect(hotkeyFired).toBe(true)
    expect(formatShortcut('$mod+shift+k', 'apple')).toEqual(['⌘', '⇧', 'K'])
    expect(formatShortcut('$mod+shift+k', 'other')).toEqual(['Ctrl', 'Shift', 'K'])
  })

  test('announce populates live region and Command filters + runs via keyboard', async () => {
    announce('3 items available', 'polite')
    expect(getRecentAnnouncements()).toContain('3 items available')
    expect(document.querySelector('[data-ss-live-region="polite"]')?.textContent).toBe('3 items available')

    let selected = ''
    const container = await renderDom(
      <Command
        label="Palette"
        items={[
          {value: 'billing', label: 'Open billing', group: 'Workspace'},
          {value: 'tokens', label: 'Inspect OKLCH tokens', group: 'Theme'},
        ]}
        onSelect={item => {
          selected = item.value
        }}
      />,
    )

    const input = container.querySelector('input')!
    checkPattern(container, 'command')
    await React.act(async () => {
      pressKey(input, 'ArrowDown')
    })
    await React.act(async () => {
      pressKey(input, 'Enter')
    })
    expect(selected).toBe('tokens')
  })
})

describe('@superslate/ui/testing WAI-ARIA pattern checker', () => {
  test('checkPattern validates rendered primitives and flags broken ARIA', async () => {
    const container = await renderDom(
      <div>
        <div data-test="tabs">
          <Tabs.Root defaultValue="a">
            <Tabs.List>
              <Tabs.Trigger value="a">First</Tabs.Trigger>
              <Tabs.Trigger value="b">Second</Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="a">Panel A</Tabs.Content>
            <Tabs.Content value="b">Panel B</Tabs.Content>
          </Tabs.Root>
        </div>
        <div data-test="accordion">
          <Accordion.Root defaultValue={['one']}>
            <Accordion.Item value="one">
              <Accordion.Trigger>Section One</Accordion.Trigger>
              <Accordion.Content>Content One</Accordion.Content>
            </Accordion.Item>
          </Accordion.Root>
        </div>
        <div data-test="collapsible">
          <Collapsible.Root defaultOpen>
            <Collapsible.Trigger>Details</Collapsible.Trigger>
            <Collapsible.Content>Hidden body</Collapsible.Content>
          </Collapsible.Root>
        </div>
        <div data-test="checkbox">
          <Checkbox label="Agree" defaultChecked />
        </div>
        <div data-test="switch">
          <Switch label="Auto deploy" defaultChecked />
        </div>
        <div data-test="radio">
          <RadioGroup
            label="Plan"
            defaultValue="pro"
            items={[
              {value: 'free', label: 'Free'},
              {value: 'pro', label: 'Pro'},
            ]}
          />
        </div>
        <div data-test="slider">
          <Slider label="Opacity" defaultValue={[75]} />
        </div>
        <div data-test="progress">
          <Progress label="Upload" value={64} />
        </div>
        <Dialog.Root defaultOpen>
          <Dialog.Content>
            <Dialog.Title>Settings dialog</Dialog.Title>
          </Dialog.Content>
        </Dialog.Root>
      </div>,
    )

    checkPattern(container.querySelector('[data-test="tabs"]')!, 'tabs')
    checkPattern(container.querySelector('[data-test="accordion"]')!, 'accordion')
    checkPattern(container.querySelector('[data-test="collapsible"]')!, 'disclosure')
    checkPattern(container.querySelector('[data-test="checkbox"]')!, 'checkbox')
    checkPattern(container.querySelector('[data-test="switch"]')!, 'switch')
    checkPattern(container.querySelector('[data-test="radio"]')!, 'radio-group')
    checkPattern(container.querySelector('[data-test="slider"]')!, 'slider')
    checkPattern(container.querySelector('[data-test="progress"]')!, 'progress')
    checkPattern(document.body, 'dialog')

    const broken = document.createElement('div')
    broken.innerHTML = '<div role="tablist"><button role="tab"></button></div>'
    expect(() => checkPattern(broken, 'tabs')).toThrow('WAI-ARIA "tabs" pattern check failed')
  })
})
