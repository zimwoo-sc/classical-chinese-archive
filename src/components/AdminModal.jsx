import { Lock, X } from 'lucide-react'

// 관리자 로그인 자리표시자 모달 (다음 단계에서 실제 인증 연동 예정)
export default function AdminModal({ isOpen, onClose }) {
  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[#DFD5C0] bg-[#FCFBF7] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FBF2F0] text-[#7A271B]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="admin-modal-title"
                className="font-serif-kr text-lg font-bold text-[#1F1C18]"
              >
                관리자 로그인 안내
              </h2>
              <p className="text-xs text-[#7B7164]">다음 단계 연동 예정 기능</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="창 닫기"
            className="rounded-lg p-1 text-[#7D7366] hover:bg-[#EFE9DB] hover:text-[#23201C] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 rounded-xl border border-[#EAE2D0] bg-white p-4 text-sm leading-relaxed text-[#4E463C]">
          <p>
            현재 버전은 샘플 데이터로 화면과 기능을 미리 확인하는{' '}
            <strong className="text-[#1F1C18]">1단계 아카이브 웹사이트</strong>입니다.
          </p>
          <p>
            다음 단계에서 관리자 인증과 데이터베이스가 연결되면, 연구 자료의 직접
            등록과 아이디어·초고의 영구 저장 기능을 사용하실 수 있습니다.
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#7A271B] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#611D14] cursor-pointer"
          >
            확인했습니다
          </button>
        </div>
      </div>
    </div>
  )
}
