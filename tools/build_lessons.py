#!/usr/bin/env python3
"""lessons_src.md (a Claude-dokumentum 1. füle) -> app/js/data/lessons.js
Kártyák: minden ### alszakasz egy kártya (a térkép #### részei külön).
Képletek (```latex) -> MathML (KaTeX, Node)."""
import json, re, subprocess, html, sys

SRC = '/home/claude/build/lessons_src.md'
OUT = '/home/claude/app/js/data/lessons.js'
lines = open(SRC, encoding='utf-8').read().split('\n')

# ---- latex blokkok kigyűjtése, MathML-re alakítás egyszerre ----
latex = []
def collect():
    i = 0
    while i < len(lines):
        if lines[i].startswith('```latex'):
            j = i + 1; buf = []
            while not lines[j].startswith('```'):
                buf.append(lines[j]); j += 1
            latex.append('\n'.join(buf)); i = j
        i += 1
collect()
js = "const k=require('katex');const a=JSON.parse(require('fs').readFileSync(0,'utf8'));" \
     "process.stdout.write(JSON.stringify(a.map(x=>k.renderToString(x,{output:'mathml',displayMode:true,throwOnError:true}))))"
mml = json.loads(subprocess.run(['node', '-e', js], input=json.dumps(latex), capture_output=True,
                                text=True, cwd='/home/claude/build', check=True).stdout)
mml_iter = iter(mml)

# ---- inline formázás ----
def inline(t):
    t = html.escape(t, quote=False)
    # kiegészítés jelölők
    t = re.sub(r'\*\*\[kiegészítés([^\]]*)\]\*\*', lambda m: '<span class="kieg">kiegészítés%s</span>' % m.group(1), t)
    t = re.sub(r'\[kiegészítés([^\]]*)\]', lambda m: '<span class="kieg">kiegészítés%s</span>' % m.group(1), t)
    t = re.sub(r'\*\*([^*\s](?:[^*]*?[^*\s])?)\*\*', r'<b>\1</b>', t)
    # forráshivatkozás: _[Lin. 22]_
    t = re.sub(r'_\[([^\]]+)\]_', r'<span class="ref">\1</span>', t)
    t = re.sub(r'(?<![\w])_(.+?)_(?![\w])', r'<i>\1</i>', t)
    t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
    # csupasz [Lin. 8] hivatkozás
    t = re.sub(r'\[((?:Lin|Med|IV|Pan|Nom|Sz)\.? ?[\d–\-, ]*\d*)\]', r'<span class="ref">\1</span>', t)
    return t

def render_block(blines):
    """markdown-részlet (sorok) -> html"""
    out = []; i = 0
    stack = []  # (indent, tag)
    def close_lists(to_indent=-1):
        while stack and stack[-1][0] > to_indent:
            out.append('</li></%s>' % stack.pop()[1])
    while i < len(blines):
        l = blines[i]
        if not l.strip():
            i += 1; continue
        if l.startswith('```'):
            close_lists()
            lang = l[3:].strip(); j = i + 1; buf = []
            while not blines[j].startswith('```'):
                buf.append(blines[j]); j += 1
            if lang == 'latex':
                out.append('<div class="formula">%s</div>' % next(mml_iter))
            else:
                out.append('<pre class="gretl">%s</pre>' % html.escape('\n'.join(buf)))
            i = j + 1; continue
        if l.startswith('|'):
            close_lists()
            rows = []
            while i < len(blines) and blines[i].startswith('|'):
                r = blines[i].strip()
                r = r[2:] if r.startswith('| ') else r[1:]
                r = r[:-2] if r.endswith(' |') else r.rstrip('|')
                rows.append([c.strip() for c in r.split(' | ')])
                i += 1
            h = '<div class="tbl"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (
                ''.join('<th>%s</th>' % inline(c) for c in rows[0]),
                ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % inline(c) for c in r) for r in rows[1:]))
            out.append(h); continue
        m = re.match(r'^( *)(- |\d+\. )(.*)$', l)
        if m:
            ind = len(m.group(1)); tag = 'ul' if m.group(2) == '- ' else 'ol'
            if stack and stack[-1][0] == ind:
                if stack[-1][1] != tag:
                    out.append('</li></%s>' % stack.pop()[1]); out.append('<%s><li>' % tag); stack.append((ind, tag))
                else:
                    out.append('</li><li>')
            elif stack and stack[-1][0] > ind:
                close_lists(ind)
                if stack and stack[-1][0] == ind: out.append('</li><li>')
                else: out.append('<%s><li>' % tag); stack.append((ind, tag))
            else:
                out.append('<%s><li>' % tag); stack.append((ind, tag))
            out.append(inline(m.group(3)))
            i += 1; continue
        m = re.match(r'^(#{1,4}) (.*)$', l)
        if m:
            close_lists(); out.append('<h4>%s</h4>' % inline(m.group(2))); i += 1; continue
        close_lists()
        out.append('<p>%s</p>' % inline(l.strip()))
        i += 1
    close_lists()
    return ''.join(out)

# ---- hosszú kártyák darabolása (legfeljebb ~220 szó, elemhatáron) ----
def segments(blines):
    segs, cur, i = [], [], 0
    while i < len(blines):
        l = blines[i]
        if l.startswith('```'):
            j = i + 1
            while not blines[j].startswith('```'): j += 1
            if cur: segs.append(cur); cur = []
            segs.append(blines[i:j + 1]); i = j + 1; continue
        top = l and not l.startswith(' ') and not l.startswith('|') and not re.match(r'^(- |\d+\. )', l)
        starts_list = re.match(r'^ {2}(- |\d+\. )', l) and not (cur and re.match(r'^ +(- |\d+\. )', cur[-1] if cur[-1].strip() else ''))
        if l.startswith('|') and not (cur and cur[-1].startswith('|')):
            if cur: segs.append(cur)
            cur = [l]
        elif top or starts_list:
            if cur: segs.append(cur)
            cur = [l]
        else:
            cur.append(l)
        i += 1
    if cur: segs.append(cur)
    return [x for x in segs if any(y.strip() for y in x)]

WORDS = lambda h: len(re.sub('<[^>]+>', ' ', h).split())
def make_cards(title, blines, sub=None):
    parts = [render_block(sg) for sg in segments(blines)]
    total = sum(WORDS(x) for x in parts)
    if total <= 260:
        return [{'t': title, 'h': ''.join(parts), **({'sub': sub} if sub else {})}]
    target = total / max(2, round(total / 200))
    chunks, cur, cw = [], [], 0
    for x in parts:
        w = WORDS(x)
        # egy bevezető mondat ne maradjon el a hozzá tartozó lista/táblázat előtt
        if cur and cw + w > target * 1.15 and not (cur[-1].endswith(':</p>') or cur[-1].startswith('<h4>')):
            chunks.append(cur); cur, cw = [], 0
        cur.append(x); cw += w
    if cur: chunks.append(cur)
    n = len(chunks)
    return [{'t': title + (' (%d/%d)' % (k + 1, n) if n > 1 else ''), 'h': ''.join(c), **({'sub': sub} if sub else {})} for k, c in enumerate(chunks)]

# ---- szerkezet felbontása ----
def split_level(ls, level):
    """visszaad: (intro_sorok, [(cím, sorok)])"""
    pre = '#' * level + ' '
    intro, secs, cur = [], [], None
    for l in ls:
        if l.startswith(pre):
            cur = (l[len(pre):].strip(), []); secs.append(cur)
        elif cur is None: intro.append(l)
        else: cur[1].append(l)
    return intro, secs

_, top = split_level(lines, 2)
lessons = []
TOPIC = {'Hogyan': 'T', '0.': 'L0', '1.': 'L1', '2.': 'L2', '3.': 'L3', '4.': 'L4', '5.': 'L5', '6.': 'L6', '7.': 'L7', '8.': 'L8'}

def parse_self_check(ls):
    qs, sols, mode, cur = [], [], 'q', None
    for l in ls:
        if not l.strip(): continue
        if re.match(r'^  - Megoldások', l): mode = 's'; continue
        if mode == 'q':
            m = re.match(r'^  - (.*)$', l); qs.append(m.group(1))
        else:
            m = re.match(r'^    - ?(.*)$', l)
            if m: sols.append(m.group(1)); continue
            m = re.match(r'^      (\d+)\. (.*)$', l)
            if m:  # beágyazott számozott lista (a doc „1. … 2) … 3)” sorai)
                sols[-1] = (sols[-1] + ' ' + m.group(1) + ') ' + m.group(2)).strip(); continue
            raise ValueError('ismeretlen sor: ' + l)
    assert len(qs) == len(sols), (len(qs), len(sols), qs)
    return [{'q': inline(q), 'a': inline(a)} for q, a in zip(qs, sols)]

for title, ls in top:
    key = next(v for k, v in TOPIC.items() if title.startswith(k))
    intro, subs = split_level(ls, 3)
    cards, check = [], []
    if any(x.strip() for x in intro):
        cards += make_cards('Áttekintés', intro)
    for st, sl in subs:
        if st.startswith('Önellenőrzés'):
            check = parse_self_check(sl); continue
        sintro, s4 = split_level(sl, 4)
        if s4 and len(s4) >= 3:
            if any(x.strip() for x in sintro):
                cards += make_cards(inline(st), sintro)
            for t4, l4 in s4:
                cards += make_cards(inline(t4), l4, inline(st))
        else:
            cards += make_cards(inline(st), sl)
    if key == 'T':
        title = 'Bevezető: a vizsga és a közös térkép'
    lessons.append({'id': key, 'title': inline(title), 'cards': cards, 'check': check})

# biztonsági ellenőrzés: elfogyott-e minden képlet
rest = list(mml_iter)
assert not rest, 'maradt képlet'
open(OUT, 'w', encoding='utf-8').write('// GENERÁLT FÁJL – build/build_lessons.py, forrás: a Claude-dokumentum 1. füle\nexport const LESSONS = ' + json.dumps(lessons, ensure_ascii=False) + ';\n')
for L in lessons:
    print(L['id'], len(L['cards']), 'kártya,', len(L['check']), 'önellenőrző', '|', re.sub('<[^>]+>', '', L['title'])[:50])
