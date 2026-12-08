/* Kunang — AI Provider Gateway (PRD Dok. 13)
   Bring-your-own-key: permintaan dikirim langsung dari perangkat ke penyedia pilihan pengguna.
   Mendukung: teks, gambar (vision), tool calling (agen Nala), web fetch (Anthropic), video YouTube (Gemini). */
(function () {
  const PROVIDERS = {
    anthropic: { label: 'Anthropic (Claude)', models: ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'], defaultModel: 'claude-opus-5-5', keyHint: 'sk-ant-...', keyUrl: 'https://console.anthropic.com/settings/keys', web: true, video: false },
    openai: { label: 'OpenAI', models: [], defaultModel: '', keyHint: 'sk-...', keyUrl: 'https://platform.openai.com/api-keys', web: false, video: false },
    gemini: { label: 'Google Gemini', models: [], defaultModel: '', keyHint: 'AIza...', keyUrl: 'https://aistudio.google.com/apikey', web: false, video: true },
    openrouter: { label: 'OpenRouter / kompatibel OpenAI', models: [], defaultModel: '', keyHint: 'sk-or-...', keyUrl: 'https://openrouter.ai/keys', baseUrl: 'https://openrouter.ai/api/v1', web: false, video: false },
  };

  class AIError extends Error { constructor(message, kind) { super(message); this.kind = kind || 'error'; } }

  const cfg = () => Store.loadAI();
  const modelOf = c => c.model || PROVIDERS[c.provider].defaultModel;
  const ready = () => { const c = cfg(); return !!(c.apiKey && modelOf(c)); };
  const caps = () => PROVIDERS[cfg().provider] || {};

  function friendly(status, body) {
    const msg = (body && (body.error && (body.error.message || body.error)) || body && body.message) || '';
    if (status === 401 || status === 403) return new AIError('API Key ditolak penyedia (tidak valid atau tidak punya akses ke model ini).', 'auth');
    if (status === 429) return new AIError('Batas pemakaian/kuota penyedia tercapai. Coba lagi nanti atau periksa saldo akun penyedia.', 'rate');
    if (status === 404) return new AIError('Model tidak ditemukan. Periksa nama model di pengaturan AI.', 'model');
    if (status === 400 || status === 413) return new AIError('Permintaan ditolak penyedia: ' + String(msg).slice(0, 200), 'bad');
    if (status >= 500) return new AIError('Server penyedia AI sedang bermasalah (' + status + '). Coba lagi sebentar lagi.', 'server');
    return new AIError('Galat AI (' + status + '): ' + String(msg).slice(0, 200), 'error');
  }
  async function post(url, headers, body) {
    let res;
    try { res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) }); }
    catch (e) { throw new AIError('Tidak dapat terhubung ke penyedia AI. Periksa koneksi internet.', 'network'); }
    let json = null; try { json = await res.json(); } catch (e) { /* abaikan */ }
    if (!res.ok) throw friendly(res.status, json);
    return json;
  }

  /* Format pesan internal:
     { role: 'user'|'assistant', content: string | Part[] }
     Part = {type:'text', text} | {type:'image', mediaType, data(base64)} | {type:'video', url} */
  const asParts = c => typeof c === 'string' ? [{ type: 'text', text: c }] : c;

  /* ------------------------- Anthropic ------------------------- */
  function anthHeaders(c, beta) {
    const h = { 'content-type': 'application/json', 'x-api-key': c.apiKey, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
    if (beta) h['anthropic-beta'] = beta;
    return h;
  }
  const anthMsg = m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : asParts(m.content).map(p =>
    p.type === 'image' ? { type: 'image', source: { type: 'base64', media_type: p.mediaType, data: p.data } }
      : p.type === 'video' ? { type: 'text', text: '[Video: ' + p.url + ']' } : { type: 'text', text: p.text }) });

  async function anthCall(c, body) {
    try {
      // Fallback server-side bila model menolak (refusal), dirutekan otomatis per kategori.
      return await post('https://api.anthropic.com/v1/messages', anthHeaders(c, 'server-side-fallback-2026-07-01'), Object.assign({ fallbacks: 'default' }, body));
    } catch (e) {
      // 'bad' = parameter fallback ditolak; 'network' = header beta mungkin diblokir CORS.
      if (e.kind !== 'bad' && e.kind !== 'network') throw e;
      return post('https://api.anthropic.com/v1/messages', anthHeaders(c), body);
    }
  }

  async function anthLoop(c, { system, messages, maxTokens, tools, serverTools, onToolCall, maxSteps }) {
    const msgs = messages.map(anthMsg);
    const apiTools = (tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.parameters })).concat(serverTools || []);
    for (let step = 0; step < (maxSteps || 6); step++) {
      const body = { model: modelOf(c), max_tokens: maxTokens || 16000, system, messages: msgs };
      if (apiTools.length) body.tools = apiTools;
      const json = await anthCall(c, body);
      if (json.stop_reason === 'refusal') throw new AIError('AI menolak permintaan ini. Coba ubah kalimatnya.', 'refusal');
      if (json.stop_reason === 'pause_turn') { msgs.push({ role: 'assistant', content: json.content }); continue; }
      if (json.stop_reason === 'tool_use' && onToolCall) {
        msgs.push({ role: 'assistant', content: json.content }); // kirim balik apa adanya (termasuk blok thinking)
        const results = [];
        for (const b of json.content.filter(b => b.type === 'tool_use')) {
          const out = await safeTool(onToolCall, b.name, b.input || {});
          results.push({ type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(out.result), is_error: !out.ok });
        }
        msgs.push({ role: 'user', content: results });
        continue;
      }
      const text = (json.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
      if (!text && json.stop_reason === 'max_tokens') throw new AIError('Jawaban AI terpotong (batas token).', 'truncated');
      return text;
    }
    throw new AIError('AI berhenti setelah terlalu banyak langkah.', 'steps');
  }

  /* --------------------- OpenAI-compatible --------------------- */
  const oaiMsg = m => ({ role: m.role, content: typeof m.content === 'string' ? m.content : asParts(m.content).map(p =>
    p.type === 'image' ? { type: 'image_url', image_url: { url: 'data:' + p.mediaType + ';base64,' + p.data } }
      : { type: 'text', text: p.type === 'video' ? '[Video: ' + p.url + ']' : p.text }) });

  async function oaiLoop(c, { system, messages, maxTokens, tools, onToolCall, maxSteps }) {
    const base = (c.baseUrl || PROVIDERS[c.provider].baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const msgs = [{ role: 'system', content: system }].concat(messages.map(oaiMsg));
    for (let step = 0; step < (maxSteps || 6); step++) {
      const body = { model: modelOf(c), max_completion_tokens: maxTokens || 8000, messages: msgs };
      if (tools && tools.length) body.tools = tools.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }));
      const json = await post(base + '/chat/completions', { 'content-type': 'application/json', authorization: 'Bearer ' + c.apiKey }, body);
      const msg = json.choices && json.choices[0] && json.choices[0].message;
      if (!msg) throw new AIError('AI tidak memberi jawaban.', 'empty');
      if (msg.tool_calls && msg.tool_calls.length && onToolCall) {
        msgs.push(msg);
        for (const tc of msg.tool_calls) {
          let args = {}; try { args = JSON.parse(tc.function.arguments || '{}'); } catch (e) { /* argumen rusak */ }
          const out = await safeTool(onToolCall, tc.function.name, args);
          msgs.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(out.result) });
        }
        continue;
      }
      return msg.content || '';
    }
    throw new AIError('AI berhenti setelah terlalu banyak langkah.', 'steps');
  }

  /* --------------------------- Gemini -------------------------- */
  const gemParts = content => asParts(content).map(p =>
    p.type === 'image' ? { inline_data: { mime_type: p.mediaType, data: p.data } }
      : p.type === 'video' ? { file_data: { file_uri: p.url } } : { text: p.text });

  async function gemLoop(c, { system, messages, maxTokens, tools, onToolCall, maxSteps }) {
    const contents = messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: gemParts(m.content) }));
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelOf(c)) + ':generateContent';
    for (let step = 0; step < (maxSteps || 6); step++) {
      const body = { systemInstruction: { parts: [{ text: system }] }, contents, generationConfig: { maxOutputTokens: maxTokens || 8000 } };
      if (tools && tools.length) body.tools = [{ functionDeclarations: tools.map(t => ({ name: t.name, description: t.description, parameters: t.parameters })) }];
      const json = await post(url, { 'content-type': 'application/json', 'x-goog-api-key': c.apiKey }, body);
      const cand = json.candidates && json.candidates[0];
      if (!cand || !cand.content) throw new AIError('AI tidak memberi jawaban (mungkin diblokir filter keamanan penyedia).', 'refusal');
      const calls = (cand.content.parts || []).filter(p => p.functionCall);
      if (calls.length && onToolCall) {
        contents.push(cand.content);
        const parts = [];
        for (const p of calls) { const out = await safeTool(onToolCall, p.functionCall.name, p.functionCall.args || {}); parts.push({ functionResponse: { name: p.functionCall.name, response: { result: out.result } } }); }
        contents.push({ role: 'user', parts });
        continue;
      }
      return (cand.content.parts || []).map(p => p.text || '').join('');
    }
    throw new AIError('AI berhenti setelah terlalu banyak langkah.', 'steps');
  }

  async function safeTool(fn, name, input) {
    try { return { ok: true, result: await fn(name, input) }; }
    catch (e) { return { ok: false, result: { error: String(e && e.message || e) } }; }
  }

  function run(opts) {
    const c = cfg();
    if (!c.apiKey) throw new AIError('AI belum aktif. Masukkan API Key di Profil → Pengaturan AI.', 'nokey');
    if (!modelOf(c)) throw new AIError('Nama model belum diisi di Pengaturan AI.', 'model');
    const o = Object.assign({ system: '', messages: [] }, opts);
    return c.provider === 'anthropic' ? anthLoop(c, o) : c.provider === 'gemini' ? gemLoop(c, o) : oaiLoop(c, o);
  }

  /** Teks biasa (boleh berisi gambar/video). */
  async function chat(opts) { return run(opts); }

  /** Agen: model boleh memanggil tool aplikasi. onToolCall(name, input) → hasil (objek JSON). */
  async function agent(opts) { return run(Object.assign({ maxSteps: 8 }, opts)); }

  /** Minta keluaran JSON dan parse dengan toleran. */
  async function json(opts) {
    const system = (opts.system || '') + '\n\nBalas HANYA dengan JSON valid sesuai skema yang diminta, tanpa teks lain dan tanpa blok kode.';
    return parseJSON(await run(Object.assign({}, opts, { system })));
  }
  function parseJSON(text) {
    const t = String(text || '').replace(/```(?:json)?/gi, '').trim();
    try { return JSON.parse(t); } catch (e) { /* ekstrak */ }
    const first = Math.min(...['{', '['].map(ch => { const i = t.indexOf(ch); return i < 0 ? Infinity : i; }));
    const last = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
    if (first !== Infinity && last > first) { try { return JSON.parse(t.slice(first, last + 1)); } catch (e) { /* lanjut */ } }
    throw new AIError('Format jawaban AI tidak dapat dibaca. Coba lagi.', 'parse');
  }

  /** Baca halaman web lewat tool web_fetch milik Anthropic (dijalankan di server Anthropic). */
  async function readWeb(url, instruction) {
    const c = cfg();
    if (c.provider !== 'anthropic') throw new AIError('Membaca website lewat AI saat ini hanya tersedia untuk penyedia Anthropic (Claude).', 'unsupported');
    return run({
      system: 'Kamu membantu mengimpor materi belajar. Ambil isi halaman dengan web_fetch, lalu tulis ulang isi utamanya dalam bahasa aslinya: judul, poin penting, definisi, rumus, contoh. Abaikan menu, iklan, dan footer. Jangan menambah fakta yang tidak ada di halaman.',
      messages: [{ role: 'user', content: (instruction || 'Ambil isi utama halaman ini sebagai materi belajar:') + '\n' + url }],
      serverTools: [{ type: 'web_fetch_20260209', name: 'web_fetch', max_uses: 3 }],
      maxSteps: 6,
    });
  }

  /** Pahami video YouTube (Gemini menerima URL YouTube secara langsung). */
  async function readVideo(url) {
    const c = cfg();
    if (c.provider !== 'gemini') throw new AIError('Meringkas isi video YouTube langsung saat ini hanya didukung penyedia Google Gemini. Alternatif: tempel transkrip video.', 'unsupported');
    return run({
      system: 'Kamu membantu mengimpor materi belajar dari video. Tulis ringkasan isi video secara terstruktur: topik, poin penting dengan perkiraan waktu (mm:ss), definisi, rumus, dan contoh. Jangan menambah fakta di luar video.',
      messages: [{ role: 'user', content: [{ type: 'video', url }, { type: 'text', text: 'Ringkas video ini sebagai materi belajar.' }] }],
    });
  }

  /* ===================== STREAMING (chat) =====================
     stream({ system, messages, tools, onToolCall, onText(delta, full), onStatus(text), signal, maxTokens })
     → teks lengkap. Stop: abort signal → AIError kind 'aborted' (teks parsial ada di err.partial). */
  async function* sse(res, signal) {
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = '';
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let i;
        while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
          const chunk = buf.slice(0, i); buf = buf.slice(i).replace(/^\r?\n\r?\n/, '');
          const data = chunk.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n');
          if (!data || data === '[DONE]') continue;
          try { yield JSON.parse(data); } catch (e) { /* potongan tidak lengkap diabaikan */ }
        }
      }
    } catch (e) {
      if (signal && signal.aborted) throw new AIError('Dihentikan.', 'aborted');
      throw new AIError('Koneksi terputus saat AI sedang menjawab.', 'network');
    }
  }
  async function openStream(url, headers, body, signal) {
    let res;
    try { res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal }); }
    catch (e) { if (signal && signal.aborted) throw new AIError('Dihentikan.', 'aborted'); throw new AIError('Tidak dapat terhubung ke penyedia AI. Periksa koneksi internet.', 'network'); }
    if (!res.ok) { let j = null; try { j = await res.json(); } catch (e) { /* */ } throw friendly(res.status, j); }
    return res;
  }
  function parseToolInput(raw) {
    if (!raw) return { ok: true, value: {} };
    try { const v = JSON.parse(raw); return v && typeof v === 'object' ? { ok: true, value: v } : { ok: false }; } catch (e) { return { ok: false }; }
  }

  async function anthStream(c, o, emit) {
    const msgs = o.messages.map(anthMsg);
    // eager_input_streaming: input tool dialirkan langsung; validasi JSON dilakukan di sini.
    const apiTools = (o.tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.parameters, eager_input_streaming: true }));
    for (let step = 0; step < (o.maxSteps || 8); step++) {
      const body = { model: modelOf(c), max_tokens: o.maxTokens || 64000, system: o.system, messages: msgs, stream: true };
      if (apiTools.length) body.tools = apiTools;
      let res;
      try { res = await openStream('https://api.anthropic.com/v1/messages', anthHeaders(c, 'server-side-fallback-2026-07-01'), Object.assign({ fallbacks: 'default' }, body), o.signal); }
      catch (e) { if (e.kind !== 'bad' && e.kind !== 'network') throw e; res = await openStream('https://api.anthropic.com/v1/messages', anthHeaders(c), body, o.signal); }
      const blocks = []; let stop = null;
      for await (const ev of sse(res, o.signal)) {
        if (ev.type === 'content_block_start') { const b = Object.assign({}, ev.content_block); if (b.type === 'tool_use') { b._raw = ''; b.input = {}; } if (b.type === 'text') b.text = b.text || ''; blocks[ev.index] = b; }
        else if (ev.type === 'content_block_delta') {
          const b = blocks[ev.index], d = ev.delta; if (!b) continue;
          if (d.type === 'text_delta') { b.text += d.text; emit(d.text); }
          else if (d.type === 'input_json_delta') b._raw += d.partial_json;
          else if (d.type === 'thinking_delta') b.thinking = (b.thinking || '') + d.thinking;
          else if (d.type === 'signature_delta') b.signature = (b.signature || '') + d.signature;
        } else if (ev.type === 'message_delta' && ev.delta) stop = ev.delta.stop_reason || stop;
        else if (ev.type === 'error') throw new AIError('Galat dari penyedia: ' + ((ev.error && ev.error.message) || 'tidak diketahui'), ev.error && ev.error.type === 'overloaded_error' ? 'server' : 'error');
      }
      if (stop === 'refusal') throw new AIError('AI menolak permintaan ini. Coba ubah kalimatnya.', 'refusal');
      const content = blocks.filter(Boolean).map(b => { const x = Object.assign({}, b); if (x.type === 'tool_use') { const p = parseToolInput(x._raw); x.input = p.ok ? p.value : {}; x._bad = !p.ok; } delete x._raw; return x; });
      if (stop === 'pause_turn') { msgs.push({ role: 'assistant', content: content.map(x => { const y = Object.assign({}, x); delete y._bad; return y; }) }); continue; }
      if (stop === 'tool_use' && o.onToolCall) {
        msgs.push({ role: 'assistant', content: content.map(x => { const y = Object.assign({}, x); delete y._bad; return y; }) });
        const results = [];
        for (const b of content.filter(b => b.type === 'tool_use')) {
          if (b._bad) { results.push({ type: 'tool_result', tool_use_id: b.id, content: 'INVALID_JSON: argumen tool tidak lengkap/tidak valid. Kirim ulang panggilan dengan JSON yang benar.', is_error: true }); continue; }
          o.onStatus && o.onStatus(b.name);
          const out = await safeTool(o.onToolCall, b.name, b.input);
          results.push({ type: 'tool_result', tool_use_id: b.id, content: JSON.stringify(out.result), is_error: !out.ok });
        }
        msgs.push({ role: 'user', content: results });
        continue;
      }
      if (stop === 'max_tokens') emit('\n\n_(Jawaban terpotong karena batas panjang.)_');
      return;
    }
  }

  async function oaiStream(c, o, emit) {
    const base = (c.baseUrl || PROVIDERS[c.provider].baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const msgs = [{ role: 'system', content: o.system }].concat(o.messages.map(oaiMsg));
    for (let step = 0; step < (o.maxSteps || 8); step++) {
      const body = { model: modelOf(c), max_completion_tokens: o.maxTokens || 16000, messages: msgs, stream: true };
      if (o.tools && o.tools.length) body.tools = o.tools.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }));
      const res = await openStream(base + '/chat/completions', { 'content-type': 'application/json', authorization: 'Bearer ' + c.apiKey }, body, o.signal);
      let text = '', calls = [], finish = null;
      for await (const ev of sse(res, o.signal)) {
        if (ev.error) throw new AIError('Galat dari penyedia: ' + (ev.error.message || ''), 'error');
        const ch = ev.choices && ev.choices[0]; if (!ch) continue;
        const d = ch.delta || {};
        if (d.content) { text += d.content; emit(d.content); }
        (d.tool_calls || []).forEach(tc => { const k = tc.index || 0; calls[k] = calls[k] || { id: '', type: 'function', function: { name: '', arguments: '' } }; if (tc.id) calls[k].id = tc.id; if (tc.function) { if (tc.function.name) calls[k].function.name += tc.function.name; if (tc.function.arguments) calls[k].function.arguments += tc.function.arguments; } });
        if (ch.finish_reason) finish = ch.finish_reason;
      }
      calls = calls.filter(Boolean);
      if (calls.length && o.onToolCall) {
        msgs.push({ role: 'assistant', content: text || null, tool_calls: calls });
        for (const tc of calls) {
          const p = parseToolInput(tc.function.arguments);
          o.onStatus && o.onStatus(tc.function.name);
          const out = p.ok ? await safeTool(o.onToolCall, tc.function.name, p.value) : { ok: false, result: { error: 'INVALID_JSON' } };
          msgs.push({ role: 'tool', tool_call_id: tc.id, content: JSON.stringify(out.result) });
        }
        continue;
      }
      if (finish === 'length') emit('\n\n_(Jawaban terpotong karena batas panjang.)_');
      return;
    }
  }

  async function gemStream(c, o, emit) {
    const contents = o.messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: gemParts(m.content) }));
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(modelOf(c)) + ':streamGenerateContent?alt=sse';
    for (let step = 0; step < (o.maxSteps || 8); step++) {
      const body = { systemInstruction: { parts: [{ text: o.system }] }, contents, generationConfig: { maxOutputTokens: o.maxTokens || 16000 } };
      if (o.tools && o.tools.length) body.tools = [{ functionDeclarations: o.tools.map(t => ({ name: t.name, description: t.description, parameters: t.parameters })) }];
      const res = await openStream(url, { 'content-type': 'application/json', 'x-goog-api-key': c.apiKey }, body, o.signal);
      let text = '', calls = [], blocked = null;
      for await (const ev of sse(res, o.signal)) {
        const cand = ev.candidates && ev.candidates[0];
        if (!cand) { if (ev.promptFeedback && ev.promptFeedback.blockReason) blocked = ev.promptFeedback.blockReason; continue; }
        for (const p of (cand.content && cand.content.parts) || []) {
          if (p.functionCall) calls.push(p); // simpan apa adanya (termasuk thoughtSignature)
          else if (p.text && !p.thought) { text += p.text; emit(p.text); }
        }
      }
      if (blocked) throw new AIError('AI tidak memberi jawaban (diblokir filter keamanan penyedia).', 'refusal');
      if (calls.length && o.onToolCall) {
        contents.push({ role: 'model', parts: (text ? [{ text }] : []).concat(calls) });
        const parts = [];
        for (const p of calls) { o.onStatus && o.onStatus(p.functionCall.name); const out = await safeTool(o.onToolCall, p.functionCall.name, p.functionCall.args || {}); parts.push({ functionResponse: { name: p.functionCall.name, response: { result: out.result } } }); }
        contents.push({ role: 'user', parts });
        continue;
      }
      return;
    }
  }

  async function stream(opts) {
    const c = cfg();
    if (!c.apiKey) throw new AIError('AI belum aktif. Masukkan API Key di Profil → Pengaturan AI.', 'nokey');
    if (!modelOf(c)) throw new AIError('Nama model belum diisi di Pengaturan AI.', 'model');
    const o = Object.assign({ system: '', messages: [] }, opts);
    let full = '';
    const emit = d => { full += d; o.onText && o.onText(d, full); };
    try {
      if (c.provider === 'anthropic') await anthStream(c, o, emit);
      else if (c.provider === 'gemini') await gemStream(c, o, emit);
      else await oaiStream(c, o, emit);
    } catch (e) {
      const err = e instanceof AIError ? e : new AIError(String(e && e.message || e), (o.signal && o.signal.aborted) ? 'aborted' : 'error');
      if (o.signal && o.signal.aborted) err.kind = 'aborted';
      err.partial = full; throw err;
    }
    return full;
  }

  async function test() { return (await run({ system: 'Kamu adalah pengecek koneksi.', messages: [{ role: 'user', content: 'Balas dengan satu kata: OK' }], maxTokens: 2000 })).trim(); }

  window.AI = { PROVIDERS, AIError, chat, agent, stream, json, test, ready, cfg, modelOf, caps, readWeb, readVideo, parseJSON };
})();
