import { useEffect, useMemo, useRef, useState } from 'react'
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
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { AlertCircle, BookPlus, Database } from 'lucide-react'
import Header from './components/Header'
import ResearchSection from './components/ResearchSection'
import IdeaSection from './components/IdeaSection'
import AdminDashboard from './components/AdminDashboard'
import ApiKeyModal from './components/ApiKeyModal'
import { getStoredGeminiKey } from './services/gemini'
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase'
import {
  SAMPLE_IDEAS,
  SAMPLE_MATERIALS,
  VERIFIED_KOREAN_YADAM_PAPERS,
  getTimestampMillis,
} from './data/sampleData'

// 검증 논문 데이터를 고칠 때마다 이 값을 올리면, 옛 버전으로 저장된 문서를 동기화 버튼이 교정한다
const VERIFIED_PAPERS_REVISION = '2026-12-18-kci'
const VERIFIED_PAPER_FIELDS = [
  'title',
  'category',
  'author',
  'countryOrRegion',
  'language',
  'publicationYear',
  'source',
  'summary',
  'tags',
  'externalUrl',
  'linkLabel',
]

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [searchQuery, setSearchQuery] = useState('')

  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [contributors, setContributors] = useState([])
  const [isContributor, setIsContributor] = useState(false)

  const [approvedMaterials, setApprovedMaterials] = useState([])
  const [myMaterials, setMyMaterials] = useState([])
  const [allAdminMaterials, setAllAdminMaterials] = useState([])
  const [materialsLoading, setMaterialsLoading] = useState(true)

  const [ideas, setIdeas] = useState([])
  const [ideasLoading, setIdeasLoading] = useState(true)

  const [dbError, setDbError] = useState('')
  const [isSeeding, setIsSeeding] = useState(false)
  const [isSyncingPapers, setIsSyncingPapers] = useState(false)
  const [noticeMessage, setNoticeMessage] = useState('')
  const patchedLegacyRef = useRef(false)
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false)
  const [hasGeminiKey, setHasGeminiKey] = useState(() => Boolean(getStoredGeminiKey()))

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  )

  useEffect(() => {
    if (!noticeMessage) return undefined
    const timer = setTimeout(() => setNoticeMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [noticeMessage])

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (!authLoading && !isAdmin && activeTab === 'admin') {
      setActiveTab('research')
    }
  }, [authLoading, isAdmin, activeTab])

  // 허용된 동료 목록 실시간 확인
  useEffect(() => {
    if (!user?.email) {
      setContributors([])
      setIsContributor(false)
      return undefined
    }

    if (isAdmin) {
      const unsubscribe = onSnapshot(
        collection(db, 'contributors'),
        (snapshot) => {
          const list = snapshot.docs.map((d) => ({
            id: d.id,
            ...d.data(),
          }))
          setContributors(list)
          setIsContributor(true)
        },
        () => {
          setContributors([])
        }
      )
      return () => unsubscribe()
    }

    const emailKey = user.email.toLowerCase()
    const unsubscribe = onSnapshot(
      doc(db, 'contributors', emailKey),
      (snapshot) => {
        setIsContributor(snapshot.exists())
      },
      () => {
        setIsContributor(false)
      }
    )
    return () => unsubscribe()
  }, [user, isAdmin])

  // Firestore materials(야담 연구성과) 실시간 구독
  useEffect(() => {
    if (isAdmin) {
      const unsubscribe = onSnapshot(
        collection(db, 'materials'),
        (snapshot) => {
          const list = snapshot.docs.map((itemDoc) => ({
            id: itemDoc.id,
            ...itemDoc.data(),
          }))
          setAllAdminMaterials(list)
          setMaterialsLoading(false)
          setDbError('')

          if (!patchedLegacyRef.current) {
            const legacyDocs = snapshot.docs.filter((d) => !d.data().status)
            if (legacyDocs.length > 0) {
              patchedLegacyRef.current = true
              const batch = writeBatch(db)
              legacyDocs.forEach((d) => {
                batch.update(doc(db, 'materials', d.id), {
                  status: 'approved',
                  countryOrRegion: d.data().countryOrRegion || '한국',
                  language: d.data().language || '한국어',
                })
              })
              batch.commit().catch(() => {})
            }
          }
        },
        () => {
          setMaterialsLoading(false)
          setDbError(
            '연구성과 DB를 불러오지 못했습니다. Firestore 보안 규칙을 최신 버전으로 게시해 주세요.'
          )
        }
      )
      return () => unsubscribe()
    }

    const approvedQuery = query(
      collection(db, 'materials'),
      where('status', '==', 'approved')
    )
    const unsubscribeApproved = onSnapshot(
      approvedQuery,
      (snapshot) => {
        const list = snapshot.docs.map((itemDoc) => ({
          id: itemDoc.id,
          ...itemDoc.data(),
        }))
        setApprovedMaterials(list)
        setMaterialsLoading(false)
        setDbError('')
      },
      () => {
        setMaterialsLoading(false)
        setDbError(
          '연구성과 DB를 불러오지 못했습니다. Firestore 보안 규칙을 최신 버전으로 게시해 주세요.'
        )
      }
    )

    let unsubscribeMine = () => {}
    if (user?.email) {
      const mineQuery = query(
        collection(db, 'materials'),
        where('submittedByEmail', '==', user.email)
      )
      unsubscribeMine = onSnapshot(
        mineQuery,
        (snapshot) => {
          const list = snapshot.docs.map((itemDoc) => ({
            id: itemDoc.id,
            ...itemDoc.data(),
          }))
          setMyMaterials(list)
        },
        () => {
          setMyMaterials([])
        }
      )
    } else {
      setMyMaterials([])
    }

    return () => {
      unsubscribeApproved()
      unsubscribeMine()
    }
  }, [isAdmin, user])

  const materials = useMemo(() => {
    const sourceMap = new Map()
    const baseList = isAdmin ? allAdminMaterials : [...approvedMaterials, ...myMaterials]

    baseList.forEach((item) => {
      sourceMap.set(item.id, item)
    })

    return Array.from(sourceMap.values()).sort(
      (a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt)
    )
  }, [isAdmin, allAdminMaterials, approvedMaterials, myMaterials])

  const approvedCount = useMemo(
    () => materials.filter((m) => (m.status || 'approved') === 'approved').length,
    [materials]
  )
  const pendingCount = useMemo(
    () => materials.filter((m) => m.status === 'pending').length,
    [materials]
  )

  // '최근 10년 검증 한국 야담 논문' 중 DB에 없는 논문(추가)과 서지가 옛 버전인 논문(교정)
  const { missingVerifiedPapers, outdatedVerifiedPapers } = useMemo(() => {
    const norm = (t) => (t || '').trim().toLowerCase()
    const byTitle = new Map(materials.map((m) => [norm(m.title), m]))
    const missing = []
    const outdated = []
    VERIFIED_KOREAN_YADAM_PAPERS.forEach((paper) => {
      const existing = [paper.title, ...(paper.legacyTitles || [])]
        .map((t) => byTitle.get(norm(t)))
        .find(Boolean)
      if (!existing) {
        missing.push(paper)
        return
      }
      if (existing.verifiedRevision !== VERIFIED_PAPERS_REVISION) {
        outdated.push({ id: existing.id, paper })
      }
    })
    return { missingVerifiedPapers: missing, outdatedVerifiedPapers: outdated }
  }, [materials])
  const verifiedPaperChangeCount =
    missingVerifiedPapers.length + outdatedVerifiedPapers.length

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
      },
      () => {
        setIdeasLoading(false)
      }
    )
    return () => unsubscribe()
  }, [])

  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const signedInEmail = result.user?.email || ''
      if (signedInEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setNoticeMessage('관리자 계정으로 로그인되었습니다. 모든 자료 승인 및 제어 권한이 활성화되었습니다.')
      } else {
        setNoticeMessage(`${signedInEmail} 계정으로 로그인되었습니다.`)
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
      setNoticeMessage(`로그인 중 문제가 발생했습니다. (${code || '원인 미상'})`)
    }
  }

  const handleLogout = async () => {
    await signOut(auth)
    setNoticeMessage('로그아웃되었습니다.')
  }

  // 비어 있는 컬렉션에 초기 샘플 채우기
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
            author: item.author,
            countryOrRegion: item.countryOrRegion,
            language: item.language,
            publicationYear: item.publicationYear,
            source: item.source,
            summary: item.summary,
            excerptText: item.excerptText,
            tags: item.tags,
            externalUrl: item.externalUrl,
            linkLabel: item.linkLabel,
            status: 'approved',
            submittedByEmail: user.email,
            submittedByName: user.displayName || '관리자',
            createdAt: Timestamp.fromDate(new Date(`${item.dateString}T09:00:00Z`)),
            updatedAt: Timestamp.fromDate(new Date(`${item.dateString}T09:00:00Z`)),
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
        setNoticeMessage('초기 야담 아카이브 데이터가 Firestore에 저장되었습니다.')
      }
    } catch {
      setNoticeMessage('샘플 데이터 저장에 실패했습니다. Firestore 보안 규칙을 확인해 주세요.')
    } finally {
      setIsSeeding(false)
    }
  }

  // 최근 10년 KCI 검증 한국 야담 논문 9편: 없는 논문은 추가, 옛 서지로 저장된 논문은 교정
  const handleSyncVerifiedPapers = async () => {
    if (!isAdmin || isSyncingPapers || verifiedPaperChangeCount === 0) return

    setIsSyncingPapers(true)
    try {
      const batch = writeBatch(db)
      outdatedVerifiedPapers.forEach(({ id, paper }) => {
        const patch = Object.fromEntries(VERIFIED_PAPER_FIELDS.map((key) => [key, paper[key]]))
        batch.update(doc(db, 'materials', id), {
          ...patch,
          verifiedRevision: VERIFIED_PAPERS_REVISION,
          createdAt: Timestamp.fromDate(new Date(`${paper.dateString}T09:00:00Z`)),
          updatedAt: serverTimestamp(),
        })
      })
      missingVerifiedPapers.forEach((paper) => {
        const docRef = doc(collection(db, 'materials'))
        batch.set(docRef, {
          title: paper.title,
          category: paper.category,
          author: paper.author,
          countryOrRegion: paper.countryOrRegion,
          language: paper.language,
          publicationYear: paper.publicationYear,
          source: paper.source,
          summary: paper.summary,
          excerptText: paper.excerptText,
          tags: paper.tags,
          externalUrl: paper.externalUrl,
          linkLabel: paper.linkLabel,
          verifiedRevision: VERIFIED_PAPERS_REVISION,
          status: 'approved',
          submittedByEmail: user.email,
          submittedByName: user.displayName || '관리자',
          createdAt: Timestamp.fromDate(new Date(`${paper.dateString}T09:00:00Z`)),
          updatedAt: Timestamp.fromDate(new Date(`${paper.dateString}T09:00:00Z`)),
        })
      })
      await batch.commit()
      setNoticeMessage(
        `최근 10년 검증 한국 야담 논문을 반영했습니다. (추가 ${missingVerifiedPapers.length}편, 서지 교정 ${outdatedVerifiedPapers.length}편)`
      )
    } catch {
      setNoticeMessage('논문 추가 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSyncingPapers(false)
    }
  }

  const handleAddMaterial = async (payload) => {
    const nextStatus = isAdmin ? 'approved' : 'pending'
    await addDoc(collection(db, 'materials'), {
      ...payload,
      status: nextStatus,
      submittedByEmail: user?.email || '',
      submittedByName: user?.displayName || user?.email || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })

    if (isAdmin) {
      setNoticeMessage('새 연구성과가 즉시 공개 등록되었습니다.')
    } else {
      setNoticeMessage('연구성과가 ‘승인 대기’ 상태로 관리자에게 보고되었습니다. 승인 후 전체 공개됩니다.')
    }
  }

  const handleUpdateMaterial = async (id, payload) => {
    await updateDoc(doc(db, 'materials', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
    setNoticeMessage('연구성과 수정 내용이 저장되었습니다.')
  }

  const handleDeleteMaterial = async (id) => {
    await deleteDoc(doc(db, 'materials', id))
    setNoticeMessage('연구성과가 삭제되었습니다.')
  }

  const handleApproveMaterial = async (id) => {
    await updateDoc(doc(db, 'materials', id), {
      status: 'approved',
      reviewNote: '',
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    setNoticeMessage('선택한 연구성과를 승인하여 전체 공개했습니다.')
  }

  const handleRejectMaterial = async (id, reviewNote) => {
    await updateDoc(doc(db, 'materials', id), {
      status: 'rejected',
      reviewNote: reviewNote.trim() || '보완 후 다시 제출해 주세요.',
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    setNoticeMessage('해당 자료를 보완 요청(반려) 상태로 전환했습니다.')
  }

  const handleAddContributor = async (email, name) => {
    const emailKey = email.trim().toLowerCase()
    await setDoc(doc(db, 'contributors', emailKey), {
      email: emailKey,
      name: name || '동료 연구자',
      addedBy: user?.email || ADMIN_EMAIL,
      addedAt: serverTimestamp(),
    })
    setNoticeMessage(`${emailKey} 계정에 공용 DB 업로드 권한을 부여했습니다.`)
  }

  const handleRemoveContributor = async (emailKey) => {
    await deleteDoc(doc(db, 'contributors', emailKey))
    setNoticeMessage(`${emailKey} 계정의 업로드 권한을 해제했습니다.`)
  }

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

  // AI 생성 패널의 참고 자료 드롭다운: 승인된 연구 자료만
  const approvedReferenceMaterials = materials.filter(
    (m) => (m.status || 'approved') === 'approved'
  )

  const showSeedBanner =
    isAdmin &&
    !materialsLoading &&
    !ideasLoading &&
    (materials.length === 0 || ideas.length === 0)

  const showSyncPapersBanner =
    isAdmin &&
    !materialsLoading &&
    !showSeedBanner &&
    verifiedPaperChangeCount > 0

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-[#0F172A]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        user={user}
        isAdmin={isAdmin}
        isContributor={isContributor}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        researchCount={approvedCount}
        ideaCount={ideas.length}
        hasGeminiKey={hasGeminiKey}
        onOpenApiKey={() => setIsApiKeyModalOpen(true)}
        pendingCount={pendingCount}
      />

      {noticeMessage && (
        <div
          role="status"
          className="fixed right-5 bottom-5 z-40 max-w-md rounded-xl border border-[#2B4C7E] bg-[#162B4D] px-4 py-3 text-sm font-medium text-white shadow-xl"
        >
          {noticeMessage}
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        {dbError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>{dbError}</p>
          </div>
        )}

        {showSeedBanner && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E3A5F]/25 bg-[#EBF2FA] px-5 py-4">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A5F]" />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  비어 있는 아카이브에 ‘최근 10년 한국 야담 논문 및 초기 데이터’를 채울 수 있습니다
                </p>
                <p className="mt-0.5 text-xs text-[#334155]">
                  KCI 등재 학술지에서 검증된 야담 논문 9편과 디지털 아카이브·초고 샘플이 Firestore에 즉시 저장됩니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSeedSampleData}
              disabled={isSeeding}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#152A47] disabled:opacity-60 cursor-pointer"
            >
              <Database className="h-4 w-4" />
              <span>{isSeeding ? '채우는 중...' : '샘플 데이터 채우기'}</span>
            </button>
          </div>
        )}

        {showSyncPapersBanner && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1E3A5F]/25 bg-[#EBF2FA] px-5 py-4">
            <div className="flex items-start gap-3">
              <BookPlus className="mt-0.5 h-5 w-5 shrink-0 text-[#1E3A5F]" />
              <div>
                <p className="text-sm font-bold text-[#0F172A]">
                  {missingVerifiedPapers.length > 0
                    ? `최근 10년 한국 야담 학술논문(KCI 검증) ${missingVerifiedPapers.length}편을 바로 추가할 수 있습니다`
                    : `저장된 야담 논문 ${outdatedVerifiedPapers.length}편의 서지 정보를 KCI 기준으로 교정할 수 있습니다`}
                </p>
                <p className="mt-0.5 text-xs text-[#334155]">
                  2017~2025년 발표된 『청구야담』·『동야휘집』·『어우야담』 KCI 등재 논문을 중복 없이 등록하고, 예전에 저장된 저자·권호·발행연월 오류를 바로잡습니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSyncVerifiedPapers}
              disabled={isSyncingPapers}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#152A47] disabled:opacity-60 cursor-pointer"
            >
              <BookPlus className="h-4 w-4" />
              <span>
                {isSyncingPapers
                  ? '반영 중...'
                  : `국내 야담 논문 ${verifiedPaperChangeCount}편 반영하기`}
              </span>
            </button>
          </div>
        )}

        {activeTab === 'research' && (
          <ResearchSection
            items={materials}
            isLoading={materialsLoading}
            user={user}
            isAdmin={isAdmin}
            isContributor={isContributor}
            searchQuery={searchQuery}
            onResetSearch={() => setSearchQuery('')}
            onAddMaterial={handleAddMaterial}
            onUpdateMaterial={handleUpdateMaterial}
            onDeleteMaterial={handleDeleteMaterial}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeaSection
            ideas={ideas}
            isLoading={ideasLoading}
            isAdmin={isAdmin}
            searchQuery={searchQuery}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            referenceMaterials={approvedReferenceMaterials}
            hasGeminiKey={hasGeminiKey}
            onOpenApiKey={() => setIsApiKeyModalOpen(true)}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <AdminDashboard
            materials={materials}
            contributors={contributors}
            onApproveMaterial={handleApproveMaterial}
            onRejectMaterial={handleRejectMaterial}
            onDeleteMaterial={handleDeleteMaterial}
            onAddContributor={handleAddContributor}
            onRemoveContributor={handleRemoveContributor}
          />
        )}
      </main>

      {isAdmin && (
        <ApiKeyModal
          isOpen={isApiKeyModalOpen}
          onClose={() => setIsApiKeyModalOpen(false)}
          onKeyChange={setHasGeminiKey}
        />
      )}

      <footer className="border-t border-[#D8E2EE] bg-white py-6 text-center text-xs text-[#475569]">
        <p className="font-serif-kr font-semibold text-[#1E3A5F]">
          조선후기 야담 문학 연구 아카이브 · 朝鮮後期 野談文學 研究 아카이브
        </p>
        <p className="mt-1">
          한국과 세계의 야담 학술 성과를 집대성하는 공동 연구 플랫폼
        </p>
      </footer>
    </div>
  )
}
