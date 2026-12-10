import handbook from '../../../../docs/HANDBUCH.md?raw'
import { renderMarkdown } from './markdown'
import './handbook.css'

const content = renderMarkdown(handbook)

function HandbookPage() {
  return <article className="handbook">{content}</article>
}

export default HandbookPage
