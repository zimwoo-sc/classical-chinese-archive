import { useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, KeyRound, ShieldCheck, Trash2, X } from 'lucide-react'
import { getStoredGeminiKey, removeGeminiKey, saveGeminiKey } from '../services/gemini'

// 관리자 전용 Gemini API 키 설정 창: 키는 이 브라우저의 localStorage에만 저장된다
export default function ApiKeyModal({ isOpen, onClose, onKeyChange }) {
  const [keyInput, setKeyInput] = useState('')
  const [hasSavedKey, setHasSavedKey] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [message, setMessage] = useState('')

  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // 창이 열릴 때만 저장된 키를 다시 읽는다 (부모가 다시 그려져도 입력 중인 값은 유지)
  useEffect(() => {
    if (!isOpen) return undefined
    const saved = getStoredGeminiKey()
    setKeyInput(saved)
    setHasSavedKey(Boolean(saved))
    setShowKey(false)
    setMessage('')
    const onEsc = (e) => e.key === 'Escape' && onCloseRef.current()
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isOpen])

  if (!isOpen) return null

  const handleSave = (e) => {
    e.preventDefault()
    const trimmed = keyInput.trim()
    if (!trimmed) {
      setMessage('API 키를 붙여 넣은 뒤 저장해 주세요.')
      return
    }
    saveGeminiKey(trimmed)
    setHasSavedKey(true)
    setMessage('저장했습니다. 이제 [AI로 생성하기]를 사용할 수 있습니다.')
    onKeyChange?.(true)
  }

  const handleRemove = () => {
    removeGeminiKey()
    setKeyInput('')
    setHasSavedKey(false)
    setMessage('이 브라우저에서 API 키를 삭제했습니다.')
    onKeyChange?.(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/40 px-4"
      onClick={onClose}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-key-modal-title"
        onSubmit={handleSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-[#D8E2EE] bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
          <h2
            id="api-key-modal-title"
            className="font-serif-kr inline-flex items-center gap-2 text-base font-bold text-[#0F172A]"
          >
            <KeyRound className="h-5 w-5 text-[#1E3A5F]" />
            Gemini API 키 설정
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정 창 닫기"
            className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <label htmlFor="gemini-api-key" className="mt-4 block text-xs font-semibold text-[#334155]">
          내 Gemini API 키 {hasSavedKey && <span className="text-[#0F766E]">· 저장됨</span>}
        </label>
        <div className="mt-1.5 flex gap-2">
          <input
            id="gemini-api-key"
            type={showKey ? 'text' : 'password'}
            autoComplete="off"
            spellCheck={false}
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Google AI Studio에서 복사한 키를 붙여 넣으세요"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 font-mono text-sm text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#1E3A5F]/15 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowKey((v) => !v)}
            aria-label={showKey ? '키 가리기' : '키 보기'}
            className="shrink-0 rounded-lg border border-[#CBD5E1] px-2.5 text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
          >
            {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>

        <p className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-[#1E3A5F]/15 bg-[#EBF2FA] px-3 py-2 text-xs leading-relaxed text-[#162B4D]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1E3A5F]" />
          이 키는 내 컴퓨터 브라우저에만 안전하게 저장되며, 외부나 서버에 올라가지 않습니다.
        </p>
        <p className="mt-2 text-xs text-[#64748B]">
          키는 AI 생성을 요청할 때 Google Gemini에만 직접 전달됩니다. 공용 컴퓨터에서는 사용 후 [키 삭제]를 눌러 주세요.
        </p>

        {message && (
          <p role="status" className="mt-3 text-sm font-medium text-[#1E3A5F]">
            {message}
          </p>
        )}

        <div className="mt-5 flex flex-wrap justify-between gap-2.5">
          <button
            type="button"
            onClick={handleRemove}
            disabled={!hasSavedKey}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-sm font-medium text-[#B91C1C] transition hover:bg-[#FEE2E2] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="h-4 w-4" />
            키 삭제
          </button>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition hover:bg-[#F1F5F9] cursor-pointer"
            >
              닫기
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#1E3A5F] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#152A47] cursor-pointer"
            >
              저장
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
