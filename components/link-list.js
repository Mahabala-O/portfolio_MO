// Entries from lib/data/projects.json that have no write-up page: a name that
// links to the thing itself, a one-line description, the tools used, and
// optional extra links such as "Live app" or "Code".
function isExternal(href) {
  return /^https?:\/\//.test(href)
}

export function LinkItem({ item }) {
  const ext = isExternal(item.href)
  return (
    <li>
      <a href={item.href} {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {item.name}
        {ext && ' ↗'}
      </a>
      <span className="project-list-summary">{item.desc}</span>
      {(item.tools || item.links) && (
        <span className="project-list-meta">
          {item.tools}
          {item.links?.map(link => (
            <span key={link.href}>
              {item.tools || link !== item.links[0] ? ' · ' : ''}
              <a href={link.href} target="_blank" rel="noreferrer">
                {link.label} ↗
              </a>
            </span>
          ))}
        </span>
      )}
    </li>
  )
}

export default function LinkList({ items }) {
  return (
    <ul className="project-list">
      {items.map(item => (
        <LinkItem key={item.href} item={item} />
      ))}
    </ul>
  )
}
