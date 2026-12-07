// 마켓플레이스 콘텐츠: posts table with search/filter, and a detail page to edit fields, hide/show,
// delete, and see who liked, viewed and bought the post.
import { html, raw, num, won, date, dateTime, ago, badge, postBadge, DIFFICULTY, loading, empty, errorBox, pager, toast, dialog,
  icon, imgSrc, shortId, esc, $, $$ } from '../ui.js';
import { ms } from '../data.js';

const PAGE = 10;
const listState = { q: '', status: 'all', sort: 'new', page: 1 };
const REASON = { copyright: '저작권 침해', inappropriate: '부적절한 내용', spam: '스팸·광고', fraud: '사기·허위', other: '기타' };
const covers = new Map(); // postId -> data url | null

export function render(el, params, ctx) {
  let alive = true;
  const show = (p) => (p[0] ? detail(el, p[0], ctx, () => alive) : list(el, ctx, () => alive));
  show(params);
  return { update: show, cleanup: () => { alive = false; } };
}

function videoEmbed(v, preview) {
  if (!v || !v.id) return html`<div class="video youtube"><div class="video-ph">${icon('video')}영상이 없어요</div></div>`;
  if (v.kind === 'r2') {
    return html`<div class="video tiktok"><video src="${v.url}" poster="${v.thumb || ''}" controls playsinline preload="metadata" style="width:100%;height:100%;background:#000;object-fit:contain"></video></div>`;
  }
  const tiktok = v.kind === 'tiktok';
  if (preview) {
    return html`<div class="video ${tiktok ? 'tiktok' : 'youtube'}"><div class="video-ph"><div>${icon('video')}<p>${tiktok ? 'TikTok' : 'YouTube'} 영상 · ${v.id}</p><p class="small">미리보기에서는 영상 플레이어를 불러오지 않아요</p></div></div></div>`;
  }
  const src = tiktok
    ? `https://www.tiktok.com/player/v1/${encodeURIComponent(v.id)}?controls=1&description=0&music_info=0`
    : `https://www.youtube.com/embed/${encodeURIComponent(v.id)}`;
  return html`<div class="video ${tiktok ? 'tiktok' : 'youtube'}"><iframe src="${src}" title="게시물 영상" loading="lazy"
    allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
}

const videoLabel = (k) => ({ tiktok: 'TikTok', youtube: 'YouTube', r2: '업로드 영상 (R2)' })[k] || k;

/** The pattern file: a PDF in R2 (download through the file server) or a link. */
function fileCell(file) {
  if (!file) return html`<span class="muted">없음</span>`;
  if (typeof file === 'string') return html`<a href="${file}" target="_blank" rel="noopener">파일 열기 ${icon('external')}</a>`;
  const out = [];
  if (file.r2Key) {
    const mb = file.size ? ` · ${(file.size / 1048576).toFixed(1)}MB` : '';
    out.push(html`<button class="btn btn-tertiary btn-sm" type="button" id="dl-pattern">PDF 내려받기</button> <span class="muted small">${file.name || ''}${mb}</span>`);
  }
  if (file.fileUrl) out.push(html`<a href="${file.fileUrl}" target="_blank" rel="noopener">링크 열기 ${icon('external')}</a>`);
  return html`${out}`;
}

const coverCell = (p) => {
  const c = covers.get(p.id);
  return c ? html`<img class="thumb" src="${imgSrc(c)}" alt="">` : html`<span class="thumb" data-cover="${p.id}">${icon('video')}</span>`;
};

// ---------- 마켓 열기 / 닫기 (config/app.marketOn; missing = open) ----------
async function marketSwitch(box, ctx, alive) {
  let on = true;
  try { on = (await ctx.api.getAppConfig()).marketOn !== false; } catch (e) { box.innerHTML = errorBox(e).s; return; }
  if (!alive()) return;
  const draw = () => {
    box.innerHTML = html`<div class="box-head" style="border-bottom:0">
      <h2>마켓플레이스 ${on ? badge('열림', 'success') : badge('닫힘', 'gray')}</h2>
      <span class="desc">${on ? '앱과 웹에 마켓 탭이 보여요. 끄면 마켓 탭과 프로필의 마켓 메뉴가 모든 사용자에게서 바로 사라져요.'
        : '마켓 탭과 프로필의 마켓 메뉴가 숨겨져 있어요. 이미 받은 도안과 Pro는 그대로 쓸 수 있어요.'}</span>
      <label class="sw" style="margin-left:auto;flex:none" title="${on ? '끄면 마켓을 닫아요' : '켜면 마켓을 열어요'}"><input type="checkbox" role="switch" id="mk-sw" aria-label="마켓플레이스 열기" ${on ? raw('checked') : ''}><span class="sw-track"></span></label>
    </div>`.s;
    $('#mk-sw', box).addEventListener('change', async (e) => {
      const next = e.target.checked;
      if (!next && !(await dialog({ title: '마켓을 닫을까요?', body: html`모든 사용자의 앱과 웹에서 마켓 탭과 프로필의 마켓 메뉴가 바로 사라져요. 게시물과 구매 기록은 지워지지 않고, 다시 켜면 그대로 보여요.`, ok: '마켓 닫기', danger: true }))) { e.target.checked = true; return; }
      try { await ctx.api.saveAppConfig({ marketOn: next }); on = next; toast(next ? '마켓을 열었어요' : '마켓을 닫았어요'); }
      catch (err) { toast(`바꾸지 못했어요: ${err.message || err.code}`, 'err'); }
      draw();
    });
  };
  draw();
}

// ---------- list ----------
async function list(el, ctx, alive) {
  ctx.setHead({ title: '마켓플레이스 콘텐츠', desc: ctx.route.desc, crumbs: [['마켓플레이스 콘텐츠']] });
  el.innerHTML = loading().s;
  let posts, reports = [];
  try { [posts, reports] = await Promise.all([ctx.api.listPosts(), ctx.api.listReports().catch(() => [])]); if (!ctx.includeTest()) posts = posts.filter((x) => !x.sample && !String(x.creatorUid || '').startsWith('sample')); } catch (e) { if (alive()) el.innerHTML = errorBox(e).s; return; }
  if (!alive()) return;

  const openReports = (id) => reports.filter((r) => r.postId === id && r.status !== 'done').length;
  el.innerHTML = html`<div class="stack">
    <section class="box" id="mk"></section>
    <form class="filters" id="f" role="search">
      <label class="field grow"><span class="field-label">검색어</span>
        <span class="search">${icon('search')}<input class="input" name="q" value="${listState.q}" placeholder="제목, 크리에이터, 태그"></span></label>
      <label class="field"><span class="field-label">상태</span><select class="select" name="status">
        ${[['all', '전체'], ['shown', '노출'], ['hidden', '숨김'], ['reported', '신고 접수']].map(([v, l]) => html`<option value="${v}" ${listState.status === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
      <label class="field"><span class="field-label">정렬</span><select class="select" name="sort">
        ${[['new', '최신 등록순'], ['views', '조회 많은 순'], ['likes', '좋아요 많은 순'], ['sales', '구매 많은 순']].map(([v, l]) => html`<option value="${v}" ${listState.sort === v ? raw('selected') : ''}>${l}</option>`)}</select></label>
      <button class="btn btn-primary" style="height:44px">검색</button>
    </form>
    <div><div class="tbl-top" id="top"></div><div class="tbl-wrap" id="tw"></div><div id="pg"></div></div>
  </div>`.s;

  marketSwitch($('#mk', el), ctx, alive);

  const f = $('#f', el);
  f.addEventListener('submit', (e) => { e.preventDefault(); listState.q = f.q.value.trim(); listState.page = 1; draw(); });
  f.status.addEventListener('change', () => { listState.status = f.status.value; listState.page = 1; draw(); });
  f.sort.addEventListener('change', () => { listState.sort = f.sort.value; listState.page = 1; draw(); });

  function draw() {
    const q = listState.q.toLowerCase();
    const rows = posts.filter((p) => (listState.status === 'all' || (listState.status === 'reported' ? openReports(p.id) > 0 : (listState.status === 'hidden') === !!p.hidden))
      && (!q || [p.title, p.creatorName, ...(p.tags || [])].join(' ').toLowerCase().includes(q)));
    const key = { new: (p) => ms(p.createdAt), views: (p) => p.viewCount || 0, likes: (p) => p.likeCount || 0, sales: (p) => p.purchaseCount || 0 }[listState.sort];
    rows.sort((a, b) => key(b) - key(a));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE));
    listState.page = Math.min(listState.page, pages);
    const slice = rows.slice((listState.page - 1) * PAGE, listState.page * PAGE);
    const hiddenN = posts.filter((p) => p.hidden).length;
    $('#top', el).innerHTML = html`<span>전체 <b>${num(rows.length)}</b>건 <span class="muted">(노출 ${num(posts.length - hiddenN)} · 숨김 ${num(hiddenN)})</span></span>
      <span class="muted small">${listState.page} / ${pages} 페이지</span>`.s;
    $('#tw', el).innerHTML = html`<table class="tbl" style="min-width:980px">
      <caption class="sr-only">마켓플레이스 게시물 목록</caption>
      <thead><tr><th scope="col">번호</th><th scope="col">미리보기</th><th scope="col" class="l">제목</th><th scope="col">크리에이터</th>
        <th scope="col">가격</th><th scope="col">좋아요</th><th scope="col">조회</th><th scope="col">구매</th><th scope="col">신고</th><th scope="col">상태</th><th scope="col">등록일</th><th scope="col">노출</th></tr></thead>
      <tbody>${slice.length ? slice.map((p, i) => html`<tr class="link" data-id="${p.id}">
          <td class="num muted">${rows.length - ((listState.page - 1) * PAGE + i)}</td>
          <td>${coverCell(p)}</td>
          <td class="l"><a class="title-cell" href="#/content/${encodeURIComponent(p.id)}">${p.title || '(제목 없음)'}</a>
            ${p.sample ? badge('샘플', 'gray') : ''}
            <span class="sub">${[p.category, DIFFICULTY[p.difficulty], p.video ? videoLabel(p.video.kind) : ''].filter(Boolean).join(' · ')}</span></td>
          <td>${p.creatorName || shortId(p.creatorUid)}</td>
          <td class="r">${p.price ? won(p.price) : '무료'}</td>
          <td class="r">${num(p.likeCount)}</td><td class="r">${num(p.viewCount)}</td><td class="r">${num(p.purchaseCount)}</td>
          <td>${openReports(p.id) ? html`<a class="title-cell" href="#/content/${encodeURIComponent(p.id)}" title="신고 내역 보기">${badge(`신고 ${openReports(p.id)}`, 'danger')}</a>` : html`<span class="muted">-</span>`}</td>
          <td>${postBadge(p)}</td><td class="num nowrap">${date(p.createdAt)}</td>
          <td><label class="sw" title="${p.hidden ? '숨김 상태 · 켜면 다시 노출해요' : '노출 중 · 끄면 마켓에서 숨겨요'}"><input type="checkbox" role="switch" data-sw="${p.id}" aria-label="${(p.title || '게시물') + ' 노출'}" ${p.hidden ? '' : raw('checked')}><span class="sw-track"></span></label></td></tr>`)
        : html`<tr class="tbl-empty"><td colspan="12">${posts.length ? empty('조건에 맞는 게시물이 없어요', '검색어나 상태를 바꿔 보세요.', 'search')
          : empty('아직 올라온 게시물이 없어요', '크리에이터가 앱에서 게시물을 올리면 여기에 보여요.', 'grid')}</td></tr>`}</tbody></table>`.s;
    $$('[data-sw]', el).forEach((cb) => cb.addEventListener('change', async () => {
      const p = posts.find((x) => x.id === cb.dataset.sw);
      const show = cb.checked;
      const undo = () => { cb.checked = !show; };
      try {
        if (show) {
          if (!(await dialog({ title: '다시 노출할까요?', body: '마켓에서 모든 사용자에게 다시 보여요.', ok: '노출하기' }))) return undo();
          await ctx.api.setPostHidden(p.id, false, '');
          p.hidden = false; p.hiddenReason = '';
          toast('다시 노출했어요');
        } else {
          const reason = await dialog({ title: '게시물을 숨길까요?', body: '마켓 목록과 검색에서 사라져요. 크리에이터에게 보일 사유를 적어 주세요.', ok: '숨기기', danger: true,
            input: { label: '숨김 사유', placeholder: '예: 저작권 확인 중', required: true } });
          if (!reason) return undo();
          await ctx.api.setPostHidden(p.id, true, reason);
          p.hidden = true; p.hiddenReason = reason;
          toast('숨겼어요');
        }
        draw();
      } catch (err) { undo(); toast(`바꾸지 못했어요: ${err.message || err.code}`, 'err'); }
    }));
    $$('tr.link', el).forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a, label, input')) location.hash = `#/content/${encodeURIComponent(tr.dataset.id)}`; }));
    const pg = $('#pg', el); pg.innerHTML = '';
    pg.appendChild(pager(rows.length, listState.page, PAGE, (p) => { listState.page = p; draw(); }));
    // covers: first media image, loaded after the table is up
    slice.filter((p) => !covers.has(p.id) && p.imageCount !== 0).forEach(async (p) => {
      try { covers.set(p.id, await ctx.api.postCover(p.id)); } catch (e) { covers.set(p.id, null); }
      const ph = alive() && el.querySelector(`[data-cover="${CSS.escape(p.id)}"]`);
      if (ph && covers.get(p.id)) ph.outerHTML = html`<img class="thumb" src="${imgSrc(covers.get(p.id))}" alt="">`.s;
    });
  }
  draw();
}

// ---------- detail ----------
async function detail(el, id, ctx, alive) {
  ctx.setHead({ title: '게시물 상세', crumbs: [['마켓플레이스 콘텐츠', '#/content'], ['게시물 상세']] });
  el.innerHTML = loading().s;
  let post, media, file, reports = [];
  try {
    reports = (await ctx.api.listReports().catch(() => [])).filter((r) => r.postId === id);
    post = await ctx.api.getPost(id);
    if (post) [media, file] = await Promise.all([ctx.api.postMedia(id).catch(() => []), ctx.api.postFile(id).catch(() => null)]);
  } catch (e) { if (alive()) el.innerHTML = errorBox(e).s; return; }
  if (!alive()) return;
  if (!post) {
    el.innerHTML = html`<a class="back-link" href="#/content">목록으로</a><div class="box">${empty('게시물을 찾을 수 없어요', '이미 삭제됐을 수 있어요.')}</div>`.s;
    return;
  }
  ctx.setHead({
    title: post.title || '(제목 없음)', desc: `${post.creatorName || ''} · ${date(post.createdAt)} 등록`,
    crumbs: [['마켓플레이스 콘텐츠', '#/content'], [post.title || '게시물']],
    actions: html`${postBadge(post)}${post.sample ? badge('샘플', 'gray') : ''}`,
  });
  const v = post.video || {};
  const field = (name, label, value, attrs = '') => html`<tr><th scope="row"><label for="f-${name}">${label}</label></th>
    <td><input class="input" id="f-${name}" name="${name}" value="${value ?? ''}" ${raw(attrs)}></td></tr>`;

  el.innerHTML = html`<a class="back-link" href="#/content">목록으로</a>
  <div class="stack">
    <dl class="stats box" style="border-radius:var(--radius);overflow:hidden">
      <div><dt>좋아요</dt><dd>${num(post.likeCount)}</dd></div><div><dt>조회</dt><dd>${num(post.viewCount)}</dd></div>
      <div><dt>구매</dt><dd>${num(post.purchaseCount)}</dd></div><div><dt>판매 금액 (가격 × 구매)</dt><dd>${won((post.price || 0) * (post.purchaseCount || 0))}</dd></div>
    </dl>
    <section class="box" id="rep"><div class="box-head"><h2>신고 내역</h2><span class="desc">${num(reports.filter((r) => r.status !== 'done').length)}건 처리 대기 · 전체 ${num(reports.length)}건</span></div>
          <div class="box-body">${reports.length ? html`<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">신고 목록</caption>
            <thead><tr><th scope="col" class="l">신고자</th><th scope="col">사유</th><th scope="col" class="l">내용</th><th scope="col">접수</th><th scope="col">처리</th></tr></thead>
            <tbody>${reports.map((r) => html`<tr><td class="l"><a href="#/users/${encodeURIComponent(r.uid)}">${shortId(r.uid)}</a></td>
              <td>${badge(REASON[r.reason] || r.reason, 'gray')}</td><td class="l">${r.detail || html`<span class="muted">(내용 없음)</span>`}</td>
              <td class="num nowrap">${dateTime(r.createdAt)}</td>
              <td class="nowrap">${r.status === 'done' ? html`${badge('처리 완료', 'success')} <button class="btn btn-text" type="button" data-rep="${r.id}" data-to="open">되돌리기</button>`
                : html`<button class="btn btn-tertiary btn-sm" type="button" data-rep="${r.id}" data-to="done">처리 완료</button>`}
                <button class="btn btn-text" type="button" data-repdel="${r.id}">삭제</button></td></tr>`)}</tbody></table></div>`
            : html`<p class="muted">접수된 신고가 없어요.</p>`}</div></section>
    <div class="cols cols-2-3">
      <div class="stack">
        <section class="box"><div class="box-head"><h2>영상</h2><div class="right">${v.url ? html`<a class="btn btn-tertiary btn-sm" href="${v.url}" target="_blank" rel="noopener">원본 ${icon('external')}</a>` : ''}</div></div>
          <div class="box-body">${videoEmbed(v, ctx.preview)}</div></section>
        <section class="box"><div class="box-head"><h2>이미지</h2><span class="desc">${num(media.length)}장</span></div>
          <div class="box-body">${media.length ? html`<div class="media-grid">${media.map((m, i) => html`<a href="${imgSrc(m.data)}" target="_blank" rel="noopener" title="이미지 ${i + 1} (${m.w || '?'}×${m.h || '?'})"><img src="${imgSrc(m.data)}" alt="이미지 ${i + 1}"></a>`)}</div>`
            : html`<p class="muted">등록된 이미지가 없어요.</p>`}</div></section>
        <section class="box"><div class="box-head"><h2>노출 관리</h2></div>
          <div class="box-body stack" style="gap:14px">
            ${post.hidden ? html`<div class="notice notice-danger"><strong>마켓에서 숨겨진 게시물이에요</strong><p>사유: ${post.hiddenReason || '(사유 없음)'}</p><p class="small">크리에이터 본인과 관리자만 볼 수 있어요.</p></div>`
              : html`<div class="notice notice-gray"><p>지금 마켓에 노출되고 있어요. 숨기면 크리에이터 본인과 관리자만 볼 수 있어요.</p></div>`}
            <div class="btn-row">${post.hidden ? html`<button class="btn btn-primary" type="button" id="toggle">다시 노출하기</button>`
              : html`<button class="btn btn-danger-line" type="button" id="toggle">숨기기</button>`}</div>
          </div></section>
        <section class="box danger-zone"><div class="box-head"><h2>게시물 삭제</h2></div>
          <div class="box-body stack" style="gap:14px"><p class="muted">게시물과 이미지, 도안 파일 링크가 지워지고 되돌릴 수 없어요. 구매 기록은 남아요.</p>
            <div class="btn-row"><button class="btn btn-danger" type="button" id="del">삭제</button></div></div></section>
      </div>
      <section class="box"><div class="box-head"><h2>게시물 정보</h2><span class="desc">고친 뒤 저장하면 앱에 바로 반영돼요</span></div>
        <form class="box-body" id="pf">
          <table class="ftable"><tbody>
            <tr><th scope="row">게시물 ID</th><td class="num">${post.id}</td></tr>
            <tr><th scope="row">크리에이터</th><td><a href="#/users/${encodeURIComponent(post.creatorUid || '')}">${post.creatorName || '(이름 없음)'}</a> <span class="muted small">${shortId(post.creatorUid)}</span></td></tr>
            ${field('title', raw('제목<span class="req">*</span>'), post.title, 'required maxlength="80"')}
            <tr><th scope="row"><label for="f-description">설명</label></th><td><textarea class="textarea" id="f-description" name="description" rows="6">${post.description || ''}</textarea></td></tr>
            ${field('price', '가격 (원)', post.price ?? 0, 'type="number" min="0" step="100" inputmode="numeric"')}
            <tr><th scope="row"><label for="f-difficulty">난이도</label></th><td><select class="select" id="f-difficulty" name="difficulty">
              ${Object.entries(DIFFICULTY).map(([k, l]) => html`<option value="${k}" ${post.difficulty === k ? raw('selected') : ''}>${l} (${k})</option>`)}</select></td></tr>
            ${field('category', '카테고리', post.category)}
            ${field('yarn', '실', post.yarn)}
            <tr><th scope="row">바늘 · 게이지</th><td><div class="pair"><input class="input" name="needle" aria-label="바늘" placeholder="바늘" value="${post.needle || ''}">
              <input class="input" name="gauge" aria-label="게이지" placeholder="게이지" value="${post.gauge || ''}"></div></td></tr>
            <tr><th scope="row">사이즈 · 페이지</th><td><div class="pair"><input class="input" name="size" aria-label="사이즈" placeholder="사이즈" value="${post.size || ''}">
              <input class="input" name="pages" aria-label="페이지 수" type="number" min="0" inputmode="numeric" placeholder="페이지 수" value="${post.pages ?? ''}"></div></td></tr>
            ${field('tags', '태그', (post.tags || []).join(', '), 'placeholder="쉼표로 구분"')}
            <tr><th scope="row">영상</th><td>${v.kind ? `${videoLabel(v.kind)} · ${v.id || ''}` : '—'}</td></tr>
            <tr><th scope="row">도안 파일</th><td>${fileCell(file)}</td></tr>
            <tr><th scope="row">등록 · 수정</th><td class="num">${dateTime(post.createdAt)} <span class="muted">/</span> ${dateTime(post.updatedAt)}</td></tr>
          </tbody></table>
          <div class="btn-row end" style="margin-top:16px"><button class="btn btn-tertiary" type="reset">되돌리기</button><button class="btn btn-primary" id="save">저장</button></div>
        </form></section>
    </div>
    <section class="box" id="act"><div class="box-head"><h2>이 게시물의 활동</h2></div><div class="box-body">${loading()}</div></section>
  </div>`.s;

  const reload = () => detail(el, id, ctx, alive);
  $('#pf', el).addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const price = Math.round(Number(f.price.value));
    if (!f.title.value.trim()) { toast('제목을 입력하세요', 'err'); return; }
    if (!Number.isFinite(price) || price < 0) { toast('가격은 0 이상의 숫자로 입력하세요', 'err'); return; }
    const patch = {
      title: f.title.value.trim(), description: f.description.value.trim(), price, difficulty: f.difficulty.value,
      category: f.category.value.trim(), yarn: f.yarn.value.trim(), needle: f.needle.value.trim(), gauge: f.gauge.value.trim(),
      size: f.size.value.trim(), pages: Math.max(0, Math.round(Number(f.pages.value) || 0)),
      tags: f.tags.value.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean),
    };
    $('#save', el).disabled = true;
    try { await ctx.api.updatePost(id, patch); toast('저장했어요'); reload(); } catch (err) { toast(`저장하지 못했어요: ${err.message || err.code}`, 'err'); $('#save', el).disabled = false; }
  });
  $('#toggle', el).addEventListener('click', async () => {
    try {
      if (post.hidden) {
        if (!(await dialog({ title: '다시 노출할까요?', body: '마켓에서 모든 사용자에게 다시 보여요.', ok: '노출하기' }))) return;
        await ctx.api.setPostHidden(id, false, '');
        toast('다시 노출했어요');
      } else {
        const reason = await dialog({ title: '게시물을 숨길까요?', body: '마켓 목록과 검색에서 사라져요. 크리에이터에게 보일 사유를 적어 주세요.', ok: '숨기기', danger: true,
          input: { label: '숨김 사유', placeholder: '예: 저작권 확인 중', required: true } });
        if (!reason) return;
        await ctx.api.setPostHidden(id, true, reason);
        toast('숨겼어요');
      }
      reload();
    } catch (err) { toast(`바꾸지 못했어요: ${err.message || err.code}`, 'err'); }
  });
  $$('[data-rep]', el).forEach((b) => b.addEventListener('click', async () => {
    try { await ctx.api.setReportStatus(b.dataset.rep, b.dataset.to); toast(b.dataset.to === 'done' ? '처리 완료로 표시했어요' : '다시 대기로 돌렸어요'); reload(); }
    catch (err) { toast(`바꾸지 못했어요: ${err.message || err.code}`, 'err'); }
  }));
  $$('[data-repdel]', el).forEach((b) => b.addEventListener('click', async () => {
    if (!(await dialog({ title: '신고를 삭제할까요?', body: '내역이 지워지고 되돌릴 수 없어요.', ok: '삭제', danger: true }))) return;
    try { await ctx.api.deleteReport(b.dataset.repdel); toast('삭제했어요'); reload(); }
    catch (err) { toast(`삭제하지 못했어요: ${err.message || err.code}`, 'err'); }
  }));
  $('#dl-pattern', el)?.addEventListener('click', async () => {
    try { await ctx.api.downloadPattern(id, file?.name); } catch (err) { toast(`내려받지 못했어요: ${err.message || err.code}`, 'err'); }
  });
  $('#del', el).addEventListener('click', async () => {
    const ok = await dialog({ title: '게시물을 삭제할까요?', body: html`<b>${post.title}</b> 게시물과 이미지 ${media.length}장, 도안 파일 링크가 지워져요. 되돌릴 수 없어요.`, ok: '삭제', danger: true });
    if (!ok) return;
    try { await ctx.api.deletePost(id); covers.delete(id); toast('삭제했어요'); location.hash = '#/content'; } catch (err) { toast(`삭제하지 못했어요: ${err.message || err.code}`, 'err'); }
  });

  // activity
  try {
    const act = await ctx.api.activityFor(id);
    const uids = [...new Set([...act.likes, ...act.views, ...act.purchases].map((x) => x.uid))];
    const profiles = Object.fromEntries(await Promise.all(uids.map(async (u) => [u, await ctx.api.getProfile(u).catch(() => null)])));
    if (!alive()) return;
    const who = (uid) => html`<a href="#/users/${encodeURIComponent(uid)}">${profiles[uid]?.nickname || '(프로필 없음)'}</a> <span class="muted small">${shortId(uid)}</span>`;
    const tabs = [
      ['likes', '좋아요', act.likes, ['사용자', '누른 시각'], (x) => html`<td class="l">${who(x.uid)}</td><td class="num">${dateTime(x.at)}</td>`],
      ['views', '조회', act.views, ['사용자', '조회 수', '처음 본 시각', '마지막 본 시각'], (x) => html`<td class="l">${who(x.uid)}</td><td class="r">${num(x.count)}</td><td class="num">${dateTime(x.firstAt)}</td><td class="num">${dateTime(x.lastAt)}</td>`],
      ['purchases', '구매', act.purchases, ['사용자', '금액', '결제 방식', '구매 시각'], (x) => html`<td class="l">${who(x.uid)}</td><td class="r">${won(x.price)}</td><td>${x.method === 'test' ? badge('테스트', 'gray') : x.method}</td><td class="num">${dateTime(x.at)}</td>`],
    ];
    const box = $('#act', el);
    const drawTab = (k) => {
      const [, label, rows, heads, cells] = tabs.find((t) => t[0] === k);
      box.innerHTML = html`<div class="box-head"><h2>이 게시물의 활동</h2></div>
        <div class="tabs" role="tablist" style="padding:0 16px">${tabs.map(([tk, tl, tr]) => html`<button type="button" role="tab" data-tab="${tk}" aria-selected="${tk === k}">${tl} <span class="n">${tr.length}</span></button>`)}</div>
        <div class="box-body">${rows.length ? html`<div class="tbl-wrap"><table class="tbl"><caption class="sr-only">${label} 목록</caption>
          <thead><tr>${heads.map((h, i) => html`<th scope="col" class="${i === 0 ? 'l' : ''}">${h}</th>`)}</tr></thead>
          <tbody>${rows.map((x) => html`<tr>${cells(x)}</tr>`)}</tbody></table></div>`
          : empty(`아직 ${label} 기록이 없어요`)}</div>`.s;
      $$('[data-tab]', box).forEach((b) => b.addEventListener('click', () => drawTab(b.dataset.tab)));
    };
    drawTab('likes');
  } catch (e) { if (alive()) $('#act', el).innerHTML = html`<div class="box-head"><h2>이 게시물의 활동</h2></div><div class="box-body">${errorBox(e)}</div>`.s; }
}
