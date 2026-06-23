import { useMemo, useState } from 'react';
import { Info, Save, Star } from 'lucide-react';
import { simulatorDefaults } from '../../data/userMockData';
import { SimulatorSlider } from '../SimulatorSlider';
import { ChartCard } from '../ChartCard';

type SimKey = (typeof simulatorDefaults)[number]['key'];

export function ProfitSimulator() {
  const [values, setValues] = useState<Record<SimKey, number>>(
    Object.fromEntries(simulatorDefaults.map((item) => [item.key, item.value])) as Record<SimKey, number>
  );

  const result = useMemo(() => {
    const variableCost = values.sales * (values.costRate / 100);
    const fixedCost = values.labor + values.rent + values.maintenance + values.etc;
    const profit = Math.round(values.sales - variableCost - fixedCost);
    const contributionRate = 1 - values.costRate / 100;
    const breakEven = Math.round(fixedCost / contributionRate);
    const margin = Number(((profit / values.sales) * 100).toFixed(1));
    const scenario = [1000, 1500, 2000].map((sales) => ({
      name: `${sales.toLocaleString()}만원`,
      profit: Math.round(sales - sales * (values.costRate / 100) - fixedCost),
    }));
    return { fixedCost, contributionRate, breakEven, profit, margin, scenario };
  }, [values]);

  return (
    <section className="page sim-page">
      <div className="sim-hero">
        <div>
          <span className="pill"><Star size={17} /> 데이터 기반 수익 예측으로 선명한 의사결정</span>
          <h1>손익분기점과 월 수익 시뮬레이션</h1>
          <p>매출과 비용 조건을 조정하며 예상 순이익과 손익분기점을 실시간으로 확인하세요.</p>
        </div>
      </div>
      <div className="sim-layout">
        <div>
          <div className="sim-control-card">
            {simulatorDefaults.map(({ key: simKey, ...item }) => (
              <SimulatorSlider
                key={simKey}
                {...item}
                value={values[simKey]}
                onChange={(value) => setValues((current) => ({ ...current, [simKey]: value }))}
              />
            ))}
          </div>
          <div className="sim-metrics">
            <Metric label="총 고정비" value={`${result.fixedCost.toLocaleString()}만원`} />
            <Metric label="공헌이익률" value={`${Math.round(result.contributionRate * 100)}%`} highlight />
            <Metric label="손익분기 매출" value={`${result.breakEven.toLocaleString()}만원`} />
          </div>
        </div>
        <div className="sim-results">
          <div className="profit-card">
            <div><h3>예상 월 순이익 <Info size={17} /></h3><strong>{result.profit.toLocaleString()}만원</strong><span>이익률 {result.margin}%</span></div>
            <div className="money-icon">₩</div>
          </div>
          <ChartCard data={result.scenario} />
          <div className="scenario-grid">
            {result.scenario.map((item, index) => <article className={index === 1 ? 'active' : ''} key={item.name}><span>{['보수 시나리오', '기준 시나리오', '성장 시나리오'][index]}</span><small>월 매출 {item.name}</small><strong>{item.profit.toLocaleString()}만원</strong><em>이익률 {((item.profit / Number(item.name.replace(/[^0-9]/g, ''))) * 100).toFixed(1)}%</em></article>)}
          </div>
          <div className="guide-card"><div className="icon-tile blue"><Info size={26} /></div><p><strong>해석 가이드</strong>현재 조건에서는 월 {result.breakEven.toLocaleString()}만원 이상 매출이 발생해야 손익분기점을 넘길 수 있습니다.</p></div>
          <button className="save-btn"><Save size={22} /> 리포트 저장</button>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className={`metric ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}
