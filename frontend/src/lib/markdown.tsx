import type { MouseEvent, ReactNode } from 'react'
import CodeBlock from '../components/CodeBlock'

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
}

function scrollToAnchor(event: MouseEvent<HTMLAnchorElement>, id: string) {
  event.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g

function renderInline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
    if (link) {
      const [, label, href] = link
      if (href.startsWith('#')) {
        const id = href.slice(1)
        return (
          <a
            key={index}
            href={href}
            onClick={(event) => scrollToAnchor(event, id)}
          >
            {label}
          </a>
        )
      }
      return (
        <a key={index} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>
      )
    }
    return part
  })
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((cell) => cell.trim())
}

export function renderMarkdown(source: string): ReactNode[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let index = 0

  const collect = (test: (line: string) => boolean) => {
    const items: string[] = []
    while (index < lines.length && test(lines[index])) {
      items.push(lines[index])
      index += 1
    }
    return items
  }

  while (index < lines.length) {
    const line = lines[index]
    const key = blocks.length

    if (line.trim() === '') {
      index += 1
    } else if (line.startsWith('```')) {
      index += 1
      const code = collect((current) => !current.startsWith('```'))
      index += 1
      blocks.push(<CodeBlock key={key} code={code.join('\n')} />)
    } else if (line.startsWith('# ')) {
      blocks.push(<h1 key={key}>{renderInline(line.slice(2))}</h1>)
      index += 1
    } else if (line.startsWith('## ')) {
      const title = line.slice(3)
      blocks.push(
        <h2 key={key} id={slugify(title)}>
          {renderInline(title)}
        </h2>,
      )
      index += 1
    } else if (line.trim() === '---') {
      blocks.push(<hr key={key} />)
      index += 1
    } else if (line.startsWith('>')) {
      const quote = collect((current) => current.startsWith('>'))
      blocks.push(
        <blockquote key={key}>
          {renderInline(
            quote.map((current) => current.replace(/^>\s?/, '')).join(' '),
          )}
        </blockquote>,
      )
    } else if (line.startsWith('|')) {
      const rows = collect((current) => current.startsWith('|'))
        .filter((current) => !/^\|[\s|:-]+\|$/.test(current.trim()))
        .map(splitRow)
      const [head, ...body] = rows
      blocks.push(
        <table key={key}>
          <thead>
            <tr>
              {head.map((cell, cellIndex) => (
                <th key={cellIndex}>{renderInline(cell)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{renderInline(cell)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>,
      )
    } else if (/^- /.test(line)) {
      const items = collect((current) => /^- /.test(current))
      blocks.push(
        <ul key={key}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item.slice(2))}</li>
          ))}
        </ul>,
      )
    } else if (/^\d+\. /.test(line)) {
      const items = collect((current) => /^\d+\. /.test(current))
      blocks.push(
        <ol key={key}>
          {items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item.replace(/^\d+\. /, ''))}</li>
          ))}
        </ol>,
      )
    } else {
      const paragraph = collect(
        (current) =>
          current.trim() !== '' && !/^(#|>|\||- |\d+\. |---|```)/.test(current),
      )
      if (paragraph.length === 0) {
        paragraph.push(line)
        index += 1
      }
      blocks.push(<p key={key}>{renderInline(paragraph.join(' '))}</p>)
    }
  }

  return blocks
}
