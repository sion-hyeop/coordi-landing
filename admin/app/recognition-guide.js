// What an AI assistant needs to know to write 규칙 코드 for the recognition: the page shows it folded and copies it, the owner
// adds a wish. It says what core-d's engine (rule_script.dart, rule_hooks.dart) offers, nothing more.
import { GROUPS } from './recognition.js';

/** [what it is for, the code]. All of them run in the engine as they are (tests/recognition.test.mjs). */
export const EXAMPLES = [
  ['차트를 하나도 못 찾은 쪽만, 더 흐린 선까지 보고 한 번 더 읽기', `function again(readings, page) {
  if (readings.length > 1 || readings[0].charts.length > 0) return;
  return { scale: 4, values: { lineContrast: 4, shortLine: 0.45 } };
}`],
  ['칸마다 글이 적힌 표가 차트로 나올 때 빼기', `function charts(found, page) {
  return found.filter((chart) => {
    let words = 0;
    for (const row of chart.rows) {
      for (const word of page.words) {
        const inside = word.y > row.y0 && word.y < row.y1 && row.spans.some((s) => word.x > s[0] && word.x < s[1]);
        if (inside && word.text.length > 1 && isNaN(word.text)) words++;
      }
    }
    log(\`\${chart.rows.length}단 차트 안에 낱말 \${words}개\`);
    return words < chart.rows.length;
  });
}`],
  ['맨 윗단이 빠졌을 때, 한 칸 위에 선이 길게 그어져 있으면 단을 하나 더하기', `function charts(found, page) {
  for (const chart of found) {
    const top = chart.rows[0], h = chart.cell[1];
    const x0 = top.spans[0][0], x1 = top.spans[top.spans.length - 1][1];
    const lines = page.lines('h', x0, top.y0 - h * 1.2, x1, top.y0 - h * 0.8, (x1 - x0) * 0.8);
    if (lines.length === 0) continue;
    chart.rows.unshift({ y0: lines[0], y1: top.y0, num: top.num + 1, spans: top.spans.slice() });
    log(\`\${top.num + 1}단을 더했어요\`);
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
- { scale, smooth, values }: 쪽을 한 번 더 그려서 읽고 again을 다시 불러요. 셋 다 생략할 수 있어요. scale은 1pt를 몇 픽셀로 그릴지(1~8, 생략하면 숫자 scale), smooth: false는 선을 부드럽게 하지 않고 그리기(아주 가는 선용), values는 이번에만 쓸 숫자예요. 쪽마다 4번까지 더 읽을 수 있어요.
- 정수 i: readings[i]를 써요.
- 없음: 가장 잘 읽힌 것을 앱이 골라요. 도안에 적힌 단 번호와 맞는 단이 많은 것, 그다음에 단이 많은 것이에요. 그래서 다시 읽은 것은 더 나을 때만 쓰여요.

function charts(found, page, readings) {}
고른 읽기의 차트들(found)을 보여 주기 직전에 한 번 불러요. 보여 줄 차트의 목록을 돌려주세요. 목록에서 빼면 보이지 않아요. 아무것도 돌려주지 않으면 found를 써요. 차트는 그 자리에서 고쳐도 되고, 다른 읽기에서 가져오거나 새로 만들어도 돼요.

## 모양

위치와 길이는 모두 pt(1/72인치), 쪽의 왼쪽 위가 (0, 0)이에요. x는 오른쪽, y는 아래로 커져요. A4는 595 × 842예요.

reading = { scale, smooth, values, charts }
chart = {
  cell: [칸의 가로, 세로],
  rows: [{ y0, y1, num, spans: [[x0, x1], …], cells }, …],   // 위에서 아래로
  cols: [세로선의 x, …] 또는 null,
  labelled, labelVotes, labelTotal,
}
- num은 단 번호예요. 적힌 번호를 따르지 않으면 맨 아랫단이 1이에요. spans는 그 단에서 코가 있는 곳, cells는 코 수예요. cells는 코드가 끝난 뒤 앱이 spans, cols, cell로 다시 세니까 고쳐도 소용없어요.
- labelled: 도안에 적힌 단 번호로 번호를 매겼는지. labelVotes / labelTotal: 맞은 번호 / 찾은 번호의 수.
- 새 차트에는 cell과 rows(y0, y1, spans)가 꼭 있어야 해요. num이 없으면 앱이 매겨요. 단끼리, 한 단의 spans끼리 겹치면 안 돼요.

page = { number: 쪽 번호(1부터), count: 전체 쪽 수, w, h, words: [{ text, x, y }, …] }   // x, y는 낱말의 가운데
- page.ink(x0, y0, x1, y1): 그 네모에서 종이보다 어두운 곳의 비율, 0~1.
- page.gray(x0, y0, x1, y1): 그 네모의 평균 밝기, 0(검정)~255(흰색).
- page.lines('h' 또는 'v', x0, y0, x1, y1, length): 그 네모에서 length pt 이상 끊기지 않은 가로선의 y들 또는 세로선의 x들. 작은 것부터예요.
- page.find(values, x0, y0, x1, y1): 다른 숫자로 그 네모에서 다시 찾은 차트들. 네모는 생략할 수 있고, {}는 지금 숫자예요. 쪽마다 6번까지.
- 이 함수들은 글자를 뺀 그림을 봐요. again에서는 방금 읽은 그림, charts에서는 고른 읽기의 그림이에요.

log(…): 관리자 화면의 시험 결과에 한 줄을 남겨요. 쪽마다 200줄까지. 앱에서는 무시해요.

## 쓸 수 있는 문법

let const var, function과 화살표 함수, if else, for (;;), for … of, while, break, continue, return, ?: && || ?? !, + - * / % **, === !== == != < <= > >=, = += -= *= /=, ++ --, 숫자, '글' "글" \`글 \${x}\`, true false null undefined, 배열과 객체, [i], .name, { a }, 주석.
- Math.abs min max round floor ceil sqrt hypot sign pow trunc, Number(x), String(x), isNaN(x)
- 배열: length push pop shift unshift slice splice concat indexOf includes map filter forEach some every find findIndex reduce sort reverse join
- 글: length slice trim split includes startsWith endsWith indexOf toLowerCase replace(처음 하나만) charCodeAt

없는 것: new, class, this, switch, do, try, throw, typeof, in, ?., 정규식, ...펼치기, 구조 분해, 매개변수의 기본값, { [이름]: 값 }, 비트 연산, Object, JSON, Infinity, Math.PI, 날짜, 무작위, 인터넷. 쪽 사이에 기억되는 값도 없어요.

## 한도와 오류

쪽마다 걸리는 시간과 계산량에 한도가 있어요(휴대폰에서 2초쯤). page.words가 수천 개일 수 있으니 겹친 반복은 필요한 단에서만 하세요. 한도를 넘거나 오류가 나거나 돌려준 차트가 말이 안 되면, 그 쪽은 규칙 코드가 없는 것처럼 앱이 읽은 대로 나와요.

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
