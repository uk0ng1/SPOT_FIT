import { Building2, MapPin, RefreshCw, Store } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapMockup } from '../../components/user/MapMockup';
import { PropertyCompareTable, type RecommendedProperty } from '../../components/user/PropertyCompareTable';
import { PropertyRecommendationModal } from '../../components/user/PropertyRecommendationModal';
import { properties } from '../../data/propertyListings';
import { useSpotFit } from '../../context/SpotFitContext';
import type { RecommendationResult } from '../../services/api';
import { getPropertyImageUrl } from '../../utils/propertyImageMapper';

type DisplayProperty = RecommendedProperty;
type SortKey = 'score' | 'rentAsc' | 'depositAsc' | 'areaDesc' | 'gradeDesc';
type AreaRangeKey = '전체' | 'small' | 'medium' | 'large' | 'xlarge';

const gradeOrder: Record<string, number> = { S: 5, A: 4, B: 3, C: 2, D: 1 };
const areaRangeLabels: Record<AreaRangeKey, string> = {
  전체: '전체',
  small: '20평 이하',
  medium: '21~50평',
  large: '51~100평',
  xlarge: '101평 이상',
};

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
    `입지 적합도 ${property.fit}점으로 다른 후보 매물과 비교되었습니다.`,
    '세부 점수와 반경 500m 상권 분석을 함께 확인할 수 있습니다.',
  ];
}

function matchesAreaRange(property: DisplayProperty, range: AreaRangeKey) {
  if (range === '전체') return true;
  if (range === 'small') return property.areaPyeong <= 20;
  if (range === 'medium') return property.areaPyeong > 20 && property.areaPyeong <= 50;
  if (range === 'large') return property.areaPyeong > 50 && property.areaPyeong <= 100;
  return property.areaPyeong >= 101;
}

export function UserPropertyComparePage() {
  const { recommendations, selectedListing, setSelectedListing } = useSpotFit();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [dealType, setDealType] = useState('전체');
  const [grade, setGrade] = useState('전체');
  const [maxRent, setMaxRent] = useState<number | ''>('');
  const [parkingOnly, setParkingOnly] = useState(false);
  const [propertyType, setPropertyType] = useState('전체');
  const [areaRange, setAreaRange] = useState<AreaRangeKey>('전체');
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
          .map<DisplayProperty | null>((recommendation, index) => {
            const property = propertyById.get(recommendationId(recommendation));
            if (!property) return null;
            return {
              ...property,
              rank: recommendation.rank ?? index + 1,
              fit: recommendation.score,
              status: recommendation.grade,
              recommendation,
              recommendationReasons: recommendation.reasons?.length ? recommendation.reasons : fallbackReasons(property),
              imageUrl: getPropertyImageUrl(property),
            };
          })
          .filter((property): property is DisplayProperty => property !== null)
      : properties.slice(0, 30).map((property) => ({ ...property, imageUrl: getPropertyImageUrl(property) }));

    return merged
      .filter((property) => dealType === '전체' || property.dealType === dealType)
      .filter((property) => grade === '전체' || property.grade === grade)
      .filter((property) => maxRent === '' || property.rentAmount <= maxRent || property.dealType === '매매')
      .filter((property) => !parkingOnly || property.parkingAvailable)
      .filter((property) => propertyType === '전체' || property.type === propertyType)
      .filter((property) => matchesAreaRange(property, areaRange))
      .sort((a, b) => {
        if (sortKey === 'rentAsc') return a.rentAmount - b.rentAmount;
        if (sortKey === 'depositAsc') return a.depositAmount - b.depositAmount;
        if (sortKey === 'areaDesc') return b.areaPyeong - a.areaPyeong;
        if (sortKey === 'gradeDesc') return (gradeOrder[b.grade] ?? 0) - (gradeOrder[a.grade] ?? 0);
        return hasRecommendationResults
          ? (a.recommendation?.rank ?? 9999) - (b.recommendation?.rank ?? 9999)
          : b.fit - a.fit;
      });
  }, [areaRange, dealType, grade, hasRecommendationResults, maxRent, parkingOnly, propertyById, propertyType, recommendationResults, sortKey]);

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
    setAreaRange('전체');
  }

  if (!selectedProperty) {
    return (
      <section className="page">
        <div className="page-title-row compact-title">
          <div>
            <h1>추천 매물 비교</h1>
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
          <h1>추천 매물 비교</h1>
          <p>
            입력한 창업 조건을 기준으로 추천 매물을 점수화하고 월세, 면적, 입지 조건을 비교합니다.
            현재 {visibleProperties.length}건의 후보를 확인할 수 있습니다.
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
        <label>면적
          <select value={areaRange} onChange={(event) => setAreaRange(event.target.value as AreaRangeKey)}>
            {(Object.keys(areaRangeLabels) as AreaRangeKey[]).map((key) => (
              <option value={key} key={key}>{areaRangeLabels[key]}</option>
            ))}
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
      </div>

      <PropertyRecommendationModal
        property={analysisProperty}
        isOpen={Boolean(analysisProperty)}
        onClose={() => setAnalysisProperty(null)}
      />
    </section>
  );
}
