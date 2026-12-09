/* THE CNM mobile sticky CTA: 휴대폰(760px 이하) 화면 아래에 문의 버튼 고정
   - 문구 '팝업 · 행사 · 라이브커머스 견적 문의' (좁은 화면은 글자 크기만 줄여 한 줄 유지)
   - 홈 첫 화면 슬라이드 점 · 캡션 줄은 버튼에 안 가리게 위로 올림
   - /contact/ · /2027/ 은 자체 폼이 있어 표시 안 함, 페이지 맨 아래 문의 구간 · 푸터가 보이면 숨김
   - 클릭은 cnm-track 의 ClickContact (label = 버튼 문구)로 집계 */
(function () {
  'use strict';
  var path = location.pathname || '/';
  if (/^\/(contact|2027)\//.test(path)) { return; }
  var label = '팝업 · 행사 · 라이브커머스 견적 문의';

  var css = '' +
    '.cnm-cta{position:fixed;left:16px;right:16px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:55;display:none;' +
    'transition:transform .28s ease,opacity .28s ease}' +
    '.cnm-cta.off{transform:translateY(140%);opacity:0;pointer-events:none}' +
    '.cnm-cta a{display:flex;align-items:center;justify-content:space-between;gap:12px;height:56px;padding:0 10px 0 24px;' +
    'border-radius:999px;background:#FCC737;color:#080808;text-decoration:none;font-family:\'Pretendard\',-apple-system,sans-serif;' +
    'font-size:16px;font-weight:800;letter-spacing:-0.02em;white-space:nowrap;border:1.5px solid #080808;' +
    'box-shadow:0 10px 28px rgba(8,8,8,0.28)}' +
    '.cnm-cta i{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;' +
    'background:#080808;color:#FCC737;font-style:normal;font-size:18px;font-weight:900}' +
    '.cnm-cta span{overflow:hidden;text-overflow:ellipsis}' +
    '@media (max-width:760px){.cnm-cta{display:block}.hero-row{padding-bottom:74px}}' +
    '@media (max-width:379px){.cnm-cta a{font-size:15px;padding-left:20px}}' +
    '@media (max-width:349px){.cnm-cta a{font-size:14px;padding-left:18px}}' +
    '@media print{.cnm-cta{display:none !important}}';
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'cnm-cta';
  var a = document.createElement('a');
  a.href = '/contact/';
  a.setAttribute('data-cta', 'sticky');
  var tx = document.createElement('span');
  tx.textContent = label;
  a.appendChild(tx);
  var arr = document.createElement('i');
  arr.setAttribute('aria-hidden', 'true');
  arr.textContent = '→';
  a.appendChild(arr);
  box.appendChild(a);
  document.body.appendChild(box);

  /* hide while the page's own contact block or footer is on screen */
  var secs = document.querySelectorAll('section');
  var ends = [document.querySelector('footer')];
  if (path === '/' && secs.length) { ends.push(secs[secs.length - 1]); }
  var shown = {};
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { shown[ends.indexOf(e.target)] = e.isIntersecting; });
      var any = false, k;
      for (k in shown) { if (shown[k]) { any = true; } }
      box.className = any ? 'cnm-cta off' : 'cnm-cta';
    }, { threshold: 0.15 });
    ends.forEach(function (el) { if (el) { io.observe(el); } });
  }
})();
