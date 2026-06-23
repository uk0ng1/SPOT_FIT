import { Info } from 'lucide-react';
import { regions } from '../data/mockData';

export function RegionRankCard({ onCompare }: { onCompare?: () => void }) {
  return (
    <aside className="rank-panel">
      <h3>추천 상권 TOP 3 <Info size={17} /></h3>
      <div className="rank-list">
        {regions.map((region) => (
          <article className="rank-card" key={region.name}>
            <b className={`rank-badge ${region.color}`}>{region.rank}</b>
            <div className="rank-copy">
              <strong>{region.name}</strong>
              <div className="tag-row">
                {region.tags.map((tag) => <span className={region.color} key={tag}>{tag}</span>)}
              </div>
            </div>
            <div className={`rank-score ${region.color}`}>
              <small>종합 점수</small>
              <b>{region.score}</b><span>/100</span>
            </div>
          </article>
        ))}
      </div>
      <button className="ghost-wide" onClick={onCompare}>전체 상권 비교 보기 <span>›</span></button>
      <button className="primary-wide" onClick={onCompare}>매물 보기 <span>→</span></button>
    </aside>
  );
}
