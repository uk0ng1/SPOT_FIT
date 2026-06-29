import {
  ArrowRight,
  Building2,
  Check,
  Coffee,
  LocateFixed,
  MoreHorizontal,
  RefreshCw,
  Scissors,
  ShoppingBag,
  Sparkles,
  Store,
  Target,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MapMockup } from '../../components/user/MapMockup';
import { properties } from '../../data/propertyListings';
import { recommendStartupLocations } from '../../services/api';
import { useSpotFit } from '../../context/SpotFitContext';

type BusinessOption = {
  label: string;
  icon: LucideIcon;
  description: string;
};

const businessOptions: BusinessOption[] = [
  { label: '카페', icon: Coffee, description: '유동인구와 접근성이 중요한 업종' },
  { label: '음식점', icon: Store, description: '면적, 주차, 주변 상권을 함께 고려' },
  { label: '미용', icon: Scissors, description: '주거지 접근성과 고정 고객 확보가 중요' },
  { label: '편의점/소매', icon: ShoppingBag, description: '접근성, 유동인구, 생활 수요 중심' },
  { label: '기타', icon: MoreHorizontal, description: '입지 조건을 종합적으로 평가' },
];

const targetAgeOptions = ['10대', '20대', '30대', '40대', '50대 이상', '가족단위'];
const floorOptions = ['1층', '2층', '3층 이상', '지하'];
const operationOptions = ['1인 운영', '직원 1명', '직원 2~3명', '직원 4명 이상'];
const priorityOptions = ['낮은 월세', '높은 유동인구', '주차 가능', '넓은 면적', '상권등급', '낮은 초기비용', '접근성', '권리금 없음'];
const defaultPriorityFactors = ['낮은 월세', '주차 가능'];

function getAreaRange(storeSize: number) {
  if (storeSize <= 30) {
    return {
      minArea: Math.max(5, storeSize - 10),
      maxArea: storeSize + 10,
    };
  }

  if (storeSize <= 100) {
    return {
      minArea: Math.max(5, storeSize - 20),
      maxArea: storeSize + 20,
    };
  }

  return {
    minArea: Math.max(5, storeSize - 40),
    maxArea: Math.min(220, storeSize + 40),
  };
}

export function UserConditionInputPage() {
  const navigate = useNavigate();
  const {
    startupConditions,
    setStartupConditions,
    setSelectedListing,
    setRecommendations,
    isRecommendLoading,
    setIsRecommendLoading,
    recommendError,
    setRecommendError,
  } = useSpotFit();
  const { businessType, targetAge, operationType, storeSize, priorityFactors, budgetRent, budgetDeposit, needParking, preferredFloor = 1 } = startupConditions;

  const selectedBusiness = businessOptions.find((option) => option.label === businessType) ?? businessOptions[0];
  const SelectedBusinessIcon = selectedBusiness.icon;
  const { minArea, maxArea } = getAreaRange(storeSize);
  const numericRent = budgetRent === '' ? undefined : budgetRent;
  const numericDeposit = budgetDeposit === '' ? undefined : budgetDeposit;

  function togglePriorityFactor(factor: string) {
    const nextFactors = priorityFactors.includes(factor)
      ? priorityFactors.filter((item) => item !== factor)
      : [...priorityFactors, factor];
    setStartupConditions({
      priorityFactors: nextFactors,
      needParking: factor === '주차 가능' ? nextFactors.includes('주차 가능') : needParking,
    });
  }

  function resetConditions() {
    setStartupConditions({
      businessType: '카페',
      targetAge: '20대',
      operationType: '직원 1명',
      storeSize: 20,
      priorityFactors: defaultPriorityFactors,
      budgetRent: 120,
      budgetDeposit: 2000,
      needParking: true,
      minArea: 10,
      maxArea: 30,
      preferredFloor: 1,
    });
    setRecommendError('');
  }

  function parseFloorOption(value: string) {
    if (value.includes('지하')) return -1;
    if (value.includes('2')) return 2;
    if (value.includes('3')) return 3;
    return 1;
  }

  function formatFloor(value: number) {
    if (value < 0) return '지하';
    if (value >= 3) return '3층 이상';
    return `${value}층`;
  }

  async function handleRecommend() {
    setIsRecommendLoading(true);
    setRecommendError('');
    try {
      const startupBudget = (numericDeposit ?? 0) + ((numericRent ?? 0) * 12);
      const target = targetAge === '가족단위' ? targetAge : `${targetAge}여성`;
      const results = await recommendStartupLocations({
        industry: businessType,
        budget: startupBudget || 7000,
        target,
        area: storeSize,
        minArea,
        maxArea,
        floor: preferredFloor,
      });
      setRecommendations(results);
      const topListing = properties.find((property) => property.id === results[0]?.id) ?? properties[0] ?? null;
      setSelectedListing(topListing);
      navigate('/user/properties');
    } catch (err) {
      setRecommendError(err instanceof Error ? err.message : '추천 API 호출에 실패했습니다.');
    } finally {
      setIsRecommendLoading(false);
    }
  }

  return (
    <section className="page condition-page">
      <div className="condition-intro">
        <span className="pill"><Sparkles size={17} /> 입력 조건 기반 추천</span>
        <h1>입지 조건 입력</h1>
        <p>희망 업종, 예산, 매장 면적, 운영 조건을 입력하면 추천 가능한 상가 매물의 입지 적합도를 분석합니다.</p>
      </div>

      <div className="condition-card">
        <div className="form-column">
          <SummaryField label="희망 업종" value={businessType} icon={SelectedBusinessIcon} />
          <div className="business-option-grid">
            {businessOptions.map(({ label, icon: Icon, description }) => {
              const selected = label === businessType;
              return (
                <button
                  type="button"
                  className={`business-option ${selected ? 'active' : ''}`}
                  key={label}
                  onClick={() => setStartupConditions({ businessType: label })}
                >
                  <span className="business-option-icon"><Icon size={22} /></span>
                  <strong>{label}</strong>
                  <small>{description}</small>
                  {selected && <Check size={17} />}
                </button>
              );
            })}
          </div>

          <div className="budget-input-grid">
            <label>
              <span>희망 월세</span>
              <input
                type="number"
                min={0}
                value={budgetRent}
                placeholder="예: 120"
                onChange={(event) => setStartupConditions({ budgetRent: event.target.value === '' ? '' : Number(event.target.value) })}
              />
              <em>만원</em>
            </label>
            <label>
              <span>희망 보증금</span>
              <input
                type="number"
                min={0}
                value={budgetDeposit}
                placeholder="예: 2000"
                onChange={(event) => setStartupConditions({ budgetDeposit: event.target.value === '' ? '' : Number(event.target.value) })}
              />
              <em>만원</em>
            </label>
          </div>

          <SummaryField label="희망 지역" value="춘천시" icon={LocateFixed} />
          <ButtonSegment label="주요 고객층" options={targetAgeOptions} value={targetAge} onChange={(value) => setStartupConditions({ targetAge: value })} />
          <ButtonSegment
            label="희망 층수"
            options={floorOptions}
            value={formatFloor(preferredFloor)}
            onChange={(value) => setStartupConditions({ preferredFloor: parseFloorOption(value) })}
          />
        </div>

        <div className="divider" />

        <div className="form-column">
          <ButtonSegment label="운영 인원" options={operationOptions} value={operationType} onChange={(value) => setStartupConditions({ operationType: value })} wide />

          <div className="range-field">
            <label className="field-label" htmlFor="store-size">
              희망 매장 면적 <span>{storeSize}평</span>
            </label>
            <input
              id="store-size"
              className="store-size-slider"
              type="range"
              min={5}
              max={180}
              step={5}
              value={storeSize}
              onChange={(event) => {
                const nextSize = Number(event.target.value);
                const nextRange = getAreaRange(nextSize);
                setStartupConditions({
                  storeSize: nextSize,
                  minArea: nextRange.minArea,
                  maxArea: nextRange.maxArea,
                });
              }}
            />
            <div className="range-labels"><span>5평</span><span>30평</span><span>60평</span><span>100평</span><span>150평</span><span>180평</span></div>
          </div>

          <div className="priority-field">
            <div className="field-label">입지 우선 조건</div>
            <div className="chip-grid priority-grid">
              {priorityOptions.map((factor, index) => {
                const selected = priorityFactors.includes(factor);
                return (
                  <button
                    type="button"
                    className={selected ? `selected tone-${index % 3}` : ''}
                    key={factor}
                    onClick={() => togglePriorityFactor(factor)}
                  >
                    {factor}{selected && <Check size={16} />}
                  </button>
                );
              })}
            </div>
          </div>

          {recommendError && <p className="api-error">{recommendError}</p>}
        </div>
      </div>

      <div className="condition-bottom">
        <div className="cost-card">
          <h3>입력 조건 요약</h3>
          <p>입력한 조건은 추천 점수 산정과 매물 비교 기준에 반영됩니다.</p>
          <div className="condition-summary-grid">
            <Metric label="희망 업종" value={businessType} />
            <Metric label="주요 고객층" value={targetAge} />
            <Metric label="운영 인원" value={operationType} />
            <Metric label="희망 면적" value={`${storeSize}평`} highlight />
          </div>
          <p>입지 우선 조건: {priorityFactors.length ? priorityFactors.join(', ') : '선택 없음'}</p>
        </div>

        <div className="preview-reason-card">
          <div>
            <h3>추천 미리보기</h3>
            <p><span className="icon-dot mint"><SelectedBusinessIcon size={19} /></span>선택한 업종과 예산 조건을 기준으로 매물 후보를 선별합니다.</p>
            <p><span className="icon-dot violet"><Target size={19} /></span>월세, 면적, 층수, 유동인구 등 조건을 추천 점수에 반영합니다.</p>
            <p><span className="icon-dot blue"><Building2 size={19} /></span>추천 결과는 매물 비교와 AI 리포트에서 이어서 확인할 수 있습니다.</p>
          </div>
          <MapMockup compact markersOnly />
        </div>
      </div>

      <div className="button-row page-actions">
        <button className="primary-btn" type="button" onClick={handleRecommend} disabled={isRecommendLoading}>
          {isRecommendLoading ? '추천 계산 중...' : '추천 매물 확인하기'} <ArrowRight size={24} />
        </button>
        <button className="secondary-btn" type="button" onClick={resetConditions}><RefreshCw size={20} /> 입력값 초기화</button>
      </div>
    </section>
  );
}

function SummaryField({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <button type="button"><Icon size={20} />{value}</button>
    </label>
  );
}

function ButtonSegment({
  label,
  options,
  value,
  onChange,
  wide = false,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  wide?: boolean;
}) {
  return (
    <div className="segment-field">
      <span>{label}</span>
      <div className={wide ? 'segment wide' : 'segment'}>
        {options.map((option) => (
          <button type="button" className={option === value ? 'active' : ''} key={option} onClick={() => onChange(option)}>
            {option}{option === value && <Check size={17} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className={`metric ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}
