// Password screen for /admin (design mockups). GitHub Pages serves static files, so this only
// keeps casual visitors out — the files themselves stay reachable by URL. Nothing secret here.
// Change the password: put the new SHA-256 of 'coordi-admin:<password>' in HASH.
(function () {
  const HASH = '11e8a4c9899e42b54f412ddefd860026f7b34c8215a70e6332160480a4cec917';
  const KEY = 'coordi-admin';
  let ok = false;
  try { ok = sessionStorage.getItem(KEY) === HASH; } catch (e) { /* storage blocked */ }
  if (ok) return;

  document.documentElement.style.visibility = 'hidden';
  const sha = async (s) => {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
  };
  const show = () => {
    document.documentElement.style.visibility = '';
    const wrap = document.createElement('div');
    wrap.setAttribute('style', 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:#FBF8F3;font-family:Pretendard Variable,-apple-system,system-ui,sans-serif');
    wrap.innerHTML =
      '<form style="width:min(320px,calc(100vw - 32px));background:#fff;border:1px solid #E7E0D6;border-radius:20px;padding:28px 24px;box-shadow:0 10px 30px rgba(0,0,0,.06)">' +
      '<div style="font-weight:800;font-size:20px;color:#2B2620;margin-bottom:6px">Coordi admin</div>' +
      '<div style="font-size:14px;color:#8A8074;margin-bottom:18px">비밀번호를 입력하세요</div>' +
      '<input type="password" autocomplete="current-password" inputmode="numeric" style="width:100%;box-sizing:border-box;font-size:16px;padding:12px 14px;border:1px solid #E7E0D6;border-radius:12px;outline:none">' +
      '<div class="err" style="color:#C2410C;font-size:13px;height:18px;margin:8px 2px"></div>' +
      '<button style="width:100%;border:0;border-radius:12px;padding:12px;font-size:16px;font-weight:700;color:#fff;background:#E2673C;cursor:pointer">들어가기</button>' +
      '</form>';
    // hide the page underneath until the right password is in
    for (const el of document.body.children) el.style.display = 'none';
    document.body.appendChild(wrap);
    const input = wrap.querySelector('input');
    input.focus();
    wrap.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if ((await sha('coordi-admin:' + input.value)) === HASH) {
        try { sessionStorage.setItem(KEY, HASH); } catch (err) { /* storage blocked */ }
        location.reload();
      } else {
        wrap.querySelector('.err').textContent = '비밀번호가 맞지 않아요';
        input.select();
      }
    });
  };
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
