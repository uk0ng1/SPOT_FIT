import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type ChartCardProps = {
  data: Array<{ name: string; profit: number }>;
};

export function ChartCard({ data }: ChartCardProps) {
  return (
    <div className="chart-card">
      <div className="chart-head">
        <h3>시나리오별 예상 순이익</h3>
        <span>단위: 만원</span>
      </div>
      <ResponsiveContainer width="100%" height={245}>
        <ComposedChart data={data} margin={{ top: 20, right: 22, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="profitBar" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#75a6ff" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#d8e2f2" />
          <XAxis dataKey="name" axisLine={{ stroke: '#8da0be' }} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 14 }} domain={[-600, 650]} />
          <Tooltip formatter={(value) => [`${value}만원`, '예상 순이익']} />
          <Bar dataKey="profit" radius={[6, 6, 0, 0]} fill="url(#profitBar)" barSize={44} />
          <Line type="monotone" dataKey="profit" stroke="#2563eb" strokeWidth={3} dot={{ r: 5, fill: '#fff', strokeWidth: 3 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
