import Link from 'next/link'
import { useBlogContext } from 'nextra-theme-blog'

import { formatMonthYear } from '../lib/site'

// Every Markdown file in pages/projects/ (except index) is listed here,
// newest first. Each entry comes from the file's frontmatter: title, date,
// highlight (or description), and tools. Set `draft: true` to hide one.
// `kind` in frontmatter ("analysis" by default, or "tool") lets a page list
// one kind only: <ProjectList kind="tool" />. `extra` adds entries that have
// no write-up page, each { name, href, desc, tools }.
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

export default function ProjectList({ kind, extra = [] }) {
  const { opts } = useBlogContext()
  const projects = collectProjects(opts.pageMap)
    .filter(p => !kind || (p.frontMatter.kind || 'analysis') === kind)
    .sort((a, b) => new Date(b.frontMatter.date) - new Date(a.frontMatter.date))

  return (
    <ul className="project-list">
      {projects.map(({ route, frontMatter: fm }) => (
        <li key={route}>
          <Link href={route}>{fm.title}</Link>
          <span className="project-list-summary">
            {fm.highlight || fm.description}
          </span>
          <span className="project-list-meta">
            {[fm.tools, formatMonthYear(fm.date)].filter(Boolean).join(' · ')}
          </span>
        </li>
      ))}
      {extra.map(item => (
        <li key={item.href}>
          <a href={item.href}>{item.name}</a>
          <span className="project-list-summary">{item.desc}</span>
          {item.tools && (
            <span className="project-list-meta">{item.tools}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
