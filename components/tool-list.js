import data from '../lib/data/tools.json'

// Course tools from lib/data/tools.json, grouped by course. Each tool is a
// standalone page in public/tools/<slug>/, served at /tools/<slug>.
export default function ToolList() {
  return (
    <div className="tool-groups">
      {data.courses.map(course => (
        <section key={course.code} className="tool-group">
          <h3>
            {course.code}
            <span className="tool-group-topic">{course.topic}</span>
          </h3>
          <ul className="project-list">
            {course.items.map(item => (
              <li key={item.slug}>
                <a href={`/tools/${item.slug}`}>{item.name}</a>
                <span className="project-list-summary">{item.desc}</span>
                {item.tools && (
                  <span className="project-list-meta">{item.tools}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
