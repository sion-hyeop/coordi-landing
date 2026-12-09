// 기획 문서: planning slide decks by date (newest first). Each deck is one self-contained HTML file
// the media Worker hands to admins only (core-d: plans/publish.py builds and uploads them); it is
// shown in a sandboxed frame (scripts on, no access to this page) so the AI-made samples inside
// run without touching the console.
import { html, icon, loading, errorBox, empty, toast } from '../ui.js';

const KDATE = (d) => { const [y, m, day] = String(d || '').split('-'); return y ? `${y}. ${Number(m)}. ${Number(day)}` : ''; };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const weekday = (d) => { const t = new Date(`${d}T00:00:00`); return Number.isNaN(t.getTime()) ? '' : `(${WEEK[t.getDay()]})`; };

export function render(el, params, ctx) {
  let alive = true, plans = null, off = () => {};

  async function load() {
    if (plans) return plans;
    plans = (await ctx.api.listPlans()).slice().sort((a, b) => String(b.id).localeCompare(String(a.id)));
    return plans;
  }

  async function showList() {
    off();
    ctx.setHead({ title: '기획 문서', desc: ctx.route.desc, crumbs: [['기획 문서']] });
    el.innerHTML = loading().s;
    let list;
    try { list = await load(); } catch (e) { if (alive) el.innerHTML = errorBox(e).s; return; }
    if (!alive) return;
    if (!list.length) { el.innerHTML = empty('아직 올린 기획 문서가 없어요', '앱 저장소의 plans/publish.py --upload로 올려요.').s; return; }
    el.innerHTML = html`<div class="plan-list">${list.map((p) => html`
      <a class="box plan-card" href="#/plans/${encodeURIComponent(p.id)}">
        <div class="plan-date"><b>${KDATE(p.date)}</b> <span>${weekday(p.date)}</span></div>
        <div class="plan-main">
          <div class="plan-title"><span class="badge badge-info">${p.round ? `${p.round}차` : '기획'}</span> ${p.title}</div>
          ${p.summary ? html`<p class="plan-sum">${p.summary}</p>` : ''}
          ${p.topics?.length ? html`<ol class="plan-topics">${p.topics.map((t) => html`<li>${t}</li>`)}</ol>` : ''}
        </div>
        <div class="plan-meta">${p.slides ? `${p.slides}장` : ''}<span class="plan-go">열기 ›</span></div>
      </a>`)}</div>`.s;
  }

  async function showDeck(id) {
    off();
    ctx.setHead({ title: '기획 문서', desc: '', crumbs: [['기획 문서', '#/plans'], [id]] });
    el.innerHTML = loading('기획 문서를 불러오는 중이에요').s;
    let list = [], doc;
    try { [list, doc] = await Promise.all([load().catch(() => []), ctx.api.getPlanHtml(id)]); } catch (e) { if (alive) el.innerHTML = errorBox(e, '기획 문서를 불러오지 못했어요').s; return; }
    if (!alive) return;
    const p = list.find((x) => x.id === id) || { id, title: id };
    const i = list.indexOf(p);
    const newer = i > 0 ? list[i - 1] : null, older = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
    ctx.setHead({
      title: p.title,
      desc: [KDATE(p.date) && `${KDATE(p.date)} ${weekday(p.date)}`, p.round && `${p.round}차 기획`, p.slides && `${p.slides}장`].filter(Boolean).join(' · '),
      crumbs: [['기획 문서', '#/plans'], [p.date ? `${p.date} · ${p.round || ''}차` : id]],
      actions: html`${older ? html`<a class="btn btn-tertiary btn-sm" href="#/plans/${encodeURIComponent(older.id)}">‹ 이전 기획</a>` : ''}
        ${newer ? html`<a class="btn btn-tertiary btn-sm" href="#/plans/${encodeURIComponent(newer.id)}">다음 기획 ›</a>` : ''}
        <button class="btn btn-primary btn-sm" type="button" id="planFull">전체 화면 ${icon('external')}</button>`,
    });
    el.innerHTML = html`<section class="box plan-frame"><iframe id="planDeck" title="${p.title}" sandbox="allow-scripts" allow="fullscreen" allowfullscreen></iframe></section>
      <p class="muted small" style="margin-top:10px">슬라이드를 한 번 누른 뒤 ← → 키로 넘겨요. 전체 화면에서 나오려면 Esc.</p>`.s;
    const f = el.querySelector('#planDeck');
    f.srcdoc = doc;
    // 16:9 slides plus the deck's 48px control bar
    const fit = () => { f.style.height = `${Math.round(f.clientWidth * 9 / 16) + 48}px`; };
    const ro = new ResizeObserver(fit);
    ro.observe(f);
    fit();
    document.getElementById('planFull')?.addEventListener('click', () => {
      (f.requestFullscreen ? f.requestFullscreen() : Promise.reject()).catch(() => toast('이 브라우저에서는 전체 화면을 열 수 없어요', 'err'));
    });
    off = () => { ro.disconnect(); off = () => {}; };
  }

  function show(p) {
    if (p[0]) showDeck(p[0]); else showList();
  }
  show(params);
  return { update: show, cleanup() { alive = false; off(); } };
}
