import { MapPin, X } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RecommendedProperty } from './PropertyCompareTable';
import { PROPERTY_IMAGE_PLACEHOLDER } from '../../utils/propertyImageMapper';

export const SIMULATION_SELECTED_PROPERTY_KEY = 'spotfit:selectedProperty';

type PropertyRecommendationModalProps = {
  property: RecommendedProperty | null;
  isOpen: boolean;
  onClose: () => void;
};

const scoreLabels = [
  ['conditionScore', '조건 적합도'],
  ['trafficScore', '유동인구'],
  ['targetScore', '타깃 고객 적합도'],
  ['competitionScore', '경쟁 강도'],
  ['rentScore', '임대료 부담'],
] as const;

function parseFloor(propertyType: string) {
  if (propertyType.includes('지하')) return '지하';
  if (propertyType.includes('1층') || propertyType.includes('코너')) return '1층';
  if (propertyType.includes('2층')) return '2층';
  if (propertyType.includes('3층')) return '3층 이상';
  return propertyType;
}

function toSimulationProperty(property: RecommendedProperty) {
  return {
    id: property.id,
    name: property.name,
    title: property.name,
    address: property.location,
    monthlyRent: property.rentAmount,
    rent: property.rentAmount,
    deposit: property.depositAmount,
    maintenanceFee: property.maintenanceFeeAmount,
    managementFee: property.maintenanceFeeAmount,
    premium: property.premiumAmount,
    area: property.areaPyeong,
    size: property.size,
    floor: parseFloor(property.type),
    dealType: property.dealType,
    businessTypeRecommendation: property.industry,
    score: property.fit,
    recommendationScore: property.recommendation?.score ?? property.fit,
  };
}

export function PropertyRecommendationModal({ property, isOpen, onClose }: PropertyRecommendationModalProps) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return undefined;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !property) return null;

  const currentProperty = property;
  const recommendation = currentProperty.recommendation;
  const analysis = recommendation?.marketAnalysis;
  const imageUrl = currentProperty.imageUrl ?? PROPERTY_IMAGE_PLACEHOLDER;
  const reasons = (recommendation?.reasons ?? currentProperty.recommendationReasons ?? [
    '입력 조건을 기준으로 후보 매물과 비교한 결과입니다.',
    '임대 조건과 면적, 입지 정보를 함께 검토할 수 있습니다.',
    '최종 계약 전 현장 방문과 주변 경쟁 현황 확인이 필요합니다.',
  ]).slice(0, 5);

  function handleSimulation() {
    const selectedProperty = toSimulationProperty(currentProperty);
    try {
      window.localStorage.setItem(SIMULATION_SELECTED_PROPERTY_KEY, JSON.stringify(selectedProperty));
    } catch {
      // Navigation state still carries the selected property when storage is unavailable.
    }
    onClose();
    navigate('/user/simulator', { state: { selectedProperty } });
  }

  return (
    <div className="property-modal-backdrop" role="presentation" onClick={onClose}>
      <article
        className="property-recommendation-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`${property.name} 추천 상세 정보`}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="modal-close-button" type="button" onClick={onClose} aria-label="상세 모달 닫기">
          <X size={22} />
        </button>

        <div className="property-modal-hero">
          <img
            src={imageUrl}
            alt={`${property.name} 건물 사진`}
            onError={(event) => {
              event.currentTarget.src = PROPERTY_IMAGE_PLACEHOLDER;
            }}
          />
          <div className="property-modal-summary">
            <span className={`rank-badge ${property.color}`}>{recommendation?.rank ?? property.rank}</span>
            <h3>{property.name}</h3>
            <p><MapPin size={17} /> {property.location}</p>
            <div className="modal-score-row">
              <strong>{property.fit}점</strong>
              <span>입지 적합도</span>
            </div>
            <dl>
              <div><dt>읍면동</dt><dd>{property.dong}</dd></div>
              <div><dt>매물유형</dt><dd>{property.type}</dd></div>
              <div><dt>면적</dt><dd>{property.size}</dd></div>
              <div><dt>층수</dt><dd>{property.type}</dd></div>
              <div><dt>월세</dt><dd>{property.rent}</dd></div>
              <div><dt>보증금</dt><dd>{property.deposit}</dd></div>
              <div><dt>관리비</dt><dd>{property.fee}</dd></div>
              <div><dt>권리금</dt><dd>{property.premium}</dd></div>
            </dl>
          </div>
        </div>

        <div className="property-modal-content">
          <section className="property-modal-section">
            <h4>추천 이유</h4>
            <ul className="modal-reason-list">
              {reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
          </section>

          {recommendation?.scores && (
            <section className="property-modal-section">
              <h4>세부 점수</h4>
              <div className="modal-score-grid">
                {scoreLabels.map(([key, label]) => (
                  <div key={key}>
                    <span>{label}</span>
                    <b>{recommendation.scores?.[key] ?? 0}</b>
                  </div>
                ))}
              </div>
            </section>
          )}

          {analysis && (
            <section className="property-modal-section full-span">
              <h4>반경 500m 상권 분석</h4>
              <div className="modal-market-grid">
                <Metric label="총 이용자 수" value={`${analysis.totalVisitors.toLocaleString('ko-KR')}명`} />
                <Metric label="목표 성별 비율" value={`${analysis.targetGenderRatio}%`} />
                <Metric label="목표 연령 비율" value={`${analysis.targetAgeRatio}%`} />
                <Metric label="동일 업종 경쟁업체" value={`${analysis.competitorCount}곳`} />
                <Metric label="읍면동" value={analysis.district} />
              </div>
            </section>
          )}

          {analysis?.salesInfo && (
            <section className="property-modal-section full-span">
              <h4>지역 상권 매출 참고 정보</h4>
              <div className="modal-sales-grid">
                <Metric label="업종" value={analysis.salesInfo.industry} />
                <Metric label="매출액" value={analysis.salesInfo.salesAmount} />
                <Metric label="기준일자" value={analysis.salesInfo.basisDate} />
                <Metric label="salesLevel" value={analysis.salesInfo.salesLevel} />
              </div>
              <p className="modal-note">상권 매출 데이터는 지역 규모 참고용으로만 표시됩니다.</p>
            </section>
          )}
        </div>

        <div className="property-modal-actions">
          <button className="secondary-wide" type="button" onClick={onClose}>닫기</button>
          <button className="primary-wide" type="button" onClick={handleSimulation}>수익성 시뮬레이션하기</button>
        </div>
      </article>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="modal-info-tile">
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}
