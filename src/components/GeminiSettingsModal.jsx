import { useState } from 'react';
import {
  KeyRound,
  X,
  Eye,
  EyeOff,
  Save,
  Trash2,
  ExternalLink,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

export default function GeminiSettingsModal({
  isOpen,
  onClose,
  savedApiKey,
  onSaveKey,
  onClearKey,
}) {
  const [inputKey, setInputKey] = useState(savedApiKey || '');
  const [showKey, setShowKey] = useState(false);
  const [notice, setNotice] = useState('');

  if (!isOpen) return null;

  const isConfigured = Boolean(savedApiKey);

  const handleSave = (e) => {
    e.preventDefault();
    if (!inputKey.trim()) return;
    onSaveKey(inputKey.trim());
    setNotice('브라우저에 API 키가 안전하게 저장되었습니다.');
  };

  const handleClear = () => {
    onClearKey();
    setInputKey('');
    setNotice('저장된 API 키를 삭제했습니다.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Gemini API 키 설정 (관리자 전용)
              </h3>
              <p className="text-xs text-slate-500">
                사용 모델: <span className="font-semibold">gemini-3.5-flash-lite</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 현재 상태 배지 */}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-xs">
          <span className="font-medium text-slate-600">현재 API 키 상태</span>
          {isConfigured ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              브라우저에 저장됨
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-700">
              <ShieldAlert className="h-3.5 w-3.5" />
              미설정
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Google AI Studio API 키
            </label>
            <div className="relative mt-1.5">
              <input
                type={showKey ? 'text' : 'password'}
                value={inputKey}
                onChange={(e) => {
                  setInputKey(e.target.value);
                  setNotice('');
                }}
                placeholder="AIza... 로 시작하는 API 키를 붙여넣으세요"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label={showKey ? '키 숨기기' : '키 보기'}
              >
                {showKey ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              입력하신 키는 서버나 GitHub에 저장되지 않고, 지금 사용 중인 브라우저(localStorage)에만 보관됩니다.
            </p>
          </div>

          {notice && (
            <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              {notice}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 hover:underline"
            >
              Google AI Studio에서 키 발급
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <div className="flex items-center gap-2">
              {isConfigured && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  키 삭제
                </button>
              )}
              <button
                type="submit"
                disabled={!inputKey.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-violet-700 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                저장하기
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
