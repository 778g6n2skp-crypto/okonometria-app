import { BANK, MOCK_ITEMS } from '/home/claude/app/js/data/bank.js';
import { OUTPUTS } from '/home/claude/app/js/data/outputs.js';
import { T, fmt, check } from '/home/claude/app/js/calc.js';
import { DRILLS, MOCK_GENS, pF, pChi, pT2 } from '/home/claude/app/js/drills.js';
// a dokumentum megoldókulcsában szereplő számok (rész-sorrendben); choice/int esetén index/egész
const DOC = {
 '1.9':[18.688,2.312,0],'1.10':[0.817,442968.8],'1.11':[0.316,0.016],'1.12':[14.606,-0.706,1],
 '2.9':[19.227,2,636],'2.10':[454.307],'2.11':[0.006,1.371,0],'2.12':[-0.950,2],
 '3.9':[386.553,35],'3.10':[46.023,2,469],'3.11':[14,1],'4.7':[427.15],
 '6.9':[237,2.854,59,6.236,62],'6.10':[4.743,18,74],'6.12':[6.984,1],
 '7.9':[-2.427,0.081],'7.10':[213.107,180,0.155,33.107,3],'7.11':[0.529,2,1],'7.12':[0.546],
 'Z1.11':[1.479,5,466],
 'o-kinar':[0.016,1.646,638,720.08,1,1],'o-diag':[469,2,35,1,0,1],'o-tsls':[8.081,1,1,1,0,1],
 'o-re':[-5.141,6.984,1,3,1,0,1],'o-fe':[99,3.440,96,2.712,1],'o-logit':[-0.706,107,831.34,0.130,4,108.342]};
let bad=0;
for (const it of [...BANK, ...MOCK_ITEMS, ...OUTPUTS]) {
  if (!it.parts || !it.parts.length) continue;
  const exp = DOC[it.id]; if(!exp){console.log('NINCS DOC-ÉRTÉK', it.id); bad++; continue;}
  it.parts.forEach((p,i)=>{
    const v = p.f(); const canon = p.choice||p.int ? v : T(v);
    const alts = (p.alts||[]).map(a=>T(a()));
    let st;
    if (p.choice||p.int) st = (v===exp[i])?'exact':'wrong';
    else st = check(String(exp[i]).replace('.',','), canon, alts).status;
    if (st!=='exact') console.log(st.padEnd(6), it.id, '|', p.l, '| doc', exp[i], '| kód', canon, alts.length? 'alts '+alts.join('/') : '');
    if (st==='wrong') bad++;
  });
}
// drillek: 300 futás mindegyikből, minden szám véges, a choice index érvényes
for (const [k,d] of Object.entries(DRILLS)) for (let r=0;r<300;r++){ const g=d.gen(); for (const p of g.parts){ const v=p.f(); if(!isFinite(v) || (p.choice && !(v>=0&&v<p.choice.length))) {console.log('DRILL HIBA',k,p.l,v); bad++;} } if(/NaN|undefined|Infinity/.test(g.stem+g.sol)){console.log('DRILL SZÖVEG',k,g.stem); bad++;} }
for (const [k,g0] of Object.entries(MOCK_GENS)) for (let r=0;r<300;r++){ const g=g0(); for(const p of g.parts){const v=p.f(); if(!isFinite(v)){bad++;console.log('MOCKGEN',k);}} if(/NaN|undefined/.test(g.sol)){bad++;console.log('MOCKGEN SZÖVEG',k,g.sol)} }
// eloszlásfüggvények mintái a scipy-összevetéshez
console.log('PV', JSON.stringify([pF(39.2846,2,469), pF(2.465,3,466), pF(1.042,5,466), pChi(3.47517,1), pChi(15.3777,1), pChi(0.363579,1), pT2(1.646,638), pT2(-0.949,1397), pChi(24.885,35), pChi(108.342,4)]));
console.log('HIBÁK:', bad);
