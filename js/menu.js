/* 휴대폰 메뉴 단추 */
(() => {
  const hd = document.getElementById('hd'), b = hd && hd.querySelector('.menu-btn');
  if (!b) return;
  const set = on => { hd.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? '메뉴 닫기' : '메뉴 열기'); document.body.classList.toggle('menu-open', on); };
  b.addEventListener('click', () => set(!hd.classList.contains('open')));
  hd.querySelectorAll('.gnb a').forEach(a => a.addEventListener('click', () => set(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
})();
