import { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  Edit3,
  ExternalLink,
  FileText,
  Plus,
  RotateCcw,
  Tag,
  Trash2,
  X,
} from 'lucide-react'
import { RESEARCH_CATEGORIES, formatDateValue } from '../data/sampleData'

const CATEGORY_BADGE_STYLES = {
  논문: 'border-[#7A271B]/25 bg-[#FBF2F0] text-[#7A271B]',
  '고전 번역': 'border-[#2C4A3E]/25 bg-[#EFF5F2] text-[#2C4A3E]',
  '강연 자료': 'border-[#8C6226]/25 bg-[#FBF6EC] text-[#7A531C]',
}

const EMPTY_FORM = {
  title: '',
  category: '논문',
  source: '',
  summary: '',
  tagsText: '',
  externalUrl: '',
  linkLabel: '',
}

// 연구 자료 탭 컴포넌트: 일반 방문자는 열람·검색만 가능, 관리자는 작성·수정·삭제 가능
export default function ResearchSection({
  items,
  isLoading,
  isAdmin,
  searchQuery,
  onResetSearch,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      ;(item.tags || []).forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  const filteredItems = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()

    return items.filter((item) => {
      const categoryValue = item.category || '논문'
      const matchesCategory =
        selectedCategory === '전체' || categoryValue === selectedCategory
      const matchesTag =
        selectedTag === '전체' || (item.tags || []).includes(selectedTag)

      if (!matchesCategory || !matchesTag) return false
      if (!keyword) return true

      const searchableText = [
        item.title,
        item.summary,
        item.source || '',
        categoryValue,
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase()

      return searchableText.includes(keyword)
    })
  }, [items, selectedCategory, selectedTag, searchQuery])

  const hasActiveFilter =
    selectedCategory !== '전체' || selectedTag !== '전체' || searchQuery.trim() !== ''

  const handleResetFilters = () => {
    setSelectedCategory('전체')
    setSelectedTag('전체')
    onResetSearch()
  }

  const handleOpenCreateForm = () => {
    setEditingId(null)
    setFormState(EMPTY_FORM)
    setFormError('')
    setIsFormOpen(true)
  }

  const handleOpenEditForm = (item) => {
    setEditingId(item.id)
    setFormState({
      title: item.title || '',
      category: item.category || '논문',
      source: item.source || '',
      summary: item.summary || '',
      tagsText: (item.tags || []).join(', '),
      externalUrl: item.externalUrl || '',
      linkLabel: item.linkLabel || '',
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
    const trimmedSummary = formState.summary.trim()
    const trimmedUrl = formState.externalUrl.trim()

    if (!trimmedTitle) {
      setFormError('연구 자료 제목을 입력해 주세요.')
      return
    }
    if (!trimmedSummary) {
      setFormError('요약 설명을 입력해 주세요.')
      return
    }
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setFormError('외부 링크 주소는 http:// 또는 https:// 로 시작해야 합니다.')
      return
    }

    const parsedTags = formState.tagsText
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean)

    const payload = {
      title: trimmedTitle,
      category: formState.category,
      source: formState.source.trim(),
      summary: trimmedSummary,
      tags: parsedTags.length > 0 ? parsedTags : [formState.category],
      externalUrl: trimmedUrl,
      linkLabel: formState.linkLabel.trim() || '외부 파일·논문 보기',
    }

    setIsSubmitting(true)
    setFormError('')
    try {
      if (editingId) {
        await onUpdateMaterial(editingId, payload)
      } else {
        await onAddMaterial(payload)
      }
      handleCloseForm()
    } catch {
      setFormError('저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-label="연구 자료 목록" className="space-y-6">
      {/* 안내 및 필터 컨트롤 영역 */}
      <div className="rounded-xl border border-[#E4DCC9] bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE9DB] pb-4">
          <div>
            <h2 className="font-serif-kr text-lg font-bold text-[#1F1C18]">
              학술 연구 아카이브
            </h2>
            <p className="mt-0.5 text-sm text-[#6B6256]">
              발표한 한문학 논문, 고전 역주, 시민·대학 강연 자료를 주제 태그별로 찾아볼 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-[#5A5146]">
              검색 결과 <strong className="text-[#7A271B]">{filteredItems.length}</strong>건
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8CEB8] bg-[#FAF7F0] px-3 py-1.5 text-xs font-medium text-[#52493E] transition hover:bg-[#EFE8D8] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>필터 초기화</span>
              </button>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={isFormOpen && !editingId ? handleCloseForm : handleOpenCreateForm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A271B] px-3.5 py-2 text-xs font-semibold text-[#FAF7F0] shadow-xs transition hover:bg-[#621E14] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>새 연구 자료 등록</span>
              </button>
            )}
          </div>
        </div>

        {/* 자료 유형 필터 */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-wide text-[#7B7164]">
            자료 유형
          </span>
          {RESEARCH_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#2E2924] text-[#FAF7F0]'
                  : 'bg-[#F3EFE4] text-[#574E43] hover:bg-[#E7E0CF]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* 주제 태그 필터 */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-[#7B7164]">
            <Tag className="h-3.5 w-3.5" />
            주제 태그
          </span>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                selectedTag === tag
                  ? 'border-[#7A271B] bg-[#7A271B] text-white'
                  : 'border-[#DFD6C3] bg-[#FAF7F0] text-[#595045] hover:border-[#7A271B]/50 hover:text-[#7A271B]'
              }`}
            >
              {tag === '전체' ? '전체 보기' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* 관리자 전용 연구 자료 등록·수정 폼 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border-2 border-[#7A271B]/30 bg-[#FCFBF7] p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-3">
            <h3 className="font-serif-kr text-base font-bold text-[#1F1C18]">
              {editingId ? '연구 자료 수정하기' : '새 연구 자료 등록하기'}
            </h3>
            <button
              type="button"
              onClick={handleCloseForm}
              aria-label="등록 폼 닫기"
              className="rounded-lg p-1 text-[#7D7366] hover:bg-[#EFE9DB] hover:text-[#23201C] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#7A271B]/30 bg-[#FBF2F0] px-3.5 py-2 text-sm font-medium text-[#7A271B]"
            >
              {formError}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="material-title"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                제목 <span className="text-[#7A271B]">*</span>
              </label>
              <input
                id="material-title"
                type="text"
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="예: 다산 정약용의 시론(詩論)에 나타난 애민 의식"
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:ring-2 focus:ring-[#7A271B]/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-category"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                자료 유형
              </label>
              <select
                id="material-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:outline-none"
              >
                {RESEARCH_CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-source"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                학술지 · 출처 · 강연처
              </label>
              <input
                id="material-source"
                type="text"
                value={formState.source}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, source: e.target.value }))
                }
                placeholder="예: 『한문학보』 제49집"
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="material-summary"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                요약 설명 <span className="text-[#7A271B]">*</span>
              </label>
              <textarea
                id="material-summary"
                rows={4}
                value={formState.summary}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="논문의 핵심 내용이나 번역·강연 자료의 개요를 입력해 주세요."
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#23201C] focus:border-[#7A271B] focus:ring-2 focus:ring-[#7A271B]/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-tags"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                태그 (쉼표로 구분)
              </label>
              <input
                id="material-tags"
                type="text"
                value={formState.tagsText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, tagsText: e.target.value }))
                }
                placeholder="예: 정약용, 한시, 실학"
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-url"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                외부 파일 · 논문 링크 (Google Drive, KCI 등)
              </label>
              <input
                id="material-url"
                type="url"
                value={formState.externalUrl}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, externalUrl: e.target.value }))
                }
                placeholder="https://drive.google.com/..."
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="material-link-label"
                className="block text-xs font-semibold text-[#4D453B]"
              >
                링크 버튼 이름 (선택)
              </label>
              <input
                id="material-link-label"
                type="text"
                value={formState.linkLabel}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, linkLabel: e.target.value }))
                }
                placeholder="비워 두면 '외부 파일·논문 보기'로 표시됩니다."
                className="mt-1.5 w-full rounded-lg border border-[#D8CEB8] bg-white px-3.5 py-2 text-sm text-[#23201C] focus:border-[#7A271B] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCloseForm}
              className="rounded-lg border border-[#D4C9B2] bg-white px-4 py-2 text-sm font-medium text-[#52493E] transition hover:bg-[#F3EFE4] cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#7A271B] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#621E14] disabled:opacity-60 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? '저장 중...'
                  : editingId
                    ? '수정 내용 저장하기'
                    : '연구 자료 등록하기'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* 연구 자료 카드 목록 */}
      {isLoading ? (
        <div className="rounded-xl border border-[#E4DCC9] bg-white px-6 py-14 text-center text-sm text-[#6E6559]">
          연구 자료를 불러오는 중입니다...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CCB6] bg-white/80 px-6 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#B4A995]" />
          <p className="font-serif-kr mt-3 text-base font-semibold text-[#3C352E]">
            {items.length === 0
              ? '아직 등록된 연구 자료가 없습니다.'
              : '조건에 맞는 연구 자료가 없습니다.'}
          </p>
          <p className="mt-1 text-sm text-[#766C5F]">
            {items.length === 0
              ? isAdmin
                ? '상단의 [샘플 데이터 채우기] 또는 [새 연구 자료 등록] 버튼을 눌러 자료를 추가해 보세요.'
                : '관리자가 연구 자료를 등록하면 이곳에 실시간으로 표시됩니다.'
              : '선택한 태그를 바꾸거나 다른 검색어로 다시 찾아보세요.'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#7A271B] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#621E14] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>전체 자료 보기</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => {
            const categoryValue = item.category || '논문'
            const badgeStyle =
              CATEGORY_BADGE_STYLES[categoryValue] ||
              'border-[#D5CCB8] bg-[#F5F1E8] text-[#4B4339]'
            const formattedDate = formatDateValue(item.createdAt)

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#E4DCC9] bg-white p-6 shadow-2xs transition hover:border-[#CBBFA6] hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                      >
                        {categoryValue}
                      </span>
                      {item.source && (
                        <span className="text-xs font-medium text-[#7A7063]">
                          {item.source}
                        </span>
                      )}
                    </div>
                    <time className="inline-flex items-center gap-1 text-xs text-[#7D7366]">
                      <Calendar className="h-3.5 w-3.5" />
                      {formattedDate}
                    </time>
                  </div>

                  <h3 className="font-serif-kr mt-3 text-lg leading-snug font-bold text-[#1F1C18]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E463C]">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-5 space-y-3 border-t border-[#F0EAE0] pt-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(item.tags || []).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          title={`#${tag} 태그로 모아보기`}
                          className={`rounded-full px-2.5 py-0.5 text-xs transition cursor-pointer ${
                            selectedTag === tag
                              ? 'bg-[#7A271B] text-white'
                              : 'bg-[#F5F0E4] text-[#63594D] hover:bg-[#E9E0CD]'
                          }`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>

                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#7A271B]/30 bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold text-[#7A271B] transition hover:bg-[#7A271B] hover:text-white"
                      >
                        <span>{item.linkLabel || '외부 파일·논문 보기'}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {/* 관리자 로그인 시에만 수정/삭제 버튼 표시 */}
                  {isAdmin && (
                    <div className="flex items-center justify-end gap-2 border-t border-dashed border-[#EFE9DB] pt-3">
                      <button
                        type="button"
                        onClick={() => handleOpenEditForm(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D8CEB8] bg-white px-3 py-1.5 text-xs font-medium text-[#4A4238] transition hover:bg-[#F3EFE4] cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>수정</span>
                      </button>

                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              await onDeleteMaterial(item.id)
                              setConfirmDeleteId(null)
                              if (editingId === item.id) handleCloseForm()
                            }}
                            className="rounded-lg bg-[#7A271B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#611D14] cursor-pointer"
                          >
                            삭제 확인
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-[#D8CEB8] px-2.5 py-1.5 text-xs text-[#63594D] hover:bg-[#F3EFE4] cursor-pointer"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5C9C4] bg-[#FCF6F5] px-3 py-1.5 text-xs font-medium text-[#7A271B] transition hover:bg-[#F6E4E1] cursor-pointer"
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
