/* Kunang — Importir materi: YouTube, website, PDF, PowerPoint, Word, Excel, teks, gambar.
   Ekstraksi teks berjalan di perangkat. Pustaka PDF/ZIP dimuat dari CDN hanya saat dibutuhkan. */
(function () {
  const LIB = {
    pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    pdfWorker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
    zip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  };
  const MAX_STORE = 150000; // karakter per materi yang disimpan di perangkat (batas penyimpanan browser)
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('Gagal memuat pustaka pembaca file. Periksa koneksi internet.')); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }

  const KINDS = {
    pdf: { ic: 'filePdf', tone: 'pink', label: 'PDF' }, pptx: { ic: 'slides', tone: 'orange', label: 'PowerPoint' }, docx: { ic: 'fileText', tone: 'blue', label: 'Word' },
    xlsx: { ic: 'sheet', tone: 'green', label: 'Excel' }, text: { ic: 'note', tone: 'gold', label: 'Catatan' }, file: { ic: 'file', tone: 'violet', label: 'Teks' },
    image: { ic: 'image', tone: 'cyan', label: 'Gambar' }, youtube: { ic: 'video', tone: 'pink', label: 'YouTube' }, web: { ic: 'globe', tone: 'blue', label: 'Website' }, link: { ic: 'link', tone: 'violet', label: 'Tautan' },
    ai: { ic: 'sparkle', tone: 'gold', label: 'Materi AI' },
  };

  const ytId = url => { const m = String(url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/); return m ? m[1] : null; };
  const clean = s => String(s || '').replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  function cap(text) {
    const t = clean(text);
    return t.length > MAX_STORE ? { content: t.slice(0, MAX_STORE), truncated: t.length } : { content: t, truncated: 0 };
  }
  const xmlText = (xml, tag) => { const doc = new DOMParser().parseFromString(xml, 'application/xml'); return [...doc.getElementsByTagName(tag)].map(n => n.textContent); };
  function toB64(buf) { let s = ''; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }

  /* ---------------- PDF ---------------- */
  async function readPdf(file, onProgress) {
    await loadScript(LIB.pdf);
    const pdfjs = window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = LIB.pdfWorker;
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i), tc = await page.getTextContent();
      let line = '', out = [], lastY = null;
      for (const it of tc.items) { const y = it.transform && it.transform[5]; if (lastY != null && Math.abs(y - lastY) > 4) { out.push(line); line = ''; } line += it.str + (it.hasEOL ? '\n' : ' '); lastY = y; }
      out.push(line);
      pages.push('--- Halaman ' + i + ' ---\n' + out.join('\n'));
      onProgress && onProgress('Membaca halaman ' + i + '/' + doc.numPages);
    }
    const text = pages.join('\n\n');
    const letters = text.replace(/--- Halaman \d+ ---|\s/g, '').length;
    let scanned = null;
    if (letters < doc.numPages * 40) scanned = { doc, pages: doc.numPages }; // kemungkinan PDF hasil scan
    return { text, meta: { pages: doc.numPages }, scanned };
  }
  /** Render beberapa halaman PDF hasil scan menjadi gambar untuk dibaca AI (OCR via vision). */
  async function pdfPagesToImages(doc, max) {
    const imgs = [];
    for (let i = 1; i <= Math.min(doc.numPages, max); i++) {
      const page = await doc.getPage(i), vp = page.getViewport({ scale: 1.4 });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
      await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      imgs.push({ type: 'image', mediaType: 'image/jpeg', data: cv.toDataURL('image/jpeg', 0.75).split(',')[1] });
    }
    return imgs;
  }

  /* ---------------- Office (ZIP + XML) ---------------- */
  async function readPptx(file) {
    await loadScript(LIB.zip);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const slides = Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
    const out = [];
    for (const [i, name] of slides.entries()) {
      const texts = xmlText(await zip.file(name).async('string'), 'a:t');
      const noteName = name.replace('slides/slide', 'notesSlides/notesSlide');
      const notes = zip.file(noteName) ? xmlText(await zip.file(noteName).async('string'), 'a:t').filter(t => !/^\d+$/.test(t)) : [];
      out.push('--- Slide ' + (i + 1) + ' ---\n' + texts.join('\n') + (notes.length ? '\n[Catatan pembicara] ' + notes.join(' ') : ''));
    }
    return { text: out.join('\n\n'), meta: { slides: slides.length } };
  }
  async function readDocx(file) {
    await loadScript(LIB.zip);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const xml = await zip.file('word/document.xml').async('string');
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    const paras = [...doc.getElementsByTagName('w:p')].map(p => [...p.getElementsByTagName('w:t')].map(t => t.textContent).join(''));
    return { text: paras.filter(Boolean).join('\n'), meta: { paragraphs: paras.length } };
  }
  async function readXlsx(file) {
    await loadScript(LIB.zip);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
    const shared = zip.file('xl/sharedStrings.xml') ? [...new DOMParser().parseFromString(await zip.file('xl/sharedStrings.xml').async('string'), 'application/xml').getElementsByTagName('si')].map(si => si.textContent) : [];
    const sheets = Object.keys(zip.files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort();
    const out = [];
    for (const name of sheets) {
      const doc = new DOMParser().parseFromString(await zip.file(name).async('string'), 'application/xml');
      const rows = [...doc.getElementsByTagName('row')].map(r => [...r.getElementsByTagName('c')].map(c => { const v = c.getElementsByTagName('v')[0], is = c.getElementsByTagName('is')[0]; const val = is ? is.textContent : v ? v.textContent : ''; return c.getAttribute('t') === 's' ? shared[Number(val)] || '' : val; }).join(' | '));
      out.push('--- ' + name.split('/').pop().replace('.xml', '') + ' ---\n' + rows.join('\n'));
    }
    return { text: out.join('\n\n'), meta: { sheets: sheets.length } };
  }

  /* ---------------- Gambar → teks via AI vision ---------------- */
  async function shrinkImage(file, maxSide) {
    const img = await createImageBitmap(file);
    const s = Math.min(1, maxSide / Math.max(img.width, img.height));
    const cv = document.createElement('canvas'); cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    return { data: cv.toDataURL('image/jpeg', 0.8).split(',')[1], thumb: (() => { const t = document.createElement('canvas'), k = 200 / Math.max(cv.width, cv.height); t.width = cv.width * k; t.height = cv.height * k; t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', 0.6); })() };
  }
  async function visionToText(images, what) {
    return AI.chat({
      system: 'Kamu membantu mengimpor materi belajar dari gambar. Salin semua teks yang terbaca (rumus ditulis jelas), lalu jelaskan diagram/gambar penting secara singkat. Jika ada bagian yang tidak terbaca, tulis [tidak terbaca]. Jangan menambah fakta.',
      messages: [{ role: 'user', content: images.concat([{ type: 'text', text: 'Ubah ' + what + ' ini menjadi teks materi belajar.' }]) }],
    });
  }

  /* ---------------- File (deteksi otomatis) ---------------- */
  async function fromFile(file, opts) {
    const name = file.name, ext = (name.split('.').pop() || '').toLowerCase(), p = opts && opts.onProgress;
    if (file.size > 50e6) throw new Error('File terlalu besar (maks 50 MB).');
    let r, type;
    if (ext === 'pdf' || file.type === 'application/pdf') {
      type = 'pdf'; p && p('Membaca PDF…'); r = await readPdf(file, p);
      if (r.scanned) {
        if (!AI.ready()) throw new Error('PDF ini tampaknya hasil scan (tanpa teks). Aktifkan AI agar halaman bisa dibaca sebagai gambar.');
        const n = Math.min(r.scanned.pages, 8);
        p && p('PDF hasil scan: AI membaca ' + n + ' halaman pertama…');
        r.text = await visionToText(await pdfPagesToImages(r.scanned.doc, n), 'halaman PDF');
        r.meta.ocrPages = n;
      }
    } else if (ext === 'pptx') { type = 'pptx'; p && p('Membaca slide…'); r = await readPptx(file); }
    else if (ext === 'docx') { type = 'docx'; p && p('Membaca dokumen…'); r = await readDocx(file); }
    else if (ext === 'xlsx') { type = 'xlsx'; p && p('Membaca spreadsheet…'); r = await readXlsx(file); }
    else if (['ppt', 'doc', 'xls'].includes(ext)) throw new Error('Format .' + ext + ' (Office lama) belum bisa dibaca. Simpan ulang sebagai .' + ext + 'x atau PDF.');
    else if (/^image\//.test(file.type) || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'heic'].includes(ext)) {
      type = 'image';
      if (!AI.ready()) throw new Error('Membaca gambar butuh AI. Aktifkan API Key dulu.');
      p && p('AI membaca gambar…');
      const im = await shrinkImage(file, 1600);
      r = { text: await visionToText([{ type: 'image', mediaType: 'image/jpeg', data: im.data }], 'gambar'), meta: {}, thumb: im.thumb };
    } else if (['txt', 'md', 'csv', 'json', 'tsv', 'log', 'tex', 'py', 'js', 'java', 'c', 'cpp', 'html', 'htm', 'xml', 'srt', 'vtt'].includes(ext) || /^text\//.test(file.type)) {
      type = 'file'; let t = await file.text();
      if (['html', 'htm'].includes(ext)) t = htmlToText(t).text;
      if (['srt', 'vtt'].includes(ext)) t = t.replace(/^\d+\s*$/gm, '').replace(/[\d:.,]+ --> [\d:.,]+.*$/gm, '').replace(/^WEBVTT.*$/m, '');
      r = { text: t, meta: {} };
    } else throw new Error('Format .' + ext + ' belum didukung. Coba PDF, PPTX, DOCX, XLSX, gambar, atau file teks.');
    if (!clean(r.text)) throw new Error('Tidak ada teks yang bisa dibaca dari file ini.');
    const c = cap(r.text);
    return { type, title: name.replace(/\.[^.]+$/, ''), fileName: name, content: c.content, truncated: c.truncated, meta: Object.assign({ size: file.size }, r.meta), thumb: r.thumb };
  }

  /* ---------------- Website ---------------- */
  function htmlToText(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,noscript,nav,footer,header,aside,form,iframe,svg').forEach(n => n.remove());
    const main = doc.querySelector('article, main, [role=main]') || doc.body;
    const title = (doc.querySelector('meta[property="og:title"]') || {}).content || doc.title || '';
    const blocks = [...main.querySelectorAll('h1,h2,h3,h4,p,li,pre,blockquote,td')].map(n => (/^H\d/.test(n.tagName) ? '\n## ' : n.tagName === 'LI' ? '- ' : '') + n.textContent.replace(/\s+/g, ' ').trim()).filter(s => s.replace(/[-# ]/g, '').length > 1);
    return { title: title.trim(), text: blocks.length ? blocks.join('\n') : main.textContent };
  }
  async function fromWeb(url, opts) {
    const p = opts && opts.onProgress;
    let title = '', text = '', via = 'langsung';
    try {
      p && p('Mengambil halaman…');
      let html;
      if (window.Native && Native.isNative) html = await Native.fetchText(url); // APK: tanpa batasan CORS
      else { const res = await fetch(url, { mode: 'cors' }); if (!res.ok) throw new Error('HTTP ' + res.status); html = await res.text(); }
      const r = htmlToText(html); title = r.title; text = r.text;
    } catch (e) {
      // Kebanyakan situs memblokir pembacaan langsung dari browser (CORS).
      if (AI.ready() && AI.caps().web) { p && p('Situs memblokir akses langsung — AI membaca halaman…'); text = await AI.readWeb(url); via = 'AI web fetch'; }
      else throw new Error('Situs ini tidak mengizinkan dibaca langsung dari browser. Pakai AI Anthropic (bisa membaca website), atau salin-tempel isi halaman ke kolom catatan.');
    }
    if (!clean(text)) throw new Error('Isi halaman kosong atau tidak terbaca.');
    const c = cap(text);
    return { type: 'web', url, title: title || new URL(url).hostname, content: c.content, truncated: c.truncated, meta: { via, host: new URL(url).hostname } };
  }

  /* ---------------- YouTube ---------------- */
  async function fromYouTube(url, opts) {
    const id = ytId(url); if (!id) throw new Error('Bukan tautan YouTube yang valid.');
    const p = opts && opts.onProgress;
    let title = 'Video YouTube', author = '';
    try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + id)); if (r.ok) { const j = await r.json(); title = j.title; author = j.author_name; } } catch (e) { /* judul opsional */ }
    let content = clean(opts && opts.transcript), via = content ? 'transkrip' : '';
    if (!content && opts && opts.useAI && AI.ready()) {
      if (AI.caps().video) { p && p('AI menonton & meringkas video…'); content = await AI.readVideo('https://www.youtube.com/watch?v=' + id); via = 'AI (isi video)'; }
      else if (AI.caps().web) { p && p('AI membaca halaman video (judul & deskripsi)…'); content = await AI.readWeb('https://www.youtube.com/watch?v=' + id, 'Ambil judul dan deskripsi video ini (bukan isi videonya):'); via = 'AI (deskripsi saja)'; }
    }
    const c = cap(content);
    return { type: 'youtube', url: 'https://www.youtube.com/watch?v=' + id, title, content: c.content, truncated: c.truncated, meta: { author, via, videoId: id }, thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' };
  }

  /** Ringkasan & poin kunci untuk konteks AI yang lebih hemat. */
  async function summarize(mat) {
    return AI.chat({
      system: 'Kamu merangkum materi belajar. Tulis: 1) ringkasan 3-5 kalimat, 2) poin kunci (bullet), 3) istilah penting + definisi singkat. Hanya dari teks yang diberikan.',
      messages: [{ role: 'user', content: 'Judul: ' + mat.title + '\n\n' + mat.content.slice(0, 60000) }],
      maxTokens: 6000,
    });
  }

  window.Materials = { KINDS, fromFile, fromWeb, fromYouTube, summarize, ytId, MAX_STORE };
})();
