import re, os
os.chdir('/home/claude/behind-the-seams')
C = {
 'en': dict(f='index.html', kick='A campaign about what fast fashion leaves outside the frame.', cta='Turn the 199K tag', sec='View 16 posters',
            reset='Reset image', ans_l='After the reveal', ans_h=['The picture ended.', 'The story did not.'],
            fact='Growing the cotton for one T-shirt can take up to <b>2,700 litres</b> of water.', src='Thomas (2019), p. 7, citing WWF. Growing cotton only, not dyeing or washing. In the book: The Inside, pages 44–45.',
            p1=('investigation.html#inside', 'Follow the shirt', 'Six short chapters, with the source for every figure.'), p2=('resistance.html#cost-per-wear', 'Calculate cost per wear', 'One decision about a garment you already own.')),
 'vi': dict(f='vi/index.html', kick='Một chiến dịch về những gì thời trang nhanh để ngoài khung hình.', cta='Lật mác 199K', sec='Xem 16 poster',
            reset='Đặt lại ảnh', ans_l='Sau khi mở khung hình', ans_h=['Khung hình đã hết.', 'Câu chuyện vẫn còn.'],
            fact='Trồng đủ bông cho một chiếc áo thun có thể cần tới <b>2.700 lít</b> nước.', src='Thomas (2019), tr. 7, dẫn theo WWF. Chỉ tính khâu trồng bông, chưa gồm nhuộm hay giặt. Trong sách: Bên trong, trang 44–45.',
            p1=('investigation.html#inside', 'Theo dấu chiếc áo', 'Sáu chương ngắn, mỗi con số đều có nguồn.'), p2=('resistance.html#cost-per-wear', 'Tính giá mỗi lần mặc', 'Một quyết định với món đồ bạn đang có.'))}
for lang, c in C.items():
    s = open(c['f']).read()
    s = re.sub(r'(<p class="lbl hero__kick">).*?(</p>)', lambda m: m.group(1) + c['kick'] + m.group(2), s, count=1)
    s = re.sub(r'<div class="hero__ctas">.*?</div>', f'<div class="hero__ctas"><a class="btn btn--red" href="#opening" data-reveal-back><span>{c["cta"]}</span><i aria-hidden="true">↓</i></a><a class="hero__quiet" href="campaign.html">{c["sec"]} →</a></div>', s, count=1, flags=re.S)
    if lang == 'vi':
        s = s.replace('<span class="hero__l1 ln">Giá tiền</span><span class="hero__l2 ln">không phải là</span><span class="hero__l3 ln">cái giá.</span>',
                      '<span class="hero__l1 ln">199K.</span><span class="hero__l2 ln">Ai trả</span><span class="hero__l3 ln">phần còn lại?</span>')
        s = s.replace('<span class="ln">Giá 199K.</span><span class="ln ln--acc">Ai trả phần còn lại?</span>', '<span class="ln">Điều gì không có</span><span class="ln ln--acc">trên hoá đơn?</span>')
    # move the four-way guide out of the path to the receipt: after the reveal answer
    g = re.search(r'<section[^>]*class="guide"[^>]*>.*?</section>\s*', s, flags=re.S); guide = g.group(0); s = s[:g.start()] + s[g.end():]
    # reset after the uncrop
    s = re.sub(r'(<p class="fr__alt"><button class="link" data-uncrop[^>]*>[^<]*</button>)', lambda m: m.group(1) + f'<button class="link fr__reset" data-reset hidden>{c["reset"]}</button>', s, count=1)
    ans = (f'<section class="ans" aria-labelledby="ans-h"><p class="lbl">{c["ans_l"]}</p><h2 class="d ans__h" id="ans-h"><span class="ln">{c["ans_h"][0]}</span><span class="ln ln--acc">{c["ans_h"][1]}</span></h2>'
           f'<div class="ans__fact"><p class="ans__n">{c["fact"]}</p><p class="ans__src">{c["src"]}</p></div>'
           f'<div class="ans__paths">' + ''.join(f'<a class="ans__p" href="{h}"><span class="d">{t}</span><span>{d}</span><i aria-hidden="true">→</i></a>' for h, t, d in (c['p1'], c['p2'])) + '</div></section>\n')
    i = s.find('<section class="intro">')
    s = s[:i] + ans + guide + s[i:]
    # the repeated ending
    s = re.sub(r'<section class="act">.*?</section>', '', s, count=1, flags=re.S)
    open(c['f'], 'w').write(s); print(c['f'], 'guide' in s, 'class="ans"' in s, 'class="act"' in s)
