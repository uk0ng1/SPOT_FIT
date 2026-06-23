import { ArrowRight, ChevronDown, Info, LocateFixed, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FeatureCard } from '../../components/FeatureCard';
import { StatCard } from '../../components/common/StatCard';
import { MapMockup } from '../../components/user/MapMockup';
import { dashboardBadges, features, kpis, regions } from '../../data/userMockData';

export function LandingPage() {
  return (
    <section className="page landing">
      <div className="hero-grid">
        <div className="hero-copy">
          <span className="pill"><Sparkles size={18} /> 창업과 매물 연결을 데이터로 선명하게</span>
          <h1>SPOT FIT으로 <em>상권, 매물, 리드</em>를 한 번에 관리하세요</h1>
          <p>예비 창업자는 상권과 수익성을 분석하고, 중개사는 매물을 창업 수요와 연결해 더 빠르게 계약 기회를 찾습니다.</p>
          <div className="button-row">
            <Link className="primary-btn" to="/select-role">시작하기 <ArrowRight size={24} /></Link>
            <Link className="secondary-btn" to="/user/report">데모 보기 <span>→</span></Link>
          </div>
          <div className="badge-row">
            {dashboardBadges.map(({ icon: Icon, title, desc }) => (
              <div className="mini-badge" key={title}>
                <div className="icon-tile blue"><Icon size={24} /></div>
                <div><strong>{title}</strong><span>{desc}</span></div>
              </div>
            ))}
          </div>
        </div>
        <div className="dashboard-preview">
          <div className="preview-head">
            <h2><LocateFixed size={25} /> 추천 상권 분석 대시보드</h2>
            <div className="selects"><button>카페/디저트 <ChevronDown size={17} /></button><button>3천만원 ~ 5천만원 <ChevronDown size={17} /></button></div>
          </div>
          <div className="preview-body">
            <MapMockup compact />
            <div className="preview-ranks">
              <h3>상권 종합 지수 <Info size={16} /></h3>
              {regions.map((region) => (
                <div className="preview-rank" key={region.name}>
                  <b className={`rank-badge ${region.color}`}>{region.rank}</b>
                  <div><strong>{region.name}</strong><span>{region.summary}</span></div>
                  <em>{region.score}<small>/100</small></em>
                </div>
              ))}
              <Link className="ghost-wide" to="/user/report">더보기 <span>→</span></Link>
            </div>
          </div>
          <div className="preview-stats">
            {kpis.slice(0, 3).map((kpi) => <StatCard key={kpi.label} {...kpi} />)}
          </div>
        </div>
      </div>
      <div className="feature-grid">
        {features.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
      </div>
    </section>
  );
}
