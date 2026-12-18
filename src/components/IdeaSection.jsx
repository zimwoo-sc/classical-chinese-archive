import { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  Edit3,
  Lightbulb,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import {
  IDEA_CATEGORIES,
  IDEA_STATUSES,
  formatDateValue,
} from '../data/sampleData'
import AiDraftPanel from './AiDraftPanel'

const CATEGORY_BADGE_STYLES = {
  강의안: 'border-[#1E3A5F]/25 bg-[#EBF2FA] text-[#162B4D]',
  칼럼: 'border-[#0F766E]/25 bg-[#F0FDFA] text-[#115E59]',
  '유튜브·카드뉴스': 'border-[#1D4ED8]/25 bg-[#EFF6FF] text-[#1E40AF]',
  '기타 초고': 'border-[#475569]/25 bg-[#F8FAFC] text-[#334155]',
}

const STATUS_BADGE_STYLES = {
  아이디어: 'bg-[#F1F5F9] text-[#334155]',
  '초고 작성 중': 'bg-[#EFF6FF] text-[#1E40AF]',
  '검토 완료': 'bg-[#ECFDF5] text-[#065F46]',
}

const EMPTY_FORM = {
  title: '',
  category: '강의안',
  status: '아이디어',
  targetAudience: '',
  tagsText: '',
  content: '',
}

// 콘텐츠 아이디어·초고 탭 (라이트 + 네이비 테마)
export default function IdeaSection({
  ideas,
  isLoading,
  isAdmin,
  searchQuery,
  onAddIdea,
  onUpdateIdea,
  onDeleteIdea,
  referenceMaterials = [],
  hasGeminiKey,
  onOpenApiKey,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const filteredIdeas = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()

    return ideas.filter((idea) => {
      const categoryValue = idea.category || '기타 초고'
      const matchesCategory =
        selectedCategory === '전체' || categoryValue === selectedCategory
      if (!matchesCategory) return false
      if (!keyword) return true

      const searchableText = [
        idea.title,
        idea.content,
        categoryValue,
        idea.status || '',
        idea.targetAudience || '',
        ...(idea.tags || []),
      ]
        .join(' ')
        .toLowerCase()

      return searchableText.includes(keyword)
    })
  }, [ideas, selectedCategory, searchQuery])

  const handleOpenCreateForm = () => {
    setEditingId(null)
    setFormState(EMPTY_FORM)
    setFormError('')
    setIsFormOpen(true)
  }

  const handleOpenEditForm = (idea) => {
    setEditingId(idea.id)
    setFormState({
      title: idea.title || '',
      category: idea.category || '강의안',
      status: idea.status || '아이디어',
      targetAudience: idea.targetAudience || '',
      tagsText: (idea.tags || []).join(', '),
      content: idea.content || '',
    })
    setFormError('')
    setIsFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCloseForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setFormState(EMPTY_FORM)
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const trimmedTitle = formState.title.trim()
    const trimmedContent = formState.content.trim()

    if (!trimmedTitle) {
      setFormError('제목을 입력해 주세요.')
      return
    }
    if (!trimmedContent) {
      setFormError('아이디어 내용이나 초고 본문을 입력해 주세요.')
      return
    }

    const parsedTags = formState.tagsText
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean)

    const payload = {
      title: trimmedTitle,
      category: formState.category,
      status: formState.status,
      targetAudience: formState.targetAudience.trim() || '일반 독자 및 수강생',
      tags: parsedTags.length > 0 ? parsedTags : [formState.category],
      content: trimmedContent,
    }

    setIsSubmitting(true)
    setFormError('')
    try {
      if (editingId) {
        await onUpdateIdea(editingId, payload)
      } else {
        await onAddIdea(payload)
      }
      handleCloseForm()
    } catch {
      setFormError('저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-label="콘텐츠 아이디어와 초고" className="space-y-6">
      {/* 상단 안내 및 관리자 작성 버튼 바 */}
      <div className="rounded-xl border border-[#D8E2EE] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif-kr text-lg font-bold text-[#0F172A]">
              콘텐츠 아이디어 · 초고 작업실
            </h2>
            <p className="mt-0.5 text-sm text-[#475569]">
              강의안, 기고 칼럼, 유튜브·카드뉴스 기획안을 열람하고 관리할 수 있습니다.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={isFormOpen && !editingId ? handleCloseForm : handleOpenCreateForm}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#152A47] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>새 아이디어·초고 작성</span>
            </button>
          )}
        </div>

        {/* 형식 필터 */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            {['전체', ...IDEA_CATEGORIES].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === category
                    ? 'bg-[#1E3A5F] text-white'
                    : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0] hover:text-[#0F172A]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <span className="text-xs font-medium text-[#334155]">
            표시된 글 <strong className="text-[#1E3A5F]">{filteredIdeas.length}</strong>건
          </span>
        </div>
      </div>

      {/* 관리자 전용 AI 초고·아이디어 생성 패널 */}
      {isAdmin && (
        <AiDraftPanel
          referenceMaterials={referenceMaterials}
          hasGeminiKey={hasGeminiKey}
          onOpenApiKey={onOpenApiKey}
          onSave={onAddIdea}
        />
      )}

      {/* 관리자 전용 새 아이디어·초고 작성 및 수정 폼 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-2 border-[#1E3A5F]/25 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="font-serif-kr text-base font-bold text-[#0F172A]">
              {editingId ? '아이디어·초고 수정하기' : '새 아이디어·초고 작성하기'}
            </h3>
            <button
              type="button"
              onClick={handleCloseForm}
              aria-label="작성 폼 닫기"
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm font-medium text-[#B91C1C]"
            >
              {formError}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="idea-title"
                className="block text-xs font-semibold text-[#334155]"
              >
                제목 <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="idea-title"
                type="text"
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="예: 고전 산문에서 배우는 간결한 글쓰기 비결"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="idea-category"
                className="block text-xs font-semibold text-[#334155]"
              >
                콘텐츠 분류
              </label>
              <select
                id="idea-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              >
                {IDEA_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="idea-status"
                className="block text-xs font-semibold text-[#334155]"
              >
                진행 상태
              </label>
              <select
                id="idea-status"
                value={formState.status}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, status: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#1E3A5F] focus:outline-none"
              >
                {IDEA_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="idea-audience"
                className="block text-xs font-semibold text-[#334155]"
              >
                대상 독자·활용처
              </label>
              <input
                id="idea-audience"
                type="text"
                value={formState.targetAudience}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    targetAudience: e.target.value,
                  }))
                }
                placeholder="예: 학부 교양 수강생, 신문 칼럼 독자"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="idea-tags"
                className="block text-xs font-semibold text-[#334155]"
              >
                태그 (쉼표로 구분)
              </label>
              <input
                id="idea-tags"
                type="text"
                value={formState.tagsText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, tagsText: e.target.value }))
                }
                placeholder="예: 어우야담, 야담서사, 세미나"
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="idea-content"
                className="block text-xs font-semibold text-[#334155]"
              >
                핵심 아이디어 · 초고 내용 (텍스트/마크다운) <span className="text-[#DC2626]">*</span>
              </label>
              <textarea
                id="idea-content"
                rows={6}
                value={formState.content}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, content: e.target.value }))
                }
                placeholder="강의 구성안, 칼럼의 핵심 메시지, 영상 도입부 문구 등을 자유롭게 적어 주세요."
                className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCloseForm}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition hover:bg-[#F1F5F9] cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#152A47] disabled:opacity-60 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? '저장 중...'
                  : editingId
                    ? '수정 내용 저장하기'
                    : '아이디어 등록하기'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* 아이디어·초고 카드 목록 */}
      {isLoading ? (
        <div className="rounded-xl border border-[#D8E2EE] bg-white px-6 py-14 text-center text-sm text-[#475569]">
          아이디어·초고 목록을 불러오는 중입니다...
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <p className="font-serif-kr mt-3 text-base font-semibold text-[#1E293B]">
            표시할 아이디어·초고가 없습니다.
          </p>
          <p className="mt-1 text-sm text-[#64748B]">
            {ideas.length === 0
              ? isAdmin
                ? '상단의 [새 아이디어·초고 작성] 버튼으로 첫 글을 기록해 보세요.'
                : '관리자가 글을 등록하면 이곳에 실시간으로 표시됩니다.'
              : '다른 분류를 선택하거나 검색어를 지워 보세요.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredIdeas.map((idea) => {
            const categoryValue = idea.category || '기타 초고'
            const categoryStyle =
              CATEGORY_BADGE_STYLES[categoryValue] ||
              CATEGORY_BADGE_STYLES['기타 초고']
            const statusStyle =
              STATUS_BADGE_STYLES[idea.status] || STATUS_BADGE_STYLES['아이디어']
            const updatedLabel = formatDateValue(idea.updatedAt || idea.createdAt)

            return (
              <article
                key={idea.id}
                className="rounded-xl border border-[#D8E2EE] bg-white p-6 shadow-xs transition hover:border-[#94B0D1]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${categoryStyle}`}
                    >
                      {categoryValue}
                    </span>
                    {idea.status && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyle}`}
                      >
                        {idea.status}
                      </span>
                    )}
                    {idea.targetAudience && (
                      <span className="inline-flex items-center gap-1 text-xs text-[#475569]">
                        <Users className="h-3.5 w-3.5 text-[#1E3A5F]" />
                        {idea.targetAudience}
                      </span>
                    )}
                  </div>

                  <time className="inline-flex items-center gap-1 text-xs font-medium text-[#475569]">
                    <Calendar className="h-3.5 w-3.5 text-[#1E3A5F]" />
                    수정일 {updatedLabel}
                  </time>
                </div>

                <h3 className="font-serif-kr mt-3 text-lg font-bold text-[#0F172A]">
                  {idea.title}
                </h3>

                <p className="mt-2.5 whitespace-pre-line rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm leading-relaxed text-[#1E293B]">
                  {idea.content}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(idea.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#EEF3F9] px-2.5 py-0.5 text-xs font-medium text-[#1E3A5F]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {isAdmin && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEditForm(idea)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:bg-[#F1F5F9] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>

                      {confirmDeleteId === idea.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteIdea(idea.id)
                              setConfirmDeleteId(null)
                              if (editingId === idea.id) handleCloseForm()
                            }}
                            className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B91C1C] cursor-pointer"
                          >
                            삭제 확인
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#334155] hover:bg-[#F1F5F9] cursor-pointer"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(idea.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#B91C1C] transition hover:bg-[#FEE2E2] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>삭제</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
