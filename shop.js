// 楽天・Amazon の専用ページ（/rakuten/・/amazon/）の動き。動かなくても、組み立てた時点の内容で読める
(() => {
  const main = document.querySelector('.shop');
  if (!main) return;
  const slug = main.className.match(/shop-(\w+)/)[1];
  // 手元の下見だけ ?now=2027-01-01T09:00 で日付を変えられる
  const local = /^(127\.|localhost)/.test(location.hostname), q = new URLSearchParams(location.search).get('now');
  const NOW = local && q ? Date.parse(q + (q.length > 10 ? ':00+09:00' : 'T09:00:00+09:00')) : Date.now();
  const day = t => Math.floor((t + 9 * 3600e3) / 864e5);                       // 日本時間の日の番号
  const ymd = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const WD = '日月火水木金土';
  const jd = s => { const [y, m, d] = s.split('-').map(Number); return `${m}月${d}日（${WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}）`; };
  const jt = s => { const [h, m] = s.slice(11, 16).split(':'); return `${+h}:${m}`; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const today = day(NOW);

  // カードとクーポン: 終わった物を消し、「開催中・あと◯日」を数え直す（shops/render.py の state() と同じ決まり）
  main.querySelectorAll('[data-b1]').forEach(el => {
    const t = k => el.dataset[k] ? Date.parse(el.dataset[k]) : 0, b0 = t('b0'), b1 = t('b1'), e0 = t('e0'), st = el.querySelector('.st');
    if (NOW > b1) { el.remove(); return; }
    let c, w;
    if (NOW >= b0) { const n = day(b1) - today; c = 'on'; w = n === 0 ? '今日まで' : n === 1 ? '明日まで' : `開催中・あと${n}日`; }
    else if (e0 && e0 <= NOW) { c = 'ready'; w = el.dataset.get ? 'クーポン配布中' : 'エントリー受付中'; }
    else { const n = day(e0 || b0) - today, v = e0 && !el.dataset.get ? 'エントリー開始' : 'はじまる'; c = 'soon'; w = n === 0 ? `今日${v}` : n === 1 ? `明日${v}` : `${n}日後に${v}`; }
    if (st.classList.contains('sh')) {      // 買う物から選ぶ: 短い言い方（shops/render.py の brief() と同じ）
      const n = day(b0) - today;
      w = c === 'on' ? w.replace('開催中・', '') : c === 'ready' ? (el.dataset.get ? '配布中' : '受付中') : n === 0 ? '今日から' : n === 1 ? '明日から' : `${n}日後から`; c = 'sh ' + c;
    }
    st.className = 'st ' + c; st.textContent = w;
  });
  main.querySelectorAll('.gd > div').forEach(b => { if (!b.querySelector('a')) b.remove(); });      // 買う物から選ぶ: 空になった行
  main.querySelectorAll('.deals,.ticks,.gd').forEach(b => { if (!b.children.length) b.closest('.s-sec').hidden = true; });

  // 買う物から選ぶ: スマホでは、ボタンを並べて、押した物だけを下に出す（全部ならべると2画面ぶんになるので）
  const small = matchMedia('(max-width:899px)').matches, gd = main.querySelector('.gd');
  if (small && gd && gd.children.length > 3) {
    const rows = [...gd.children], tabs = document.createElement('div');
    tabs.className = 'gd-tabs';
    rows.forEach((r, n) => {
      const b = document.createElement('button');
      b.type = 'button'; b.innerHTML = `${r.querySelector('h3').innerHTML}<small>${r.querySelectorAll('a').length}つ</small>`;
      r.id = r.id || 'gd-' + n; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', r.id);
      b.addEventListener('click', () => {
        const on = b.getAttribute('aria-expanded') !== 'true';
        [...tabs.children].forEach((x, k) => { const y = on && k === n; x.setAttribute('aria-expanded', y); rows[k].classList.toggle('on', y); });
      });
      tabs.append(b);
    });
    gd.before(tabs); gd.classList.add('fold');
  }

  // いまやること: 期間のものだけ出す。毎月の日は、いちばん近い1回だけ。すんだ印はこの端末に覚える
  const box = main.querySelector('.todo'), KEY = 'ob-todo-' + slug;
  if (box) {
    let done = {};
    try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* 覚えられない端末では、印はその場だけ */ }
    const seen = {};
    const draw = () => {
      const on = [...box.children].filter(li => !li.hidden);
      main.querySelector('.none-t').hidden = on.length > 0;
    };
    [...box.children].forEach(li => {
      const a = Date.parse(li.dataset.from), z = Date.parse(li.dataset.to), rep = li.dataset.rep;
      let show = NOW >= a && NOW <= z + 59e3;
      if (show && rep) { if (seen[rep]) show = false; seen[rep] = 1; }
      li.hidden = !show;
      const n = day(z) - today, by = li.querySelector('.by');
      if (rep) { const k = Math.round(Date.parse(li.dataset.day + 'T00:00:00Z') / 864e5) - today; if (k === 0) { by.textContent = '今日だけ（23:59 まで）'; li.classList.add('hot'); } else if (k === 1) by.textContent = `明日 ${jd(li.dataset.day)}の1日だけ`; }
      else if (n === 0) { by.textContent = li.dataset.dateonly ? '今日まで' : `今日 ${jt(li.dataset.to)} まで`; li.classList.add('hot'); }      // dateonly: 公式に時刻が書いていない締切
      else if (n === 1) by.textContent = li.dataset.dateonly ? '明日まで' : `明日 ${jt(li.dataset.to)} まで`;
      const c = li.querySelector('input'), id = li.dataset.id;
      c.checked = !!done[id]; li.classList.toggle('done', c.checked);
      c.addEventListener('change', () => {
        li.classList.toggle('done', c.checked);
        if (c.checked) done[id] = Date.now(); else delete done[id];
        Object.keys(done).forEach(k => { if (Date.now() - done[k] > 90 * 864e5) delete done[k]; });
        try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* 同上 */ }
      });
    });
    draw();
    // スマホでは、はじめの3つだけ出す
    const open = [...box.children].filter(li => !li.hidden && !li.classList.contains('done')), rest = open.slice(3);
    if (small && rest.length > 1) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'todo-m'; b.textContent = `ほかの${rest.length}つを見る`;
      rest.forEach(li => li.classList.add('rest'));
      b.addEventListener('click', () => { rest.forEach(li => li.classList.remove('rest')); b.remove(); });
      box.after(b);
    }
  }

  // カレンダー: 日を選ぶと、その日にあることを出す
  const raw = document.getElementById('shop-cal'), panel = main.querySelector('.dayp');
  if (raw && panel) {
    const D = JSON.parse(raw.textContent), btns = [...main.querySelectorAll('.dy')];
    const li = (k, t, s, id) => `<li class="k-${k}">${id ? `<a href="#d-${esc(id)}">${esc(t)}</a>` : `<b>${esc(t)}</b>`}${s ? `<span>${esc(s)}</span>` : ''}</li>`;
    const show = s => {
      btns.forEach(b => { const on = b.dataset.d === s; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
      const dd = +s.slice(8), g = {a: '', p: '', z: '', o: ''};
      D.repeat.filter(r => r.days.includes(dd)).forEach(r => { g.p += li('point', `${r.n}：${r.g}`, r.w); });
      D.items.forEach(i => {
        const [b0, b1] = i.b, [e0, e1] = i.e || [], id = document.getElementById('d-' + i.id) ? i.id : '';
        const act = i.get ? 'クーポンを取れる' : 'エントリーできる';
        if (e0 && e0.slice(0, 10) === s && e0 !== b0) g.a += li(i.k, i.n, `${jt(e0)} から${act}`, id);
        if (b0.slice(0, 10) === s && !i.u && i.k !== 'deadline') g.a += li(i.k, i.n, `${jt(b0)} から・${i.g}`, id);
        if (e1 && e1.slice(0, 10) === s && e1 !== b1) g.z += li(i.k, i.n, `${jt(e1)} まで${act}`, id);
        if (b1.slice(0, 10) === s) g.z += li(i.k, i.n, i.x ? 'この日まで' : `${jt(b1)} まで`, id);      // x: 公式に時刻が書いていない締切
        if (i.k !== 'deadline' && b0.slice(0, 10) < s && b1.slice(0, 10) > s) g.o += li(i.k, i.n, `${jd(b1.slice(0, 10))}${jt(b1)} まで・${i.g}`, id);
      });
      const part = (t, h) => h ? `<p class="dh">${t}</p><ul class="dl">${h}</ul>` : '';
      panel.innerHTML = `<h3>${jd(s)}</h3>` + (part('毎月の日', g.p) + part('この日にはじまる', g.a) + part('この日でおわる', g.z) + part('開催中', g.o) || '<p class="lead-s">いま分かっている予定はありません。</p>');
    };
    const t = ymd(today);
    btns.forEach(b => {
      b.classList.toggle('today', b.dataset.d === t); b.classList.toggle('past', b.dataset.d < t);
      b.addEventListener('click', () => show(b.dataset.d));
    });
    main.querySelectorAll('.wk').forEach(w => { const l = [...w.querySelectorAll('.dy')].pop(); if (l.dataset.d < t) w.hidden = true; });
    show(btns.some(b => b.dataset.d === t) ? t : btns[0].dataset.d);
  }

  // 右下の「もくじ」（記事のページと同じ形）
  const nav = main.querySelector('.s-nav');
  if (nav && window.HTMLDialogElement) {
    const dlg = document.createElement('dialog'), btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'toc-btn'; btn.textContent = 'もくじ';
    dlg.className = 'sheet'; dlg.setAttribute('aria-label', 'もくじ');
    dlg.innerHTML = '<p>もくじ<button type="button" aria-label="とじる">×</button></p><ol>' + [...main.querySelectorAll('.s-sec')].filter(s => !s.hidden).map(s => `<li><a href="#${s.id}">${esc(s.querySelector('h2').textContent)}</a></li>`).join('') + '</ol>';
    document.body.append(btn, dlg);
    btn.addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('a, button')) dlg.close(); });
    [...nav.children].forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s && s.hidden) a.hidden = true; });
    let wait = false;
    const mark = () => { wait = false; btn.classList.toggle('on', nav.getBoundingClientRect().bottom < 0); };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(mark); } }, {passive: true});
    mark();
  }
})();
