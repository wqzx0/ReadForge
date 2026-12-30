import MarkdownIt from 'markdown-it'
import tasks from 'markdown-it-task-lists'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js/lib/common'

const parser = new MarkdownIt({
  html: true,
  linkify: true,
  highlight(source, language) {
    return language && hljs.getLanguage(language)
      ? hljs.highlight(source, { language, ignoreIllegals: true }).value
      : ''
  },
}).use(tasks)

export function renderMarkdown(text: string) {
  const clean = DOMPurify.sanitize(parser.render(text), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'button', 'iframe', 'object', 'embed', 'video', 'audio', 'base', 'link'],
    FORBID_ATTR: ['style', 'srcset', 'id', 'name', 'autofocus', 'ping'],
    RETURN_DOM_FRAGMENT: true,
  })
  if (!clean) return ''
  clean.querySelectorAll('input').forEach(input => {
    if (input.type !== 'checkbox') input.remove()
    else input.disabled = true
  })
  clean.querySelectorAll('a').forEach(anchor => {
    anchor.target = '_blank'
    anchor.rel = 'noopener noreferrer'
  })
  clean.querySelectorAll('img').forEach(image => {
    const src = image.getAttribute('src') ?? ''
    if (!/^https:\/\//i.test(src)) {
      image.replaceWith(document.createTextNode(image.alt || 'Local image'))
    } else {
      image.referrerPolicy = 'no-referrer'
      image.loading = 'lazy'
    }
  })
  const wrapper = document.createElement('div')
  wrapper.append(clean)
  return wrapper.innerHTML
}
