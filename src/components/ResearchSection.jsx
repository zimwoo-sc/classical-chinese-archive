import { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  Clock,
  Edit3,
  ExternalLink,
  FileText,
  Globe,
  Plus,
  Quote,
  RotateCcw,
  Tag,
  Trash2,
  User,
  X,
} from 'lucide-react'
import {
  MATERIAL_CATEGORIES,
  MATERIAL_LANGUAGES,
  MATERIAL_REGIONS,
  formatDateValue,
} from '../data/sampleData'

const CATEGORY_BADGE_STYLES = {
  논문: 'border-[#D4A853]/35 bg-[#D4A853]/12 text-[#F3CF82]',
  저서: 'border-[#A78BFA]/35 bg-[#8B5CF6]/12 text-[#DDD6FE]',
  번역서: 'border-[#34D399]/30 bg-[#10B981]/12 text-[#6EE7B7]',
  웹사이트: 'border-[#38BDF8]/30 bg-[#0EA5E9]/12 text-[#7DD3FC]',
  칼럼: 'border-[#F472B6]/30 bg-[#EC4899]/12 text-[#F9A8D4]',
  신문기사: 'border-[#60A5FA]/30 bg-[#3B82F6]/12 text-[#93C5FD]',
  기타: 'border-[#94A3B8]/30 bg-[#64748B]/15 text-[#CBD5E1]',
}

const EMPTY_FORM = {
  title: '',
  category: '논문',
  author: '',
  countryOrRegion: '한국',
  language: '한국어',
  publicationYear: String(new Date().getFullYear()),
  source: '',
  summary: '',
  excerptText: '',
  tagsText: '',
  externalUrl: '',
  linkLabel: '',
}

// 조선후기 야담 문학 공용 연구성과 DB 컴포넌트
export default function ResearchSection({
  items,
  isLoading,
  user,
  isAdmin,
  isContributor,
  searchQuery,
  onResetSearch,
  onAddMaterial,
  onUpdateMaterial,
  onDeleteMaterial,
}) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [selectedRegion, setSelectedRegion] = useState('전체')
  const [selectedLanguage, setSelectedLanguage] = useState('전체')
  const [selectedTag, setSelectedTag] = useState('전체')
  const [onlyMySubmissions, setOnlyMySubmissions] = useState(false)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formState, setFormState] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  const canUpload = isAdmin || isContributor

  // 내가 제출한 자료 건수 (동료용)
  const mySubmissionsCount = useMemo(() => {
    if (!user?.email) return 0
    return items.filter(
      (item) =>
        item.submittedByEmail &&
        item.submittedByEmail.toLowerCase() === user.email.toLowerCase()
    ).length
  }, [items, user])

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
      const statusValue = item.status || 'approved'
      // 일반 방문자와 비제출자는 승인된 자료만 표시 (제출자 본인과 관리자는 대기/반려도 확인 가능)
      const isMine =
        user?.email &&
        item.submittedByEmail &&
        item.submittedByEmail.toLowerCase() === user.email.toLowerCase()

      if (onlyMySubmissions && !isMine) return false
      if (!isAdmin && !isMine && statusValue !== 'approved') return false

      const categoryValue = item.category || '논문'
      const regionValue = item.countryOrRegion || '한국'
      const languageValue = item.language || '한국어'

      if (selectedCategory !== '전체' && categoryValue !== selectedCategory) return false
      if (selectedRegion !== '전체' && regionValue !== selectedRegion) return false
      if (selectedLanguage !== '전체' && languageValue !== selectedLanguage) return false
      if (selectedTag !== '전체' && !(item.tags || []).includes(selectedTag)) return false

      if (!keyword) return true

      const searchableText = [
        item.title,
        item.author || '',
        item.summary || '',
        item.excerptText || '',
        item.source || '',
        categoryValue,
        regionValue,
        languageValue,
        item.publicationYear || '',
        ...(item.tags || []),
      ]
        .join(' ')
        .toLowerCase()

      return searchableText.includes(keyword)
    })
  }, [
    items,
    user,
    isAdmin,
    onlyMySubmissions,
    selectedCategory,
    selectedRegion,
    selectedLanguage,
    selectedTag,
    searchQuery,
  ])

  const hasActiveFilter =
    selectedCategory !== '전체' ||
    selectedRegion !== '전체' ||
    selectedLanguage !== '전체' ||
    selectedTag !== '전체' ||
    onlyMySubmissions ||
    searchQuery.trim() !== ''

  const handleResetFilters = () => {
    setSelectedCategory('전체')
    setSelectedRegion('전체')
    setSelectedLanguage('전체')
    setSelectedTag('전체')
    setOnlyMySubmissions(false)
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
      author: item.author || '',
      countryOrRegion: item.countryOrRegion || '한국',
      language: item.language || '한국어',
      publicationYear: item.publicationYear || '',
      source: item.source || '',
      summary: item.summary || '',
      excerptText: item.excerptText || '',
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
      setFormError('연구성과 제목을 입력해 주세요.')
      return
    }
    if (!trimmedSummary) {
      setFormError('핵심 요약 및 의의를 입력해 주세요.')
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
      author: formState.author.trim() || '작자 미상',
      countryOrRegion: formState.countryOrRegion,
      language: formState.language,
      publicationYear: formState.publicationYear.trim(),
      source: formState.source.trim(),
      summary: trimmedSummary,
      excerptText: formState.excerptText.trim(),
      tags: parsedTags.length > 0 ? parsedTags : [formState.category],
      externalUrl: trimmedUrl,
      linkLabel: formState.linkLabel.trim() || '원문·외부 자료 보기',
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
      setFormError('저장 중 오류가 발생했습니다. 권한이나 입력값을 확인해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section aria-label="조선후기 야담 문학 연구성과 목록" className="space-y-6">
      {/* 안내 및 다중 필터 컨트롤 영역 */}
      <div className="rounded-xl border border-[#22314C] bg-[#111B2E] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1E2B45] pb-4">
          <div>
            <h2 className="font-serif-kr text-lg font-bold text-[#F8FAFC]">
              조선후기 야담 문학 연구성과 데이터베이스
            </h2>
            <p className="mt-0.5 text-sm text-[#94A3B8]">
              한국과 세계 각국에서 발표된 야담 관련 논문, 저서, 번역서, 웹사이트, 칼럼·기사를 유형·지역·언어별로 열람할 수 있습니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-[#CBD5E1]">
              검색 결과 <strong className="text-[#F0C97A]">{filteredItems.length}</strong>건
            </span>

            {mySubmissionsCount > 0 && !isAdmin && (
              <button
                type="button"
                onClick={() => setOnlyMySubmissions((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  onlyMySubmissions
                    ? 'border-[#D4A853] bg-[#D4A853] text-[#0B1220]'
                    : 'border-[#D4A853]/40 bg-[#D4A853]/10 text-[#F3CF82] hover:bg-[#D4A853]/20'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>내 제출 현황 ({mySubmissionsCount})</span>
              </button>
            )}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A3B5C] bg-[#16233B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition hover:bg-[#1F3152] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>필터 초기화</span>
              </button>
            )}

            {canUpload && (
              <button
                type="button"
                onClick={isFormOpen && !editingId ? handleCloseForm : handleOpenCreateForm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4A853] px-3.5 py-2 text-xs font-semibold text-[#0B1220] shadow-xs transition hover:bg-[#E2BA6A] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {isAdmin ? '새 연구성과 등록' : '새 연구성과 업로드(제안)'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* 자료 유형 필터 */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold tracking-wide text-[#7C8BA1]">
            자료 유형
          </span>
          {MATERIAL_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === category
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#17243D] text-[#CBD5E1] hover:bg-[#203254]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* 발표 지역 및 언어 드롭다운 필터 */}
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-region"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C8BA1]"
            >
              <Globe className="h-3.5 w-3.5" />
              발표 지역
            </label>
            <select
              id="filter-region"
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="rounded-md border border-[#263654] bg-[#0D1526] px-2.5 py-1 text-xs text-[#E2E8F0] focus:border-[#D4A853] focus:outline-none"
            >
              {MATERIAL_REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="filter-language"
              className="text-xs font-semibold text-[#7C8BA1]"
            >
              언어
            </label>
            <select
              id="filter-language"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="rounded-md border border-[#263654] bg-[#0D1526] px-2.5 py-1 text-xs text-[#E2E8F0] focus:border-[#D4A853] focus:outline-none"
            >
              {MATERIAL_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 주제 태그 필터 */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold tracking-wide text-[#7C8BA1]">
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
                  ? 'border-[#D4A853] bg-[#D4A853] text-[#0B1220]'
                  : 'border-[#263654] bg-[#0D1526] text-[#CBD5E1] hover:border-[#D4A853]/60 hover:text-[#F3CF82]'
              }`}
            >
              {tag === '전체' ? '전체 보기' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>

      {/* 관리자 및 허용된 동료 전용 연구성과 등록·수정 폼 */}
      {canUpload && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#D4A853]/45 bg-[#121E34] p-6 shadow-md"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#22314C] pb-3">
            <div>
              <h3 className="font-serif-kr text-base font-bold text-[#F8FAFC]">
                {editingId
                  ? '연구성과 수정하기'
                  : isAdmin
                    ? '새 야담 연구성과 등록하기'
                    : '새 야담 연구성과 업로드 (관리자 승인 후 공개)'}
              </h3>
              {!isAdmin && !editingId && (
                <p className="mt-1 text-xs text-[#F3CF82]">
                  업로드하신 자료는 ‘검토 대기’ 상태로 관리자에게 보고되며, 관리자 승인 후 전체 이용자에게 공개됩니다.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCloseForm}
              aria-label="등록 폼 닫기"
              className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#1E2E4A] hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-[#F87171]/35 bg-[#7F1D1D]/30 px-3.5 py-2 text-sm font-medium text-[#FCA5A5]"
            >
              {formError}
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="material-title"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                제목 <span className="text-[#F59E0B]">*</span>
              </label>
              <input
                id="material-title"
                type="text"
                value={formState.title}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="논문, 저서, 번역서, 기사 또는 웹사이트 제목"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-category"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                자료 유형
              </label>
              <select
                id="material-category"
                value={formState.category}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#D4A853] focus:outline-none"
              >
                {MATERIAL_CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-author"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                저자 · 필자 · 기관
              </label>
              <input
                id="material-author"
                type="text"
                value={formState.author}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, author: e.target.value }))
                }
                placeholder="예: 홍길동 / Michael Pettid"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-year"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                발표 연도
              </label>
              <input
                id="material-year"
                type="text"
                value={formState.publicationYear}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    publicationYear: e.target.value,
                  }))
                }
                placeholder="예: 2025"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-region"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                발표 지역·국가
              </label>
              <select
                id="material-region"
                value={formState.countryOrRegion}
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    countryOrRegion: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#D4A853] focus:outline-none"
              >
                {MATERIAL_REGIONS.filter((r) => r !== '전체').map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-language"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                작성 언어
              </label>
              <select
                id="material-language"
                value={formState.language}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, language: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#D4A853] focus:outline-none"
              >
                {MATERIAL_LANGUAGES.filter((l) => l !== '전체').map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-source"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                학술지 · 출판사 · 매체명
              </label>
              <input
                id="material-source"
                type="text"
                value={formState.source}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, source: e.target.value }))
                }
                placeholder="예: 『고전문학연구』 제65집"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="material-summary"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                핵심 요약 및 학술적 의의 <span className="text-[#F59E0B]">*</span>
              </label>
              <textarea
                id="material-summary"
                rows={3}
                value={formState.summary}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, summary: e.target.value }))
                }
                placeholder="논지, 연구 대상 문헌(어우야담·청구야담·동야휘집 등), 핵심 결론을 정리해 주세요."
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2.5 text-sm leading-relaxed text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/20 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="material-excerpt"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                핵심 발췌문 / 인용 구절 (선택 — 다음 단계 형광펜·주석 대상)
              </label>
              <textarea
                id="material-excerpt"
                rows={3}
                value={formState.excerptText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, excerptText: e.target.value }))
                }
                placeholder="연구자들이 직접 형광펜을 칠하고 주석을 달 핵심 문단이나 원문 인용문을 넣어 두실 수 있습니다."
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2.5 text-sm leading-relaxed text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/20 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-tags"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                주제 태그 (쉼표로 구분)
              </label>
              <input
                id="material-tags"
                type="text"
                value={formState.tagsText}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, tagsText: e.target.value }))
                }
                placeholder="예: 어우야담, 여성서사, 이본연구"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-url"
                className="block text-xs font-semibold text-[#CBD5E1]"
              >
                외부 원문·링크 (Google Drive, KCI, RISS 등)
              </label>
              <input
                id="material-url"
                type="url"
                value={formState.externalUrl}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, externalUrl: e.target.value }))
                }
                placeholder="https://..."
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="material-link-label"
                className="block text-xs font-semibold text-[#CBD5E1]"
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
                placeholder="기본값: 원문·외부 자료 보기"
                className="mt-1.5 w-full rounded-lg border border-[#293B5C] bg-[#0B1220] px-3.5 py-2 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={handleCloseForm}
              className="rounded-lg border border-[#2B3D5E] bg-[#16233B] px-4 py-2 text-sm font-medium text-[#CBD5E1] transition hover:bg-[#1E2F4D] cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D4A853] px-5 py-2 text-sm font-semibold text-[#0B1220] transition hover:bg-[#E2BA6A] disabled:opacity-60 cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>
                {isSubmitting
                  ? '저장 중...'
                  : editingId
                    ? '수정 내용 저장하기'
                    : isAdmin
                      ? '연구성과 바로 등록하기'
                      : '검토 요청 제출하기'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* 연구성과 카드 목록 */}
      {isLoading ? (
        <div className="rounded-xl border border-[#22314C] bg-[#111B2E] px-6 py-14 text-center text-sm text-[#94A3B8]">
          연구성과 데이터베이스를 불러오는 중입니다...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2A3B5C] bg-[#111B2E]/70 px-6 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#64748B]" />
          <p className="font-serif-kr mt-3 text-base font-semibold text-[#E2E8F0]">
            {items.length === 0
              ? '아직 등록된 야담 연구성과가 없습니다.'
              : '조건에 맞는 연구성과가 없습니다.'}
          </p>
          <p className="mt-1 text-sm text-[#94A3B8]">
            {items.length === 0
              ? isAdmin
                ? '상단의 [샘플 데이터 채우기] 또는 [새 연구성과 등록] 버튼을 눌러 자료를 추가해 보세요.'
                : '관리자가 연구성과를 등록하거나 승인하면 이곳에 실시간으로 표시됩니다.'
              : '선택한 필터를 바꾸거나 다른 검색어로 다시 찾아보세요.'}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#D4A853] px-4 py-2 text-sm font-semibold text-[#0B1220] transition hover:bg-[#E2BA6A] cursor-pointer"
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
              CATEGORY_BADGE_STYLES[categoryValue] || CATEGORY_BADGE_STYLES['기타']
            const formattedDate = formatDateValue(item.createdAt)
            const statusValue = item.status || 'approved'

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#22314C] bg-[#111B2E] p-6 shadow-sm transition hover:border-[#3A527D] hover:bg-[#142036]"
              >
                <div>
                  {/* 상단 배지: 유형, 지역, 언어, 승인 상태 */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                      >
                        {categoryValue}
                      </span>
                      {item.countryOrRegion && (
                        <span className="rounded-md bg-[#17243D] px-2 py-0.5 text-xs font-medium text-[#CBD5E1]">
                          {item.countryOrRegion}
                        </span>
                      )}
                      {item.language && (
                        <span className="rounded-md bg-[#17243D] px-2 py-0.5 text-xs text-[#94A3B8]">
                          {item.language}
                        </span>
                      )}
                      {statusValue === 'pending' && (
                        <span className="rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#FCD34D]">
                          승인 대기 중
                        </span>
                      )}
                      {statusValue === 'rejected' && (
                        <span className="rounded-full border border-[#F87171]/40 bg-[#7F1D1D]/30 px-2.5 py-0.5 text-xs font-semibold text-[#FCA5A5]">
                          보완 필요
                        </span>
                      )}
                    </div>

                    <time className="inline-flex items-center gap-1 text-xs text-[#94A3B8]">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.publicationYear ? `${item.publicationYear}년` : formattedDate}
                    </time>
                  </div>

                  {/* 제목 및 저자·출처 */}
                  <h3 className="font-serif-kr mt-3 text-lg leading-snug font-bold text-[#F8FAFC]">
                    {item.title}
                  </h3>

                  {(item.author || item.source) && (
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#94A3B8]">
                      {item.author && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#CBD5E1]">
                          <User className="h-3.5 w-3.5 text-[#D4A853]" />
                          {item.author}
                        </span>
                      )}
                      {item.source && <span>· {item.source}</span>}
                    </p>
                  )}

                  {/* 요약 */}
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                    {item.summary}
                  </p>

                  {/* 핵심 발췌문 미리보기 */}
                  {item.excerptText && (
                    <blockquote className="mt-3 rounded-lg border-l-2 border-[#D4A853]/60 bg-[#0B1220] px-3.5 py-2.5 text-xs leading-relaxed text-[#94A3B8]">
                      <span className="mb-1 inline-flex items-center gap-1 font-semibold text-[#D4A853]">
                        <Quote className="h-3 w-3" />
                        주요 발췌·인용
                      </span>
                      <p className="text-[#CBD5E1]">{item.excerptText}</p>
                    </blockquote>
                  )}

                  {/* 반려 시 관리자 검토 메모 표시 */}
                  {statusValue === 'rejected' && item.reviewNote && (
                    <p className="mt-3 rounded-lg border border-[#F87171]/30 bg-[#7F1D1D]/20 px-3 py-2 text-xs text-[#FCA5A5]">
                      관리자 메모: {item.reviewNote}
                    </p>
                  )}
                </div>

                <div className="mt-5 space-y-3 border-t border-[#1E2B45] pt-4">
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
                              ? 'bg-[#D4A853] font-semibold text-[#0B1220]'
                              : 'bg-[#182640] text-[#94A3B8] hover:bg-[#223558] hover:text-[#E2E8F0]'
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
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#D4A853]/40 bg-[#D4A853]/10 px-3.5 py-1.5 text-xs font-semibold text-[#F3CF82] transition hover:bg-[#D4A853] hover:text-[#0B1220]"
                      >
                        <span>{item.linkLabel || '원문·외부 자료 보기'}</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {/* 관리자 로그인 시에만 수정/삭제 버튼 표시 */}
                  {isAdmin && (
                    <div className="flex items-center justify-between gap-2 border-t border-dashed border-[#22314C] pt-3">
                      <span className="text-[11px] text-[#64748B]">
                        {item.submittedByEmail
                          ? `제출자: ${item.submittedByEmail}`
                          : '관리자 등록'}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleOpenEditForm(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2B3D5E] bg-[#16233B] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition hover:bg-[#203254] hover:text-white cursor-pointer"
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
                              className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#B91C1C] cursor-pointer"
                            >
                              삭제 확인
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-lg border border-[#2B3D5E] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:bg-[#1E2E4A] cursor-pointer"
                            >
                              취소
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#F87171]/30 bg-[#7F1D1D]/25 px-3 py-1.5 text-xs font-medium text-[#FCA5A5] transition hover:bg-[#991B1B]/40 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>삭제</span>
                          </button>
                        )}
                      </div>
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
