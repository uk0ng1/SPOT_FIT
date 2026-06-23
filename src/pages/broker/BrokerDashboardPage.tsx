import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { BrokerPropertyCard } from '../../components/broker/BrokerPropertyCard';
import { LeadTable } from '../../components/broker/LeadTable';
import { WeeklyInquiryChart } from '../../components/broker/BrokerPerformanceChart';
import { brokerProperties, brokerStats } from '../../data/brokerMockData';

export function BrokerDashboardPage() {
  return (
    <section className="page broker-page">
      <div className="page-title-row">
        <div>
          <h1>중개사 대시보드</h1>
          <p>등록 매물 현황과 창업 희망 고객의 문의 흐름을 한눈에 확인하세요.</p>
        </div>
        <Link className="primary-btn" to="/broker/register">매물 등록 <ArrowRight size={20} /></Link>
      </div>
      <div className="kpi-grid">{brokerStats.map((stat) => <StatCard key={stat.label} {...stat} />)}</div>
      <div className="broker-dashboard-grid">
        <div className="ui-card">
          <div className="card-title-row"><h3>최근 등록 매물</h3><Link to="/broker/register">추가 등록</Link></div>
          <div className="broker-property-list">
            {brokerProperties.map((property) => <BrokerPropertyCard key={property.id} property={property} />)}
          </div>
        </div>
        <div className="ui-card">
          <div className="card-title-row"><h3>이번 주 문의 추이</h3><span>단위: 명</span></div>
          <WeeklyInquiryChart />
        </div>
      </div>
      <div className="ui-card">
        <div className="card-title-row"><h3>계약 가능성 높은 창업자</h3><Link to="/broker/leads">전체 문의 보기</Link></div>
        <LeadTable />
      </div>
    </section>
  );
}
