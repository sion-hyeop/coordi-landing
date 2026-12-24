import { html, raw, loading, errorBox, toast, dialog, $ } from '../ui.js';
import { templates, statusOf, toKst, collect } from '../announcement.js';

const time = ms => toKst(ms).replace('T', ' ');
const dates = doc => `${time(doc.startMs)} – ${time(doc.endMs)} (한국 시간)`;
const giftTerms = '계정당 한 번, 참여일부터 30일간 총 300 MB예요. 카드 등록이나 자동 결제는 없어요. 종료 후 무료(도안 2개, 50 MB)로 돌아가도 기존 도안은 열 수 있어요.';

export function render(el, params, ctx) {
  let alive = true, saving = false, live;
  const draftKey = 'storage-announcement.v1.' + ctx.user.uid;
  ctx.setHead({ title: '공지 · 이벤트', desc: ctx.route.desc, crumbs: [['공지 · 이벤트']] });
  el.innerHTML = loading().s;

  async function start() {
    try { live = await ctx.api.getAnnouncement(); }
    catch (e) { if (alive) el.innerHTML = errorBox(e).s; return; }
    if (!alive) return;
    const now = Date.now();
    let draft;
    try { draft = JSON.parse(localStorage.getItem(draftKey)); } catch { /* optional device-only draft */ }
    el.innerHTML = html`<div class="notice-editor">
      <div id="published" aria-live="polite"></div>
      <div class="notice-grid">
        <form id="noticeForm" class="box notice-fields">
          <div class="notice-section">
            <div class="notice-kicker">01 &nbsp; / &nbsp; 공지 유형</div>
            <div class="notice-options">
              ${Object.entries(templates).map(([k, t]) => html`<label><input type="radio" name="kind" value="${k}"><span>${t.label}</span></label>`)}
            </div>
            <p class="notice-help" id="templateDetail"></p>
          </div>
          <div class="notice-section">
            <div class="notice-kicker">02 &nbsp; / &nbsp; 메시지</div>
            <label class="field"><span class="field-label">제목 <small id="titleCount"></small></span>
              <input class="input" name="title" maxlength="52" placeholder="한눈에 들어오는 제목" required></label>
            <label class="field"><span class="field-label">내용 <small id="bodyCount"></small></span>
              <textarea class="input" name="body" rows="4" maxlength="420" placeholder="전하고 싶은 소식을 적어 주세요." required></textarea></label>
            <div class="notice-half">
              <label class="field"><span class="field-label">대표 사진</span>
                <select class="input" name="image"><option value="library">포근한 니트 보관함</option><option value="studio">뜨개 바늘과 실</option></select></label>
              <label class="field"><span class="field-label">노출 방식</span>
                <select class="input" name="display"><option value="afterProject">도안에서 돌아오면 한 번</option><option value="inbox">새 소식에만 표시</option></select></label>
            </div>
          </div>
          <div class="notice-section">
            <div class="notice-kicker">03 &nbsp; / &nbsp; 게시 기간 <span>한국 시간</span></div>
            <div class="notice-half">
              <label class="field"><span class="field-label">시작</span><input class="input" name="start" type="datetime-local" required></label>
              <label class="field"><span class="field-label">종료</span><input class="input" name="end" type="datetime-local" required></label>
            </div>
            <p id="noticeSummary" class="notice-help"></p>
          </div>
          <div class="notice-actions"><button type="button" class="btn btn-secondary" id="draft">임시 저장</button>
            <button type="submit" class="btn btn-primary" id="publish">게시하기</button></div>
          <div id="noticeError" role="alert"></div>
        </form>
        <aside class="notice-preview">
          <div class="notice-preview-heading"><b>앱 미리보기</b><span>모바일 · 웹 공통</span></div>
          <div id="noticeCard"></div>
          <p class="notice-tip">앱을 열 때는 팝업이 나타나지 않아요.<br>기간 중에는 종 모양 버튼으로 다시 볼 수 있어요.</p>
        </aside>
      </div>
    </div>`.s;
    const q = s => $(s, el);
    const form = q('#noticeForm');
    const fields = form.elements;
    const values = () => Object.fromEntries(new FormData(form));

    const updateLive = () => {
      const state = statusOf(live);
      const enabled = ['게시 중', '예약 중'].includes(state);
      q('#published').innerHTML = html`<div class="notice-live">
        <span class="notice-state ${enabled ? 'is-live' : ''}">${state}</span>
        <div><strong>${live?.title || '게시한 소식이 없어요'}</strong>
          <p>${live ? dates(live) : '작성하고 미리 본 뒤 게시할 수 있어요.'}</p></div>
        ${live ? html`<button type="button" id="loadLive" class="btn btn-secondary">불러오기</button>` : ''}
        ${enabled ? raw('<button type="button" id="stopNotice" class="btn btn-secondary">게시 중지</button>') : ''}
      </div>`.s;
      q('#loadLive')?.addEventListener('click', () => fill({ ...live, start: toKst(live.startMs), end: toKst(live.endMs) }));
      q('#stopNotice')?.addEventListener('click', stop);
    };

    const preview = () => {
      const v = values();
      const t = templates[v.kind] || templates.notice;
      const gift = v.kind === 'welcome';
      const art = v.image === 'library' ? 'library' : 'studio';
      q('#templateDetail').textContent = gift ? '무료 계정만 참여할 수 있어요. 혜택은 총 300 MB이며 시작일은 사용자가 직접 참여한 날이에요.' : '전체 사용자에게 앱 안에서 안내해요. 외부 링크나 결제창은 열리지 않아요.';
      q('#noticeSummary').textContent = v.display === 'inbox'
        ? '새 소식에 게시되고, 자동 팝업은 없어요.'
        : '해당 기기에서 아직 읽지 않은 경우에만 한 번 표시해요.';
      q('#titleCount').textContent = v.title.length + ' / 52';
      q('#bodyCount').textContent = v.body.length + ' / 420';
      q('#publish').textContent = Date.parse(v.start + ':00+09:00') > Date.now() ? '예약하기' : '게시하기';
      q('#noticeCard').innerHTML = html`<div class="news-card">
        <div class="news-art"><img src="shared/notices/${art}.webp" alt="">
          ${gift && art === 'library' ? raw('<strong>30일간<br>300 MB</strong>') : ''}
          <span aria-hidden="true">×</span></div>
        <section><b>${t.label}</b><h2>${v.title || '공지 제목'}</h2>
          <p>${v.body || '작성한 내용이 여기에 표시돼요.'}</p>
          ${gift ? html`<div class="news-terms">${giftTerms}</div>` : ''}
          <div class="news-action">${gift ? '무료로 300 MB 받기' : '확인했어요'}</div>
          ${gift ? raw('<div class="news-dismiss">나중에 할게요</div>') : ''}
        </section></div>`.s;
    };

    function fill(v) {
      if (!Object.hasOwn(templates, v.kind)) return;
      for (const key of ['kind','image','display','title','body','start','end']) {
        if (v[key] !== undefined) fields.namedItem(key).value = v[key];
      }
      preview();
    }
    fill({ ...templates.welcome, kind: 'welcome', start: toKst(now), end: toKst(now + 14 * 86400000) });
    if (draft && Object.hasOwn(templates, draft.kind)) fill(draft);
    updateLive();
    let prior = values();
    form.addEventListener('input', (e) => {
      q('#noticeError').textContent = '';
      if (e.target.name !== 'kind') { preview(); return; }
      const k = e.target.value;
      const template = templates[k];
      const v = values();
      const edited = v.title !== templates[prior.kind].title || v.body !== templates[prior.kind].body;
      fill({ ...template, kind: k, ...(edited ? { title: v.title, body: v.body } : {}) });
      prior = values();
    });
    q('#draft').onclick = () => {
      try { localStorage.setItem(draftKey, JSON.stringify(values())); toast('이 브라우저에 임시 저장했어요. 공개되지 않아요.'); }
      catch { toast('브라우저 저장 공간을 확인해 주세요.', 'err'); }
    };
    async function commit(next) {
      if (!alive || saving) return;
      saving = true;
      form.inert = true;
      try {
        await ctx.api.publishAnnouncement(next, live?.id || null);
        if (!alive) return;
        live = next;
        if (next.enabled) { try { localStorage.removeItem(draftKey); } catch { /* independent of publish */ } }
        updateLive();
        toast((ctx.preview ? '미리보기에서만 ' : '') + (next.enabled ? statusOf(next) + '으로 변경했어요.' : '게시를 중지했어요.'));
      } catch (e) {
        if (alive) q('#noticeError').textContent = e.message || '저장하지 못했어요.';
      } finally { saving = false; form.inert = false; }
    }
    async function stop() {
      if (saving || !live) return;
      if (!await dialog({ title: '게시를 중지할까요?', body: '새 참여와 노출을 멈춰요. 이미 받은 혜택은 만료일까지 유지돼요.', ok: '중지하기', danger: true })) return;
      const { updatedAt, ...data } = live;
      await commit({ ...data, id: crypto.randomUUID(), enabled: false });
    }
    form.onsubmit = async e => {
      e.preventDefault();
      if (saving) return;
      let next;
      try { next = collect(values()); } catch (err) { q('#noticeError').textContent = err.message; return; }
      const replacement = live?.enabled && live.endMs > Date.now();
      const msg = [next.title, dates(next),
        next.kind === 'welcome' ? '신청한 무료 계정에 30일간 총 300 MB를 제공해요.' : '앱과 웹의 모든 사용자에게 표시해요.',
        replacement ? '기존 공지는 지금 교체돼요. 새로 게시한 팝업은 이미 읽은 사용자에게도 다시 표시될 수 있어요.' : '',
        ctx.preview ? '미리보기이므로 실제 사용자는 볼 수 없어요.' : '',
      ].filter(Boolean).join('\n');
      if (await dialog({ title: '이 소식을 게시할까요?', body: html`<div style="white-space:pre-line">${msg}</div>`, ok: q('#publish').textContent })) await commit(next);
    };
  }
  start();
  return () => { alive = false; };
}
