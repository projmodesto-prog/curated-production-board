(function () {
  'use strict';
  const board = document.querySelector('.board');
  if (!board || typeof fetchExtraSheetOnce !== 'function') return;
  const tv = window.matchMedia('(min-width: 961px)');
  const options = new Map([
    ['original','original'],['grinch automatico','auto'],['verde clasico','classic'],
    ['navidad nocturna','night'],['whoville','village'],
    ['grinch aleatorio cada 20 segundos','random']
  ]);
  const byDay = {Mon:'classic',Tue:'night',Wed:'village',Thu:'classic',Fri:'night',Sat:'village',Sun:'classic'};
  const dayInNashville = new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'America/Chicago'});
  let pending = false, choice = 'original', lastGood = 0;
  const themes = ['classic', 'night', 'village'];
  let randomTheme = null, nextThemeAt = 0;

  function paint() {
    let theme = choice;
    if (choice === 'auto') theme = byDay[dayInNashville.format(new Date())];
    if (choice === 'random' && tv.matches) {
      const now = Date.now();
      if (now >= nextThemeAt) {
        const previous = randomTheme || board.dataset.tvTheme;
        const candidates = themes.filter(item => item !== previous);
        randomTheme = candidates[Math.floor(Math.random() * candidates.length)];
        nextThemeAt = now + 20000;
      }
      theme = randomTheme;
    } else {
      randomTheme = null;
      nextThemeAt = 0;
    }
    if (!tv.matches || !theme || theme === 'original') board.removeAttribute('data-tv-theme');
    else if (board.dataset.tvTheme !== theme) board.dataset.tvTheme = theme;
  }
  async function refresh() {
    if (!tv.matches || pending) { paint(); return; }
    pending = true;
    try {
      const rows = await fetchExtraSheetOnce('1987654491','A2:A2',1);
      const label = String(rows[0]?.[0] || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      choice = options.get(label) || 'original';
      lastGood = Date.now();
    } catch (_) {
      if (Date.now() - lastGood > 300000) choice = 'original';
    } finally {
      pending = false;
      paint();
    }
  }
  if (tv.addEventListener) tv.addEventListener('change', refresh);
  else if (tv.addListener) tv.addListener(refresh);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
  refresh();
  window.setInterval(refresh,15000);
  window.setInterval(() => { if (choice === 'random') paint(); },250);
})();
