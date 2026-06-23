import { Bot, CalendarDays, ChevronDown, Settings2 } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { MapMockup } from '../../components/user/MapMockup';
import { RegionRankCard } from '../../components/user/RegionRankCard';
import { kpis } from '../../data/userMockData';

export function UserAnalysisReportPage() {
  return (
    <section className="page">
      <div className="page-title-row">
        <div><h1>AI 상권분석 리포트</h1><p>입력한 조건을 바탕으로 추천 상권과 핵심 데이터를 한눈에 확인하세요.</p></div>
        <div className="toolbar"><button><Settings2 size={19} /> 분석 조건 보기</button><button><CalendarDays size={19} /> 분석일 2026.06.23 <ChevronDown size={17} /></button></div>
      </div>
      <div className="analysis-layout">
        <div className="analysis-main">
          <MapMockup />
          <div className="kpi-grid">{kpis.map((kpi) => <StatCard key={kpi.label} {...kpi} />)}</div>
          <div className="ai-summary">
            <div className="icon-tile blue"><Bot size={31} /></div>
            <h3>AI 분석 요약</h3>
            <p>강남역 앞문 상권은 20대 유동인구 비율이 높고 카페/디저트 업종 수요가 선명합니다. 다만 경쟁 점포 수도 많아 차별화된 콘셉트와 테이크아웃 전략을 권장합니다.</p>
          </div>
        </div>
        <RegionRankCard />
      </div>
    </section>
  );
}
