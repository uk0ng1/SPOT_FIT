import { Bot, CalendarDays, ChevronDown, Settings2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { MapMockup } from '../../components/user/MapMockup';
import { properties, propertySummary, toRecommendationListing } from '../../data/propertyListings';
import { generateLocationSummary, type RecommendationResult } from '../../services/api';
import { Building2, CircleDollarSign, Store, Users } from 'lucide-react';
import { useSpotFit } from '../../context/SpotFitContext';

const kpis = [
  { label: 'CSV 매물 수', value: `${propertySummary.total}건`, delta: '프론트 데이터 기준', icon: Store, color: 'blue', data: [12, 16, 18, 22, 26, 30, 34] },
  { label: '임대 매물', value: `${propertySummary.rentCount}건`, delta: '추천 후보 포함', icon: Building2, color: 'mint', data: [8, 12, 14, 17, 20, 23, 26] },
  { label: '매매 매물', value: `${propertySummary.saleCount}건`, delta: '별도 비용 검토', icon: CircleDollarSign, color: 'violet', data: [3, 4, 5, 5, 6, 7, 8] },
  { label: '분석 지역', value: propertySummary.topDong, delta: '춘천 상권', icon: Users, color: 'blue', data: [14, 18, 20, 24, 21, 27, 31] },
];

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
      setSummaryError(err instanceof Error ? err.message : '최종 리포트 생성 API 호출에 실패했습니다.');
      setAiSummary('리포트 생성 API를 사용할 수 없어 선택 매물과 조건 기반 추천 결과를 기준으로 요약을 표시합니다.');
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
          <h1>AI 창업 리포트</h1>
          <p>Gemini 기반 최종 리포트입니다. 선택한 매물과 조건 기반 추천 결과, 수익성 시뮬레이션 결과를 바탕으로 요약합니다.</p>
        </div>
        <div className="toolbar">
          <Link to="/user/input"><Settings2 size={19} /> 조건 다시 입력</Link>
          <button type="button"><CalendarDays size={19} /> 분석일 2026.06.27 <ChevronDown size={17} /></button>
        </div>
      </div>

      <div className="analysis-layout">
        <div className="analysis-main">
          <MapMockup />
          <div className="kpi-grid">{kpis.map((kpi) => <StatCard key={kpi.label} {...kpi} />)}</div>

          <div className="ai-summary">
            <div className="icon-tile blue"><Bot size={31} /></div>
            <h3>Gemini 기반 최종 리포트</h3>
            <p>
              {isSummaryLoading
                ? '최종 리포트 생성 중...'
                : aiSummary || '아래 버튼을 눌러 선택한 매물 기준의 최종 리포트를 생성하세요.'}
              {summaryError && ` (${summaryError})`}
            </p>
            {!bepResult && <p>수익성 시뮬레이션을 먼저 진행하면 더 정확한 리포트를 생성할 수 있습니다.</p>}
          </div>

          <div className="ui-card report-detail-card">
            <div className="card-title-row">
              <h3>리포트 기준 정보</h3>
              <button className="ui-button ui-button-secondary" type="button" onClick={handleGenerateSummary} disabled={isSummaryLoading}>
                {isSummaryLoading ? '생성 중...' : '최종 리포트 생성'}
              </button>
            </div>
            {reportListing ? (
              <dl>
                <div><dt>선택 매물</dt><dd>{reportListing.name}</dd></div>
                <div><dt>업종</dt><dd>{startupConditions.businessType}</dd></div>
                <div><dt>추천 점수</dt><dd>{reportRecommendation ? `${reportRecommendation.score}점 / ${reportRecommendation.grade}` : '추천 결과 없음'}</dd></div>
                <div><dt>BEP 결과</dt><dd>{bepResult ? `일 ${bepResult.bepCustomersPerDay}명 필요` : '시뮬레이션 전'}</dd></div>
              </dl>
            ) : (
              <p>선택된 매물이 없습니다. 매물 비교 화면에서 매물을 선택해주세요.</p>
            )}
          </div>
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
          <button className="primary-wide" type="button" onClick={() => navigate('/user/properties')}>매물 비교 보기</button>
          <button className="secondary-wide" type="button" onClick={() => navigate('/user/simulator')}>시뮬레이션 보기</button>
        </div>
      </div>
    </section>
  );
}
