// 문의 관리: live list of inquiries (status tabs, unread marks) and a live thread with a reply box, and
// with the pictures users attach (../photos.js).
// Replies go to inquiries/{id}/messages and flag the inquiry userUnread, which the app listens to.
import { html, num, date, dateTime, ago, badge, statusBadge, INQ_CATEGORY, INQ_STATUS, loading, empty, errorBox, toast, dialog,
  shortId, icon, $, $$ } from '../ui.js';
import { ms } from '../data.js';
import { photosOf, photoStore } from '../photos.js';

const TABS = [['all', '전체'], ['open', '답변 대기'], ['answered', '답변 완료'], ['closed', '종료']];
let tab = 'all';
let query = '';

// drawShot() fills them: they keep their place while the pictures are on their way
const coming = (name) => html`<span class="spinner"></span><span class="sr-only">${name} 불러오는 중</span>`;
const shots = (pics) => (pics.length ? html`<div class="shots ${pics.length > 1 ? 'many' : ''}">${pics.map((p, i) => {
  const name = pics.length > 1 ? `사진 ${pics.length}장 중 ${i + 1}번째` : '사진';
  return html`<button type="button" class="shot" data-key="${p.key}" data-name="${name}" style="--r:${p.ratio}">${coming(name)}</button>`;
})}</div>` : '');

/** One picture in the whole window. A click shows it in its own size: the text of a long screenshot is
    too small when all of it is to be seen. */
function openPhoto(url, name, file) {
  const d = document.createElement('dialog');
  d.className = 'photo-view';
  d.setAttribute('aria-labelledby', 'pvt');
  d.innerHTML = html`<div class="photo-bar"><h2 id="pvt">${name}</h2>
      <a class="btn btn-tertiary" href="${url}" download="${file}">저장</a>
      <button class="btn btn-tertiary" type="button" id="pvx" autofocus>닫기</button></div>
    <div class="photo-box" id="pvb"><button type="button" aria-label="원래 크기로 보기" aria-pressed="false"><img src="${url}" alt=""></button></div>`.s;
  document.body.appendChild(d);
  const view = $('#pvb', d), pic = $('button', view), img = $('img', view);
  $('#pvx', d).addEventListener('click', () => d.close());
  pic.addEventListener('click', (e) => {
    const r = img.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    pic.setAttribute('aria-pressed', String(pic.getAttribute('aria-pressed') !== 'true'));
    view.scrollTo(x * img.width - view.clientWidth / 2, y * img.height - view.clientHeight / 2); // what was clicked stays in sight
  });
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}

export function render(el, params, ctx) {
  let items = null, listErr = null, selected = null;
  let offThread = [];
  const stopThread = () => { offThread.forEach((f) => f()); offThread = []; };

  el.innerHTML = html`<div class="inq" id="inq">
    <section class="box inq-side" aria-labelledby="lt">
      <div class="box-head"><h2 id="lt">문의 목록</h2><div class="right"><span class="search" style="width:180px">${icon('search')}<input class="input" id="iq" style="height:36px;padding-left:38px" placeholder="제목, 이름" value="${query}" aria-label="문의 검색"></span></div></div>
      <div class="tabs" role="tablist" id="itabs" style="padding:0 8px"></div>
      <div id="ilist">${loading()}</div>
    </section>
    <section class="box inq-main" id="ithread" aria-live="polite"></section>
  </div>`.s;
  $('#iq', el).addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); drawList(); });

  const offList = ctx.api.watchInquiries((list) => { items = list; listErr = null; drawList(); }, (e) => { listErr = e; drawList(); });

  function drawList() {
    const box = $('#ilist', el), tabsEl = $('#itabs', el);
    if (!box) return;
    if (listErr) { box.innerHTML = html`<div class="box-body">${errorBox(listErr)}</div>`.s; return; }
    if (!items) return;
    const count = (k) => (k === 'all' ? items.length : items.filter((q) => q.status === k).length);
    tabsEl.innerHTML = TABS.map(([k, l]) => html`<button type="button" role="tab" data-k="${k}" aria-selected="${tab === k}">${l} <span class="n">${count(k)}</span></button>`.s).join('');
    $$('[data-k]', tabsEl).forEach((b) => b.addEventListener('click', () => { tab = b.dataset.k; drawList(); }));
    const rows = items.filter((q) => (tab === 'all' || q.status === tab) && (!query || `${q.subject} ${q.name} ${q.lastText}`.toLowerCase().includes(query)));
    if (!rows.length) {
      box.innerHTML = (items.length ? empty('이 조건의 문의가 없어요', '', 'chat') : empty('아직 들어온 문의가 없어요', '앱의 문의하기로 메시지가 오면 여기에 바로 나타나요.', 'chat')).s;
      return;
    }
    box.innerHTML = html`<ul class="inq-list">${rows.map((q) => html`<li class="${q.adminUnread ? 'unread' : ''}">
      <a href="#/inquiries/${encodeURIComponent(q.id)}" aria-current="${q.id === selected}">
        <span class="row1">${statusBadge(q.status)}<span>${INQ_CATEGORY[q.category] || q.category || '기타'}</span><span>· ${q.name || '이름 없음'}</span><time datetime="${new Date(ms(q.updatedAt) || 0).toISOString()}">${ago(q.updatedAt)}</time></span>
        <span class="subj">${q.adminUnread ? html`<span class="dot-new" aria-label="새 메시지">N</span>` : ''}<span>${q.subject || '(제목 없음)'}</span></span>
        <span class="prev">${q.lastFrom === 'admin' ? '↳ 답변: ' : ''}${q.lastText || ''}</span>
      </a></li>`)}</ul>`.s;
  }

  function openThread(id) {
    stopThread();
    selected = id || null;
    $('#inq', el).classList.toggle('has-sel', !!selected);
    drawList();
    const box = $('#ithread', el);
    if (!selected) {
      ctx.setHead({ title: '문의 관리', desc: ctx.route.desc, crumbs: [['문의 관리']] });
      box.innerHTML = html`<div class="box-body">${empty('왼쪽 목록에서 문의를 고르세요', '답변을 보내면 사용자 앱에 바로 표시되고 알림 표시(안 읽음)가 켜져요.', 'chat')}</div>`.s;
      return;
    }
    box.innerHTML = html`<a class="back-link inq-back" href="#/inquiries" style="margin:16px 24px 0">목록으로</a>
      <div id="ih">${loading()}</div>
      <div class="thread" id="msgs" role="log" aria-label="대화 내용"></div>
      <form class="reply" id="rf">
        <label class="field-label" for="rt">답변 작성</label>
        <div id="rnote"></div>
        <textarea class="textarea" id="rt" name="text" placeholder="사용자에게 보낼 답변을 적으세요" required maxlength="4000"></textarea>
        <div class="reply-foot"><span class="hint">Ctrl/⌘ + Enter로 보내기 · 보내면 상태가 '답변 완료'로 바뀌어요</span>
          <button class="btn btn-tertiary" type="button" id="closeBtn">문의 종료</button>
          <button class="btn btn-primary" id="sendBtn">답변 보내기</button></div>
      </form>`.s;
    let inq, msgs, large; // inq is undefined until it is known, and null when there is none
    const rf = $('#rf', box), rt = $('#rt', box), m = $('#msgs', box);
    rt.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); rf.requestSubmit(); } });
    rf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = rt.value.trim();
      if (!text) return;
      $('#sendBtn', box).disabled = true;
      try { await ctx.api.replyInquiry(selected, text, ctx.user.uid); rt.value = ''; toast('답변을 보냈어요'); }
      catch (err) { toast(`보내지 못했어요: ${err.message || err.code}`, 'err'); }
      finally { const b = $('#sendBtn', box); if (b) b.disabled = false; }
    });
    $('#closeBtn', box).addEventListener('click', async () => {
      if (!inq) return;
      if (!(await dialog({ title: '문의를 종료할까요?', body: '목록에서 "종료"로 옮겨져요. 나중에 답변을 보내면 다시 "답변 완료"가 돼요.', ok: '종료' }))) return;
      try { await ctx.api.setInquiryStatus(selected, 'closed'); toast('종료했어요'); } catch (err) { toast(`바꾸지 못했어요: ${err.message || err.code}`, 'err'); }
    });

    const photos = photoStore(ctx.api.inquiryPhoto, (key) => $$('.shot', m).filter((b) => b.dataset.key === key).forEach(drawShot));
    // a long conversation opens at its end: a picture is asked for when its place comes near
    const near = new IntersectionObserver((places) => places.filter((p) => p.isIntersecting).forEach((p) => {
      near.unobserve(p.target);
      drawShot(p.target);
    }), { root: m, rootMargin: '600px 0px' });
    offThread.push(() => { near.disconnect(); photos.close(); large?.close(); });
    m.addEventListener('click', (e) => {
      const b = e.target.closest('.shot');
      if (!b) return;
      const { key, name } = b.dataset, { url, err } = photos.get(key);
      if (url) large = openPhoto(url, name, `inquiry-${key.slice(-40, -32)}.jpg`);
      else if (err) photos.again(key);
    });
    function drawShot(b) {
      const { name, key } = b.dataset, { url, err } = photos.get(key);
      b.title = err ? err.message || err.code || '' : '';
      b.innerHTML = (url ? html`<img src="${url}" alt="${name} 크게 보기">`
        : err ? html`<span>불러오지 못했어요</span><b>다시 시도</b>` : coming(name)).s;
    }

    const myId = selected;
    offThread.push(ctx.api.watchInquiry(myId, (q) => {
      if (selected !== myId) return;
      const first = inq === undefined;
      inq = q;
      if (first) drawMsgs();
      const ih = $('#ih', box);
      if (!q) { ih.innerHTML = html`<div class="box-body">${empty('문의를 찾을 수 없어요', '삭제됐을 수 있어요.')}</div>`.s; rf.hidden = true; return; }
      if (q.adminUnread) ctx.api.markInquiryRead(myId).catch(() => {});
      ctx.setHead({ title: q.subject || '문의', desc: `${INQ_CATEGORY[q.category] || '문의'} · ${q.name || ''} · ${dateTime(q.createdAt)} 접수`,
        crumbs: [['문의 관리', '#/inquiries'], [q.subject || '문의']] });
      ih.innerHTML = html`<div class="box-head"><h2>${q.subject || '(제목 없음)'}</h2><div class="right">${statusBadge(q.status)}</div></div>
        <div class="box-body" style="padding-bottom:16px"><dl class="dl">
          <dt>유형</dt><dd>${INQ_CATEGORY[q.category] || q.category || '—'}</dd>
          <dt>보낸 사람</dt><dd><a href="#/users/${encodeURIComponent(q.uid || '')}">${q.name || '(이름 없음)'}</a> <span class="muted small">${shortId(q.uid)}</span>${q.email ? html` · ${q.email}` : ''}</dd>
          <dt>앱</dt><dd>${[q.platform === 'ios' ? 'iOS' : q.platform === 'android' ? 'Android' : q.platform, q.appVersion && `버전 ${q.appVersion}`].filter(Boolean).join(' · ') || '—'}</dd>
          <dt>접수 · 갱신</dt><dd class="num">${dateTime(q.createdAt)} / ${dateTime(q.updatedAt)}</dd>
          <dt>사용자 확인</dt><dd>${q.lastFrom === 'admin' ? (q.userUnread ? badge('아직 안 읽음', 'warn') : badge('읽음', 'success')) : html`<span class="muted">답변 전</span>`}</dd>
        </dl></div>`.s;
      $('#rnote', box).innerHTML = q.status === 'closed'
        ? html`<div class="notice notice-gray"><p>종료된 문의예요. 답변을 보내면 다시 '답변 완료' 상태가 돼요.</p></div>`.s : '';
      $('#closeBtn', box).hidden = q.status === 'closed';
    }, (e) => { const ih = $('#ih', box); if (ih) ih.innerHTML = html`<div class="box-body">${errorBox(e)}</div>`.s; }));

    offThread.push(ctx.api.watchMessages(myId, (list) => {
      if (selected !== myId) return;
      msgs = list;
      drawMsgs();
    }, (e) => { m.innerHTML = errorBox(e).s; }));
    function drawMsgs() {
      if (!msgs || inq === undefined) return; // only the inquiry says whose pictures these can be
      let lastDay = '';
      m.innerHTML = msgs.length ? msgs.map((x) => {
        const day = date(x.at), sep = day !== lastDay ? html`<span class="day-sep">${day}</span>`.s : '';
        lastDay = day;
        const t = new Date(ms(x.at) || Date.now()), pics = photosOf(x.images, inq?.uid);
        return sep + html`<div class="msg ${x.from === 'admin' ? 'admin' : 'user'}"><div class="bubble">${shots(pics)}${x.text || !pics.length ? html`<p>${x.text || '(내용 없음)'}</p>` : ''}</div>
          <span class="meta">${x.from === 'admin' ? '관리자' : (inq && inq.name) || '사용자'} · ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}</span></div>`.s;
      }).join('') : html`<p class="muted small" style="text-align:center">메시지가 없어요</p>`.s;
      m.scrollTop = m.scrollHeight;
      near.disconnect(); // from the places that are gone
      $$('.shot', m).forEach((b) => (photos.has(b.dataset.key) ? drawShot(b) : near.observe(b)));
    }
  }

  openThread(params[0]);
  return {
    update: (p) => openThread(p[0]),
    cleanup: () => { stopThread(); offList(); },
  };
}
