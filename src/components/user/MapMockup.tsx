import { MapPin, Minus, Plus } from 'lucide-react';
import { regions } from '../../data/userMockData';

type MapMockupProps = {
  compact?: boolean;
  markersOnly?: boolean;
};

export function MapMockup({ compact = false, markersOnly = false }: MapMockupProps) {
  return (
    <div className={`map-mock ${compact ? 'compact' : ''}`}>
      <div className="map-river" />
      <div className="map-road r1" />
      <div className="map-road r2" />
      <div className="map-road r3" />
      <div className="map-road r4" />
      <div className="map-label l1">공지천</div>
      <div className="map-label l2">춘천시청</div>
      <div className="map-label l3">후평동</div>
      <svg className="region-layer" viewBox="0 0 820 470" preserveAspectRatio="none">
        {!markersOnly && regions.map((region) => (
          <path key={region.name} className={`region-shape ${region.color}`} d={region.path} />
        ))}
      </svg>
      {regions.map((region) => (
        <div key={region.name} className={`map-pin-wrap ${region.color}`} style={{ left: `${region.x}%`, top: `${region.y}%` }}>
          <MapPin size={compact ? 30 : 47} fill="currentColor" />
          {!compact && <span>{region.name}</span>}
          {markersOnly && <b>{region.rank}</b>}
        </div>
      ))}
      {!compact && (
        <div className="map-zoom">
          <button aria-label="지도 확대"><Plus size={19} /></button>
          <button aria-label="지도 축소"><Minus size={19} /></button>
        </div>
      )}
    </div>
  );
}
