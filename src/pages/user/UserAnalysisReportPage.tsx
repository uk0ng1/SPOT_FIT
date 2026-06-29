import { Bot, Building2, CalendarDays, ChevronDown, CircleDollarSign, Settings2, Store, Users } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { MapMockup } from '../../components/user/MapMockup';
import { properties, propertySummary, toRecommendationListing } from '../../data/propertyListings';
import { generateLocationSummary, type BepResult, type RecommendationResult } from '../../services/api';
import { useSpotFit } from '../../context/SpotFitContext';

const kpis = [
  { label: '분석 대상 매물', value: `${propertySummary.total}건`, delta: '춘천 상가 데이터', icon: Store, color: 'blue', data: [12, 16, 18, 22, 26, 30, 34] },
  { label: '추천 후보 매물', value: `${propertySummary.rentCount}건`, delta: '임대 가능 매물 중심', icon: Building2, color: 'mint', data: [8, 12, 14, 17, 20, 23, 26] },
  { label: '별도 검토 매물', value: `${propertySummary.saleCount}건`, delta: '매매 매물 포함', icon: CircleDollarSign, color: 'violet', data: [3, 4, 5, 5, 6, 7, 8] },
  { label: '분석 지역', value: propertySummary.topDong, delta: '춘천 상권', icon: Users, color: 'blue', data: [14, 18, 20, 24, 21, 27, 31] },
];

function formatManwonFromWon(value?: number) {
  if (!Number.isFinite(value)) return '시뮬레이션 전';
  return `${Math.round((value ?? 0) / 10000).toLocaleString('ko-KR')}만원`;
}

function buildLocalReport({
  listing,
  recommendation,
  businessType,
  bep,
}: {
  listing: typeof properties[number];
  recommendation: RecommendationResult | null;
  businessType: string;
  bep: BepResult | null;
}) {
  const scoreText = recommendation ? `${recommendation.score}점 / ${recommendation.grade}` : `${listing.fit}점 / ${listing.status}`;
  const reasons = recommendation?.reasons?.length
    ? recommendation.reasons.slice(0, 3).join(' ')
    : `${listing.grade}등급 상권, ${listing.type}, 전용 ${listing.size} 조건을 기준으로 검토했습니다.`;
  const profitText = bep
    ? `기준 시나리오 예상 순이익은 ${formatManwonFromWon(bep.expectedProfit)}이며, BEP 일 방문객은 약 ${bep.bepCustomersPerDay}명입니다.`
    : '수익성 시뮬레이션을 진행하면 예상 순이익과 BEP 방문객까지 함께 검토할 수 있습니다.';

  return [
    '■ 종합 평가',
    `${listing.name}은 ${businessType} 업종 기준 ${scoreText}으로 평가되었습니다. ${listing.dong} 소재 ${listing.type} 매물이며, 전용면적은 ${listing.size}, 월세는 ${listing.rent}, 보증금은 ${listing.deposit}입니다.`,
    '',
    '■ 항목별 분석',
    `조건 적합: 사용자가 입력한 업종, 예산, 면적 조건과 매물의 임대 조건을 함께 비교해야 합니다.`,
    `입지 및 상권: ${listing.grade}등급 상권과 주변 접근성을 기준으로 창업 후보지로 검토할 수 있습니다.`,
    `추천 근거: ${reasons}`,
    '',
    '■ 강점과 리스크',
    `강점: ${listing.industry} 관점에서 검토 가능한 매물이며, 주차 ${listing.parking}, 권리금 ${listing.premium} 조건을 확인할 수 있습니다.`,
    '리스크: 최종 계약 전 현장 방문, 실제 유동인구, 주변 경쟁 점포, 권리금 협의 가능성을 추가 확인해야 합니다.',
    '',
    '■ 손익 관점 제언',
    profitText,
  ].join('\n');
}

export function UserAnalysisReportPage() {
  const navigate = useNavigate();
  const {
    startupConditions,
    selectedListing,
    setSelectedListing,
    recommendations,
    selectedRecommendation,
    bepResult,
    scenarioResults,
    aiSummary,
    setAiSummary,
    isSummaryLoading,
    setIsSummaryLoading,
    summaryError,
    setSummaryError,
  } = useSpotFit();

  const ranked = useMemo(() => {
    const fallback = properties.slice(0, 3).map((property): RecommendationResult => ({
      id: property.id,
      score: property.fit,
      grade: property.status,
      reasons: [`상권등급 ${property.grade}`, `${property.type} / ${property.size}`],
    }));
    const source = recommendations.length ? recommendations : fallback;
    return source
      .map((recommendation) => ({
        recommendation,
        property: properties.find((item) => item.id === recommendation.id),
      }))
      .filter((item): item is { recommendation: RecommendationResult; property: typeof properties[number] } => Boolean(item.property))
      .slice(0, 3);
  }, [recommendations]);

  const reportListing = selectedListing ?? ranked[0]?.property ?? null;
  const reportRecommendation = selectedRecommendation ?? ranked.find((item) => item.property.id === reportListing?.id)?.recommendation ?? null;

  async function handleGenerateSummary() {
    if (!reportListing) return;
    setIsSummaryLoading(true);
    setSummaryError('');
    try {
      const result = await generateLocationSummary({
        businessType: startupConditions.businessType,
        startupConditions,
        listing: toRecommendationListing(reportListing),
        recommendation: reportRecommendation ?? undefined,
        bepResult: bepResult ?? undefined,
        scenarioResults,
      });
      setAiSummary(result.summary);
    } catch (err) {
      setSummaryError('');
      setAiSummary(buildLocalReport({
        listing: reportListing,
        recommendation: reportRecommendation,
        businessType: startupConditions.businessType,
        bep: bepResult,
      }));
    } finally {
      setIsSummaryLoading(false);
    }
  }

  useEffect(() => {
    if (!selectedListing && ranked[0]?.property) {
      setSelectedListing(ranked[0].property);
    }
  }, [ranked, selectedListing, setSelectedListing]);

  return (
    <section className="page">
      <div className="page-title-row">
        <div>
          <h1>AI 입지 리포트</h1>
          <p>선택한 매물의 입지 조건, 추천 점수, 수익성 시뮬레이션 결과를 종합해 창업 검토용 리포트를 생성합니다.</p>
        </div>
        <div className="toolbar">
          <Link to="/user/input"><Settings2 size={19} /> 조건 다시 입력</Link>
          <button type="button"><CalendarDays size={19} /> 분석일 2026.06.29 <ChevronDown size={17} /></button>
        </div>
      </div>

      <div className="analysis-layout">
        <div className="analysis-main">
          <MapMockup />
          <div className="kpi-grid">{kpis.map((kpi) => <StatCard key={kpi.label} {...kpi} />)}</div>

          <div className="ai-summary">
            <div className="icon-tile blue"><Bot size={31} /></div>
            <h3>AI 종합 분석</h3>
            <p>
              {isSummaryLoading
                ? 'AI 입지 리포트를 생성하는 중입니다...'
                : aiSummary || '아래 버튼을 눌러 선택한 매물 기준의 AI 입지 리포트를 생성하세요.'}
              {summaryError && ` (${summaryError})`}
            </p>
            {!bepResult && <p className="ai-summary-note">수익성 시뮬레이션을 먼저 진행하면 손익 관점까지 포함한 리포트를 생성할 수 있습니다.</p>}
            <button className="ui-button ui-button-secondary ai-summary-action" type="button" onClick={handleGenerateSummary} disabled={isSummaryLoading || !reportListing}>
              {isSummaryLoading ? '생성 중...' : 'AI 입지 리포트 생성'}
            </button>
          </div>

          <p className="footnote">
            * 본 결과는 제공된 매물 데이터와 사용자가 입력한 조건을 바탕으로 산정한 참고용 분석입니다. 실제 계약 전에는 현장 방문, 임대 조건, 권리금, 주변 경쟁 점포 등을 반드시 추가 확인해야 합니다.
          </p>
        </div>

        <div className="rank-panel">
          <h3>추천 매물 TOP 3</h3>
          <div className="rank-list">
            {ranked.map(({ property, recommendation }, index) => (
              <button
                className={`rank-card ${reportListing?.id === property.id ? 'selected' : ''}`}
                key={property.id}
                type="button"
                onClick={() => setSelectedListing(property)}
              >
                <span className={`rank-badge ${property.color}`}>{index + 1}</span>
                <div className="rank-copy">
                  <strong>{property.name}</strong>
                  <p>{property.location}</p>
                  <div className="tag-row">
                    <span>{recommendation.grade}</span>
                    <span className="mint">{property.industry}</span>
                    <span className="violet">{property.size}</span>
                  </div>
                </div>
                <div className={`rank-score ${property.color}`}>
                  <small>추천 점수</small>
                  <b>{recommendation.score}</b>
                </div>
              </button>
            ))}
          </div>
          <button className="primary-wide" type="button" onClick={() => navigate('/user/properties')}>추천 매물 비교하기</button>
          <button className="secondary-wide" type="button" onClick={() => navigate('/user/simulator')}>수익성 시뮬레이션 보기</button>
        </div>
      </div>
    </section>
  );
}
