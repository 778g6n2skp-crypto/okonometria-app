import { CH } from './theory.js';
import { MK_CALC, MK_TEXT } from '../../js/data/mk_calc.js';
import { STATEMENTS } from '../../js/data/statements.js';
import fs from 'fs';
const esc = md => md.split(/(```[\s\S]*?```)/).map((part, i) => i % 2 ? part : part.replace(/(?<![\\*])\*(?!\*)/g, '\\*')).join('');
const calc = (arr, ids, num) => ids.map((id, i) => { const c = arr.find(x => x.id === id); return `### ${num}.${i + 1} ${c.title}\n${c.md.trim()}\n`; }).join('\n');
const LN = { L0: 'Alapok, p-érték, eloszlások', L1: 'OLS alapjai', L2: 'Modellszelekció', L3: 'Feltételek és diagnosztika', L4: 'Medián és kvantilis regresszió', L5: 'TSLS', L6: 'Panel', L7: 'Logit és probit' };
const traps = () => `## 9. A tanár csapdái témánként (igaz/hamis, indoklással)\n\nUgyanezek az állítások vannak az app Állítás-pörgetőjében. A vizsga feleletválasztósai ezekből a mondatokból épülnek fel. ✔ = igaz, ✘ = hamis.\n\n` +
  Object.entries(LN).map(([l, t]) => `### ${t}\n\n| | Állítás | Miért |\n|---|---|---|\n` + STATEMENTS.filter(s => s.l === l).map(s => `| ${s.v ? '✔' : '✘'} | ${s.s.replace(/\|/g, '∣')} | ${s.e.replace(/\|/g, '∣')} |`).join('\n')).join('\n\n');
const sections = [
  ['intro', CH.intro],
  ['alap', CH.alap],
  ['ols', CH.ols],
  ['output', CH.output],
  ['calc', `## 4. Az összes OLS-számolás lépésenként\n\nMinden számolás ugyanígy épül fel: hogyan kérdezik, a képlet, miért ez a képlet, egy kidolgozott példa a vizsgaoutputon, és a tipikus hibák.\n\n` + calc(MK_CALC, ['S0', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'], 4)],
  ['calc2', calc(MK_CALC, ['S7', 'S8', 'S9', 'S10', 'S11'], 4).replace(/### 4\.(\d+)/g, (m, d) => '### 4.' + (Number(d) + 7))],
  ['lad', CH.lad],
  ['tsls', CH.tsls + `\n### 6.1 A szöveges feladat (6 pont): így írd meg\n\n` + calc(MK_TEXT, ['T0', 'T1', 'T2', 'T3'], '6.1').replace(/### 6\.1\.(\d+)/g, '#### $1.')],
  ['panel', CH.panel + `\n### 7.1 Panelszámolás\n\n` + calc(MK_CALC, ['P1'], '7.1').replace(/### 7\.1\.1 /, '#### ') + `\n### 7.2 Szöveges feladat: a három panelteszt\n\n` + calc(MK_TEXT, ['T4', 'T5', 'T6'], '7.2').replace(/### 7\.2\.(\d+)/g, '#### $1.')],
  ['logit', CH.logit + `\n### 8.1 Logit-számolások lépésenként\n\n` + calc(MK_CALC, ['G1', 'G2', 'G3', 'G4'], '8.1').replace(/### 8\.1\.(\d+)/g, '#### $1.')],
  ['traps', traps()],
  ['puska', CH.puska],
];
const out = sections.map(([k, md]) => ({ k, md: esc(md.trim()) }));
fs.writeFileSync('./sections.json', JSON.stringify(out));
fs.writeFileSync('./all.md', out.map(s => s.md).join('\n\n'));
console.log(out.map(s => s.k + ':' + s.md.length).join(' '), 'total', out.reduce((a, s) => a + s.md.length, 0));
