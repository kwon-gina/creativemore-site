/* THE CNM site analytics: Meta 픽셀(The CNM 데이터) 페이지뷰 + 방문자 행동 이벤트
   - Home1_Hero ~ Home7_Contact, Home8_End: 홈 섹션 도달 (섹션 윗부분이 화면 위 60% 안에 들어오면 1회, 푸터가 보이면 End)
   - Scroll25 · Scroll50 · Scroll75 · Scroll100: 페이지 스크롤 깊이 (스크롤 되는 페이지만, 100은 98% 이상)
   - Stay10s · Stay30s · Stay60s · Stay180s: 페이지를 화면에 띄워 둔 시간 (탭이 보일 때만 셈)
   - ClickContact · ClickWork · ClickOut: 문의 링크 · 작업 상세 · 외부 링크 클릭
   - FormStart · FormSubmit · Lead: 프로젝트 문의 폼 입력 시작 · 전송 · 접수 완료
   이벤트마다 page(주소) · page_type · src(유입: meta_ad = 광고 클릭, utm_source 값, 리퍼러 도메인, direct) 포함,
   광고 유입이면 ad(광고 ID = utm_content) · plat(ig · fb 등 = utm_source)도 포함, 세션 동안 유지
   DM · 메일 제안 페이지(/2027/?b=브랜드코드, 메일은 &s=mail): 위 이벤트 이름 앞에 DM_ · Mail_ 을 붙이고,
   방문마다 DM_Visit + 브랜드별 DM_V_<코드> (메일은 Mail_Visit · Mail_V_<코드>), 이벤트마다 brand 포함
   문의 폼 입력 시작 시 브랜드별 DM_F_<코드> (입력 내용은 기록하지 않음, 링크의 브랜드 코드만)
   Clarity: CLARITY_ID 에 프로젝트 ID를 넣으면 히트맵 · 세션 녹화도 같이 켜짐 (파일 내용이 바뀌면 해시 파일명도 새로) */
(function () {
  'use strict';
  var PIXEL_ID = '837837174898946';
  var CLARITY_ID = '';

  /* Meta pixel base code */
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) { return; }
    n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) { f._fbq = n; }
    n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v;
    s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');

  var path = location.pathname || '/';
  var TYPES = { '/': 'home', '/index.html': 'home', '/about/': 'about', '/atl/': 'atl', '/btl/': 'btl', '/work/': 'work_list', '/contact/': 'contact', '/2027/': 'proposal_2027' };
  var pageType = TYPES[path] || (/^\/work\/[^\/]+\/?$/.test(path) ? 'work_detail' : 'other');

  function param(q, k) {
    var m = new RegExp('[?&]' + k + '=([^&#]+)').exec(q);
    if (!m) { return ''; }
    try { return decodeURIComponent(m[1]).slice(0, 40); } catch (err) { return m[1].slice(0, 40); }
  }
  var AD = '', PLAT = '', BRAND = '';
  function readSrc() {
    var q = location.search || '', src = '', us = param(q, 'utm_source');
    try { src = sessionStorage.getItem('cnm_src') || ''; AD = sessionStorage.getItem('cnm_ad') || ''; PLAT = sessionStorage.getItem('cnm_plat') || ''; BRAND = sessionStorage.getItem('cnm_brand') || ''; } catch (err) {}
    if (pageType === 'proposal_2027' && param(q, 'b')) {
      src = param(q, 's').toLowerCase() === 'mail' ? 'mail' : 'dm';
      BRAND = param(q, 'b').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40); AD = ''; PLAT = '';
    } else if (/[?&]fbclid=/.test(q) || (/^(ig|fb|an|msg|facebook|instagram|meta)$/i.test(us) && /paid/i.test(param(q, 'utm_medium')))) {
      src = 'meta_ad'; AD = param(q, 'utm_content') || AD; PLAT = us || PLAT; BRAND = '';
    } else if (us) {
      src = us; AD = param(q, 'utm_content'); PLAT = ''; BRAND = '';
    } else if (!src) {
      var h = (document.referrer || '').split('/')[2] || '';
      src = !h ? 'direct' : (/creativemore\.co\.kr$|onrender\.com$/.test(h) ? 'internal' : h.replace(/^www\./, '').slice(0, 40));
    }
    try { sessionStorage.setItem('cnm_src', src); sessionStorage.setItem('cnm_ad', AD); sessionStorage.setItem('cnm_plat', PLAT); sessionStorage.setItem('cnm_brand', BRAND); } catch (err) {}
    return src;
  }
  var SRC = readSrc();
  var PFX = pageType === 'proposal_2027' ? (SRC === 'mail' ? 'Mail_' : 'DM_') : '';

  if (CLARITY_ID) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY_ID);
    try { window.clarity('set', 'src', SRC); window.clarity('set', 'page_type', pageType); } catch (err) {}
  }

  function send(name, extra, standard) {
    var p = { page: path, page_type: pageType, src: SRC }, k;
    if (AD) { p.ad = AD; }
    if (PLAT) { p.plat = PLAT; }
    if (BRAND) { p.brand = BRAND; }
    if (extra) { for (k in extra) { if (Object.prototype.hasOwnProperty.call(extra, k)) { p[k] = extra[k]; } } }
    try { window.fbq(standard ? 'track' : 'trackCustom', name, p); } catch (err) {}
    if (window.clarity) { try { window.clarity('event', name); } catch (err) {} }
  }
  var fired = {};
  function once(name, extra, standard) { if (fired[name]) { return; } fired[name] = 1; send(name, extra, standard); }

  /* DM · mail proposal page: one visit event + one per-brand visit event */
  if (PFX) { send(PFX + 'Visit'); send(PFX + 'V_' + (BRAND || 'none')); }

  /* home sections + scroll depth */
  var HOME = ['Home1_Hero', 'Home2_Intro', 'Home3_Numbers', 'Home4_SelectedWork', 'Home5_ATLBTL', 'Home6_Clients', 'Home7_Contact'];
  var secs = pageType === 'home' ? Array.prototype.slice.call(document.querySelectorAll('section')) : [];
  var foot = pageType === 'home' ? document.querySelector('footer') : null;
  var DEPTHS = [25, 50, 75, 100];
  function secName(i) { return secs.length === HOME.length ? HOME[i] : 'Home' + (i + 1) + '_Section'; }
  function docH() { var d = document.documentElement, b = document.body; return Math.max(d.scrollHeight, b ? b.scrollHeight : 0); }
  var ticking = false;
  function check() {
    ticking = false;
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    if (!vh) { return; }
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (r.height > 0 && r.top <= vh * 0.6) { once(secName(i), { sec: i + 1 }); }
    }
    if (foot) {
      var fr = foot.getBoundingClientRect();
      if (fr.height > 0 && fr.top <= vh) { once('Home8_End', { sec: 8 }); }
    }
    var h = docH(), y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (h - vh > 80) {
      var pct = (y + vh) / h * 100;
      for (var j = 0; j < DEPTHS.length; j++) {
        if (pct >= (DEPTHS[j] === 100 ? 98 : DEPTHS[j])) { once(PFX + 'Scroll' + DEPTHS[j], { depth: DEPTHS[j] }); }
      }
    }
  }
  function onScroll() {
    if (ticking) { return; }
    ticking = true;
    if (window.requestAnimationFrame) { window.requestAnimationFrame(check); } else { setTimeout(check, 100); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  check(); setTimeout(check, 1200); setTimeout(check, 3000);

  /* time on page (visible only) */
  var STAY = [10, 30, 60, 180], vis = 0;
  setInterval(function () {
    if (document.visibilityState && document.visibilityState !== 'visible') { return; }
    vis += 1;
    for (var i = 0; i < STAY.length; i++) { if (vis === STAY[i]) { send(PFX + 'Stay' + STAY[i] + 's', { seconds: STAY[i] }); } }
  }, 1000);

  /* clicks: contact · work detail · outbound */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) { return; }
    var href = a.getAttribute('href') || '';
    if (/^mailto:/i.test(href)) { send(PFX + 'ClickContact', { label: 'email' }); return; }
    if (/^tel:/i.test(href)) { send(PFX + 'ClickContact', { label: 'phone' }); return; }
    var u;
    try { u = new URL(href, location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol)) { return; }
    if (u.host !== location.host && !/(^|\.)creativemore\.co\.kr$/.test(u.hostname)) { send(PFX + 'ClickOut', { label: u.hostname.replace(/^www\./, '') }); return; }
    if (/^\/contact\/?$/.test(u.pathname)) {
      send(PFX + 'ClickContact', { label: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'contact' });
      return;
    }
    var w = /^\/work\/([^\/]+)\/?$/.exec(u.pathname);
    if (w) { send(PFX + 'ClickWork', { label: w[1] }); }
  }, true);

  /* contact form: start · submit · lead (dc-lite.js shows "접수 완료" in the form's status line on success) */
  var form = document.querySelector('form[aria-label="프로젝트 문의"]');
  if (form) {
    form.addEventListener('input', function () { once(PFX + 'FormStart'); if (PFX) { once(PFX + 'F_' + (BRAND || 'none')); } }, true);
    var bs = form.querySelectorAll('button[type="button"]'), btn = bs[bs.length - 1];
    /* capture on the form runs before dc-lite.js's own click handler disables the button */
    form.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || b !== btn || btn.disabled) { return; }
      if (!form.checkValidity || form.checkValidity()) { send(PFX + 'FormSubmit'); }
    }, true);
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () {
        var st = form.querySelector('[role="status"]');
        if (st && /접수 완료/.test(st.textContent || '')) { once('Lead', { content_name: PFX ? '2027 제안 문의' : '프로젝트 문의' }, true); if (PFX) { once(PFX + 'Lead'); } mo.disconnect(); }
      });
      mo.observe(form, { childList: true, subtree: true, characterData: true });
    }
  }
})();
