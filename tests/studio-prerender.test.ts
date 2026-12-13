import {describe, expect, test} from 'bun:test'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {injectPrerenderedStudioHtml, type PrerenderRegistryData} from '../studio/prerender'

const rootDir = resolve(import.meta.dirname, '..')

function decodeEntities(value: string): string {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
}

function countVisibleWords(html: string): number {
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? html
  const text = decodeEntities(
    body
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
  return text ? text.split(' ').length : 0
}

describe('studio pre-rendered HTML and SEO metadata', () => {
  test('emits crawlable semantic HTML, valid metadata lengths, and all registry items', () => {
    const template = readFileSync(resolve(rootDir, 'studio/index.html'), 'utf8')
    const registry = JSON.parse(
      readFileSync(resolve(rootDir, 'studio/generated/registry.json'), 'utf8'),
    ) as PrerenderRegistryData
    const pkg = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
    }

    const rendered = injectPrerenderedStudioHtml(
      template,
      registry,
      pkg.dependencies?.['@zag-js/react'] ?? '1.49.0',
    )

    const title = decodeEntities(rendered.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim()
    const desc = decodeEntities(
      rendered.match(/<meta\s+name="description"\s+content="([\s\S]*?)"/i)?.[1] ?? '',
    ).trim()
    const h1Matches = [...rendered.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)]
    const words = countVisibleWords(rendered)

    expect(title.length).toBeGreaterThanOrEqual(30)
    expect(title.length).toBeLessThanOrEqual(60)
    expect(desc.length).toBeGreaterThanOrEqual(110)
    expect(desc.length).toBeLessThanOrEqual(160)
    expect(h1Matches).toHaveLength(1)
    expect(words).toBeGreaterThanOrEqual(400)

    expect(rendered).toContain('href="https://superslate.dev/?ref=ui"')
    expect(rendered).toContain('href="https://docs.superslate.dev/"')
    expect(rendered).toContain('href="https://superslate.dev/avatars/"')
    expect(rendered).toContain('href="/ui/llms.txt"')
    expect(rendered).toContain('href="/ui/r/registry.json"')

    for (const item of registry.items) {
      expect(rendered).toContain(`/ui/docs/components/${item.name}.md`)
    }

    const ldJsonMatch = rendered.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i,
    )
    expect(ldJsonMatch?.[1]).toBeDefined()
    const ldJson = JSON.parse(ldJsonMatch![1]!) as {'@graph': Array<{'@type': string}>}
    expect(ldJson['@graph'].map(node => node['@type'])).toEqual([
      'SoftwareSourceCode',
      'BreadcrumbList',
    ])
  })
})
