import { ImageResponse } from 'next/og'

import { SITE } from '../../lib/site'

export const config = { runtime: 'edge' }

// Link-preview image (LinkedIn, Slack, iMessage). Each page passes its own
// title, e.g. /api/og?title=Resume
// The dark-theme accents from styles/main.css; add a new project's here too.
const ACCENTS = {
  broadway: '#f4646b',
  ev: '#3cbf8c',
  glws: '#ffb547',
  hotel: '#a59bf0',
  saas: '#e883bd',
  sql: '#ff7a3d'
}

export default function handler(req) {
  const params = new URL(req.url).searchParams
  const title = params.get('title') || SITE.role
  // A project's accent (frontmatter `accent`) recolors only the badge and a
  // thin edge bar, so every preview still reads as the same portfolio.
  const accent = ACCENTS[params.get('accent')]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background: '#111111',
          borderLeft: accent ? `16px solid ${accent}` : 'none',
          color: '#f5f5f5',
          fontFamily: 'sans-serif'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: 16,
              background: accent || '#6cb6ff',
              color: '#111111',
              fontSize: 32,
              fontWeight: 700
            }}
          >
            MO
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{SITE.name}</div>
            <div style={{ fontSize: 26, color: '#9aa5b4' }}>{SITE.role}</div>
          </div>
        </div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>
          {title}
        </div>
        <div style={{ fontSize: 26, color: '#9aa5b4' }}>
          MS in Business Analytics · UC Irvine · SQL · Python · Power BI · Tableau
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
