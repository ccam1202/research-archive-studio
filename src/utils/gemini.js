const GEMINI_API_KEY_STORAGE = 'research_lab_gemini_api_key_v1';
export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

export function getSavedGeminiApiKey() {
  try {
    return localStorage.getItem(GEMINI_API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(apiKey) {
  try {
    localStorage.setItem(GEMINI_API_KEY_STORAGE, apiKey.trim());
    return true;
  } catch {
    return false;
  }
}

export function clearGeminiApiKey() {
  try {
    localStorage.removeItem(GEMINI_API_KEY_STORAGE);
    return true;
  } catch {
    return false;
  }
}

function toFriendlyErrorMessage(status, rawMessage = '') {
  const lower = rawMessage.toLowerCase();
  if (status === 400 || status === 401 || status === 403 || lower.includes('api key')) {
    return 'Gemini API 키가 올바르지 않거나 사용 권한이 없습니다. Google AI Studio에서 발급한 키를 다시 확인해 주세요.';
  }
  if (status === 429 || lower.includes('quota') || lower.includes('rate')) {
    return '무료 사용량(할당량)을 잠시 초과했습니다. 약 1분 뒤에 다시 시도해 주세요.';
  }
  if (status === 404) {
    return `요청한 AI 모델(${GEMINI_MODEL})을 사용할 수 없습니다. API 키와 프로젝트 설정을 확인해 주세요.`;
  }
  if (status >= 500) {
    return 'Google Gemini 서버가 일시적으로 혼잡합니다. 잠시 후 다시 시도해 주세요.';
  }
  return 'AI 초고 생성 중 문제가 발생했습니다. API 키와 인터넷 연결 상태를 확인한 뒤 다시 시도해 주세요.';
}

function parseAiJsonResponse(text) {
  const cleaned = text
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.title === 'string' && typeof parsed.content === 'string') {
      return {
        title: parsed.title.trim(),
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.map((t) => String(t).replace(/^#/, '').trim()).filter(Boolean)
          : ['AI초고'],
        content: parsed.content.trim(),
      };
    }
  } catch {
    // JSON 파싱 실패 시 일반 텍스트로 대체
  }

  return {
    title: 'AI가 제안한 연구 콘텐츠 초고',
    tags: ['AI초고'],
    content: cleaned,
  };
}

export async function generateContentDraft({
  apiKey,
  paper,
  customTopic,
  contentType,
  signal,
}) {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('먼저 오른쪽 위의 "Gemini API 키 설정"에서 API 키를 저장해 주세요.');
  }

  const sourceContext = paper
    ? `선택한 연구 자료:
- 제목: ${paper.title}
- 저자: ${paper.authors || '미상'} (${paper.year || ''})
- 출처: ${paper.source || ''}
- 요약: ${paper.summary}
- 태그: ${(paper.tags || []).join(', ')}`
    : `직접 입력한 주제: ${customTopic}`;

  const prompt = `당신은 대학 교수·연구자를 돕는 콘텐츠 기획 도우미입니다.
아래 자료를 바탕으로 한국어로 "${contentType}"용 제목, 태그, 본문 초고를 작성해 주세요.

${sourceContext}

반드시 아래 JSON 형식으로만 응답하고, 다른 설명 문장은 덧붙이지 마세요:
{
  "title": "독자의 관심을 끄는 명확한 한국어 제목",
  "tags": ["태그1", "태그2", "태그3"],
  "content": "도입 - 핵심 내용(2~3개 소주제) - 마무리/적용 제안으로 구성된 읽기 쉬운 초고 본문"
}`;

  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
          },
        }),
        signal,
      }
    );
  } catch (err) {
    if (err?.name === 'AbortError') {
      const cancelErr = new Error('요청이 취소되었습니다.');
      cancelErr.isCancelled = true;
      throw cancelErr;
    }
    throw new Error(
      '네트워크 연결에 실패했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.'
    );
  }

  if (!response.ok) {
    let rawMsg = '';
    try {
      const errJson = await response.json();
      rawMsg = errJson?.error?.message || '';
    } catch {
      // 응답 본문 파싱 무시
    }
    throw new Error(toFriendlyErrorMessage(response.status, rawMsg));
  }

  const data = await response.json();
  const generatedText =
    data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

  if (!generatedText.trim()) {
    throw new Error(
      'AI가 빈 응답을 반환했습니다. 주제를 조금 더 구체적으로 입력한 뒤 다시 시도해 주세요.'
    );
  }

  return parseAiJsonResponse(generatedText);
}
