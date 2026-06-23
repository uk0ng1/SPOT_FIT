import { Download } from 'lucide-react';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import { IndustryRatioDonut, PropertyInquiryBarChart } from '../../components/broker/BrokerPerformanceChart';
import { brokerAnalyticsStats } from '../../data/brokerMockData';

export function BrokerAnalyticsPage() {
  return (
    <section className="page broker-page">
      <div className="page-title-row">
        <div>
          <h1>매물 성과 분석</h1>
          <p>등록 매물의 조회, 저장, 문의 데이터를 분석해 계약 가능성을 확인하세요.</p>
        </div>
        <Button><Download size={18} /> 리포트 저장</Button>
      </div>
      <div className="kpi-grid">{brokerAnalyticsStats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
      <div className="analytics-grid">
        <div className="ui-card">
          <div className="card-title-row"><h3>매물별 문의 수</h3><span>건</span></div>
          <PropertyInquiryBarChart />
        </div>
        <div className="ui-card">
          <div className="card-title-row"><h3>창업자 희망 업종 비율</h3><span>%</span></div>
          <IndustryRatioDonut />
        </div>
      </div>
      <div className="analytics-bottom">
        <div className="ui-card ai-insight-card">
          <h3>AI 성과 해석</h3>
          <p>강남역 앞문 A매물은 카페/디저트 업종 창업자에게 가장 높은 관심을 받고 있습니다. 월세가 낮고 대학가 유동인구가 높아 예산 5천만원 이하 창업자에게 적합합니다. 문의 전환율을 높이기 위해 권리금 여부와 내부 사진 정보를 추가하는 것이 좋습니다.</p>
        </div>
      </div>
    </section>
  );
}
