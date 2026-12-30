"""Defence review: shared chrome (nav, menu, 199K badge link, short footer) for all EN and VI pages."""
import re, glob, os
os.chdir('/home/claude/behind-the-seams')
PAGES = ['index', 'investigation', 'campaign', 'book', 'resistance', 'rewear', 'about']
L = {
 'en': dict(home='Home', inv='Follow the shirt', camp='Posters &amp; social', book='Book', act='Take action', rw='RE:WEAR', about='About', src='Sources', cred='Credits', contact='Contact',
            tag='Turn the 199K tag', short='The price is not the cost.', note='Graduation project by Đinh Trần Bảo Ngọc, University of Greenwich (FPT). Images are staged campaign artwork.'),
 'vi': dict(home='Trang chủ', inv='Theo dấu chiếc áo', camp='Poster &amp; mạng xã hội', book='Sách', act='Thử ngay', rw='RE:WEAR', about='Giới thiệu', src='Nguồn', cred='Thực hiện', contact='Liên hệ',
            tag='Lật mác 199K', short='Giá tiền không phải là cái giá.', note='Đồ án tốt nghiệp của Đinh Trần Bảo Ngọc, University of Greenwich (FPT). Hình ảnh là ảnh dàn dựng của chiến dịch.')}
def cur(p, page): return ' aria-current="page"' if p == page else ''
for lang in ('en', 'vi'):
    t = L[lang]
    for page in PAGES:
        f = (f'vi/{page}.html' if lang == 'vi' else f'{page}.html'); s = open(f).read()
        # top navigation: five plain labels; RE:WEAR sits under Take action in the menu
        nav = (f'<a href="investigation.html"{cur("investigation", page)}>{t["inv"]}</a><a href="campaign.html"{cur("campaign", page)}>{t["camp"]}</a>'
               f'<a href="book.html"{cur("book", page)}>{t["book"]}</a><a href="resistance.html"{cur("resistance", page) or cur("rewear", page)}>{t["act"]}</a><a href="about.html"{cur("about", page)}>{t["about"]}</a>')
        s = re.sub(r'(<nav[^>]*class="hd__nav"[^>]*>).*?(</nav>)', lambda m: m.group(1) + nav + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'(<nav class="hd__nav"[^>]*>).*?(</nav>)', lambda m: m.group(1) + nav + m.group(2), s, count=1, flags=re.S)
        # 199K badge: a real link to the receipt on Home
        href = '#opening' if page == 'index' else 'index.html#opening'
        s = re.sub(r'<span[^>]*class="hd__tag"[^>]*>199K</span>', f'<a class="hd__tag" href="{href}" aria-label="{t["tag"]}">199K</a>', s, count=1)
        # menu
        m = re.search(r'(<div[^>]*id="menu"[^>]*>\s*<nav aria-label="Menu">)(.*?)(</nav>)', s, flags=re.S)
        if m:
            langlink = re.search(r'<a[^>]*hreflang="[a-z]+"[^>]*>.*?</a>', m.group(2), flags=re.S).group(0)
            items = [('index.html', t['home'], 'index'), ('investigation.html', t['inv'], 'investigation'), ('campaign.html', t['camp'], 'campaign'), ('book.html', t['book'], 'book'),
                     ('resistance.html', t['act'], 'resistance'), ('rewear.html', '↳ ' + t['rw'], 'rewear'), ('about.html', t['about'], 'about'), ('about.html#sources', t['src'], None)]
            mn = ''.join(f'<a href="{h}"{cur(p, page) if p else ""}{" class=menu__sub" if p == "rewear" else ""}><sup>{i + 1:02d}</sup><span>{l}</span></a>' for i, (h, l, p) in enumerate(items)) + langlink
            s = s[:m.start(2)] + mn + s[m.end(2):]
        # short footer: drop the repeated ending and the oversized logo
        s = re.sub(r'<div class="ft__top">.*?</div>\s*</div>\s*(?=<div class="ft__grid">)', '', s, count=1, flags=re.S)
        s = re.sub(r'<div class="ft__logo">.*?</div>\s*(?=</footer>)', '', s, count=1, flags=re.S)
        fnav = (f'<a href="index.html">{t["home"]}</a><a href="investigation.html">{t["inv"]}</a><a href="campaign.html">{t["camp"]}</a><a href="book.html">{t["book"]}</a>'
                f'<a href="resistance.html">{t["act"]}</a><a href="rewear.html">{t["rw"]}</a><a href="about.html">{t["about"]}</a><a href="about.html#sources">{t["src"]}</a><a href="about.html#credits">{t["cred"]}</a><a href="about.html#contact">{t["contact"]}</a>')
        s = re.sub(r'(<div class="ft__grid">\s*<nav[^>]*>).*?(</nav>)', lambda m: m.group(1) + fnav + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'<p class="ft__tags">.*?</p>', f'<p class="ft__short d">{t["short"]}</p>', s, count=1, flags=re.S)
        # review stylesheet after the others
        css = ('../' if lang == 'vi' else '') + 'css/review.css'
        if 'review.css' not in s:
            s = re.sub(r'(<link[^>]*href="(?:\.\./)?css/vi\.css"[^>]*>)', lambda m: m.group(1) + f'\n<link rel="stylesheet" href="{css}">', s, count=1)
        open(f, 'w').write(s)
        print(f, 'ft__top' in s, 'review.css' in s, s.count('hd__tag" href'))
