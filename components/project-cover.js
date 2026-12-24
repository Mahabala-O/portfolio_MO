// The first screen of a project write-up: what kind of project it is, the
// outcome in one sentence, the author's role, and the main links. `accent`
// names a project palette in styles/main.css (e.g. "broadway"); the same
// class themes the page's frame (stat row, buttons) and its entry on the
// project list. Leave it out to keep the house colors.
export default function ProjectCover({
  accent,
  eyebrow,
  outcome,
  role,
  facts = [],
  actions = []
}) {
  return (
    <header className={`project-cover${accent ? ` pt-${accent}` : ''}`}>
      {eyebrow && <p className="project-cover-eyebrow">{eyebrow}</p>}
      <p className="project-cover-outcome">{outcome}</p>
      {role && (
        <p className="project-cover-role">
          <strong>My role:</strong> {role}
        </p>
      )}
      {facts.length > 0 && (
        <dl className="project-cover-facts">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {actions.length > 0 && (
        <div className="project-cover-actions">
          {actions.map(({ label, href, primary }) => (
            <a
              key={href}
              href={href}
              className={`project-cover-action${primary ? ' primary' : ''}`}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
            >
              {label}
            </a>
          ))}
        </div>
      )}
    </header>
  )
}
