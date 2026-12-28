import json, glob, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *
D = os.path.join(os.path.dirname(__file__), '..', 'dist')
seen = {}
def add(k, where):
    k = norm(k)
    if not WORD.search(k): return
    if any(re.match(p, k) for p, _ in PAT): return
    seen.setdefault(k, where)
for f in sorted(glob.glob(D + '/*.html')):
    soup = BeautifulSoup(open(f).read(), 'html.parser')
    name = os.path.basename(f)
    bl, loose = blocks(soup)
    ids = set(map(id, bl))
    for b in bl: add(b.decode_contents(), name)
    for t in loose:
        if any(id(p) in ids for p in t.parents): continue
        add(str(t), name + ' (loose)')
    for el in soup.find_all(True):
        for a in ATTRS:
            if el.has_attr(a) and isinstance(el[a], str): add(el[a], name + ' @' + a)
    if soup.title: add(soup.title.string, name + ' @title')
    m = soup.find('meta', attrs={'name': 'description'})
    if m: add(m['content'], name + ' @meta')
c = json.load(open(D + '/content.json'))
def walk(o):
    if isinstance(o, str):
        if WORD.search(o) and not re.search(r'\.(webp|jpg|png|svg)$|^https?:|^[a-z0-9-]+$', o): add(o, 'content.json')
    elif isinstance(o, dict): [walk(v) for v in o.values()]
    elif isinstance(o, list): [walk(v) for v in o]
walk(c)
json.dump(seen, open(os.path.join(os.path.dirname(__file__), 'en.json'), 'w'), ensure_ascii=False, indent=0)
print(len(seen), sum(len(k.split()) for k in seen))
