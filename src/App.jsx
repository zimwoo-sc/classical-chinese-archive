import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { AlertCircle, Database } from 'lucide-react'
import Header from './components/Header'
import ResearchSection from './components/ResearchSection'
import IdeaSection from './components/IdeaSection'
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase'
import { SAMPLE_IDEAS, SAMPLE_MATERIALS } from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [searchQuery, setSearchQuery] = useState('')

  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [materials, setMaterials] = useState([])
  const [materialsLoading, setMaterialsLoading] = useState(true)
  const [ideas, setIdeas] = useState([])
  const [ideasLoading, setIdeasLoading] = useState(true)

  const [dbError, setDbError] = useState('')
  const [isSeeding, setIsSeeding] = useState(false)
  const [noticeMessage, setNoticeMessage] = useState('')

  // 지정된 관리자 이메일과 일치할 때만 true
  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  )

  // 알림 메시지를 3.5초 후 자동으로 숨김
  useEffect(() => {
    if (!noticeMessage) return undefined
    const timer = setTimeout(() => setNoticeMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [noticeMessage])

  // Firebase 로그인 상태 실시간 감지
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  // Firestore materials(연구 자료) 실시간 구독
  useEffect(() => {
    const materialsQuery = query(
      collection(db, 'materials'),
      orderBy('createdAt', 'desc')
    )
    const unsubscribe = onSnapshot(
      materialsQuery,
      (snapshot) => {
        const list = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }))
        setMaterials(list)
        setMaterialsLoading(false)
        setDbError('')
      },
      () => {
        setMaterialsLoading(false)
        setDbError(
          '데이터베이스를 불러오지 못했습니다. Firebase Firestore 보안 규칙을 확인해 주세요.'
        )
      }
    )
    return () => unsubscribe()
  }, [])

  // Firestore ideas(콘텐츠 아이디어·초고) 실시간 구독
  useEffect(() => {
    const ideasQuery = query(
      collection(db, 'ideas'),
      orderBy('updatedAt', 'desc')
    )
    const unsubscribe = onSnapshot(
      ideasQuery,
      (snapshot) => {
        const list = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }))
        setIdeas(list)
        setIdeasLoading(false)
        setDbError('')
      },
      () => {
        setIdeasLoading(false)
        setDbError(
          '데이터베이스를 불러오지 못했습니다. Firebase Firestore 보안 규칙을 확인해 주세요.'
        )
      }
    )
    return () => unsubscribe()
  }, [])

  // Google 팝업 로그인
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const signedInEmail = result.user?.email || ''
      if (signedInEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setNoticeMessage('관리자 계정으로 로그인되었습니다. 자료 작성·수정·삭제가 가능합니다.')
      } else {
        setNoticeMessage(
          '일반 계정으로 로그인되었습니다. 지정된 관리자 계정만 글을 편집할 수 있습니다.'
        )
      }
    } catch (error) {
      console.error('Google 로그인 오류:', error)
      const code = error?.code || ''

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return
      }
      if (code === 'auth/unauthorized-domain') {
        setNoticeMessage(
          '현재 도메인이 Firebase 승인된 도메인에 등록되지 않았습니다. Authentication → Settings → 승인된 도메인을 확인해 주세요.'
        )
        return
      }
      if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found') {
        setNoticeMessage(
          'Firebase 콘솔에서 Google 로그인이 아직 켜지지 않았습니다. Authentication → Sign-in method → Google 사용 설정 후 저장해 주세요.'
        )
        return
      }
      if (code === 'auth/popup-blocked') {
        setNoticeMessage(
          '브라우저가 로그인 팝업 창을 차단했습니다. 주소창 오른쪽의 팝업 차단을 허용한 뒤 다시 시도해 주세요.'
        )
        return
      }
      setNoticeMessage(
        `로그인 중 문제가 발생했습니다. (${code || '원인 미상'})`
      )
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    setNoticeMessage('로그아웃되었습니다.')
  }

  // 초기 샘플 데이터를 Firestore에 한 번에 채우기 (관리자 전용)
  const handleSeedSampleData = async () => {
    if (!isAdmin || isSeeding) return

    setIsSeeding(true)
    try {
      const batch = writeBatch(db)
      let addedCount = 0

      if (materials.length === 0) {
        SAMPLE_MATERIALS.forEach((item) => {
          const docRef = doc(collection(db, 'materials'))
          batch.set(docRef, {
            title: item.title,
            category: item.category,
            source: item.source,
            summary: item.summary,
            tags: item.tags,
            externalUrl: item.externalUrl,
            linkLabel: item.linkLabel,
            createdAt: Timestamp.fromDate(new Date(`${item.dateString}T09:00:00Z`)),
          })
          addedCount += 1
        })
      }

      if (ideas.length === 0) {
        SAMPLE_IDEAS.forEach((item) => {
          const docRef = doc(collection(db, 'ideas'))
          const timestamp = Timestamp.fromDate(new Date(`${item.dateString}T09:00:00Z`))
          batch.set(docRef, {
            title: item.title,
            content: item.content,
            category: item.category,
            status: item.status,
            targetAudience: item.targetAudience,
            tags: item.tags,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
          addedCount += 1
        })
      }

      if (addedCount > 0) {
        await batch.commit()
        setNoticeMessage('초기 한문학 샘플 데이터가 Firestore에 저장되었습니다.')
      }
    } catch {
      setNoticeMessage('샘플 데이터 저장에 실패했습니다. Firestore 보안 규칙을 확인해 주세요.')
    } finally {
      setIsSeeding(false)
    }
  }

  // 연구 자료(materials) CRUD
  const handleAddMaterial = async (payload) => {
    await addDoc(collection(db, 'materials'), {
      ...payload,
      createdAt: serverTimestamp(),
    })
    setNoticeMessage('새 연구 자료가 저장되었습니다.')
  }

  const handleUpdateMaterial = async (id, payload) => {
    await updateDoc(doc(db, 'materials', id), payload)
    setNoticeMessage('연구 자료 수정 내용이 저장되었습니다.')
  }

  const handleDeleteMaterial = async (id) => {
    await deleteDoc(doc(db, 'materials', id))
    setNoticeMessage('연구 자료가 삭제되었습니다.')
  }

  // 콘텐츠 아이디어·초고(ideas) CRUD
  const handleAddIdea = async (payload) => {
    await addDoc(collection(db, 'ideas'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    setNoticeMessage('새 아이디어·초고가 저장되었습니다.')
  }

  const handleUpdateIdea = async (id, payload) => {
    await updateDoc(doc(db, 'ideas', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
    setNoticeMessage('아이디어·초고 수정 내용이 저장되었습니다.')
  }

  const handleDeleteIdea = async (id) => {
    await deleteDoc(doc(db, 'ideas', id))
    setNoticeMessage('아이디어·초고가 삭제되었습니다.')
  }

  const showSeedBanner =
    isAdmin &&
    !materialsLoading &&
    !ideasLoading &&
    (materials.length === 0 || ideas.length === 0)

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1220] text-[#E6ECF5]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        researchCount={materials.length}
        ideaCount={ideas.length}
      />

      {/* 작업 완료 토스트 알림 */}
      {noticeMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-40 rounded-xl border border-[#D4A853]/40 bg-[#152238] px-4 py-3 text-sm font-medium text-[#F8FAFC] shadow-xl"
        >
          {noticeMessage}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        {/* Firestore 연결/권한 오류 안내 배너 */}
        {dbError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-[#F87171]/35 bg-[#7F1D1D]/25 px-4 py-3.5 text-sm text-[#FCA5A5]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{dbError}</p>
          </div>
        )}

        {/* 관리자 첫 접속 시 샘플 데이터 채우기 안내 배너 */}
        {showSeedBanner && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#34D399]/30 bg-[#10B981]/10 px-5 py-4">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]" />
              <div>
                <p className="text-sm font-bold text-[#ECFDF5]">
                  비어 있는 아카이브에 초기 샘플 데이터를 채울 수 있습니다
                </p>
                <p className="mt-0.5 text-xs text-[#A7F3D0]/85">
                  버튼을 한 번 누르면 한문학 논문·번역·강연 자료와 콘텐츠 아이디어 샘플이 Firestore에 저장됩니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={isSeeding}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#052E16] shadow-xs transition hover:bg-[#34D399] disabled:opacity-60 cursor-pointer"
            >
              <Database className="h-4 w-4" />
              <span>{isSeeding ? '채우는 중...' : '샘플 데이터 채우기'}</span>
            </button>
          </div>
        )}

        {activeTab === 'research' ? (
          <ResearchSection
            items={materials}
            isLoading={materialsLoading}
            isAdmin={isAdmin}
            searchQuery={searchQuery}
            onResetSearch={() => setSearchQuery('')}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
          />
        ) : (
          <IdeaSection
            ideas={ideas}
            isLoading={ideasLoading}
            isAdmin={isAdmin}
            searchQuery={searchQuery}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
          />
        )}
      </main>

      <footer className="border-t border-[#1E2B45] bg-[#0F172A] py-6 text-center text-xs text-[#94A3B8]">
        <p className="font-serif-kr font-medium text-[#CBD5E1]">
          한문학 연구 아카이브 · 漢文學 研究 아카이브
        </p>
        <p className="mt-1">
          고전 연구 기록과 교육·대중 콘텐츠 기획을 위한 개인 학술 서재
        </p>
      </footer>
    </div>
  )
}
