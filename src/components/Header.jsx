import {
  BookOpen,
  KeyRound,
  Lightbulb,
  LogIn,
  LogOut,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react'

// 상단 헤더 컴포넌트: 밝은 라이트 모드 + 네이비 포인트 테마
export default function Header({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  user,
  isAdmin,
  isContributor,
  authLoading,
  onLogin,
  onLogout,
  researchCount,
  ideaCount,
  pendingCount,
  hasGeminiKey,
  onOpenApiKey,
}) {
  const renderRoleBadge = () => {
    if (isAdmin) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/25 bg-[#EBF2FA] px-3 py-1.5 text-xs font-semibold text-[#162B4D]">
          <ShieldCheck className="h-4 w-4 text-[#1E3A5F]" />
          <span>관리자 ({user.email})</span>
        </span>
      )
    }
    if (isContributor) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#2563EB]/25 bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1E40AF]">
          <Users className="h-4 w-4 text-[#2563EB]" />
          <span>허용된 동료 ({user.email})</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-[#F1F5F9] px-3 py-1.5 text-xs font-semibold text-[#334155]">
        <UserCheck className="h-4 w-4 text-[#475569]" />
        <span>열람 회원 ({user.email})</span>
      </span>
    )
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#D8E2EE] bg-white/95 backdrop-blur-md">
      {/* 클래식 네이비 상단 포인트 띠 */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#0F2342] via-[#1E3A5F] to-[#3B6496]" />

      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        {/* 상단 줄: 사이트 제목 및 Google 로그인/로그아웃 */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#0F2342] bg-[#162B4D] text-white shadow-xs"
            >
              <span className="font-serif-kr text-xl font-bold tracking-tight">談</span>
            </div>
            <div>
              <h1 className="font-serif-kr text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
                조선후기 야담 문학 연구 아카이브
              </h1>
              <p className="text-xs tracking-wide text-[#475569] sm:text-sm">
                朝鮮後期 野談文學 研究 아카이브 · 국내외 학술 성과 집대성 및 공동 연구 플랫폼
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {authLoading ? (
              <span className="rounded-lg border border-[#D8E2EE] bg-[#F8FAFC] px-3.5 py-2 text-xs font-medium text-[#64748B]">
                로그인 상태 확인 중...
              </span>
            ) : user ? (
              <>
                {renderRoleBadge()}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onOpenApiKey}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3A5F]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1E3A5F] shadow-2xs transition hover:bg-[#EBF2FA] cursor-pointer"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>API 키 설정</span>
                    <span
                      aria-label={hasGeminiKey ? '키 저장됨' : '키 없음'}
                      className={`h-2 w-2 rounded-full ${hasGeminiKey ? 'bg-[#0F766E]' : 'bg-[#CBD5E1]'}`}
                    />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] shadow-2xs transition hover:border-[#DC2626]/40 hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>로그아웃</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center gap-2 rounded-lg border border-[#1E3A5F]/35 bg-white px-3.5 py-2 text-sm font-semibold text-[#1E3A5F] shadow-2xs transition hover:border-[#1E3A5F] hover:bg-[#EEF3F9] cursor-pointer"
              >
                <LogIn className="h-4 w-4 text-[#1E3A5F]" />
                <span>Google 로그인</span>
              </button>
            )}
          </div>
        </div>

        {/* 하단 줄: 탭 전환 및 통합 검색창 */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#E2E8F0] pt-3.5 md:flex-row md:items-center md:justify-between">
          <nav aria-label="주요 메뉴" className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onTabChange('research')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                activeTab === 'research'
                  ? 'bg-[#1E3A5F] text-white shadow-xs'
                  : 'bg-[#EEF3F9] text-[#1E3A5F] hover:bg-[#DFE8F4]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>야담 연구성과 DB</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'research'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#1E3A5F]'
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
                  ? 'bg-[#2B4C7E] text-white shadow-xs'
                  : 'bg-[#EEF3F9] text-[#1E3A5F] hover:bg-[#DFE8F4]'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              <span>아이디어·초고</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === 'ideas'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#1E3A5F]'
                }`}
              >
                {ideaCount}
              </span>
            </button>

            {/* 관리자 전용 보고 및 승인 제어실 탭 */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => onTabChange('admin')}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-[#0F2342] text-white shadow-xs'
                    : 'bg-[#EEF3F9] text-[#1E3A5F] hover:bg-[#DFE8F4]'
                }`}
              >
                <ShieldAlert className="h-4 w-4" />
                <span>관리자 제어실</span>
                {pendingCount > 0 && (
                  <span className="rounded-full bg-[#D97706] px-2 py-0.5 text-xs font-bold text-white">
                    대기 {pendingCount}
                  </span>
                )}
              </button>
            )}
          </nav>

          {/* 키워드 검색 입력창 */}
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                activeTab === 'research'
                  ? '제목, 저자, 학술지, 태그 검색...'
                  : '아이디어 제목, 내용, 태그 검색...'
              }
              aria-label="키워드 검색"
              className="w-full rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] py-2 pr-9 pl-9 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1E3A5F] focus:bg-white focus:ring-2 focus:ring-[#1E3A5F]/15 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="검색어 지우기"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-[#64748B] hover:bg-[#E2E8F0] hover:text-[#0F172A] cursor-pointer"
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
