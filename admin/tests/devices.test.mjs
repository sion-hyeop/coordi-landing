import test from 'node:test';
import assert from 'node:assert/strict';
import { dayFigures } from '../app/charts.js';
import { CLASSES, DAY, KEYS, LOCAL_HOST, VIRTUAL, buildDevices, byClass, cameBack, deviceName, fromKst, hourText, kstDay, languageName, lastDays, newer, placeName, recordedAs, soldAs, summarize, unsigned } from '../app/devices.js';
import { countOf, funnelSteps, insights, KNIT_FUNNEL, loadGa, reasonsOf, sampleGa, setGaAuth, sourcesOf, usersOf } from '../app/ga.js';

const NOW = Date.parse('2026-12-27T03:00:00+09:00');
const row = (d, m) => ({ d, m });
const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);

/** Phones of one model and first day, one unless `n` says more: [model, first day, towns,
 *  {n, sessions, seconds, days, starts and gone (hhmm of the first day, or yyyymmddhhmm), platform}]. */
function phones(...list) {
  const raw = { base: { app: [] }, days: { app: [] }, hours: { app: [] }, events: { app: [] }, births: { app: [] }, gone: { app: [] }, places: { app: [] }, names: { app: [] } };
  for (const [model, first, towns, x = {}] of list) {
    const key = [first, x.platform || 'Android', model], n = x.n || 1, days = x.days || [first], sessions = x.sessions ?? days.length * n, seconds = x.seconds ?? 3600 * n;
    const at = (minute) => (minute.length > 4 ? minute : first + minute);
    raw.base.app.push(row([...key, 'period'], [n, n, sessions, seconds, 9]));
    for (const d of days) { raw.days.app.push(row([...key, d], [d === first ? n : 1, 1, 60])); raw.hours.app.push(row([...key, `${d}21`], [5])); }
    for (const minute of x.starts || Array(n).fill('2100')) raw.births.app.push(row([...key, at(minute)], [1]));
    for (const minute of x.gone || []) { raw.gone.app.push(row([...key, at(minute)], [1])); raw.events.app.push(row([...key, 'app_remove'], [1, 1])); }
    for (const [country, city] of towns) raw.places.app.push(row([...key, country, city, 'Korean', '1.4.2', '17'], [seconds, 10]));
    raw.names.app.push(row([...key, x.maker || 'Samsung', x.called || model, x.market || '(not set)'], [10]));
  }
  return buildDevices(raw);
}

test('a device that comes back every day is one user, whether it signs in or not', () => {
  const days = lastDays(10, NOW);
  const [phone] = phones(['SM-A556N', days[0], [['KR', 'Daejeon']], { days, sessions: 31 }]);
  const { kpi, daily } = summarize([phone], NOW);
  assert.deepEqual([kpi.d28, kpi.today, kpi.yesterday, kpi.sessions, kpi.back, phone.signedIn], [1, 1, 1, 31, 1, false]);
  assert.equal(sum(daily, (d) => d.value), 10); // the sum of the days, which is what the dashboard used to show
});

test('who signed in is told by the login, and by what nobody can do without one', () => {
  const group = (n, events, login) => {
    const key = ['20261208', 'iOS', 'iPhone17,3'];
    const [g] = buildDevices({ base: { app: [row([...key, 'period'], [n, n, n, 600 * n, 9])] }, events: { app: events.map(([name, users]) => row([...key, name], [users, users])) }, logins: { app: login ? [row([...key, login], [1])] : [] } });
    return [g.signedIn, unsigned(g)];
  };
  assert.deepEqual(group(1, [['pattern_add', 1], ['paywall_open', 1]]), [false, 1]);
  assert.deepEqual(group(1, [['login', 1]]), [true, 0]);
  assert.deepEqual(group(1, [], 'kakao'), [true, 0], 'a login before the period');
  for (const event of ['signed_in', 'inquiry_send', 'purchase_start', 'purchase_done', 'purchase_restore', 'profile_save', 'post_like', 'sync_fail']) assert.deepEqual(group(1, [[event, 1]]), [true, 0], event);
  assert.deepEqual(group(3, [['row_done', 3]]), [false, 3]);
  assert.deepEqual(group(3, [['login', 1], ['inquiry_send', 2]]), [true, 1], 'two of three');
  assert.deepEqual(group(2, [['login', 5]]), [true, 0], 'never less than none');
});

test('the same phone installed again within three days is marked, another phone is not', () => {
  const A55 = 'SM-A556N', town = [['KR', 'Daejeon']], both = ['20261103', '20261116'];
  const again = (...list) => phones(...list).map((g) => g.again);
  const old = [A55, '20261103', town, { days: both, gone: ['202611162200'] }];
  assert.deepEqual(again(old, [A55, '20261118', town]), [0, 1]);
  assert.deepEqual(again(old, [A55, '20261120', town]), [0, 0], 'four days later');
  assert.deepEqual(again(old, [A55, '20261116', town]), [0, 0], 'an hour before the other one was taken off');
  assert.deepEqual(again(old, [A55, '20261118', [['KR', 'Seoul']]]), [0, 0], 'in another town');
  assert.deepEqual(again(old, ['SM-A356N', '20261118', town]), [0, 0], 'another model');
  assert.deepEqual(again([A55, '20261103', town, { days: both }], [A55, '20261118', town]), [0, 0], 'the first one still has the app');
  assert.deepEqual(again(old, [A55, '20261117', town], [A55, '20261118', town], [A55, '20261119', town]), [0, 1, 0, 0], 'one removal, one phone that came back');
  assert.deepEqual(again([A55, '20261103', town, { n: 2, days: [...both, '20261121'], gone: ['202611162200'] }], [A55, '20261118', town]), [0, 1], 'one of two, the other stays');
  // within one group: taken off and put back on the same day, or two phones of which one left later
  assert.deepEqual(again([A55, '20261118', town, { n: 2, starts: ['0920', '1405'], gone: ['1350'] }]), [1]);
  assert.deepEqual(again([A55, '20261107', town, { n: 2, starts: ['0920', '1405'], gone: ['202611172200'] }]), [0]);
  assert.deepEqual(again([A55, '20261118', town, { starts: ['0920'], gone: ['0920'] }]), [0], 'opened and taken off within a minute');
  // one phone, three installations
  assert.deepEqual(again([A55, '20261103', town, { days: both, gone: ['202611171130'] }], [A55, '20261118', town, { n: 2, starts: ['0920', '1405'], gone: ['1350'] }]), [0, 2]);
});

test('the last use is when the app was used, not when it was taken off', () => {
  const key = ['20261208', 'Android', 'SM-A556N'], day = (d, users) => row([...key, d], [users, users, 60 * users]);
  const [g] = buildDevices({
    base: { app: [row([...key, 'period'], [1, 1, 2, 120, 30])] }, days: { app: [day('20261208', 1), day('20261210', 1), day('20261220', 0)] },
    hours: { app: ['2026120809', '2026121021', '2026122003', '2026122622'].map((h) => row([...key, h], [3])) },
  });
  assert.equal(g.hour, '2026121021');
  assert.deepEqual(Object.keys(g.days), ['20261208', '20261210']);
});

test('real phones, simulators and the stores\' devices are told apart', () => {
  const cls = (model, towns, x) => phones([model, '20261225', towns, x])[0].cls;
  const ios = { platform: 'iOS', maker: 'Apple' }, brief = { sessions: 1, seconds: 100 };
  assert.equal(cls('SM-A556N', [['KR', 'Daejeon']], brief), 'real');
  assert.equal(cls('iPhone99,7', [['KR', 'Seoul']], { ...ios, ...brief, called: 'iPhone' }), 'real', 'a model GA has no name for yet');
  assert.equal(cls('iPhone17,1', [['US', 'Cupertino']], { ...ios, ...brief }), 'review');
  assert.equal(cls('iPhone17,1', [['US', 'Cupertino']], { ...ios, sessions: 9, seconds: 9000 }), 'real', 'somebody who lives there');
  assert.equal(cls('iPhone17,1', [['US', 'New York']], { ...ios, ...brief }), 'real');
  assert.equal(cls('OnePlus8Pro', [['(not set)', '(not set)']], brief), 'review');
  assert.equal(cls('iPad15,3', [['(not set)', '(not set)']], { ...ios, ...brief }), 'real', 'Google Play has no iPads');
  assert.equal(cls('SM-A556B', [['AU', 'Sydney']], { sessions: 0, seconds: 0, days: ['20261224'] }), 'review', 'installed and never opened');

  const virtual = (model, country, sessions, seconds) => buildDevices({ base: { virtual: [row(['20261225', 'Android', model, country, 'period'], [1, 1, sessions, seconds])] } })[0].cls;
  assert.equal(virtual('sdk_gphone64_arm64', 'KR', 1, 60), 'dev');
  assert.equal(virtual('sdk_gphone64_arm64', 'US', 1, 60), 'review');
  assert.equal(virtual('sdk_gphone64_arm64', 'US', 40, 9000), 'dev');
  for (const model of ['arm64', 'x86_64', 'i386', 'sdk_gphone64_arm64', 'sdk_gphone_arm64', 'emulator64']) assert.match(model, new RegExp(VIRTUAL));
  for (const model of ['iPhone18,1', 'iPad13,16', 'SM-A556N', 'Pixel 9', 'OnePlus8Pro']) assert.doesNotMatch(model, new RegExp(VIRTUAL));
  for (const host of ['localhost', '127.0.0.1', '192.168.0.4']) assert.match(host, new RegExp(LOCAL_HOST));
  assert.doesNotMatch('coordi.dev', new RegExp(LOCAL_HOST));
});

test('of several browsers in one group only those that did something are people, and no number is lost', () => {
  const key = ['20261220', 'web', 'coordi.dev', 'Chrome', 'Macintosh'], day = '20261226';
  const devices = buildDevices({
    base: { web: [row([...key, 'period'], [3, 3, 9, 900]), row([...key, 'week'], [3, 3, 9, 900])] },
    acted: { web: [row(key, [1])] },
    days: { web: [row([...key, day], [3, 4, 500]), row([...key, '20261227'], [1, 5, 400])] },
    hours: { web: [row([...key, `${day}03`], [1]), row([...key, '2026122709'], [9])] },
    births: { web: [row([...key, '202612200300'], [2]), row([...key, '202612201912'], [1])] },
    places: { web: [row([...key, 'KR', 'Seoul', 'Korean'], [900, 40]), row([...key, 'US', 'Ashburn', 'English'], [0, 2])] },
    events: { web: [row([...key, 'session_start'], [9, 3]), row([...key, 'row_done'], [40, 1]), row([...key, 'first_visit'], [3, 3])] },
    screens: { web: [row([...key, 'home'], [12, 3, 300])] },
  });
  assert.deepEqual(devices.map((g) => [g.cls, g.n, g.week, g.fresh, g.sessions, g.seconds]), [['real', 1, 1, 1, 7, 900], ['glance', 2, 2, 2, 2, 0]]);
  assert.equal(new Set(devices.map((g) => g.key)).size, 2);
  const all = summarize(devices, NOW), real = summarize(devices.slice(0, 1), NOW);
  assert.deepEqual([all.kpi.d28, all.kpi.d7, all.kpi.yesterday, all.kpi.today, all.kpi.sessions, all.kpi.seconds], [3, 3, 3, 1, 9, 900]);
  assert.deepEqual(all.events, [{ name: 'row_done', count: 40, users: 1 }, { name: 'session_start', count: 9, users: 3 }, { name: 'first_visit', count: 3, users: 3 }]);
  assert.deepEqual(all.screens, [{ name: 'home', views: 12, users: 3, seconds: 300 }]);
  assert.equal(usersOf(real, 'session_start'), real.kpi.d28);
  assert.deepEqual(['session_start', 'first_visit'].map((name) => countOf(real, name)), [real.kpi.sessions, 1], 'the visitors opened a page, too');
  // of the visits no more is said than what is known: the day
  const [person, visit] = devices;
  assert.deepEqual([person.hour, person.places.length, person.born], ['2026122709', 2, '']);
  assert.deepEqual([visit.hour, visit.places, visit.languages, visit.born], [day, [], {}, '']);
});

test('somebody who did something once and only looks today is a user of today, of the week and of the month', () => {
  const key = ['20261210', 'web', 'coordi.dev', 'Chrome', 'Macintosh'];
  for (const others of [0, 1, 2]) { // passers-by of the first day, with the same browser
    const devices = buildDevices({
      base: { web: [row([...key, 'period'], [1 + others, 1 + others, 2 + others, 300]), row([...key, 'week'], [1, 0, 1, 60])] }, acted: { web: [row(key, [1])] },
      days: { web: [row([...key, '20261210'], [1 + others, 1 + others, 240]), row([...key, '20261227'], [1, 1, 60])] },
    });
    const { kpi } = summarize(devices.filter((g) => g.cls === 'real'), NOW);
    assert.deepEqual([kpi.today, kpi.d7, kpi.d28], [1, 1, 1]);
    assert.ok(devices.every((g) => g.week <= g.n));
  }
});

test('every device is in one class and the classes make up the total', () => {
  const ga = sampleGa(), classes = byClass(ga.devices);
  assert.deepEqual(classes.map((c) => c.cls), Object.keys(CLASSES));
  assert.equal(sum(classes, (c) => c.n), ga.total);
  assert.equal(new Set(ga.devices.map((g) => g.key)).size, ga.devices.length);
  const all = summarize(ga.devices);
  assert.equal(all.kpi.d28, ga.total);
  assert.equal(sum(all.platform, (p) => p.users), ga.total);
  assert.ok(all.kpi.d7 <= all.kpi.d28 && all.kpi.today <= all.kpi.d7 && Math.max(...all.daily.map((d) => d.value)) <= all.kpi.d28);
  assert.ok(all.events.every((e) => e.users <= ga.total));
  for (const line of insights(all)) assert.doesNotMatch(line.text, /undefined|NaN|Infinity/);
  for (const line of insights(summarize([]))) assert.doesNotMatch(line.text, /undefined|NaN|Infinity/);
});

test('days are Korean days', () => {
  assert.equal(kstDay(Date.parse('2026-12-26T14:59:00Z')), '20261226');
  assert.equal(kstDay(Date.parse('2026-12-26T15:00:00Z')), '20261227');
  assert.equal(fromKst('202612270930'), Date.parse('2026-12-27T00:30:00Z'));
  assert.deepEqual([fromKst('(not set)'), fromKst(''), fromKst('2026122')], [0, 0, 0]);
  const days = lastDays(28, NOW);
  assert.deepEqual([days.length, days[0], days[27]], [28, '20261130', '20261227']);
  assert.equal(fromKst(days[27]) - fromKst(days[0]), 27 * DAY);
  assert.equal(hourText('2026122700'), '12월 27일 0시');
});

test('how many of a group came back is the least it can be', () => {
  const group = (n, ...users) => ({ n, days: Object.fromEntries(users.map((u, i) => [`2026122${i}`, { users: u }])) });
  assert.equal(cameBack(group(1, 1)), 0);
  assert.equal(cameBack(group(1, 1, 1, 1)), 1);
  assert.equal(cameBack(group(3, 3)), 0);
  assert.equal(cameBack(group(3, 3, 1, 1)), 1);
  assert.equal(cameBack(group(2, 2, 2)), 2);
  assert.equal(cameBack(group(3, 3, 3, 1, 1, 1, 1, 1, 1, 1, 1, 1)), 3);
  // against every way in which up to three devices can be there on up to four days
  const least = new Map(), some = [...Array(15)].map((_, i) => i + 1), bits = (x) => [0, 1, 2, 3].map((b) => (x >> b) & 1);
  for (const n of [1, 2, 3]) {
    const walk = (chosen) => {
      if (chosen.length < n) { some.forEach((x) => walk([...chosen, x])); return; }
      const days = bits(0).map((_, b) => sum(chosen, (x) => bits(x)[b])), k = `${n}:${days}`, back = chosen.filter((x) => sum(bits(x), Number) > 1).length;
      least.set(k, Math.min(least.get(k) ?? 9, back));
    };
    walk([]);
  }
  for (const [k, back] of least) { const [n, days] = k.split(':'); assert.equal(cameBack(group(+n, ...days.split(',').map(Number).filter(Boolean))), back, k); }
});

test('the knitting flow does not take somebody who comes back to knit for somebody who left', () => {
  const data = summarize([]);
  data.events = [['session_start', 12], ['pattern_add', 2], ['pattern_open', 12], ['row_done', 12], ['pattern_complete', 5]].map(([name, users]) => ({ name, users, count: users }));
  assert.deepEqual(funnelSteps(data, KNIT_FUNNEL).map((s) => s.value), [12, 12, 12, 12, 5]);
  assert.match(insights(data).find((i) => i.title === '가장 큰 이탈 구간').text, /'단 완료' → '도안 완성' 단계에서 12대 중 5대\(42%\)/);
});

test('a subscription that was paid for is no sale of the market', () => {
  const data = summarize([]), say = (title) => insights(data).find((i) => i.title === title)?.text;
  data.events = [['post_view', 4], ['paywall_open', 18], ['purchase_start', 7], ['purchase_done', 3]].map(([name, users]) => ({ name, users, count: users }));
  assert.match(say('구독 전환'), /18대 중 3대\(17%\)/);
  assert.equal(say('마켓'), '마켓 게시물은 4대에서 봤어요.');
  data.events = [];
  assert.equal(say('구독 전환'), undefined);
  assert.match(say('마켓'), /아직/);
});

test('a week is compared with the one before only when GA was in the apps of both stores on all of its days', () => {
  const said = (now) => {
    const days = lastDays(28, now), key = [days[0], 'iOS', 'iPhone18,1'];
    const devices = buildDevices({ base: { app: [row([...key, 'period'], [1, 1, 28, 9000, 90])] }, days: { app: days.map((d) => row([...key, d], [1, 1, 300])) } });
    return insights(summarize(devices, now)).find((i) => i.title === '활성 기기 추세').text;
  };
  for (const day of ['2026-12-27', '2027-01-06']) assert.equal(said(Date.parse(`${day}T12:00:00+09:00`)), '어제까지 7일 동안 하루 평균 1대에서 썼어요.');
  assert.match(said(Date.parse('2027-01-07T12:00:00+09:00')), /그 전 7일\(1대\)과 같아요/);
});

test('an event tells where it began, what was to be bought and why it came to nothing', () => {
  const phone = ['20261208', 'iOS', 'iPhone17,3'], tablet = ['20261209', 'iOS', 'iPad15,3'], no = '(not set)';
  const d = summarize(buildDevices({
    base: { app: [phone, tablet].map((key) => row([...key, 'period'], [1, 1, 3, 600, 9])) },
    details: { app: [
      row([...phone, 'paywall_open', 'header', no, no], [4]), row([...tablet, 'paywall_open', 'pattern_limit', no, no], [3]),
      row([...phone, 'paywall_open', no, no, 'header'], [2]), // up to 1.4.2 the way there came as a reason
      row([...phone, 'paywall_open', no, no, no], [5]), // before GA was told of it
      row([...phone, 'purchase_end', 'header', 'yearly', 'cancelled'], [2]), row([...tablet, 'purchase_end', 'storage', 'yearly', 'cancelled'], [1]),
      row([...phone, 'purchase_end', 'header', 'monthly', 'cancelled'], [1]), row([...phone, 'purchase_end', 'header', 'constructor', 'toString'], [1]),
      row([...phone, 'sync_fail', no, no, 'pdf_413'], [7]), row([...phone, 'pattern_no_chart', 'file', no, no], [1]),
    ] },
  }), NOW);
  assert.deepEqual(sourcesOf(d, 'paywall_open'), [{ label: '위쪽 왕관 버튼', sub: '', value: 6 }, { label: '기록 안 됨', sub: '', value: 5 }, { label: '무료 도안 개수 안내', sub: '', value: 3 }]);
  assert.deepEqual(reasonsOf(d, ['purchase_end']), [{ label: '창을 닫음', sub: '1년 구독', value: 3 }, { label: '창을 닫음', sub: '월 구독', value: 1 }, { label: 'toString', sub: 'constructor', value: 1 }]);
  assert.deepEqual(reasonsOf(d, ['sync_fail']), [{ label: 'PDF 백업 오류 (413)', sub: '', value: 7 }]);
});

test('a store without a price is not taken for the closed checkout of the web', () => {
  const phone = ['20261208', 'iOS', 'iPhone17,3'], browser = ['20261209', 'web', 'coordi.dev', 'Chrome', 'Windows'], no = '(not set)';
  const d = summarize(buildDevices({
    base: { app: [row([...phone, 'period'], [1, 1, 3, 600, 9])], web: [row([...browser, 'period'], [1, 1, 3, 600, 9])] },
    details: { app: [row([...phone, 'paywall_blocked', 'header', no, 'unavailable'], [1])], web: [row([...browser, 'paywall_blocked', 'header', no, 'unavailable'], [4])] },
  }), NOW);
  assert.deepEqual(reasonsOf(d, ['paywall_blocked']).map((x) => [x.label, x.value]), [['웹 결제가 닫혀 있음', 4], ['스토어에서 가격을 못 받음', 1]]);
});

test('who tapped a pattern of the market did not open the plans', () => {
  const key = ['20261208', 'iOS', 'iPhone17,3'], saw = (events) => summarize(buildDevices({
    base: { app: [row([...key, 'period'], [9, 1, 3, 600, 9])] }, events: { app: events.map(([name, users]) => row([...key, name], [users, users])) },
  }), NOW);
  const said = (events) => insights(saw(events)).find((i) => i.title === '구독 전환')?.text;
  assert.match(said([['paywall_open', 8], ['purchase_start', 9], ['purchase_done', 3]]), /연 8대 중 3대\(38%\)/);
  assert.match(said([['paywall_open', 1], ['purchase_start', 3], ['purchase_done', 2]]), /연 2대 중 2대\(100%\)/, 'never more than all');
  assert.equal(said([['purchase_start', 3]]), undefined);
});

test('names that somebody made up do not spoil the sums', () => {
  const key = ['20261225', 'Android', 'SM-A556N'];
  const devices = buildDevices({ base: { app: [row([...key, 'period'], [1, 1, 1, 600, 9])] }, custom: { app: [['button', 6], ['constructor', 1], ['tap', 3]].map(([way, count]) => row([...key, '(not set)', way], [count])) } });
  assert.deepEqual(summarize(devices).ways.map((w) => [w.name, w.count]), [['button', 6], ['tap', 3], ['constructor', 1]]);
  assert.match(insights(summarize(devices)).find((i) => i.title === '단 완료 방법').text, /60%/);
});

test('names of devices and places', () => {
  const name = (model, x) => deviceName(phones([model, '20261225', [['KR', 'Seoul']], x])[0]);
  const ios = { platform: 'iOS', maker: 'Apple' };
  assert.equal(name('SM-S921N', { market: 'Galaxy S24' }), 'Galaxy S24');
  assert.equal(name('OnePlus8Pro', { maker: 'OnePlus', called: 'IN2025', market: '8 Pro' }), 'OnePlus 8 Pro');
  assert.equal(name('SM-X999', {}), 'SM-X999');
  assert.equal(name('iPad15,3', { ...ios, called: 'iPad Air (11-inch) (7th gen)' }), 'iPad Air 11인치 7세대');
  assert.equal(name('iPad8,6', { ...ios, called: 'iPad Pro (12.9-inch) (3rd generation)' }), 'iPad Pro 12.9인치 3세대');
  assert.equal(name('iPad7,5', { ...ios, called: 'iPad 6th gen' }), 'iPad 6세대');
  assert.equal(name('iPhone99,7', { ...ios, called: 'iPhone' }), 'iPhone99,7');
  assert.equal(placeName({ country: 'KR', city: 'Suwon-si' }), '수원');
  assert.equal(placeName({ country: 'JP', city: 'Osaka' }), '일본 Osaka');
  assert.equal(placeName({ country: '', city: '' }), '알 수 없음');
  assert.equal(newer('1.4.2', '1.4.10'), '1.4.10');
});

test('towns, counties and districts of Korea', () => {
  const town = (city) => placeName({ country: 'KR', city });
  assert.deepEqual(['Seoul', 'Seongnam-si', 'Cheongju-si', 'Jeju-do', 'Yangpyeong-gun', 'Yeongam'].map(town), ['서울', '성남', '청주', '제주', '양평', '영암']);
  assert.deepEqual(['Gangnam-gu', 'Bundang-gu', 'Dongnae-gu', 'Dongnae'].map(town), ['서울 강남구', '성남 분당구', '부산 동래구', '부산 동래구']);
  assert.deepEqual(['Jung-gu', 'Gangseo-gu'].map(town), ['중구', '강서구'], 'which city is not known');
  assert.deepEqual(['Seongsan', 'Buk', 'constructor', "Koch'ang", ''].map(town), ['Seongsan', 'Buk', 'constructor', "Koch'ang", '한국'], 'what is not certain stays as it is');
  assert.deepEqual(['Jeju City', 'Cheongsong gun', 'Kwangmyŏng', "Yangp'yŏng", 'T’aebaek', 'Yŏng-dong', 'Kyosai', 'Eisen', 'Munsan'].map(town), ['제주', '청송', '광명', '양평', '태백', '영동', '거제', '영천', '파주'],
    'as GeoNames has them, some by an older name');
});

test("what the server records of an account's device is called as GA calls it", () => {
  const ios = { platform: 'iOS', maker: 'Apple' }, names = soldAs(phones(['iPhone88,1', '20261225', [['KR', 'Seoul']], { ...ios, called: 'iPhone 87 Pro' }], ['iPad15,3', '20261225', [['KR', 'Seoul']], { ...ios, called: 'iPad Air (11-inch) (7th gen)' }],
    ['SM-S999N', '20261225', [['KR', 'Seoul']], { market: 'Galaxy S99' }], ['OnePlus8Pro', '20261225', [['KR', 'Seoul']], { maker: 'OnePlus', called: 'IN2025', market: '8 Pro' }], ['SM-X999', '20261225', [['KR', 'Seoul']], {}]));
  const name = (platform, model, known = names) => deviceName(recordedAs({ platform, model, os: '27.2' }, known));
  assert.deepEqual([name('ios', 'iPhone88,1'), name('ios', 'iPad15,3'), name('android', 'samsung SM-S999N'), name('android', 'OnePlus IN2025')], ['iPhone 87 Pro', 'iPad Air 11인치 7세대', 'Galaxy S99', 'OnePlus 8 Pro']);
  assert.deepEqual([name('ios', 'iPhone18,1', undefined), name('ios', 'iPad13,7', undefined), name('ios', 'iPad16,11', undefined), name('ios', 'iPad19,2', undefined), name('android', 'samsung SM-F766N', undefined)], ['iPhone 17 Pro', 'iPad Pro 11인치 3세대', 'iPad Air 13인치 (M4)', 'iPad mini (A20 Pro)', 'Galaxy Z Flip7'], 'GA has not seen it yet');
  assert.deepEqual([name('ios', 'iPhone99,1'), name('android', 'samsung SM-X999'), name('android', 'Google Pixel 9')], ['iPhone99,1', 'Samsung SM-X999', 'Google Pixel 9'], 'nobody knows it');
  assert.deepEqual([name('ios', ''), name('android', ''), name('web', '')], ['iOS 기기', 'Android 기기', '브라우저']);
  assert.deepEqual([name('ios', 'Simulator iPhone19,2'), name('android', 'Google sdk_gphone64_arm64')], ['iOS 시뮬레이터', 'Android 에뮬레이터']);
  assert.equal(name('web', 'Chrome (Mac)'), 'Chrome (Mac)');
  assert.equal(recordedAs({ platform: 'app', model: '', os: '' }), null);
  assert.deepEqual(['ko-KR', 'en-US', 'zh-Hant-TW', '?'].map(languageName), ['한국어', '영어', '중국어', '?']);
});

test('GA is asked for users who are counted once, within its limits', async () => {
  const asked = [];
  let answer = () => ({ status: 200, body: { rows: [] } });
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    asked.push({ url, body, auth: init.headers.Authorization });
    const a = answer(body);
    return new Response(JSON.stringify(a.body), { status: a.status });
  };
  setGaAuth(async () => 'id-token');
  const ga = await loadGa('28', true);
  assert.deepEqual([ga.total, ga.devices.length, ga.cut, ga.customError, ga.detailError, ga.sample], [0, 0, false, null, null, false]);
  assert.ok(asked.length > 20);
  for (const { url, body, auth } of asked) {
    assert.equal(url, 'https://media.coordi.dev/ga/report');
    assert.equal(auth, 'Bearer id-token');
    const filtered = JSON.stringify(body.dimensionFilter || {}).match(/"fieldName":"[^"]+"/g) || [];
    const names = new Set([...body.dimensions.map((d) => d.name), ...filtered.map((f) => f.slice(13, -1))]);
    assert.ok(names.size <= 9, [...names].join()); // GA counts the ones in filters, too
    // active1DayUsers and its kin are sums over the days of a range: a user of seven days counts seven times
    assert.doesNotMatch(JSON.stringify(body.metrics), /active\d+DayUsers/);
  }
  const keyed = asked.filter(({ body }) => body.dimensions.length);
  assert.ok(keyed.every(({ body }) => Object.values(KEYS).some((key) => key.every((name, i) => body.dimensions[i]?.name === name))));
  // no device can be in two of the reports that are added up: of any two, one leaves out what the other asks for
  const added = keyed.filter(({ body }) => body.metrics.some((m) => m.name === 'newUsers')).map(({ body }) => body.dimensionFilter.andGroup.expressions.map((e) => JSON.stringify(e)));
  const apart = (a, b) => a.some((e) => b.includes(JSON.stringify({ notExpression: JSON.parse(e) })));
  assert.equal(added.length, Object.keys(KEYS).length);
  added.forEach((a, i) => added.slice(i + 1).forEach((b) => assert.ok(apart(a, b) || apart(b, a), `${a} / ${b}`)));

  const count = asked.length;
  assert.equal(await loadGa('28'), ga);
  assert.equal(asked.length, count, 'kept for five minutes');

  // parameters that are not registered in GA are told, anything else is a failure
  const refused = (status) => (body) => (JSON.stringify(body.dimensions).includes('customEvent') ? { status, body: { error: { message: 'no', status: 'X' } } } : { status: 200, body: { rows: [] } });
  answer = refused(400);
  assert.equal((await loadGa('28', true)).customError.status, 400);
  // of those that came last, what is known is still asked for
  answer = (body) => {
    const names = body.dimensions.map((x) => x.name), says = (name) => names.includes(`customEvent:${name}`);
    if (says('reason')) return { status: 400, body: { error: { message: 'no', status: 'X' } } };
    if (names[0] !== 'firstSessionDate' || names.length > 6) return { status: 200, body: { rows: [] } };
    const rows = names[3] === 'dateRange' || !names[3] ? [['period', 1]] : says('source') ? [['pattern_add', 'share', 4]] : [];
    return { status: 200, body: { rows: rows.map((r) => ({ dimensionValues: ['20261208', 'iOS', 'iPhone17,3', ...r.slice(0, -1)].map((value) => ({ value })), metricValues: Array(5).fill({ value: String(r.at(-1)) }) })) } };
  };
  const partly = await loadGa('28', true);
  assert.deepEqual([partly.customError, partly.detailError.status], [null, 400]);
  assert.deepEqual(sourcesOf(summarize(partly.devices), 'pattern_add'), [{ label: '다른 앱에서 공유', sub: '', value: 4 }]);
  // the tools are shown even when GA does not know where things began
  answer = (body) => (['reason', 'source'].some((name) => body.dimensions.some((x) => x.name === `customEvent:${name}`)) ? { status: 400, body: { error: { message: 'no', status: 'X' } } } : { status: 200, body: { rows: [] } });
  const less = await loadGa('28', true);
  assert.deepEqual([less.customError, less.detailError.status], [null, 400]);
  answer = refused(429);
  await assert.rejects(loadGa('28', true), { status: 429 });
  answer = () => ({ status: 200, body: { rows: [], metadata: { dataLossFromOtherRow: true } } });
  assert.equal((await loadGa('28')).cut, true, 'a failure is not kept');
});

test('GA is never asked for more than eight things at once, and half an answer is none', async () => {
  let now = 0, most = 0, asked = 0;
  globalThis.fetch = async () => {
    asked++;
    most = Math.max(most, ++now);
    await new Promise((done) => setTimeout(done, 1));
    now--;
    return new Response('{"rows":[]}');
  };
  const one = loadGa('28', true), again = loadGa('28', true), other = loadGa('all');
  await Promise.all([one, again, other]);
  assert.equal(most, 8);
  assert.equal(asked % 3, 0);
  assert.ok((await loadGa('28')).at >= (await one).at);
  globalThis.fetch = async () => new Response('{"error":"GA is not set up"}', { status: 503 }); // the Worker's own words
  await assert.rejects(loadGa('28', true), { status: 503, message: 'GA is not set up' });
  globalThis.fetch = async () => new Response('{"rows":[');
  await assert.rejects(loadGa('28', true), { reason: 'NETWORK' });
});

test('the figures over the chart of the days are of the same days: today, yesterday, and the seven days before today', () => {
  const daily = Array.from({ length: 28 }, (_, i) => ({ value: i })), text = String(dayFigures(daily)).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  assert.equal(text, '오늘 집계 중 27 대 어제 26 대 어제까지 7일 하루 평균 23.0 대');
});
