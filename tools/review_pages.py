import re, os
os.chdir('/home/claude/behind-the-seams')
def edit(f, fn):
    s = open(f).read(); s2 = fn(s); open(f, 'w').write(s2); print(f, len(s), '->', len(s2))
V = lambda lang, f: f'vi/{f}' if lang == 'vi' else f
# ---------------- Campaign header
for lang, (a, b) in {'en': ('16 posters.', 'What do you see?'), 'vi': ('16 poster.', 'Bạn thấy gì?')}.items():
    edit(V(lang, 'campaign.html'), lambda s: re.sub(r'(<h1 class="cph__h d">).*?(</h1>)', lambda m: m.group(1) + f'<span class="ln">{a}</span><span class="ln ln--acc">{b}</span>' + m.group(2), s, count=1, flags=re.S))
# ---------------- Take action (resistance)
R = {'en': dict(rw=('resistance.html#cost-per-wear', 'Calculate cost per wear'), rp=('#repair', 'Four stitches'), legend='1 shape = 1 wear', legend_g='1 shape = {g} wears',
                bar1='Worn once', bar_n='Worn {n} times', share='share of the cost of a single wear', drag='Drag to try', presets=[1, 5, 25, 50], pre='{n} wears', pre1='1 wear',
                price_l='Purchase price (VND)', wears_l='Number of wears (1–200)', note='This tool divides the purchase price by the number of wears. It does not calculate environmental impact, labour conditions or the total lifetime cost of a garment.',
                take='When will you wear it next?', take_p='Think of three outfits with clothes you already own. If you are still unsure, leave it in the basket for another 48 hours.'),
     'vi': dict(rw=('resistance.html#cost-per-wear', 'Tính giá mỗi lần mặc'), rp=('#repair', 'Bốn mũi khâu'), legend='1 hình = 1 lần mặc', legend_g='1 hình = {g} lần mặc',
                bar1='Mặc 1 lần', bar_n='Mặc {n} lần', share='tỉ lệ so với chi phí của một lần mặc', drag='Kéo để thử', presets=[1, 5, 25, 50], pre='{n} lần', pre1='1 lần',
                price_l='Giá mua (VND)', wears_l='Số lần mặc (1–200)', note='Công cụ này chỉ lấy giá mua chia cho số lần mặc. Nó không tính tác động môi trường, điều kiện lao động hay tổng chi phí trọn đời của món đồ.',
                take='Lần tới bạn sẽ mặc nó vào dịp nào?', take_p='Thử nghĩ tới ba cách phối với những món bạn đã có. Nếu vẫn phân vân, hãy để món đồ trong giỏ thêm 48 giờ.')}
for lang, r in R.items():
    def fr(s, r=r):
        # Rewear and Repair get destinations like Rethink and Swap
        s = re.sub(r'(<li class="acts__it acts__it--0">.*?)(</div></li>)', lambda m: m.group(1) + f'<a class="btn btn--line" href="#cost-per-wear"><span>{r["rw"][1]}</span><i aria-hidden="true">→</i></a>' + m.group(2), s, count=1, flags=re.S)
        s = re.sub(r'(<li class="acts__it acts__it--1">.*?)(</div></li>)', lambda m: m.group(1) + f'<a class="btn btn--line" href="#repair"><span>{r["rp"][1]}</span><i aria-hidden="true">→</i></a>' + m.group(2), s, count=1, flags=re.S)
        # cost per wear: pictogram version (one shape = one wear), same inputs, same range
        form = re.search(r'<form class="cpw__f".*?</form>', s, flags=re.S).group(0)
        form = re.sub(r'(<label>)[^<]*(<input[^>]*name="price")', lambda m: m.group(1) + r['price_l'] + m.group(2), form)
        form = re.sub(r'(<label>)[^<]*(<input[^>]*name="wears")', lambda m: m.group(1) + r['wears_l'] + m.group(2), form)
        form = re.sub(r'<div[^>]*class="cpw__pre"[^>]*>.*?</div>', '<div class="cpw__pre" role="group" aria-label="Presets">' + ''.join(f'<button type="button" data-w="{n}" aria-pressed="false">{(r["pre1"] if n == 1 else r["pre"].format(n=n))}</button>' for n in r['presets']) + '</div>', form, flags=re.S)
        new = (f'<div class="cpw__viz" data-legend="{r["legend"]}" data-legend-g="{r["legend_g"]}" data-bar1="{r["bar1"]}" data-barn="{r["bar_n"]}" data-share="{r["share"]}">'
               f'<p class="cpw__legend"><span class="cpw__key"></span><span class="cpw__count"></span></p><div class="cpw__grid" aria-hidden="true"></div>'
               f'<output class="cpw__out" aria-live="polite"><b class="d">39,800</b><span>VND</span></output><p class="cpw__formula"></p>'
               f'<div class="cpw__bars"><p class="cpw__bl"><span>{r["bar1"]}</span><span class="cpw__p1"></span></p><div class="cpw__track"><div class="cpw__bar cpw__bar--base"></div></div>'
               f'<p class="cpw__bl"><span class="cpw__bn"></span><span class="cpw__pct"></span></p><div class="cpw__track"><div class="cpw__bar cpw__bar--n"></div></div></div></div>')
        s = re.sub(r'<div class="cpw__wheel">.*?</output>\s*</div>', new, s, count=1, flags=re.S)
        s = s.replace(re.search(r'<form class="cpw__f".*?</form>', s, flags=re.S).group(0), form)
        s = re.sub(r'(<p class="cpw__note">).*?(</p>)', lambda m: m.group(1) + r['note'] + m.group(2) + f'<div class="cpw__take"><p class="d">{r["take"]}</p><p>{r["take_p"]}</p></div>', s, count=1, flags=re.S)
        # repair note was internal copy
        s = re.sub(r'<p class="note">Simplified diagrams drawn for the prototype\.[^<]*</p>', '<p class="note">Simplified diagrams.</p>', s)
        s = re.sub(r'(<section[^>]*class="rp"[^>]*>.*?)<p class="note">[^<]*(?:prototype|thay|Thay)[^<]*</p>', lambda m: m.group(1) + ('<p class="note">Sơ đồ giản lược.</p>' if lang == 'vi' else '<p class="note">Simplified diagrams.</p>'), s, count=1, flags=re.S)
        return s
    edit(V(lang, 'resistance.html'), fr)
# ---------------- Book: no placeholders; numbered spread index; mirror -> calculator
BK = {'en': dict(h='The object.', idx='Spread index', note='Digital renders of the 100-page book, 250 × 270 mm, mounted pages with a glued spine. Photographs of the printed book will be added once it is made.',
                 parts=[('Prologue', '1–11', 'p002-003'), ('The Surface', '12–25', 'p012-013'), ('The Rise', '26–39', 'p026-027'), ('The Inside', '40–61', 'p040-041'), ('The Illusion', '62–75', 'p062-063'), ('The Future', '76–87', 'p076-077'), ('The Resistance', '88–100', 'p088-089')],
                 nxt='Next: from the mirror to a decision', nxt_b='Calculate cost per wear', pp='pp.'),
      'vi': dict(h='Cuốn sách.', idx='Mục lục trang đôi', note='Ảnh dàn trang kỹ thuật số của cuốn sách 100 trang, 250 × 270 mm, các trang bồi lưng, đóng gáy keo. Ảnh chụp sách in sẽ được bổ sung khi sách được làm xong.',
                 parts=[('Mở đầu', '1–11', 'p002-003'), ('Bề mặt', '12–25', 'p012-013'), ('Sự trỗi dậy', '26–39', 'p026-027'), ('Bên trong', '40–61', 'p040-041'), ('Ảo ảnh', '62–75', 'p062-063'), ('Tương lai', '76–87', 'p076-077'), ('Phản kháng', '88–100', 'p088-089')],
                 nxt='Tiếp theo: từ tấm gương đến một quyết định', nxt_b='Tính giá mỗi lần mặc', pp='tr.')}
for lang, b in BK.items():
    base = '../' if lang == 'vi' else ''
    phys = (f'<section class="phys"><h2 class="d"><span class="ln">{b["h"]}</span></h2><p class="lbl">{b["idx"]}</p><ol class="sidx">' +
            ''.join(f'<li><button class="zoom" data-zoom="{base}assets/book/{im}.webp"><img src="{base}assets/book/{im}.webp" width="1640" height="886" alt="{t}, {b["pp"]} {pp}" loading="lazy" decoding="async"></button><span class="sidx__n">{i + 1:02d}</span><span class="d">{t}</span><span class="sidx__p">{b["pp"]} {pp}</span></li>' for i, (t, pp, im) in enumerate(b['parts'])) +
            f'</ol><p class="note">{b["note"]}</p></section>')
    def fb(s, phys=phys, b=b):
        s = re.sub(r'<section class="phys">.*?</section>', phys, s, count=1, flags=re.S)
        # after the mirror mechanism: a next step to the calculator
        m = re.search(r'(<figure class="mech__pic"><div class="mech__a"><img[^>]*p076-077[^>]*>.*?</figure>)', s, flags=re.S)
        if m and 'mech__next' not in s:
            s = s[:m.end()] + f'<p class="mech__next"><span class="lbl">{b["nxt"]}</span><a class="btn btn--line" href="resistance.html#cost-per-wear"><span>{b["nxt_b"]}</span><i aria-hidden="true">→</i></a></p>' + s[m.end():]
        return s
    edit(V(lang, 'book.html'), fb)
# ---------------- About: internal review copy out of the public page
for lang in ('en', 'vi'):
    edit(V(lang, 'about.html'), lambda s: re.sub(r'<h3 class="lbl">[^<]*</h3>\s*<ul class="src__rev">.*?</ul>', '', s, count=1, flags=re.S))
# ---------------- Investigation: the unsourced dopamine sentence is omitted
for lang in ('en', 'vi'):
    edit(V(lang, 'investigation.html'), lambda s: re.sub(r'<p>(?:Dopamine is associated with learning, motivation and reward anticipation\.|Dopamine liên quan đến học hỏi, động lực và cảm giác chờ phần thưởng\.)</p>', '', s))
# ---------------- RE:WEAR: tag first, steps compact, no empty blocks or unconfirmed logistics
RW = {'en': dict(status='Proposed campaign activation', intro='The swap is a proposal. You can make a tag today.', go='Make a Story Tag',
                 tag_h=['Every garment has a past.', 'Give it a future.'], tag_p='Write a garment’s story. It stays in this browser tab: nothing is sent, saved or tracked.',
                 f=['Previous life', 'Favourite memory', 'Repair note', 'Next life'], reset='Reset', png='Download PNG', print='Print', steps_h='If the swap happens: five steps', book='RE:WEAR in the book, pages 92–93',
                 end=('resistance.html#repair', 'Repair guide'), end2=('resistance.html#cost-per-wear', 'Calculate cost per wear')),
      'vi': dict(status='Hoạt động chiến dịch đề xuất', intro='Buổi đổi đồ đang ở giai đoạn đề xuất. Bạn có thể tạo thẻ ngay hôm nay.', go='Viết câu chuyện chiếc áo',
                 tag_h=['Mỗi món đồ đều có quá khứ.', 'Hãy cho nó một tương lai.'], tag_p='Viết câu chuyện của một món đồ. Nội dung chỉ nằm trong tab trình duyệt này: không gửi đi, không lưu, không theo dõi.',
                 f=['Đời trước', 'Kỷ niệm yêu thích', 'Ghi chú sửa chữa', 'Đời tiếp theo'], reset='Xoá', png='Tải PNG', print='In', steps_h='Nếu buổi đổi đồ diễn ra: năm bước', book='RE:WEAR trong sách, trang 92–93',
                 end=('resistance.html#repair', 'Hướng dẫn sửa đồ'), end2=('resistance.html#cost-per-wear', 'Tính giá mỗi lần mặc'))}
for lang, w in RW.items():
    base = '../' if lang == 'vi' else ''
    def fw(s, w=w):
        s = re.sub(r'(<div class="rwh__b">).*?(</div>)', lambda m: m.group(1) + f'<p>{w["intro"]}</p><a class="btn btn--red" href="#story-tag"><span>{w["go"]}</span><i aria-hidden="true">→</i></a>' + m.group(2), s, count=1, flags=re.S)
        # journey steps: keep the five texts, compact ordered list
        jr = re.search(r'<section[^>]*class="jr"[^>]*>.*?</section>\s*', s, flags=re.S); s = s[:jr.start()] + s[jr.end():]
        steps = re.findall(r'<h3 class="jr__name d">(.*?)</h3><p>(.*?)</p>', jr.group(0), flags=re.S)
        steps_html = (f'<section class="jr2" id="journey" aria-labelledby="jr-h"><h2 class="d jr2__h" id="jr-h">{w["steps_h"]}</h2><ol class="jr2__list">' +
                      ''.join(f'<li><span class="jr2__n d">{i + 1:02d}</span><h3 class="d">{re.sub(r"<[^>]+>", "", n)}</h3><p>{p}</p></li>' for i, (n, p) in enumerate(steps)) +
                      f'</ol><figure class="jr2__book"><button class="zoom" data-zoom="{base}assets/book/p092-093.webp"><img src="{base}assets/book/p092-093.webp" width="1640" height="886" alt="{w["book"]}" loading="lazy" decoding="async"></button><figcaption class="lbl">{w["book"]}</figcaption></figure>'
                      f'<p class="jr2__end"><a class="btn btn--line" href="{w["end"][0]}"><span>{w["end"][1]}</span><i aria-hidden="true">→</i></a> <a class="btn btn--line" href="{w["end2"][0]}"><span>{w["end2"][1]}</span><i aria-hidden="true">→</i></a></p></section>\n')
        # story tag with live preview
        fields = ''.join(f'<label>{l}<textarea rows="2" maxlength="120" data-k="{i}"></textarea><span class="tag2__c" aria-hidden="true">0/120</span></label>' for i, l in enumerate(w['f']))
        prev = ''.join(f'<p class="tag2__pv-l"><span>{l}</span><b data-pv="{i}"></b></p>' for i, l in enumerate(w['f']))
        tag = (f'<section class="tag2" id="story-tag" data-module="storytag" aria-labelledby="tag-h"><div class="tag2__t"><h2 class="d tag2__h" id="tag-h"><span class="ln">{w["tag_h"][0]}</span><span class="ln ln--acc">{w["tag_h"][1]}</span></h2><p>{w["tag_p"]}</p>'
               f'<form class="tag2__f" onsubmit="return false">{fields}<div class="tag2__btns"><button type="button" class="btn btn--sm" data-act="png">{w["png"]}</button><button type="button" class="btn btn--sm btn--line" data-act="print">{w["print"]}</button><button type="button" class="btn btn--sm btn--line" data-act="reset">{w["reset"]}</button></div></form></div>'
               f'<div class="tag2__pv" aria-label="Preview"><span class="tag2__hole" aria-hidden="true"></span><p class="tag2__brand"><b>RE:WEAR</b> <i>Story tag</i></p>{prev}<p class="tag2__ft">Behind the Seams</p></div></section>\n')
        s = re.sub(r'<section[^>]*class="tag"[^>]*>.*?</section>\s*', tag + steps_html, s, count=1, flags=re.S)
        s = re.sub(r'<section class="kit">.*?</section>\s*', '', s, count=1, flags=re.S)
        s = re.sub(r'<section[^>]*class="ev-info"[^>]*>.*?</section>\s*', '', s, count=1, flags=re.S)
        return s
    edit(V(lang, 'rewear.html'), fw)
