"""Build Accounting & Excel Prep (public/tools/accounting-excel-prep/).

  python3 make_xlsx.py ../../../public/tools/accounting-excel-prep/files   # regenerate the case workbooks
  python3 build.py                   # write the deployed page
  python3 ../add-bars.py             # re-add the top bar
  python3 build.py --artifact out.html   # also write a single-file copy with the workbooks embedded
"""
import base64, glob, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "..", "..", "public", "tools", "accounting-excel-prep")
template = open(os.path.join(HERE, "template.html"), encoding="utf-8").read()

SKELETON_HEAD = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
"""

def site_page():
    # The skip link (and the site bar inserted after it) sit before the two-column .shell grid.
    head, body = template.split('<a class="skip"', 1)
    page = SKELETON_HEAD + head + "</head>\n<body>\n" + '<a class="skip"' + body + "\n</body>\n</html>\n"
    return page.replace("/*XLSX_DATA*/", "{}")

def artifact_page():
    files = {os.path.basename(f): base64.b64encode(open(f, "rb").read()).decode()
             for f in sorted(glob.glob(os.path.join(APP, "files", "*.xlsx")))}
    return template.replace("/*XLSX_DATA*/", json.dumps(files))

open(os.path.join(APP, "index.html"), "w", encoding="utf-8").write(site_page())
print("wrote", os.path.join(APP, "index.html"))
if "--artifact" in sys.argv:
    out = sys.argv[sys.argv.index("--artifact") + 1]
    open(out, "w", encoding="utf-8").write(artifact_page())
    print("wrote", out)
