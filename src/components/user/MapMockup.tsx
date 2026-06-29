import { MapPin, Minus, Plus } from 'lucide-react';

const regions = [
  {
    rank: 1,
    name: '효자동',
    color: 'blue',
    x: 33,
    y: 38,
    path: 'M78 95 L140 62 L214 83 L240 150 L205 215 L116 229 L54 178 Z',
  },
  {
    rank: 2,
    name: '석사동',
    color: 'mint',
    x: 57,
    y: 45,
    path: 'M372 114 L472 92 L560 138 L548 218 L468 258 L372 222 L332 162 Z',
  },
  {
    rank: 3,
    name: '명동권',
    color: 'violet',
    x: 73,
    y: 64,
    path: 'M598 254 L698 248 L768 306 L740 398 L618 422 L542 354 Z',
  },
];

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
      <div className="map-label l3">효자동</div>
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
