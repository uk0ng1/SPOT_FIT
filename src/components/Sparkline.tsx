type SparklineProps = {
  data: number[];
  color?: string;
};

export function Sparkline({ data, color = '#2563eb' }: SparklineProps) {
  const width = 180;
  const height = 54;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = Math.max(max - min, 1);
  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / span) * (height - 12) - 6;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="sparkline" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((value, index) => {
        const x = (index / (data.length - 1)) * width;
        const y = height - ((value - min) / span) * (height - 12) - 6;
        return <circle key={`${value}-${index}`} cx={x} cy={y} r="2.7" fill="#fff" stroke={color} strokeWidth="2" />;
      })}
    </svg>
  );
}
