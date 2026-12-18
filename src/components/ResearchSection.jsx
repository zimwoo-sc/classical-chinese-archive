import { useMemo, useState } from 'react'
import { Calendar, ExternalLink, FileText, RotateCcw, Tag } from 'lucide-react'
import { RESEARCH_CATEGORIES } from '../data/sampleData'

// 자료 유형별 배지 색상 매핑
const CATEGORY_BADGE_STYLES = {
  논문: 'border-[#7A271B]/25 bg-[#FBF2F0] text-[#7A271B]',
  '고전 번역': 'border-[#2C4A3E]/25 bg-[#EFF5F2] text-[#2C4A3E]',
  '강연 자료': 'border-[#8C6226]/25 bg-[#FBF6EC] text-[#7A531C]',
}

// 연구 자료 탭 컴포넌트: 유형/태그 필터링 + 키워드 검색 + 카드 목록 표시
export default function ResearchSection({ items, searchQuery, onResetSearch }) {
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [selectedTag, setSelectedTag] = useState('전체')

  // 샘플 데이터에서 고유 태그 목록 추출
  const allTags = useMemo(() => {
    const tagSet = new Set()
    items.forEach((item) => {
      item.tags.forEach((tag) => tagSet.add(tag))
    })
    return ['전체', ...Array.from(tagSet)]
  }, [items])

  // 유형, 태그, 검색어 조건을 모두 반영해 목록 필터링
  const filteredItems = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()

    return items.filter((item) => {
      const matchesCategory =
        selectedCategory === '전체' || item.category === selectedCategory
      const matchesTag = selectedTag === '전체' || item.tags.includes(selectedTag)

      if (!matchesCategory || !matchesTag) return false
      if (!keyword) return true

      const searchableText = [
        item.title,
        item.summary,
        item.source,
        item.category,
        ...item.tags,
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

          <div className="flex items-center gap-3">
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

      {/* 연구 자료 카드 목록 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CCB6] bg-white/80 px-6 py-14 text-center">
          <FileText className="mx-auto h-10 w-10 text-[#B4A995]" />
          <p className="font-serif-kr mt-3 text-base font-semibold text-[#3C352E]">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <p className="mt-1 text-sm text-[#766C5F]">
            선택한 태그를 바꾸거나 다른 검색어로 다시 찾아보세요.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#7A271B] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#621E14] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>전체 자료 보기</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => {
            const badgeStyle =
              CATEGORY_BADGE_STYLES[item.category] ||
              'border-[#D5CCB8] bg-[#F5F1E8] text-[#4B4339]'

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-[#E4DCC9] bg-white p-6 shadow-2xs transition hover:border-[#CBBFA6] hover:shadow-md"
              >
                <div>
                  {/* 상단 메타 정보 */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${badgeStyle}`}
                      >
                        {item.category}
                      </span>
                      <span className="text-xs font-medium text-[#7A7063]">
                        {item.source}
                      </span>
                    </div>
                    <time
                      dateTime={item.date}
                      className="inline-flex items-center gap-1 text-xs text-[#7D7366]"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      {item.date}
                    </time>
                  </div>

                  {/* 제목 및 요약 */}
                  <h3 className="font-serif-kr mt-3 text-lg leading-snug font-bold text-[#1F1C18]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4E463C]">
                    {item.summary}
                  </p>
                </div>

                {/* 하단 태그와 외부 링크 버튼 */}
                <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-[#F0EAE0] pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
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

                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#7A271B]/30 bg-[#FAF4F2] px-3.5 py-1.5 text-xs font-semibold text-[#7A271B] transition hover:bg-[#7A271B] hover:text-white"
                  >
                    <span>{item.linkLabel || '외부 파일·논문 보기'}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
