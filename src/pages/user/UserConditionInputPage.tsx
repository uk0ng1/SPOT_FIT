import { ArrowRight, Check, Coffee, Info, LocateFixed, RefreshCw, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { conditionOptions, previewReasons } from '../../data/userMockData';
import { MapMockup } from '../../components/user/MapMockup';

export function UserConditionInputPage() {
  const navigate = useNavigate();

  return (
    <section className="page condition-page">
      <div className="condition-intro">
        <h1>창업 조건 입력</h1>
        <p>업종, 예산, 타깃 고객을 입력하면 AI가 적합한 상권과 매물을 추천합니다.</p>
      </div>
      <div className="condition-card">
        <div className="form-column">
          <SelectField label="희망 업종" value={conditionOptions.business[0]} icon={<Coffee size={21} />} />
          <SelectField label="창업 예산" value={conditionOptions.budget[0]} icon={<Target size={21} />} />
          <TextField label="희망 지역" value="춘천시" />
          <Segment label="타깃 연령대" options={conditionOptions.age} active="20대" />
        </div>
        <div className="divider" />
        <div className="form-column">
          <Segment label="운영 형태" options={conditionOptions.operation} active="직원 1명" wide />
          <div className="range-field">
            <div className="field-label">매장 규모 <Info size={16} /><span>10평 ~ 20평</span></div>
            <div className="dual-range"><i /><b style={{ left: '28%', width: '30%' }} /><span style={{ left: '28%' }} /><span style={{ left: '58%' }} /></div>
            <div className="range-labels"><span>5평</span><span>10평</span><span>20평</span><span>30평</span><span>50평</span></div>
          </div>
          <div className="priority-field">
            <div className="field-label">우선 고려 요소 <Info size={16} /></div>
            <div className="chip-grid">
              {conditionOptions.priorities.map((item, index) => <button className={index < 3 ? `selected tone-${index}` : ''} key={item}>{item}{index < 3 && <Check size={16} />}</button>)}
            </div>
          </div>
        </div>
      </div>
      <div className="condition-bottom">
        <div className="cost-card">
          <h3>예상 월 고정 비용 <span>(입력 기반 추정)</span></h3>
          <div className="cost-equation">
            <Metric label="보증금" value="2,000만원" />
            <b>+</b>
            <Metric label="월세" value="150만원" />
            <b>+</b>
            <Metric label="인건비" value="180만원" />
            <b>=</b>
            <Metric label="월 예상 고정비" value="330만원" highlight />
          </div>
          <p>* 입력 조건과 지역 평균 데이터를 기반으로 산출한 추정치입니다.</p>
        </div>
        <div className="preview-reason-card">
          <div>
            <h3>입력 기반 추천 미리보기</h3>
            {previewReasons.map(({ icon: Icon, text, tone }) => <p key={text}><span className={`icon-dot ${tone}`}><Icon size={19} /></span>{text}</p>)}
          </div>
          <MapMockup compact markersOnly />
        </div>
      </div>
      <div className="button-row page-actions">
        <button className="primary-btn" onClick={() => navigate('/user/report')}>AI 분석 시작하기 <ArrowRight size={24} /></button>
        <button className="secondary-btn"><RefreshCw size={20} /> 초기화</button>
      </div>
    </section>
  );
}

function SelectField({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <label className="select-field"><span>{label} <Info size={15} /></span><button>{icon}{value}</button></label>
  );
}

function TextField({ label, value }: { label: string; value: string }) {
  return (
    <label className="select-field"><span>{label} <Info size={15} /></span><button><LocateFixed size={20} />{value}</button></label>
  );
}

function Segment({ label, options, active, wide = false }: { label: string; options: string[]; active: string; wide?: boolean }) {
  return (
    <div className="segment-field">
      <span>{label} <Info size={15} /></span>
      <div className={wide ? 'segment wide' : 'segment'}>
        {options.map((option) => <button className={option === active ? 'active' : ''} key={option}>{option}{option === active && <Check size={17} />}</button>)}
      </div>
    </div>
  );
}

function Metric({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return <div className={`metric ${highlight ? 'highlight' : ''}`}><span>{label}</span><strong>{value}</strong></div>;
}
