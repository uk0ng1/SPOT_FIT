import { ArrowRight, Building2, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SelectRolePage() {
  return (
    <section className="page role-page">
      <div className="section-title centered">
        <span>SPOT FIT 시작</span>
        <h1>어떤 목적으로 SPOT FIT을 이용하시나요?</h1>
        <p>예비 창업자는 상권과 매물을 분석하고, 중개사는 공실 매물을 등록해 창업 수요자와 연결할 수 있습니다.</p>
      </div>
      <div className="role-grid">
        <Link className="role-card" to="/user/input">
          <div className="icon-tile blue"><Store size={34} /></div>
          <h2>예비 창업자</h2>
          <p>업종과 예산을 입력하고, 적합한 상권, 매물, 손익분기점을 한 번에 분석합니다.</p>
          <span className="primary-wide">창업자 화면으로 이동 <ArrowRight size={20} /></span>
        </Link>
        <Link className="role-card" to="/broker/dashboard">
          <div className="icon-tile mint"><Building2 size={34} /></div>
          <h2>공인중개사 / 매물 관리자</h2>
          <p>공실 매물을 등록하고, 창업 희망 고객의 문의와 매물 성과를 관리합니다.</p>
          <span className="primary-wide">중개사 화면으로 이동 <ArrowRight size={20} /></span>
        </Link>
      </div>
    </section>
  );
}
