import './api.js';
import * as pdfjs from './lib/pdfjs/build/pdf.min.mjs';
globalThis.pdfjsLib = pdfjs; const V = await import('./lib/pdfjs/web/pdf_viewer.mjs');
const lib = (p) => new URL(`./lib/pdfjs/${p}`, import.meta.url).href; pdfjs.GlobalWorkerOptions.workerSrc = lib('build/pdf.worker.min.mjs');
const $ = (id) => document.getElementById(id), api = window.api, el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };
let doc = null, file = null, busy = false, view = 'pdf', pdf = null, target = null;

/* ---------- 형식 그림 ---------- */
const COL = { hwp: 'hwp', hwpx: 'hwp', hwt: 'hwp', hml: 'hwp', doc: 'doc', docx: 'doc', docm: 'doc', odt: 'doc', rtf: 'doc', xls: 'xls', xlsx: 'xls', xlsm: 'xls', cell: 'xls', ods: 'xls', csv: 'xls', ppt: 'ppt', pptx: 'ppt', pps: 'ppt', ppsx: 'ppt', show: 'ppt', odp: 'ppt', pdf: 'pdf', png: 'img', jpg: 'img', jpeg: 'img', gif: 'img', bmp: 'img', webp: 'img' };
const icon = (ext, h = 40) => { const t = (ext || '?').slice(0, 5), s = document.createElement('span'); s.innerHTML = `<svg class="fi" width="${h * 0.84}" height="${h}" viewBox="0 0 42 50" aria-hidden="true"><path d="M5 2.500h21.500L38.500 14v30a3.500 3.500 0 0 1-3.500 3.500H5A3.500 3.500 0 0 1 1.500 44V6A3.500 3.500 0 0 1 5 2.500Z" fill="light-dark(#fff,#f4f4f2)" stroke="#00000030" stroke-width="1.300"/><path d="M26.500 2.500V11a3 3 0 0 0 3 3h9Z" fill="#dcdcd8" stroke="#00000030" stroke-width="1.300"/><path d="M1.500 23.500h37V39h-37Z" fill="var(--${COL[ext] || 'etc'})" stroke="none"/><text x="20" y="35.200" text-anchor="middle" fill="#fff" font-size="${t.length > 4 ? 10 : 11.500}"></text></svg>`; s.querySelector('text').textContent = t; return s.firstChild; };

/* ---------- 첫 화면 ---------- */
// 겹쳐 놓은 종이 다섯 장. 빛은 왼쪽 위에서 온다.
const sheet = (x, y, r, w, h, tab, name, inner) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M10 12h${w}v${h}h-${w}z" fill="#4a0d03" opacity=".3"/><path d="M-3 -3h${w - 36}l41 41v${h - 34}h-${w + 5}z" fill="#4a0d03" opacity=".16"/><path d="M0 0h${w - 38}l38 38v${h - 38}H0z" fill="#fff"/><path d="M${w - 38} 0v38h38z" fill="#d8d6d2"/><path d="M${w - 38} 38h38v10z" fill="#e9e8e5"/>${inner}<path d="M-14 26h70v27h-70z" fill="${tab}"/><path d="M-14 53h14v10z" fill="#00000055"/><text x="21" y="46" text-anchor="middle" fill="#fff" font-size="18" font-weight="800" stroke="none">${name}</text></g>`;
const bars = (x, y, ws, c = '#dcdbd8', g = 17) => ws.map((w, i) => `<path d="M${x} ${y + i * g}h${w}v7h-${w}z" fill="${c}"/>`).join('');
$('art').innerHTML = `<g stroke="none">${sheet(330, 40, 9, 230, 320, '#1c7548', 'xlsx', `<path d="M24 84h182v26H24z" fill="#1c7548"/>${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M24 ${110 + i * 26}h182v26H24z" fill="${i % 2 ? '#fff' : '#eef6f1'}"/>`).join('')}<path d="M24 84v208M70 84v208M116 84v208M161 84v208M206 84v208M24 292h182" stroke="#b9d5c5" fill="none"/><path d="M116 162h45v26h-45z" fill="none" stroke="#1c7548" stroke-width="3"/>`)}
${sheet(52, 62, -11, 236, 330, '#2b5bab', 'docx', bars(28, 84, [120], '#2b5bab') + bars(28, 114, [178, 170, 182, 150, 0, 176, 182, 164, 110]))}
${sheet(330, 232, -5, 300, 200, '#d2602c', 'pptx', '<path d="M30 160h240" stroke="#c9c7c2" stroke-width="2"/><path d="M48 118h34v42H48zM100 92h34v68h-34zM152 104h34v56h-34z" fill="#f0c3ae"/><path d="M204 64h34v96h-34z" fill="#d2602c"/>' + bars(84, 34, [110], '#3a3b40'))}
${sheet(176, 128, 3, 270, 400, '#1784c4', 'hwp', '<text x="140" y="112" text-anchor="middle" font-size="27" font-weight="800" fill="#17181b">견 적 서</text>' + bars(32, 140, [92, 74]) + '<circle cx="213" cy="150" r="21" fill="none" stroke="#d93219" stroke-width="4"/><text x="213" y="158" text-anchor="middle" font-size="22" font-weight="800" fill="#d93219">인</text><path d="M30 194h210v26H30z" fill="#e4f1f9"/><path d="M30 194h210v156H30zM30 220h210M30 246h210M30 272h210M30 298h210M30 324h210M116 194v156M176 194v156" fill="none" stroke="#9fb6c4" stroke-width="1.500"/>' + [0, 1, 2, 3].map((i) => bars(42, 229 + i * 26, [[56, 44, 60, 38][i]]) + bars(192, 229 + i * 26, [36])).join(''))}</g>`;

for (const x of ['hwp', 'hwpx', 'cell', 'show', 'docx', 'xlsx', 'pptx', 'pdf', 'odt', 'csv', 'txt', 'png']) $('kinds').append(icon(x, 54));
const when = (t) => { const d = new Date(t), n = new Date(), day = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return day === 0 ? `오늘 ${d.toLocaleTimeString('ko', { hour: 'numeric', minute: '2-digit' })}` : day === 1 ? '어제' : day < 7 ? `${day}일 전` : `${d.getMonth() + 1}월 ${d.getDate()}일`; };
async function home() {
  doc = null; file = null; document.body.dataset.view = 'home'; closePdf(); await api.closeDoc(); const r = (await api.recents()).ok || []; $('list').textContent = '';
  for (const x of r) { const b = el('button', { title: x.file }, icon(x.ext, 42), el('span', {}, el('b', { textContent: x.name }), el('small', { textContent: `${when(x.at)}  ·  ${x.dir}` }))); b.onclick = () => open(x.file); const d = el('button', { className: 'ic', title: '목록에서 빼기', ariaLabel: `${x.name} 목록에서 빼기`, innerHTML: '<svg><use href="#i-x"/></svg>' }); d.onclick = async () => { await api.forget(x.file); home(); }; $('list').append(el('li', {}, b, d)); }
  $('none').hidden = !!r.length; $('list').hidden = $('clear').hidden = !r.length;
}
$('clear').onclick = async () => { await api.forget(); home(); };

/* ---------- 쪽 보기 ---------- */
const bus = new V.EventBus(), links = new V.PDFLinkService({ eventBus: bus }), finder = new V.PDFFindController({ eventBus: bus, linkService: links });
const pv = new V.PDFViewer({ container: $('desk'), viewer: $('viewer'), eventBus: bus, linkService: links, findController: finder, removePageBorders: true, annotationEditorMode: -1, maxCanvasPixels: 2 ** 25 }); links.setViewer(pv); links.externalLinkEnabled = false;
let fitted = true; // 사람이 크기를 바꾸기 전에는 창 크기를 따라간다
const fit = () => { fitted = true; const w = $('desk').clientWidth - 48, p = pv.getPageView(0); if (!p || w < 50) return; pv.currentScale = Math.min(1.35, w / (p.width / pv.currentScale)); };
bus.on('pagesinit', fit);
bus.on('scalechanging', (e) => { $('zNow').textContent = `${Math.round(e.scale * 100)}%`; });
bus.on('pagechanging', (e) => { $('pNo').value = e.pageNumber; mark(e.pageNumber); });
bus.on('updatefindmatchescount', (e) => hits(e.matchesCount)); bus.on('updatefindcontrolstate', (e) => hits(e.matchesCount));
const hits = (m) => { if (!$('find').hidden && view === 'pdf') $('hits').textContent = !$('q').value ? '' : m && m.total ? `${m.current || 1}/${m.total}` : '없음'; };
let seen; const mark = (n) => { for (const b of $('thumbs').children) if (+b.dataset.n === n) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-current'); };
function closePdf() { if (seen) seen.disconnect(); $('thumbs').textContent = ''; if (pdf) { pv.setDocument(null); links.setDocument(null); finder.setDocument?.(null); pdf.loadingTask.destroy(); pdf = null; } }
async function showPdf() {
  if (pdf) return; const r = await api.bytes('pdf'); if (r.error) throw r.error;
  pdf = await pdfjs.getDocument({ data: new Uint8Array(r.ok), cMapUrl: lib('cmaps/'), cMapPacked: true, standardFontDataUrl: lib('standard_fonts/'), wasmUrl: lib('wasm/'), isEvalSupported: false }).promise;
  pv.setDocument(pdf); links.setDocument(pdf, null); const n = pdf.numPages; $('pNo').value = 1; $('pAll').textContent = `/ ${n}`;
  seen = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { seen.unobserve(e.target); thumb(e.target); } }, { root: $('thumbs'), rootMargin: '300px' });
  const p1 = await pdf.getPage(1), v = p1.getViewport({ scale: 1 }); for (let i = 1; i <= n; i++) { const ph = el('i'); ph.style.height = `${(96 * v.height) / v.width}px`; const b = el('button', { ariaLabel: `${i}쪽` }, ph, String(i)); b.dataset.n = i; b.onclick = () => (pv.currentPageNumber = i); $('thumbs').append(b); seen.observe(b); } mark(1); return n;
}
async function thumb(b) { const d = pdf; try { const p = await d.getPage(+b.dataset.n), o = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: 192 / o.width }), c = el('canvas', { width: v.width, height: v.height }); await p.render({ canvasContext: c.getContext('2d'), canvas: c, viewport: v }).promise; if (d === pdf) b.firstChild.replaceWith(c); } catch { /* 닫힌 문서 */ } }
const zoom = (k) => { fitted = false; if (pdf) pv.currentScale = Math.min(5, Math.max(0.25, Math.round(pv.currentScale * k * 20) / 20)); };
$('zIn').onclick = () => zoom(1.15); $('zOut').onclick = () => zoom(1 / 1.15); $('zFit').onclick = fit; $('zNow').onclick = () => { fitted = false; pv.currentScale = 1; };
$('pPrev').onclick = () => pv.previousPage(); $('pNext').onclick = () => pv.nextPage(); $('pNo').onchange = () => { const n = +$('pNo').value; if (n >= 1 && n <= pdf.numPages) pv.currentPageNumber = n; else $('pNo').value = pv.currentPageNumber; }; $('pNo').onfocus = () => $('pNo').select();
$('desk').addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1); } }, { passive: false });
const thumbs = (on) => { $('thumbs').hidden = !on; $('tThumb').setAttribute('aria-pressed', on); }; $('tThumb').onclick = () => { thumbs($('thumbs').hidden); fit(); };

/* ---------- 엑셀 표 보기 ---------- */
const letter = (n) => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
const TAGS = new Set(['B', 'I', 'U', 'S', 'STRONG', 'EM', 'SUB', 'SUP', 'BR', 'FONT', 'SPAN']), CSS_OK = ['color', 'background-color', 'font-weight', 'font-style', 'font-size', 'text-align', 'vertical-align', 'text-decoration', 'border-top', 'border-bottom', 'border-left', 'border-right'];
// 문서에서 온 HTML은 글자와 정해 둔 모양만 옮긴다.
function clean(from, to) { for (const c of from.childNodes) { if (c.nodeType === 3) to.append(c.nodeValue.replace(/\s*\n\s*/g, ' ')); else if (c.nodeType === 1) { if (!TAGS.has(c.tagName)) { clean(c, to); continue; } const e = el(c.tagName === 'FONT' ? 'span' : c.tagName); if (c.getAttribute('color')) e.style.color = c.getAttribute('color'); style(c, e); clean(c, e); to.append(e); } } }
function style(a, b) { for (const k of CSS_OK) { const v = a.style.getPropertyValue(k); if (v) b.style.setProperty(k, v); } }
let sheets = [], at = 0;
async function showTable() {
  if (sheets.length) return; const r = await api.bytes('table'); if (r.error) throw r.error; const h = new DOMParser().parseFromString(new TextDecoder().decode(r.ok), 'text/html'); let name = '';
  for (const e of h.querySelectorAll('h1,table')) { if (e.tagName === 'H1') { name = e.textContent.trim(); continue; } sheets.push({ name: name || `시트 ${sheets.length + 1}`, src: e }); name = ''; }
  $('tabs').textContent = ''; sheets.forEach((s, i) => { const b = el('button', { textContent: s.name, role: 'tab' }); b.onclick = () => pick(i); $('tabs').append(b); }); pick(0);
}
function pick(i) {
  at = i; [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-selected', k === i)); const s = sheets[i];
  if (!s.dom) {
    const w = []; for (const c of s.src.querySelectorAll('col')) for (let k = 0; k < (+c.getAttribute('span') || 1); k++) w.push(+c.getAttribute('width') || 80);
    const rows = [...s.src.rows]; for (const r of rows.slice(0, 200)) { let n = 0; for (const c of r.cells) n += c.colSpan; while (w.length < n) w.push(80); } while (w.length < 12) w.push(88);
    const cg = el('colgroup', {}, el('col')); cg.firstChild.style.width = '46px'; const hr = el('tr', {}, el('th')); w.forEach((x, k) => { const c = el('col'); c.style.width = `${Math.max(34, Math.round(x * 1.12))}px`; cg.append(c); hr.append(el('th', { textContent: letter(k) })); });
    const tb = el('tbody'), hold = []; const total = Math.max(rows.length, 30);
    for (let y = 0; y < total; y++) { const r = rows[y], tr = el('tr', {}, el('th', { textContent: y + 1 })); let used = hold[y] || 0; for (const c of r ? r.cells : []) { const d = el('td', { colSpan: c.colSpan, rowSpan: c.rowSpan }); used += c.colSpan; for (let k = 1; k < c.rowSpan; k++) hold[y + k] = (hold[y + k] || 0) + c.colSpan; if (c.bgColor) d.style.backgroundColor = c.bgColor; const a = c.getAttribute('align'); if (a) d.style.textAlign = a; style(c, d); clean(c, d); tr.append(d); } for (; used < w.length; used++) tr.append(el('td')); tb.append(tr); }
    s.dom = el('table', {}, cg, el('thead', {}, hr), tb); s.dom.style.width = `${46 + w.reduce((a, x) => a + Math.max(34, Math.round(x * 1.12)), 0)}px`; s.src = null;
  }
  $('grid').replaceChildren(s.dom); $('grid').scrollTo(0, 0); if (!$('find').hidden) search();
}

/* ---------- 찾기 ---------- */
let found = [], fi = -1;
function search(step) {
  const q = $('q').value;
  if (view === 'pdf') { bus.dispatch('find', { type: step ? 'again' : '', query: q, caseSensitive: false, entireWord: false, highlightAll: true, findPrevious: step < 0, matchDiacritics: false }); if (!q) $('hits').textContent = ''; return; }
  if (!step) { for (const d of found) d.classList.remove('hit'); const k = q.toLowerCase(); found = q ? [...$('grid').querySelectorAll('td')].filter((d) => d.textContent.toLowerCase().includes(k)) : []; fi = -1; step = 1; }
  if (found[fi]) found[fi].classList.remove('hit'); if (found.length) { fi = (fi + step + found.length) % found.length; found[fi].classList.add('hit'); found[fi].scrollIntoView({ block: 'center', inline: 'center' }); } $('hits').textContent = !q ? '' : found.length ? `${fi + 1}/${found.length}` : '없음';
}
const finding = (on) => { if (on && !doc) return; $('find').hidden = !on; if (on) { $('q').focus(); $('q').select(); if ($('q').value) search(); } else { bus.dispatch('findbarclose', {}); for (const d of found) d.classList.remove('hit'); found = []; $('hits').textContent = ''; } };
let ft; $('q').oninput = () => { clearTimeout(ft); ft = setTimeout(() => search(), 180); }; $('q').onkeydown = (e) => { if (e.key === 'Enter') search(e.shiftKey ? -1 : 1); }; $('fPrev').onclick = () => search(-1); $('fNext').onclick = () => search(1); $('fX').onclick = () => finding(false); $('tFind').onclick = () => finding($('find').hidden);

/* ---------- 문서 열기 ---------- */
const only = (id) => { for (const k of ['busy', 'fail']) $(k).hidden = k !== id; const ok = id === 'doc'; $('desk').hidden = !(ok && view === 'pdf'); $('sheet').hidden = !(ok && view === 'table'); $('pill').hidden = $('desk').hidden; for (const k of ['tThumb', 'tFind', 'tPrint', 'conv', 'slim']) $(k).disabled = !ok; $('tThumb').disabled = $('desk').hidden; };
async function show(v) { view = v; for (const b of $('seg').children) b.setAttribute('aria-pressed', b.dataset.v === v); finding(false); if (v === 'table') { thumbs(false); await showTable(); only('doc'); } else { only('doc'); await showPdf(); thumbs(pdf.numPages > 1 && innerWidth > 1000 && $('panel').hidden); fit(); $('desk').scrollTop = 0; } }
const kb = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))}KB` : `${(n / 1048576).toFixed(1)}MB`);
let slow;
async function open(f, password) {
  if (!f || busy) return; busy = true; file = f; doc = null; sheets = []; found = []; closePdf(); const name = f.split(/[\\/]/).pop(), ext = name.includes('.') ? name.split('.').pop().toLowerCase() : '';
  document.body.dataset.view = 'doc'; panel(false); finding(false); thumbs(false); $('seg').hidden = $('note').hidden = true; $('name').textContent = name; $('meta').textContent = '여는 중'; $('docIcon').replaceChildren(icon(ext, 38)); $('busySub').textContent = ''; view = 'pdf'; only('busy'); clearTimeout(slow); slow = setTimeout(() => ($('busySub').textContent = '프로그램을 켠 뒤 첫 문서는 몇 초 더 걸립니다'), 2500);
  let r = await api.open(f, password), n;
  if (r.ok) { doc = r.ok; try { await show(doc.table ? 'table' : 'pdf'); n = doc.table ? 0 : pdf.numPages; } catch { r = { error: { code: 'BROKEN', message: '문서를 화면에 그리지 못했습니다. 파일이 손상되었을 수 있습니다.' } }; } }
  clearTimeout(slow); busy = false;
  if (r.error) { doc = null; const c = r.error.code; $('meta').textContent = '열지 못함'; $('failIcon').replaceChildren(icon(ext, 76)); $('failTitle').textContent = { PASSWORD: '비밀번호를 넣어 주세요', HANCOM: '옛 한셀, 한쇼 파일입니다', MISSING: '파일이 없습니다', EMPTY: '빈 파일입니다' }[c] || '이 파일은 열지 못했습니다'; $('failText').textContent = r.error.message; $('pw').hidden = c !== 'PASSWORD'; $('site').hidden = c !== 'HANCOM'; only('fail'); if (c === 'PASSWORD') { $('pwIn').value = ''; $('pwIn').focus(); } return; }
  $('meta').textContent = [doc.label, n ? `${n}쪽` : sheets.length > 1 ? `시트 ${sheets.length}장` : '', kb(doc.size)].filter(Boolean).join('  ·  '); $('seg').hidden = !doc.table;
  if (doc.mismatch && doc.kind !== 'htmlsheet') { $('note').firstChild.textContent = `파일 이름은 .${doc.ext}이지만 실제 내용은 ${doc.label}입니다. 다른 프로그램에서 안 열렸다면 이 때문일 수 있습니다.`; $('note').hidden = false; }
  drawFormats();
}
async function choose() { if (busy) return; const r = await api.pick(); if (r.ok) { if (doc) api.newWindow(r.ok); else open(r.ok); } }

/* ---------- 다른 형식으로 저장 ---------- */
const FMT = { hwp: '한글', hwpx: '한글 새 형식', docx: '워드', doc: '옛 워드', odt: '오픈문서', rtf: '서식 있는 글', txt: '글자만', pdf: 'PDF', xlsx: '엑셀', xls: '옛 엑셀', ods: '오픈문서 표', csv: '쉼표로 나눈 표', pptx: 'PPT', ppt: '옛 PPT', odp: '오픈문서 발표', png: 'PNG 그림', jpg: 'JPG 그림' };
const LV = { 3: '모양 그대로', 2: '모양이 거의 같음', 1: '내용만 옮김' };
const W = { pdf: '어느 PC와 휴대폰에서 열어도 똑같이 보입니다. 보내거나 인쇄할 때 좋습니다.', png: '한 쪽을 그림 한 장으로 저장합니다.', near: '글꼴, 색, 표, 그림을 옮깁니다. 줄 간격이나 쪽 나눔은 조금 달라질 수 있습니다.', txt: '서식과 그림을 빼고 글자만 저장합니다.', tab: '문서 안의 표만 골라 표마다 시트 한 장으로 만듭니다.', pic: '쪽마다 그림 한 장으로 넣습니다. PPT에서 글자를 고칠 수는 없습니다.', body: '글, 표, 그림을 옮깁니다. 놓인 자리는 달라집니다.', csv: '첫째 시트의 값만 저장합니다. 서식과 수식은 빠집니다.', same: '내용과 서식을 그대로 두고 형식만 바꿉니다.', img: '그림이 들어간 새 문서를 만듭니다.' };
const D = [['pdf', 3, 'pdf'], ['hwp', 2, 'near'], ['docx', 2, 'near'], ['xlsx', 1, 'tab'], ['png', 3, 'png'], ['hwpx', 2, 'near', 1], ['doc', 2, 'near', 1], ['odt', 2, 'near', 1], ['rtf', 2, 'near', 1], ['txt', 1, 'txt', 1], ['pptx', 1, 'pic', 1]];
const T = { hangul: D, text: D,
  sheet: [['pdf', 3, 'pdf'], ['xlsx', 3, 'same'], ['csv', 1, 'csv'], ['hwp', 1, 'body'], ['docx', 1, 'body'], ['png', 3, 'png', 1], ['xls', 2, 'near', 1], ['ods', 2, 'near', 1], ['hwpx', 1, 'body', 1], ['pptx', 1, 'pic', 1]],
  slide: [['pdf', 3, 'pdf'], ['pptx', 3, 'same'], ['png', 3, 'png'], ['hwp', 1, 'body'], ['docx', 1, 'body'], ['ppt', 2, 'near', 1], ['odp', 2, 'near', 1], ['hwpx', 1, 'body', 1], ['txt', 1, 'txt', 1], ['xlsx', 1, 'tab', 1]],
  pdf: [['hwp', 1, 'body'], ['docx', 1, 'body'], ['xlsx', 1, 'tab'], ['png', 3, 'png'], ['pptx', 1, 'pic'], ['hwpx', 1, 'body', 1], ['txt', 1, 'txt', 1]],
  image: [['pdf', 3, 'img'], ['png', 3, 'same'], ['jpg', 3, 'same'], ['hwp', 3, 'img'], ['docx', 3, 'img'], ['pptx', 3, 'img']] };
function drawFormats() {
  // 엑셀로도 못 여는 한셀 같은 파일은 같은 갈래의 형식을 가장 먼저 권한다
  const box = $('formats'); box.textContent = ''; const all = T[doc.group], list = [...all].sort((a, b) => (doc.group !== 'image') * ((b[2] === 'same') - (a[2] === 'same'))).filter(([f]) => !(f === doc.ext && !doc.mismatch) && !(f === doc.kind && !doc.mismatch && !['cell', 'show', 'hcdt', 'hsdt'].includes(doc.ext))), more = el('details', {}, el('summary', { textContent: '다른 형식 더 보기' }));
  list.forEach(([f, lv, w, rare]) => { const i = el('input', { type: 'radio', name: 'f', value: f }); i.onchange = () => choice(f, lv, w); (rare ? more : box).append(el('label', {}, i, icon(f, 38), el('b', { textContent: FMT[f] }), el('em', { textContent: LV[lv] }))); });
  if (more.children.length > 1) box.append(more); const [f, lv, w] = list[0]; box.querySelector('input').checked = true; choice(f, lv, w);
}
function choice(f, lv, w) { target = f; $('meter').replaceChildren(...[1, 2, 3].map((k) => el('i', { className: k <= lv ? 'on' : '' })), LV[lv]); $('why').textContent = W[w]; $('save').textContent = `${FMT[f]} 파일로 저장`; $('done').hidden = $('oops').hidden = true; $('about').hidden = false; }
let mode = 'conv';
function panel(on, m = 'conv') {
  if (on && !doc) return; mode = m; $('panel').hidden = !on; $('conv').setAttribute('aria-expanded', on && m === 'conv'); $('slim').setAttribute('aria-expanded', on && m === 'slim'); if (doc && view === 'pdf') { if (on && innerWidth < 1300) thumbs(false); if (fitted) fit(); } if (!on) return;
  const slim = m === 'slim'; $('panelT').textContent = slim ? '어떻게 줄일까요?' : '어떤 형식으로 저장할까요?'; $('formats').hidden = slim; $('levels').hidden = !slim; if (slim) levels(); else { $('save').disabled = false; const i = $('formats').querySelector('input:checked'); if (i) { i.onchange(); i.focus({ preventScroll: true }); } }
}
const toggle = (m) => { if (!busy) panel($('panel').hidden || mode !== m, m); };

/* ---------- 용량 줄이기 ---------- */
const LEVEL = { some: ['화질 우선', '눈으로는 차이를 거의 못 느낍니다. 인쇄할 문서에 좋습니다.'], much: ['용량 우선', '사진이 조금 흐려집니다. 메일이나 메신저로 보낼 때 좋습니다.'] };
let sizes = {}, level = 'some', turn = 0;
async function levels() {
  const my = ++turn, box = $('levels'); sizes = {}; level = 'some'; box.replaceChildren(el('p', { className: 'was' }, '지금 크기 ', el('b', { textContent: kb(doc.size) })));
  for (const k of ['some', 'much']) { const i = el('input', { type: 'radio', name: 'lv', value: k, checked: k === level }); i.onchange = () => { level = k; lvShow(); }; box.append(el('label', {}, i, el('span', {}, el('b', { textContent: LEVEL[k][0] }), el('small', { textContent: LEVEL[k][1] })), el('em', { textContent: '재는 중' }))); }
  box.append(el('dl', { id: 'cuts', hidden: true }), el('div', { id: 'compare', hidden: true })); lvShow();
  for (const k of ['some', 'much']) {
    const r = await api.shrink(k); if (my !== turn || !doc) return; sizes[k] = r; const em = box.querySelector(`input[value=${k}]`).closest('label').querySelector('em');
    if (r.error) em.textContent = '줄일 수 없음'; else if (!r.ok.useful) em.textContent = '줄일 것 없음'; else em.replaceChildren(el('b', { textContent: kb(r.ok.after) }), el('span', { textContent: `${Math.round((1 - r.ok.after / doc.size) * 100)}% 줄어듦` })); lvShow();
    if (r.error) { sizes.some = sizes.much = r; for (const e of box.querySelectorAll('em')) e.textContent = '줄일 수 없음'; lvShow(); return; }
  }
  if (sizes.some.ok && !sizes.some.ok.useful && sizes.much.ok.useful) { level = 'much'; box.querySelector('input[value=much]').checked = true; lvShow(); }
}
// 어디서 얼마나 줄었는지. 다 더하면 전체 줄어든 크기가 된다.
const CUT = { photo: '사진', font: '글꼴에서 안 쓴 글자', twice: '겹쳐 든 자료', unused: '안 쓰는 자료', empty: '비어 있는 칸' };
function cuts(o) {
  const total = doc.size - o.after, l = Object.entries(CUT).map(([k, t]) => [t, o.saved[k] || 0]).filter((x) => x[1] >= 1024), sum = l.reduce((a, x) => a + x[1], 0); if (sum > total) for (const x of l) x[1] *= total / sum; else if (total - sum >= 1024 || !l.length) l.push(['느슨하게 담긴 부분', total - sum]);
  return [el('dt', { className: 'ct', textContent: '줄어드는 곳' }), ...l.sort((a, b) => b[1] - a[1]).map(([t, n]) => el('div', {}, el('dt', { textContent: t }), el('dd', { textContent: kb(n) })))];
}
function lvShow() {
  const r = sizes[level], c = $('compare'), ok = r && r.ok && r.ok.useful; $('done').hidden = $('oops').hidden = true; $('about').hidden = false; $('save').disabled = !ok; $('save').textContent = '줄인 파일 저장'; $('meter').textContent = ''; c.hidden = !(ok && r.ok.sample);
  $('why').textContent = !r ? '줄인 크기를 재고 있습니다. 사진이 많으면 조금 걸립니다.' : r.error ? r.error.message : !ok ? (doc.group === 'image' ? '사진이 이미 충분히 작아 더 줄일 것이 없습니다.' : '사진, 글꼴, 안 쓰는 자료까지 살펴봤지만 이미 작게 담겨 있어 더 줄일 것이 없습니다.') : `${r.ok.ext !== doc.ext && r.ok.renew ? `옛 형식이라 새 형식(${r.ok.ext})으로 저장합니다. ` : ''}${doc.group === 'image' ? (r.ok.ext !== doc.ext ? `사진에 알맞은 ${r.ok.ext} 형식으로 바꿔 줄입니다.` : '사진을 더 작게 다시 담습니다.') : '글자와 표는 그대로입니다.'}${r.ok.saved.font > 1024 && doc.group !== 'pdf' ? ' 넣어 둔 글꼴에는 문서에 쓴 글자만 남으니, 나중에 내용을 고칠 때는 원본을 쓰세요.' : ''} 원본 파일은 바뀌지 않습니다.`;
  $('cuts').hidden = !ok || doc.group === 'image'; if (!$('cuts').hidden) $('cuts').replaceChildren(...cuts(r.ok));
  if (!c.hidden) c.replaceChildren(...[['원본', 0], ['줄인 뒤', 1]].map(([t, i]) => el('figure', {}, el('img', { src: r.ok.sample[i], alt: `${t} 사진 일부` }), el('figcaption', { textContent: t }))));
}
$('save').onclick = async () => {
  if (busy || (mode === 'conv' && !target)) return; busy = true; const f = target, slim = mode === 'slim', label = $('save').textContent; $('done').hidden = $('oops').hidden = true; $('about').hidden = false; const lock = (v) => { for (const i of $('panel').querySelectorAll('input')) i.disabled = v; }; lock(true);
  const r = await (slim ? api.saveShrunk(level) : api.save(f)); busy = false; lock(false); $('save').classList.remove('run'); $('save').textContent = label;
  if (r.error) { $('oops').textContent = r.error.message; $('oops').hidden = false; return; } if (!r.ok) return;
  $('doneText').textContent = r.ok.count > 1 ? `그림 ${r.ok.count}장을 저장했습니다` : slim ? `${kb(doc.size)}를 ${kb(r.ok.size)}로 줄였습니다` : '저장했습니다'; $('doneSub').textContent = r.ok.lost.length ? `${r.ok.name}. 옮기지 못했거나 달라진 것: ${r.ok.lost.join(', ')}` : r.ok.name; $('about').hidden = true; $('done').hidden = false;
};
api.onSaving(() => { if (!busy) return; $('save').classList.add('run'); $('save').textContent = '바꾸는 중입니다'; });
$('dOpen').onclick = () => api.openSaved(); $('dShow').onclick = () => api.showSaved(); $('conv').onclick = () => toggle('conv'); $('slim').onclick = () => toggle('slim'); $('slim').hidden = !api.shrink; if (api.shrink) document.querySelector('.say p').append(' 다른 형식으로 바꾸거나 용량을 줄여 저장할 수도 있습니다.'); $('panelX').onclick = () => panel(false);

/* ---------- 나머지 단추와 단축키 ---------- */
async function print() { if (!doc || busy) return; $('tPrint').disabled = true; const r = await api.print(); $('tPrint').disabled = false; if (r.error) { $('note').firstChild.textContent = r.error.message; $('note').hidden = false; } }
$('open').onclick = $('open2').onclick = $('retry').onclick = choose; $('home').onclick = () => { if (!busy) home(); }; $('tPrint').onclick = print; $('noteX').onclick = () => ($('note').hidden = true); $('site').onclick = () => api.viewerSite(); for (const b of $('seg').children) b.onclick = () => show(b.dataset.v);
$('pw').onsubmit = (e) => { e.preventDefault(); open(file, $('pwIn').value); }; api.onOpen((f) => open(f));
let depth = 0; const isFile = (e) => [...e.dataTransfer.types].includes('Files');
addEventListener('dragenter', (e) => { if (isFile(e)) { depth++; $('drop').hidden = false; } }); addEventListener('dragleave', () => { if (--depth <= 0) { depth = 0; $('drop').hidden = true; } }); addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => { e.preventDefault(); depth = 0; $('drop').hidden = true; [...e.dataTransfer.files].forEach((x, i) => { const p = api.pathOf(x); if (i || doc || busy) api.newWindow(p); else open(p); }); });
addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (e.ctrlKey) { const a = { o: choose, f: () => finding(true), p: print, s: () => toggle('conv'), '=': () => zoom(1.15), '+': () => zoom(1.15), '-': () => zoom(1 / 1.15), 0: fit }[k]; if (a) { e.preventDefault(); a(); } } else if (k === 'escape') { if (!$('find').hidden) finding(false); else if (!busy) panel(false); } });
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth <= 1000) thumbs(false); if (pdf && view === 'pdf' && fitted) fit(); }, 100); });
window.__state = () => ({ busy, view, doc: !!doc, group: doc && doc.group, pages: pdf && pdf.numPages, sheets: sheets.length });
const first = (await api.first()).ok; if (first) open(first); else home(); document.body.dataset.ready = '1';
