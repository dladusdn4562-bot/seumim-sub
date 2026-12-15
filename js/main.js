/* SEUMIM 서브페이지 (Shop) */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 단위 (스크롤바 제외) : 메인페이지와 같은 방식 ---------- */
  let u = 1;
  const K = parseFloat(getComputedStyle(root).getPropertyValue('--k')) || 1;
  const setUnit = () => {
    const uf = root.clientWidth / 1920;
    u = uf * K;
    root.style.setProperty('--uf', uf + 'px');
    root.style.setProperty('--u', u + 'px');
  };
  setUnit();
  window.addEventListener('resize', setUnit);

  /* ---------- 상단바 : 스크롤하면 얇게 ---------- */
  const gnb = document.getElementById('gnb');
  const onScroll = () => gnb.classList.toggle('is-scrolled', window.scrollY > 80 * u);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 아직 연결 안 된 링크는 맨 위로 튀지 않게
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a && a.getAttribute('href') === '#') e.preventDefault();
  });

  /* ---------- 카테고리 : 주소의 #값으로 라인 고르기 ---------- */
  const shop = document.getElementById('shop');
  const lines = [...document.querySelectorAll('.line')];
  const cates = [...document.querySelectorAll('.cate a')];
  const showLine = () => {
    const key = location.hash.slice(1);
    const on = lines.some((l) => l.dataset.line === key) ? key : 'all';
    lines.forEach((l) => { l.hidden = on !== 'all' && l.dataset.line !== on; });
    cates.forEach((a) => {
      if (a.getAttribute('href') === '#' + on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  const toList = () => shop.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  showLine();
  if (location.hash.length > 1) toList();
  window.addEventListener('hashchange', () => { showLine(); toList(); });

  /* ---------- 정렬 : 대표 상품은 그대로, 라인 안의 일반 상품 순서만 바꿈 ---------- */
  const sort = document.getElementById('sort');
  const sortBtn = sort.querySelector('.sort__btn');
  const sortList = sort.querySelector('.sort__list');
  const lists = [...document.querySelectorAll('.line__list')].map((ul) => ({ ul, items: [...ul.children] }));
  const openSort = (open) => {
    sortList.hidden = !open;
    sortBtn.setAttribute('aria-expanded', String(open));
  };
  sortBtn.addEventListener('click', () => openSort(sortList.hidden));
  sortList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sort]');
    if (!btn) return;
    const dir = { low: 1, high: -1 }[btn.dataset.sort] || 0;
    lists.forEach(({ ul, items }) => ul.append(...[...items].sort((a, b) => dir * (a.dataset.price - b.dataset.price))));
    sortList.querySelectorAll('[data-sort]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    sortBtn.querySelector('span').textContent = btn.textContent;
    openSort(false);
    sortBtn.focus();
  });
  document.addEventListener('click', (e) => { if (!sort.contains(e.target)) openSort(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !sortList.hidden) { openSort(false); sortBtn.focus(); }
  });

  /* ---------- 찜 하트 : 누른 상품의 data-id 를 브라우저(localStorage)에 저장 → 새로고침해도 유지 ---------- */
  const LIKE_KEY = 'seumim-likes';
  const likeBtns = [...document.querySelectorAll('.like')];
  // 저장소가 막혀 있거나 값이 깨져 있어도 하트는 눌리도록
  const loadLikes = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(LIKE_KEY));
      return new Set(Array.isArray(saved) ? saved : []);
    } catch { return new Set(); }
  };
  const saveLikes = (likes) => { try { localStorage.setItem(LIKE_KEY, JSON.stringify([...likes])); } catch { /* 저장 불가 : 이번 화면에서만 유지 */ } };
  const showLikes = (likes) => likeBtns.forEach((b) => b.setAttribute('aria-pressed', String(likes.has(b.dataset.id))));
  let likes = loadLikes();
  showLikes(likes);
  likeBtns.forEach((btn) =>
    btn.addEventListener('click', () => {
      const { id } = btn.dataset;
      if (!likes.delete(id)) likes.add(id);
      saveLikes(likes);
      showLikes(likes);
    })
  );
  // 다른 탭에서 누른 하트도 바로 반영
  window.addEventListener('storage', (e) => {
    if (e.key === LIKE_KEY || e.key === null) { likes = loadLikes(); showLikes(likes); }
  });
})();
