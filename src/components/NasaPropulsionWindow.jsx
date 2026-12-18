import { useState } from 'react';
import {
  Rocket,
  ExternalLink,
  BookOpen,
  X,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

const NASA_FACILITIES = [
  {
    id: 'grc-eppl',
    center: 'NASA Glenn Research Center (GRC)',
    location: '오하이오주 클리블랜드',
    facilityName: 'Electric Propulsion and Power Laboratory (EPPL)',
    chambers: 'VF-5, VF-6, VF-12 대형 진공 챔버',
    primaryRole: '고출력 전기추진(홀 추력기·이온 엔진) 성능 및 수명 검증 주관 센터',
    vacuumSpec:
      'VF-5 기준 약 33.5㎡의 6K 헬륨 크라이오패널 탑재, 공기 기준 약 175만 L/s(1.75 million L/s)의 초고속 배기 성능',
    highlights: [
      'Gateway PPE용 12kW급 AEPS(HERMeS 기반) 및 NEXT-C 이온 엔진 시험 수행',
      '대형 챔버를 대기압으로 되돌리지 않고 시험체를 교체할 수 있는 에어락(Air-locked) 포트 구비',
      '역스퍼터링(Backsputtering) 저감용 흑연(Graphite) 내부 차폐 및 정밀 역진자 추력 측정대(Thrust stand) 보유',
    ],
    sourceTitle: 'NASA Glenn — Electric Propulsion and Power Laboratory',
    sourceUrl:
      'https://www.nasa.gov/centers-and-facilities/glenn/electric-propulsion-and-power-laboratory/',
  },
  {
    id: 'grc-eprb',
    center: 'NASA Glenn Research Center (GRC)',
    location: '오하이오주 클리블랜드',
    facilityName: 'Electric Propulsion Research Building (EPRB)',
    chambers: '약 8개의 진공 챔버 및 다수의 벨자(Bell jar)',
    primaryRole: '기초 플라즈마 진단, 소형 위성(큐브샛) 및 초기 기술 성숙도(Low-TRL) 부품 평가',
    vacuumSpec:
      '다양한 크기의 중·소형 진공 챔버군을 통한 다목적 기초 연구 및 컴포넌트 단위 시험',
    highlights: [
      '신규 추진제, 음극(Cathode), 채널 재료 등 요소 기술의 신속한 실험',
      '소형 우주선·큐브샛용 저전력 전기추진기 성능 평가 및 플라즈마 진단 최적화',
      '대형 챔버(VF-5/VF-6) 진입 전 사전 위험 저감(Risk reduction) 및 기초 데이터 확보',
    ],
    sourceTitle: 'NASA Glenn — Electric Propulsion Research Building',
    sourceUrl:
      'https://www.nasa.gov/glenn/glenn-expertise-labs-and-test-facilities/electric-propulsion-research-building/',
  },
  {
    id: 'jpl-epl',
    center: 'NASA Jet Propulsion Laboratory (JPL)',
    location: '캘리포니아주 패서디나 (Caltech 운영)',
    facilityName: 'Electric Propulsion Laboratory (EPL) / Owens Test Facility',
    chambers: '직경 3m × 길이 10m급 Owens Test Facility 등 다수의 크라이오펌프 챔버',
    primaryRole: '심우주 탐사 임무(Deep Space 1, Dawn, Psyche 등) 통합 및 비행 모델 검증',
    vacuumSpec:
      '-120°C 이하 ~ +450°C 이상 극한 열진공(TVAC) 시험 및 다축 랜덤 진동 시험 연계 가능',
    highlights: [
      '진공 연소 시험뿐 아니라 진동·충격·열진공·클린룸 조립까지 원스톱 비행 인증 지원',
      '추력기 플룸(Plume) 특성화 및 플라즈마-우주선 표면 상호작용 광학·탐침 진단 특화',
      'GRC와 긴밀히 협력하여 행성 탐사용 비행 하드웨어 통합 검증 수행',
    ],
    sourceTitle: 'NASA JPL — Electric Propulsion Laboratory Facilities',
    sourceUrl: 'https://www.jpl.nasa.gov/go/epl/capabilities/facilities/',
  },
  {
    id: 'msfc-ptl',
    center: 'NASA Marshall Space Flight Center (MSFC)',
    location: '앨라배마주 헌츠빌',
    facilityName: 'Propulsion Test Laboratory (PTL)',
    chambers: 'Test Stands 115/116, Environmental Test Facility (TS300) 등',
    primaryRole: '우주 추진 시스템 통합 지원, 극저온·고압 부품 및 원자력-전기추진(NEP) 기반 기술 시험',
    vacuumSpec:
      '초대형 EP 플룸 배기보다는 고압·극저온 유체, 열수력 및 구조·환경 내구성 시험에 특화',
    highlights: [
      '고출력 우주 추진 아키텍처(핵열·핵전기 추진 및 핵분열 표면 전력 통합) 연구 지원',
      '고온·고압 환경에서의 추진계 재료 호환성 및 구조 건전성 평가',
      'NASA 우주 추진(In-Space Propulsion) 프로그램의 시스템 단위 시험 인프라 제공',
    ],
    sourceTitle: 'NASA MSFC — Propulsion Test Laboratory (PDF)',
    sourceUrl:
      'https://www.nasa.gov/wp-content/uploads/2023/07/propulsion-test-laboratory.pdf',
  },
];

export default function NasaPropulsionWindow() {
  const [selectedFacility, setSelectedFacility] = useState(null);

  return (
    <section className="space-y-6">
      {/* 상단 요약 윈도우 헤더 */}
      <div className="rounded-2xl border border-sky-200 bg-white/95 p-6 shadow-sm backdrop-blur-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-sm">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                NASA 전기추진(Electric Propulsion) 시험 시설 비교
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                NASA 공식 자료를 바탕으로 주요 센터별 전기추진 시험 시설의 역할, 챔버 규모, 진공·환경 시험 역량을 비교 정리한 윈도우입니다.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
            공식 출처 {NASA_FACILITIES.length}건 연동
          </span>
        </div>
      </div>

      {/* 한눈에 보는 비교 표 */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-sm font-bold text-slate-900">
            센터별 핵심 역량 비교 표
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-3 font-semibold">센터 / 시설명</th>
                <th className="px-5 py-3 font-semibold">주요 챔버 · 설비</th>
                <th className="px-5 py-3 font-semibold">핵심 역할</th>
                <th className="px-5 py-3 font-semibold">진공 · 환경 시험 특징</th>
                <th className="px-5 py-3 font-semibold">출처</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {NASA_FACILITIES.map((item) => (
                <tr key={item.id} className="hover:bg-sky-50/40">
                  <td className="px-5 py-4 align-top">
                    <div className="font-bold text-slate-900">{item.facilityName}</div>
                    <div className="mt-0.5 text-[11px] text-sky-700">{item.center}</div>
                  </td>
                  <td className="px-5 py-4 align-top">{item.chambers}</td>
                  <td className="px-5 py-4 align-top">{item.primaryRole}</td>
                  <td className="px-5 py-4 align-top">{item.vacuumSpec}</td>
                  <td className="px-5 py-4 align-top">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
                    >
                      NASA 공식
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 시설별 상세 카드 */}
      <div className="grid gap-5 md:grid-cols-2">
        {NASA_FACILITIES.map((item) => (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-semibold text-sky-700">{item.center}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {item.location}
                </span>
              </div>
              <h3 className="mt-2 text-base font-bold text-slate-900">
                {item.facilityName}
              </h3>
              <p className="mt-1.5 text-xs font-medium text-slate-500">
                주요 설비: {item.chambers}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">
                {item.primaryRole}
              </p>

              <ul className="mt-4 space-y-1.5">
                {item.highlights.slice(0, 2).map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs text-slate-600"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedFacility(item)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-sky-600"
              >
                <BookOpen className="h-3.5 w-3.5" />
                상세 비교 보기
              </button>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                출처 원문
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      {/* 공식 출처 모음 섹션 (필수 표기) */}
      <div className="rounded-2xl border border-slate-200 bg-white/95 p-6 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">
          참고 문헌 및 공식 출처 (Sources)
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          아래 NASA 공식 웹페이지 및 기술 문서를 기반으로 정리했습니다.
        </p>
        <ul className="mt-4 space-y-2 text-xs">
          {NASA_FACILITIES.map((item, idx) => (
            <li key={item.id} className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">
                [{idx + 1}] {item.sourceTitle}:
              </span>
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 break-all text-indigo-600 hover:underline"
              >
                {item.sourceUrl}
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* 시설 상세 보기 모달 윈도우 */}
      {selectedFacility && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedFacility(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                  {selectedFacility.center} · {selectedFacility.location}
                </span>
                <h2 className="mt-3 text-xl font-bold text-slate-900">
                  {selectedFacility.facilityName}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  주요 설비: {selectedFacility.chambers}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFacility(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase">
                  핵심 역할 및 진공·환경 특징
                </h4>
                <p className="mt-2 text-sm font-medium text-slate-800">
                  {selectedFacility.primaryRole}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">
                  {selectedFacility.vacuumSpec}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase">
                  세부 시험 역량
                </h4>
                <ul className="mt-2 space-y-2">
                  {selectedFacility.highlights.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 rounded-lg border border-slate-100 p-3 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="text-xs text-slate-500">
                출처: {selectedFacility.sourceTitle}
              </span>
              <a
                href={selectedFacility.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700"
              >
                NASA 공식 출처 열기
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
