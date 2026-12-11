import data from '../lib/data/projects.json'
import LinkList from './link-list'

// The Learning tools page: `courses` in lib/data/projects.json, grouped by
// course. A tool with a slug is a standalone page in public/tools/<slug>/,
// served at /tools/<slug>; one with an href links there instead.
export default function ToolList() {
  return (
    <div className="tool-groups">
      {data.courses.map(course => (
        <section key={course.code} className="tool-group">
          <h3>
            {course.code}
            <span className="tool-group-topic">{course.topic}</span>
          </h3>
          <LinkList
            items={course.items.map(item => ({ ...item, href: item.href || `/tools/${item.slug}` }))}
          />
        </section>
      ))}
    </div>
  )
}
