# Writes the Vietnamese site to dist/vi from the English pages in dist and the translations in vi_*.txt.
import json, glob, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from common import *
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, '..', 'dist'); O = os.path.join(D, 'vi')
TR = json.load(open(os.path.join(H, 'vi.json'), encoding='utf8'))
# Evidence facts carry their own Vietnamese in content/evidence.json
def _pairs(o):
    if isinstance(o, dict):
        for v in o.values(): yield from _pairs(v)
    elif isinstance(o, list):
        if len(o) == 2 and all(isinstance(x, str) for x in o): yield o
        else:
            for v in o: yield from _pairs(v)
EV = os.path.join(H, '..', 'content', 'evidence.json')
if os.path.exists(EV):
    for en, vi in _pairs(json.load(open(EV, encoding='utf8'))): TR.setdefault(norm(en), vi)
def tr(s):
    k = norm(s)
    if k in TR: return TR[k]
    for p, fn in PAT:
        m = re.match(p, k)
        if m: return fn(m, tr)
    return None
miss = set()
ASSET = re.compile(r'^(assets/|css/|js/|content\.json)')
os.makedirs(O, exist_ok=True)
for f in sorted(glob.glob(D + '/*.html')):
    name = os.path.basename(f)
    soup = BeautifulSoup(open(f, encoding='utf8').read(), 'html.parser')
    soup.html['lang'] = 'vi'
    bl, loose = blocks(soup)
    ids = set(map(id, bl))
    for b in bl:
        k = b.decode_contents()
        if not WORD.search(norm(k)):
            v = TR.get(norm(k))
            if v is not None: b.clear(); b.append(BeautifulSoup(v, 'html.parser'))
            continue
        v = tr(k)
        if v is None:
            # translate the pieces of a mixed block one text node at a time
            done = False
            for tn in b.find_all(string=True):
                if not tn.strip(): continue
                tv = tr(str(tn))
                if tv is None:
                    tv2 = re.sub(r'\bp\. (?=\d)', 'tr. ', re.sub(r'\bnote p\. ', 'chú thích tr. ', str(tn)))
                    if tv2 != str(tn): tn.replace_with(tv2); continue
                    if WORD.search(tn): miss.add(norm(str(tn)))
                    continue
                lead = re.match(r'^\s*', str(tn)).group(0); trail = re.search(r'\s*$', str(tn)).group(0)
                tn.replace_with(lead + tv + trail)
            continue
        b.clear(); b.append(BeautifulSoup(v, 'html.parser'))
    for t in loose:
        if any(id(p) in ids for p in t.parents): continue
        v = tr(str(t))
        if v is not None:
            lead = re.match(r'^\s*', str(t)).group(0); trail = re.search(r'\s*$', str(t)).group(0)
            t.replace_with(lead + v + trail)
        elif WORD.search(t): miss.add(norm(str(t)))
    for el in soup.find_all(True):
        for a in ATTRS:
            if el.has_attr(a) and isinstance(el[a], str) and WORD.search(el[a]):
                v = tr(el[a])
                if v is not None: el[a] = re.sub(r'<[^>]+>', '', v)
                else: miss.add(norm(el[a]))
        for a, val in list(el.attrs.items()):
            if isinstance(val, str):
                if ASSET.match(val): el[a] = '../' + val
                elif a == 'srcset': el[a] = re.sub(r'(^|,\s*)(assets/)', r'\1../\2', val)
                elif a == 'style' and 'url(' in val: el[a] = re.sub(r'url\((["\']?)(assets/)', r'url(\1../\2', val)
    if soup.title and soup.title.string:
        v = tr(soup.title.string); soup.title.string = v or soup.title.string
    m = soup.find('meta', attrs={'name': 'description'})
    if m and tr(m['content']): m['content'] = tr(m['content'])
    # language switch points back to English
    alt = soup.find('link', attrs={'rel': 'alternate'})
    if alt: alt['hreflang'] = 'en'; alt['href'] = '../' + name
    for a in soup.select('a.hd__lang'):
        a['href'] = '../' + name; a['hreflang'] = 'en'; a['aria-label'] = 'English'
        a.clear(); a.append(BeautifulSoup('<b>VI</b><span>/</span>EN', 'html.parser'))
    for a in soup.select('.menu a[hreflang="vi"]'):
        a['href'] = '../' + name; a['hreflang'] = 'en'
        a.clear(); a.append(BeautifulSoup('<sup>EN</sup><span>English</span>', 'html.parser'))
    open(os.path.join(O, name), 'w', encoding='utf8').write(str(soup))
c = json.load(open(D + '/content.json'))
def walk(o):
    if isinstance(o, str):
        v = tr(o) if WORD.search(o) else None
        return v if v is not None else o
    if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
    if isinstance(o, list): return [walk(v) for v in o]
    return o
json.dump(walk(c), open(os.path.join(O, 'content.json'), 'w', encoding='utf8'), ensure_ascii=False)
miss = [m for m in miss if m not in ('Menu',)]
print('vi pages written;', len(miss), 'untranslated'); print('\n'.join(sorted(miss)))
