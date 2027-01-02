"""Dung bai Kien thuc tu file nhap/<slug>.md. Can Pillow (pip install pillow).

  python3 scripts/tao_bai.py kiem nhap/x.md               soat bai, in LOI va NHAC
  python3 scripts/tao_bai.py xem  nhap/x.md --ra /tmp/x   dung ban xem truoc, khong dung vao web
  python3 scripts/tao_bai.py hen  nhap/x.md               dua vao scheduled/<ngay>/, CHI khi co dong "duyet:"

Mau file nhap: xem nhap/beachtro-e6-e7-e8-e9-khac-nhau.md.
- Dau file: cac dong "khoa: gia tri" giua hai dong ---. Khoa "chen" la cac trang se dan link ve bai, cach nhau dau phay.
- "## Ten muc {#id | Ten ngan trong muc luc}". Ba muc cuoi bat buoc: Cau hoi thuong gap (### cau hoi), Doc them, Nguon.
- Link noi bo viet tu goc: /kien-thuc/x/ . Anh: ![alt](tw/x.webp "chu thich"), tinh tu assets/img/.
"""
import argparse, datetime, html, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
IMG = "wp-content/themes/tung-sun/assets/img/"
HOST = "https://canhovensong.com"
MAU = SITE / "kien-thuc/beacon-hay-beachtro/index.html"   # trang mau: menu, form, chan trang
CAN = ["slug", "ngay", "tu_khoa", "tieu_de", "mo_ta", "h1", "ten_link", "ten_ngan", "nhom", "anh_the", "anh_chia_se",
       "form_tieu_de", "form_mo_ta", "chen"]
CAM = ["không chỉ", "hơn cả", "đẳng cấp", "siêu phẩm", "kiệt tác", "tọa lạc", "biểu tượng mới", "cơ hội vàng",
       "độc nhất vô nhị", "chắc chắn sinh lời", "cam kết lợi nhuận", "sinh lời vượt trội", "trong bối cảnh",
       "hãy cùng", "không thể bỏ lỡ", "quỹ đất cuối cùng", "180 ngày"]


def doc(f):
    t = pathlib.Path(f).read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n(.*)", t, re.S)
    if not m:
        sys.exit("File nhap thieu phan dau giua hai dong ---")
    a = dict((k.strip(), v.strip()) for k, v in (l.split(":", 1) for l in m[1].splitlines() if l.strip()))
    thieu = [k for k in CAN if not a.get(k)]
    if thieu:
        sys.exit("Thieu o dau file: " + ", ".join(thieu))
    parts = re.split(r"^## ", m[2].strip(), flags=re.M)
    a["mo"], a["muc"] = parts[0].strip(), []
    for p in parts[1:]:
        h, _, c = p.partition("\n")
        g = re.match(r"(.*?)\s*\{#([\w-]+)\s*\|\s*(.*?)\}\s*$", h)
        a["muc"].append((g[1], g[2], g[3], c.strip()) if g else (h.strip(), "", "", c.strip()))
    ten = [x[0] for x in a["muc"]]
    if ten[-3:] != ["Câu hỏi thường gặp", "Đọc thêm", "Nguồn"]:
        sys.exit("Ba muc cuoi phai la: Câu hỏi thường gặp, Đọc thêm, Nguồn")
    a["hoi"] = [(q.strip(), c.strip()) for q, _, c in (x.partition("\n") for x in re.split(r"^### ", a["muc"][-3][3], flags=re.M)[1:])]
    a["md"] = m[2]
    return a


def rel(u):
    return "../../" + u[1:] if u.startswith("/") else u


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", s)
    def link(m):
        ngoai = m[2].startswith("http")
        return f'<a href="{rel(m[2])}"' + (' rel="nofollow noopener" target="_blank"' if ngoai else "") + f">{m[1]}</a>"
    return re.sub(r"(?<!!)\[([^\]]+)\]\(([^)\s]+)\)", link, s)


def size(src):
    from PIL import Image
    f = SITE / IMG / src
    return Image.open(f).size if f.exists() else (1600, 900)


def khoi(md, dau=False):
    out = []
    for b in re.split(r"\n\s*\n", md.strip()):
        L = b.split("\n")
        m = re.match(r'!\[(.*?)\]\((\S+)\s+"(.*?)"\)$', b)
        if m:
            w, h = size(m[2])
            lz = "eager" if dau else "lazy"
            out.append(f'<figure class="art__fig"><img src="../../{IMG}{m[2]}" alt="{html.escape(m[1])}" loading="{lz}" width="{w}" height="{h}"><figcaption>{inline(m[3])}</figcaption></figure>')
        elif L[0].startswith("|"):
            r = [[inline(c.strip()) for c in l.strip().strip("|").split("|")] for l in L if not re.match(r"^\|[\s:|-]+\|$", l)]
            out.append("<table><thead><tr>" + "".join(f'<th scope="col">{c}</th>' for c in r[0]) + "</tr></thead><tbody>"
                       + "".join("<tr>" + f'<th scope="row">{x[0]}</th>' + "".join(f"<td>{c}</td>" for c in x[1:]) + "</tr>" for x in r[1:]) + "</tbody></table>")
        elif all(l.startswith("- ") for l in L):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in L) + "</ul>")
        elif all(re.match(r"\d+\. ", l) for l in L):
            out.append("<ol>" + "".join(f"<li>{inline(l.split('. ', 1)[1])}</li>" for l in L) + "</ol>")
        elif L[0].startswith("### "):
            out.append(f"<h3>{inline(L[0][4:])}</h3>" + (khoi("\n".join(L[1:])) if L[1:] else ""))
        else:
            out.append("<p>" + inline(" ".join(L)) + "</p>")
    return "\n\t".join(out)


def chu(md):
    return re.sub(r"[*#|]", " ", re.sub(r"\{#.*?\}", "", re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", md)))


def kiem(a):
    loi, nhac = [], []
    low, tk = a["md"].lower(), a["tu_khoa"].lower()
    chinh = a["md"].split("## Nguồn")[0]
    if len(a["tieu_de"]) > 62: loi.append(f"tiêu đề {len(a['tieu_de'])} ký tự, tối đa 62")
    if not 110 <= len(a["mo_ta"]) <= 160: loi.append(f"mô tả {len(a['mo_ta'])} ký tự, cần 110–160")
    for ten, s in [("tiêu đề", a["tieu_de"]), ("h1", a["h1"]), ("đoạn mở đầu", a["mo"].split("\n\n")[0])]:
        if tk not in s.lower(): loi.append(f"từ khóa “{a['tu_khoa']}” chưa có trong {ten}")
    so_h2 = sum(1 for x in a["muc"] if x[1])
    if so_h2 < 4: loi.append("cần ít nhất 4 mục chính")
    n = len(chu(chinh).split())
    if n < 700: loi.append(f"bài {n} chữ, ngắn quá, cần từ 700")
    if n > 2200: nhac.append(f"bài {n} chữ, dài, xem lại chỗ lặp")
    if len(a["hoi"]) < 3: loi.append("cần ít nhất 3 câu hỏi đáp")
    for w in CAM:
        if w in low: loi.append(f"có cụm từ cấm: “{w}”")
    if "—" in a["md"]: loi.append("có dấu gạch dài —")
    for m in re.findall(r"\bE\d{4,6}[AB]?\d*\b", a["md"]): loi.append(f"lộ mã căn {m}")
    for l in a["md"].splitlines():
        if re.search(r"31/05/2028|31/08/2028|31/12/2027", l) and "dự kiến" not in l.lower():
            loi.append("mốc nhận nhà thiếu chữ “dự kiến”: " + l[:80])
        if l.startswith("|") and l.count("|") > 4: nhac.append("bảng quá 3 cột, xem kỹ trên điện thoại: " + l[:60])
    ds = {p.parent.name: p for p in SITE.glob("kien-thuc/*/index.html")} | {p.parent.name: p for p in ROOT.glob("scheduled/*/kien-thuc/*/index.html")}
    if a["slug"] in ds: loi.append("slug đã có bài: " + str(ds[a["slug"]].relative_to(ROOT)))
    for s, p in ds.items():
        t = re.search(r"<title>(.*?)</title>", p.read_text(encoding="utf-8"), re.S)[1]
        if tk in t.lower(): nhac.append(f"từ khóa trùng tiêu đề bài “{t}”, coi chừng hai bài giành nhau")
    noi = set(re.findall(r"(?<!!)\[[^\]]+\]\((/[^)]*)\)", a["md"]))
    if len(noi) < 4: loi.append(f"mới có {len(noi)} link nội bộ, cần từ 4")
    for u in noi:
        if not (SITE / u.strip("/") / "index.html").exists():
            (nhac if u.strip("/").split("/")[-1] in ds else loi).append(f"link chưa có trên web: {u}")
    for s in re.findall(r"!\[.*?\]\((\S+)", a["md"]) + [a["anh_the"], a["anh_chia_se"]]:
        if not (SITE / IMG / s).exists(): loi.append("thiếu ảnh " + s)
    for p in [x.strip() for x in a["chen"].split(",")]:
        f = SITE / p.strip("/") / "index.html"
        if not f.exists() or not re.search("<!-- (lien-quan|blanca-moi|bai-moi) -->", f.read_text(encoding="utf-8")):
            loi.append("trang không có chỗ chèn link: " + p)
    d = datetime.date.fromisoformat(a["ngay"])
    if (ROOT / "scheduled" / a["ngay"]).exists(): loi.append("ngày này đã có bài khác hẹn giờ")
    if d.weekday() not in (1, 3, 5): nhac.append("ngày đăng không phải thứ Ba, Năm, Bảy")
    if not re.search(r"https?://", a["muc"][-1][3]): nhac.append("mục Nguồn chưa có link ngoài")
    print(f"{a['slug']}: {n} chữ, {so_h2} mục, {len(a['hoi'])} câu hỏi, {len(noi)} link nội bộ, tiêu đề {len(a['tieu_de'])}, mô tả {len(a['mo_ta'])}")
    for x in loi: print("LỖI  ", x)
    for x in nhac: print("NHẮC ", x)
    return not loi


def dung(a):
    t = MAU.read_text(encoding="utf-8")
    url, og = f"{HOST}/kien-thuc/{a['slug']}/", f"{HOST}/{IMG}{a['anh_chia_se']}"
    e = lambda s: html.escape(s)

    def sub(p, r):
        nonlocal t
        t, n = re.subn(p, lambda m: r, t, count=1, flags=re.S)
        assert n == 1, p
    J = lambda o: '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", **o}, ensure_ascii=False) + "</script>"
    ld = lambda k, o: sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "%s".*?</script>' % k, J(o))
    sub(r"<title>.*?</title>", f"<title>{e(a['tieu_de'])}</title>")
    for p, v in [('name="description"', a["mo_ta"]), ('property="og:title"', a["tieu_de"]), ('property="og:description"', a["mo_ta"]),
                 ('property="og:url"', url), ('property="og:image"', og)]:
        sub(rf'<meta {p} content="[^"]*">', f'<meta {p} content="{e(v)}">')
    sub(r'<link rel="canonical"[^>]*>', f'<link rel="canonical" href="{url}">')
    ld("BreadcrumbList", {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u}
        for i, (n, u) in enumerate([("Trang chủ", HOST + "/"), ("Kiến thức", HOST + "/kien-thuc/"), (a["ten_ngan"], url)])]})
    sub(r'<span aria-current="page">.*?</span>', f'<span aria-current="page">{e(a["ten_ngan"])}</span>')
    ngay = "/".join(reversed(a["ngay"].split("-")))
    than = a["muc"][:-3]
    mo = a["mo"].split("\n\n")
    b = (f'<article class="wrap pg prose art">\n\t<h1 class="h1">{e(a["h1"])}</h1>\n\t<p class="art__meta">Đào Duy Tùng · Đăng {ngay}</p>\n'
         f'\t<p class="art__lead">{inline(mo[0])}</p>\n\t{khoi(chr(10).join([x + chr(10) for x in mo[1:]]), True)}\n'
         '\t<nav class="art__toc" aria-label="Mục lục"><p><strong>Trong bài</strong></p><ol>'
         + "".join(f'<li><a href="#{i}">{e(s)}</a></li>' for _, i, s, _ in than) + '<li><a href="#hoi-dap">Hỏi đáp</a></li></ol></nav>\n')
    for h, i, _, c in than:
        b += f'\n\t<h2 id="{i}">{e(h)}</h2>\n\t{khoi(c)}\n'
    b += '\n\t<h2 id="hoi-dap">Câu hỏi thường gặp</h2>\n\t<div class="faq__list">' + "".join(
        f'<details class="faq__item"{" open" if k == 0 else ""}><summary>{e(q)}</summary>{khoi(c)}</details>' for k, (q, c) in enumerate(a["hoi"])) + "</div>\n"
    li = lambda c: "".join(f"<li>{inline(l[2:])}</li>" for l in c.splitlines() if l.startswith("- "))
    b += (f'\n\t<h2>Đọc thêm</h2>\n\t<ul class="lk">{li(a["muc"][-2][3])}<!-- lien-quan --></ul>\n\t<h2>Nguồn</h2>\n\t<ul class="art__src">{li(a["muc"][-1][3])}</ul>\n'
          '\t<p class="art__cap">Website của chuyên viên tư vấn, không phải trang chính thức của Sun Group. Giá và chính sách có thể thay đổi theo từng đợt.</p>\n</article>')
    sub(r'<article class="wrap pg prose art">.*?</article>', b)
    sub(r'(?<=<h2 id="h-dk" class="h2 h2--light">).*?(?=</h2>)', inline(a["form_tieu_de"]))
    sub(r'(?<=<p class="sec__lead sec__lead--light">).*?(?=</p>)', inline(a["form_mo_ta"]))
    ld("FAQPage", {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"\s+", " ", chu(c)).strip()}} for q, c in a["hoi"]]})
    ld("Article", {"@type": "Article", "headline": a["tieu_de"], "description": a["mo_ta"], "image": og, "datePublished": a["ngay"], "dateModified": a["ngay"],
                   "author": {"@type": "Person", "name": "Đào Duy Tùng", "url": HOST + "/gioi-thieu/"}, "mainEntityOfPage": url})
    return t


def chen(a):
    """Link dan ve bai moi: trang chu, trang gom Kien thuc, va cac trang trong 'chen'."""
    s, ten = a["slug"], html.escape(a["ten_link"])
    mk = "<!-- bai-moi -->" if a.get("cum") == "2c" else "<!-- blanca-moi -->"
    out = [("index.html", mk, f'<li><a href="kien-thuc/{s}/">{ten}</a></li>'),
           ("kien-thuc/index.html", mk, f'<li><a href="../kien-thuc/{s}/"><img src="../{IMG}kt/{s}.webp" alt="" loading="lazy" width="640" height="400"><span><b>{ten}</b><small>{html.escape(a["nhom"])}</small></span></a></li>')]
    for p in [x.strip().strip("/") for x in a["chen"].split(",")]:
        t = (SITE / p / "index.html").read_text(encoding="utf-8")
        m = next(x for x in ("<!-- lien-quan -->", "<!-- blanca-moi -->", "<!-- bai-moi -->") if x in t)
        out.append((p + "/index.html", m, f'<li><a href="{"../" * len(p.split("/"))}kien-thuc/{s}/">{ten}</a></li>'))
    return [dict(file=f, marker=m, html=h) for f, m, h in out]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("lenh", choices=["kiem", "xem", "hen"])
    ap.add_argument("file")
    ap.add_argument("--ra", default="/tmp/xem-bai")
    o = ap.parse_args()
    a = doc(o.file)
    ok = kiem(a)
    if o.lenh == "kiem":
        sys.exit(0 if ok else 1)
    if o.lenh == "xem":
        out = pathlib.Path(o.ra)
        if (out / "index.html").exists(): shutil.rmtree(out)
        shutil.copytree(SITE, out)
    else:
        if not a.get("duyet"):
            sys.exit('Chưa có dòng "duyet:" ở đầu file. Chỉ ghi dòng này sau khi Tùng duyệt đúng bài này.')
        if not ok:
            sys.exit("Còn LỖI, chưa hẹn giờ.")
        out = ROOT / "scheduled" / a["ngay"]
    from PIL import Image, ImageOps
    (out / "kien-thuc" / a["slug"]).mkdir(parents=True)
    (out / "kien-thuc" / a["slug"] / "index.html").write_text(dung(a), encoding="utf-8")
    (out / IMG / "kt").mkdir(parents=True, exist_ok=True)
    ImageOps.fit(Image.open(SITE / IMG / a["anh_the"]).convert("RGB"), (640, 400)).save(out / IMG / "kt" / f"{a['slug']}.webp", quality=78)
    ins = chen(a)
    if o.lenh == "xem":
        for x in ins:
            f = out / x["file"]; f.write_text(f.read_text(encoding="utf-8").replace(x["marker"], x["html"] + x["marker"], 1), encoding="utf-8")
    else:
        (out / "_publish.json").write_text(json.dumps({"sitemap": [f"/kien-thuc/{a['slug']}/"], "insert": ins}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("đã dựng:", out / "kien-thuc" / a["slug"] / "index.html")


main()
