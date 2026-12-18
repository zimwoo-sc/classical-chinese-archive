// Gemini REST API 호출 서비스
// 보안 원칙: API 키는 소스코드·.env·Firestore·GitHub에 두지 않고, 관리자 브라우저의 localStorage에만 보관한다.

export const GEMINI_MODEL = 'gemini-3.5-flash-lite'
export const GEMINI_KEY_STORAGE = 'gemini_api_key'

const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

export const AI_RESULT_TYPES = {
  '강의 아이디어': {
    ideaCategory: '강의안',
    instruction:
      '대학 교양·전공 수업에 바로 쓸 수 있는 강의 아이디어를 작성하라. 수업 제목, 학습 목표 3가지, 차시별 흐름(도입-전개-정리), 활용할 원전·자료, 학생 활동·토론 질문, 평가 방법 순서로 정리하라.',
  },
  '칼럼/에세이 초고': {
    ideaCategory: '칼럼',
    instruction:
      '신문·잡지 기고용 칼럼(에세이) 초고를 작성하라. 첫 줄에 제목을 쓰고, 도입-본론-결론 구조로 1,200~1,800자 분량의 자연스러운 한국어 문장으로 써라. 원전 인용은 출처를 밝히고, 확인되지 않은 사실은 단정하지 마라.',
  },
  '학생용 요약 카드': {
    ideaCategory: '유튜브·카드뉴스',
    instruction:
      '학부생이 한눈에 이해할 수 있는 요약 카드 5~7장을 작성하라. 각 카드는 "카드 N. 소제목" 아래 2~3문장으로 쓰고, 마지막 카드에는 생각해 볼 질문 2개를 넣어라.',
  },
}

const SYSTEM_PROMPT =
  '너는 조선후기 야담과 한국 한문학을 연구하는 교수의 연구·강의 조교다. 학술적으로 정확하고 읽기 쉬운 한국어로 답하라. 서지 정보나 원문 내용을 지어내지 말고, 불확실한 부분은 "확인 필요"라고 표시하라. 마크다운 기호(#, **, 표)는 쓰지 말고 줄바꿈과 번호 목록만 사용하라.'

export function getStoredGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || ''
  } catch {
    return ''
  }
}

export function saveGeminiKey(key) {
  localStorage.setItem(GEMINI_KEY_STORAGE, key.trim())
}

export function removeGeminiKey() {
  localStorage.removeItem(GEMINI_KEY_STORAGE)
}

// 화면에 보여 줄 쉬운 한국어 오류
export class GeminiError extends Error {
  constructor(message, status, detail = '') {
    super(message)
    this.name = 'GeminiError'
    this.status = status
    // 원인 확인용: 오류 번호와 Google이 보낸 원문 설명
    this.detail = detail
  }
}

// 서버 혼잡·일시 장애로 보고 자동으로 다시 시도할 오류 번호
const RETRYABLE_STATUSES = [500, 502, 503, 504]
const RETRY_DELAYS_MS = [2000, 5000] // 첫 요청 포함 최대 3번 시도

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function toFriendlyError(status, apiMessage, apiStatus) {
  const error = buildFriendlyError(status, apiMessage)
  error.detail = `오류 ${status}${apiStatus ? ` ${apiStatus}` : ''}${apiMessage ? ` · ${apiMessage}` : ''}`
  return error
}

function buildFriendlyError(status, apiMessage) {
  if (status === 400 || status === 401 || status === 403) {
    // 400은 키 문제 외에 요청 형식 문제일 수도 있어 원문 사유를 덧붙인다
    const keyProblem = /api key|api_key|permission|unauthenticated/i.test(apiMessage || '')
    if (status !== 400 || keyProblem) {
      return new GeminiError(
        'API 키가 올바르지 않거나 만료되었습니다. Google AI Studio에서 키를 다시 복사해 넣어 주세요.',
        status
      )
    }
    return new GeminiError(
      `요청 내용을 처리하지 못했습니다. 주제를 조금 바꿔 다시 시도해 주세요. (사유: ${apiMessage || '알 수 없음'})`,
      status
    )
  }
  if (status === 404) {
    return new GeminiError(
      `${GEMINI_MODEL} 모델을 찾을 수 없습니다. 이 API 키로 해당 모델을 쓸 수 있는지 Google AI Studio에서 확인해 주세요.`,
      status
    )
  }
  if (status === 429) {
    return new GeminiError(
      '요청 횟수 한도를 잠시 초과했습니다. 1분 정도 기다린 뒤 다시 시도해 주세요.',
      status
    )
  }
  if (status >= 500) {
    return new GeminiError(
      status === 503
        ? 'Gemini 서버가 지금 혼잡합니다. 자동으로 3번 시도했지만 응답을 받지 못했습니다. 몇 분 뒤 다시 시도해 주세요.'
        : 'Gemini 서버에 문제가 있어 자동으로 3번 시도했지만 실패했습니다. 잠시 후 다시 시도하고, 계속되면 아래 오류 내용을 알려 주세요.',
      status
    )
  }
  return new GeminiError(`AI 생성 중 문제가 발생했습니다. (오류 코드 ${status})`, status)
}

function buildPrompt({ topic, resultType, reference }) {
  const lines = [`[작성 유형] ${resultType}`, AI_RESULT_TYPES[resultType].instruction]
  if (topic) lines.push('', `[주제] ${topic}`)
  if (reference) {
    lines.push(
      '',
      '[참고 연구 자료]',
      `제목: ${reference.title || ''}`,
      reference.author ? `저자: ${reference.author}` : '',
      reference.source ? `출처: ${reference.source}` : '',
      `요약: ${reference.summary || ''}`,
      '위 참고 자료의 내용을 근거로 삼되, 요약에 없는 세부 내용은 지어내지 마라.'
    )
  }
  return lines.filter((l) => l !== '').join('\n')
}

// 주제·참고 자료·결과 유형을 받아 생성된 본문 텍스트를 돌려준다
// onRetry(시도 번호, 최대 시도 수): 자동 재시도할 때 화면에 알리기 위한 선택 콜백
export async function generateIdeaDraft({ topic, resultType, reference, onRetry }) {
  const apiKey = getStoredGeminiKey()
  if (!apiKey) {
    throw new GeminiError(
      '먼저 오른쪽 위의 [API 키 설정]에서 Gemini API 키를 입력해 주세요.',
      'NO_KEY'
    )
  }

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: 'user', parts: [{ text: buildPrompt({ topic, resultType, reference }) }] }],
    generationConfig: { temperature: 0.8, maxOutputTokens: 4096 },
  })
  const maxAttempts = RETRY_DELAYS_MS.length + 1

  let data
  for (let attempt = 1; ; attempt += 1) {
    let response
    try {
      response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 키를 주소(URL)에 붙이지 않고 헤더로 보내 브라우저 기록·로그에 남지 않게 한다
          'x-goog-api-key': apiKey,
        },
        body,
      })
    } catch {
      throw new GeminiError('인터넷 연결 상태를 확인하고 다시 시도해 주세요.', 'NETWORK')
    }

    data = await response.json().catch(() => ({}))
    if (response.ok) break

    if (RETRYABLE_STATUSES.includes(response.status) && attempt < maxAttempts) {
      onRetry?.(attempt + 1, maxAttempts)
      await wait(RETRY_DELAYS_MS[attempt - 1])
      continue
    }
    throw toFriendlyError(response.status, data?.error?.message, data?.error?.status)
  }

  const candidate = data?.candidates?.[0]
  const text = (candidate?.content?.parts || [])
    .filter((part) => !part.thought)
    .map((part) => part.text || '')
    .join('')
    .trim()

  if (!text) {
    if (data?.promptFeedback?.blockReason || candidate?.finishReason === 'SAFETY') {
      throw new GeminiError(
        'AI가 안전 정책 때문에 답변을 만들지 않았습니다. 주제 표현을 바꿔 다시 시도해 주세요.',
        'BLOCKED',
        `차단 사유 ${data?.promptFeedback?.blockReason || candidate?.finishReason}`
      )
    }
    throw new GeminiError(
      'AI가 빈 답변을 돌려주었습니다. 다시 한 번 시도해 주세요.',
      'EMPTY',
      candidate?.finishReason ? `종료 사유 ${candidate.finishReason}` : ''
    )
  }
  return text
}
