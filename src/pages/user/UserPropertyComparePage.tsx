import { ChevronDown, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapMockup } from '../../components/user/MapMockup';
import { PropertyCompareTable } from '../../components/user/PropertyCompareTable';
import { filterChips, properties } from '../../data/userMockData';

export function UserPropertyComparePage() {
  const [selected, setSelected] = useState(0);
  const navigate = useNavigate();
  const property = properties[selected];

  return (
    <section className="page">
      <div className="page-title-row compact-title"><div><h1>추천 상권 및 매물 비교</h1><p>분석된 상권 안의 실제 공실 매물을 비교하고 창업 비용을 빠르게 파악하세요.</p></div></div>
      <div className="filter-bar">
        {filterChips.map(({ icon: Icon, label }) => <button key={label}><Icon size={19} />{label}<ChevronDown size={16} /></button>)}
        <button className="filter-reset"><RefreshCw size={17} /> 필터 초기화</button>
      </div>
      <div className="compare-layout">
        <aside className="map-list-card">
          <h3>추천 매물 위치</h3>
          <MapMockup compact markersOnly />
          {properties.map((item, index) => (
            <button className={`side-property ${selected === index ? 'active' : ''}`} key={item.name} onClick={() => setSelected(index)}>
              <span className={`rank-badge ${item.color}`}>{item.rank}</span>
              <div><strong>{item.name}</strong><small>{item.location}</small></div>
              <em>{item.fit}점</em>
            </button>
          ))}
        </aside>
        <PropertyCompareTable selected={selected} onSelect={setSelected} />
        <aside className="selected-card">
          <h3>선택 매물 요약</h3>
          <strong><span className={`rank-badge ${property.color}`}>{property.rank}</span>{property.name}</strong>
          <p>{property.location}</p>
          <div className={`store-photo photo-${property.rank}`} />
          <label>예산 적합도 <b>92%</b></label>
          <div className="progress"><span /></div>
          <h4>추천 이유</h4>
          <ul>
            <li>상권 내 유동인구가 많고 안정적</li>
            <li>동종 업종 예상 매출 수준이 높음</li>
            <li>임대료 대비 수익성이 양호</li>
          </ul>
          <button className="primary-wide" onClick={() => navigate('/user/simulator')}>시뮬레이션 하기 <span>→</span></button>
        </aside>
      </div>
    </section>
  );
}
