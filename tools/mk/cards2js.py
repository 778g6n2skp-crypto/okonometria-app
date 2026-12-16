# A tools/mk/cards.md-ből generálja a js/data/mk_cards.js-t (ugyanez a szöveg kerül a doksi Mesterkulcs lapjára).
import json, re, pathlib
src = pathlib.Path(__file__).with_name('cards.md').read_text(encoding='utf-8')
cards = []
for block in re.split(r'^=== ', src, flags=re.M)[1:]:
    head, body = block.split('\n', 1)
    cid, title = head.split(': ', 1)
    cards.append({'id': cid.strip(), 'title': title.strip(), 'md': body.strip()})
out = '// GENERÁLT FÁJL – forrás: tools/mk/cards.md (python3 tools/mk/cards2js.py)\nexport const MK_CARDS = ' + json.dumps(cards, ensure_ascii=False, indent=0) + ';\n'
pathlib.Path(__file__).parents[2].joinpath('js/data/mk_cards.js').write_text(out, encoding='utf-8')
print(len(cards), [c['id'] for c in cards])
