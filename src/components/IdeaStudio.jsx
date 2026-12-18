import { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  FileText,
  Database,
  Lock,
} from 'lucide-react';

const STATUS_OPTIONS = ['아이디어', '초고 작성중', '발행 준비'];

const STATUS_STYLES = {
  아이디어: 'bg-amber-50 text-amber-700 border-amber-200',
  '초고 작성중': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  '발행 준비': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function IdeaStudio({
  ideas,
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            콘텐츠 아이디어 · 초고 노트
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {isAdmin
              ? '관리자 권한으로 로그인되어 작성·수정·삭제가 가능합니다.'
              : '방문자는 공개된 아이디어와 초고를 열람만 할 수 있습니다.'}
          </p>
        </div>

        {isAdmin ? (
          <div className="flex flex-wrap items-center gap-2">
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

      {/* 관리자 전용 작성 / 수정 폼 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '아이디어 · 초고 수정하기' : '새 아이디어 · 초고 작성하기'}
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
                rows={6}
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
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300"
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
    </section>
  );
}
