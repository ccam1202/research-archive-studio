export const JACS_FEATURED_PAPER = {
  id: 'jacs-2026-cau23',
  title:
    'Hydrophobic Metal–Organic Frameworks Enable Superior High-Pressure Ammonia Storage through Geometric Design',
  authors:
    'Mingyu Gu, Radhakrishnan Anbarasan, Ho-Jun Cho, Jinhyuk Choi, Cheongwon Bae, Duckjong Kim, Sang Yong Nam, Seth M. Cohen, Jae Hyun Park, Juyeong Kim',
  year: '2026',
  source: 'Journal of the American Chemical Society (JACS), Vol. 148, Issue 3, pp. 3442–3454',
  doi: '10.1021/jacs.5c18786',
  summary:
    'Hydrophobic metal-organic frameworks (MOFs) are typically overlooked for ammonia storage due to weak host-guest interactions. Here, we demonstrate that four structurally analogous aluminum-based MOFs exhibit a counterintuitive behavior whereby framework geometry, rather than ligand hydrophilicity, determines high-pressure NH3 adsorption performance. The hydrophobic CAU-23 achieved an exceptional capacity matching hydrophilic analogs despite its poor low-pressure uptake. This pressure-dependent enhancement stems from the unique 4-cis-4-trans geometry of CAU-23 compared to the purely cis arrangement of MIL-160 and KMF-1 and the alternating cis-trans configuration of MOF-303. Critically, CAU-23 retained 95% capacity over three high-pressure cycles, whereas hydrophilic MOFs suffered 39-46% irreversible losses due to strong NH3-framework interactions that compromise structural integrity. Grand canonical Monte Carlo simulations reveal that high pressure enables NH3 clustering through intermolecular hydrogen bonding, bypassing the need for strong host-guest interactions. High-pressure powder X-ray diffraction measurements confirm the exceptional mechanical resilience of CAU-23, showing complete structural recovery upon decompression despite exhibiting the highest pressure sensitivity among the studied MOFs. An extended analog, HE-CAU-23, validates this design principle with further enhanced capacity. These findings reveal a paradigm shift toward hydrophobic MOFs with optimized geometry for high-performance and regenerable gas storage applications.',
  keyTakeaways: [
    '리간드 친수성이 아닌 골격 기하 구조(4-cis-4-trans)가 고압 NH3 흡착 성능을 결정함을 규명',
    '소수성 Al-MOF인 CAU-23은 3회 고압 사이클 후에도 95% 용량 유지 (친수성 MOF는 39–46% 비가역 손실 발생)',
    'GCMC 시뮬레이션 및 고압 PXRD로 고압 NH3 분자 간 수소결합 클러스터링과 감압 후 완전한 구조 복원 확인 (HE-CAU-23 확장 검증)',
  ],
  graphicalAbstract: {
    imageUrl: 'https://pubs.acs.org/cms/10.1021/jacs.5c18786/asset/images/large/ja5c18786_0001.jpeg',
    fallbackUrl: '/jacs-visual-abstract.jpg',
    sourceUrl: 'https://pubs.acs.org/doi/10.1021/jacs.5c18786',
    alt: '소수성 CAU-23의 골격 구조와 고압 암모니아 저장 원리',
    caption:
      'Graphical Abstract 핵심 메커니즘: 기존 친수성 MOF(MIL-160, KMF-1, MOF-303)의 강한 NH3 상호작용·구조 손상(39–46% 손실) 대비, 소수성 CAU-23의 4-cis-4-trans 기하 구조를 통한 고압 NH3 클러스터링 및 95% 가역적 저장',
    leftTitle: '기존 친수성 MOF (cis / alternating)',
    leftDesc: '강한 호스트-게스트 결합으로 구조 열화 및 39–46% 비가역 용량 손실',
    rightTitle: '소수성 CAU-23 (4-cis-4-trans 기하 구조)',
    rightDesc: '고압 NH3 수소결합 클러스터링 형성 · 3사이클 후 95% 용량 유지 및 완전 복원',
  },
  tags: ['JACS', 'MOF', 'CAU-23', 'AmmoniaStorage', 'GeometricDesign'],
  link: 'https://pubs.acs.org/doi/10.1021/jacs.5c18786',
  pubmedLink: 'https://pubmed.ncbi.nlm.nih.gov/41546625/',
};

export const INITIAL_PAPERS = [
  JACS_FEATURED_PAPER,
  {
    id: 'paper-1',
    title: '생성형 AI 시대 대학 수업에서의 자기조절학습 촉진 전략',
    authors: '김교육, 이연구',
    year: '2025',
    source: '한국교육공학회지 제41권 2호',
    summary:
      '대학 수업에서 생성형 AI 도구를 활용할 때 학습자의 인지적 외주화를 줄이고, 목표 설정·점검·성찰 단계의 자기조절학습(SRL)을 강화하는 교수 설계 원리를 탐색한 연구입니다.',
    keyTakeaways: [
      'AI에게 답을 바로 묻기 전에 학습자 스스로 가설을 세우는 사전 성찰 활동이 효과적임',
      '프롬프트 작성 과정을 학습 포트폴리오로 제출하게 하면 메타인지 점검에 도움이 됨',
    ],
    tags: ['생성형AI', '자기조절학습', '고등교육'],
    link: 'https://scholar.google.com/scholar?q=generative+AI+self-regulated+learning+higher+education',
  },
  {
    id: 'paper-2',
    title: '블렌디드 러닝 환경에서 학습자 참여도 분석: LMS 로그 데이터 기반',
    authors: '박데이터, 최학습',
    year: '2024',
    source: '교육정보미디어연구 제30권 4호',
    summary:
      '온라인 사전 학습과 오프라인 토론을 결합한 블렌디드 러닝 강좌에서 학습관리시스템(LMS)의 접속 빈도, 과제 제출 시점, 토론 게시물 길이가 학업 성취도에 미치는 영향을 분석했습니다.',
    keyTakeaways: [
      '단순 접속 횟수보다 주차별 규칙적인 학습 패턴이 성취도와 높은 상관을 보임',
      '학업 부진 위험군을 4주차 이내에 조기 탐지할 수 있는 핵심 지표를 도출함',
    ],
    tags: ['블렌디드러닝', '학습분석', 'LMS'],
    link: 'https://scholar.google.com/scholar?q=blended+learning+LMS+log+data+engagement',
  },
  {
    id: 'paper-3',
    title: '예비교사의 AI 리터러시 역량 모델 개발 및 타당화',
    authors: '정미래, 한교원',
    year: '2025',
    source: '교원교육 제41권 1호',
    summary:
      '사범대학 및 교육대학원 예비교사가 갖추어야 할 AI 리터러시 역량을 기술 이해, 수업 적용, 윤리적 판단의 3개 영역으로 구조화하고 전문가 델파이 조사를 통해 타당화했습니다.',
    keyTakeaways: [
      '도구 사용법 중심의 특강보다 교과 내용 지식(PCK)과 결합한 실습이 역량 향상에 유효함',
      'AI 편향성과 저작권 문제를 다루는 윤리적 성찰 문항의 중요성이 높게 평가됨',
    ],
    tags: ['AI리터러시', '교원양성', '역량모델'],
    link: 'https://scholar.google.com/scholar?q=pre-service+teacher+AI+literacy+competency+model',
  },
  {
    id: 'paper-4',
    title: '프로젝트 기반 학습(PBL)에서 협력적 문제해결력 평가 루브릭 설계',
    authors: '오설계, 강평가',
    year: '2024',
    source: '교육평가연구 제37권 3호',
    summary:
      '팀 기반 프로젝트 수업에서 무임승차 문제를 완화하고 개인별 기여도와 팀 내 의사소통 과정을 공정하게 평가할 수 있는 과정 중심 루브릭 개발 사례를 제시합니다.',
    keyTakeaways: [
      '동료평가와 자기성찰 일지를 교사 관찰 체크리스트와 교차 검증하는 구조 제안',
      '중간 피드백 단계에서 루브릭을 공개할 때 결과물의 질이 유의미하게 향상됨',
    ],
    tags: ['PBL', '협력학습', '수행평가'],
    link: 'https://scholar.google.com/scholar?q=PBL+collaborative+problem+solving+rubric',
  },
];

export const INITIAL_IDEAS = [
  {
    id: 'idea-1',
    title: '수업 시간에 AI 사용을 막기보다 질문 설계 능력을 평가하는 방법',
    status: '초고 작성중',
    tags: ['생성형AI', '자기조절학습', '평가혁신'],
    updatedAt: '2026-12-18',
    content:
      '학생들에게 AI가 만든 답만 제출하게 하면 누가 공부했는지 알기 어렵다.\n대신 "내가 AI에게 던진 첫 번째 질문과, 답변이 부족해서 다시 수정한 두 번째 질문, 그리고 최종 검증 근거"를 3단계 노트로 제출하게 하면 사고 과정을 그대로 평가할 수 있다.\n\n[다음 확장 아이디어]\n- 1주차 오리엔테이션용 예시 템플릿 1장 만들기\n- 학과 뉴스레터 칼럼 초안으로 다듬기',
  },
  {
    id: 'idea-2',
    title: '학부생 연구입문 특강용: 논문 3편으로 한 학기 수업 아카이브 만들기',
    status: '아이디어',
    tags: ['수업설계', 'AI리터러시'],
    updatedAt: '2026-12-18',
    content:
      '처음 논문을 읽는 학생들은 PDF 파일만 폴더에 쌓아두고 핵심 내용을 잊어버리기 쉽다.\n한 학기 동안 핵심 논문 3편을 골라 제목·한 줄 요약·내 수업 적용 아이디어를 카드 형태로 정리해 두는 활동만으로도 훌륭한 연구 포트폴리오가 된다.',
  },
];
