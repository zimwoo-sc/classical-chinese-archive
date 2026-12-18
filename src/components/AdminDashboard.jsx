import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react'
import { formatDateValue } from '../data/sampleData'

// 관리자 전용 보고·승인 제어실 및 허용 동료 연구자 관리 대시보드 (라이트 + 네이비 테마)
export default function AdminDashboard({
  materials,
  contributors,
  onApproveMaterial,
  onRejectMaterial,
  onDeleteMaterial,
  onAddContributor,
  onRemoveContributor,
}) {
  const [reviewNotes, setReviewNotes] = useState({})
  const [showRejected, setShowRejected] = useState(false)
  const [confirmDeleteMatId, setConfirmDeleteMatId] = useState(null)

  const [newEmail, setNewEmail] = useState('')
  const [newName, setNewName] = useState('')
  const [contribError, setContribError] = useState('')
  const [isAddingContrib, setIsAddingContrib] = useState(false)
  const [confirmRemoveEmail, setConfirmRemoveEmail] = useState(null)

  const approvedMaterials = materials.filter(
    (m) => (m.status || 'approved') === 'approved'
  )
  const pendingMaterials = materials.filter((m) => m.status === 'pending')
  const rejectedMaterials = materials.filter((m) => m.status === 'rejected')

  const displayedReviewList = showRejected ? rejectedMaterials : pendingMaterials

  const handleAddContributorSubmit = async (e) => {
    e.preventDefault()
    const trimmedEmail = newEmail.trim().toLowerCase()
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setContribError('올바른 구글 이메일 주소를 입력해 주세요.')
      return
    }
    setContribError('')
    setIsAddingContrib(true)
    try {
      await onAddContributor(trimmedEmail, newName.trim())
      setNewEmail('')
      setNewName('')
    } catch {
      setContribError('동료 등록 중 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.')
    } finally {
      setIsAddingContrib(false)
    }
  }

  return (
    <section aria-label="관리자 보고 및 제어실" className="space-y-6">
      {/* 상단 현황 요약 카드 4개 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#D8E2EE] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">전체 공개 연구성과</p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E3A5F]">
            {approvedMaterials.length}건
          </p>
        </div>

        <div className="rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-4 shadow-xs">
          <p className="text-xs font-semibold text-[#92400E]">승인 대기 보고</p>
          <p className="mt-1.5 text-2xl font-bold text-[#B45309]">
            {pendingMaterials.length}건
          </p>
        </div>

        <div className="rounded-xl border border-[#D8E2EE] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">보완 요청(반려)</p>
          <p className="mt-1.5 text-2xl font-bold text-[#B91C1C]">
            {rejectedMaterials.length}건
          </p>
        </div>

        <div className="rounded-xl border border-[#D8E2EE] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">허용된 동료 연구자</p>
          <p className="mt-1.5 text-2xl font-bold text-[#1E40AF]">
            {contributors.length}명
          </p>
        </div>
      </div>

      {/* 1. 동료 업로드 보고 & 승인 제어 영역 */}
      <div className="rounded-xl border border-[#D8E2EE] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="font-serif-kr flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <Clock className="h-5 w-5 text-[#D97706]" />
              <span>동료 연구성과 보고 및 승인 대기열</span>
            </h2>
            <p className="mt-0.5 text-sm text-[#475569]">
              허용된 동료가 새로 올린 자료를 검토한 뒤 전체 공개(승인) 또는 보완 요청(반려)을 결정할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRejected(false)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                !showRejected
                  ? 'bg-[#1E3A5F] text-white'
                  : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
              }`}
            >
              승인 대기 ({pendingMaterials.length})
            </button>
            <button
              type="button"
              onClick={() => setShowRejected(true)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                showRejected
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#F1F5F9] text-[#334155] hover:bg-[#E2E8F0]'
              }`}
            >
              보완 요청 ({rejectedMaterials.length})
            </button>
          </div>
        </div>

        {displayedReviewList.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#64748B]">
            {showRejected
              ? '보완 요청(반려) 상태로 남아 있는 자료가 없습니다.'
              : '현재 승인을 기다리는 새로운 보고 자료가 없습니다.'}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {displayedReviewList.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#475569]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#EBF2FA] px-2.5 py-0.5 font-semibold text-[#1E3A5F]">
                      {item.category || '논문'}
                    </span>
                    <span>
                      {item.countryOrRegion || '한국'} · {item.language || '한국어'}
                    </span>
                    {item.publicationYear && <span>· {item.publicationYear}년</span>}
                  </div>
                  <span>
                    제출자: <strong className="text-[#0F172A]">{item.submittedByEmail || '미상'}</strong> ({formatDateValue(item.createdAt)})
                  </span>
                </div>

                <h3 className="font-serif-kr mt-2.5 text-base font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                {(item.author || item.source) && (
                  <p className="mt-1 text-xs text-[#475569]">
                    저자: {item.author || '-'} {item.source ? `· 출처: ${item.source}` : ''}
                  </p>
                )}
                <p className="mt-2.5 text-sm leading-relaxed text-[#334155]">
                  {item.summary}
                </p>

                {item.excerptText && (
                  <p className="mt-2 rounded-lg border-l-4 border-[#1E3A5F] bg-white px-3 py-2 text-xs text-[#334155]">
                    발췌문: {item.excerptText}
                  </p>
                )}

                {item.externalUrl && (
                  <div className="mt-3">
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] hover:underline"
                    >
                      <span>첨부 외부 링크 확인 ({item.externalUrl})</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}

                {/* 검토 메모 입력 및 승인/반려/삭제 제어 버튼 */}
                <div className="mt-4 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <input
                    type="text"
                    value={reviewNotes[item.id] ?? item.reviewNote ?? ''}
                    onChange={(e) =>
                      setReviewNotes((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    placeholder="보완 요청(반려) 시 전달할 메모 (선택 입력)"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-1.5 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none sm:max-w-sm"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onApproveMaterial(item.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A5F] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#152A47] cursor-pointer"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>승인하여 전체 공개</span>
                    </button>

                    {!showRejected && (
                      <button
                        type="button"
                        onClick={() =>
                          onRejectMaterial(item.id, reviewNotes[item.id] || '')
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F59E0B]/50 bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#B45309] transition hover:bg-[#FEF3C7] cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>보완 요청</span>
                      </button>
                    )}

                    {confirmDeleteMatId === item.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteMaterial(item.id)
                            setConfirmDeleteMatId(null)
                          }}
                          className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                        >
                          삭제 확인
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteMatId(null)}
                          className="rounded-lg border border-[#CBD5E1] px-2.5 py-1.5 text-xs text-[#334155] cursor-pointer"
                        >
                          취소
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteMatId(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs font-medium text-[#B91C1C] transition hover:bg-[#FEE2E2] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>삭제</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* 2. 허용된 동료 연구자 이메일 관리 영역 */}
      <div className="rounded-xl border border-[#D8E2EE] bg-white p-6 shadow-xs">
        <div className="border-b border-[#E2E8F0] pb-4">
          <h2 className="font-serif-kr flex items-center gap-2 text-lg font-bold text-[#0F172A]">
            <Users className="h-5 w-5 text-[#1E3A5F]" />
            <span>공용 DB 업로드 허용 동료 관리</span>
          </h2>
          <p className="mt-0.5 text-sm text-[#475569]">
            여기에 구글 이메일을 등록한 동료 연구자만 ‘새 연구성과 업로드’ 기능을 사용할 수 있습니다. (일반 로그인 회원은 열람만 가능합니다.)
          </p>
        </div>

        <form
          onSubmit={handleAddContributorSubmit}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="contrib-email"
              className="block text-xs font-semibold text-[#334155]"
            >
              동료 구글 이메일 주소 <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="contrib-email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="colleague@gmail.com"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <div className="sm:w-64">
            <label
              htmlFor="contrib-name"
              className="block text-xs font-semibold text-[#334155]"
            >
              연구자 성함 · 소속 (선택)
            </label>
            <input
              id="contrib-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="예: 김야담 (OO대)"
              className="mt-1.5 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isAddingContrib}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1E3A5F] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#152A47] disabled:opacity-60 cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>{isAddingContrib ? '등록 중...' : '동료 추가'}</span>
          </button>
        </form>

        {contribError && (
          <p className="mt-3 text-xs font-medium text-[#B91C1C]">{contribError}</p>
        )}

        <div className="mt-5 space-y-2.5">
          {contributors.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-4 py-6 text-center text-xs text-[#64748B]">
              아직 등록된 동료 연구자가 없습니다. 공동 연구자의 구글 이메일을 추가해 주세요.
            </p>
          ) : (
            contributors.map((person) => (
              <div
                key={person.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E3A5F]" />
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {person.name || '동료 연구자'}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs text-[#475569]">
                      <Mail className="h-3 w-3" />
                      {person.email}
                    </p>
                  </div>
                </div>

                {confirmRemoveEmail === person.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        await onRemoveContributor(person.id)
                        setConfirmRemoveEmail(null)
                      }}
                      className="rounded-lg bg-[#DC2626] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      해제 확인
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveEmail(null)}
                      className="rounded-lg border border-[#CBD5E1] px-2.5 py-1 text-xs text-[#334155] cursor-pointer"
                    >
                      취소
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmRemoveEmail(person.id)}
                    className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1 text-xs font-medium text-[#B91C1C] transition hover:bg-[#FEE2E2] cursor-pointer"
                  >
                    업로드 권한 해제
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}
