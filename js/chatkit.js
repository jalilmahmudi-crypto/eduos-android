/* Kunang ChatKit — renderer pesan AI:
   Markdown (judul, daftar bertingkat, tabel, kutipan, tautan, gambar), blok kode ber-highlight,
   LaTeX (KaTeX, dimuat saat dibutuhkan), dan komponen interaktif yang ditulis AI sebagai blok:
   ```edu-actions```, ```edu-quiz```, ```edu-card```, ```edu-chart```, ```edu-flow```, ```edu-steps```.
   Semua teks di-escape; tidak ada HTML mentah dari AI yang dieksekusi. */
(function () {
  const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : null;

  /* ---------------- KaTeX (lazy) ---------------- */
  const KATEX = { css: 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css', js: 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js' };
  let katexP = null, onMathReady = null;
  function loadKatex() {
    if (window.katex) return Promise.resolve();
    if (!katexP) katexP = new Promise((res, rej) => {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = KATEX.css; document.head.appendChild(l);
      const s = document.createElement('script'); s.src = KATEX.js; s.async = true; s.onload = () => { res(); onMathReady && onMathReady(); }; s.onerror = () => { katexP = null; rej(); }; document.head.appendChild(s);
    });
    return katexP;
  }
  function renderMath(tex, display) {
    if (window.katex) { try { return window.katex.renderToString(tex, { displayMode: display, throwOnError: false, output: 'html', trust: false }); } catch (e) { /* fallback */ } }
    loadKatex().catch(() => {});
    return `<code class="math-raw">${h(display ? '$$' + tex + '$$' : '$' + tex + '$')}</code>`;
  }

  /* ---------------- Syntax highlight (ringan, tanpa dependensi) ---------------- */
  const KW = {
    js: 'await async break case catch class const continue default delete do else export extends false finally for from function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield',
    py: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield print self',
    c: 'auto bool break case char class const continue default delete do double else enum extern false float for if include int long namespace new nullptr private protected public return short signed sizeof static struct switch template this true typedef unsigned using virtual void while std cout cin endl string vector',
    java: 'abstract boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import instanceof int interface long new null package private protected public return short static super switch this throw throws true try void while String System',
    go: 'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var true false nil',
    rust: 'as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while',
    php: 'abstract and array as break case catch class clone const continue declare default do echo else elseif empty endif extends false final for foreach function global if implements include instanceof interface isset list new null or print private protected public require return static switch this throw true try unset use var while',
    sql: 'select from where insert into values update set delete create table drop alter join left right inner outer on group by order having limit as and or not null is in like distinct count sum avg min max primary key',
    sh: 'if then else elif fi for while do done case esac in function return export echo cd ls grep sudo',
    css: 'important',
  };
  const ALIAS = { javascript: 'js', jsx: 'js', ts: 'js', typescript: 'js', tsx: 'js', json: 'js', node: 'js', python: 'py', py3: 'py', cpp: 'c', 'c++': 'c', h: 'c', csharp: 'java', cs: 'java', kotlin: 'java', kt: 'java', golang: 'go', rs: 'rust', bash: 'sh', shell: 'sh', zsh: 'sh', powershell: 'sh', ps1: 'sh', mysql: 'sql', postgres: 'sql' };
  function highlight(code, lang) {
    const L = ALIAS[lang] || lang, kw = new Set((KW[L] || KW.js).split(' ').concat(L === 'sql' ? (KW.sql.toUpperCase().split(' ')) : []));
    if (L === 'html' || L === 'xml' || L === 'svg') return h(code).replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="tk-k">$2</span>').replace(/([\w-]+)=(&quot;.*?&quot;)/g, '<span class="tk-f">$1</span>=<span class="tk-s">$2</span>').replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tk-c">$1</span>');
    const hashComment = ['py', 'sh', 'rust'].includes(L) && L !== 'rust' || L === 'py' || L === 'sh';
    const re = new RegExp([
      '(\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' + (hashComment ? '|#[^\\n]*' : '') + (L === 'sql' ? '|--[^\\n]*' : '') + ')', // komentar
      '("(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\'|`(?:\\\\.|[^`\\\\])*`)', // string
      '(\\b\\d+(?:\\.\\d+)?\\b)', // angka
      '([A-Za-z_$][\\w$]*)(?=\\s*\\()', // pemanggilan fungsi
      '([A-Za-z_$][\\w$]*)', // kata
    ].join('|'), 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += h(code.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += `<span class="tk-c">${h(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-s">${h(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-n">${h(m[3])}</span>`;
      else if (m[4]) out += kw.has(m[4]) ? `<span class="tk-k">${h(m[4])}</span>` : `<span class="tk-f">${h(m[4])}</span>`;
      else out += kw.has(m[5]) ? `<span class="tk-k">${h(m[5])}</span>` : h(m[5]);
    }
    return out + h(code.slice(last));
  }
  const RUNNABLE = ['js', 'javascript', 'html'];

  /* ---------------- Inline markdown ---------------- */
  function inline(text, ctx) {
    const keep = [];
    const put = html => '\u0001' + (keep.push(html) - 1) + '\u0002';
    let s = String(text);
    s = s.replace(/`([^`\n]+)`/g, (_, c) => put(`<code>${h(c)}</code>`));
    s = s.replace(/\\\((.+?)\\\)/g, (_, t) => put(renderMath(t, false)));
    s = s.replace(/(^|[^\\$\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_, pre, t) => pre + put(renderMath(t, false)));
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, u) => { const url = safeUrl(u); return url ? put(`<img class="md-img" src="${h(url)}" alt="${h(alt)}" loading="lazy" referrerpolicy="no-referrer">`) : h(alt); });
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => { const url = safeUrl(u); return url ? put(`<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${inline(t, ctx)}</a>`) : t; });
    s = h(s);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>');
    s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,!?:;]|$)/g, '$1<i>$2</i>').replace(/(^|[\s(])_([^_\n]+)_(?=[\s).,!?:;]|$)/g, '$1<i>$2</i>');
    s = s.replace(/~~([^~]+)~~/g, '<s>$1</s>');
    s = s.replace(/(^|\s)(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, (_, pre, u) => pre + `<a href="${u}" target="_blank" rel="noopener noreferrer">${u.length > 48 ? u.slice(0, 45) + '…' : u}</a>`);
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
  }

  /* ---------------- Block markdown ---------------- */
  function blocks(text, ctx) {
    const lines = String(text).replace(/\r/g, '').split('\n');
    let out = '', i = 0;
    const isTableSep = l => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
    // Pisah sel tabel pada '|', kecuali di dalam rumus ($…$, \(…\)) atau kode (`…`), dan '\|' (escape GFM).
    const cells = l => {
      const s = l.trim().replace(/^\|/, '');
      const out = []; let cur = '', math = false, code = false, paren = false;
      for (let k = 0; k < s.length; k++) {
        const ch = s[k], nx = s[k + 1];
        if (ch === '\\' && nx === '|') { cur += '|'; k++; continue; }
        if (ch === '\\' && (nx === '(' || nx === ')') && !code) { paren = nx === '('; cur += ch + nx; k++; continue; }
        if (ch === '\\' && nx) { cur += ch + nx; k++; continue; }
        if (ch === '`' && !math && !paren) code = !code;
        else if (ch === '$' && !code && !paren) math = !math;
        if (ch === '|' && !math && !code && !paren) { out.push(cur.trim()); cur = ''; continue; }
        cur += ch;
      }
      if (cur.trim() || !/\|\s*$/.test(l)) out.push(cur.trim());
      return out;
    };
    const fit = (r, n) => r.length > n ? r.slice(0, n - 1).concat(r.slice(n - 1).join(' | ')) : r.concat(Array(Math.max(0, n - r.length)).fill(''));
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      // blok matematika $$ … $$ atau \[ … \]
      if (/^\s*(\$\$|\\\[)/.test(l)) {
        const open = l.trim().startsWith('$$') ? '$$' : '\\[', close = open === '$$' ? '$$' : '\\]';
        let body = l.trim().slice(2), j = i;
        if (body.includes(close)) { body = body.slice(0, body.indexOf(close)); }
        else { j++; while (j < lines.length && !lines[j].includes(close)) { body += '\n' + lines[j]; j++; } if (j < lines.length) body += '\n' + lines[j].slice(0, lines[j].indexOf(close)); }
        out += `<div class="math-block">${renderMath(body.trim(), true)}</div>`; i = j + 1; continue;
      }
      let m;
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) { const lv = Math.min(4, m[1].length + 1); out += `<h${lv}>${inline(m[2], ctx)}</h${lv}>`; i++; continue; }
      if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(l)) { out += '<hr>'; i++; continue; }
      if (/^\s*>/.test(l)) { let q = []; while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, '')); out += `<blockquote>${blocks(q.join('\n'), ctx)}</blockquote>`; continue; }
      if (l.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        const head = cells(l); i += 2; const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(fit(cells(lines[i++]), head.length));
        out += `<div class="md-table"><table><thead><tr>${head.map(c => `<th>${inline(c, ctx)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c, ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { const r = list(lines, i, ctx); out += r.html; i = r.next; continue; }
      const para = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*>|\s*([-*+]|\d+[.)])\s+|\s*(\$\$|\\\[))/.test(lines[i]) && !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))) para.push(lines[i++]);
      out += `<p>${para.map(p => inline(p, ctx)).join('<br>')}</p>`;
    }
    return out;
  }
  function list(lines, start, ctx) {
    const indent = l => l.match(/^\s*/)[0].length;
    const base = indent(lines[start]), ordered = /^\s*\d+[.)]/.test(lines[start]);
    let html = '', i = start, startNum = ordered ? parseInt(lines[start].trim(), 10) : 1;
    while (i < lines.length) {
      const l = lines[i];
      if (!l.trim()) { if (i + 1 < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i + 1]) && indent(lines[i + 1]) >= base) { i++; continue; } break; }
      const ind = indent(l), m = l.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
      if (m && ind === base) {
        let item = m[2]; i++;
        const task = item.match(/^\[( |x)\]\s+(.*)$/i);
        // baris lanjutan & sub-daftar
        let sub = '';
        while (i < lines.length && lines[i].trim() && indent(lines[i]) > base) {
          if (/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) { const r = list(lines, i, ctx); sub += r.html; i = r.next; }
          else item += ' ' + lines[i++].trim();
        }
        html += `<li>${task ? `<span class="task">${task[1].toLowerCase() === 'x' ? IC('squareCheck', 16) : IC('square', 16)}</span> ` + inline(task[2], ctx) : inline(item, ctx)}${sub}</li>`;
      } else if (ind > base && m) { const r = list(lines, i, ctx); html += r.html; i = r.next; }
      else break;
    }
    return { html: ordered ? `<ol start="${startNum}">${html}</ol>` : `<ul>${html}</ul>`, next: i };
  }

  /* ---------------- Segmentasi: teks vs blok kode/komponen ---------------- */
  function segments(src) {
    const out = [], re = /```([\w+\-#.]*)[^\n]*\n([\s\S]*?)(```|$)/g;
    let last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) out.push({ kind: 'md', text: src.slice(last, m.index) });
      out.push({ kind: 'code', lang: (m[1] || '').toLowerCase(), code: m[2].replace(/\n$/, ''), closed: m[3] === '```' });
      last = re.lastIndex;
      if (!m[3]) break;
    }
    if (last < src.length) out.push({ kind: 'md', text: src.slice(last) });
    return out;
  }
  function parseJSONLoose(t) { try { return JSON.parse(t); } catch (e) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e2) { /* */ } } return null; } }

  /* ---------------- Komponen ---------------- */
  const IC = (n, s) => window.Icons ? Icons.I(n, s || 16) : '';
  const COMP_LABEL = { 'edu-quiz': ['quiz', 'Menyiapkan kuis'], 'edu-card': ['layers', 'Menyusun kartu belajar'], 'edu-chart': ['bars', 'Menggambar grafik'], 'edu-flow': ['flow', 'Menggambar diagram'], 'edu-steps': ['steps', 'Menyusun langkah'], 'edu-actions': ['sparkle', 'Menyiapkan pilihan'] };

  function codeBlock(seg, mid, b, ui) {
    const lines = seg.code.split('\n'), long = lines.length > 18, st = ui || {};
    const collapsed = long && !st.expanded;
    const runnable = RUNNABLE.includes(seg.lang) && seg.closed;
    const body = highlight(seg.code, seg.lang).split('\n').map(x => `<span class="ln">${x || ' '}</span>`).join('\n');
    return `<div class="code ${collapsed ? 'collapsed' : ''}" data-b="${b}">
      <div class="code-head"><span class="code-lang">${h(seg.lang || 'kode')} · ${lines.length} baris</span>
        <button class="code-btn" data-act="cx-copy" data-mid="${mid}" data-b="${b}">Salin</button>
        ${seg.closed ? `<button class="code-btn" data-act="cx-explain" data-mid="${mid}" data-b="${b}">Jelaskan</button>` : ''}
        ${runnable ? `<button class="code-btn" data-act="cx-run" data-mid="${mid}" data-b="${b}">${IC('play', 14)} Jalankan</button>` : ''}
        ${long ? `<button class="code-btn" data-act="cx-fold" data-mid="${mid}" data-b="${b}">${collapsed ? 'Buka' : 'Lipat'}</button>` : ''}</div>
      <pre><code>${body}</code></pre>${collapsed ? `<button class="code-more" data-act="cx-fold" data-mid="${mid}" data-b="${b}">Tampilkan ${lines.length - 12} baris lagi ${IC('chevD', 14)}</button>` : ''}
      <div class="code-out" id="out-${mid}-${b}" ${st.output ? '' : 'hidden'}>${st.output || ''}</div></div>`;
  }

  function actionsComp(d, mid, b, ui) {
    const items = (d.actions || d.buttons || []).filter(a => a && a.label).slice(0, 6);
    if (!items.length) return '';
    return `<div class="cx-actions">${items.map((a, k) => `<button class="cx-chip ${ui && ui.used === k ? 'used' : ''}" data-act="cx-action" data-mid="${mid}" data-b="${b}" data-k="${k}">${h(a.label)}</button>`).join('')}</div>`;
  }

  function quizComp(d, mid, b, ui) {
    const qs = (d.questions || []).filter(q => q && (q.q || q.question)).slice(0, 10);
    if (!qs.length) return '';
    const st = ui || { answers: {}, results: {} }, res = st.results || {}, done = Object.keys(res).length;
    const correct = Object.values(res).filter(r => r.ok).length;
    const body = qs.map((q, i) => {
      const r = res[i], a = (st.answers || {})[i], type = q.type || (q.options ? 'mc' : 'short'), dis = r ? 'disabled' : '';
      let input = '';
      if (type === 'mc' || type === 'tf') {
        const opts = type === 'tf' ? ['Benar', 'Salah'] : (q.options || []);
        const key = type === 'tf' ? (q.answer === true || String(q.answer).toLowerCase() === 'benar' || String(q.answer).toLowerCase() === 'true' ? 0 : 1) : Number(q.answer);
        input = `<div class="cxq-opts">${opts.map((o, j) => `<button class="cxq-opt ${a === j ? 'sel' : ''} ${r ? (j === key ? 'ok' : a === j ? 'bad' : '') : ''}" data-act="cxq-pick" data-mid="${mid}" data-b="${b}" data-q="${i}" data-j="${j}" ${dis}>${type === 'tf' ? '' : `<span class="cxq-letter">${String.fromCharCode(65 + j)}</span>`}${inline(o)}</button>`).join('')}</div>`;
      } else if (type === 'match') {
        const left = (q.pairs || []).map(p => p[0]), right = (q.pairs || []).map(p => p[1]);
        const order = st.order && st.order[i] || right.map((_, k) => k).sort((x, y) => ((x * 7 + i * 3) % right.length) - ((y * 7 + i * 3) % right.length));
        input = left.map((l, j) => `<div class="cxq-match"><span>${inline(l)}</span><select data-act-change="cxq-match" data-mid="${mid}" data-b="${b}" data-q="${i}" data-j="${j}" ${dis}><option value="">— pilih —</option>${order.map(k => `<option value="${k}" ${a && Number(a[j]) === k && a[j] !== '' ? 'selected' : ''}>${h(right[k])}</option>`).join('')}</select>${r ? (r.detail && r.detail[j] ? ' <span class="mk ok">' + IC('check', 15) + '</span>' : ' <span class="mk bad">' + IC('x', 15) + '</span>') : ''}</div>`).join('') + (r ? '' : `<button class="btn small" style="margin-top:6px" data-act="cxq-check" data-mid="${mid}" data-b="${b}" data-q="${i}">Periksa</button>`);
      } else {
        input = `<div class="row" style="margin-top:6px"><input class="grow" data-cxq-text data-mid="${mid}" data-b="${b}" data-q="${i}" value="${h(typeof a === 'string' ? a : '')}" placeholder="${type === 'fill' ? 'Isi bagian kosong' : 'Tulis jawabanmu'}" ${dis}>${r ? '' : `<button class="btn small" data-act="cxq-check" data-mid="${mid}" data-b="${b}" data-q="${i}">Periksa</button>`}</div>`;
      }
      const fb = r ? `<div class="cxq-fb ${r.ok ? 'ok' : 'bad'}"><b>${r.ok ? IC('checkCircle') + ' Benar' : r.pending ? IC('clock') + ' Menilai…' : IC('xCircle') + ' Belum tepat'}</b>${r.feedback ? ' — ' + inline(r.feedback) : ''}${!r.ok && r.key ? `<div class="muted small">Jawaban: ${inline(r.key)}</div>` : ''}${q.explanation ? `<div class="small" style="margin-top:4px">${inline(q.explanation)}</div>` : ''}</div>` : '';
      return `<div class="cxq"><div class="cxq-q"><span class="cxq-n">${i + 1}</span><div>${inline(q.q || q.question)}${type === 'tf' ? ' <span class="muted tiny">(Benar/Salah)</span>' : ''}</div></div>${input}${fb}</div>`;
    }).join('');
    return `<div class="cx-quiz"><div class="cx-head"><b>${IC('quiz')} ${h(d.title || 'Kuis cepat')}</b><span class="chip ${done === qs.length ? (correct / qs.length >= 0.7 ? 'good' : 'warn') : ''}">${done}/${qs.length} dijawab · skor ${correct}/${qs.length}</span></div>
      <div class="bar" style="margin:8px 0 4px"><i style="width:${done / qs.length * 100}%"></i></div>${body}
      ${done === qs.length ? `<div class="cxq-sum">${IC(correct / qs.length >= 0.7 ? 'trophy' : 'zap')} Skor akhir <b>${correct}/${qs.length}</b>. Kuis di chat adalah latihan — mastery diukur lewat evaluasi mandiri.
        <div class="cx-actions" style="margin-top:8px"><button class="cx-chip" data-act="cxq-review" data-mid="${mid}" data-b="${b}">Bahas yang salah</button><button class="cx-chip" data-act="cxq-more" data-mid="${mid}" data-b="${b}">Kuis lagi</button></div></div>` : ''}</div>`;
  }

  function cardComp(d, mid, b) {
    const diff = { mudah: 'good', sedang: 'warn', sulit: 'bad', easy: 'good', medium: 'warn', hard: 'bad' }[String(d.difficulty || '').toLowerCase()] || '';
    const list2 = (arr, cls) => (arr || []).length ? `<ul class="${cls || ''}">${arr.map(x => `<li>${inline(typeof x === 'string' ? x : (x.title || x.text || ''))}</li>`).join('')}</ul>` : '';
    return `<div class="cx-card"><div class="cx-head"><b>${IC('layers')} ${inline(d.title || 'Kartu belajar')}</b>${d.difficulty ? `<span class="chip ${diff}">${h(d.difficulty)}</span>` : ''}</div>
      ${d.summary || d.explanation ? `<p>${inline(d.summary || d.explanation)}</p>` : ''}
      ${(d.key_concepts || d.concepts || []).length ? `<div class="cx-sub">Konsep kunci</div><div class="cx-tags">${(d.key_concepts || d.concepts).map(k => `<span class="cx-tag">${inline(k)}</span>`).join('')}</div>` : ''}
      ${(d.examples || []).length ? `<div class="cx-sub">Contoh</div>${list2(d.examples)}` : ''}
      ${(d.related || d.related_topics || []).length ? `<div class="cx-sub">Topik terkait</div><div class="cx-actions">${(d.related || d.related_topics).map((r, k) => `<button class="cx-chip" data-act="cx-related" data-mid="${mid}" data-b="${b}" data-k="${k}">${h(r)}</button>`).join('')}</div>` : ''}
      <div class="cx-actions" style="margin-top:8px"><button class="cx-chip" data-act="cx-card-topic" data-mid="${mid}" data-b="${b}">${IC('plus', 15)} Jadikan topik course</button><button class="cx-chip" data-act="cx-card-quiz" data-mid="${mid}" data-b="${b}">${IC('quiz', 15)} Kuis topik ini</button></div></div>`;
  }

  const PALETTE = ['#38e1ff', '#7b5cff', '#ffc93c', '#3ee08f', '#ff5f7e', '#ff8a3d'];
  function chartComp(d) {
    const labels = (d.labels || []).map(String).slice(0, 24), series = (d.series || (d.data ? [{ name: d.title || '', data: d.data }] : [])).slice(0, 4);
    if (!labels.length || !series.length) return '';
    const type = d.type || 'bar', W = 320, H = 170, P = { l: 34, r: 8, t: 10, b: 28 };
    if (type === 'pie') {
      const vals = series[0].data.map(Number).slice(0, labels.length), tot = vals.reduce((a, b) => a + (b > 0 ? b : 0), 0) || 1;
      let ang = -Math.PI / 2; const R = 62, cx = 80, cy = 85;
      const arcs = vals.map((v, i) => { const a2 = ang + Math.max(0, v) / tot * Math.PI * 2, large = a2 - ang > Math.PI ? 1 : 0; const p = `M${cx} ${cy} L${cx + R * Math.cos(ang)} ${cy + R * Math.sin(ang)} A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(a2)} ${cy + R * Math.sin(a2)}Z`; ang = a2; return `<path d="${p}" fill="${PALETTE[i % 6]}" stroke="var(--bg-2)" stroke-width="2"><title>${h(labels[i])}: ${v}</title></path>`; }).join('');
      return `<div class="cx-chart"><b>${IC('bars')} ${h(d.title || '')}</b><div class="row" style="align-items:center"><svg viewBox="0 0 160 170" width="160">${arcs}</svg><div class="small">${labels.map((l, i) => `<div><i class="lg" style="background:${PALETTE[i % 6]}"></i>${h(l)} — ${vals[i]}${h(d.unit || '')} (${Math.round(vals[i] / tot * 100)}%)</div>`).join('')}</div></div></div>`;
    }
    const all = series.flatMap(s => s.data.map(Number)).filter(isFinite), max = Math.max(1, ...all), min = Math.min(0, ...all);
    const x = i => P.l + (labels.length === 1 ? (W - P.l - P.r) / 2 : i * (W - P.l - P.r) / (labels.length - (type === 'bar' ? 0 : 1))), y = v => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b);
    const grid = [0, .25, .5, .75, 1].map(f => { const v = min + (max - min) * f; return `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--stroke)"/><text x="${P.l - 4}" y="${y(v) + 3}" font-size="8" text-anchor="end" fill="currentColor" opacity=".6">${+v.toFixed(1)}</text>`; }).join('');
    let marks = '';
    if (type === 'bar') {
      const slot = (W - P.l - P.r) / labels.length, bw = Math.max(3, slot * 0.8 / series.length);
      series.forEach((s, k) => s.data.slice(0, labels.length).forEach((v, i) => { const X = P.l + i * slot + slot * 0.1 + k * bw; marks += `<rect x="${X}" y="${Math.min(y(v), y(0))}" width="${bw - 1}" height="${Math.abs(y(v) - y(0))}" rx="2" fill="${PALETTE[k % 6]}"><title>${h(s.name || '')} ${h(labels[i])}: ${v}</title></rect>`; }));
      labels.forEach((l, i) => { if (labels.length <= 12 || i % 2 === 0) marks += `<text x="${P.l + i * slot + slot / 2}" y="${H - 12}" font-size="8" text-anchor="middle" fill="currentColor" opacity=".7">${h(l.slice(0, 8))}</text>`; });
    } else {
      series.forEach((s, k) => { const pts = s.data.slice(0, labels.length).map((v, i) => `${x(i)},${y(v)}`); marks += `<polyline points="${pts.join(' ')}" fill="none" stroke="${PALETTE[k % 6]}" stroke-width="2.5" stroke-linejoin="round"/>` + s.data.slice(0, labels.length).map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${PALETTE[k % 6]}"><title>${h(labels[i])}: ${v}</title></circle>`).join(''); });
      labels.forEach((l, i) => { if (labels.length <= 12 || i % 2 === 0) marks += `<text x="${x(i)}" y="${H - 12}" font-size="8" text-anchor="middle" fill="currentColor" opacity=".7">${h(l.slice(0, 8))}</text>`; });
    }
    return `<div class="cx-chart"><b>${IC('bars')} ${h(d.title || '')}</b><svg viewBox="0 0 ${W} ${H}" class="cx-svg">${grid}${marks}</svg>
      ${series.length > 1 || series[0].name ? `<div class="small">${series.map((s, k) => `<span style="margin-right:10px"><i class="lg" style="background:${PALETTE[k % 6]}"></i>${h(s.name || '')}</span>`).join('')}</div>` : ''}${d.caption ? `<div class="muted small">${inline(d.caption)}</div>` : ''}</div>`;
  }

  function flowComp(d) {
    const nodes = (d.nodes || []).slice(0, 20), edges = (d.edges || []).slice(0, 40);
    if (!nodes.length) return '';
    const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]));
    // Lapisan berdasarkan jarak dari node pertama (BFS)
    const level = new Array(nodes.length).fill(-1); level[0] = 0; const q = [0];
    while (q.length) { const u = q.shift(); edges.filter(e => idx[e.from] === u).forEach(e => { const v = idx[e.to]; if (v != null && level[v] < 0) { level[v] = level[u] + 1; q.push(v); } }); }
    let maxL = Math.max(...level); nodes.forEach((_, i) => { if (level[i] < 0) level[i] = ++maxL; });
    const rows = []; level.forEach((l, i) => (rows[l] = rows[l] || []).push(i));
    const W = 320, rowH = 74, NW = 128, NH = 40, pos = [];
    rows.forEach((r, l) => r.forEach((i, k) => { pos[i] = { x: (W / (r.length + 1)) * (k + 1), y: 26 + l * rowH }; }));
    const H = rows.length * rowH + 10;
    const shape = (n, p) => {
      const t = (n.type || 'process').toLowerCase(), lbl = String(n.label || n.id);
      const words = lbl.split(' '), ln = []; let cur = ''; words.forEach(w => { if ((cur + ' ' + w).trim().length > 18) { ln.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); ln.push(cur);
      const txt = ln.slice(0, 3).map((s, k) => `<text x="${p.x}" y="${p.y + 4 + (k - (Math.min(3, ln.length) - 1) / 2) * 10}" font-size="9" text-anchor="middle" fill="currentColor">${h(s)}</text>`).join('');
      if (t === 'decision') return `<polygon points="${p.x},${p.y - NH / 2 - 4} ${p.x + NW / 2},${p.y} ${p.x},${p.y + NH / 2 + 4} ${p.x - NW / 2},${p.y}" fill="rgba(255,201,60,.15)" stroke="#ffc93c"/>` + txt;
      if (t === 'start' || t === 'end') return `<rect x="${p.x - NW / 2}" y="${p.y - NH / 2}" width="${NW}" height="${NH}" rx="20" fill="rgba(62,224,143,.15)" stroke="#3ee08f"/>` + txt;
      return `<rect x="${p.x - NW / 2}" y="${p.y - NH / 2}" width="${NW}" height="${NH}" rx="8" fill="rgba(123,92,255,.18)" stroke="#9c86ff"/>` + txt;
    };
    const arrows = edges.map(e => { const a = pos[idx[e.from]], b = pos[idx[e.to]]; if (!a || !b) return ''; const up = b.y <= a.y; const y1 = a.y + (up ? 0 : NH / 2), y2 = b.y - (up ? 0 : NH / 2 + 2); const x1 = up ? a.x + NW / 2 : a.x, x2 = up ? b.x + NW / 2 : b.x; const path = up ? `M${x1} ${a.y} C${x1 + 40} ${a.y} ${x2 + 40} ${b.y} ${x2} ${b.y}` : `M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`; return `<path d="${path}" fill="none" stroke="var(--muted)" stroke-width="1.3" marker-end="url(#arr)"/>${e.label ? `<text x="${(x1 + x2) / 2 + 6}" y="${(a.y + b.y) / 2}" font-size="8" fill="var(--cyan)">${h(e.label)}</text>` : ''}`; }).join('');
    return `<div class="cx-chart"><b>${IC('flow')} ${h(d.title || 'Diagram')}</b><svg viewBox="0 0 ${W} ${H}" class="cx-svg flow"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>${arrows}${nodes.map((n, i) => shape(n, pos[i])).join('')}</svg></div>`;
  }

  function stepsComp(d, mid, b, ui) {
    const steps = (d.steps || []).slice(0, 12); if (!steps.length) return '';
    const shown = Math.min(steps.length, (ui && ui.shown) || 1);
    return `<div class="cx-steps"><div class="cx-head"><b>${IC('steps')} ${inline(d.title || 'Langkah penyelesaian')}</b><span class="chip">${shown}/${steps.length}</span></div>
      ${d.problem ? `<div class="cx-problem">${inline(d.problem)}</div>` : ''}
      <ol class="cx-step-list">${steps.slice(0, shown).map((s, i) => `<li class="cx-step"><b>${inline(s.title || 'Langkah ' + (i + 1))}</b><div>${blocks(s.detail || s.text || '')}</div></li>`).join('')}</ol>
      ${shown < steps.length ? `<div class="cx-actions"><button class="cx-chip" data-act="cx-step-next" data-mid="${mid}" data-b="${b}">Langkah berikutnya ${IC('chevR', 14)}</button><button class="cx-chip" data-act="cx-step-all" data-mid="${mid}" data-b="${b}">Tampilkan semua</button></div>`
        : d.answer ? `<div class="cxq-fb ok"><b>Jawaban akhir:</b> ${inline(d.answer)}</div>` : ''}</div>`;
  }

  /** Render isi pesan AI → HTML. ui: state interaktif per blok. */
  function render(text, mid, ui, streaming) {
    const segs = segments(window.Icons ? Icons.strip(text || '') : (text || ''));
    let b = 0, out = '';
    for (const s of segs) {
      if (s.kind === 'md') { out += blocks(s.text); continue; }
      const idx = b++;
      if (s.lang.startsWith('edu-')) {
        if (!s.closed) { out += `<div class="cx-pending">${(L => IC(L[0], 15) + ' ' + L[1])(COMP_LABEL[s.lang] || ['sparkle', 'Menyiapkan'])}<span class="dots"></span></div>`; continue; }
        const d = parseJSONLoose(s.code);
        if (!d) { out += streaming ? '' : `<div class="muted tiny">[komponen tidak dapat ditampilkan]</div>`; continue; }
        const st = ui && ui[idx];
        out += s.lang === 'edu-quiz' ? quizComp(d, mid, idx, st) : s.lang === 'edu-card' ? cardComp(d, mid, idx) : s.lang === 'edu-chart' ? chartComp(d) : s.lang === 'edu-flow' ? flowComp(d) : s.lang === 'edu-steps' ? stepsComp(d, mid, idx, st) : s.lang === 'edu-actions' ? actionsComp(d, mid, idx, st) : '';
      } else out += codeBlock(s, mid, idx, ui && ui[idx]);
    }
    return out;
  }
  /** Data mentah blok ke-b (untuk aksi komponen). */
  function block(text, b) {
    const segs = segments(text || '').filter(s => s.kind === 'code');
    const s = segs[b]; if (!s) return null;
    return s.lang.startsWith('edu-') ? Object.assign({ lang: s.lang }, parseJSONLoose(s.code) || {}) : s;
  }
  /** Teks polos untuk disalin (tanpa JSON komponen). */
  function plain(text) {
    return segments(text || '').map(s => s.kind === 'md' ? s.text : s.lang.startsWith('edu-') ? '' : '```' + s.lang + '\n' + s.code + '\n```').join('').replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------------- Jalankan kode di sandbox ---------------- */
  // iframe sandbox tanpa allow-same-origin → origin opaque: tidak bisa membaca data/API key Kunang.
  // CSP connect-src 'none' → kode tidak bisa mengirim data ke internet.
  function runCode(code, lang, onDone) {
    const id = 'r' + Math.random().toString(36).slice(2);
    const csp = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:;">`;
    const bridge = `<script>(function(){var send=function(t,a){parent.postMessage({__run:'${id}',t:t,m:[].map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')};['log','info','warn','error'].forEach(function(k){console[k]=function(){send(k,arguments)}});window.onerror=function(m,s,l){send('error',[m+' (baris '+l+')']);};})();<\/script>`;
    const doc = lang === 'html' ? csp + bridge + code : `${csp}${bridge}<script>try{${code.replace(/<\/script/gi, '<\\/script')}\n}catch(e){console.error(e.name+': '+e.message)}finally{parent.postMessage({__run:'${id}',t:'done'},'*')}<\/script>`;
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts'); f.className = lang === 'html' ? 'run-frame' : 'run-hidden'; f.srcdoc = doc;
    const logs = [];
    const finish = (note) => { removeEventListener('message', onMsg); clearTimeout(timer); if (lang !== 'html') f.remove(); onDone(logs, note, lang === 'html' ? f : null); };
    const onMsg = e => { if (e.source !== f.contentWindow || !e.data || e.data.__run !== id) return; if (e.data.t === 'done') return finish(); logs.push({ t: e.data.t, m: e.data.m }); if (logs.length > 200) finish('Output dipotong (200 baris).'); };
    addEventListener('message', onMsg);
    const timer = setTimeout(() => finish(lang === 'html' ? null : 'Dihentikan setelah 5 detik.'), lang === 'html' ? 1500 : 5000);
    document.body.appendChild(f);
    return f;
  }

  window.ChatKit = { render, block, plain, highlight, inline, blocks, runCode, loadKatex, set onMathReady(fn) { onMathReady = fn; }, RUNNABLE };
})();
