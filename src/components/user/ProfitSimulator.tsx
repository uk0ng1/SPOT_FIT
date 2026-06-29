import { useEffect, useMemo, useState } from 'react';
import { Info, Save, Star, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChartCard } from '../ChartCard';
import { calculateBep, type BepPayload, type BepResult } from '../../services/api';
import { useSpotFit } from '../../context/SpotFitContext';
import { SIMULATION_SELECTED_PROPERTY_KEY } from './PropertyRecommendationModal';

type SimForm = {
  rent: number;
  maintenanceFee: number;
  deposit: number;
  premium: number;
  interiorCost: number;
  laborCost: number;
  materialCostRate: number;
  avgPrice: number;
  expectedCustomersPerDay: number;
  openDays: number;
  otherFixedCost: number;
};

type ScenarioKey = 'conservative' | 'standard' | 'optimistic';

type SimulationSelectedProperty = {
  id?: string;
  name?: string;
  title?: string;
  address?: string;
  monthlyRent?: number | string;
  rent?: number | string;
  deposit?: number | string;
  maintenanceFee?: number | string;
  managementFee?: number | string;
  premium?: number | string;
  area?: number | string;
  size?: string;
  floor?: number | string;
  dealType?: string;
  businessTypeRecommendation?: string;
  score?: number;
  recommendationScore?: number;
};

const defaultForm: SimForm = {
  rent: 120,
  maintenanceFee: 15,
  deposit: 2000,
  premium: 500,
  interiorCost: 1500,
  laborCost: 250,
  materialCostRate: 35,
  avgPrice: 5000,
  expectedCustomersPerDay: 60,
  openDays: 26,
  otherFixedCost: 50,
};

const scenarios: Array<{ key: ScenarioKey; label: string; multiplier: number }> = [
  { key: 'conservative', label: '보수 시나리오', multiplier: 0.7 },
  { key: 'standard', label: '기준 시나리오', multiplier: 1 },
  { key: 'optimistic', label: '낙관 시나리오', multiplier: 1.3 },
];

const scenarioInfo: Record<ScenarioKey, { title: string; lines: string[] }> = {
  conservative: {
    title: '보수 시나리오 기준',
    lines: [
      '기준 고객 수의 70%만 확보하는 상황을 가정합니다.',
      '수요가 예상보다 낮을 때의 수익 안정성을 확인하기 위한 시나리오입니다.',
    ],
  },
  standard: {
    title: '기준 시나리오 기준',
    lines: [
      '사용자가 입력한 객단가, 일평균 고객 수, 월 영업일 수를 그대로 적용합니다.',
      '가장 기본이 되는 수익성 판단 기준입니다.',
    ],
  },
  optimistic: {
    title: '낙관 시나리오 기준',
    lines: [
      '기준 고객 수의 130%를 확보하는 상황을 가정합니다.',
      '입지 강점, 홍보 효과, 유동인구 증가 등 긍정적 상황을 반영합니다.',
    ],
  },
};

function wonToManwon(value: number) {
  return Math.round(value / 10000);
}

function numberOrZero(value: string) {
  return value === '' ? 0 : Number(value);
}

function toSafeNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const cleaned = value.replace(/만원|원|평|,/g, '').trim();
  if (!cleaned || cleaned === '-' || cleaned === '매매') {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function readStoredSelectedProperty(): SimulationSelectedProperty | null {
  try {
    const raw = window.localStorage.getItem(SIMULATION_SELECTED_PROPERTY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SimulationSelectedProperty;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function getStateSelectedProperty(state: unknown): SimulationSelectedProperty | null {
  if (!state || typeof state !== 'object') return null;
  const selectedProperty = (state as { selectedProperty?: unknown }).selectedProperty;
  return selectedProperty && typeof selectedProperty === 'object'
    ? selectedProperty as SimulationSelectedProperty
    : null;
}

function applySelectedPropertyToForm(form: SimForm, property: SimulationSelectedProperty | null): SimForm {
  if (!property) return form;
  const rent = toSafeNumber(property.monthlyRent ?? property.rent);
  const maintenanceFee = toSafeNumber(property.maintenanceFee ?? property.managementFee);
  const deposit = toSafeNumber(property.deposit);
  const premium = toSafeNumber(property.premium);

  return {
    ...form,
    rent: rent && rent > 0 ? rent : form.rent,
    maintenanceFee: maintenanceFee !== null ? maintenanceFee : form.maintenanceFee,
    deposit: deposit && deposit > 0 ? deposit : form.deposit,
    premium: premium !== null ? premium : form.premium,
  };
}

function formatManwon(value: number) {
  return `${wonToManwon(value).toLocaleString()}만원`;
}

function formatRentInfo(value: unknown, fallback = '기본값') {
  const parsed = toSafeNumber(value);
  return parsed !== null ? `${parsed.toLocaleString('ko-KR')}만원` : fallback;
}

function formatAreaInfo(property: SimulationSelectedProperty) {
  const area = toSafeNumber(property.area ?? property.size);
  return area !== null ? `${area.toLocaleString('ko-KR')}평` : property.size ?? '면적 정보 없음';
}

export function ProfitSimulator() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    selectedListing,
    bepResult,
    setBepResult,
    scenarioResults,
    setScenarioResults,
    isBepLoading,
    setIsBepLoading,
    bepError,
    setBepError,
  } = useSpotFit();
  const selectedPropertyFromRoute = useMemo(
    () => getStateSelectedProperty(location.state) ?? readStoredSelectedProperty(),
    [location.state]
  );
  const [form, setForm] = useState<SimForm>(() => {
    if (selectedPropertyFromRoute) {
      return applySelectedPropertyToForm(defaultForm, selectedPropertyFromRoute);
    }
    return {
      ...defaultForm,
      rent: selectedListing?.rentAmount || defaultForm.rent,
      maintenanceFee: selectedListing?.maintenanceFeeAmount || defaultForm.maintenanceFee,
      deposit: selectedListing?.depositAmount || defaultForm.deposit,
      premium: selectedListing?.premiumAmount ?? defaultForm.premium,
    };
  });
  const [openInfo, setOpenInfo] = useState<ScenarioKey | null>(null);

  useEffect(() => {
    if (!selectedPropertyFromRoute) return;
    setForm((current) => applySelectedPropertyToForm(current, selectedPropertyFromRoute));
  }, [selectedPropertyFromRoute]);

  useEffect(() => {
    if (selectedPropertyFromRoute) return;
    if (!selectedListing) return;
    setForm((current) => ({
      ...current,
      rent: selectedListing.rentAmount,
      maintenanceFee: selectedListing.maintenanceFeeAmount,
      deposit: selectedListing.depositAmount,
      premium: selectedListing.premiumAmount,
    }));
  }, [selectedListing, selectedPropertyFromRoute]);

  const basePayload = useMemo<BepPayload>(() => ({
    rent: form.rent,
    maintenanceFee: form.maintenanceFee,
    deposit: form.deposit,
    premium: form.premium,
    interiorCost: form.interiorCost,
    laborCost: form.laborCost,
    materialCostRate: form.materialCostRate / 100,
    avgPrice: form.avgPrice,
    expectedCustomersPerDay: form.expectedCustomersPerDay,
    openDays: form.openDays,
    otherFixedCost: form.otherFixedCost,
  }), [form]);

  const chartData = scenarios
    .map((scenario) => {
      const result = scenarioResults[scenario.key];
      return result ? { name: scenario.label.replace(' 시나리오', ''), profit: wonToManwon(result.expectedProfit) } : null;
    })
    .filter((item): item is { name: string; profit: number } => Boolean(item));

  async function handleCalculate() {
    setIsBepLoading(true);
    setBepError('');
    try {
      const results = await Promise.all(
        scenarios.map((scenario) =>
          calculateBep({
            ...basePayload,
            expectedCustomersPerDay: Math.max(1, basePayload.expectedCustomersPerDay * scenario.multiplier),
          })
        )
      );

      const nextScenarioResults = {
        conservative: results[0],
        standard: results[1],
        optimistic: results[2],
      };

      setScenarioResults(nextScenarioResults);
      setBepResult(nextScenarioResults.standard);
    } catch (err) {
      setBepError(err instanceof Error ? err.message : 'BEP 계산 API 호출에 실패했습니다.');
    } finally {
      setIsBepLoading(false);
    }
  }

  return (
    <section className="page sim-page">
      <div className="sim-hero">
        <div>
          <span className="pill"><Star size={17} /> 제공값 기반 BEP 계산</span>
          <h1>수익성 시뮬레이션</h1>
          <p>
            {selectedPropertyFromRoute
              ? '선택 매물 기준으로 수익성을 계산합니다.'
              : selectedListing
                ? `${selectedListing.name}의 임대 조건을 기본값으로 불러왔습니다.`
              : '선택한 매물이 없으면 기본값으로 계산합니다. 매물 비교 화면에서 매물을 선택하면 임대 조건이 자동 반영됩니다.'}
            {' '}객단가, 예상 고객 수, 영업일 수를 바탕으로 월 예상매출과 손익분기점을 계산합니다.
          </p>
        </div>
      </div>

      {selectedPropertyFromRoute ? (
        <div className="simulation-selected-property">
          <span>선택 매물</span>
          <strong>{selectedPropertyFromRoute.name ?? selectedPropertyFromRoute.title ?? '선택한 매물'}</strong>
          <p>{selectedPropertyFromRoute.address ?? '주소 정보 없음'}</p>
          <small>
            월세 {formatRentInfo(selectedPropertyFromRoute.monthlyRent ?? selectedPropertyFromRoute.rent)}
            {' · '}보증금 {formatRentInfo(selectedPropertyFromRoute.deposit)}
            {' · '}{formatAreaInfo(selectedPropertyFromRoute)}
            {' · '}{selectedPropertyFromRoute.floor ?? '층수 정보 없음'}
          </small>
        </div>
      ) : (
        <div className="simulation-selected-property muted">
          <span>선택 매물</span>
          <strong>매물을 선택하면 임대 조건이 자동으로 반영됩니다.</strong>
        </div>
      )}

      <div className="sim-layout">
        <div>
          <div className="sim-control-card sim-form-grid">
            <NumberField label="월세" value={form.rent} unit="만원" onChange={(value) => setForm((current) => ({ ...current, rent: value }))} />
            <NumberField label="관리비" value={form.maintenanceFee} unit="만원" onChange={(value) => setForm((current) => ({ ...current, maintenanceFee: value }))} />
            <NumberField label="보증금" value={form.deposit} unit="만원" onChange={(value) => setForm((current) => ({ ...current, deposit: value }))} />
            <NumberField label="권리금" value={form.premium} unit="만원" onChange={(value) => setForm((current) => ({ ...current, premium: value }))} />
            <NumberField label="인테리어비" value={form.interiorCost} unit="만원" onChange={(value) => setForm((current) => ({ ...current, interiorCost: value }))} />
            <NumberField label="인건비" value={form.laborCost} unit="만원" onChange={(value) => setForm((current) => ({ ...current, laborCost: value }))} />
            <NumberField label="재료비율" value={form.materialCostRate} unit="%" onChange={(value) => setForm((current) => ({ ...current, materialCostRate: value }))} />
            <NumberField label="객단가" value={form.avgPrice} unit="원" onChange={(value) => setForm((current) => ({ ...current, avgPrice: value }))} />
            <NumberField label="일평균 예상 고객 수" value={form.expectedCustomersPerDay} unit="명" onChange={(value) => setForm((current) => ({ ...current, expectedCustomersPerDay: value }))} />
            <NumberField label="월 영업일 수" value={form.openDays} unit="일" onChange={(value) => setForm((current) => ({ ...current, openDays: value }))} />
            <NumberField label="기타 고정비" value={form.otherFixedCost} unit="만원" onChange={(value) => setForm((current) => ({ ...current, otherFixedCost: value }))} />
            {bepError && <p className="api-error full-span">{bepError}</p>}
            <button className="primary-wide full-span" type="button" onClick={handleCalculate} disabled={isBepLoading}>
              {isBepLoading ? '3개 시나리오 계산 중...' : 'BEP 계산하기'}
            </button>
          </div>

          <div className="sim-metrics">
            <Metric label="기준 월 예상매출" value={bepResult ? formatManwon(bepResult.monthlySales) : '계산 후 표시'} />
            <Metric label="기준 월 고정비" value={bepResult ? formatManwon(bepResult.fixedCost) : '계산 후 표시'} highlight />
            <Metric label="기준 예상 순이익" value={bepResult ? formatManwon(bepResult.expectedProfit) : '계산 후 표시'} />
          </div>
        </div>

        <div className="sim-results">
          <div className="profit-card">
            <div>
              <h3>기준 시나리오 결과 <Info size={17} /></h3>
              <strong>{bepResult ? formatManwon(bepResult.expectedProfit) : '계산 전'}</strong>
              <span>{bepResult ? `수익률 ${bepResult.profitMargin}%` : '버튼을 눌러 BEP를 계산하세요'}</span>
            </div>
            <div className="money-icon">₩</div>
          </div>

          {chartData.length > 0 && <ChartCard data={chartData} />}

          {bepResult ? (
            <div className="scenario-result-grid">
              {scenarios.map((scenario) => (
                <ScenarioCard
                  key={scenario.key}
                  scenarioKey={scenario.key}
                  label={scenario.label}
                  multiplier={scenario.multiplier}
                  baseCustomers={form.expectedCustomersPerDay}
                  result={scenarioResults[scenario.key]}
                  openInfo={openInfo}
                  onToggleInfo={(key) => setOpenInfo((current) => (current === key ? null : key))}
                />
              ))}
            </div>
          ) : (
            <div className="guide-card">
              <div className="icon-tile blue"><Info size={26} /></div>
              <p><strong>계산 대기</strong>입력값을 조정한 뒤 BEP 계산하기 버튼을 누르면 보수/기준/낙관 시나리오가 표시됩니다.</p>
            </div>
          )}

          <p className="footnote">
            * BEP 일 방문객은 입력한 객단가, 재료비율, 고정비를 기준으로 손익분기점에 도달하기 위해 필요한 일평균 방문객 수입니다.
          </p>

          <div className="button-row">
            <button className="save-btn" type="button" onClick={() => navigate('/user/report')}>
              <Save size={22} /> AI 입지 리포트 생성
            </button>
            <Link className="secondary-btn" to="/user/properties">추천 매물 비교로 이동</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScenarioCard({
  scenarioKey,
  label,
  multiplier,
  baseCustomers,
  result,
  openInfo,
  onToggleInfo,
}: {
  scenarioKey: ScenarioKey;
  label: string;
  multiplier: number;
  baseCustomers: number;
  result: BepResult | null;
  openInfo: ScenarioKey | null;
  onToggleInfo: (key: ScenarioKey) => void;
}) {
  const info = scenarioInfo[scenarioKey];
  const customers = Math.round(baseCustomers * multiplier);
  const isOpen = openInfo === scenarioKey;

  if (!result) return null;

  return (
    <article className={`scenario-result-card ${scenarioKey === 'standard' ? 'active' : ''}`}>
      <div className="scenario-card-title">
        <h3>{label}</h3>
        <button
          type="button"
          className="scenario-info-button"
          onClick={() => onToggleInfo(scenarioKey)}
          aria-label={`${label} 기준 설명 보기`}
        >
          <Info size={15} />
        </button>
        {isOpen && (
          <div className="scenario-popover">
            <button type="button" className="scenario-popover-close" onClick={() => onToggleInfo(scenarioKey)} aria-label="설명 닫기">
              <X size={14} />
            </button>
            <strong>{info.title}</strong>
            {info.lines.map((line) => <p key={line}>{line}</p>)}
            <small>월 예상매출은 매물 자체 정보가 아니라 사용자가 입력한 객단가, 예상 고객 수, 영업일 수를 기반으로 계산한 값입니다.</small>
          </div>
        )}
      </div>
      <dl>
        <div><dt>일평균 고객 수</dt><dd>{customers.toLocaleString()}명</dd></div>
        <div><dt>월 예상매출</dt><dd>{formatManwon(result.monthlySales)}</dd></div>
        <div><dt>월 고정비</dt><dd>{formatManwon(result.fixedCost)}</dd></div>
        <div><dt>월 변동비</dt><dd>{formatManwon(result.variableCost)}</dd></div>
        <div><dt>예상 순이익</dt><dd>{formatManwon(result.expectedProfit)}</dd></div>
        <div><dt>BEP 매출</dt><dd>{formatManwon(result.bepSales)}</dd></div>
        <div><dt>BEP 일 방문객</dt><dd>{result.bepCustomersPerDay.toLocaleString()}명</dd></div>
        <div><dt>초기비용</dt><dd>{formatManwon(result.initialCost)}</dd></div>
        <div><dt>수익률</dt><dd>{result.profitMargin}%</dd></div>
      </dl>
    </article>
  );
}

function NumberField({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (value: number) => void }) {
  return (
    <label className="sim-number-field">
      <span>{label}</span>
      <input type="number" value={value} onChange={(event) => onChange(numberOrZero(event.target.value))} />
      <em>{unit}</em>
    </label>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className={`metric ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}
