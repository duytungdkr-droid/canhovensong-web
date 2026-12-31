"""Don HTML trong site/ (chay lai bao nhieu lan cung duoc, publish_due.py tu goi).

- Link noi bo .../index.html -> .../ vi Cloudflare chuyen huong 307 moi link co index.html.
- Anh thieu width/height -> dien theo kich thuoc file, de trang khong nhay khi tai.
- Bo the thua con lai tu WordPress, sua icon man hinh chinh.
"""
import pathlib, re, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


def webp_size(b):
    kind = b[12:16]
    if kind == b"VP8X":
        return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
    if kind == b"VP8 ":
        return int.from_bytes(b[26:28], "little") & 0x3FFF, int.from_bytes(b[28:30], "little") & 0x3FFF
    if kind == b"VP8L":
        n = int.from_bytes(b[21:25], "little")
        return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1


def img_size(f):
    if not f.is_file():
        return None
    b = f.open("rb").read(32)
    if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
        return webp_size(b)
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        return int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")


def clean(page):
    old = t = page.read_bytes().decode("utf-8")
    up = "/" if page.name == "404.html" else "../" * (len(page.relative_to(SITE).parts) - 1)
    t = re.sub(r'href="(?!https?:)((?:[^"#?]*/)?)index\.html(?=["#?])', lambda m: f'href="{m[1] or "./"}', t)

    def dims(m):
        tag = m[0]
        src = re.search(r'\ssrc="([^"]+)"', tag)
        if not src or re.search(r"\s(width|height)=", tag) or re.match(r"https?:|data:", src[1]):
            return tag
        p = urllib.parse.unquote(src[1])
        size = img_size(SITE / p.lstrip("/") if p.startswith("/") else page.parent / p)
        return tag if not size else re.sub(r"\s*/?>$", f' width="{size[0]}" height="{size[1]}">', tag)

    t = re.sub(r"<img\b[^>]*>", dims, t)
    t = re.sub(r"<meta name=\"generator\"[^>]*>\n?", "", t)
    t = re.sub(r"<link rel='dns-prefetch'[^>]*fonts\.googleapis\.com[^>]*>\n?", "", t)
    t = t.replace('<meta name="claude:search" content="off">\n', "")
    t = t.replace('<link rel="apple-touch-icon" href="#">',
                  f'<link rel="apple-touch-icon" href="{up}wp-content/themes/tung-sun/assets/img/favicon-180.png">')
    t = t.replace('<span data-off="1">Dự án</span>', f'<a href="{up}du-an/">Dự án</a>')
    if t != old:
        page.write_bytes(t.encode("utf-8"))
    return t != old


def run():
    n = sum(clean(p) for p in sorted(SITE.rglob("*.html")))
    print("don html:", n, "trang")


if __name__ == "__main__":
    run()
