import { useEffect, useState } from 'react'
import Header from './components/Header'
import ResearchSection from './components/ResearchSection'
import IdeaSection from './components/IdeaSection'
import AdminModal from './components/AdminModal'
import { INITIAL_IDEAS, RESEARCH_ITEMS } from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [searchQuery, setSearchQuery] = useState('')
  const [ideas, setIdeas] = useState(INITIAL_IDEAS)
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false)
  const [noticeMessage, setNoticeMessage] = useState('')

  // 작업 완료 알림 메시지를 3초 후 자동으로 숨김
  useEffect(() => {
    if (!noticeMessage) return undefined
    const timer = setTimeout(() => setNoticeMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [noticeMessage])

  const handleAddIdea = (newIdea) => {
    const createdItem = {
      ...newIdea,
      id: `idea-${Date.now()}`,
    }
    setIdeas((prev) => [createdItem, ...prev])
    setNoticeMessage('새 아이디어·초고가 목록에 추가되었습니다.')
  }

  const handleUpdateIdea = (id, updatedFields) => {
    setIdeas((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
    )
    setNoticeMessage('아이디어·초고 수정 내용이 반영되었습니다.')
  }

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id))
    setNoticeMessage('선택한 아이디어·초고가 삭제되었습니다.')
  }

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#23201C] flex flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAdminModal={() => setIsAdminModalOpen(true)}
        researchCount={RESEARCH_ITEMS.length}
        ideaCount={ideas.length}
      />

      {/* 작업 완료 토스트 알림 */}
      {noticeMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-40 rounded-xl border border-[#2C4A3E]/30 bg-[#2C4A3E] px-4 py-3 text-sm font-medium text-[#FAF7F0] shadow-lg"
        >
          {noticeMessage}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'research' ? (
          <ResearchSection
            items={RESEARCH_ITEMS}
            searchQuery={searchQuery}
            onResetSearch={() => setSearchQuery('')}
          />
        ) : (
          <IdeaSection
            ideas={ideas}
            searchQuery={searchQuery}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-[#E6DEC9] bg-[#F5F0E5] py-6 text-center text-xs text-[#70675B]">
        <p className="font-serif-kr font-medium text-[#4D453B]">
          한문학 연구 아카이브 · 漢文學 研究 아카이브
        </p>
        <p className="mt-1">
          고전 연구 기록과 교육·대중 콘텐츠 기획을 위한 개인 학술 서재 (샘플 미리보기)
        </p>
      </footer>

      <AdminModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
      />
    </div>
  )
}
