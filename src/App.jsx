import { useEffect, useState } from 'react';
import { BookMarked, Lightbulb, GraduationCap } from 'lucide-react';
import { INITIAL_IDEAS, INITIAL_PAPERS } from './data/sampleData';
import ResearchArchive from './components/ResearchArchive';
import IdeaStudio from './components/IdeaStudio';

const STORAGE_KEY = 'research_archive_ideas_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [papers] = useState(INITIAL_PAPERS);
  const [ideas, setIdeas] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_IDEAS;
    } catch {
      return INITIAL_IDEAS;
    }
  });
  const [draftPreset, setDraftPreset] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // 브라우저 저장소 접근 제한 시 무시
    }
  }, [ideas]);

  const handleSaveIdea = (savedItem) => {
    setIdeas((prev) => {
      const exists = prev.some((item) => item.id === savedItem.id);
      if (exists) {
        return prev.map((item) => (item.id === savedItem.id ? savedItem : item));
      }
      return [savedItem, ...prev];
    });
  };

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetSampleIdeas = () => {
    setIdeas(INITIAL_IDEAS);
  };

  const handleCreateIdeaFromPaper = (paper) => {
    setDraftPreset({
      title: `[연구 메모] ${paper.title}`,
      tags: paper.tags,
      content: `참고 연구: ${paper.title} (${paper.authors}, ${paper.year})\n\n[내 수업/콘텐츠 적용 아이디어]\n- `,
    });
    setActiveTab('ideas');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                연구 아카이브 &amp; 콘텐츠 스튜디오
              </h1>
              <p className="text-xs text-slate-500">
                교육학 연구 자료 정리 및 콘텐츠 아이디어 노트 (v1.0)
              </p>
            </div>
          </div>

          {/* 탭 전환 버튼 */}
          <nav className="flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('archive')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'archive'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookMarked className="h-4 w-4" />
              연구 아카이브
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-600">
                {papers.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ideas')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                activeTab === 'ideas'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Lightbulb className="h-4 w-4" />
              콘텐츠 아이디어
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] text-indigo-600">
                {ideas.length}
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {activeTab === 'archive' ? (
          <ResearchArchive
            papers={papers}
            onCreateIdeaFromPaper={handleCreateIdeaFromPaper}
          />
        ) : (
          <IdeaStudio
            key={draftPreset ? draftPreset.title : 'idea-studio'}
            ideas={ideas}
            onSaveIdea={handleSaveIdea}
            onDeleteIdea={handleDeleteIdea}
            onResetSampleIdeas={handleResetSampleIdeas}
            draftPreset={draftPreset}
            onClearDraftPreset={() => setDraftPreset(null)}
          />
        )}
      </main>

      {/* 푸터 */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400">
        1~2교시 실습 버전 · 샘플 데이터 및 브라우저 임시 저장 기반으로 동작합니다.
      </footer>
    </div>
  );
}
