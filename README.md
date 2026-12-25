# Mikhail Orlov — Portfolio

Personal portfolio at [portfolio-mo.vercel.app](https://portfolio-mo.vercel.app), built with Next.js and [Nextra](https://nextra.site) (`nextra-theme-blog`). Pushing to `main` redeploys the site on Vercel.

## Updating content

| What | Where |
| --- | --- |
| Name, role label, footer links, site description | `lib/site.js` (used by the header, footer, and link previews) |
| Homepage headline (`title`), browser-tab title (`tabTitle`), intro, links, bio | `pages/index.mdx` |
| Resume | `pages/resume.mdx`, the same text as the current resume `.docx`. Editing notes are at the top of the file; `npm run resume` checks the match and rebuilds the PDF |
| Summary for AI assistants at `/llms.txt` | `public/llms.txt`. It repeats facts from the resume and project pages, so update it with them. |
| Header navigation | `NAV` in `components/site-header.js` |
| Colors for light and dark mode | CSS variables at the top of `styles/main.css` |
| Career-fair guide at `/fair-guide` | `public/fair-guide.html`, a standalone page outside the site layout. Each fair is an employer list plus an entry in `FAIRS` at the top of its script; the comment there lists the fields. Link to one fair with `/fair-guide#<fair id>`; `/talent-expo` is a short link (in `next.config.mjs`) to the Merage Fall Talent Expo. |
| SQL diagnostic at `/sql-lab`, practice problems at `/sql-practice` and a playground at `/sql-playground` | Standalone pages (`public/sql-lab.html`, `public/sql-practice.html`, `public/sql-playground.html`), linked from the HAVING fun write-up and `noindex`, that run SQLite in the browser via sql.js. They share `public/sql/`: `core.js` (engine, answer checking, the task workspace), `core.css`, `lab-bank.js` (diagnostic tasks) and `practice-bank.js` (topics and problems). The same files are published as a standalone template at [github.com/Mahabala-O/sql-lab](https://github.com/Mahabala-O/sql-lab) (its `checks/` folder is `scripts/sql-lab/` here); keep the two in sync. Rules for writing problems are in `docs/sql-lab-v2-plan.md`. After changing a problem, run the checks in `scripts/sql-lab/` (commands are in that doc). The write-up is `pages/projects/sql-lab.mdx`. |
| Course tools at `/tools/<slug>` | Standalone pages in `public/tools/<slug>/index.html`, listed on the Learning tools page (`pages/projects/learning.mdx`, linked from Projects) from `courses` in `lib/data/projects.json` (name, slug, description, course). After adding or renaming one, run `python3 scripts/tools/add-bars.py`: it adds the top bar (name / Learning tools / course / tool) and sets the tab title. Two are built from source in `scripts/tools/`: Accounting & Excel Prep (`accounting-excel-prep/`: edit `template.html` or `make_xlsx.py`, then run `python3 make_xlsx.py ../../../public/tools/accounting-excel-prep/files` and `python3 build.py` there) and the Statistics Formula & Problem Guide (`stats-guide/`: edit the Markdown, `pip install markdown`, run `python3 build.py`). Run `add-bars.py` after either. The `analyses` and `tools` lists in the same file add entries without a write-up page (apps hosted elsewhere, and the Learning tools entry) to those sections; each can carry extra `links` such as Live app and Code. |
| Side projects page (`/side-projects`) | The `side` list in `lib/data/projects.json` (name, href, desc, tools, optional links). The page itself is `pages/side-projects.mdx`. |

### Adding a project

Add a Markdown file to `pages/projects/`. It shows up automatically in the project list on the homepage and the Projects page, newest first. On the Projects page, analyses and tools are listed separately: add `kind: tool` for a tool.

```yaml
---
title: Project name
date: 2026/5/6 # sets the order; shown as "May 2026"
description: One or two sentences (used for search results and link previews)
highlight: The headline result, e.g. "Cut forecast error 18%" # optional, shown in the list instead of the description
tools: Python, SQL, Tableau # optional
kind: tool # optional; the default is analysis
badges: Live app, Team project # optional, shown next to the title in the list
accent: broadway # optional, colors the cover, list edge and link preview
draft: true # optional, hides the project
---
```

Start each write-up with `<ProjectCover>` (`components/project-cover.js`): the kind of project, the outcome, your role, a few facts and the main links. Pass it the same `accent` as the frontmatter. To add an accent, copy a `.pt-<name>` block in `styles/main.css` (4.5:1 contrast in both themes) and add its dark color to `ACCENTS` in `pages/api/og.js`.

Images in a project write-up open full size when clicked.

The build (`npm run build`) also generates `public/feed.xml` (RSS) and `public/sitemap.xml`. Link-preview images come from `pages/api/og.js`.

## Development

```bash
npm install
npm run dev
```

Dark mode follows the visitor's system setting by default, and the toggle in the header overrides it.
