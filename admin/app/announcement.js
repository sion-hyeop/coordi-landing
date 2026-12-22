// Serialized fields shared with the Flutter client and the signed-in Worker.
// Only text and bundled artwork are allowed. No arbitrary actions or URLs.
export const templates = {
  welcome: {
    label: '출시 기념 선물', title: '첫 보관함을 넉넉하게',
    body: '뜨고 싶은 도안을 한곳에 모아 보세요. 오늘부터 30일 동안 휴대폰과 태블릿, 웹에서 함께 쓸 수 있는 보관함을 선물해요.',
    image: 'library', display: 'afterProject',
  },
  update: {
    label: '업데이트', title: '완성 사진으로 도안을 찾아요',
    body: '도안 PDF에 완성 사진이 있으면 표지로 보여드려요. 휴대폰과 웹에서 같은 계정으로 로그인하고, 폴더별로 도안을 정리해 보세요.',
    image: 'studio', display: 'afterProject',
  },
  notice: {
    label: '공지사항', title: '', body: '', image: 'studio', display: 'inbox',
  },
};

export function statusOf(doc, now = Date.now()) {
  if (!doc) return '게시 전';
  if (!doc.enabled) return '게시 중지';
  if (doc.startMs > now) return '예약 중';
  return doc.endMs <= now ? '게시 종료' : '게시 중';
}

// All editors, including those travelling overseas, see the same KST schedule.
export function toKst(t) {
  return new Date(Number(t) + 32400000).toISOString().slice(0, 16);
}

export function collect(values, now = Date.now()) {
  const { kind, image, display, start, end } = values;
  if (![kind, image, display, start, end, values.title, values.body].every(s => typeof s === 'string')) {
    throw new Error('공지 설정을 확인해 주세요.');
  }
  const title = values.title.trim();
  const body = values.body.trim();
  const startMs = Date.parse(start + ':00+09:00');
  const endMs = Date.parse(end + ':00+09:00');
  if (!Object.hasOwn(templates, kind) || !['library', 'studio'].includes(image)
      || !['afterProject', 'inbox'].includes(display)) throw new Error('공지 설정을 확인해 주세요.');
  if (!title || !body || title.length > 52 || body.length > 420) throw new Error('제목 52자, 본문 420자 안에서 작성해 주세요.');
  if (!Number.isSafeInteger(startMs) || !Number.isSafeInteger(endMs) || startMs < 0 || startMs >= endMs
      || toKst(startMs) !== start || toKst(endMs) !== end || endMs <= now) {
    throw new Error('종료 시각은 현재와 시작 시각보다 늦어야 해요.');
  }
  return { id: crypto.randomUUID(), enabled: true, title, body, kind, image, display, startMs, endMs };
}
