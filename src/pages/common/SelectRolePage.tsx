import { ArrowRight, Building2, Store } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SelectRolePage() {
  return (
    <section className="page role-page">
      <div className="section-title centered">
        <span>SPOT FIT 시작</span>
        <h1>어떤 목적으로 이용하시나요?</h1>
        <p>예비 창업자는 조건 입력부터 추천, 매물 비교, 수익성 시뮬레이션, AI 리포트까지 이어서 확인할 수 있습니다.</p>
      </div>
      <div className="role-grid">
        <Link className="role-card" to="/user/input">
          <div className="icon-tile blue"><Store size={34} /></div>
          <h2>예비 창업자</h2>
          <p>업종과 예산을 입력하고, 춘천 상가 매물의 추천 점수와 손익분기점을 확인합니다.</p>
          <span className="primary-wide">창업자 화면으로 이동 <ArrowRight size={20} /></span>
        </Link>
        <Link className="role-card" to="/broker/dashboard">
          <div className="icon-tile mint"><Building2 size={34} /></div>
          <h2>중개사 / 매물 관리자</h2>
          <p>등록 매물과 문의 현황을 확인하는 관리자용 화면으로 이동합니다.</p>
          <span className="primary-wide">관리자 화면으로 이동 <ArrowRight size={20} /></span>
        </Link>
      </div>
    </section>
  );
}
