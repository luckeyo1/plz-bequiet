import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function formatArticleList(news) {
  return news
    .slice(0, 50)
    .map((a, i) => {
      const tag = a.tier === 'trade' ? '[전문지]' : '[일반]';
      return `${i + 1}. ${tag} ${a.title} (${a.source})\n   ${a.snippet}\n   ${a.link}`;
    })
    .join('\n\n');
}

export function parseDigestJson(raw) {
  const text = (raw || '').replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error(`큐레이션 JSON 파싱 실패: ${text.slice(0, 200)}`);
  }
}

export async function curate(news) {
  const list = formatArticleList(news);

  const prompt = `당신은 커피 전문 뉴스레터 에디터입니다. 아래는 이번 주 수집된 커피 관련 기사 목록입니다. [전문지] 태그가 붙은 기사는 업계 매체의 심층 기사이니 우선적으로 고려하고, [일반] 태그(포털 검색 결과)는 화제성이 뚜렷할 때만 선택하세요.

이 중 가장 흥미롭고 인사이트 있는 주제 3개를 선정하세요. 단순 홍보성·중복 기사는 빼고, 홈카페·스페셜티 커피에 관심 있는 독자가 "오, 이건 몰랐네" 할 만한 것 위주로 고르세요.

아래 JSON 형식으로만 응답하세요. 마크다운 코드블록이나 다른 텍스트는 절대 넣지 마세요:

{
  "intro": "이번 주 커피 소식을 한 문장으로 요약하는 따뜻한 인트로",
  "items": [
    {
      "title": "한국어로 다듬은 흥미로운 제목 (25자 내외)",
      "summary": "왜 흥미로운지 2~3문장. 독자에게 인사이트를 주는 톤.",
      "link": "원문 링크 (목록의 링크 그대로)",
      "source": "출처명",
      "card_title": "이미지 카드에 얹을 짧고 임팩트 있는 문구 (15자 내외)"
    }
  ]
}

기사 목록:
${list}`;

  const msg = await anthropic.messages.create({
    model: 'claude-opus-4-8',
    max_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return parseDigestJson(text);
}
