import test from 'node:test';
import assert from 'node:assert/strict';
import { templates, collect, statusOf, toKst } from '../app/announcement.js';

const now = Date.parse('2026-12-31T14:59:59Z');
const values = { ...templates.welcome, kind: 'welcome', start: '2027-01-01T00:00', end: '2027-01-15T00:00' };

test('KST dates and exclusive close time are independent of the editor timezone', () => {
  const d = collect(values, now);
  assert.equal(d.startMs, now + 1000);
  assert.equal(d.endMs - d.startMs, 14 * 86_400_000);
  assert.equal(toKst(d.startMs), values.start);
  assert.equal(toKst(d.endMs), values.end);
  assert.equal(statusOf(null), '게시 전');
  assert.equal(statusOf(d, d.startMs - 1), '예약 중');
  assert.equal(statusOf(d, d.startMs), '게시 중');
  assert.equal(statusOf(d, d.endMs - 1), '게시 중');
  assert.equal(statusOf(d, d.endMs), '게시 종료');
  assert.equal(statusOf({...d, enabled: false}, d.startMs), '게시 중지');
});

test('only allow the client presets and text fields, with a fresh id per publication', () => {
  for (const [kind, template] of Object.entries(templates)) {
    const draft = {...values, ...template, kind, title: ' 한 단씩 ', body: ' 공지 ', url: 'https://example.invalid/', id: 'old', enabled: false };
    const d = collect(draft, now);
    assert.equal(d.title, '한 단씩');
    assert.equal(d.body, '공지');
    assert.equal(d.kind, kind);
    assert.equal(d.display, template.display);
    assert.equal(d.enabled, true);
    assert.equal(Object.hasOwn(d, 'url'), false);
    assert.notEqual(d.id, 'old');
    assert.notEqual(d.id, collect(draft, now).id);
  }
});

test('invalid, past and normalized out-of-range local dates cannot publish', () => {
  for (const change of [{end:values.start},{start:values.end},{end:'2027-02-29T11:00'}, {start:'2026-12-01T01:00',end:'2026-12-02T01:00'}, {start:''},{end:'invalid'}, {start:'2027-01-12T24:00'}]) {
    assert.throws(() => collect({...values,...change},now));
  }
});
test('validate both the app text limits and the type of fields', () => {
  assert.ok(collect({...values, title:'가'.repeat(52), body:'나'.repeat(420)},now));
  for (const change of [{title:' '},{body:''},{body:'가'.repeat(421)},{title:'나'.repeat(53)}, {kind:'constructor'}, {kind:'__proto__'}, {kind:'paid'}, {display:'startup'}, {image:'https://example.invalid/'}, {kind:['welcome']}, {title:{}}, {body:true}]) {
    assert.throws(() => collect({...values,...change},now));
  }
});
