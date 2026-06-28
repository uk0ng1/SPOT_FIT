import { MapPin, X } from 'lucide-react';
import { useEffect } from 'react';
import type { RecommendedProperty } from './PropertyCompareTable';
import { PROPERTY_IMAGE_PLACEHOLDER } from '../../utils/propertyImageMapper';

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

export function PropertyRecommendationModal({ property, isOpen, onClose }: PropertyRecommendationModalProps) {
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

  const recommendation = property.recommendation;
  const analysis = recommendation?.marketAnalysis;
  const imageUrl = property.imageUrl ?? PROPERTY_IMAGE_PLACEHOLDER;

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
            </dl>
          </div>
        </div>

        <div className="property-modal-content">
          <section className="property-modal-section">
            <h4>추천 이유</h4>
            <ul className="modal-reason-list">
              {(recommendation?.reasons ?? property.recommendationReasons ?? []).slice(0, 5).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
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
