import { Minus, Plus } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type SimulatorSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  icon: LucideIcon;
  tone: string;
  onChange: (value: number) => void;
};

export function SimulatorSlider({ label, value, min, max, step, unit, icon: Icon, tone, onChange }: SimulatorSliderProps) {
  const ticks = Array.from({ length: 6 }, (_, i) => min + ((max - min) / 5) * i);

  return (
    <div className="sim-slider">
      <div className={`icon-tile ${tone}`}><Icon size={25} /></div>
      <label>{label}</label>
      <div className="range-wrap">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <div className="ticks">{ticks.map((tick) => <span key={tick}>{Math.round(tick).toLocaleString()}</span>)}</div>
      </div>
      <div className="stepper">
        <button onClick={() => onChange(Math.max(min, value - step))} aria-label={`${label} 감소`}><Minus size={16} /></button>
        <strong>{value.toLocaleString()}</strong>
        <button onClick={() => onChange(Math.min(max, value + step))} aria-label={`${label} 증가`}><Plus size={16} /></button>
      </div>
      <span className="unit">{unit}</span>
    </div>
  );
}
