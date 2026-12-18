import { useState } from 'react'
import { AlertCircle, KeyRound, Loader2, Save, Sparkles } from 'lucide-react'
import { AI_RESULT_TYPES, GEMINI_MODEL, generateIdeaDraft } from '../services/gemini'

const RESULT_TYPES = Object.keys(AI_RESULT_TYPES)

const TOPIC_EXAMPLES = [
  '조선시대 야담을 활용한 교양 수업 아이디어',
  '한문 고전 번역과 AI 윤리 칼럼',
]

// 생성 결과 첫 줄이 제목처럼 보이면 제목으로 쓰고 본문에서 뗀다
function splitTitle(text, fallback) {
  const [first, ...rest] = text.split('\n')
  const cleaned = first.replace(/^(제목|수업 제목)\s*[:：]\s*/, '').replace(/[#*]/g, '').trim()
  if (cleaned && cleaned.length <= 60 && rest.join('').trim()) {
    return { title: cleaned, body: rest.join('\n').trim() }
  }
  return { title: fallback, body: text }
}

// 관리자 전용 AI 초고·아이디어 생성 패널
export default function AiDraftPanel({ referenceMaterials, hasGeminiKey, onOpenApiKey, onSave }) {
  const [topic, setTopic] = useState('')
  const [referenceId, setReferenceId] = useState('')
  const [resultType, setResultType] = useState(RESULT_TYPES[0])
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [errorDetail, setErrorDetail] = useState('')
  const [retryNote, setRetryNote] = useState('')
  const [draft, setDraft] = useState(null) // { title, body, resultType, reference }

  const reference = referenceMaterials.find((m) => m.id === referenceId) || null

  const handleGenerate = async () => {
    const trimmedTopic = topic.trim()
    if (!trimmedTopic && !reference) {
      setErrorDetail('')
      setError('주제를 입력하거나 참고할 연구 자료를 하나 골라 주세요.')
      return
    }
    setError('')
    setErrorDetail('')
    setRetryNote('')
    setIsGenerating(true)
    try {
      const text = await generateIdeaDraft({
        topic: trimmedTopic,
        resultType,
        reference,
        onRetry: (attempt, max) =>
          setRetryNote(`서버가 혼잡해 다시 시도하는 중입니다 (${attempt}/${max})…`),
      })
      const fallbackTitle = trimmedTopic || `${reference.title} — ${resultType}`
      const { title, body } = splitTitle(text, fallbackTitle)
      setDraft({ title, body, resultType, reference, topic: trimmedTopic })
    } catch (err) {
      if (err?.name === 'GeminiError') {
        setError(err.message)
        setErrorDetail(err.detail || '')
      } else {
        setError('AI 생성 중 알 수 없는 문제가 발생했습니다. 다시 시도해 주세요.')
        setErrorDetail(err?.message || '')
      }
    } finally {
      setIsGenerating(false)
      setRetryNote('')
    }
  }

  const handleSave = async () => {
    if (!draft?.title.trim() || !draft?.body.trim()) {
      setErrorDetail('')
      setError('제목과 본문이 비어 있으면 저장할 수 없습니다.')
      return
    }
    setIsSaving(true)
    setError('')
    setErrorDetail('')
    try {
      const tags = ['AI초고', draft.resultType.replace(/\s|\//g, '')]
      if (draft.reference?.tags?.[0]) tags.push(draft.reference.tags[0])
      await onSave({
        title: draft.title.trim(),
        category: AI_RESULT_TYPES[draft.resultType].ideaCategory,
        status: '초고 작성 중',
        targetAudience: draft.resultType === '학생용 요약 카드' ? '학부 수강생' : '일반 독자 및 수강생',
        tags: [...new Set(tags)],
        content: draft.reference
          ? `${draft.body.trim()}\n\n[참고 자료] ${draft.reference.title}${draft.reference.author ? ` (${draft.reference.author})` : ''}`
          : draft.body.trim(),
      })
      setDraft(null)
      setTopic('')
      setReferenceId('')
    } catch {
      setErrorDetail('')
      setError('Firestore 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="rounded-xl border-2 border-[#1E3A5F]/20 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
        <div>
          <h3 className="font-serif-kr inline-flex items-center gap-2 text-base font-bold text-[#0F172A]">
            <Sparkles className="h-5 w-5 text-[#1E3A5F]" />
            AI 초고·아이디어 생성
          </h3>
          <p className="mt-0.5 text-xs text-[#475569]">
            {GEMINI_MODEL} 모델이 주제나 연구 자료를 바탕으로 초안을 만들어 줍니다. 관리자에게만 보입니다.
          </p>
        </div>
        {!hasGeminiKey && (
          <button
            type="button"
            onClick={onOpenApiKey}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/30 bg-[#EBF2FA] px-3 py-1.5 text-xs font-semibold text-[#1E3A5F] hover:bg-[#DCE7F3] cursor-pointer"
          >
            <KeyRound className="h-3.5 w-3.5" />
            API 키 먼저 설정하기
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="ai-topic" className="block text-xs font-semibold text-[#334155]">
            1. 주제 직접 입력
          </label>
          <input
            id="ai-topic"
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={`예: ${TOPIC_EXAMPLES[0]}`}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 focus:outline-none"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {TOPIC_EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => setTopic(example)}
                className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs text-[#334155] hover:bg-[#E2E8F0] cursor-pointer"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="ai-reference" className="block text-xs font-semibold text-[#334155]">
            2. 참고할 연구 자료 (선택)
          </label>
          <select
            id="ai-reference"
            value={referenceId}
            onChange={(e) => setReferenceId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
          >
            <option value="">선택 안 함</option>
            {referenceMaterials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.author ? `[${m.author}] ` : ''}
                {(m.title || '').length > 50 ? `${m.title.slice(0, 50)}…` : m.title || '(제목 없음)'}
              </option>
            ))}
          </select>
          {reference && (
            <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#475569]">
              첨부될 요약: {reference.summary}
            </p>
          )}
        </div>

        <fieldset>
          <legend className="block text-xs font-semibold text-[#334155]">3. 결과 유형</legend>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {RESULT_TYPES.map((type) => (
              <label
                key={type}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  resultType === type
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white'
                    : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                <input
                  type="radio"
                  name="ai-result-type"
                  value={type}
                  checked={resultType === type}
                  onChange={() => setResultType(type)}
                  className="sr-only"
                />
                {type}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-sm font-medium text-[#B91C1C]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {error}
            {errorDetail && (
              <span className="mt-1 block break-all font-mono text-xs font-normal text-[#991B1B]/80">
                {errorDetail}
              </span>
            )}
          </span>
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
        {retryNote && (
          <span role="status" className="text-xs font-medium text-[#1E3A5F]">
            {retryNote}
          </span>
        )}
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#152A47] disabled:opacity-60 cursor-pointer"
        >
          {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {isGenerating ? 'AI가 작성하는 중입니다…' : draft ? '다시 생성하기' : 'AI로 생성하기'}
        </button>
      </div>

      {draft && (
        <div className="mt-5 rounded-lg border border-[#1E3A5F]/20 bg-[#F8FAFC] p-4">
          <p className="text-xs font-semibold text-[#1E3A5F]">
            미리보기 · {draft.resultType} — 저장 전에 자유롭게 고칠 수 있습니다
          </p>
          <input
            type="text"
            aria-label="생성된 제목"
            value={draft.title}
            onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
            className="font-serif-kr mt-2 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-base font-bold text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
          />
          <textarea
            aria-label="생성된 본문"
            rows={14}
            value={draft.body}
            onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
            className="mt-2 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1E293B] focus:border-[#1E3A5F] focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-[#64748B]">
            AI가 만든 초안입니다. 원전 인용·서지 정보는 반드시 직접 확인해 주세요.
          </p>
          <div className="mt-3 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
            >
              버리기
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4" />
              {isSaving ? '저장 중…' : '이대로 Firestore에 저장'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
