import {
  BookOpen,
  Lightbulb,
  LogIn,
  LogOut,
  Search,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react'

// 상단 헤더 컴포넌트: 다크 네이비 톤 + 사이트 제목, 탭 전환, 검색창, 로그인 상태 표시
export default function Header({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
  researchCount,
  ideaCount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#1E2B45] bg-[#0F172A]/95 backdrop-blur-md">
      {/* 고전 인장 홍색과 금빛, 깊은 청록이 어우러진 상단 포인트 띠 */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#8C271E] via-[#D4A853] to-[#2B6CB0]" />

      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        {/* 상단 줄: 제목과 Google 로그인/로그아웃 영역 */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#D4A853]/50 bg-[#8C271E] text-[#FAF7F0] shadow-sm"
            >
              <span className="font-serif-kr text-xl font-bold tracking-tight">文</span>
            </div>
            <div>
              <h1 className="font-serif-kr text-xl font-bold tracking-tight text-[#F8FAFC] sm:text-2xl">
                한문학 연구 아카이브
              </h1>
              <p className="text-xs tracking-wide text-[#94A3B8] sm:text-sm">
                漢文學 研究 아카이브 · 고전 연구 자료와 창작 기획의 서재
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {authLoading ? (
              <span className="rounded-lg border border-[#243452] bg-[#131F36] px-3.5 py-2 text-xs font-medium text-[#94A3B8]">
                로그인 상태 확인 중...
              </span>
            ) : user ? (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    isAdmin
                      ? 'border-[#34D399]/35 bg-[#10B981]/15 text-[#6EE7B7]'
                      : 'border-[#33476B] bg-[#16233B] text-[#CBD5E1]'
                  }`}
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-[#34D399]" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-[#94A3B8]" />
                  )}
                  <span>
                    {isAdmin ? '관리자' : '열람 전용'} ({user.email})
                  </span>
                </span>

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#2B3D5E] bg-[#152238] px-3.5 py-2 text-xs font-semibold text-[#E2E8F0] transition hover:border-[#F87171]/50 hover:bg-[#7F1D1D]/30 hover:text-[#FECACA] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4A853]/45 bg-[#152238] px-3.5 py-2 text-sm font-medium text-[#F5D08A] shadow-2xs transition hover:border-[#D4A853] hover:bg-[#1D2E4B] cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-[#D4A853]" />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* 하단 줄: 탭 전환 버튼과 키워드 검색창 */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#1E2B45] pt-3.5 md:flex-row md:items-center md:justify-between">
          <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTabChange('research')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                activeTab === 'research'
                  ? 'bg-[#D4A853] text-[#0B1220] shadow-xs'
                  : 'bg-[#162238] text-[#CBD5E1] hover:bg-[#1E2F4D] hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>연구 자료</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'research'
                    ? 'bg-[#0B1220]/15 text-[#0B1220]'
                    : 'bg-[#0B1220]/60 text-[#94A3B8]'
                }`}
              >
                {researchCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onTabChange('ideas')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                activeTab === 'ideas'
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-[#162238] text-[#CBD5E1] hover:bg-[#1E2F4D] hover:text-white'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              <span>콘텐츠 아이디어·초고</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'ideas'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#0B1220]/60 text-[#94A3B8]'
                }`}
              >
                {ideaCount}
              </span>
            </button>
          </nav>

          {/* 키워드 검색 입력창 */}
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#7C8BA1]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                activeTab === 'research'
                  ? '논문 제목, 요약, 태그 검색...'
                  : '아이디어 제목, 내용, 태그 검색...'
              }
              aria-label="키워드 검색"
              className="w-full rounded-lg border border-[#263654] bg-[#0B1220] py-2 pr-9 pl-9 text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:border-[#D4A853] focus:ring-2 focus:ring-[#D4A853]/20 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#94A3B8] hover:bg-[#1E2E4A] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
