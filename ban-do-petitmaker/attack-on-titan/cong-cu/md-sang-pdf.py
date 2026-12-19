# Chuyển hướng dẫn .md (dạng đơn giản: tiêu đề, danh sách lồng, bảng, hình, **đậm**, `mã`) sang HTML để Edge in ra PDF.
# Chạy: python md-sang-pdf.py <file.md> <thư mục chứa hình> <file.html ra> [don-gian]
#   don-gian = không chèn ảnh bìa + phụ lục 4 bản vẽ góc (dùng cho hướng dẫn khác, vd HUONG-DAN-ICON-TRINH-SAT.md)
import html, re, sys, pathlib

md_path, img_dir, out_html = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3]
DON_GIAN = len(sys.argv) > 4 and sys.argv[4] == 'don-gian'
lines = open(md_path, encoding='utf-8').read().split('\n')
img_url = lambda name: (img_dir / name).resolve().as_uri()

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return t

out, i = [], 0
def list_block(i):
    """Đọc 1 khối danh sách (gạch đầu dòng hoặc đánh số, lồng theo thụt lề)."""
    items = []  # (indent, ordered, text)
    while i < len(lines):
        m = re.match(r'^(\s*)([-*]|\d+\.)\s+(.*)$', lines[i])
        if not m: break
        items.append((len(m.group(1)), m.group(2)[0].isdigit(), m.group(3))); i += 1
    res, stack = [], []  # stack of (indent, tag)
    for ind, ordered, text in items:
        tag = 'ol' if ordered else 'ul'
        while stack and ind < stack[-1][0]:
            res.append(f'</li></{stack.pop()[1]}>')
        if not stack or ind > stack[-1][0]:
            res.append(f'<{tag}>'); stack.append((ind, tag))
        else:
            res.append('</li>')
        res.append(f'<li>{inline(text)}')
    while stack: res.append(f'</li></{stack.pop()[1]}>')
    return ''.join(res), i

while i < len(lines):
    ln = lines[i]
    if not ln.strip(): i += 1; continue
    m = re.match(r'^(#{1,4})\s+(.*)$', ln)
    if m:
        n = len(m.group(1)); out.append(f'<h{n}>{inline(m.group(2))}</h{n}>'); i += 1
        if n == 1 and not DON_GIAN:  # ảnh bìa ngay dưới tiêu đề
            out.append(f'<img class="cover" src="{img_url("anh-3d-can-kinh-do.jpg")}">')
        continue
    m = re.match(r'^!\[([^\]]*)\]\(([^)]+)\)$', ln.strip())
    if m:
        out.append(f'<figure><img src="{img_url(m.group(2))}"><figcaption>{inline(m.group(1))}</figcaption></figure>'); i += 1; continue
    if ln.startswith('|'):
        rows = []
        while i < len(lines) and lines[i].startswith('|'):
            cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
            if not all(re.fullmatch(r'-+', c) for c in cells): rows.append(cells)
            i += 1
        h = ''.join(f'<th>{inline(c)}</th>' for c in rows[0])
        b = ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:])
        out.append(f'<table><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'); continue
    if re.match(r'^\s*([-*]|\d+\.)\s+', ln):
        blk, i = list_block(i); out.append(blk); continue
    para = []
    while i < len(lines) and lines[i].strip() and not re.match(r'^(#|\||!\[|\s*([-*]|\d+\.)\s)', lines[i]):
        para.append(inline(lines[i])); i += 1
    out.append('<p>' + '<br>'.join(para) + '</p>')

# Phụ lục: 4 bản vẽ góc, mỗi bản 1 trang
phu_luc = ['<div class="ngang"><h2>Phụ lục — Bản vẽ 4 góc (ghi số tầng từng ô)</h2>',
           '<p>Mỗi trang là một góc của toà thành. Số trong ô = tầng cần đắp tới. Phóng to PDF để đọc số.</p>']
for k, (f, t) in enumerate([] if DON_GIAN else [('ban-ve-1-tay-bac.png', 'Bản vẽ 1 — Góc tây bắc'), ('ban-ve-2-dong-bac.png', 'Bản vẽ 2 — Góc đông bắc'),
                            ('ban-ve-3-tay-nam.png', 'Bản vẽ 3 — Góc tây nam'), ('ban-ve-4-dong-nam.png', 'Bản vẽ 4 — Góc đông nam')]):
    phu_luc.append(f'<figure class="{"" if k == 0 else "newpage "}full"><img src="{img_url(f)}"><figcaption>{t}</figcaption></figure>')

if DON_GIAN: phu_luc = ['<div>']

css = """
@page { size: A4; margin: 13mm 13mm 14mm 13mm; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10.5pt; line-height: 1.45; color: #1d1d1d; }
h1 { font-size: 19pt; margin: 0 0 6px; color: #2b3a67; }
h2 { font-size: 14pt; margin: 16px 0 6px; padding-bottom: 3px; border-bottom: 2px solid #2b3a67; color: #2b3a67; break-after: avoid; }
h3 { font-size: 11.5pt; margin: 12px 0 4px; color: #333; break-after: avoid; }
p { margin: 5px 0; }
ul, ol { margin: 3px 0 6px; padding-left: 20px; }
li { margin: 1px 0; break-inside: avoid; }
table { border-collapse: collapse; width: 100%; margin: 6px 0 10px; font-size: 9.5pt; }
th, td { border: 1px solid #b8b8b8; padding: 3px 6px; text-align: left; vertical-align: top; }
th { background: #e8ecf6; }
tr { break-inside: avoid; }
code { font-family: Consolas, monospace; font-size: 9pt; background: #f1f1f1; padding: 0 3px; border-radius: 3px; }
figure { margin: 8px 0; text-align: center; break-inside: avoid; }
figure img { max-width: 100%; max-height: 245mm; }
@page ngang { size: A4 landscape; margin: 8mm; }
div.ngang { page: ngang; }
div.ngang h2 { margin-top: 0; }
figure.full { margin: 0; }
figure.full img { max-height: 182mm; max-width: 100%; }
div.ngang figure:first-of-type img { max-height: 160mm; }
table { break-inside: avoid; }
figcaption { font-size: 9pt; color: #555; }
img.cover { width: 100%; max-height: 95mm; object-fit: cover; border-radius: 6px; margin: 6px 0 8px; }
.newpage { break-before: page; }
.foot { margin-top: 14px; font-size: 8.5pt; color: #777; }
"""
FOOT = ('Bản đồ dựng trên petitmaker.cc.' if DON_GIAN else
        'Bản phác lấy ý bố cục 3 vòng tường, không chép hình hay chi tiết của phim. Bản đồ dựng trên petitmaker.cc.')
TITLE = re.sub(r'^#\s+', '', lines[0]) if DON_GIAN else 'Hướng dẫn xây toà thành 3 vòng tường'
doc = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>{TITLE}</title><style>{css}</style></head>
<body>{''.join(out)}
<p class="foot">{FOOT}</p>
{''.join(phu_luc)}</div></body></html>"""
open(out_html, 'w', encoding='utf-8').write(doc)
print('ok', out_html, len(doc))
