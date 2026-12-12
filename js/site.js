{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* 처음 등장: 가운데 로고 → 머리글 자리로 */
  const sp = document.querySelector('.splash'), go = () => document.body.classList.add('loaded');
  const skip = matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash.length > 1 || scrollY > 40;
  if (!sp || skip) { sp && sp.remove(); requestAnimationFrame(go); }
  else {
    document.body.classList.add('splashing');
    let done = false;
    const fly = () => {
      if (done) return; done = true;
      const lg = sp.querySelector('.sp-logo'), to = document.querySelector('.logo img');
      const a = lg.getBoundingClientRect(), b = to.getBoundingClientRect();
      const s = b.height / a.height;
      lg.style.transform = `translate(${b.left - a.left}px,${b.top - a.top}px) scale(${s})`;
      sp.classList.add('out');
      setTimeout(() => { document.body.classList.remove('splashing'); go(); }, 520);
      setTimeout(() => sp.remove(), 900);
    };
    const imgs = [...sp.querySelectorAll('img')].map(i => i.decode ? i.decode().catch(() => {}) : 0);
    Promise.race([Promise.all(imgs), new Promise(r => setTimeout(r, 1200))]).then(() => {
      void sp.offsetWidth; sp.classList.add('on');
      setTimeout(fly, 2000);
    });
    setTimeout(fly, 4500);
    sp.addEventListener('click', fly);
  }

  /* 휴대폰 화면은 실제 크기(360×740)로 그리고, 자리에 맞게 통째로 줄인다 */
  const PW = 360, PH = 740;
  $$('.phone').forEach(ph => {
    const w = document.createElement('div'); w.className = 'pw' + (ph.classList.contains('rv') ? ' rv' : '');
    ph.classList.remove('rv'); ph.before(w); w.append(ph);
  });
  const fit = () => {
    const mob = innerWidth < 768, head = mob ? 60 : 72;
    $$('.pw').forEach(w => {
      const sec = w.closest('.feat, .all-stage, .ask');
      let h = Math.min(700, innerHeight - head - 56);
      if (mob) {
        const t = sec && sec.querySelector('.feat-t, .all-t, .ask-t');
        h = innerHeight - head - (t ? t.offsetHeight : 0) - 46;
      }
      const wmax = mob ? innerWidth - 48 : 360;
      const s = Math.max(.45, Math.min(1, h / PH, wmax / PW));
      w.style.width = PW * s + 'px'; w.style.height = PH * s + 'px';
      w.firstElementChild.style.transform = `scale(${s})`;
    });
  };
  fit(); addEventListener('resize', fit);
  document.fonts && document.fonts.ready.then(fit);

  /* 나타나기 */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => rio.observe(el));

  /* 영상: 보일 때만 재생 */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !still) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: .2 });
  $$('video.mv, video.hv').forEach(v => vio.observe(v));

  /* 휴대폰 화면: 앱을 쓰는 영상처럼 한 줄씩 흘러감 */
  $$('.phone .chat').forEach(chat => {
    const items = [...chat.children];
    let alive = false, running = false;
    const typing = document.createElement('div'); typing.className = 'typing hide'; typing.innerHTML = '<i></i><i></i><i></i>';
    const reset = () => { items.forEach(el => el.classList.add('hide')); chat.scrollTop = 0; chat.querySelectorAll('.press').forEach(b => b.classList.remove('press')); };
    if (still) return;
    reset();
    const play = async () => {
      if (running) return; running = true;
      while (alive) {
        for (const el of items) {
          if (!alive) break;
          const mine = !(el.matches('.m:not(.me), .card'));
          if (!mine) { el.before(typing); typing.classList.remove('hide'); chat.scrollTop = chat.scrollHeight; await wait(900); typing.classList.add('hide'); await wait(120); }
          else await wait(el.matches('.tm') ? 200 : 600);
          el.classList.remove('hide'); chat.scrollTop = chat.scrollHeight;
          const btn = el.querySelector('.btns button');
          if (btn) { await wait(1300); btn.classList.add('press'); await wait(260); btn.classList.remove('press'); }
          await wait(el.classList.contains('card') ? 1400 : 900);
        }
        await wait(3200);
        items.forEach(el => el.classList.add('hide')); chat.scrollTop = 0; await wait(500);
      }
      running = false;
    };
    new IntersectionObserver(es => es.forEach(e => {
      alive = e.isIntersecting;
      if (alive) play(); else { reset(); }
    }), { threshold: .35 }).observe(chat);
  });

  /* 머리글 그림자 · 큰 글자 · 한 곳에서 */
  const hd = $('#hd'), huge = $('.huge span'), crew = $('.crew'), all = $('#all'), words = $$('#words span');
  const onScroll = () => {
    hd.classList.toggle('sh', scrollY > 8);
    if (huge && !still) {
      const r = crew.getBoundingClientRect(), p = clamp((innerHeight - r.top) / (innerHeight + r.height));
      huge.style.transform = `translateX(${(0.5 - p) * 40}%)`;
    }
    if (all && innerWidth >= 768) {
      const r = all.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
      const n = Math.floor(p * (words.length + 2) * 1.05);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
      all.classList.toggle('done', n > words.length + .5);
    }
  };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();
  if (innerWidth < 768 && all) {
    new IntersectionObserver(es => es.forEach(async e => {
      if (!e.isIntersecting) return;
      for (const w of words) { w.classList.add('on'); await wait(still ? 0 : 380); }
      await wait(still ? 0 : 700); all.classList.add('done');
    }), { threshold: .3 }).observe($('.all .pw') || $('.all .phone'));
  }

  /* 떠 있는 단추(상담·맨 위로): 첫 화면을 지나면 보이고, 신청서 칸에서는 숨김 */
  const fab = $('.fab'), askSec = $('#ask'); let atAsk = false;
  const fabSet = () => fab.classList.toggle('on', scrollY > innerHeight * .6 && !atAsk);
  new IntersectionObserver(es => es.forEach(e => { atAsk = e.isIntersecting; fabSet(); })).observe(askSec);
  addEventListener('scroll', fabSet, { passive: true });

  /* 직원 카드: 휴대폰에서 옆으로 넘기기 + 저절로 넘어가기 */
  const rail = $('.cards3'), dots = $$('.cc-dots i');
  if (rail) {
    let touched = false, idx = 0;
    const cardsEl = [...rail.children];
    const mark = () => {
      const c = rail.scrollLeft + rail.clientWidth / 2;
      idx = cardsEl.reduce((b, el, i) => Math.abs(el.offsetLeft + el.offsetWidth / 2 - c) < Math.abs(cardsEl[b].offsetLeft + cardsEl[b].offsetWidth / 2 - c) ? i : b, 0);
      dots.forEach((d, i) => d.classList.toggle('on', i === idx));
    };
    rail.addEventListener('scroll', mark, { passive: true });
    ['touchstart', 'pointerdown', 'wheel'].forEach(ev => rail.addEventListener(ev, () => touched = true, { passive: true }));
    let seen = false;
    new IntersectionObserver(es => es.forEach(e => seen = e.isIntersecting), { threshold: .5 }).observe(rail);
    if (!still) setInterval(() => {
      if (touched || !seen || innerWidth >= 768) return;
      const n = cardsEl[(idx + 1) % cardsEl.length];
      rail.scrollTo({ left: n.offsetLeft - (rail.clientWidth - n.offsetWidth) / 2, behavior: 'smooth' });
    }, 3200);
  }

  /* 안심 기준 카드: 겹친 알림이 하나씩 앞으로 */
  const nts = $$('.stack .nt'); let ni = 0;
  const turn = () => nts.forEach((n, i) => { n.className = 'nt p' + ((i - ni + nts.length) % nts.length); });
  turn(); if (!still && nts.length) setInterval(() => { ni = (ni + 1) % nts.length; turn(); }, 2600);

  /* 사전 신청: 구글 시트 주소(FORM_ENDPOINT)가 있으면 저장, 없으면 복사 후 카카오톡 채널로 */
  const FORM_ENDPOINT = ''; // 구글 시트 연결 뒤 Apps Script 웹 앱 주소를 넣는다
  const toast = $('#toast'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 5200); };
  $('#form').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, v = n => (f.elements[n].value || '').trim();
    const need = [['office', '사무소 이름을'], ['name', '성함을'], ['tel', '연락처를'], ['why', '참여하고 싶은 이유를']];
    const miss = need.find(([n]) => !v(n));
    if (miss) { f.elements[miss[0]].focus(); say(`${miss[1]} 적어 주세요`); return; }
    const ag = ['ag_feedback', 'ag_cost', 'ag_contract', 'ag_privacy'].find(n => !f.elements[n].checked);
    if (ag) { f.elements[ag].focus(); say('베타 참여 약속 네 가지에 모두 동의해 주세요'); return; }
    const want = $$('input[name=want]:checked', f).map(i => i.value).join(', ');
    const data = { office: v('office'), site: v('site'), name: v('name'), tel: v('tel'), email: v('email'), want, why: v('why'), agreed: '제품 개선 협조·실비 부담·계약 서명·개인정보 동의', page: location.href };
    const btn = f.querySelector('button[type=submit]');
    if (FORM_ENDPOINT) {
      btn.disabled = true; btn.textContent = '보내는 중…';
      try {
        await fetch(FORM_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
        f.reset(); btn.textContent = '신청이 접수됐어요';
        say('사전 신청이 접수됐어요. 꼼꼼히 읽고 연락드릴게요');
        setTimeout(() => { btn.disabled = false; btn.textContent = '사전 신청하기'; }, 6000);
        return;
      } catch (err) { btn.disabled = false; btn.textContent = '사전 신청하기'; }
    }
    const text = `[로봄 베타 사전 신청]\n사무소: ${data.office}${data.site ? `\n홈페이지: ${data.site}` : ''}\n성함: ${data.name}\n연락처: ${data.tel}${data.email ? `\n이메일: ${data.email}` : ''}${want ? `\n써 보고 싶은 일: ${want}` : ''}\n참여 이유: ${data.why}\n동의: ${data.agreed}`;
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (err) {}
    say(copied ? '신청 내용을 복사했어요. 열리는 카카오톡 채널에 붙여 넣어 보내 주세요' : '카카오톡 채널이 열려요. 적으신 내용을 보내 주세요');
    setTimeout(() => window.open('https://pf.kakao.com/_Zxgxakn/chat', '_blank', 'noopener'), 600);
  });
}
