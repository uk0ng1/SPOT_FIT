import { Building2, MapPin, RefreshCw, Store } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapMockup } from '../../components/user/MapMockup';
import { PropertyCompareTable, type RecommendedProperty } from '../../components/user/PropertyCompareTable';
import { PropertyRecommendationModal } from '../../components/user/PropertyRecommendationModal';
import { properties, propertySummary } from '../../data/propertyListings';
import { useSpotFit } from '../../context/SpotFitContext';
import type { RecommendationResult } from '../../services/api';
import { getPropertyImageUrl, PROPERTY_IMAGE_PLACEHOLDER } from '../../utils/propertyImageMapper';

type DisplayProperty = RecommendedProperty;

type SortKey = 'score' | 'rentAsc' | 'depositAsc' | 'areaDesc' | 'gradeDesc';

const gradeOrder: Record<string, number> = { S: 5, A: 4, B: 3, C: 2, D: 1 };

function recommendationId(recommendation: RecommendationResult) {
  return recommendation.id || recommendation.storeId || '';
}

function hasCompleteRecommendation(recommendation: RecommendationResult) {
  return Boolean(
    recommendationId(recommendation)
    && recommendation.scores
    && recommendation.marketAnalysis
    && recommendation.reasons?.length
  );
}

function fallbackReasons(property: DisplayProperty) {
  return [
    `${property.name}은 입력 조건 기준 추천 후보로 평가되었습니다.`,
    `입지 적합도 ${property.fit}점으로 다른 공실 후보와 비교되었습니다.`,
    '세부 점수와 반경 500m 상권 분석을 함께 확인할 수 있습니다.',
  ];
}

export function UserPropertyComparePage() {
  const navigate = useNavigate();
  const { recommendations, selectedListing, setSelectedListing } = useSpotFit();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [dealType, setDealType] = useState('전체');
  const [grade, setGrade] = useState('전체');
  const [maxRent, setMaxRent] = useState<number | ''>('');
  const [parkingOnly, setParkingOnly] = useState(false);
  const [propertyType, setPropertyType] = useState('전체');
  const [analysisProperty, setAnalysisProperty] = useState<DisplayProperty | null>(null);

  const propertyById = useMemo(() => new Map(properties.map((property) => [property.id, property])), []);
  const recommendationResults = useMemo(
    () => recommendations.filter(hasCompleteRecommendation),
    [recommendations]
  );
  const hasRecommendationResults = recommendations.length > 0;
  const visibleProperties = useMemo<DisplayProperty[]>(() => {
    const merged: DisplayProperty[] = hasRecommendationResults
      ? recommendationResults
          .map((recommendation, index) => {
            const property = propertyById.get(recommendationId(recommendation));
            if (!property) return null;
            const mergedProperty: DisplayProperty = {
              ...property,
              rank: recommendation.rank ?? index + 1,
              fit: recommendation.score,
              status: recommendation.grade,
              recommendation,
              recommendationReasons: recommendation.reasons?.length ? recommendation.reasons : fallbackReasons(property),
              imageUrl: getPropertyImageUrl(property),
            };
            return mergedProperty;
          })
          .filter((property): property is DisplayProperty => Boolean(property))
      : properties.slice(0, 30).map((property) => ({ ...property, imageUrl: getPropertyImageUrl(property) }));

    return merged
      .filter((property) => dealType === '전체' || property.dealType === dealType)
      .filter((property) => grade === '전체' || property.grade === grade)
      .filter((property) => maxRent === '' || property.rentAmount <= maxRent || property.dealType === '매매')
      .filter((property) => !parkingOnly || property.parkingAvailable)
      .filter((property) => propertyType === '전체' || property.type === propertyType)
      .sort((a, b) => {
        if (sortKey === 'rentAsc') return a.rentAmount - b.rentAmount;
        if (sortKey === 'depositAsc') return a.depositAmount - b.depositAmount;
        if (sortKey === 'areaDesc') return b.areaPyeong - a.areaPyeong;
        if (sortKey === 'gradeDesc') return (gradeOrder[b.grade] ?? 0) - (gradeOrder[a.grade] ?? 0);
        return hasRecommendationResults
          ? (a.recommendation?.rank ?? 9999) - (b.recommendation?.rank ?? 9999)
          : b.fit - a.fit;
      });
  }, [dealType, grade, hasRecommendationResults, maxRent, parkingOnly, propertyById, propertyType, recommendationResults, sortKey]);

  const selectedProperty = selectedListing && visibleProperties.some((item) => item.id === selectedListing.id)
    ? visibleProperties.find((item) => item.id === selectedListing.id)
    : visibleProperties[selectedIndex] ?? visibleProperties[0];

  function selectProperty(property: DisplayProperty, index: number) {
    setSelectedIndex(index);
    setSelectedListing(property);
    setAnalysisProperty(property);
  }

  function resetFilters() {
    setSortKey('score');
    setDealType('전체');
    setGrade('전체');
    setMaxRent('');
    setParkingOnly(false);
    setPropertyType('전체');
  }

  if (!selectedProperty) {
    return (
      <section className="page">
        <div className="page-title-row compact-title">
          <div>
            <h1>춘천 상가 매물</h1>
            <p>표시할 매물 데이터가 없습니다.</p>
          </div>
          <Link className="secondary-btn" to="/user/input">조건 입력으로 돌아가기</Link>
        </div>
      </section>
    );
  }

  const propertyTypes = ['전체', ...Array.from(new Set((hasRecommendationResults ? visibleProperties : properties.slice(0, 30)).map((property) => property.type)))];

  return (
    <section className="page">
      <div className="page-title-row compact-title">
        <div>
          <h1>조건 기반 추천 매물 비교</h1>
          <p>
            CSV 가상데이터 {propertySummary.total}건 중 {hasRecommendationResults ? '추천 엔진이 평가한 공실 후보' : '조건에 맞는 후보'} {visibleProperties.length}건을 비교합니다.
            입력 조건과 매물 데이터를 바탕으로 산출한 입지 적합도 점수와 추천 이유를 함께 표시합니다.
          </p>
        </div>
      </div>

      <div className="filter-bar interactive-filter-bar">
        <label><Store size={18} />정렬
          <select value={sortKey} onChange={(event) => setSortKey(event.target.value as SortKey)}>
            <option value="score">추천점수순</option>
            <option value="rentAsc">월세 낮은순</option>
            <option value="depositAsc">보증금 낮은순</option>
            <option value="areaDesc">면적 넓은순</option>
            <option value="gradeDesc">상권등급 높은순</option>
          </select>
        </label>
        <label><Building2 size={18} />거래
          <select value={dealType} onChange={(event) => setDealType(event.target.value)}>
            <option>전체</option>
            <option>임대</option>
            <option>매매</option>
          </select>
        </label>
        <label><MapPin size={18} />등급
          <select value={grade} onChange={(event) => setGrade(event.target.value)}>
            <option>전체</option>
            <option>S</option>
            <option>A</option>
            <option>B</option>
            <option>C</option>
          </select>
        </label>
        <label>월세 최대
          <input type="number" value={maxRent} placeholder="만원" onChange={(event) => setMaxRent(event.target.value === '' ? '' : Number(event.target.value))} />
        </label>
        <label>매물유형
          <select value={propertyType} onChange={(event) => setPropertyType(event.target.value)}>
            {propertyTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <button className={parkingOnly ? 'active-filter' : ''} type="button" onClick={() => setParkingOnly((value) => !value)}>
          주차 가능
        </button>
        <button className="filter-reset" type="button" onClick={resetFilters}>
          <RefreshCw size={17} /> 초기화
        </button>
      </div>

      <div className="compare-layout">
        <aside className="map-list-card">
          <h3>입지 적합도 순위</h3>
          <MapMockup compact markersOnly />
          {visibleProperties.slice(0, 8).map((item, index) => (
            <button
              className={`side-property ${selectedProperty.id === item.id ? 'active' : ''}`}
              key={item.id}
              onClick={() => selectProperty(item, index)}
              type="button"
            >
              <span className={`rank-badge ${item.color}`}>{index + 1}</span>
              <div>
                <strong>{item.name}</strong>
                <small>{item.location}</small>
              </div>
              <em>{item.fit}점</em>
            </button>
          ))}
        </aside>

        <PropertyCompareTable
          properties={visibleProperties}
          selected={Math.max(0, visibleProperties.findIndex((item) => item.id === selectedProperty.id))}
          onSelect={(index) => {
            const property = visibleProperties[index];
            if (property) selectProperty(property, index);
          }}
        />

        <aside className="selected-card">
          <h3>선택 매물 요약</h3>
          <strong>
            <span className={`rank-badge ${selectedProperty.color}`}>{selectedProperty.rank}</span>
            {selectedProperty.name}
          </strong>
          <p>{selectedProperty.location}</p>
          <img
            className="selected-property-image"
            src={selectedProperty.imageUrl ?? PROPERTY_IMAGE_PLACEHOLDER}
            alt={`${selectedProperty.name} 건물 사진`}
            onError={(event) => {
              event.currentTarget.src = PROPERTY_IMAGE_PLACEHOLDER;
            }}
          />
          <label>입지 적합도 <b>{selectedProperty.fit}점</b></label>
          <div className="progress"><span style={{ width: `${selectedProperty.fit}%` }} /></div>
          {selectedProperty.recommendation?.scores && (
            <div className="selected-score-grid">
              <span>조건 <b>{selectedProperty.recommendation.scores.conditionScore}</b></span>
              <span>유동 <b>{selectedProperty.recommendation.scores.trafficScore}</b></span>
              <span>타깃 <b>{selectedProperty.recommendation.scores.targetScore}</b></span>
              <span>경쟁 <b>{selectedProperty.recommendation.scores.competitionScore}</b></span>
              <span>임대 <b>{selectedProperty.recommendation.scores.rentScore}</b></span>
            </div>
          )}
          <h4>핵심 정보</h4>
          <ul>
            <li>{selectedProperty.dealType} · {selectedProperty.type} · {selectedProperty.status}</li>
            <li>상권등급 {selectedProperty.grade}, 전용면적 {selectedProperty.size}</li>
            <li>권리금 {selectedProperty.premium}, 주차 {selectedProperty.parking}, 엘리베이터 {selectedProperty.elevator}</li>
            {selectedProperty.recommendationReasons?.length
              ? selectedProperty.recommendationReasons.slice(0, 3).map((reason) => <li key={reason}>{reason}</li>)
              : <li>추천 업종: {selectedProperty.industry}</li>}
          </ul>
          {selectedProperty.recommendation?.marketAnalysis && (
            <button className="secondary-wide" type="button" onClick={() => setAnalysisProperty(selectedProperty)}>
              상세 분석 보기
            </button>
          )}
          <button className="primary-wide" type="button" onClick={() => navigate('/user/simulator')}>
            수익성 시뮬레이션
          </button>
          <button className="secondary-wide" type="button" onClick={() => navigate('/user/report')}>
            AI 리포트 보기
          </button>
        </aside>
      </div>

      <PropertyRecommendationModal
        property={analysisProperty}
        isOpen={Boolean(analysisProperty)}
        onClose={() => setAnalysisProperty(null)}
      />
    </section>
  );
}
