# Portfolio site

README.md says where each page's content lives. These rules are for whoever edits it.

## Keep the resume, LinkedIn and this site the same

The career master doc (a private Claude doc) is the source of truth for jobs, dates, projects and
skills. The current resume is `Mikhail_Orlov_Resume_Capstone.docx` in the Documents folder. When a
newer file replaces it, change the name here.

When any of these facts change anywhere (master doc, resume, LinkedIn, Handshake or this site),
update the rest in the same piece of work:

1. Master doc first, then the `.docx` and its PDF.
2. `pages/resume.mdx`, word for word the same as the resume. Then run
   `npm run resume -- "/path/to/resume.docx"`: it lists any line that differs and rebuilds
   `public/resume.pdf` from the same file.
3. `public/llms.txt`, `pages/index.mdx` and `lib/site.js`, if they mention the fact.
4. LinkedIn and Handshake. If you can't edit them, tell Mikhail what to change.

The phone number is on the resume but never on this site. The capstone client is never named in public:
write "an automotive finance company". The capstone stays off LinkedIn until it starts in January 2027.

## Project numbers

A number has one value everywhere. GLWS is **147** priced cars out of 160, and **4,700+** auction
sales (4,737 in the write-up's dataset; the live app keeps adding more). Check the live app before
changing it, then change the resume, master doc, write-up and `llms.txt` together.

## Writing

Plain and specific. No slogans or LinkedIn-style lines.
