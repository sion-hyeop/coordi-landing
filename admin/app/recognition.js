// 도안 인식 without the page (views/recognition.js draws it): the numbers of the recognition in the words of somebody who
// knits, what differs between two sets of rules and between two readings of a page, the draft, the engine and a trial.
// The engine is the apps' own Dart code (core-d: mobile/tool/recognition builds engine/detect12.js, and says how it is used).
import { DETECT_DOC } from './data.js';
import { num } from './ui.js';

// ---------- the numbers ----------
// name in the engine: [what it is called, unit, what it is, what a larger and what a smaller one does]. Every sentence is
// checked against core-d, engine/detect_rules.dart (the comments there), detect.dart and pdf_analyzer.dart.
// The most useful groups come first.
export const GROUPS = [
  { title: '차트를 못 찾아요', about: '선이 흐리거나 자주 끊겨서 차트를 통째로, 또는 일부를 놓칠 때 바꿔요. 밝기는 0(검정)부터 255(흰색)까지로 세요.', items: {
    lineContrast: ['선의 진하기', '단계', '양옆보다 이만큼 넘게 어두우면(색칠한 곳에서는 밝으면) 선으로 봐요.',
      '또렷한 선만 선으로 봐요. 얼룩과 사진은 덜 걸리지만 흐린 차트를 놓쳐요.', '더 흐린 선도 찾아요. 종이 얼룩이나 사진의 결도 선으로 볼 수 있어요.'],
    lineSides: ['선 양옆의 밝기 차이', '단계', '선 양쪽의 밝기가 이만큼까지 서로 달라도 선으로 봐요. 흰 칸과 색칠한 칸 사이의 선이 그래요.',
      '색이 많이 다른 칸 사이의 선도 찾아요. 사진이나 그림의 윤곽선도 선으로 볼 수 있어요.', '양쪽 색이 비슷한 선만 선으로 봐요. 배색 차트의 선을 놓칠 수 있어요.'],
    lineRun: ['처음에 보는 가장 짧은 선', '눈금', '칸 크기를 알기 전, 쪽을 처음 훑을 때 이보다 짧은 선은 무시해요. A4 도안에서 1눈금은 약 1mm예요.',
      '글자나 작은 그림은 덜 걸리지만, 자주 끊긴 선과 작은 차트를 놓쳐요.', '짧게 끊긴 선도 봐요. 글자나 그림의 획도 선으로 볼 수 있어요.'],
    shortLine: ['칸마다 보여야 하는 선의 길이', '칸', '칸 크기를 안 다음에는 선이 이만큼은 이어져 보여야 선으로 봐요. 0.6은 칸의 60%예요.',
      '기호의 짧은 획은 덜 걸리지만, 기호에 가려 끊긴 선을 놓쳐요.', '많이 가려진 선도 찾아요. 기호의 획도 선으로 볼 수 있어요.'],
    thickLine: ['굵은 테두리의 어두움', '단계', '이보다 어두우면 차트를 두른 굵은 테두리일 수 있다고 봐요.',
      '연한 회색의 굵은 선도 테두리로 봐요. 색칠한 칸까지 테두리로 볼 수 있어요.', '검정에 가까운 선만 테두리로 봐요. 회색 굵은 선에서 차트가 둘로 나뉠 수 있어요.'],
    paper: ['종이와 색칠한 칸의 경계', '단계', '이보다 어두운 곳은 색칠한 칸, 밝은 곳은 종이로 봐요.',
      '아주 연하게 칠한 칸도 알아봐요. 누렇거나 회색인 스캔 종이는 통째로 칠한 것으로 볼 수 있어요.', '진하게 칠한 칸만 알아봐요. 연하게 칠한 칸을 빈 곳으로 볼 수 있어요.'],
  } },
  { title: '차트가 아닌 것을 차트로 봐요', about: '사진, 뜨개 그림, 표, 기호 설명이 차트로 나올 때 바꿔요. 비율은 1이 전부, 0.35가 35%예요.', items: {
    minChart: ['가장 작은 차트', '칸', '가로나 세로 중 긴 쪽이 이 칸 수보다 짧은 격자는 차트로 보지 않아요.',
      '기호 설명이나 작은 견본 격자가 차트로 나오지 않아요. 작은 진짜 차트도 빠져요.', '작은 차트도 찾아요. 기호 설명도 차트로 나올 수 있어요.'],
    evenRows: ['가로선 간격의 고르기', '비율', '가로선 사이가 한 칸인 곳이 이 비율보다 적으면 사진으로 봐요.',
      '사진과 그림을 더 잘 걸러요. 단 간격이 고르지 않은 차트도 빠질 수 있어요.', '간격이 들쭉날쭉한 차트도 찾아요. 사진이 차트로 나올 수 있어요.'],
    rescuedRows: ['사진으로 본 것을 되살리는 고르기', '비율', '사진으로 본 격자도 겹친 선을 정리하고 한 번 더 봐요. 그때 가로선 간격이 이 비율만큼 고르면 차트로 되살려요.',
      '사진이 덜 섞여요. 꽈배기 기호가 많은 차트를 놓칠 수 있어요.', '기호 때문에 선이 복잡한 차트를 더 되살려요. 사진이 섞일 수 있어요.'],
    wholeColumns: ['세로선 간격의 고르기', '비율', '세로선 사이가 한 칸, 두 칸처럼 딱 떨어지는 곳이 이 비율보다 적으면 뜨개 그림으로 보고 빼요.',
      '뜨개 그림을 더 잘 걸러요. 세로선이 고르지 않은 차트도 빠질 수 있어요.', '세로선이 고르지 않은 차트도 찾아요. 그림이 차트로 나올 수 있어요.'],
    evenColumns: ['세로선이 한 칸마다 있는 비율', '비율', '세로선 사이가 한 칸인 곳이 이 비율보다 적으면 차트로 보지 않아요.',
      '사진과 그림을 더 걸러요. 꽈배기처럼 합친 칸이 많은 차트도 빠질 수 있어요.', '합친 칸이 많은 차트도 남아요. 0이면 이 검사를 하지 않아요.'],
    minStrip: ['차트 옆의 좁은 조각', '칸', '차트 옆에 따로 떨어진 격자가 이 칸 수보다 좁으면 그 차트의 가장자리로 보고 빼요.',
      '더 넓은 조각도 빠져요. 나란히 그린 좁은 차트도 빠질 수 있어요.', '좁은 조각도 따로 차트로 나와요.'],
    numberTable: ['숫자 표 거르기', '비율', '칸에 1, 2, 3처럼 이어지는 숫자가 적힌 단이 이 비율 이상이면 코 수를 적은 표로 보고 빼요.',
      '숫자가 많아도 차트로 남겨요. 숫자 표가 차트로 나올 수 있어요.', '숫자 표를 더 잘 걸러요. 코 번호를 적은 진짜 차트도 빠질 수 있어요.'],
    frameShare: ['쪽 테두리로 보는 크기', '비율', '속이 빈 네모의 가로와 세로가 모두 쪽의 이 비율보다 크면 쪽을 두른 테두리로 보고 지워요.',
      '쪽을 거의 꽉 채운 네모만 지워요. 1부터는 아무것도 지우지 않아요.', '더 작은 네모도 지워요. 차트를 두른 네모 때문에 차트를 못 읽을 때 줄여 보세요.'],
  } },
  { title: '칸이 아주 작아요', about: '촘촘한 차트를 못 찾거나 단이 어긋날 때 바꿔요. pt는 PDF의 길이 단위예요. 1pt는 약 0.35mm예요.', items: {
    minCell: ['가장 작은 칸', 'pt', '한 변이 이보다 짧은 칸은 차트의 칸으로 보지 않아요.',
      '작은 무늬를 더 걸러요. 촘촘한 차트도 빠져요.', '더 촘촘한 차트도 찾아요. 사진의 결이나 빗금도 칸으로 볼 수 있어요.'],
    denseCell: ['크게 그려 다시 볼 칸', 'pt', '찾은 칸이 이보다 작으면 쪽을 더 크게 그려 한 번 더 읽고, 더 잘 읽힌 것을 써요.',
      '다시 읽는 도안이 많아져요. 더 정확할 수 있지만 오래 걸려요.', '다시 읽는 도안이 줄어서 빨라요. 0이면 다시 읽지 않아요.'],
    denseScale: ['다시 볼 때 그리는 크기', '배', '작은 칸을 다시 볼 때 쪽을 그리는 배율이에요. 큰 쪽은 앱이 줄여서, A4는 5.3배쯤이 끝이에요.',
      '작은 칸이 더 또렷해져요. 시간이 더 걸려요.', '빨라져요. 작은 칸이 덜 또렷해요.'],
    crossingGap: ['선이 만나는 자리의 틈', 'pt', '가로선과 세로선이 만나는 자리에서는 선이 끊겨 보여요. 이 길이까지의 틈은 이어서 봐요.',
      '더 넓게 끊긴 선도 이어요. 옆의 글자나 그림이 차트에 붙을 수 있어요.', '선이 조각나서 촘촘한 차트를 놓칠 수 있어요. 0이면 잇지 않아요.'],
    crossingCell: ['틈을 잇지 않고도 읽어 볼 칸', 'pt', '찾은 칸이 이보다 작거나 차트를 하나도 못 찾으면, 틈을 잇지 않고도 읽어 보고 더 잘 읽힌 것을 써요.',
      '두 가지로 읽는 도안이 많아져서 조금 느려져요.', '작은 칸도 이어서만 읽어요. 촘촘한 차트에서 단이 어긋날 수 있어요.'],
  } },
  { title: '첫 단이나 마지막 단이 빠져요, 코 수가 달라요', about: '차트의 맨 위나 맨 아래가 잘리거나 코가 더 많게, 더 적게 세어질 때 바꿔요.', items: {
    edgeRow: ['끝 단으로 남기는 너비', '비율', '첫 단이나 마지막 단의 코 수가 바로 옆 단의 이 비율보다 적으면 기호 설명이나 제목으로 보고 빼요.',
      '차트에 붙은 설명을 더 잘 빼요. 갑자기 좁아지는 진짜 단도 빠져요.', '좁은 끝 단도 남겨요. 0이면 빼지 않아요.'],
    joinGap: ['단 안의 빈틈', '칸', '한 단 안에서 선이 안 보이는 곳이 이 칸 수까지면 꽈배기처럼 합친 칸으로 보고 이어요.',
      '넓게 합친 칸도 이어져요. 일부러 비운 곳까지 코로 셀 수 있어요.', '비운 곳을 코로 세지 않아요. 합친 칸에서 단이 끊겨 코 수가 모자랄 수 있어요.'],
    symbolLine: ['기호 줄과 선 가르기', '비율', '칸마다 적힌 | 나 − 기호가 한 줄로 서면 선처럼 보여요. 다른 선과 닿는 부분이 이 비율보다 적으면 기호로 보고 빼요.',
      '기호 줄을 더 잘 빼서 한 칸을 두 칸으로 세지 않아요. 흐린 진짜 선도 빠질 수 있어요.', '기호 줄을 선으로 봐서 한 칸을 두 칸으로 셀 수 있어요. 0이면 빼지 않아요.'],
  } },
  { title: '단 번호가 틀려요', about: '도안에 적힌 단 번호와 앱의 단 번호가 다를 때 바꿔요. 적힌 번호를 따르지 않을 때는 맨 아랫단이 1이에요.', items: {
    labelAgree: ['서로 맞아야 하는 번호의 비율', '비율', '차트 옆에 적힌 단 번호 가운데 이 비율은 서로 맞아야 그 번호를 따라요.',
      '번호가 거의 다 맞을 때만 따라요.', '안 맞는 번호가 섞여 있어도 따라요. 엉뚱한 숫자를 따를 수 있어요.'],
    labelCount: ['서로 맞아야 하는 번호의 수', '개', '서로 맞는 단 번호가 이만큼은 적혀 있어야 그 번호를 따라요.',
      '번호가 드문드문 적힌 차트는 1부터 세요.', '번호가 적게 적혀 있어도 따라요. 우연히 놓인 숫자를 따를 수 있어요.'],
    labelReach: ['번호를 찾는 거리', '칸', '차트의 양옆에서 이 칸 수 안에 적힌 숫자를 단 번호로 봐요.',
      '멀리 적힌 번호도 찾아요. 옆 차트나 글의 숫자가 섞일 수 있어요.', '차트에 바싹 붙은 번호만 봐요.'],
  } },
  { title: '칸의 크기와 모양', about: '큼직한 차트를 못 찾거나, 칸이 너무 길쭉한 표가 차트로 나올 때 바꿔요.', items: {
    maxCell: ['가장 큰 칸', 'pt', '한 변이 이보다 긴 칸은 차트의 칸으로 보지 않아요. 40pt는 약 14mm예요.',
      '큼직하게 그린 차트도 찾아요. 일정표 같은 표도 차트로 볼 수 있어요.', '큰 표를 더 걸러요. 큼직한 차트도 빠져요.'],
    minCellRatio: ['가장 홀쭉한 칸', '배', '칸의 가로가 세로의 이 배수보다 짧으면 차트의 칸으로 보지 않아요. 0.5는 세로가 가로의 두 배인 칸이에요.',
      '조금 홀쭉한 칸도 빠져요. 납작한 칸은 그대로 남아요.', '더 홀쭉한 칸도 차트로 봐요.'],
    maxCellRatio: ['가장 납작한 칸', '배', '칸의 가로가 세로의 이 배수보다 길면 차트의 칸으로 보지 않아요. 2는 가로가 세로의 두 배인 칸이에요.',
      '더 납작한 칸도 차트로 봐요. 표도 차트로 나올 수 있어요.', '조금 납작한 칸도 빠져요. 뜨개 차트에는 그런 칸이 많아서, 1에 가까우면 진짜 차트도 많이 빠져요.'],
  } },
  { title: '쪽을 그리는 크기', about: '앱은 쪽을 그림으로 그린 다음 거기서 선을 찾아요. 모든 도안의 속도와 결과가 함께 바뀌니 조심해서 바꾸세요.', items: {
    scale: ['처음 그리는 크기', '배', '모든 쪽을 처음 읽을 때 쓰는 배율이에요. 큰 쪽은 앱이 줄여서, A4는 5.3배쯤이 끝이에요.',
      '가는 선과 작은 칸을 더 잘 봐요. 모든 도안이 느려지고, 굵은 선으로 그린 차트를 놓칠 수 있어요.', '빨라져요. 가는 선과 작은 칸을 놓칠 수 있어요.'],
    coarseScale: ['굵은 선을 볼 때 그리는 크기', '배', '처음에 차트를 하나도 못 찾으면 이 배율로 작게 그려 한 번 더 봐요. 굵은 선으로 그린 차트를 위한 거예요.',
      '작은 칸이 덜 뭉개져요. 아주 굵은 선은 놓칠 수 있어요.', '더 굵은 선도 봐요. 작은 칸은 뭉개져요.'],
    coarseStretch: ['그때 인정하는 길쭉한 칸', '배', '작게 그려 볼 때 칸의 긴 쪽이 짧은 쪽의 이 배수까지면 차트로 봐요.',
      '길쭉한 칸도 차트로 봐요. 선을 하나씩 건너뛰어 단 수가 반으로 준 차트도 들어올 수 있어요.', '정사각형에 가까운 칸만 차트로 봐요.'],
  } },
  { title: '사용자가 직접 다시 읽을 때', about: "앱에서 '차트 다시 인식'이나 '도안 재인식'을 누를 때만 쓰는 숫자예요. 아래 시험하기에는 나타나지 않아요.", asked: true, items: {
    areaMinChart: ['네모 안의 가장 작은 차트', '칸', "'차트 다시 인식'에서 사용자가 그린 네모 안에서는, 긴 쪽이 이 칸 수가 되면 차트로 봐요.",
      '아주 작은 격자는 찾지 않아요.', '더 작은 격자도 차트로 봐요. 엉뚱한 조각이 나올 수 있어요.'],
    areaMinCell: ['네모 안의 가장 작은 칸', 'pt', "'차트 다시 인식'의 네모 안에서는 한 변이 이보다 짧은 칸만 빼요.",
      '작은 무늬를 더 걸러요. 촘촘한 차트도 못 찾아요.', '더 촘촘한 차트도 찾아요. 무늬를 칸으로 볼 수 있어요.'],
    pageMinCell: ['도안 재인식의 가장 작은 칸', 'pt', "'도안 재인식'에서는 한 변이 이보다 짧은 칸만 빼요.",
      '작은 무늬를 더 걸러요. 촘촘한 차트도 못 찾아요.', '더 촘촘한 차트도 찾아요. 사진의 결을 칸으로 볼 수 있어요.'],
    pageEvenColumns: ['도안 재인식의 세로선 비율', '비율', "'도안 재인식'에서 세로선 사이가 한 칸인 곳이 이 비율보다 적으면 사진이나 그림으로 보고 빼요.",
      '사진과 그림을 더 걸러요. 합친 칸이 많은 차트도 빠질 수 있어요.', '합친 칸이 많은 차트도 찾아요. 사진이 차트로 나올 수 있어요.'],
  } },
];
export const TEXT = Object.assign({}, ...GROUPS.map((g) => g.items));
/** What only a reading uses that a user asks for: a trial does not show it. */
export const ASKED = GROUPS.filter((g) => g.asked).flatMap((g) => Object.keys(g.items));
export const labelOf = (name) => TEXT[name]?.[0] || name;

/** What is wrong with a number as it was typed, or ''. */
export function problem(v, text) {
  const n = Number(text);
  if (!String(text).trim() || !Number.isFinite(n)) return '숫자를 넣어 주세요.';
  if (n < v.min || n > v.max) return `${v.min}부터 ${v.max}까지 넣을 수 있어요.`;
  return v.whole && !Number.isInteger(n) ? '소수점 없이 넣어 주세요.' : '';
}

// ---------- rules: {values: {name: number}, script} ----------
export const NOTHING = { values: {}, script: '' };
/** The draft as rules, only with what differs from the built-in numbers. A number that is wrong is left out. */
export function rulesOf({ numbers, script }, list) {
  const values = {};
  for (const v of list) {
    const text = numbers[v.name];
    if (text !== undefined && !problem(v, text) && Number(text) !== v.initial) values[v.name] = Number(text);
  }
  return { values, script: script.trim() ? script : '' };
}
/** The same for the same rules, in whatever order their numbers are. */
export const keyOf = ({ values, script }) => JSON.stringify([Object.entries(values).sort(([a], [b]) => (a < b ? -1 : 1)), script]);
export const linesOf = (script) => (script.trim() ? script.trimEnd().split('\n').length : 0);
/** The numbers that are not the same in both, in the engine's order: {name, from, to}. */
export const moved = (from, to, list) => list.map(({ name, initial }) => ({ name, from: from.values[name] ?? initial, to: to.values[name] ?? initial })).filter((x) => x.from !== x.to);
/** In short: 숫자 2개 · 규칙 코드 24줄. */
export function gist({ values, script }) {
  const n = Object.keys(values).length, lines = linesOf(script);
  return [n && `숫자 ${n}개`, lines && `규칙 코드 ${num(lines)}줄`].filter(Boolean).join(' · ') || '기본 인식 그대로';
}

// ---------- two readings of a page ----------
const size = ([x0, y0, x1, y1]) => Math.max(0, x1 - x0) * Math.max(0, y1 - y0);
/** How well two charts lie on each other, 0 to 1. One that has grown a lot is still the same chart. */
function fit({ bbox: a }, { bbox: b }) {
  const both = size([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
  return both >= 0.5 * Math.min(size(a), size(b)) ? both / (size(a) + size(b) - both) : 0;
}
/** [now, draft]: the charts that lie at the same place, the best fit first. What only one side has comes without a partner. */
function chartPairs(now, draft) {
  const mate = new Map();
  now.flatMap((a) => draft.map((b) => [fit(a, b), a, b])).filter(([f]) => f > 0).sort((p, q) => q[0] - p[0])
    .forEach(([, a, b]) => { if (!mate.has(b) && ![...mate.values()].includes(a)) mate.set(b, a); });
  return [...draft.map((b) => [mate.get(b), b]), ...now.filter((a) => ![...mate.values()].includes(a)).map((a) => [a, undefined])];
}
/** The same for the rows of a chart. Both lists run from top to bottom, so nothing crosses. */
function rowPairs(now, draft) {
  const out = [];
  for (let i = 0, j = 0; i < now.length || j < draft.length;) {
    const a = now[i], b = draft[j];
    if (a && b && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) >= 0.4 * Math.min(a.y1 - a.y0, b.y1 - b.y0)) { out.push([a, b]); i++; j++; }
    else if (!b || (a && a.y1 < b.y1)) { out.push([a, undefined]); i++; } else { out.push([undefined, b]); j++; }
  }
  return out;
}

/** A row in both readings: what is different about it. The place counts from a quarter of a cell on, nobody sees less. */
function rowChange(a, b, [cw, ch]) {
  if (!a || !b) return a ? ['gone'] : ['new'];
  const off = (p, q, cell) => Math.abs(p - q) > cell / 4;
  const elsewhere = off(a.y0, b.y0, ch) || off(a.y1, b.y1, ch) || a.spans.length !== b.spans.length || a.spans.some(([x0, x1], i) => off(x0, b.spans[i][0], cw) || off(x1, b.spans[i][1], cw));
  return [a.num !== b.num && 'num', a.cells !== b.cells && 'cells', elsewhere && 'place'].filter(Boolean);
}
/** The two readings of a page chart by chart, as the app orders them, with the charts that are gone at the end:
 *  {n, state: same | new | gone | changed, now, draft, rows: [{now, draft, change: [new | gone | num | cells | place]}]}. */
export function compare(now, draft) {
  return chartPairs(now.charts, draft.charts).map(([a, b], i) => {
    const rows = rowPairs(a?.rows || [], b?.rows || []).map(([p, q]) => ({ now: p, draft: q, change: rowChange(p, q, (b || a).cell) }));
    return { n: i + 1, state: !a ? 'new' : !b ? 'gone' : rows.some((r) => r.change.length) ? 'changed' : 'same', now: a, draft: b, rows };
  });
}

/** 1–3, 7 */
export function ranges(nums) {
  const out = [];
  for (const n of [...nums].sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && n === last[1] + 1) last[1] = n; else out.push([n, n]);
  }
  return out.map(([a, b]) => (a === b ? num(a) : `${num(a)}–${num(b)}`)).join(', ');
}
const bounds = (rows) => { const n = rows.map((r) => r.num); return `${num(Math.min(...n))}–${num(Math.max(...n))}`; };
export const measure = (chart) => `${num(chart.rows.length)}단 × ${num(Math.max(...chart.rows.map((r) => r.cells)))}코`;
/** What became of a chart, in words. */
export function told({ state, now, draft, rows }) {
  if (state === 'new') return [`새로 찾았어요 (${measure(draft)})`];
  if (state === 'gone') return [`이제 못 찾아요 (${measure(now)})`];
  const of = (what) => rows.filter((r) => r.change.includes(what)), out = [];
  if (now.rows.length !== draft.rows.length) out.push(`${num(now.rows.length)}단 → ${num(draft.rows.length)}단`);
  if (of('new').length) out.push(`새로 생긴 단: ${ranges(of('new').map((r) => r.draft.num))}`);
  if (of('gone').length) out.push(`없어진 단: ${ranges(of('gone').map((r) => r.now.num))}`);
  if (of('num').length) out.push(`단 번호가 바뀌었어요 (${bounds(of('num').map((r) => r.now))} → ${bounds(of('num').map((r) => r.draft))})`);
  const cells = of('cells'), some = cells.slice(0, 3).map((r) => `${num(r.draft.num)}단 ${num(r.now.cells)}코 → ${num(r.draft.cells)}코`).join(', ');
  if (cells.length) out.push(`코 수가 바뀐 단 ${num(cells.length)}개: ${some}${cells.length > 3 ? ' …' : ''}`);
  const place = of('place').filter((r) => !r.change.includes('cells'));
  if (place.length) out.push(`자리가 옮겨진 단: ${ranges(place.map((r) => r.draft.num))}`);
  return out;
}

const count = (reading) => [reading.charts.length, reading.charts.reduce((s, c) => s + c.rows.length, 0)];
/** All pages of a trial together. charts, rows: [now, draft]; failed: the pages on which the draft's script failed. */
export function sumUp(pages) {
  const t = { pages: 0, changed: 0, charts: [0, 0], rows: [0, 0], failed: 0, unread: 0 };
  for (const p of pages) {
    if (p.error) { t.unread++; continue; }
    t.pages++;
    if (p.changed) t.changed++;
    if (p.draft.error) t.failed++;
    [p.now, p.draft].forEach((r, i) => { const [charts, rows] = count(r); t.charts[i] += charts; t.rows[i] += rows; });
  }
  return t;
}
const arrow = ([a, b], unit) => (a === b ? `${num(a)}${unit} 그대로` : `${num(a)}${unit} → ${num(b)}${unit}`);
/** The result in a line or two. */
export function result(t) {
  if (!t.pages) return '읽은 쪽이 없어요.';
  const same = !t.changed ? `${num(t.pages)}쪽을 모두 지금과 똑같이 읽었어요. 차트 ${num(t.charts[1])}개, 단 ${num(t.rows[1])}개예요.` : `${num(t.pages)}쪽 중 ${num(t.changed)}쪽이 달라졌어요. 차트 ${arrow(t.charts, '개')}, 단 ${arrow(t.rows, '개')}.`;
  return [same, t.failed && `규칙 코드가 멈춘 쪽이 ${num(t.failed)}개 있어요.`, t.unread && `읽지 못한 쪽이 ${num(t.unread)}개 있어요.`].filter(Boolean).join(' ');
}

// ---------- the draft: {numbers: {name: what was typed}, script, note, reread, base, tried} ----------
// base: the rev it was started from. tried: the last trial, {key, against, text}: the rules, those of the apps, the result
const KEY = 'coordi-admin-detect-draft';
export const draftStore = (storage = () => localStorage) => ({
  get() {
    try { const d = JSON.parse(storage().getItem(KEY)); return d && typeof d.script === 'string' && typeof d.numbers === 'object' ? d : null; } catch (e) { return null; }
  },
  /** Whether this browser keeps it. */
  set(d) { try { storage().setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } },
  clear() { try { storage().removeItem(KEY); } catch (e) { /* storage blocked */ } },
});
export const draftOf = ({ rev, values, script }) => ({ numbers: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, String(v)])), script, note: '', reread: true, base: rev, tried: null });

// ---------- the engine ----------
const here = (path) => new URL(path, document.baseURI).href;
let engine;
/** globalThis.coordiDetect, fetched with the first visit of the page. A file that did not come is asked for again. */
export function loadEngine() {
  engine ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = here(`engine/${DETECT_DOC}.js`);
    s.onload = () => (globalThis.coordiDetect?.doc === DETECT_DOC ? resolve(globalThis.coordiDetect) : reject(new Error(`${s.src}: ${globalThis.coordiDetect?.doc || '?'}`)));
    s.onerror = () => { s.remove(); reject(new Error(s.src)); };
    document.head.append(s);
  }).catch((e) => { engine = null; throw e; });
  return engine;
}
/** The engine's open() in a worker, for one trial: reading a page is half a second of computing, and a script can add seconds.
 *  [end] stops it at once, whatever it is doing. */
export function engineAside() {
  const worker = new Worker(here('app/recognition-worker.js'), { name: DETECT_DOC }), waiting = new Map();
  let last = 0, ready = false, over = '';
  const finish = (why) => { over = why; worker.terminate(); waiting.forEach(({ reject }) => reject(new Error(why))); waiting.clear(); };
  const ask = (call, doc, args, give = []) => new Promise((resolve, reject) => {
    if (over) { reject(new Error(over)); return; }
    waiting.set(++last, { resolve, reject });
    worker.postMessage({ id: last, doc, call, args }, give);
  });
  worker.onmessage = ({ data: { id, value, error } }) => {
    if (!id) { ready = true; return; }
    const asked = waiting.get(id);
    waiting.delete(id);
    if (error) asked?.reject(new Error(error)); else asked?.resolve(value);
  };
  worker.onerror = () => { if (!ready) finish('pdfium'); }; // a file did not come
  return {
    async open(bytes, assets) {
      const { doc, pages } = await ask('open', 0, [bytes, assets], [bytes.buffer]);
      return { pages, read: (...args) => ask('read', doc, args), picture: (...args) => ask('picture', doc, args), close: () => ask('close', doc, []) };
    },
    end: () => finish('closed'),
  };
}
/** The web app's PDFium, on the same site: the console is at /admin/. */
export const pdfiumAt = () => here('../assets/packages/pdfrx/assets/');
/** The patterns that come with the app, by the lists the app itself reads them from. */
export async function samples() {
  const file = async (name) => { const r = await fetch(here(`../assets/assets/demo/${name}`)); if (!r.ok) throw new Error(`${name} ${r.status}`); return r; };
  const lists = await Promise.all(['manifest.json', 'studio.json'].map(async (name) => (await (await file(name)).json()).patterns));
  return lists.flat().map((p) => ({ name: p.name.ko || p.file, bytes: async () => (await file(p.file)).arrayBuffer() }));
}

// ---------- a trial ----------
/** Opens documents for [work]. Those in use stay open and the last one of the others: patterns can be large, and the picture
 *  of a page is asked for long after it was read. */
function openDocs(engine, assets) {
  const docs = new Map(); // file → {doc: a promise, busy}, the last used at the end
  return async (file, work) => {
    const d = docs.get(file) || { doc: file.bytes().then((b) => engine.open(new Uint8Array(b), assets)), busy: 0 };
    docs.delete(file);
    docs.set(file, d);
    d.busy++;
    try { return await work(await d.doc); } finally {
      d.busy--;
      [...docs].filter(([, x]) => !x.busy).slice(0, -1).forEach(([f, x]) => { docs.delete(f); x.doc.then((doc) => doc.close()).catch(() => {}); });
    }
  };
}

/** Reads every page of the [files] ({name, bytes()}) twice, by the rules of the apps [now] and by the [draft], one page after
 *  the other. [tell] is called after every page and at the end. The [engine] is the trial's own and ends with it. */
export function startTrial({ engine, assets, files, now, draft, tell }) {
  const withDoc = openDocs(engine, assets);
  const t = {
    now, draft, pages: [], // {file, page (from 0), now, draft, charts, changed} or {file, page, error}
    files: files.map(({ name }) => ({ name, pages: 0, read: 0, error: '' })), running: true, stopped: false,
    /** Ends after the page that is being read. */
    stop() { if (t.running) t.stopped = true; },
    picture: ({ file, page }, width) => withDoc(files[file], (doc) => doc.picture(page, width)),
    close() { t.stopped = true; engine.end(); },
  };
  async function read(doc, file, page) {
    try {
      const [a, b] = await Promise.all([doc.read(page, now), doc.read(page, draft)]);
      if (!b.w) throw new Error('page'); // a page that does not open has no size
      const charts = compare(a, b);
      return { file, page, now: a, draft: b, charts, changed: charts.some((c) => c.state !== 'same') };
    } catch (e) { return { file, page, error: e.message || String(e) }; }
  }
  t.done = (async () => {
    for (const [i, file] of files.entries()) {
      if (t.stopped) break;
      const f = t.files[i];
      try {
        await withDoc(file, async (doc) => {
          f.pages = doc.pages;
          tell(t);
          while (f.read < doc.pages && !t.stopped) {
            t.pages.push(await read(doc, i, f.read));
            f.read++;
            tell(t);
          }
        });
      } catch (e) { f.error = /^Not(Readable|Found)Error$/.test(e.name) ? 'moved' : e.message || String(e); } // moved: on the disk, since it was chosen
    }
    t.running = false;
    tell(t);
    return t;
  })();
  return t;
}
/** How far it is, 0 to 1. How many pages a file has is known only when it is its turn. */
export const progress = ({ files }) => files.reduce((s, f) => s + (f.error ? 1 : f.pages ? f.read / f.pages : 0), 0) / files.length;
