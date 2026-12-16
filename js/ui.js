import { guideForItem, guideDetails } from './guides.js';
// Feladatnézet: normál FV, komplex FV, számolás, szöveges. Gyakorló módban azonnali visszajelzés,
// próba-ZH-ban a beadáskor értékel (ugyanaz az osztály, előre beállított válaszokkal).
import { T, fmt, fmtFixed, check, parseNum } from './calc.js';
import { CONTEXTS } from './data/contexts.js';

export const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
};
export const refify = s => String(s).replace(/\[((?:Lin|Med|IV|Pan|Nom|Sz)\.? ?[\d–\-, ]+)\]/g, '<span class="ref">$1</span>');
const LETTERS = ['a', 'b', 'c', 'd'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const CX_OPTS = ['a) mindegyik igaz', 'b) csak az 1. igaz', 'c) csak a 2. igaz', 'd) egyik sem igaz'];
export const cxIndex = (v1, v2) => (v1 && v2 ? 0 : v1 ? 1 : v2 ? 2 : 3);
const TYPE_LABEL = { nw: 'Normál FV – a HELYTELEN kell', nr: 'Normál FV – a HELYES kell', cx: 'Komplex FV', calc: 'Számolás', text: 'Szöveges' };

export function contextBlock(id, open = false) {
  const c = CONTEXTS[id]; if (!c) return null;
  const d = h('details', { class: 'ctx', open: open || null }, h('summary', {}, c.title), h('div', { class: 'ctx-body', html: c.html }));
  return d;
}

/** Számolós rész egy választ értékel: {status, canon, label} */
export function gradePart(p, raw) {
  const v = p.f();
  if (p.choice) return { status: raw === undefined || raw === null || raw === '' ? 'empty' : (Number(raw) === v ? 'exact' : 'wrong'), canon: v, label: p.choice[v] };
  if (p.int) { const st = check(raw, v, [], { int: true }); return { ...st, canon: v, label: String(v) }; }
  const canon = T(v); const alts = (p.alts || []).map(a => T(a()));
  const st = check(raw, canon, alts);
  return { ...st, canon, label: fmtFixed(canon) + (alts.filter(a => a !== canon).length ? ' (más úton: ' + [...new Set(alts.filter(a => a !== canon))].map(a => fmtFixed(a)).join('; ') + ')' : '') };
}

export class ItemView {
  /** opts: {exam:boolean, answers:object, onCheck(result), num:string, showCtx:boolean, hideType} */
  constructor(item, opts = {}) {
    this.it = item; this.o = opts; this.ans = opts.answers || {}; this.checked = false;
    this.el = h('article', { class: 'item t-' + item.type });
    this.render();
  }
  render() {
    const it = this.it, el = this.el; el.innerHTML = '';
    el.append(h('div', { class: 'item-head' },
      h('span', { class: 'item-num' }, this.o.num || it.id),
      h('span', { class: 'item-type' }, TYPE_LABEL[it.type] + ' · ' + (it.pts || 0) + ' p')));
    if (it.ctx && this.o.showCtx !== false) el.append(contextBlock(it.ctx, this.o.ctxOpen));
    el.append(h('p', { class: 'stem', html: it.stem }));
    this.body = h('div', { class: 'item-body' }); el.append(this.body);
    ({ nw: this.rOpts, nr: this.rOpts, cx: this.rCx, calc: this.rCalc, text: this.rText })[it.type].call(this);
    this.fb = h('div', { class: 'fb', 'aria-live': 'polite' }); el.append(this.fb);
    if (!this.o.exam) {
      this.btn = h('button', { class: 'btn primary', onclick: () => this.check() }, it.type === 'text' ? 'Mintaválasz és önértékelés' : 'Ellenőrzés');
      el.append(h('div', { class: 'item-actions' }, this.btn));
    }
  }
  // ---- normál FV ----
  rOpts() {
    const it = this.it;
    this.optEls = it.options.map((o, i) => {
      const b = h('button', { class: 'opt' + (this.ans.sel === i ? ' sel' : ''), onclick: () => { if (this.checked) return; this.ans.sel = i; this.optEls.forEach((x, j) => x.classList.toggle('sel', j === i)); this.o.onChange && this.o.onChange(); } },
        h('span', { class: 'opt-l' }, LETTERS[i] + ')'), h('span', { class: 'opt-t' }, o.t));
      this.body.append(b); return b;
    });
  }
  // ---- komplex FV: a két állítást külön kell elbírálni ----
  rCx() {
    const it = this.it;
    this.ans.v = this.ans.v || [null, null];
    this.stEls = it.st.map((s, i) => {
      const yes = h('button', { class: 'tf', onclick: () => this.setTf(i, true) }, 'igaz');
      const no = h('button', { class: 'tf', onclick: () => this.setTf(i, false) }, 'hamis');
      const row = h('div', { class: 'st' }, h('p', {}, h('b', {}, (i + 1) + '. '), s.t), h('div', { class: 'tf-row' }, yes, no));
      row._yes = yes; row._no = no; this.body.append(row); return row;
    });
    this.cxOut = h('div', { class: 'cx-out' }); this.body.append(this.cxOut);
    this.updTf();
  }
  setTf(i, v) { if (this.checked) return; this.ans.v[i] = v; this.updTf(); this.o.onChange && this.o.onChange(); }
  updTf() {
    this.stEls.forEach((r, i) => { r._yes.classList.toggle('sel', this.ans.v[i] === true); r._no.classList.toggle('sel', this.ans.v[i] === false); });
    const [a, b] = this.ans.v;
    this.cxOut.textContent = a === null || b === null ? 'Bíráld el mindkét állítást, a válasz ebből adódik.' : 'A válaszod: ' + CX_OPTS[cxIndex(a, b)];
  }
  // ---- számolás ----
  rCalc() {
    const it = this.it; this.ans.p = this.ans.p || {};
    this.partEls = it.parts.map((p, i) => {
      let ctl;
      if (p.choice) {
        ctl = h('div', { class: 'seg' }, ...p.choice.map((c, j) => h('button', { class: 'segb' + (Number(this.ans.p[i]) === j && this.ans.p[i] !== undefined ? ' sel' : ''), onclick: (ev) => { if (this.checked) return; this.ans.p[i] = j; [...ev.currentTarget.parentNode.children].forEach((x, k) => x.classList.toggle('sel', k === j)); this.o.onChange && this.o.onChange(); } }, c)));
      } else {
        const inp = h('input', { class: 'num', type: 'text', inputmode: p.int ? 'numeric' : 'decimal', autocomplete: 'off', placeholder: p.int ? 'egész' : '0,000', value: this.ans.p[i] ?? '', oninput: (ev) => { this.ans.p[i] = ev.target.value; this.o.onChange && this.o.onChange(); } });
        // iPhone tizedes billentyűzetén nincs mínusz: előjelváltó gomb
        const pm = p.int ? null : h('button', { class: 'pm', type: 'button', 'aria-label': 'Előjelváltás', onclick: (ev) => { ev.preventDefault(); if (this.checked) return; const v = (inp.value || '').trim(); inp.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : '−' + v; this.ans.p[i] = inp.value; this.o.onChange && this.o.onChange(); inp.focus(); } }, '±');
        ctl = h('span', { class: 'num-wrap' }, pm, inp);
      }
      const row = h('label', { class: 'part' }, h('span', { class: 'part-l' }, p.l), ctl, h('span', { class: 'part-fb' }));
      this.body.append(row); return row;
    });
    if (!this.o.exam) this.body.append(h('p', { class: 'hint' }, 'Tizedesvessző vagy pont is jó. 3 tizedesre levágva (nem kerekítve) írd be.'));
  }
  // ---- szöveges ----
  rText() {
    this.ta = h('textarea', { class: 'ta', rows: 6, placeholder: 'Írd le a válaszod: hipotézisek → p-érték és döntés (szinttel) → következmény → záró mondat.', oninput: (e) => { this.ans.text = e.target.value; this.o.onChange && this.o.onChange(); } });
    this.ta.value = this.ans.text || '';
    this.body.append(this.ta);
  }

  /** Értékelés + visszajelzés. Visszaad: {score, max, ok, errs:[{label,user,correct}]} */
  check() {
    const it = this.it; this.checked = true; const fb = this.fb; fb.innerHTML = ''; let res;
    if (it.type === 'nw' || it.type === 'nr') {
      const key = it.options.findIndex(o => o.key); const sel = this.ans.sel;
      const ok = sel === key;
      this.optEls.forEach((b, i) => {
        b.classList.add(i === key ? 'is-key' : (i === sel ? 'is-wrong' : 'is-other')); b.disabled = true;
        b.append(h('span', { class: 'why', html: refify(it.options[i].why) }));
      });
      fb.append(verdict(ok, sel === undefined ? 'Nem jelöltél választ.' : null), h('p', {}, 'Helyes: ' + LETTERS[key] + ')'));
      res = { score: ok ? it.pts : 0, max: it.pts, ok, errs: ok ? [] : [{ label: it.stem.replace(/<[^>]+>/g, ''), user: sel === undefined ? '–' : LETTERS[sel] + ')', correct: LETTERS[key] + ') ' + it.options[key].t }] };
    } else if (it.type === 'cx') {
      const [a, b] = this.ans.v; const key = cxIndex(it.st[0].v, it.st[1].v);
      const user = a === null || b === null ? null : cxIndex(a, b); const ok = user === key;
      this.stEls.forEach((r, i) => {
        const good = this.ans.v[i] === it.st[i].v;
        r.classList.add(this.ans.v[i] === null ? 'st-none' : good ? 'st-ok' : 'st-no');
        r.append(h('p', { class: 'why', html: '<b>' + (it.st[i].v ? 'Igaz.' : 'Hamis.') + '</b> ' + refify(cap(it.st[i].why.replace(/^(Igaz|Hamis)[.:]\s*/, ''))) }));
        r._yes.disabled = r._no.disabled = true;
      });
      fb.append(verdict(ok, user === null ? 'Nem bíráltad el mindkét állítást.' : null), h('p', {}, 'Helyes: ' + CX_OPTS[key]));
      res = { score: ok ? it.pts : 0, max: it.pts, ok, errs: ok ? [] : [{ label: it.stem.replace(/<[^>]+>/g, '') + ' (komplex)', user: user === null ? '–' : CX_OPTS[user], correct: CX_OPTS[key] }] };
    } else if (it.type === 'calc') {
      let good = 0, near = 0; const errs = [];
      it.parts.forEach((p, i) => {
        const g = gradePart(p, this.ans.p[i]); const row = this.partEls[i]; const pf = row.querySelector('.part-fb');
        row.classList.add('p-' + g.status);
        if (g.status === 'exact') { good++; pf.textContent = '✓'; }
        else if (g.status === 'near') { near++; pf.innerHTML = '≈ <small>' + g.note + '</small>'; }
        else { pf.innerHTML = '✗ helyes: <b>' + g.label + '</b>'; errs.push({ label: p.l, user: p.choice ? (this.ans.p[i] !== undefined ? p.choice[this.ans.p[i]] : '–') : (this.ans.p[i] || '–'), correct: g.label }); }
        row.querySelectorAll('input,button').forEach(x => x.disabled = true);
      });
      const n = it.parts.length, frac = (good + near) / n;
      const score = Math.round(it.pts * frac * 10) / 10;
      const ok = good === n ? true : good + near === n ? 'near' : false;
      fb.append(verdict(ok === true, null, ok === 'near'), h('div', { class: 'sol', html: '<b>Megoldás:</b> ' + refify(it.sol) }));
      res = { score, max: it.pts, ok, errs };
    } else if (it.type === 'text') {
      const box = h('div', { class: 'model' }, h('p', { class: 'model-h' }, 'Mintaválasz'), h('p', { html: refify(it.model) }));
      const cl = h('div', { class: 'checklist' }, h('p', { class: 'model-h' }, 'Önértékelés: pipáld ki, ami a válaszodban benne van (pontelosztás: becslés, nem hivatalos)'));
      this.ans.cl = this.ans.cl || [];
      const scoreEl = h('p', { class: 'cl-score' });
      const upd = () => { const s = it.checklist.reduce((a, [, p], i) => a + (this.ans.cl[i] ? p : 0), 0); scoreEl.textContent = 'Önértékelt pontszám: ' + s + ' / ' + it.pts; this._textScore = s; this.o.onTextScore && this.o.onTextScore(s); };
      it.checklist.forEach(([t, p], i) => {
        const cb = h('input', { type: 'checkbox', onchange: (e) => { this.ans.cl[i] = e.target.checked; upd(); } }); cb.checked = !!this.ans.cl[i];
        cl.append(h('label', { class: 'cl' }, cb, h('span', {}, t + ' (' + p + ' p)')));
      });
      cl.append(scoreEl); upd();
      if (this.ta) this.ta.readOnly = true;
      fb.append(box, cl);
      res = { score: this._textScore, max: it.pts, ok: null, errs: [], text: true };
    }
    // Részletes magyarázat minden feladattípus alatt (Mesterkulcs-kártyák; ugyanaz, mint a doksiban)
    fb.append(guideDetails(h, it.guide || guideForItem(it), it.type === 'calc' ? 'Részletes levezetés: mit miért csinálunk (Mesterkulcs)' : 'Részletes magyarázat: mit miért (Mesterkulcs)'));
    if (this.btn) this.btn.remove();
    this.result = res;
    this.o.onCheck && this.o.onCheck(res);
    return res;
  }
  answered() {
    const it = this.it;
    if (it.type === 'nw' || it.type === 'nr') return this.ans.sel !== undefined;
    if (it.type === 'cx') return this.ans.v[0] !== null && this.ans.v[1] !== null;
    if (it.type === 'calc') return it.parts.every((p, i) => this.ans.p[i] !== undefined && this.ans.p[i] !== '');
    return !!(this.ans.text && this.ans.text.trim());
  }
}

function verdict(ok, msg, near) {
  return h('p', { class: 'verdict ' + (ok ? 'v-ok' : near ? 'v-near' : 'v-no') }, msg || (ok ? 'Helyes.' : near ? 'Majdnem: az eredmény elfogadható, de nézd meg a levágást.' : 'Nem jó.'));
}

/** generátoros feladat (próba-ZH számolás) feloldása konkrét számokra */
export function resolveItem(item, MOCK_GENS, fill) {
  if (!item.gen) return item;
  const g = MOCK_GENS[item.gen](fill);
  let stem = item.stem; for (const [k, v] of Object.entries(g.fill)) stem = stem.replace('{' + k + '}', typeof v === 'number' ? fmt(v) : v);
  return { ...item, stem: g.stem || stem, parts: g.parts, sol: g.sol, guide: g.guide, _gen: g };
}
