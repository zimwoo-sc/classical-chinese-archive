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

// 상단 헤더 컴포넌트: 사이트 제목, 탭 전환, 검색창, Google 로그인/권한 상태 표시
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
    <header className="sticky top-0 z-30 border-b border-[#E3DAC6] bg-[#FBF8F1]/95 backdrop-blur-sm">
      {/* 고전적인 인장(홍색)과 먹색(청록) 포인트 띠 */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#6E2319] via-[#8D3828] to-[#2C4A3E]" />

      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        {/* 상단 줄: 제목과 Google 로그인/로그아웃 영역 */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border-2 border-[#7A271B] bg-[#7A271B] text-[#FAF7F0] shadow-xs"
            >
              <span className="font-serif-kr text-xl font-bold tracking-tight">文</span>
            </div>
            <div>
              <h1 className="font-serif-kr text-xl font-bold tracking-tight text-[#1F1C18] sm:text-2xl">
                한문학 연구 아카이브
              </h1>
              <p className="text-xs tracking-wide text-[#6E6559] sm:text-sm">
                漢文學 研究 아카이브 · 고전 연구 자료와 창작 기획의 서재
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {authLoading ? (
              <span className="rounded-lg border border-[#E3DAC6] bg-white px-3.5 py-2 text-xs font-medium text-[#7A7063]">
                로그인 상태 확인 중...
              </span>
            ) : user ? (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    isAdmin
                      ? 'border-[#2C4A3E]/30 bg-[#EFF5F2] text-[#2C4A3E]'
                      : 'border-[#D4C9B2] bg-[#F5F1E8] text-[#5B5246]'
                  }`}
                >
                  {isAdmin ? (
                    <ShieldCheck className="h-4 w-4 text-[#2C4A3E]" />
                  ) : (
                    <UserCheck className="h-4 w-4 text-[#786D5F]" />
                  )}
                  <span>
                    {isAdmin ? '관리자' : '열람 전용'} ({user.email})
                  </span>
                </span>

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4C9B2] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A4238] shadow-2xs transition hover:border-[#7A271B]/50 hover:bg-[#FBF2F0] hover:text-[#7A271B] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D4C9B2] bg-white px-3.5 py-2 text-sm font-medium text-[#4A4238] shadow-2xs transition hover:border-[#7A271B]/50 hover:bg-[#F7F2E7] hover:text-[#7A271B] cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-[#7A271B]" />
                <span>관리자 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* 하단 줄: 탭 전환 버튼과 키워드 검색창 */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#ECE4D3] pt-3.5 md:flex-row md:items-center md:justify-between">
          <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTabChange('research')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                activeTab === 'research'
                  ? 'bg-[#7A271B] text-[#FAF7F0] shadow-xs'
                  : 'bg-[#F1ECE0] text-[#4E463C] hover:bg-[#E7DFCD]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>연구 자료</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'research'
                    ? 'bg-white/20 text-white'
                    : 'bg-white/80 text-[#5C5347]'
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
                  ? 'bg-[#2C4A3E] text-[#FAF7F0] shadow-xs'
                  : 'bg-[#F1ECE0] text-[#4E463C] hover:bg-[#E7DFCD]'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              <span>콘텐츠 아이디어·초고</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'ideas'
                    ? 'bg-white/20 text-white'
                    : 'bg-white/80 text-[#5C5347]'
                }`}
              >
                {ideaCount}
              </span>
            </button>
          </nav>

          {/* 키워드 검색 입력창 */}
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#857B6E]" />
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
              className="w-full rounded-lg border border-[#D8CEB8] bg-white py-2 pr-9 pl-9 text-sm text-[#23201C] placeholder:text-[#968C7E] focus:border-[#7A271B] focus:ring-2 focus:ring-[#7A271B]/15 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#857B6E] hover:bg-[#F1ECE0] hover:text-[#23201C] cursor-pointer"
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
