import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { brokerIndustryRatio, brokerPropertyAnalytics, brokerWeeklyInquiries } from '../../data/brokerMockData';

export function WeeklyInquiryChart() {
  return (
    <ResponsiveContainer width="100%" height={250}>
      <LineChart data={brokerWeeklyInquiries} margin={{ top: 20, right: 24, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#d8e2f2" />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
        <Tooltip />
        <Line type="monotone" dataKey="inquiries" name="문의" stroke="#2563eb" strokeWidth={3} dot={{ r: 5, fill: '#fff', strokeWidth: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function PropertyInquiryBarChart() {
  return (
    <ResponsiveContainer width="100%" height={290}>
      <BarChart data={brokerPropertyAnalytics} layout="vertical" margin={{ top: 10, right: 22, left: 72, bottom: 0 }}>
        <CartesianGrid strokeDasharray="4 6" horizontal={false} stroke="#d8e2f2" />
        <XAxis type="number" tickLine={false} axisLine={false} tick={{ fill: '#64748b' }} />
        <YAxis type="category" dataKey="name" width={110} tickLine={false} axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey="inquiries" name="문의 수" fill="#2563eb" radius={[0, 8, 8, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function IndustryRatioDonut() {
  return (
    <div className="donut-wrap">
      <ResponsiveContainer width="100%" height={290}>
        <PieChart>
          <Pie data={brokerIndustryRatio} dataKey="value" innerRadius={70} outerRadius={105} paddingAngle={4}>
            {brokerIndustryRatio.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
          </Pie>
          <Tooltip formatter={(value) => `${value}%`} />
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-legend">
        {brokerIndustryRatio.map((item) => <span key={item.name}><i style={{ background: item.color }} />{item.name} {item.value}%</span>)}
      </div>
    </div>
  );
}
