import { useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Search,
  Tag,
  X,
  PenLine,
  Sparkles,
} from 'lucide-react';

export default function ResearchArchive({ papers, onCreateIdeaFromPaper }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [selectedPaper, setSelectedPaper] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    papers.forEach((paper) => {
      paper.tags.forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [papers]);

  const filteredPapers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return papers.filter((paper) => {
      const matchesTag =
        selectedTag === '전체' || paper.tags.includes(selectedTag);
      const matchesQuery =
        !query ||
        paper.title.toLowerCase().includes(query) ||
        paper.summary.toLowerCase().includes(query) ||
        paper.authors.toLowerCase().includes(query) ||
        paper.tags.some((t) => t.toLowerCase().includes(query));
      return matchesTag && matchesQuery;
    });
  }, [papers, searchQuery, selectedTag]);

  return (
    <section className="space-y-6">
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
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {paper.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPaper(paper)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-indigo-600"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    상세 내용 보기
                  </button>
                  <a
                    href={paper.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    원문 링크
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 상세 열람 모달 */}
      {selectedPaper && (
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
              {selectedPaper.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <div className="mt-6 space-y-5">
              <div className="rounded-xl bg-slate-50 p-4">
                <h4 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
                  연구 요약
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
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
              <a
                href={selectedPaper.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                외부 논문/파일 링크 열기
                <ExternalLink className="h-4 w-4" />
              </a>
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
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
