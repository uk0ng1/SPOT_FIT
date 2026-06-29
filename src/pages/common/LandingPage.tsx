import { ArrowRight, BarChart3, Building2, ClipboardList, LocateFixed, Sparkles, Store, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatCard } from '../../components/common/StatCard';
import { MapMockup } from '../../components/user/MapMockup';
import { propertySummary } from '../../data/propertyListings';

const badges = [
  { icon: LocateFixed, title: '입지 추천', desc: '조건 기반 매물 적합도 산정' },
  { icon: Store, title: '추천 매물 비교', desc: '점수, 임대 조건, 상권 정보 비교' },
  { icon: TrendingUp, title: '수익성 검증', desc: '사용자 입력값 기반 BEP 계산' },
];

const kpis = [
  { label: '분석 대상 매물', value: `${propertySummary.total}건`, delta: '춘천 상가 데이터', icon: Store, color: 'blue', data: [12, 18, 24, 30, 34, 36, 40] },
  { label: '임대 가능 매물', value: `${propertySummary.rentCount}건`, delta: '추천 후보 포함', icon: Building2, color: 'mint', data: [10, 15, 18, 20, 23, 25, 28] },
  { label: '매매 매물', value: `${propertySummary.saleCount}건`, delta: '별도 비용 검토', icon: BarChart3, color: 'violet', data: [2, 3, 4, 5, 6, 7, 8] },
];

export function LandingPage() {
  return (
    <section className="page landing">
      <div className="hero-grid">
        <div className="hero-copy">
          <span className="pill"><Sparkles size={18} /> 창업 조건부터 리포트까지 한 흐름으로</span>
          <h1>창업 조건에 맞는 <em>상가 입지와 수익성</em>을 한 번에 분석하세요</h1>
          <p>
            업종, 예산, 매장 면적을 입력하면 춘천 상가 데이터를 기반으로 입지 적합도,
            추천 매물 비교, 수익성 시뮬레이션, AI 리포트까지 이어서 확인할 수 있습니다.
          </p>
          <div className="button-row">
            <Link className="primary-btn" to="/user/input">입지 추천 시작하기 <ArrowRight size={24} /></Link>
          </div>
          <div className="badge-row">
            {badges.map(({ icon: Icon, title, desc }) => (
              <div className="mini-badge" key={title}>
                <div className="icon-tile blue"><Icon size={24} /></div>
                <div><strong>{title}</strong><span>{desc}</span></div>
              </div>
            ))}
          </div>
        </div>

        <div className="dashboard-preview">
          <div className="preview-head">
            <h2><ClipboardList size={25} /> 추천 흐름 미리보기</h2>
            <div className="toolbar">
              <Link className="ui-button ui-button-secondary" to="/user/input">조건 입력</Link>
              <Link className="ui-button ui-button-ghost" to="/user/report">리포트</Link>
            </div>
          </div>
          <div className="preview-body">
            <MapMockup compact />
            <div className="preview-ranks">
              <h3>주요 기능</h3>
              {[
                ['1', '조건 입력', '업종, 예산, 면적, 우선 조건 선택'],
                ['2', '추천 매물 비교', '추천 점수, 월세, 면적, 상권 정보 비교'],
                ['3', 'AI 입지 리포트', '선택 매물과 BEP 결과 기반 요약 생성'],
              ].map(([rank, title, desc]) => (
                <div className="preview-rank" key={rank}>
                  <b className="rank-badge blue">{rank}</b>
                  <div><strong>{title}</strong><span>{desc}</span></div>
                  <em>OK</em>
                </div>
              ))}
              <Link className="ghost-wide" to="/user/input">추천 받기<span>→</span></Link>
            </div>
          </div>
          <div className="preview-stats">
            {kpis.map((kpi) => <StatCard key={kpi.label} {...kpi} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
