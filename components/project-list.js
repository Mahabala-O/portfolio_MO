import Link from 'next/link'
import { useBlogContext } from 'nextra-theme-blog'

import { formatMonthYear } from '../lib/site'
import { LinkItem } from './link-list'

// Every Markdown file in pages/projects/ (except index) is listed here,
// newest first. Each entry comes from the file's frontmatter: title, date,
// highlight (or description), and tools. Set `draft: true` to hide one.
// `kind` in frontmatter ("analysis" by default, or "tool") lets a page list
// one kind only: <ProjectList kind="tool" />. Pages with `kind: folder`
// (Learning tools) are never listed here; they're linked from `extra`. `extra` adds entries that have
// no write-up page (see lib/data/projects.json).
function collectProjects(pageMap, result = []) {
  for (const item of pageMap) {
    if (item.children) collectProjects(item.children, result)
    else if (
      item.route?.startsWith('/projects/') &&
      item.frontMatter &&
      !item.frontMatter.draft
    ) {
      result.push(item)
    }
  }
  return result
}

// `badges` in frontmatter: a comma-separated string or a list, e.g.
// badges: Live app, Team project. `accent` names a palette in main.css.
const badges = (b) =>
  !b ? [] : Array.isArray(b) ? b : String(b).split(',').map((x) => x.trim()).filter(Boolean)

export default function ProjectList({ kind, extra = [] }) {
  const { opts } = useBlogContext()
  const projects = collectProjects(opts.pageMap)
    .filter(p => p.frontMatter.kind !== 'folder')
    .filter(p => !kind || (p.frontMatter.kind || 'analysis') === kind)
    .sort((a, b) => new Date(b.frontMatter.date) - new Date(a.frontMatter.date))

  return (
    <ul className="project-list">
      {projects.map(({ route, frontMatter: fm }) => (
        <li key={route} className={fm.accent ? `pt-${fm.accent}` : undefined}>
          <span className="project-list-title">
            <Link href={route}>{fm.title}</Link>
            {badges(fm.badges).map((b) => (
              <span key={b} className="project-badge">
                {b}
              </span>
            ))}
          </span>
          <span className="project-list-summary">
            {fm.highlight || fm.description}
          </span>
          <span className="project-list-meta">
            {[fm.tools, formatMonthYear(fm.date)].filter(Boolean).join(' · ')}
          </span>
        </li>
      ))}
      {extra.map(item => (
        <LinkItem key={item.href} item={item} />
      ))}
    </ul>
  )
}
