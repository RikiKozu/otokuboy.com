// otokuboy.com の動き（2026-12-28 作り直し）。どれも、動かなくても記事は読めるようにしてある（リンクはふつうに開ける）

// トップの大カテゴリ: 押すと、その場で中カテゴリの札が出る（JS が無ければカテゴリのページへ行く）
(() => {
  const aisle = document.querySelector('.aisle');
  if (!aisle) return;
  const panels = [...aisle.querySelectorAll('.panel')];
  const close = () => {
    aisle.classList.remove('has-open');
    panels.forEach(p => { p.classList.remove('is-open'); p.querySelector('.panel-open').setAttribute('aria-expanded', 'false'); });
  };
  const open = p => {
    close();
    aisle.classList.add('has-open');
    p.classList.add('is-open');
    p.querySelector('.panel-open').setAttribute('aria-expanded', 'true');
  };
  panels.forEach(p => {
    p.querySelector('.panel-open').addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); open(p);
      p.querySelector('.close').focus({preventScroll: true});
    });
    p.querySelector('.close').addEventListener('click', () => { close(); p.querySelector('.panel-open').focus({preventScroll: true}); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const byHash = () => { const p = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (p && p.classList.contains('panel')) open(p); };
  addEventListener('hashchange', byHash); byHash();
})();

// もうすぐ締切: 残りの日数を、いまの時刻（日本時間）で数える。過ぎた行は消す
(() => {
  const rows = [...document.querySelectorAll('.limit li[data-at]')];
  if (!rows.length) return;
  const day = t => Math.floor((t + 9 * 3600e3) / 864e5), now = Date.now();
  rows.forEach(li => {
    const at = Date.parse(li.dataset.at), left = li.querySelector('.left'), n = day(at) - day(now);
    if (at < now) { li.remove(); return; }
    if (n < 2) { left.classList.add('word'); left.innerHTML = `<b>${n ? '明日' : '今日'}</b>まで`; if (!n) li.classList.add('now'); }
    else left.innerHTML = `あと<b>${n}</b>日`;
  });
  document.querySelectorAll('.limit').forEach(box => { if (!box.querySelector('li')) box.hidden = true; });
})();

// 記事の一覧: キーワードでしぼる＋「もっと見る」
document.querySelectorAll('.cards[data-page]').forEach(box => {
  const cards = [...box.querySelectorAll('.card')], slot = box.querySelector('.ad-slot'), step = +box.dataset.page || 12;
  const area = box.closest('.latest'), input = area.querySelector('.finder input'), count = area.querySelector('.finder .count'), more = area.querySelector('.more'), none = area.querySelector('.none');
  let shown = step;
  const draw = () => {
    const q = (input ? input.value : '').normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hit = cards.filter(c => q.every(w => c.dataset.k.includes(w)));
    cards.forEach(c => { c.hidden = true; });
    hit.slice(0, shown).forEach(c => { c.hidden = false; });
    if (count) { count.hidden = !q.length; count.textContent = hit.length + '本'; }
    if (slot) slot.hidden = q.length > 0;
    if (more) more.hidden = hit.length <= shown;
    if (none) none.hidden = hit.length > 0;
    box.classList.toggle('finding', q.length > 0);
    if (q.length && area.getBoundingClientRect().top < -80) area.scrollIntoView();   // しぼって短くなっても、検索の欄を見える所に残す
  };
  if (input) input.addEventListener('input', () => { shown = step; draw(); });
  if (more) more.querySelector('button').addEventListener('click', () => { shown += step; draw(); });
  draw();
});

// 公式の画像（バナー）。楽天の管理画面が出したタグを <noscript> にそのまま置いてあるので、画面に近づいたら1文字も変えずに差しこむ（はじめに全部を読みこまないため）。
// 出ないとき（広告を消す設定など）は、公式のページへのふつうのリンクに替える。終わった物（data-z）は、読者の時計で消す
document.querySelectorAll('[data-z]').forEach(e => { if (Date.now() > Date.parse(e.dataset.z)) e.remove(); });
(() => {
  const put = box => {
    const n = box.querySelector('noscript');
    if (!n) return;
    const tag = n.textContent;
    n.remove(); box.insertAdjacentHTML('beforeend', tag);
    const im = box.querySelector('img');
    const off = () => { const a = document.createElement('a'); a.href = box.dataset.to; a.rel = 'noopener'; a.target = '_blank'; a.textContent = '公式ページを見る'; box.replaceChildren(a); box.classList.add('off'); };
    im ? im.addEventListener('error', off) : off();
  };
  const all = [...document.querySelectorAll('.bn-i')].filter(b => b.querySelector('noscript'));
  if (!window.IntersectionObserver) { all.forEach(put); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const next = e.target.closest('.bn').nextElementSibling, b = next && next.matches('.bn') && next.querySelector('.bn-i');
    [e.target, b].forEach(x => { if (x) { io.unobserve(x); put(x); } });      // 横に流す列は、次の1枚も用意しておく
  }), {rootMargin: '700px 0px'});
  all.forEach(b => io.observe(b));
})();

// 記事の動画: 押すとその場で YouTube を再生する（押すまで YouTube には接続しない）
document.querySelectorAll('a.video[data-yt]').forEach(a => {
  a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
    f.title = 'YouTube 動画'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.className = 'yt' + (a.classList.contains('tall') ? ' tall' : '');
    a.replaceWith(f);
  });
});

// 記事の画像: タップで大きく見る。もう一度タップ・Esc・背景で閉じる
(() => {
  const figs = document.querySelectorAll('.a-body .fig img');
  if (!figs.length || !window.HTMLDialogElement) return;
  const dlg = document.createElement('dialog');
  dlg.className = 'zoom';
  dlg.innerHTML = '<button type="button" aria-label="とじる">×</button><div><img alt=""></div>';
  document.body.appendChild(dlg);
  const big = dlg.querySelector('img');
  dlg.addEventListener('click', () => dlg.close());
  figs.forEach(im => {
    im.closest('.fig').classList.add('z');
    im.tabIndex = 0; im.setAttribute('role', 'button'); im.setAttribute('aria-label', (im.alt || '画像') + '（大きく見る）');
    const open = () => { big.src = im.currentSrc || im.src; big.alt = im.alt; dlg.showModal(); dlg.querySelector('div').scrollTo(0, 0); };
    im.addEventListener('click', open);
    im.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
})();

// 右上の「カテゴリ」: どのページからでも、大 → 中 → 小 のカテゴリへ。今いる大カテゴリを開いた状態で出す
(() => {
  const btn = document.querySelector('.menu-btn'), dlg = document.getElementById('menu');
  if (!btn || !dlg || !dlg.showModal) return;
  const cur = document.body.dataset.big;
  btn.addEventListener('click', () => {
    dlg.querySelectorAll('details').forEach(d => { d.open = d.dataset.big === cur; });
    dlg.showModal(); dlg.scrollTo(0, 0);
  });
  // スマホ: 読み進めている間は本文に重ならないように隠し、少し戻ると出す
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - last) < 6) return;
    btn.classList.toggle('away', y > last && y > 260);
    last = y;
  }, {passive: true});
  dlg.querySelector('.menu-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.menu-home a')) dlg.close(); });
})();

// もくじ: スマホは、本文に入ると右下に「もくじ」ボタンが出る。PC は、いま読んでいる見出しを右の欄で示す
(() => {
  const list = document.querySelector('.a-body .toc ol'), side = document.querySelector('.toc-side');
  const heads = [...document.querySelectorAll('.a-body > h2[id]')], body = document.querySelector('.a-body');
  if (!list || !heads.length) return;
  let btn;
  if (window.HTMLDialogElement) {
    const dlg = document.createElement('dialog');
    btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'toc-btn'; btn.textContent = 'もくじ';
    dlg.className = 'sheet'; dlg.setAttribute('aria-label', 'もくじ');
    dlg.innerHTML = '<p>もくじ<button type="button" aria-label="とじる">×</button></p><ol>' + list.innerHTML + '</ol>';
    document.body.append(btn, dlg);
    btn.addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('a, button')) dlg.close(); });
  }
  const items = side ? [...side.querySelectorAll('li')] : [];
  let wait = false;
  const mark = () => {
    wait = false;
    const tops = heads.map(h => h.getBoundingClientRect().top), k = tops.filter(t => t < innerHeight * .35).length - 1;
    if (btn) btn.classList.toggle('on', tops[0] < innerHeight * .6 && body.getBoundingClientRect().bottom > innerHeight * .8);
    items.forEach((li, i) => li.classList.toggle('here', i === k));
  };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, {passive: true});
  mark();
})();

// 記事を送る: スマホの共有メニュー（LINE など）を開く。使えない端末では出さない
document.querySelectorAll('.share').forEach(b => {
  if (!navigator.share) return;
  b.hidden = false;
  b.addEventListener('click', () => navigator.share({title: document.title, url: document.querySelector('link[rel=canonical]').href}).catch(() => {}));
});

// アクセス解析（Google アナリティクス）。ページが出そろってから読むので、表示は遅くならない。
// 数えないもの: otokuboy.com 以外（手元の確認）・自動の点検・運営者の端末（https://otokuboy.com/?own=1 を一度開いた端末。戻すときは ?own=0）
(() => {
  const id = document.documentElement.dataset.ga;
  if (!id) return;
  let own = false;
  try {
    const q = new URLSearchParams(location.search).get('own');
    if (q === '1') localStorage.setItem('own', '1');
    if (q === '0') localStorage.removeItem('own');
    own = localStorage.getItem('own') === '1';
    if (q === '1' || q === '0') {
      const n = document.createElement('p');
      n.className = 'own-note'; n.setAttribute('role', 'status');
      n.textContent = own ? 'この端末で見た分は、アクセス数に数えません' : 'この端末で見た分も、アクセス数に数えます';
      document.body.append(n);
      setTimeout(() => n.remove(), 8000);
    }
  } catch (e) { /* 保存できない端末では、ふつうに数える */ }
  if (own || navigator.webdriver || !/(^|\.)otokuboy\.com$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  // 広告を出し分けるための機能は使わない。ヨーロッパでは、同意の画面が無いので Cookie も使わない
  gtag('consent', 'default', {ad_storage: 'denied', analytics_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
    region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ')});
  gtag('set', 'allow_google_signals', false);
  gtag('set', 'allow_ad_personalization_signals', false);
  gtag('js', new Date());
  const go = () => {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
    document.head.append(s);
  };
  const later = () => { 'requestIdleCallback' in window ? requestIdleCallback(go, {timeout: 2500}) : setTimeout(go, 800); };
  document.readyState === 'complete' ? later() : addEventListener('load', later);
})();
