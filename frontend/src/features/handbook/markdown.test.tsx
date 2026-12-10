import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { renderMarkdown } from './markdown'

function html(source: string): string {
  return renderToStaticMarkup(<>{renderMarkdown(source)}</>)
}

describe('renderMarkdown', () => {
  it('gives second level headings an anchor id', () => {
    expect(html('## ATS-Prüfung')).toBe('<h2 id="ats-prüfung">ATS-Prüfung</h2>')
  })

  it('renders bold text, inline code and links', () => {
    expect(html('**fett** und `code` und [Link](#ziel)')).toBe(
      '<p><strong>fett</strong> und <code>code</code> und <a href="#ziel">Link</a></p>',
    )
  })

  it('renders ordered and unordered lists', () => {
    expect(html('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>')
    expect(html('1. a\n2. b')).toBe('<ol><li>a</li><li>b</li></ol>')
  })

  it('renders tables without the separator row', () => {
    expect(html('| A | B |\n| --- | --- |\n| 1 | 2 |')).toBe(
      '<table><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>',
    )
  })

  it('renders fenced code blocks with a copy button', () => {
    const output = html('```\nzeile 1\nzeile 2\n```')
    expect(output).toContain('<code>zeile 1\nzeile 2</code>')
    expect(output).toContain('Kopieren')
  })

  it('opens external links in a new tab', () => {
    expect(html('[Seite](https://example.com)')).toContain('target="_blank"')
  })
})
