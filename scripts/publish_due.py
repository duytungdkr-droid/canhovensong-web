"""Copy scheduled overlays whose date has arrived (Vietnam time) into site/.

Layout: scheduled/YYYY-MM-DD/<files exactly as they should sit under site/>
An overlay may hold a new post, updated pages that link to it, and sitemap.xml.
Once copied, the overlay folder is removed so it runs only once.
"""
import datetime, pathlib, shutil, sys

root = pathlib.Path(__file__).resolve().parent.parent
today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=7)).date()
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
    shutil.copytree(d, root / "site", dirs_exist_ok=True)
    shutil.rmtree(d)
    done.append(d.name)
print("published:", ", ".join(done) or "none")
sys.exit(0)
