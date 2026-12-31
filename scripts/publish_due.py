"""Copy scheduled overlays whose date has arrived (Vietnam time) into site/.

Layout: scheduled/YYYY-MM-DD/<files exactly as they should sit under site/>
Optional scheduled/YYYY-MM-DD/_publish.json updates shared pages in place, so an
overlay never carries a stale copy of a page that was edited in the meantime:
  {"sitemap": ["/kien-thuc/slug/"],
   "insert": [{"file": "du-an/x/index.html", "marker": "<!-- m -->", "html": "<li>..</li>"}]}
Once copied, the overlay folder is removed so it runs only once.
"""
import datetime, json, pathlib, shutil, sys

root = pathlib.Path(__file__).resolve().parent.parent
site = root / "site"
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=7)).date()


def update_shared(cfg, day):
    sitemap = site / "sitemap.xml"
    xml = sitemap.read_text(encoding="utf-8")
    for path in cfg.get("sitemap", []):
        loc = f"<loc>https://canhovensong.com{path}</loc>"
        if loc not in xml:
            entry = f"  <url>{loc}<lastmod>{day}</lastmod><priority>0.7</priority></url>\n"
            xml = xml.replace("</urlset>", entry + "</urlset>")
    sitemap.write_text(xml, encoding="utf-8")
    for item in cfg.get("insert", []):
        page = site / item["file"]
        text = page.read_text(encoding="utf-8")
        if item["marker"] not in text:
            print(f"warning: marker missing in {item['file']}")
        elif item["html"] not in text:
            page.write_text(text.replace(item["marker"], item["html"] + item["marker"], 1), encoding="utf-8")


done = []
for d in sorted((root / "scheduled").iterdir()):
    if not d.is_dir():
        continue
    try:
        day = datetime.date.fromisoformat(d.name)
    except ValueError:
        continue
    if day > today:
        continue
    shutil.copytree(d, site, dirs_exist_ok=True, ignore=shutil.ignore_patterns("_publish.json"))
    cfg = d / "_publish.json"
    if cfg.exists():
        update_shared(json.loads(cfg.read_text(encoding="utf-8")), day)
    shutil.rmtree(d)
    done.append(d.name)
from toi_uu_html import run
run()
print("published:", ", ".join(done) or "none")
sys.exit(0)
