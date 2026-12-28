import re
from bs4 import BeautifulSoup, NavigableString, Comment
INLINE = {'em', 'span', 'b', 'i', 'strong', 'br', 'sup', 'sub', 'small', 'a', 'abbr', 'u', 's', 'mark', 'code', 'kbd', 'time', 'del', 'ins', 'wbr'}
SKIP = {'script', 'style', 'svg', 'noscript'}
ATTRS = ['alt', 'aria-label', 'title', 'placeholder', 'aria-valuetext', 'aria-roledescription', 'data-label', 'data-text', 'data-caption']
WORD = re.compile(r'[A-Za-z]{2,}')
def norm(s): return re.sub(r'\s+', ' ', s).strip()
def is_block(el):
    if el.name in SKIP: return False
    kids=[c for c in el.children if not (isinstance(c, NavigableString) and not c.strip()) and not isinstance(c, Comment)]
    if kids and all(getattr(c,'name',None)=='a' for c in kids) and len(kids)>1: return False
    has_text = False
    for d in el.descendants:
        if isinstance(d, Comment): continue
        if isinstance(d, NavigableString):
            if d.strip(): has_text = True
        elif d.name not in INLINE or d.name in SKIP: return False
    return has_text
def blocks(soup):
    out = []
    def walk(el):
        for c in el.children:
            if isinstance(c, NavigableString) or c.name is None: continue
            if c.name in SKIP: continue
            if is_block(c): out.append(c)
            else:
                walk(c)
    walk(soup.body or soup)
    # loose text nodes beside block children
    loose = []
    for t in (soup.body or soup).find_all(string=True):
        if isinstance(t, Comment) or not t.strip(): continue
        par = t.parent
        if any(par is b or b in par.parents for b in out): continue
        if any(p.name in SKIP for p in [par] + list(par.parents)): continue
        if t.find_parent(lambda x: x in out): continue
        loose.append(t)
    return out, loose

PAT = [
 (r'^Post (\d+), slide (\d+)$', lambda m, tr: f'Bài {m[1]}, slide {m[2]}'),
 (r'^Post (\d+): (.+)$', lambda m, tr: f'Bài {m[1]}: {m[2]}'),
 (r'^Story (\d+)$', lambda m, tr: f'Story {m[1]}'),
 (r'^(\d+) · (Conceal|Expose|Repair)$', lambda m, tr: f'{m[1]} · {tr(m[2])}'),
 (r'^Book, Page (\d+)$', lambda m, tr: f'Sách, trang {m[1]}'),
 (r'^Bring spread (\d+) to the front$', lambda m, tr: f'Đưa trang đôi {m[1]} lên trên'),
 (r'^Book, Pages (.+)$', lambda m, tr: f'Sách, trang {m[1]}'),
 (r'^Pages (\S+)$', lambda m, tr: f'Trang {m[1]}'),
 (r'^(.+): pages (.+), (closed|opened)$', lambda m, tr: f'{tr(m[1])}: trang {m[2]}, {"đóng" if m[3]=="closed" else "mở"}'),
 (r'^(.+): page state$', lambda m, tr: f'{tr(m[1])}: trạng thái trang'),
 (r'^(.+): chapter opener$', lambda m, tr: f'{tr(m[1])}: trang mở chương'),
 (r'^Look (\d+) of (\d+)$', lambda m, tr: f'Look {m[1]} / {m[2]}'),
]
