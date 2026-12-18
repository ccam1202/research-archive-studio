import { useEffect, useState } from 'react';
import {
  BookMarked,
  Lightbulb,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  AlertCircle,
  Rocket,
} from 'lucide-react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, googleProvider } from './firebase';
import {
  INITIAL_IDEAS,
  INITIAL_PAPERS,
  JACS_FEATURED_PAPER,
} from './data/sampleData';
import ResearchArchive from './components/ResearchArchive';
import IdeaStudio from './components/IdeaStudio';
import NasaPropulsionWindow from './components/NasaPropulsionWindow';

export default function App() {
  const [activeTab, setActiveTab] = useState('archive');
  const [user, setUser] = useState(null);

  const [dbPapers, setDbPapers] = useState([]);
  const [papersLoaded, setPapersLoaded] = useState(false);

  const [dbIdeas, setDbIdeas] = useState([]);
  const [ideasLoaded, setIdeasLoaded] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [draftPreset, setDraftPreset] = useState(null);

  const isAdmin = Boolean(
    user?.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );

  // Google 로그인 상태 구독
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Firestore 실시간 구독: 연구 자료 (papers)
  useEffect(() => {
    const q = query(collection(db, 'papers'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setDbPapers(list);
        setPapersLoaded(true);
      },
      (err) => {
        console.error('연구 자료 불러오기 오류:', err);
        setPapersLoaded(true);
      }
    );
    return () => unsubscribe();
  }, []);

  // Firestore 실시간 구독: 콘텐츠 아이디어 (ideas)
  useEffect(() => {
    const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setDbIdeas(list);
        setIdeasLoaded(true);
      },
      (err) => {
        console.error('아이디어 불러오기 오류:', err);
        setIdeasLoaded(true);
      }
    );
    return () => unsubscribe();
  }, []);

  const isPaperSampleMode = papersLoaded && dbPapers.length === 0;
  const featuredIndex = dbPapers.findIndex(
    (paper) =>
      paper.doi?.trim().toLowerCase().replace(/^https?:\/\/doi\.org\//, '') === JACS_FEATURED_PAPER.doi ||
      paper.title?.trim().replace(/–/g, '-') === JACS_FEATURED_PAPER.title.replace(/–/g, '-') ||
      paper.link === JACS_FEATURED_PAPER.link
  );
  const displayedPapers = isPaperSampleMode
    ? INITIAL_PAPERS
    : featuredIndex === -1
      ? [JACS_FEATURED_PAPER, ...dbPapers]
      : dbPapers.map((paper, index) =>
          index === featuredIndex
            ? {
                ...paper,
                graphicalAbstract: {
                  ...JACS_FEATURED_PAPER.graphicalAbstract,
                  ...paper.graphicalAbstract,
                  imageUrl: JACS_FEATURED_PAPER.graphicalAbstract.imageUrl,
                },
              }
            : paper
        );

  const isIdeaSampleMode = ideasLoaded && dbIdeas.length === 0;
  const displayedIdeas = isIdeaSampleMode ? INITIAL_IDEAS : dbIdeas;

  const handleLogin = async () => {
    setErrorMessage('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('로그인 실패:', err);
      setErrorMessage(
        'Google 로그인에 실패했습니다. Firebase 콘솔의 승인된 도메인 설정을 확인해 주세요.'
      );
    }
  };

  const handleLogout = async () => {
    setErrorMessage('');
    await signOut(auth);
  };

  // 연구 자료 저장/수정
  const handleSavePaper = async (paperData) => {
    setErrorMessage('');
    try {
      if (paperData.id) {
        const { id, ...fields } = paperData;
        await updateDoc(doc(db, 'papers', id), {
          ...fields,
          updatedAt: serverTimestamp(),
        });
      } else {
        const { id, ...fields } = paperData;
        await addDoc(collection(db, 'papers'), {
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('연구 자료 저장 오류:', err);
      setErrorMessage('저장 권한이 없거나 네트워크 오류가 발생했습니다.');
    }
  };

  // 연구 자료 삭제
  const handleDeletePaper = async (id) => {
    setErrorMessage('');
    try {
      await deleteDoc(doc(db, 'papers', id));
    } catch (err) {
      console.error('연구 자료 삭제 오류:', err);
      setErrorMessage('삭제 권한이 없거나 오류가 발생했습니다.');
    }
  };

  // 샘플 연구 자료 4편 일괄 저장
  const handleSeedSamplePapers = async () => {
    setErrorMessage('');
    try {
      for (const paper of INITIAL_PAPERS) {
        const { id, ...fields } = paper;
        await addDoc(collection(db, 'papers'), {
          ...fields,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('샘플 연구 자료 저장 오류:', err);
      setErrorMessage('샘플 저장 중 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  // 아이디어 저장/수정
  const handleSaveIdea = async (ideaData) => {
    setErrorMessage('');
    try {
      if (ideaData.id) {
        const { id, ...fields } = ideaData;
        await updateDoc(doc(db, 'ideas', id), {
          ...fields,
        });
      } else {
        const { id, ...fields } = ideaData;
        await addDoc(collection(db, 'ideas'), {
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('아이디어 저장 오류:', err);
      setErrorMessage('아이디어 저장 권한이 없거나 오류가 발생했습니다.');
    }
  };

  // 아이디어 삭제
  const handleDeleteIdea = async (id) => {
    setErrorMessage('');
    try {
      await deleteDoc(doc(db, 'ideas', id));
    } catch (err) {
      console.error('아이디어 삭제 오류:', err);
      setErrorMessage('아이디어 삭제 권한이 없거나 오류가 발생했습니다.');
    }
  };

  // 샘플 아이디어 2편 일괄 저장
  const handleSeedSampleIdeas = async () => {
    setErrorMessage('');
    try {
      for (const idea of INITIAL_IDEAS) {
        const { id, ...fields } = idea;
        await addDoc(collection(db, 'ideas'), {
          ...fields,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      console.error('샘플 아이디어 저장 오류:', err);
      setErrorMessage('샘플 저장 중 오류가 발생했습니다. Firestore 보안 규칙을 확인해 주세요.');
    }
  };

  const handleCreateIdeaFromPaper = (paper) => {
    setDraftPreset({
      title: `[연구 메모] ${paper.title}`,
      tags: paper.tags || [],
      content: `참고 연구: ${paper.title} (${paper.authors}, ${paper.year})\n\n[내 수업/콘텐츠 적용 아이디어]\n- `,
    });
    setActiveTab('ideas');
  };

  return (
    <div
      className="min-h-screen bg-sky-100 bg-cover bg-fixed bg-center text-slate-900"
      style={{ backgroundImage: "url('/sky-bg.jpg')" }}
    >
      <div className="flex min-h-screen flex-col bg-sky-50/25 backdrop-blur-[1px]">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-30 border-b border-white/60 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900">
                  박재현의 연구실
                </h1>
                <p className="text-xs text-slate-500">
                  교육학 연구 자료 정리 및 콘텐츠 아이디어 노트 (Firebase 연동)
                </p>
              </div>
            </div>

            {/* Google 로그인 / 로그아웃 */}
            <div className="flex items-center gap-2">
              {user ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
                    {isAdmin ? (
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    ) : null}
                    <span className="font-medium text-slate-700">
                      {user.email}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isAdmin
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {isAdmin ? '관리자' : '열람 전용'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    로그아웃
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleLogin}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-600"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  관리자 로그인 (Google)
                </button>
              )}
            </div>
          </div>

          {/* 탭 전환 버튼 */}
          <div className="flex items-center justify-between">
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
                  {displayedPapers.length}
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
                  {displayedIdeas.length}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('nasa')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  activeTab === 'nasa'
                    ? 'bg-white text-sky-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Rocket className="h-4 w-4" />
                NASA 전기추진 시설
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* 오류 안내 배너 */}
      {errorMessage && (
        <div className="mx-auto mt-4 max-w-5xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="font-semibold underline"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
        {activeTab === 'archive' ? (
          <ResearchArchive
            papers={displayedPapers}
            isAdmin={isAdmin}
            isSampleMode={isPaperSampleMode}
            onSavePaper={handleSavePaper}
            onDeletePaper={handleDeletePaper}
            onSeedSamplePapers={handleSeedSamplePapers}
            onCreateIdeaFromPaper={handleCreateIdeaFromPaper}
          />
        ) : activeTab === 'ideas' ? (
          <IdeaStudio
            key={draftPreset ? draftPreset.title : 'idea-studio'}
            ideas={displayedIdeas}
            papers={displayedPapers}
            isAdmin={isAdmin}
            isSampleMode={isIdeaSampleMode}
            onSaveIdea={handleSaveIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedSampleIdeas={handleSeedSampleIdeas}
            draftPreset={draftPreset}
            onClearDraftPreset={() => setDraftPreset(null)}
          />
        ) : (
          <NasaPropulsionWindow />
        )}
      </main>

      {/* 푸터 */}
      <footer className="border-t border-white/60 bg-white/75 py-6 text-center text-xs text-slate-500 backdrop-blur-md">
        3교시 실습 버전 · Firebase Authentication &amp; Firestore 실시간 연동
      </footer>
      </div>
    </div>
  );
}
