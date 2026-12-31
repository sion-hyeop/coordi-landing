// Fake data for the localhost preview (?preview=1, and ?preview=seen for PREVIEW_SEEN). Made-up nicknames and numbers, no real people.
const DAY = 86400000;
const t = (daysAgo, h = 0) => Date.now() - daysAgo * DAY - h * 3600000;

function swatch(a, b, label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400">
<rect width="300" height="400" fill="${a}"/><g fill="${b}" opacity=".85">${Array.from({ length: 48 }, (_, i) =>
    `<rect x="${(i % 6) * 50 + 8}" y="${Math.floor(i / 6) * 50 + 8}" width="34" height="34" rx="4" opacity="${0.3 + ((i * 7) % 10) / 14}"/>`).join('')}</g>
<text x="150" y="380" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#fff">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const profiles = [
  ['u1', '실타래공방', 'creator', 40, 3], ['u2', '봄뜨개', 'creator', 31, 2], ['u3', '모헤어러버', 'user', 25, 1],
  ['u4', '초보니터', 'user', 18, 1], ['u5', '코바늘곰', 'user', 12, 1], ['u6', '겨울목도리', 'user', 9, 1],
  ['u7', '니트로그', 'creator', 6, 1], ['u8', '단수세기', 'user', 2, 1],
].map(([id, nickname, role, days, level]) => ({
  id, nickname, role, level, bio: role === 'creator' ? '손뜨개 도안을 만들어요' : '', photoUrl: null,
  links: role === 'creator' ? { instagram: 'https://instagram.com/', youtube: '', tiktok: '' } : {},
  createdAt: t(days), updatedAt: t(days / 2), suspended: id === 'u6',
}));

const posts = [
  { id: 'p1', creatorUid: 'u1', title: '레몬 미튼 배색 도안', price: 6500, difficulty: 'intermediate', category: '장갑', yarn: '메리노 울 DK', needle: '3.5mm', gauge: '24코 × 32단', size: '여성 M', pages: 6, tags: ['배색', '미튼', '겨울'], imageCount: 2, video: { kind: 'tiktok', id: '7300000000000000001', url: 'https://www.tiktok.com/' }, likeCount: 4, viewCount: 31, purchaseCount: 3, hidden: false, createdAt: t(20), updatedAt: t(3) },
  { id: 'p2', creatorUid: 'u2', title: '눈꽃 비니', price: 4000, difficulty: 'easy', category: '모자', yarn: '알파카 블렌드', needle: '4mm', gauge: '22코 × 30단', size: '프리', pages: 4, tags: ['비니', '눈꽃'], imageCount: 1, video: { kind: 'youtube', id: 'dQw4w9WgXcQ', url: 'https://youtu.be/' }, likeCount: 3, viewCount: 22, purchaseCount: 2, hidden: false, createdAt: t(15), updatedAt: t(15) },
  { id: 'p3', creatorUid: 'u1', title: '브이넥 조끼', price: 9000, difficulty: 'advanced', category: '조끼', yarn: '램스울', needle: '4.5mm', gauge: '20코 × 28단', size: 'S/M/L', pages: 12, tags: ['조끼', '브이넥'], imageCount: 1, video: { kind: 'tiktok', id: '7300000000000000002', url: 'https://www.tiktok.com/' }, likeCount: 1, viewCount: 9, purchaseCount: 1, hidden: true, hiddenReason: '도안 파일과 설명이 맞지 않아 확인 중', createdAt: t(8), updatedAt: t(1) },
  { id: 'p4', creatorUid: 'u7', title: '첫 목도리 (무료 샘플)', price: 0, difficulty: 'beginner', category: '목도리', yarn: '아크릴', needle: '5mm', gauge: '18코 × 24단', size: '160cm', pages: 2, tags: ['초보', '무료'], imageCount: 0, video: { kind: 'youtube', id: 'aaaaaaaaaaa', url: 'https://youtu.be/' }, likeCount: 2, viewCount: 14, purchaseCount: 0, hidden: false, sample: true, createdAt: t(4), updatedAt: t(4) },
].map((p) => {
  const c = profiles.find((x) => x.id === p.creatorUid);
  return { creatorName: c.nickname, creatorPhoto: null, description: `${p.title} 도안이에요. 사진과 영상을 보고 따라 뜰 수 있어요.`, hiddenReason: '', ...p };
});

const media = {
  p1: [{ id: '0', data: swatch('#E9B949', '#7A5A1E', 'Lemon mitten'), w: 300, h: 400 }, { id: '1', data: swatch('#6FB052', '#FFFDF6', 'Detail'), w: 300, h: 400 }],
  p2: [{ id: '0', data: swatch('#3D5A80', '#E0FBFC', 'Snow beanie'), w: 300, h: 400 }],
  p3: [{ id: '0', data: swatch('#8C6A5D', '#F3E9DC', 'V-neck vest'), w: 300, h: 400 }],
};

const likes = [['u3', 'p1', 2], ['u4', 'p1', 5], ['u5', 'p1', 9], ['u8', 'p1', 1], ['u3', 'p2', 3], ['u4', 'p2', 7], ['u6', 'p2', 8],
  ['u5', 'p3', 2], ['u3', 'p4', 1], ['u8', 'p4', 0]].map(([uid, postId, d]) => ({
  id: `${uid}_${postId}`, uid, postId, creatorUid: posts.find((p) => p.id === postId).creatorUid, at: t(d, 3),
}));
const views = [['u3', 'p1', 9], ['u4', 'p1', 6], ['u5', 'p1', 8], ['u6', 'p1', 4], ['u8', 'p1', 4], ['u3', 'p2', 7], ['u4', 'p2', 5],
  ['u5', 'p2', 6], ['u6', 'p2', 4], ['u5', 'p3', 5], ['u4', 'p3', 4], ['u3', 'p4', 6], ['u8', 'p4', 8], ['u2', 'p1', 4]].map(([uid, postId, count], i) => ({
  id: `${uid}_${postId}`, uid, postId, count, firstAt: t(12 - (i % 9), 2), lastAt: t(i % 5, 1),
}));
const purchases = [
  { id: 'u3_p1', uid: 'u3', kind: 'pattern', postId: 'p1', creatorUid: 'u1', title: '레몬 미튼 배색 도안', price: 6500, method: 'test', at: t(2, 1) },
  { id: 'u4_p1', uid: 'u4', kind: 'pattern', postId: 'p1', creatorUid: 'u1', title: '레몬 미튼 배색 도안', price: 6500, method: 'test', at: t(5) },
  { id: 'u5_p1', uid: 'u5', kind: 'pattern', postId: 'p1', creatorUid: 'u1', title: '레몬 미튼 배색 도안', price: 6500, method: 'test', at: t(9) },
  { id: 'u3_p2', uid: 'u3', kind: 'pattern', postId: 'p2', creatorUid: 'u2', title: '눈꽃 비니', price: 4000, method: 'test', at: t(3) },
  { id: 'u6_p2', uid: 'u6', kind: 'pattern', postId: 'p2', creatorUid: 'u2', title: '눈꽃 비니', price: 4000, method: 'test', at: t(8) },
  { id: 'u5_p3', uid: 'u5', kind: 'pattern', postId: 'p3', creatorUid: 'u1', title: '브이넥 조끼', price: 9000, method: 'test', at: t(2) },
  { id: 'b1', uid: 'u3', kind: 'buttons', title: '버튼 30개', buttons: 30, price: 3300, method: 'test', at: t(6) },
  { id: 'b2', uid: 'u8', kind: 'buttons', title: '버튼 10개', buttons: 10, price: 1100, method: 'test', at: t(1) },
  { id: 'u8_p2', uid: 'u8', kind: 'pattern', postId: 'p2', creatorUid: 'u2', title: '눈꽃 비니', price: 4000, method: 'store', platform: 'android', productId: 'coordi_pattern_4000', orderId: 'GPA.0000-0000-0000-00008', amount: 4000, currency: 'KRW', test: false, at: t(1, 4) },
];

// 결제 현황: subscriptions as the media Worker keeps them (core-d: src/purchase-log.js), with what happened to them
const PRO = { monthly: ['월 구독', 2900, 30], yearly: ['1년 구독', 14900, 365] };
const CHARGES = ['bought', 'renewed'];
const planOf = (r) => (r.kind === 'subscription' ? r.productId.replace('coordi_pro_', '') : null);
function happen(r, kind, at) {
  const log = JSON.parse(r.log), n = Object.keys(log).length, was = r.state, charge = CHARGES.includes(kind), over = kind === 'refunded' || kind === 'expired';
  const until = charge ? at + PRO[planOf(r)][2] * DAY : over ? at : kind === 'grace' ? was.until + 7 * DAY : was.until;
  if (charge) r.orderId = r.platform === 'ios' ? `2000000000000${r.serial}${n}` : `GPA.0000-0000-0000-000${r.serial}${n ? `..${n - 1}` : ''}`;
  const money = charge || kind === 'refunded' ? { amount: r.amount, currency: r.currency, orderId: r.orderId } : {};
  log[`${kind}-${at}`] = { kind, at, noted: at, until, ...money, ...(charge ? { productId: r.productId, sure: true } : {}) };
  r.log = JSON.stringify(log);
  r.state = { productId: r.productId, active: !over, until, renews: kind !== 'cancelled' && (charge || was.renews), held: kind === 'grace' ? kind : '', ended: over ? kind : '', asked: at };
  return r;
}
let serial = 10;
function subscription(uid, platform, plan, events, amount = PRO[plan][1], currency = 'KRW') {
  const [title, price] = PRO[plan];
  const r = { id: `${uid}_pro_${++serial}`, serial, uid, kind: 'subscription', title: `도안 보관함 · ${title}`, price, productId: `coordi_pro_${plan}`, method: 'store', platform, amount, currency, test: false, at: events[0][1], log: '{}' };
  return events.reduce((x, [kind, at]) => happen(x, kind, at), r);
}
const beforeHistories = { kind: 'subscription', title: '도안 보관함 · 월 구독', price: 2900, productId: 'coordi_pro_monthly', method: 'store' };
purchases.push(
  subscription('u1', 'android', 'monthly', [['bought', t(66)], ['renewed', t(36)], ['renewed', t(6)]]),
  subscription('u2', 'ios', 'yearly', [['bought', t(20, 3)]]),
  subscription('u3', 'ios', 'monthly', [['bought', t(25, 7)], ['cancelled', t(3)]]),
  subscription('u4', 'android', 'monthly', [['bought', t(32)], ['grace', t(2)]]),
  subscription('u5', 'android', 'monthly', [['bought', t(38)], ['renewed', t(8)], ['refunded', t(5)]]),
  subscription('pV3qSampleAccountA', 'ios', 'monthly', [['bought', t(41)], ['renewed', t(11)]], 1.99, 'USD'),
  subscription('sampleDeletedAccount', 'ios', 'monthly', [['bought', t(90)], ['renewed', t(60)], ['cancelled', t(50)], ['expired', t(30)]]),
  { ...subscription('pV3qSampleAccountC', 'android', 'yearly', [['bought', t(4)]]), test: true },
  { id: 'u7_pro_web_1', uid: 'u7', ...beforeHistories, title: '도안 보관함 30일권 5 GB', method: 'web', platform: 'web', orderId: 'pro_sample_1', at: t(12) },
  { id: 'pV3qSampleAccountB_pro_1', uid: 'pV3qSampleAccountB', ...beforeHistories, platform: 'ios', at: t(13, 9) },
  { id: 'kakao:1000000001_pro_1', uid: 'kakao:1000000001', ...beforeHistories, platform: 'android', at: t(61) },
);

/** What the Worker makes of the records (core-d: src/payments.js): an entry for each, and whose they are. */
function payments({ purchases: records, people: users, profiles: known }) {
  const now = Date.now();
  const list = records.map((r) => {
    const plan = planOf(r), over = plan ? r.at + PRO[plan][2] * DAY : 0, s = r.state || { active: over > now, renews: true, until: over, ended: 'expired' };
    const paid = r.method === 'web' ? { amount: r.price, currency: 'KRW' } : r.amount ? { amount: r.amount, currency: r.currency } : { price: r.price };
    const log = r.log ? Object.values(JSON.parse(r.log)).map((e) => (CHARGES.includes(e.kind) && e.amount == null ? { ...e, price: r.price } : e)).sort((a, b) => a.at - b.at) : [{ kind: 'bought', at: r.at, noted: r.at, productId: r.productId || null, orderId: r.orderId || null, ...paid }];
    const charges = log.filter((e) => CHARGES.includes(e.kind)), last = charges.at(-1);
    return {
      id: r.id, uid: r.uid, kind: r.kind, title: r.title, productId: r.productId || null, plan, store: r.method === 'store' ? r.platform : r.method, test: r.method === 'test' || r.test === true,
      at: last.at, amount: last.amount ?? null, currency: last.currency ?? null, price: r.price, orderId: last.orderId ?? null, count: charges.length,
      state: !plan ? 'done' : s.held || (!s.active ? s.ended : s.renews ? 'active' : 'cancelled'), until: plan ? s.until : 0, log,
    };
  });
  const who = (uid) => {
    const u = users?.find((x) => x.uid === uid), p = known.find((x) => x.id === uid);
    return { logins: u?.logins || [], email: u?.email || '', name: u?.name || '', admin: !!u?.admin, closed: !!u?.closed, nickname: p?.nickname || '', test: p?.test === true, gone: !u };
  };
  return { ok: true, at: now, accounts: 'ok', partial: false, people: Object.fromEntries(records.map((r) => [r.uid, who(r.uid)])), payments: list.sort((a, b) => b.at - a.at) };
}
const running = payments({ purchases, profiles }).payments.filter((p) => p.plan && ['active', 'cancelled', 'grace'].includes(p.state));

const privateInfo = {
  u1: { email: '(미리보기 · 로그인 이메일)', contactEmail: '(미리보기 · 연락용 이메일)', sellerType: 'business', businessName: '실타래공방', marketingOptIn: true },
  u2: { email: '(미리보기 · 로그인 이메일)', contactEmail: '', sellerType: 'individual', businessName: '', marketingOptIn: false },
  u3: { email: '(미리보기 · 로그인 이메일)', marketingOptIn: true },
};

// what users send with an inquiry, drawn: two screens of the app, a chart on paper and a part of it. The
// picture in q4 has no file, to show what that looks like.
const drawn = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="sans-serif">${body}</svg>`;
const stitches = (x, y, size, cols, rows) => Array.from({ length: cols * rows }, (_, i) => {
  const c = i % cols, r = Math.floor(i / cols), px = x + c * size, py = y + r * size, on = (c + r) % 6 === 0 || (c - r + 60) % 6 === 0;
  return `<rect x="${px}" y="${py}" width="${size}" height="${size}" fill="${on ? '#33363d' : '#fff'}" stroke="#b1b8be"/>`;
}).join('');
const phone = (title, body = '') => drawn(945, 2048, `<rect width="945" height="2048" fill="#fff"/><text x="70" y="80" font-size="40" font-weight="700">9:41</text>
<text x="60" y="210" font-size="56" font-weight="700">${title}</text>${stitches(60, 280, 55, 15, 24)}
<rect x="60" y="1680" width="825" height="12" rx="6" fill="#e6e8ea"/><text x="60" y="1790" font-size="60" font-weight="700">0 / 96단</text><text x="60" y="1860" font-size="36" fill="#6d7882">다음 단을 누르면 여기에 표시돼요</text>${body}`);
const photoKey = (uid, n) => `inquiries/${uid}/00000000-0000-4000-8000-00000000000${n}.jpg`;
const photos = {
  [photoKey('u4', 1)]: phone('겨울 조끼 도안'),
  [photoKey('u3', 2)]: phone('레몬 미튼 배색 도안', '<rect width="945" height="2048" opacity=".5"/><rect x="100" y="800" width="745" height="400" rx="24" fill="#fff"/><text x="472" y="970" font-size="48" font-weight="700" text-anchor="middle">파일을 열 수 없어요</text><text x="472" y="1050" font-size="36" fill="#58616a" text-anchor="middle">잠시 뒤 다시 시도해 주세요</text>'),
  [photoKey('u3', 3)]: drawn(2048, 1536, `<rect width="2048" height="1536" fill="#b1b8be"/><g transform="rotate(-3 1024 768)"><rect x="180" y="120" width="1688" height="1296" fill="#fff"/><text x="260" y="240" font-size="64" font-weight="700">레몬 미튼 · 24코 32단</text>${stitches(260, 300, 62, 24, 16)}</g>`),
  [photoKey('u3', 4)]: drawn(2048, 640, `<rect width="2048" height="640" fill="#fff"/>${stitches(24, 20, 100, 20, 6)}`),
};

const inquiries = [
  { id: 'q1', uid: 'u4', name: '초보니터', category: 'bug', subject: '도안 재인식 후 진행 기록이 사라졌어요', status: 'open', lastFrom: 'user', lastText: '어제 재인식을 눌렀더니 14단까지 체크한 게 없어졌어요. 되돌릴 수 있나요?', userUnread: false, adminUnread: true, platform: 'ios', appVersion: '1.3.0', createdAt: t(0, 5), updatedAt: t(0, 2) },
  { id: 'q2', uid: 'u3', name: '모헤어러버', category: 'payment', subject: '구매한 도안 파일이 열리지 않아요', status: 'open', lastFrom: 'user', lastText: '사진 3장', userUnread: false, adminUnread: true, platform: 'android', appVersion: '1.3.0', createdAt: t(1, 5), updatedAt: t(1, 4) },
  { id: 'q3', uid: 'u1', name: '실타래공방', category: 'market', subject: '판매 정산은 언제 되나요?', status: 'answered', lastFrom: 'admin', lastText: '정산 기능은 정식 결제가 열리면 함께 안내드릴게요.', userUnread: true, adminUnread: false, platform: 'android', appVersion: '1.2.9', createdAt: t(3), updatedAt: t(2, 6) },
  { id: 'q4', uid: 'u8', name: '단수세기', category: 'general', subject: '코 세기 기능 사용법', status: 'closed', lastFrom: 'admin', lastText: '도움이 되셨다니 다행이에요. 즐거운 뜨개 되세요!', userUnread: false, adminUnread: false, platform: 'ios', appVersion: '1.2.8', createdAt: t(6), updatedAt: t(5) },
];
const messages = {
  q1: [{ id: 'm1', from: 'user', text: '어제 재인식을 눌렀더니 14단까지 체크한 게 없어졌어요. 되돌릴 수 있나요?', images: [{ key: photoKey('u4', 1), w: 945, h: 2048 }], at: t(0, 2) }],
  q2: [
    { id: 'm1', from: 'user', text: '레몬 미튼 도안을 샀는데 PDF가 안 열려요.', at: t(1, 5) },
    { id: 'm2', from: 'user', text: '', images: [{ key: photoKey('u3', 2), w: 945, h: 2048 }, { key: photoKey('u3', 3), w: 2048, h: 1536 }, { key: photoKey('u3', 4), w: 2048, h: 640 }], at: t(1, 4) },
  ],
  q3: [
    { id: 'm1', from: 'user', text: '마켓에 올린 도안이 팔렸는데 정산은 언제 되나요?', at: t(3) },
    { id: 'm2', from: 'admin', text: '안녕하세요, 운영팀입니다. 지금은 테스트 결제 기간이라 실제 금액은 오가지 않아요.', at: t(2, 7), adminUid: 'preview' },
    { id: 'm3', from: 'admin', text: '정산 기능은 정식 결제가 열리면 함께 안내드릴게요.', at: t(2, 6), adminUid: 'preview' },
  ],
  q4: [
    { id: 'm1', from: 'user', text: '코 세기는 어디서 켜나요?', at: t(6) },
    { id: 'm2', from: 'admin', text: '도안 보기 화면 위쪽의 자 모양 버튼을 누르면 코/단 세기가 켜져요.', at: t(5, 20), adminUid: 'preview' },
    { id: 'm3', from: 'user', text: '찾았어요, 감사합니다!', images: [{ key: photoKey('u8', 5), w: 945, h: 2048 }], at: t(5, 10) },
    { id: 'm4', from: 'admin', text: '도움이 되셨다니 다행이에요. 즐거운 뜨개 되세요!', at: t(5) },
  ],
};

const changelog = [
  { id: 'web-a1', hash: 'a1', at: t(0, 2), who: '상협', repo: 'web', text: 'Admin: settlements guide', ko: '정산 구조 안내 추가', area: '관리자 페이지', koBy: 'manual',
    fileCount: 2, added: 120, removed: 4, files: [{ path: 'admin/app/views/settlements.js', status: 'M', add: 110, del: 4 }, { path: 'admin/admin.css', status: 'M', add: 10, del: 0 }] },
  { id: 'web-a2', hash: 'a2', at: t(0, 5), who: '상협', repo: 'web', text: 'Design C: home spacing', area: '디자인 시안', ko: '시안 C 홈 간격 조정', koBy: 'ai',
    fileCount: 1, added: 6, removed: 2, files: [{ path: 'admin/c/index.html', status: 'M', add: 6, del: 2 }] },
  { id: 'app-b1', hash: 'b1', at: t(1), who: '시온', repo: 'app', text: 'Viewer: slide the next-row box to set progress',
    fileCount: 1, added: 40, removed: 12, files: [{ path: 'mobile/lib/features/viewer/viewer_screen.dart', status: 'M', add: 40, del: 12 }] },
  { id: 'web-b2', hash: 'b2', at: t(3), who: '상협', repo: 'web', text: 'Design A and B start as copies', ko: '시안 A·B를 C에서 복사해 시작', area: '디자인 시안', koBy: 'manual',
    fileCount: 2, added: 300, removed: 0, files: [{ path: 'admin/a/index.html', status: 'A', add: 150, del: 0 }, { path: 'admin/b/index.html', status: 'A', add: 150, del: 0 }] },
];

const coupons = [
  { id: 'WELCOME30', kind: 'free', days: 30, maxUses: 100, used: 12, expiresAt: 0, active: true, note: '가입 환영', createdAt: t(2) },
  { id: 'SPRING50', kind: 'discount', pct: 50, plan: 'yearly', maxUses: 0, used: 4, expiresAt: Date.now() + 20 * 864e5, active: true, note: '봄 이벤트', createdAt: t(5) },
];

const reports = [
  { id: 'u3_p2', uid: 'u3', postId: 'p2', postTitle: '눈꽃 비니', creatorUid: 'u2', reason: 'copyright', detail: '다른 작가님 도안과 똑같아요.', status: 'open', createdAt: t(1) },
  { id: 'u4_p2', uid: 'u4', postId: 'p2', postTitle: '눈꽃 비니', creatorUid: 'u2', reason: 'spam', detail: '', status: 'open', createdAt: t(0, 5) },
  { id: 'u5_p1', uid: 'u5', postId: 'p1', postTitle: '레몬 미튼 배색 도안', creatorUid: 'u1', reason: 'other', detail: '설명이 사실과 달라요.', status: 'done', createdAt: t(4), handledAt: t(3) },
];

// 사용자별 현황 (개요), as the media Worker sends it: names and addresses arrive masked
const people = [
  // uid, login, address, name, joined, last use, patterns as [rows, done, last row (days ago), finished], plan
  ['u1', ['google'], 'ya***@example.com', '김실타래', 40, 0.1, [[120, 88, 0.2], [64, 64, 9, true], [210, 12, 15]], 'free'],
  ['u2', ['apple'], 'Apple 비공개 이메일', '이봄봄', 31, 2, [[96, 51, 2]], 'free'],
  ['u3', ['kakao'], '', '모자뜨는날', 25, 0.6, [[340, 122, 0.7], [48, 48, 12, true]], 'free'],
  ['u4', ['google'], 'be***@example.com', '박초보', 18, 5, [[80, 3, 5]], 'free'],
  ['u5', ['google', 'apple'], 'be***@example.com', '최코바늘', 12, 1, [[150, 77, 1.1], [90, 0, 0]], 'free'],
  ['u6', ['google'], 'wi***@example.com', '정겨울', 9, 8, [], 'free'],
  ['u7', ['apple'], 'kn***@example.com', '한니트', 6, 0.3, [[44, 20, 0.3]], 'welcome'],
  ['u8', ['kakao'], '', '단추두개', 2, 1.5, [[72, 9, 1.6]], 'free'],
  ['kakao:1000000001', ['kakao'], '', '달팽이', 30, 29, [[60, 4, 29]], 'free'],
  ['pV3qSampleAccountA', ['google'], 'da***@example.com', 'Dana Knit', 22, 3, [[132, 60, 3.2], [132, 132, 10, true]], 'free'],
  ['pV3qSampleAccountB', ['apple'], 'Apple 비공개 이메일', '', 14, 14, [], 'free'],
  ['pV3qSampleAccountC', ['google'], 'ad***@example.com', '운영자', 45, 0.05, [[30, 30, 1, true]], 'free', { admin: true }],
].map(([uid, logins, email, name, joined, seen, rows, tier, more]) => {
  const list = rows.map(([r, done, days, finished]) => ({ rows: r, done, knitted: days ? t(days) : 0, finished: !!finished })), sum = (k) => list.reduce((s, x) => s + Number(x[k]), 0);
  const last = Math.max(0, ...list.map((x) => x.knitted)), profile = profiles.find((p) => p.id === uid), pro = running.find((p) => p.uid === uid);
  return { uid, logins, email, name, nickname: profile?.nickname || '', role: profile?.role || '', admin: false, test: false, closed: !!profile?.suspended,
    joined: t(joined), signedIn: t(joined / 2), seen: t(seen), patterns: list.length, finished: sum('finished'), rows: sum('rows'), done: sum('done'), knitted: last, synced: last, list,
    files: list.length, bytes: list.length * 3_400_000, tier, until: tier === 'free' ? 0 : t(-20), term: null, ...(pro ? { tier: 'plus', until: pro.until, term: pro.plan } : {}), ...more };
});

// 도안 인식: what has been published, the oldest first
const rules = [
  [41, true, { lineContrast: 6 }, '', '연필로 그린 듯 흐린 차트도 찾게 했어요'],
  [33, true, {}, '', '스캔 도안의 얼룩이 차트로 나와서 기본 인식으로 되돌렸어요'],
  [12, false, { lineContrast: 7, minChart: 8 }, '', '작은 무늬 견본도 찾기'],
  [5, true, { lineContrast: 7, minChart: 8 }, `// 차트를 하나도 못 찾은 쪽만, 더 흐린 선까지 보고 한 번 더 읽어요
function again(readings, page) {
  if (readings.length > 1 || readings[0].charts.length > 0) return;
  if (page.gray(0, 0, page.w, page.h) === 255) return; // 글만 있는 쪽이에요
  return { values: { lineContrast: 4 } };
}
`, '아주 흐린 도안은 한 번 더 읽기'],
].map(([days, reread, values, script, note], i) => ({ rev: i + 1, reread, values, script, note, at: t(days, 2) }));
const { note, at, ...latest } = rules.at(-1);
const config = { detect12: { ...latest, reread: latest.rev, updatedAt: at }, ...Object.fromEntries(rules.map((r) => [`detect12-r${r.rev}`, r])) };

// seenStarts: in a week the record of town, device and time begins (SEEN_FROM of the media Worker)
// 이용권 지급: what was given, and whom the terms would reach. u7 has a plan, so its gift begins later.
const kstDay = (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 10);
const gifts = [
  { id: 'preview-gift-2', name: '연말 감사 선물', from: '', to: kstDay(t(3)), amount: 1, unit: 'month', at: t(2), by: 'ma***@example.com', total: 11, count: 6, done: false },
  { id: 'preview-gift-1', name: '초기 사용자 감사 선물', from: '', to: kstDay(t(20)), amount: 14, unit: 'day', at: t(19), by: 'ma***@example.com', total: 5, count: 5, done: true },
];
function gift({ people: all }, { from, to, amount, unit }) {
  const who = all.filter((p) => p.joined && kstDay(p.joined) >= from && kstDay(p.joined) <= to), later = who.filter((p) => p.tier !== 'free').length;
  const until = (ms) => { const d = new Date(ms); if (unit === 'month') d.setMonth(d.getMonth() + amount); else d.setDate(d.getDate() + amount); return kstDay(d.getTime()); };
  const ends = [{ day: until(Date.now()), count: who.length - later }, { day: until(t(-20)), count: later }].filter((e) => e.count);
  return { ok: true, count: who.length, later, renewing: 0, again: who.filter((p) => kstDay(p.joined) <= kstDay(t(20))).length, ends };
}
// what the server wants of the apps (config/app): the dashboard marks the versions below it
const appConfig = { minIos: '1.4.5', minAndroid: '1.4.6', marketOn: true };
export const PREVIEW_SEED = { appConfig, gifts, people, reports, coupons, changelog, profiles, posts, media, likes, views, purchases, privateInfo, inquiries, messages, photos, config, seenStarts: t(-7) };

// What happens while the preview is open, each time it is asked for: somebody subscribes, a month is renewed, a renewal
// is switched off
const NEXT = [
  (records, at) => records.push(subscription('u6', 'ios', 'monthly', [['bought', at]])),
  (records, at) => happen(records.find((r) => r.uid === 'u1' && r.log), 'renewed', at),
  (records, at) => happen(records.find((r) => r.uid === 'u2' && r.log), 'cancelled', at),
];
let turn = 0;
export const PREVIEW_PLAY = { payments, gift, pay: (db) => { NEXT[turn++ % NEXT.length](db.purchases, Date.now()); } };

// The same ten days after it has begun. Whoever has not come back since has no record, and u8 has switched it off. The
// apps up to 1.4.3 tell no more than that they are on a phone or tablet.
const seen = Object.fromEntries([
  // uid, country, town, opens, days, devices, the latest first: [platform, model, system, app, language, minutes, days ago]
  ['u1', 'KR', 'Seoul', 31, 9, [['ios', 'iPhone18,1', '27.2', '1.4.4', 'ko-KR', 412, 0.1], ['web', 'Chrome (Mac)', '', '1.4.4', 'ko-KR', 38, 2.2]]],
  ['u2', 'KR', 'Suwon-si', 12, 6, [['ios', 'iPad15,3', '27.1', '1.4.4', 'ko-KR', 356, 2]]],
  ['u3', 'KR', 'Haeundae-gu', 18, 8, [['android', 'samsung SM-S921N', '16', '1.4.4', 'ko-KR', 203, 0.6]]],
  ['u4', 'KR', 'Goyang-si', 3, 2, [['app', '', '', '', '', null, 5]]],
  ['u5', 'KR', 'Gangnam-gu', 9, 5, [['web', 'Safari (iOS)', '', '', '', null, 1], ['ios', 'iPhone17,3', '26.5', '1.4.4', 'ko-KR', 64, 3.1]]],
  ['u6', 'KR', 'Daejeon', 1, 1, [['web', 'Whale (Windows)', '', '', '', null, 8]]],
  ['u7', 'KR', 'Yangpyeong-gun', 7, 5, [['ios', 'iPhone19,2', '27.2', '1.4.4', 'ko-KR', 95, 0.3]]],
  ['pV3qSampleAccountA', 'US', 'Portland', 6, 4, [['android', 'Google Pixel 9', '17', '1.4.4', 'en-US', 71, 3]]],
  ['pV3qSampleAccountC', 'KR', 'Seongnam-si', 40, 10, [['ios', 'Simulator iPhone19,2', '27.2', '1.4.4', 'ko-KR', 180, 0.05], ['web', 'Chrome (Mac)', '', '1.4.4', 'ko-KR', 66, 0.4], ['ios', 'iPhone15,4', '27.1', '1.4.4', 'ko-KR', 240, 0.9]]],
].map(([uid, country, city, opens, days, list]) => {
  const devices = list.map(([platform, model, os, app, lang, minutes, ago]) => ({ platform, model, os, app, lang, last: t(ago), ...(minutes === null ? {} : { seconds: minutes * 60 }) })), told = devices.filter((d) => d.seconds), total = told.reduce((s, d) => s + d.seconds, 0);
  return [uid, { first: t(list[0][6] + days - 1), opens, days, place: { country, city }, ...(told.length ? { seconds: total, recent: { day: kstDay(told[0].last).replaceAll('-', ''), seconds: Math.round((total / days) * 0.8) } } : {}), devices }];
}));
export const PREVIEW_SEEN = { ...PREVIEW_SEED, seenStarts: undefined, seenFrom: t(10), dau: Object.fromEntries([5, 6, 4].map((n, i) => [kstDay(t(i + 1)).replaceAll('-', ''), { n, all: n + 1 }])), people: people.map((p) => ({ ...p, ...seen[p.uid] })) };
