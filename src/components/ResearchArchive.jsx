import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  ExternalLink,
  Search,
  Tag,
  X,
  PenLine,
  Sparkles,
  Plus,
  Pencil,
  Trash2,
  Save,
  Database,
} from 'lucide-react';

function AbstractImage({ paper, onOpen }) {
  const { imageUrl, fallbackUrl, sourceUrl, alt } = paper.graphicalAbstract;
  const [failed, setFailed] = useState(false);
  const image = (
    <img
      src={failed ? fallbackUrl : imageUrl}
      alt={alt || `${paper.title} Visual Abstract`}
      referrerPolicy="no-referrer"
      onError={fallbackUrl && !failed ? () => setFailed(true) : undefined}
      className="h-auto w-full"
    />
  );

  return (
    <figure className="bg-white">
      {onOpen ? (
        <button type="button" onClick={onOpen} className="block w-full cursor-zoom-in" aria-label="그림과 논문 상세 보기">
          {image}
        </button>
      ) : image}
      {sourceUrl && (
        <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs text-slate-600">
          {failed ? '아카이브 설명용 그림' : 'Visual Abstract'}
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sky-800 underline">
            ACS 논문 보기 ↗
          </a>
        </figcaption>
      )}
    </figure>
  );
}

const EMPTY_FORM = {
  title: '',
  authors: '',
  year: new Date().getFullYear().toString(),
  source: '',
  summary: '',
  keyTakeawaysText: '',
  tagsInput: '',
  link: '',
};

export default function ResearchArchive({
  papers,
  isAdmin,
  isSampleMode,
  onSavePaper,
  onDeletePaper,
  onSeedSamplePapers,
  onCreateIdeaFromPaper,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [selectedPaper, setSelectedPaper] = useState(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    papers.forEach((paper) => {
      (paper.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [papers]);

  const filteredPapers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return papers.filter((paper) => {
      const tags = paper.tags || [];
      const matchesTag = selectedTag === '전체' || tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        (paper.title || '').toLowerCase().includes(query) ||
        (paper.summary || '').toLowerCase().includes(query) ||
        (paper.authors || '').toLowerCase().includes(query) ||
        tags.some((t) => t.toLowerCase().includes(query));
      return matchesTag && matchesQuery;
    });
  }, [papers, searchQuery, selectedTag]);

  const openNewForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setIsFormOpen(true);
  };

  const openEditForm = (paper) => {
    setEditingId(paper.id);
    setForm({
      title: paper.title || '',
      authors: paper.authors || '',
      year: paper.year || '',
      source: paper.source || '',
      summary: paper.summary || '',
      keyTakeawaysText: (paper.keyTakeaways || []).join('\n'),
      tagsInput: (paper.tags || []).join(', '),
      link: paper.link || '',
    });
    setSelectedPaper(null);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;

    const parsedTags = form.tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const parsedTakeaways = form.keyTakeawaysText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setIsSaving(true);
    try {
      await onSavePaper({
        id: editingId,
        title: form.title.trim(),
        authors: form.authors.trim() || '작성자 미상',
        year: form.year.trim() || new Date().getFullYear().toString(),
        source: form.source.trim() || '개인 아카이브',
        summary: form.summary.trim(),
        keyTakeaways: parsedTakeaways,
        tags: parsedTags.length > 0 ? parsedTags : ['연구자료'],
        link: form.link.trim(),
      });
      setIsFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* 관리자 전용 상단 툴바 */}
      {isAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 px-5 py-3.5">
          <div className="text-xs text-indigo-900">
            <span className="font-bold">관리자 편집 모드</span>
            <span className="ml-2 text-indigo-700">
              {isSampleMode
                ? '현재 샘플 미리보기 중입니다. 샘플을 DB에 저장하거나 새 자료를 추가해 보세요.'
                : 'Firestore 데이터베이스와 실시간으로 연동되어 있습니다.'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isSampleMode && (
              <button
                type="button"
                onClick={onSeedSamplePapers}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
              >
                <Database className="h-3.5 w-3.5" />
                샘플 4편 DB에 저장
              </button>
            )}
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              새 연구 자료 추가
            </button>
          </div>
        </div>
      )}

      {/* 관리자 전용 연구 자료 작성/수정 폼 */}
      {isAdmin && isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? '연구 자료 수정하기' : '새 연구 자료 등록하기'}
            </h3>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                논문 / 자료 제목 *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="예: 생성형 AI 시대 대학 수업에서의 자기조절학습 촉진 전략"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  저자
                </label>
                <input
                  type="text"
                  value={form.authors}
                  onChange={(e) => setForm({ ...form, authors: e.target.value })}
                  placeholder="예: 김교육, 이연구"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  발행 연도
                </label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  placeholder="예: 2025"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  출처 (학회지 / 기관)
                </label>
                <input
                  type="text"
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  placeholder="예: 한국교육공학회지"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  주제 태그 (쉼표로 구분)
                </label>
                <input
                  type="text"
                  value={form.tagsInput}
                  onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                  placeholder="예: 생성형AI, 자기조절학습, 고등교육"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  외부 링크 URL (Google Drive · 논문 원문 링크)
                </label>
                <input
                  type="url"
                  value={form.link}
                  onChange={(e) => setForm({ ...form, link: e.target.value })}
                  placeholder="https://drive.google.com/... 또는 논문 URL"
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                요약 및 본문 메모 *
              </label>
              <textarea
                required
                rows={4}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="연구 목적, 방법, 핵심 결과를 정리해 주세요."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                수업·연구 적용 시사점 (한 줄에 하나씩 입력)
              </label>
              <textarea
                rows={3}
                value={form.keyTakeawaysText}
                onChange={(e) =>
                  setForm({ ...form, keyTakeawaysText: e.target.value })
                }
                placeholder="시사점 1&#10;시사점 2"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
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

      {/* 검색 및 태그 필터 영역 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="논문 제목, 요약, 저자 또는 태그로 검색해 보세요..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-10 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                aria-label="검색어 지우기"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="text-sm text-slate-500">
            총 <span className="font-semibold text-indigo-600">{filteredPapers.length}</span>편의 연구 자료
          </div>
        </div>

        {/* 태그 필터 버튼 */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Tag className="h-3.5 w-3.5" />
            주제 태그:
          </span>
          {allTags.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tag === '전체' ? '전체 보기' : `#${tag}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* 연구 자료 카드 목록 */}
      {filteredPapers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            조건에 맞는 연구 자료가 없습니다.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedTag('전체');
            }}
            className="mt-3 rounded-lg bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredPapers.map((paper) => (
            <article
              key={paper.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-medium text-indigo-600">{paper.source}</span>
                  <span>{paper.year}</span>
                </div>
                <h3
                  onClick={() => setSelectedPaper(paper)}
                  className="mt-2 cursor-pointer text-lg leading-snug font-bold text-slate-900 group-hover:text-indigo-700"
                >
                  {paper.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">저자: {paper.authors}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {paper.summary}
                </p>
                {paper.graphicalAbstract && (
                  <div className="mt-3 overflow-hidden rounded-xl border border-sky-100 bg-sky-50/70">
                    {paper.graphicalAbstract.imageUrl && (
                      <AbstractImage paper={paper} onOpen={() => setSelectedPaper(paper)} />
                    )}
                    <div className="p-3 text-xs text-sky-900">
                      <span className="line-clamp-2 text-slate-700">
                        {paper.graphicalAbstract.caption}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {(paper.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedPaper(paper)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-indigo-600"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      상세 내용 보기
                    </button>
                    {paper.link && (
                      <a
                        href={paper.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                      >
                        원문 링크
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {isAdmin && !isSampleMode && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(paper)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                        aria-label="수정"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePaper(paper.id)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 상세 열람 모달 */}
      {selectedPaper && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedPaper(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {selectedPaper.source} · {selectedPaper.year}
                </span>
                <h2 className="mt-3 text-xl leading-snug font-bold text-slate-900 md:text-2xl">
                  {selectedPaper.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  저자: {selectedPaper.authors}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPaper(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {(selectedPaper.tags || []).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-5">
              {selectedPaper.graphicalAbstract && (
                <div className="rounded-xl border border-sky-200 bg-sky-50/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-bold tracking-wide text-sky-800 uppercase">
                      Visual / Graphical Abstract (핵심 개념 비교)
                    </h4>
                    {selectedPaper.doi && (
                      <span className="text-[11px] font-medium text-sky-700">
                        DOI: {selectedPaper.doi}
                      </span>
                    )}
                  </div>
                  {selectedPaper.graphicalAbstract.imageUrl && (
                    <div className="mt-3 overflow-hidden rounded-xl border border-sky-200 bg-white shadow-xs">
                      <AbstractImage paper={selectedPaper} />
                    </div>
                  )}
                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    {selectedPaper.graphicalAbstract.caption}
                  </p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-rose-200 bg-white p-3">
                      <div className="text-xs font-bold text-rose-700">
                        {selectedPaper.graphicalAbstract.leftTitle}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {selectedPaper.graphicalAbstract.leftDesc}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-200 bg-white p-3">
                      <div className="text-xs font-bold text-emerald-700">
                        {selectedPaper.graphicalAbstract.rightTitle}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {selectedPaper.graphicalAbstract.rightDesc}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="rounded-xl bg-slate-50 p-4">
                <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  Abstract (연구 요약)
                </h4>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {selectedPaper.summary}
                </p>
              </div>

              {selectedPaper.keyTakeaways && selectedPaper.keyTakeaways.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-500 uppercase">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    수업·연구 적용 시사점
                  </h4>
                  <ul className="mt-2.5 space-y-2">
                    {selectedPaper.keyTakeaways.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 rounded-lg border border-slate-100 bg-white p-3 text-sm text-slate-700"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {idx + 1}
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center gap-2">
                {selectedPaper.link ? (
                  <a
                    href={selectedPaper.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    {selectedPaper.doi
                      ? 'JACS 공식 사이트에서 원문 · Graphical Abstract 보기'
                      : '외부 논문/파일 링크 열기'}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">
                    등록된 외부 링크가 없습니다.
                  </span>
                )}
                {selectedPaper.pubmedLink && (
                  <a
                    href={selectedPaper.pubmedLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    PubMed 서지정보
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onCreateIdeaFromPaper(selectedPaper);
                    setSelectedPaper(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  <PenLine className="h-4 w-4" />
                  이 자료로 아이디어 초고 쓰기
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
