import { MapPin } from 'lucide-react';
import type { PropertyListing } from '../../data/propertyListings';
import type { RecommendationResult } from '../../services/api';
import { PROPERTY_IMAGE_PLACEHOLDER } from '../../utils/propertyImageMapper';

export type RecommendedProperty = PropertyListing & {
  recommendation?: RecommendationResult;
  recommendationReasons?: string[];
  imageUrl?: string;
};

type PropertyCompareTableProps = {
  properties: RecommendedProperty[];
  selected: number;
  onSelect: (index: number) => void;
};

export function PropertyCompareTable({ properties, selected, onSelect }: PropertyCompareTableProps) {
  return (
    <div className="property-table">
      <div className="table-head">
        <span>매물 정보</span>
        <span>보증금</span>
        <span>월세</span>
        <span>관리비</span>
        <span>권리금</span>
        <span>면적</span>
        <span>주차</span>
        <span>적합도</span>
      </div>
      {properties.map((property, index) => (
        <button
          className={`property-row ${selected === index ? 'selected' : ''}`}
          key={property.id}
          onClick={() => onSelect(index)}
          type="button"
        >
          <img
            className="property-thumb"
            src={property.imageUrl ?? PROPERTY_IMAGE_PLACEHOLDER}
            alt={`${property.name} 건물 사진`}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.src = PROPERTY_IMAGE_PLACEHOLDER;
            }}
          />
          <div className="property-info">
            <strong>
              <span className={`rank-badge ${property.color}`}>{property.rank}</span>
              {property.name}
            </strong>
            <p>{property.location}</p>
            <small>
              <MapPin size={15} /> {property.dealType} · {property.type} · {property.grade}등급
            </small>
            {property.recommendation?.reasons?.length ? (
              <div className="recommend-reasons">
                {property.recommendation.reasons.slice(0, 3).map((reason) => <span key={reason}>{reason}</span>)}
              </div>
            ) : null}
            {property.recommendation?.scores ? (
              <div className="score-breakdown">
                <span>조건 {property.recommendation.scores.conditionScore}</span>
                <span>유동 {property.recommendation.scores.trafficScore}</span>
                <span>타깃 {property.recommendation.scores.targetScore}</span>
                <span>경쟁 {property.recommendation.scores.competitionScore}</span>
                <span>임대 {property.recommendation.scores.rentScore}</span>
              </div>
            ) : null}
          </div>
          <dl>
            <div><dt>보증금</dt><dd>{property.deposit}</dd></div>
            <div><dt>월세</dt><dd>{property.rent}</dd></div>
            <div><dt>관리비</dt><dd>{property.fee}</dd></div>
            <div><dt>권리금</dt><dd>{property.premium}</dd></div>
            <div><dt>면적</dt><dd>{property.size}</dd></div>
            <div><dt>주차</dt><dd>{property.parking}</dd></div>
          </dl>
          <div className={`fit-score ${property.color}`}>
            <b>{property.fit}점</b>
            <span>{property.recommendation?.rank ? `${property.recommendation.rank}위` : property.status}</span>
          </div>
        </button>
      ))}
      <p className="footnote">
        * 매물 추천 점수는 입력 조건과 매물 데이터에 대한 룰 기반 계산 결과입니다. 매출은 매물 기본 정보가 아니며 수익성 시뮬레이터에서 계산됩니다.
      </p>
    </div>
  );
}
