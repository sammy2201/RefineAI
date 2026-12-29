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
import type { AnalyticsOverview } from '../../types';
import { ratingLabel } from '../../lib/format';
import { Card } from '../ui';

const colors = ['#718c63', '#7d9698', '#b87c70', '#b49b65', '#ad8667'];

export function ReviewTrend({ data }: { data: AnalyticsOverview['reviewTrend'] }) {
  return (
    <Card className="h-[330px] p-6">
      <div className="mb-5">
        <h2 className="text-[14px] font-semibold text-ink">Reviews over time</h2>
        <p className="mt-1 text-[12px] text-muted">Completed human evaluations</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={data}>
          <CartesianGrid stroke="#e9ebe4" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#8a8f86' }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#8a8f86' }} />
          <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#e2e4dc', boxShadow: 'none', fontSize: 12 }} />
          <Line type="monotone" dataKey="count" stroke="#718c63" strokeWidth={2.25} dot={false} activeDot={{ r: 4, fill: '#5f7954' }} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function DistributionChart({ data }: { data: AnalyticsOverview['categoryDistribution'] }) {
  const chartData = data.map((item) => ({ ...item, name: ratingLabel[item.rating] }));
  return (
    <Card className="h-[330px] p-6">
      <div className="mb-2">
        <h2 className="text-[14px] font-semibold text-ink">Evaluation mix</h2>
        <p className="mt-1 text-[12px] text-muted">All submitted human ratings</p>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie data={chartData} dataKey="count" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={2}>
            {chartData.map((item, index) => <Cell key={item.rating} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#e2e4dc', boxShadow: 'none', fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function ProblemChart({ data }: { data: Array<{ problem: string; count: number }> }) {
  return (
    <Card className="h-[330px] p-6">
      <div className="mb-4">
        <h2 className="text-[14px] font-semibold text-ink">Reported problems</h2>
        <p className="mt-1 text-[12px] text-muted">Non-approved evaluation categories</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data.map((item) => ({ ...item, name: ratingLabel[item.problem as keyof typeof ratingLabel] }))}>
          <CartesianGrid stroke="#e9ebe4" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#8a8f86' }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: '#8a8f86' }} />
          <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#e2e4dc', boxShadow: 'none', fontSize: 12 }} />
          <Bar dataKey="count" fill="#7a936d" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
