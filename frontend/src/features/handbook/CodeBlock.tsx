import { useState } from 'react'

interface CodeBlockProps {
  code: string
}

function CodeBlock({ code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="code-block">
      <button type="button" className="secondary" onClick={handleCopy}>
        {copied ? 'Kopiert' : 'Kopieren'}
      </button>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}

export default CodeBlock
