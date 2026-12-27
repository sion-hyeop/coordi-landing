// What an AI assistant needs to know to write 규칙 코드 for the recognition: the page shows it folded and copies it, the owner
// adds a wish. It says what core-d's engine (rule_script.dart, rule_hooks.dart) offers, nothing more.
import { GROUPS } from './recognition.js';

/**
 * [what it is for, the code]. The first two come from core-d (test/engine/fixtures/rules), which tests them on pages. Here the
 * tests only let the engine read them: try a changed one on pages it is meant for and on others, as the page does. A row too
 * many looks like a repair.
 */
export const EXAMPLES = [
  ['차트를 하나도 못 찾은 쪽만 한 번 더 읽기', `// 선이 아주 연해서 차트를 하나도 못 찾은 쪽은, 더 연한 선까지 보고 한 번 더 읽어요.
function again(readings, page) {
  if (readings.length > 1 || readings[0].charts.length > 0) return
  if (page.gray(0, 0, page.w, page.h) === 255) return // 글만 있는 쪽이에요
  return { values: { lineContrast: 3 } }
}

// 그렇게 찾은 것 가운데 칸이 5pt보다 작은 것은 QR 코드 같은 그림이라서 빼요.
function charts(found, page, readings) {
  if (readings.length > 1) return found.filter((chart) => chart.cell[0] >= 5)
}`],
  ['표가 차트로 나올 때 빼기', `// 치수표처럼 칸마다 글이 적힌 표가 차트로 나오면 빼요. 단 번호가 맞는 차트는 그대로 둬요.
function charts(found, page) {
  return found.filter((chart) => chart.labelled || !isTable(chart, page.words))
}

// 차트의 기호는 거의 한 글자예요. 두 글자 이상인 낱말이 칸의 4분의 1보다 많으면 표예요.
function isTable(chart, words) {
  const rows = chart.rows, top = rows[0].y0, bottom = rows[rows.length - 1].y1
  let cells = 0, long = 0
  for (const row of rows) cells += row.cells
  for (const word of words) {
    if (word.text.length < 2 || word.y < top || word.y > bottom) continue
    const row = rows.find((r) => word.y <= r.y1)
    if (row.spans.some((s) => word.x > s[0] && word.x < s[1])) long++
  }
  log(\`\${rows.length}단 \${cells}칸에 두 글자 이상인 낱말 \${long}개\`)
  return long > cells / 4
}`],
  ['차트의 윗부분이 빠졌을 때, 위로 칸이 이어지는 만큼 단을 더하기', `function charts(found, page) {
  for (const chart of found) {
    const w = chart.cell[0], h = chart.cell[1];
    for (let n = 0; n < 60; n++) {
      const top = chart.rows[0], x0 = top.spans[0][0], x1 = top.spans[top.spans.length - 1][1];
      const y = page.lines('h', x0, top.y0 - h * 1.2, x1, top.y0 - h * 0.8, (x1 - x0) * 0.8)[0];
      if (y === undefined) break;
      const sides = page.lines('v', x0 - w / 2, y, x1 + w / 2, top.y0, h * 0.7);
      if (sides.length < (x1 - x0) / w / 2) break; // 칸이 없는 곳
      const inside = page.words.filter((t) => t.y > y && t.y < top.y0 && t.x > x0 && t.x < x1);
      if (inside.filter((t) => Number(t.text) > 0).length > 2) break; // 단이 아니라 코 번호를 적은 줄
      chart.rows.unshift({ y0: y, y1: top.y0, num: top.num + 1, spans: top.spans.slice() });
      log(\`\${top.num + 1}단을 더했어요\`);
    }
  }
}`],
];

/** The whole text (Markdown). [list]: the engine's numbers, [rules]: what stands in the editor. */
export const guide = (list, { values, script }) => `# 코어디 앱의 차트 인식 규칙

코어디는 뜨개 도안 PDF의 쪽마다 차트(모눈)를 찾아서 단마다 체크할 수 있게 하는 앱이에요. 앱이 쪽을 스스로 읽은 다음 "규칙 코드"를 불러요. 규칙 코드는 앱이 직접 실행하는 아주 작은 자바스크립트예요. 이 문서에 없는 것은 쓸 수 없고, 쓰면 오류가 나요.

답은 이렇게 주세요: 그대로 붙여 넣을 수 있는 코드 하나(전체, 최대 20,000자)와, 숫자도 바꿔야 하면 이름과 값. 도안을 볼 수 없어서 확신이 없으면, 필요한 것을 log로 찍는 코드를 먼저 주고 결과를 달라고 하세요. 다른 도안이 나빠지지 않도록 꼭 필요한 쪽과 차트에만 손대세요.

## 앱이 부르는 함수 (둘 다 없어도 돼요)

function again(readings, page) {}
쪽을 한 번 읽을 때마다 불러요. readings[0]은 앱이 스스로 읽은 것, 맨 끝이 방금 읽은 것이에요. 돌려주는 값:
- { scale, smooth, values }: 쪽을 한 번 더 그려서 읽고 again을 다시 불러요. 셋 다 생략할 수 있어요. scale은 1pt를 몇 픽셀로 그릴지(1~8, 생략하면 숫자 scale. 큰 쪽은 앱이 줄여서 A4는 5.3쯤까지. 3보다 작게 그리면 숫자 coarseStretch보다 길쭉한 칸의 차트는 빠져요), smooth: false는 선을 부드럽게 하지 않고 그리기(아주 가는 선용), values는 이번에만 쓸 숫자예요. 쪽마다 4번까지 더 읽을 수 있어요.
- 정수 i: readings[i]를 써요.
- 없음: 가장 잘 읽힌 것을 앱이 골라요. 도안에 적힌 단 번호와 맞는 단이 많은 것, 그다음에 단이 많은 것이에요. 그래서 다시 읽은 것은 더 나을 때만 쓰여요.

function charts(found, page, readings) {}
고른 읽기의 차트들(found)을 보여 주기 직전에 한 번 불러요. 보여 줄 차트의 목록을 돌려주세요. 목록에서 빼면 보이지 않아요. 아무것도 돌려주지 않으면 found를 써요. 차트는 그 자리에서 고쳐도 되고, 다른 읽기에서 가져오거나 새로 만들어도 돼요.

## 모양

위치와 길이는 모두 pt(1/72인치), 쪽의 왼쪽 위가 (0, 0)이에요. x는 오른쪽, y는 아래로 커져요. A4는 595 × 842예요.

reading = { scale, smooth, values, charts }   // scale은 실제로 그린 크기
chart = {
  cell: [칸의 가로, 세로],
  rows: [{ y0, y1, num, spans: [[x0, x1], …], cells }, …],   // 위에서 아래로
  cols: [세로선의 x, …] 또는 null,
  labelled, labelVotes, labelTotal,
}
- num은 단 번호(1~9999의 정수)예요. 적힌 번호를 따르지 않으면 맨 아랫단이 1이에요. spans는 그 단에서 코가 있는 곳, cells는 코 수예요. cells는 코드가 끝난 뒤 앱이 spans, cols, cell로 다시 세니까 고쳐도 소용없어요.
- labelled: 도안에 적힌 단 번호로 번호를 매겼는지. labelVotes / labelTotal: 맞은 번호 / 찾은 번호의 수.
- 새 차트에는 cell과 rows(y0, y1, spans)가 꼭 있어야 해요. num이 없는 단이 하나라도 있으면 그 차트의 번호는 앱이 모두 새로 매겨요.
- 보여 줄 차트는 모두 쪽 안에 있어야 해요. 단끼리, 한 단의 spans끼리, 차트끼리 겹치거나, 한 차트에 같은 num이 두 번 있거나, 단이 하나도 남지 않은 차트가 있으면 오류예요. 다른 읽기나 page.find에서 차트를 가져올 때는 같은 자리에 있던 차트를 빼세요.

page = { number: 쪽 번호(1부터), count: 전체 쪽 수, w, h, words: [{ text, x, y }, …] }   // x, y는 낱말의 가운데
- page.ink(x0, y0, x1, y1): 그 네모에서 종이보다 어두운 곳의 비율, 0~1.
- page.gray(x0, y0, x1, y1): 그 네모의 평균 밝기, 0(검정)~255(흰색).
- page.lines('h' 또는 'v', x0, y0, x1, y1, length): 그 네모에서 length pt 이상 끊기지 않은 가로선의 y들 또는 세로선의 x들. 작은 것부터예요. 3pt보다 굵은 것은 선으로 보지 않아요.
- page.find(values, x0, y0, x1, y1): 다른 숫자로 다시 찾은 차트들 가운데, 한가운데가 그 네모 안에 있는 것들. 네모는 생략할 수 있고, {}는 지금 숫자예요. 쪽마다 6번까지 부를 수 있고, 더 부르면 오류예요.
- 이 함수들은 글자를 뺀 그림을 봐요. again에서는 방금 읽은 그림, charts에서는 고른 읽기의 그림이에요.

log(…): 관리자 화면의 시험 결과에 한 줄을 남겨요. 배열과 객체도 찍을 수 있고, 숫자는 소수 셋째 자리까지 나와요. 쪽마다 200줄, 한 줄에 400자까지예요. 앱에서는 무시해요.

## 쓸 수 있는 문법

let const var, function과 화살표 함수, if else, for (;;), for … of, while, break, continue, return, ?: && || ?? !, + - * / % **, === !== == != < <= > >=, = += -= *= /=, ++ --, 숫자, '글' "글" \`글 \${x}\`, true false null undefined, 배열과 객체, [i], .name, { a }, 주석.
- Math.abs min max round floor ceil sqrt hypot sign pow trunc, Number(x), String(x), isNaN(x)
- 배열: length push pop shift unshift slice splice concat indexOf includes map filter forEach some every find findIndex reduce sort reverse join
- 글: length slice trim split includes startsWith endsWith indexOf toLowerCase replace(처음 하나만) charCodeAt

없는 것: new, class, this, switch, do, try, throw, typeof, in, ?., 정규식, ...펼치기, 구조 분해, 매개변수의 기본값, { [이름]: 값 }, 비트 연산, Object, JSON, Infinity, Math.PI, 날짜, 무작위, 인터넷. 쪽 사이에 기억되는 값도 없어요.

## 한도와 오류

규칙 코드는 쪽마다 2초, 계산 2억 5천만 번까지 쓸 수 있어요. 낱말 5,000개를 단 300개와 하나씩 견주면 그 가운데 7분의 1쯤 들어요. 글은 100,000자, 배열은 100,000개까지예요. 돌려주는 차트는 200개, 단은 모두 합쳐 2,000개까지예요. 다시 읽기와 page.find는 이 한도에 들지 않지만 한 번에 쪽 하나를 읽는 만큼 걸려요. 앱에서 도안을 여는 시간이 늘어나니 꼭 필요한 쪽에서만 쓰세요. 한도를 넘거나 오류가 나거나 돌려준 차트가 말이 안 되면, 그 쪽은 규칙 코드가 없는 것처럼 앱이 읽은 대로 나와요.

## 숫자 (values)

이름: 기본값 (범위) 뜻
${GROUPS.flatMap((g) => Object.entries(g.items)).flatMap(([name, [label, unit, what]]) => list.filter((v) => v.name === name).map((v) => `- ${name}: ${v.initial} (${v.min}~${v.max}${v.whole ? ', 정수' : ''}) ${label}(${unit}). ${what}`)).join('\n')}

## 예시

${EXAMPLES.map(([what, code]) => `${what}:\n\n${code}`).join('\n\n')}

## 지금 규칙

바꾼 숫자: ${Object.keys(values).length ? JSON.stringify(values) : '없음'}
규칙 코드:${script ? `\n\n${script.trimEnd()}` : ' 없음'}

## 바라는 것

`;
