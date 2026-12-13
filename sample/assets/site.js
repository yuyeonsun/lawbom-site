// 견본 법률사무소 홈페이지 공통 스크립트: 메뉴, 쟁점 검색, 비공개 상담 신청서, AI 보미
{
// 배경 영상은 첫 화면 HTML(src/build.js)의 video 태그에 넣습니다.
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROOT = document.body.dataset.root || '';
const TOPIC = document.body.dataset.topic || '';

// 알림 한 줄
let tt;
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2800); };
document.addEventListener('click', (e) => { const a = e.target.closest('[data-toast]'); if (a) { e.preventDefault(); toast(a.dataset.toast); } });

// 머리: 첫 화면에서는 투명, 내려가면 흰색
const hd = $('#hd'), hero = $('#top');
if (hero) { const f = () => hd.classList.toggle('on', scrollY > hero.offsetHeight - 90); addEventListener('scroll', f, { passive: true }); f(); }
// 배경 영상: 바로 재생하면서 뒤에서 통째로 받아 두고, 한 바퀴 끝나면 받아 둔 것으로 이어 틀어 끝(해 뜨는 호수)까지 끊김 없이
const hv = $('#hv');
if (hv) {
  // 휴대폰(세로 화면)은 세로로 잘라 만든 영상, 컴퓨터는 가로 영상
  const mob = matchMedia('(max-width:760px)').matches;
  if (!hv.getAttribute('src')) { if (mob) hv.poster = hv.dataset.pm; hv.src = mob ? hv.dataset.m : hv.dataset.d; }
  // 같은 영상을 두 번 받지 않도록 loop로 되풀이(예전엔 따로 한 번 더 받아서 첫 재생이 늦었음)
  hv.loop = true;
  const kick = () => hv.play().catch(() => {});
  kick(); hv.addEventListener('canplay', kick, { once: true });
  addEventListener('pointerdown', kick, { once: true });
}

// 휴대폰 메뉴
const menu = $('#menu');
const setMenu = (on) => { menu.classList.toggle('open', on); menu.setAttribute('aria-hidden', on ? 'false' : 'true'); };
$('#openMenu').addEventListener('click', () => setMenu(true));
$('#closeMenu').addEventListener('click', () => setMenu(false));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

// 쟁점 검색: 치는 대로 쟁점 페이지·FAQ·사례를 보여 주고, Enter는 가장 잘 맞는 곳으로
const IDX = window.SEARCH || [];
const norm = (s) => String(s).toLowerCase().replace(/[\s·,.?!'"‘’“”()]/g, '');
function rank(q) {
  const raw = String(q).trim(); if (!raw) return [];
  const words = raw.split(/\s+/).map(norm).filter(Boolean);
  return IDX.map((x) => { const t = norm(x.t), k = norm(x.k); let s = 0;
    for (const w of words) { if (t.includes(w)) s += 3 * w.length; else if (k.includes(w)) s += 2 * w.length; else for (let n = w.length - 1; n >= 2; n--) { if (k.includes(w.slice(0, n))) { s += n; break; } } }
    if (x.kind === '쟁점') s += 0.5; return [x, s]; })
    .filter((r) => r[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 7).map((r) => r[0]);
}
const q = $('#q'), sugg = $('#sugg');
if (q && sugg) {
  let hits = [], cur = -1;
  const draw = () => {
    if (!q.value.trim()) { sugg.hidden = true; return; }
    hits = rank(q.value); cur = -1;
    sugg.innerHTML = hits.length ? hits.map((h, i) => `<a href="${ROOT}${h.u}" role="option" data-i="${i}"><b><i>${esc(h.kind)}</i>${esc(h.t)}</b><span>${esc(h.s)}</span></a>`).join('')
      : `<p>맞는 안내를 찾지 못했어요. <a href="#" data-bomi style="display:inline;padding:0;color:var(--navy);font-weight:500">AI 보미에게 물어보기 →</a></p>`;
    sugg.hidden = false;
  };
  q.addEventListener('input', draw);
  q.addEventListener('focus', draw);
  q.addEventListener('keydown', (e) => {
    const as = sugg.querySelectorAll('a[data-i]');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!as.length) return; cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle('on', i === cur)); }
    if (e.key === 'Escape') sugg.hidden = true;
  });
  $('#sform').addEventListener('submit', (e) => {
    e.preventDefault(); const list = rank(q.value);
    const h = list[cur >= 0 ? cur : 0];
    if (h) location.href = ROOT + h.u; else if (!q.value.trim()) q.focus(); else draw();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.sw')) sugg.hidden = true; });
}

// FAQ 페이지 안에서 찾기
const fq = $('#fq');
if (fq) fq.addEventListener('input', () => { const w = norm(fq.value); document.querySelectorAll('.fgroup').forEach((g) => { let n = 0; g.querySelectorAll('.qa').forEach((qa) => { const on = !w || norm(qa.textContent).includes(w); qa.hidden = !on; n += on; }); g.hidden = !n; }); });

// 사례 거르기
document.querySelectorAll('.filt button').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('.filt button').forEach((x) => x.classList.toggle('on', x === b));
  document.querySelectorAll('#caseAll .case').forEach((c) => { c.hidden = !!b.dataset.f && c.dataset.g !== b.dataset.f; });
}));

// 변호사 넘기기
const sl = $('#slider');
if (sl) {
  const n = sl.children.length, idx = () => Math.round(sl.scrollLeft / sl.clientWidth);
  document.querySelectorAll('[data-sl]').forEach((b) => b.addEventListener('click', () => sl.scrollTo({ left: ((idx() + +b.dataset.sl + n) % n) * sl.clientWidth, behavior: 'smooth' })));
  sl.addEventListener('scroll', () => { $('#slNum').textContent = (idx() + 1) + ' / ' + n; }, { passive: true });
}

// 들어온 경로(광고 키워드) → 신청서 숨은 칸. 이 탭을 닫으면 사라집니다.
try {
  let src = JSON.parse(sessionStorage.getItem('lk_src') || 'null');
  if (!src) {
    const p = new URLSearchParams(location.search); let ref = '';
    try { const r = new URL(document.referrer); if (r.host !== location.host) ref = r.host; } catch (e) {}
    const ad = ['gclid', 'gbraid', 'wbraid', 'n_media', 'n_ad', 'n_ad_group', 'n_keyword_id', 'n_query', 'msclkid'].some((k) => p.has(k));
    src = { utm_source: (p.get('utm_source') || '').slice(0, 60), utm_medium: (p.get('utm_medium') || '').slice(0, 30), utm_campaign: (p.get('utm_campaign') || '').slice(0, 80), kw: (p.get('n_keyword') || p.get('utm_term') || '').replace(/\s+/g, ' ').trim().slice(0, 40), ref: ref.slice(0, 80), ad: ad ? '1' : '' };
    sessionStorage.setItem('lk_src', JSON.stringify(src));
  }
  Object.keys(src).forEach((k) => { const i = document.querySelector('#pform [name="src_' + k + '"]'); if (i) i.value = src[k]; });
} catch (e) {}

// 비공개 상담 신청서
const pf = $('#pform');
const PHONE = /^01[016-9][- ]?\d{3,4}[- ]?\d{4}$/;
if (pf) {
  pf.addEventListener('change', (e) => { if (e.target.name === 'way') { const mail = e.target.value === '메일', c = $('#contactIn'); c.placeholder = mail ? 'name@example.com' : '010-0000-0000'; c.inputMode = mail ? 'email' : 'tel'; } });
  pf.addEventListener('submit', (e) => {
    e.preventDefault(); const err = $('#perr'), way = pf.way.value, c = pf.contact.value.trim();
    const okC = way === '메일' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c) : PHONE.test(c);
    const bad = !pf.name.value.trim() ? '성함이나 가명을 적어 주세요.' : !okC ? (way === '메일' ? '메일 주소를 확인해 주세요.' : '휴대폰 번호를 확인해 주세요.') : !pf.time.value ? '연락 가능한 시간대를 골라 주세요.' : !pf.agree.checked ? '개인정보 동의에 표시해 주세요.' : '';
    err.hidden = !bad; err.textContent = bad; if (bad) return;
    const name = pf.name.value.trim(), time = pf.time.value;
    pf.reset(); $('#contactIn').placeholder = '010-0000-0000';
    pf.querySelector('.ok')?.remove();
    const ok = document.createElement('p'); ok.className = 'ok';
    ok.textContent = `${name}님, 비공개 상담 신청을 받았습니다. ${time}에 ${way}(으)로 먼저 연락드리겠습니다. (견본 홈페이지라 실제로 접수되지는 않습니다)`;
    pf.insertBefore(ok, pf.querySelector('.go'));
  });
}

// ── AI 보미: 상황 고르기 → 질문 3개 → 상담 전 정리 → 변호사 비공개 상담 예약 ──
// 정해진 질문과 답만 씁니다. 법률 판단(이길지, 얼마 받는지)은 하지 않고 변호사 상담으로 잇습니다.
const QD = /때려|때렸|맞았|폭행|폭력|죽|위협|무서|감금|칼|협박|자해|자살|극단적|피가|피 나|옆에 있어|같이 있어서|문을 부|부쉈|데리고 사라|연락이 끊|연락 두절/;
const QP = /01[016-9][- .]?\d{3,4}[- .]?\d{4}|\d{6}-?[1-4][\d*xX＊]{6}|\d{2,6}-\d{2,6}-\d{4,8}|제 이름은|내 이름은|[\w.]+@[\w.]+/;
const QL = /이길|승소|질까|가능할까|받을 수|줘야|나눠|나눌|얼마나 받|유리|불리|이혼.*(되|할 수|사유)|판결/;
const FLOW = {
  property: { n: '재산분할', q: [['지금 어느 단계인가요?', ['아직 고민 중', '협의 중', '소송 중', '이혼 뒤']], ['혼인 기간은요?', ['5년 미만', '5~10년', '10~20년', '20년 이상']], ['주로 문제 되는 재산은요?', ['집·부동산', '예금·주식·코인', '사업체·지분', '퇴직금·연금', '잘 모르겠어요']]] },
  custody: { n: '양육권', q: [['지금 어느 단계인가요?', ['아직 고민 중', '별거 중', '소송 중', '이혼 뒤']], ['지금 아이는 누구와 지내나요?', ['저와', '상대와', '번갈아']], ['급한 일이 있나요?', ['아이를 데려갔어요', '양육비를 안 줘요', '면접교섭 문제', '급한 일은 없어요']]] },
  adultery: { n: '상간·위자료', q: [['어느 쪽이신가요?', ['청구하려고요', '청구를 받았어요']], ['알게 된 지 얼마나 됐나요?', ['1개월 안', '1년 안', '1~3년', '3년 넘음']], ['증거는 있나요?', ['있어요', '조금 있어요', '아직 없어요']]] },
  mediation: { n: '조정이혼', q: [['상대도 이혼에 동의하나요?', ['동의해요', '반대해요', '잘 모르겠어요']], ['자녀가 있나요?', ['미성년 자녀 있음', '성인 자녀만', '없어요']], ['가장 걱정되는 것은요?', ['재산 나누기', '아이 문제', '빨리 끝내기', '주변에 알려지는 것']]] },
  intl: { n: '외국인·국제이혼', q: [['어느 쪽이 외국 국적인가요?', ['제가', '배우자가', '둘 다']], ['혼인신고는 어디서 했나요?', ['한국', '외국', '둘 다']], ['편한 상담 언어는요?', ['한국어', 'English', '中文', 'Tiếng Việt']]] },
};
const PAGE_TOPIC = { property: 'property', custody: 'custody', procedure: 'mediation' };
const KW = { property: /재산|분할|집|아파트|주식|코인|퇴직|연금|사업|지분|숨긴|은닉/, custody: /양육|친권|아이|자녀|면접|사전처분|데려/, adultery: /상간|외도|바람|불륜|위자료|부정/, mediation: /조정|협의|합의|황혼/, intl: /외국|국제|비자|체류|다문화/ };
const NOTE = {
  '아이를 데려갔어요': '급한 일로 표시해 둘게요. 아이가 위험하면 112에 먼저 전화하세요.',
  '3년 넘음': '청구 기한이 문제 될 수 있어요. 정확한 판단은 변호사가 해요.',
  '이혼 뒤': '이혼 뒤에도 기한 안이면 청구할 수 있는 것이 있어요. 기한은 변호사가 확인해 드려요.',
  '아직 없어요': '증거를 모으기 전에 먼저 상담하시는 게 안전해요. 방법에 따라 오히려 불리해질 수 있어요.',
};
const MSG = {
  hi: '안녕하세요, AI 보미예요. 24시간 무료로 상담을 도와드려요.\n저는 변호사가 아니라서 법률 판단은 하지 않고, 상황을 정리해 변호사 비공개 상담으로 이어 드려요.',
  pick: '어떤 일로 오셨어요? 가까운 것을 골라 주세요.',
  danger: '지금 위험하다면 112(경찰)·119(응급)에 먼저 전화하세요. 여성긴급전화 1366은 24시간 상담해요. 죽고 싶은 마음이 들면 109에 전화하세요.',
  priv: '이름, 전화번호, 자세한 사건 내용은 여기에 적지 말아 주세요. 방금 적은 내용은 남기지 않았어요. 연락처는 예약할 때 따로 받을게요.',
  legal: '그 내용은 사건마다 달라서 제가 답하지 않아요. 변호사가 비공개 상담에서 직접 판단해 드려요.',
  unk: '제가 정해진 안내만 할 수 있어서 그 질문엔 답하기 어려워요. 아래에서 골라 주시거나 변호사 상담을 예약해 주세요.',
};
// 진짜 보미(로봄) 주소: 단추는 항상 이 페이지 안 보미 창을 열고(어디서나 눌림), 창 머리에 진짜 보미 화면 링크를 둔다
const REAL = document.body.dataset.bomiUrl || '';
const bw = $('#bw'), bl = $('#bl'), bb = $('#bomiBtn');
let st = null;
const end = () => { bl.scrollTop = bl.scrollHeight; };
const add = (who, text, cls = '') => { const d = document.createElement('div'); d.className = 'm ' + who + (cls ? ' ' + cls : ''); d.textContent = text; bl.appendChild(d); end(); };
const chips = (list, fn) => { const d = document.createElement('div'); d.className = 'chips'; list.forEach((x) => { const o = typeof x === 'string' ? { t: x, v: x } : x; const b = document.createElement('button'); b.type = 'button'; b.textContent = o.t; if (o.pri) b.className = 'pri'; b.addEventListener('click', () => { d.remove(); add('me', o.t); fn(o.v); }); d.appendChild(b); }); bl.appendChild(d); end(); };
const startPick = () => { add('bot', MSG.pick); chips([...Object.entries(FLOW).map(([v, f]) => ({ t: f.n, v })), { t: '상담·비용·위치 같은 이용 안내', v: 'faq' }], (v) => v === 'faq' ? faqChips() : begin(v)); };
const nextCta = () => chips([{ t: '변호사 비공개 상담 예약', v: 'book', pri: true }, { t: '처음으로', v: 'home' }], (v) => v === 'book' ? book() : startPick());

function openBomi() {
  // 진짜 보미(로봄)로 연결: 새 창에서 대화형 보미가 열린다. 주소가 없을 때만 이 페이지 안의 견본 창을 쓴다.
  bw.hidden = false; bb.classList.add('hide'); bb.setAttribute('aria-expanded', 'true');
  if (!bl.childElementCount) {
    add('bot', MSG.hi);
    const t = PAGE_TOPIC[TOPIC];
    if (t) { add('bot', `지금 보고 계신 ${FLOW[t].n} 쪽으로 정리해 볼까요?`); chips([{ t: '네, 그렇게 해 주세요', v: t, pri: true }, { t: '다른 일이에요', v: '' }], (v) => v ? begin(v) : startPick()); }
    else startPick();
  }
  setTimeout(() => $('#bq').focus(), 60);
}
// 진짜 보미 링크가 이 화면에서 안 열릴 때(클로드 앱 미리보기, 다른 와이파이): 견본 대화는 띄우지 않고 진짜 보미로 가는 길만 알려 준다
function openNote() {
  bw.hidden = false; bb.classList.add('hide'); bb.setAttribute('aria-expanded', 'true'); bl.textContent = ''; st = null;
  add('bot', '이 화면에서는 보미 상담창이 바로 열리지 않았어요. 아래 단추를 눌러 주세요.');
  const a = document.createElement('a'); a.className = 'go'; a.href = REAL; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'AI 보미 상담창 열기';
  a.style.cssText = 'display:inline-block;margin:8px 0;padding:12px 18px;border-radius:999px;background:#1b2b4b;color:#fff;font-weight:700;text-decoration:none';
  bl.appendChild(a);
  add('bot', '그래도 안 열리면 휴대폰 인터넷 앱(크롬·삼성 인터넷)에서 열어 주세요. 시험 중에는 사무실 와이파이에 연결돼 있어야 열려요.');
  const f = $('#bq'); if (f && f.form) f.form.hidden = true; else if (f) f.hidden = true;
  end();
}
function closeBomi() { bw.hidden = true; bb.classList.remove('hide'); bb.setAttribute('aria-expanded', 'false'); bl.textContent = ''; st = null; bb.focus(); }
// 마우스가 없는 휴대폰: 처음 한 번 설명이 펼쳐졌다가 접힌다
if (!matchMedia('(hover:hover)').matches) { setTimeout(() => { bb.classList.add('peek'); setTimeout(() => bb.classList.remove('peek'), 3500); }, 1800); }
$('#bwClose').addEventListener('click', closeBomi);
// 보미 단추: 진짜 보미(로봄) 화면을 연다.
// PC(마우스)는 에디처럼 오른쪽에 앱 창(430×860)으로, 휴대폰은 링크 그대로 보미 화면이 꽉 차게 열린다.
// 진짜 보미 주소가 없는 견본에서만 이 페이지 안 보미 창을 쓴다.
const PC = matchMedia('(hover:hover) and (min-width:761px)').matches;
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-bomi], #bomiBtn'); if (!el) return;
  if (!REAL) { e.preventDefault(); openBomi(); return; }
  if (PC) {
    let w = null;
    try { w = window.open(REAL, 'bomi', 'popup,width=430,height=860,left=' + Math.max(0, screen.availWidth - 450) + ',top=40'); } catch (x) { w = null; }
    if (w) { e.preventDefault(); try { w.focus(); } catch (x) {} return; }
  }
  // 창을 못 띄우는 곳(휴대폰·미리보기 화면): 일반 링크로 연다
  if (el.tagName === 'A') {
    if (el.getAttribute('href') === '#') { el.href = REAL; el.target = '_blank'; el.rel = 'noopener'; }
    // 링크가 막혀 아무 일도 안 일어나면(클로드 앱 안, 다른 와이파이 등) 1초 뒤 이 페이지 안 보미 창이라도 연다
    let left = false; const gone = () => { left = true; };
    addEventListener('blur', gone, { once: true }); document.addEventListener('visibilitychange', gone, { once: true });
    setTimeout(() => { removeEventListener('blur', gone); document.removeEventListener('visibilitychange', gone); if (!left && document.visibilityState === 'visible') openNote(); }, 1000);
    return;
  }
  e.preventDefault(); if (REAL) openNote(); else openBomi();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!bw.hidden) closeBomi(); setMenu(false); } });

function begin(id) { st = { id, i: 0, a: [] }; ask(); }
function ask() {
  const f = FLOW[st.id], one = f.q[st.i];
  add('bot', one[0]);
  chips(one[1], (v) => { st.a.push([one[0], v]); if (NOTE[v]) add('bot', NOTE[v]); st.i++; if (st.i < f.q.length) ask(); else summary(); });
}
function summary() {
  const f = FLOW[st.id];
  add('bot', '정리했어요. 예약하시면 이 내용이 변호사에게 먼저 전달돼서, 상담 때 같은 이야기를 반복하지 않으셔도 돼요.');
  const box = document.createElement('div'); box.className = 'sum';
  box.innerHTML = `<b>상담 전 정리 · ${esc(f.n)}</b><dl>${st.a.map((x) => `<dt>${esc(x[0].replace(/\?$/, ''))}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl>`;
  bl.appendChild(box); end();
  add('bot', '어떻게 될지(이길 수 있는지, 얼마를 받는지)는 변호사가 비공개 상담에서 직접 판단해요.');
  nextCta();
}
function slots() {
  const out = [], d = new Date(), W = '일월화수목금토';
  while (out.length < 6) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w === 0) continue; (w === 6 ? ['10:00', '11:30'] : ['10:00', '14:00', '19:30']).forEach((tm) => { if (out.length < 6) out.push(`${d.getMonth() + 1}월 ${d.getDate()}일(${W[w]}) ${tm}`); }); }
  return out;
}
function book() {
  st = st || { id: '', a: [] };
  add('bot', '상담 방법을 골라 주세요.');
  chips(['전화', '화상', '사무소 방문'], (v) => { st.way = v; add('bot', '편한 시간을 골라 주세요.'); chips(slots(), (s) => { st.slot = s; contact(); }); });
}
function contact() {
  add('bot', '연락받을 곳을 알려 주세요. 이 칸은 대화에 남지 않아요.');
  const f = document.createElement('form'); f.className = 'mini';
  f.innerHTML = '<input name="n" placeholder="성함 또는 가명" aria-label="성함 또는 가명" autocomplete="name"><input name="p" type="tel" inputmode="tel" placeholder="010-0000-0000" aria-label="연락처" autocomplete="tel"><label><input type="checkbox" name="c"> 가족이 휴대폰을 봐요 (문자·카톡 없이 전화만)</label><label><input type="checkbox" name="g"> 개인정보 수집·이용에 동의합니다</label><button>비공개 상담 예약하기</button><p>상담 연락에만 쓰고, 상담하지 않으면 정해진 기간 뒤 지웁니다.</p>';
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!f.n.value.trim() || !PHONE.test(f.p.value.trim())) return toast('성함(가명)과 휴대폰 번호를 확인해 주세요.');
    if (!f.g.checked) return toast('개인정보 동의에 표시해 주세요.');
    const careful = f.c.checked; f.remove(); add('me', '연락처를 남겼어요');
    add('bot', `비공개 상담 예약 요청을 받았어요.\n· ${st.slot}, ${st.way}\n` + (st.id ? `· ${FLOW[st.id].n} (정리한 내용 함께 전달)\n` : '') + '\n변호사가 확인한 뒤 연락드려요.' + (careful ? ' 문자·카톡 없이 그 시간에 전화로만 연락드릴게요.' : ''));
    add('bot', '견본 홈페이지라 실제로 접수되거나 연락이 가지는 않아요.', 'warn');
    st = null; chips([{ t: '처음으로', v: 'home' }], startPick);
  });
  bl.appendChild(f); end(); f.n.focus();
}
// 적은 글: 실제 로봄 보미(law-kit)의 규칙과 변호사 승인 답으로 고른다(assets/bomi-rules.js, law-kit에서 자동 생성)
const BR = window.BOMI;
const R = (x) => new RegExp(x[0], x[1]);
const BRX = BR && { QD: R(BR.QD), QP: R(BR.QP), QL: R(BR.QL), CB: R(BR.COURT_BAD), CO: R(BR.COST_OK), CX: R(BR.COST_BAD), qa: BR.qa.map((x) => ({ ...x, re: R(x.re) })) };
function pick(text) { // law-kit src/core/botrules.js pick()와 같은 순서
  const t = String(text).slice(0, BR.MAX).trim(), q = BRX.qa, say = (kind, o = {}) => ({ kind, cta: true, mask: false, ...o });
  if (!t) return say('unknown', { answer: BR.msgs.unknown });
  const exact = q.findIndex((x) => x.q === t);
  if (exact >= 0) return say('q', { answer: q[exact].a, cta: q[exact].cta });
  if (BRX.QD.test(t)) return say('danger', { answer: BR.msgs.danger });
  if (BRX.QP.test(t)) return say('private', { answer: BR.msgs.private, mask: true });
  const found = q.findIndex((x) => x.re.test(t));
  if (BRX.QL.test(t)) {
    const ok = found === 6 || (found === 2 && !BRX.CB.test(t)) || (found === 3 && BRX.CO.test(t) && !BRX.CX.test(t));
    if (!ok) return say('legal', { answer: BR.msgs.legal });
  }
  if (found >= 0) return say('q', { answer: q[found].a, cta: q[found].cta });
  return say('unknown', { answer: BR.msgs.unknown });
}
// 사무소 서버(law-kit)에 설치되면 그 서버의 보미가 직접 답한다(body data-bot). 견본(아티팩트)에서는 위 규칙으로 답한다.
const SERVER = document.body.dataset.bot || '';
let first = true;
async function askBot(text) {
  if (SERVER) {
    try { const r = await fetch(SERVER, { method: 'POST', body: new URLSearchParams({ q: text, first: first ? '1' : '0' }), credentials: 'same-origin' }); const j = await r.json(); first = false; if (!j.error) return { kind: j.kind, answer: j.text, cta: !!j.cta, mask: !!j.mask }; } catch (e) {}
  }
  return pick(text);
}
const faqChips = () => { add('bot', '자주 묻는 질문이에요. 골라 주세요.'); chips(BRX.qa.map((x) => x.q), (v) => answer(v, true)); };
async function answer(t, picked) {
  const r = await askBot(t);
  if (!picked) add('me', r.mask ? '···' : t); // 이름·번호 같은 개인 내용은 화면에서도 가린다
  add('bot', r.answer, r.kind === 'danger' ? 'warn' : '');
  const id = Object.keys(KW).find((k) => KW[k].test(t));
  if (r.kind === 'legal' && id) { add('bot', `대신 ${FLOW[id].n} 상황을 정리해서 변호사에게 먼저 전해 드릴 수 있어요.`); return chips([{ t: '네, 정리해 주세요', v: id, pri: true }, { t: '변호사 비공개 상담 예약', v: 'book' }], (v) => v === 'book' ? book() : begin(v)); }
  if (r.kind === 'unknown') return chips([{ t: '변호사 비공개 상담 예약', v: 'book', pri: true }, { t: '자주 묻는 질문', v: 'faq' }, { t: '처음으로', v: 'home' }], (v) => v === 'book' ? book() : v === 'faq' ? faqChips() : startPick());
  if (r.cta) return nextCta();
  chips([{ t: '자주 묻는 질문', v: 'faq' }, { t: '처음으로', v: 'home' }], (v) => v === 'faq' ? faqChips() : startPick());
}
$('#bi').addEventListener('submit', (e) => {
  e.preventDefault(); const inp = $('#bq'), t = inp.value.trim().slice(0, 200); inp.value = ''; if (!t) return;
  bl.querySelectorAll('.chips').forEach((c) => c.remove());
  if (BRX) return answer(t, false);
  add('me', t); add('bot', MSG.unk); startPick();
});
}
