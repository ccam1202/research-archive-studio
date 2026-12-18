import { useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  FileText,
  Database,
  Lock,
  Sparkles,
  KeyRound,
  Loader2,
  RotateCw,
  AlertCircle,
} from 'lucide-react';
import {
  clearGeminiApiKey,
  generateContentDraft,
  getSavedGeminiApiKey,
  saveGeminiApiKey,
} from '../utils/gemini';
import GeminiSettingsModal from './GeminiSettingsModal';

const STATUS_OPTIONS = ['아이디어', '초고 작성중', '발행 준비'];
const CONTENT_TYPES = [
  '수업·특강 아이디어',
  '연구 소개 칼럼·블로그 초고',
  '핵심 요약·발표 노트',
];

const STATUS_STYLES = {
  아이디어: 'bg-amber-50 text-amber-700 border-amber-200',
  '초고 작성중': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  '발행 준비': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function IdeaStudio({
  ideas,
  papers,
  isAdmin,
  isSampleMode,
  onSaveIdea,
  onDeleteIdea,
  onSeedSampleIdeas,
  draftPreset,
  onClearDraftPreset,
}) {
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(Boolean(isAdmin && draftPreset));
  const [title, setTitle] = useState(draftPreset?.title || '');
  const [status, setStatus] = useState('아이디어');
  const [tagsInput, setTagsInput] = useState(
    draftPreset?.tags ? draftPreset.tags.join(', ') : ''
  );
  const [content, setContent] = useState(draftPreset?.content || '');
  const [isSaving, setIsSaving] = useState(false);

  // 관리자 전용 Gemini AI 상태
  const [savedApiKey, setSavedApiKey] = useState(() => getSavedGeminiApiKey());
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [sourceMode, setSourceMode] = useState('paper'); // 'paper' | 'custom'
  const [selectedPaperId, setSelectedPaperId] = useState(
    () => papers?.[0]?.id || ''
  );
  const [customTopic, setCustomTopic] = useState('');
  const [contentType, setContentType] = useState(CONTENT_TYPES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const abortControllerRef = useRef(null);

  const openNewForm = () => {
    setEditingId(null);
    setTitle('');
    setStatus('아이디어');
    setTagsInput('');
    setContent('');
    setIsFormOpen(true);
    onClearDraftPreset?.();
  };

  const openEditForm = (idea) => {
    setEditingId(idea.id);
    setTitle(idea.title);
    setStatus(idea.status || '아이디어');
    setTagsInput((idea.tags || []).join(', '));
    setContent(idea.content);
    setIsFormOpen(true);
    onClearDraftPreset?.();
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    onClearDraftPreset?.();
  };

  const handleSaveApiKey = (newKey) => {
    saveGeminiApiKey(newKey);
    setSavedApiKey(newKey);
  };

  const handleClearApiKey = () => {
    clearGeminiApiKey();
    setSavedApiKey('');
  };

  const handleGenerateWithAi = async () => {
    if (!savedApiKey) {
      setAiError('먼저 "Gemini API 키 설정"에서 API 키를 입력해 주세요.');
      setIsKeyModalOpen(true);
      return;
    }

    const chosenPaper =
      sourceMode === 'paper'
        ? papers.find((p) => p.id === selectedPaperId) || papers[0]
        : null;

    if (sourceMode === 'custom' && !customTopic.trim()) {
      setAiError('직접 입력할 주제를 적어 주세요.');
      return;
    }

    setAiError('');
    setIsGenerating(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await generateContentDraft({
        apiKey: savedApiKey,
        paper: chosenPaper,
        customTopic: customTopic.trim(),
        contentType,
        signal: controller.signal,
      });

      setEditingId(null);
      setTitle(result.title);
      setStatus('초고 작성중');
      setTagsInput(result.tags.join(', '));
      setContent(result.content);
      setIsFormOpen(true);
    } catch (err) {
      if (!err?.isCancelled) {
        setAiError(err.message || 'AI 생성 중 오류가 발생했습니다.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancelGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    setIsSaving(true);
    try {
      await onSaveIdea({
        id: editingId,
        title: title.trim(),
        status,
        tags: parsedTags.length > 0 ? parsedTags : ['메모'],
        content: content.trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      });
      closeForm();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* 상단 안내 및 관리자 전용 액션 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            콘텐츠 아이디어 · 초고 노트
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isAdmin
              ? '관리자 권한으로 로그인되어 작성·수정·삭제 및 AI 초고 생성이 가능합니다.'
              : '방문자는 공개된 아이디어와 초고를 열람만 할 수 있습니다.'}
          </p>
        </div>

        {isAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsKeyModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  savedApiKey ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <KeyRound className="h-3.5 w-3.5 text-violet-600" />
              Gemini API 키 설정
            </button>

            <button
              type="button"
              onClick={() => setIsAiPanelOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI 아이디어·초고 생성
            </button>

            {isSampleMode && (
              <button
                type="button"
                onClick={onSeedSampleIdeas}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Database className="h-3.5 w-3.5" />
                샘플 2편 DB에 저장
              </button>
            )}

            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              새 아이디어 작성
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
            <Lock className="h-3.5 w-3.5" />
            열람 전용 모드
          </span>
        )}
      </div>

      {/* 관리자 전용 Gemini AI 생성 패널 */}
      {isAdmin && isAiPanelOpen && (
        <div className="rounded-2xl border border-violet-200 bg-white/95 p-6 shadow-md">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Gemini AI 초고 도우미
                </h3>
                <p className="text-xs text-slate-500">
                  연구 자료나 주제를 고르면 AI가 초안을 작성해 아래 편집 창에 채워줍니다.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAiPanelOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            {/* 주제 선택 방식 */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSourceMode('paper')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  sourceMode === 'paper'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                연구 아카이브 자료로 만들기
              </button>
              <button
                type="button"
                onClick={() => setSourceMode('custom')}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  sourceMode === 'custom'
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                주제 직접 입력하기
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {sourceMode === 'paper' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    참고할 연구 자료 선택
                  </label>
                  <select
                    value={selectedPaperId}
                    onChange={(e) => setSelectedPaperId(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
                  >
                    {papers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    콘텐츠 주제 직접 입력
                  </label>
                  <input
                    type="text"
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="예: 고압 암모니아 저장 연구를 학부생에게 쉽게 설명하는 특강"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  생성할 글 형식
                </label>
                <select
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:bg-white focus:outline-none"
                >
                  {CONTENT_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 오류 안내 및 재시도 */}
            {aiError && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{aiError}</span>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateWithAi}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-rose-700 shadow-xs hover:bg-rose-100"
                >
                  <RotateCw className="h-3 w-3" />
                  다시 시도
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-slate-500">
                {savedApiKey
                  ? 'API 키가 준비되었습니다. 생성 후 아래 편집 창에서 내용을 수정해 저장할 수 있습니다.'
                  : 'API 키가 아직 설정되지 않았습니다. 먼저 API 키를 입력해 주세요.'}
              </span>

              {isGenerating ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AI가 초고를 작성하고 있습니다...
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelGeneration}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    요청 취소
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateWithAi}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-violet-700"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  AI로 초고 생성하기
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 관리자 전용 작성 / 수정 폼 (AI 생성 결과 검토·저장 겸용) */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '아이디어 · 초고 수정하기' : '아이디어 · 초고 작성 및 검토'}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                제목
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 수업 시간에 AI 질문 설계 능력을 평가하는 루브릭 아이디어"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  진행 상태
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  관련 태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="예: 생성형AI, 수업설계, 칼럼"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                아이디어 및 초고 내용
              </label>
              <textarea
                required
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="핵심 메시지, 수업 적용 방법, 글의 목차 등을 자유롭게 적어 보세요."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {isSaving ? '저장 중...' : 'Firestore에 저장'}
            </button>
          </div>
        </form>
      )}

      {/* 아이디어 목록 */}
      {ideas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            아직 작성된 아이디어가 없습니다.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openNewForm}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              첫 번째 아이디어 작성하기
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {ideas.map((idea) => (
            <article
              key={idea.id}
              className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:border-slate-300"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_STYLES[idea.status] || STATUS_STYLES['아이디어']
                      }`}
                    >
                      {idea.status}
                    </span>
                    <span className="text-xs text-slate-400">
                      최근 수정: {idea.updatedAt}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {idea.title}
                  </h3>
                </div>

                {isAdmin && !isSampleMode && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditForm(idea)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteIdea(idea.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      삭제
                    </button>
                  </div>
                )}
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {idea.content}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {(idea.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 관리자 전용 Gemini API 키 설정 모달 */}
      {isAdmin && (
        <GeminiSettingsModal
          isOpen={isKeyModalOpen}
          onClose={() => setIsKeyModalOpen(false)}
          savedApiKey={savedApiKey}
          onSaveKey={handleSaveApiKey}
          onClearKey={handleClearApiKey}
        />
      )}
    </section>
  );
}
