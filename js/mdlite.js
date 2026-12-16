// Egyszerű markdown → HTML a mesterkulcs-szövegekhez (ugyanaz a forrás, mint a doksi „Mesterkulcs” lapján).
const escH = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => escH(s).replace(/\\\*/g, '&#42;').replace(/\\_/g, '_').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export function md(src) {
  const L = src.trim().split('\n'); const out = []; let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (l.startsWith('```')) { const lang = l.slice(3).trim(); const b = []; i++; while (i < L.length && !L[i].startsWith('```')) b.push(L[i++]); i++;
      if (lang === 'latex') { const tex = b.join(' '); let html = null; try { if (typeof window !== 'undefined' && window.katex) html = window.katex.renderToString(tex, { displayMode: true, throwOnError: false }); } catch (e) {} out.push(html ? '<div class="mk-math">' + html + '</div>' : '<pre class="mk-tex">' + escH(tex) + '</pre>'); continue; }
      out.push('<pre class="gretl">' + escH(b.join('\n')) + '</pre>'); continue; }
    if (/^#{2,4} /.test(l)) { out.push('<h4>' + inline(l.replace(/^#+ /, '')) + '</h4>'); i++; continue; }
    if (l.startsWith('|')) { const rows = []; while (i < L.length && L[i].startsWith('|')) rows.push(L[i++]); const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
      const body = rows.filter((r, j) => j !== 1).map((r, j) => '<tr>' + cells(r).map(c => j ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>');
      out.push('<div class="tbl"><table>' + body.join('') + '</table></div>'); continue; }
    if (/^- /.test(l)) { const it = []; while (i < L.length && /^- /.test(L[i])) it.push('<li>' + inline(L[i++].slice(2)) + '</li>'); out.push('<ul>' + it.join('') + '</ul>'); continue; }
    if (/^\d+\. /.test(l)) { const it = []; while (i < L.length && /^\d+\. /.test(L[i])) it.push('<li>' + inline(L[i++].replace(/^\d+\. /, '')) + '</li>'); out.push('<ol>' + it.join('') + '</ol>'); continue; }
    if (l.startsWith('> ')) { out.push('<blockquote>' + inline(l.slice(2)) + '</blockquote>'); i++; continue; }
    if (!l.trim()) { i++; continue; }
    const p = []; while (i < L.length && L[i].trim() && !/^(```|#|\||- |\d+\. |> )/.test(L[i])) p.push(L[i++]); out.push('<p>' + inline(p.join(' ')) + '</p>');
  }
  return out.join('');
}
