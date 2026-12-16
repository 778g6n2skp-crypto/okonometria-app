// „Részletes magyarázat” minden feladathoz: a Mesterkulcs-kártyákból (ugyanaz a szöveg, mint a doksiban).
// A kártyákat a feladat szövegében talált kulcsszavak, ennek hiányában a lecke alapján választjuk.
import { MK_CARDS } from './data/mk_cards.js';
import { md } from './mdlite.js';

const CARD = Object.fromEntries(MK_CARDS.map(c => [c.id, c]));
const LESSON_FALLBACK = { L0: ['A1', 'A2'], L1: ['B1', 'B3'], L2: ['B1', 'A1'], L3: ['A3', 'B2'], L4: ['M1'], L5: ['I0', 'T0'], L6: ['P0', 'T0'], L7: ['L9'], L8: ['A1'] };
// [szabály, kártyák]; az első egyezések nyernek, legfeljebb 3 kártya
const RULES = [
  [/sargan/i, ['T2']],
  [/hausman/i, t => (/\b(RE|FE|GLS)\b/.test(t) || /panel|fix hatás|random/i.test(t)) ? ['T6'] : ['T1']],
  [/breusch|σc|unit-specific/i, ['T5']],
  [/group intercepts|közös konstans|fix hatás(ok)? f-teszt|lsdv|within/i, ['T4', 'P1']],
  [/gyenge instrument|weak instrument/i, ['T3']],
  [/medián|lad\b|kvantilis|outlier|kiugró/i, ['M1']],
  [/white|heteroszked|homoszked|robusztus/i, ['S10', 'B2']],
  [/reset|függvényforma/i, ['S11']],
  [/doornik|jarque|normalit/i, ['B2']],
  [/konfidencia|intervallum/i, ['S5']],
  [/predik|becsült (kínálati )?ár|ŷ\s*=/i, ['S1']],
  [/reziduum|alulbecs|felülbecs/i, ['S2']],
  [/mcfadden|lnl|likelihood|\blr\b|lr-teszt/i, ['G3', 'G4']],
  [/marginális hatás/i, t => /logit|probit|csőd|p·q|β·p/i.test(t) ? ['G2'] : ['B1']],
  [/logit|probit|csőd|index(függvény)?|y\*|vágópont|klasszifik/i, ['L9', 'G1']],
  [/tsls|endogén|endogenit|instrument/i, ['I0']],
  [/\bθ\b|theta|pooled|panel|fix hatás|kvázi|\b(RE|FE)\b/, ['P0']],
  [/anova|függetlenség/i, ['S6']],
  [/f-teszt|bővít|szelekt|egymásba ágyazott|megkötés|\bq\s*=/i, ['S7', 'S8']],
  [/korrigált|\bsst\b|\bsse\b|\bssr\b|r²|magyarázó erő/i, ['S9', 'B1']],
  [/akaike|schwarz|hannan|kritérium/i, ['B1']],
  [/t-ratio|t-teszt|t-érték|std\. error|standard hiba/i, ['S3']],
  [/torzít|konzisztens|hatásos|feltétel|kollinear/i, ['A3', 'A2']],
  [/p-érték|szignifikán|csillag|elvet|elfogad|nullhipot/i, ['A1']],
];
const OLS = ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9', 'S10', 'S11', 'B1', 'B2', 'B3', 'A1', 'A2', 'A3'];
const OK_FOR = { L0: ['A1', 'A2', 'A3', 'B1', 'S3', 'S9'], L1: OLS, L2: OLS, L3: ['S10', 'S11', 'B2', 'A3', 'A1', 'S3', 'S9', 'B1'], L4: ['M1', 'A1'],
  L5: ['I0', 'T0', 'T1', 'T2', 'T3', 'A1', 'A3'], L6: ['P0', 'P1', 'T0', 'T4', 'T5', 'T6', 'A1', 'A3'], L7: ['L9', 'G1', 'G2', 'G3', 'G4', 'A1'] };
const strip = s => String(s || '').replace(/<[^>]+>/g, ' ');
export function guideIdsFor({ lesson, text }) {
  const t = strip(text); const ids = [];
  for (const [re, cards] of RULES) {
    if (ids.length >= 3) break;
    const ok = OK_FOR[lesson];
    if (re.test(t)) for (const c of (typeof cards === 'function' ? cards(t) : cards)) if ((!ok || ok.includes(c)) && !ids.includes(c) && ids.length < 3) ids.push(c);
  }
  if (!ids.length) (LESSON_FALLBACK[lesson] || ['A1']).forEach(c => ids.push(c));
  return ids;
}
export const cardsHtml = ids => ids.filter(id => CARD[id]).map(id => `<h3 class="mk-h">${CARD[id].title}</h3>` + md(CARD[id].md)).join('');
export function guideForItem(it) {
  const text = [it.stem, it.sol, it.model, ...(it.options || []).map(o => o.t + ' ' + (o.why || '')), ...(it.st || []).map(s => s.t + ' ' + (s.why || ''))].join(' ');
  return cardsHtml(guideIdsFor({ lesson: it.lesson, text }));
}
export const HYP_GUIDE = { t: ['S3', 'A1'], fn: ['S7', 'S8'], anova: ['S6'], reset: ['S11'], dh: ['B2'], white: ['S10'], 'haus-iv': ['T1'], sargan: ['T2'], 'fe-f': ['T4', 'P1'], 'fe-anova': ['P1'], joint: ['P0'], bp: ['T5'], 'haus-p': ['T6'], 'wald-t': ['P0'], z: ['G3'], lr: ['G4'], 'lr-ind': ['G3'], 'probit-n': ['L9'] };
export const guideDetails = (h, html, label = 'Részletes magyarázat: mit miért (Mesterkulcs)') => h('details', { class: 'guide' }, h('summary', {}, label), h('div', { class: 'guide-b', html }));
