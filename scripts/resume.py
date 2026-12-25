#!/usr/bin/env python3
"""Keep the site's resume the same as the current resume (.docx).

Usage: npm run resume -- "/path/to/resume.docx"

1. Checks that every line of the .docx is on pages/resume.mdx and the other way round.
   Lists what differs and stops if anything does.
2. Rebuilds public/resume.pdf from the same .docx, without the phone number (this site is public).

Needs LibreOffice (the `soffice` command). Add --check to skip the PDF.
"""
import html
import re
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / 'pages' / 'resume.mdx'
PDF = ROOT / 'public' / 'resume.pdf'
PHONE = re.compile(r'\(\d{3}\) \d{3}-\d{4} • ')


def clean(text):
    return re.sub(r'\s+', ' ', html.unescape(text)).strip()


def docx_lines(xml):
    """Text of each paragraph below the contact lines, split where a tab or " · " separates parts."""
    paragraphs = []
    for p in re.findall(r'<w:p[ >].*?</w:p>', xml, re.S):
        body = re.sub(r'<w:pPr>.*?</w:pPr>', '', p, flags=re.S)
        paragraphs.append(re.sub(r'<[^>]+>', '', re.sub(r'<w:tab/>', ' · ', body)))
    start = next(i for i, p in enumerate(paragraphs) if clean(p) == 'Education')
    return [clean(part) for p in paragraphs[start:] for part in p.split(' · ') if clean(part)]


def page_lines(mdx):
    text = re.sub(r'\{/\*.*?\*/\}', '', mdx, flags=re.S)
    text = text[text.index('## Education'):]
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text).replace('**', '')
    lines = [re.sub(r'^(#+|-) ', '', line) for line in text.splitlines()]
    return [clean(part) for line in lines for part in line.split(' · ') if clean(part)]


def main():
    args = [a for a in sys.argv[1:] if a != '--check']
    if len(args) != 1:
        sys.exit(__doc__)
    source = Path(args[0]).expanduser()
    with zipfile.ZipFile(source) as z:
        files = [(i, z.read(i)) for i in z.infolist()]
    xml = next(d for i, d in files if i.filename == 'word/document.xml').decode('utf-8')

    want, have = docx_lines(xml), page_lines(PAGE.read_text(encoding='utf-8'))
    missing = [line for line in want if line not in have]
    extra = [line for line in have if line not in want]
    for line in missing:
        print(f'Only in the resume: {line}')
    for line in extra:
        print(f'Only on the page:   {line}')
    if missing or extra:
        sys.exit('pages/resume.mdx does not match the resume. Fix the lines above and run this again.')
    print(f'pages/resume.mdx matches {source.name}.')
    if '--check' in sys.argv:
        return

    public_xml, removed = PHONE.subn('', xml)
    if removed != 1:
        sys.exit(f'Expected one phone number in the contact line, found {removed}. PDF not rebuilt.')
    with tempfile.TemporaryDirectory() as tmp:
        copy = Path(tmp) / 'resume.docx'
        with zipfile.ZipFile(copy, 'w', zipfile.ZIP_DEFLATED) as z:
            for info, data in files:
                z.writestr(info, public_xml.encode('utf-8') if info.filename == 'word/document.xml' else data)
        subprocess.run(
            ['soffice', f'-env:UserInstallation=file://{tmp}/profile', '--headless',
             '--convert-to', 'pdf', '--outdir', tmp, str(copy)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        built = Path(tmp) / 'resume.pdf'
        if not built.exists():
            sys.exit('LibreOffice did not produce a PDF.')
        PDF.write_bytes(built.read_bytes())
    print('Rebuilt public/resume.pdf without the phone number.')


if __name__ == '__main__':
    main()
