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

const colors = ['#2f8f52', '#5b8def', '#dc5548', '#d69a2d', '#d47a3a'];

export function ReviewTrend({ data }: { data: AnalyticsOverview['reviewTrend'] }) {
  return (
    <Card className="h-80 p-5">
      <div className="mb-5">
        <h2 className="font-semibold text-ink">Reviews over time</h2>
        <p className="text-xs text-muted">Completed human evaluations</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <LineChart data={data}>
          <CartesianGrid stroke="#edf0ed" vertical={false} />
          <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#2f8f52" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function DistributionChart({ data }: { data: AnalyticsOverview['categoryDistribution'] }) {
  const chartData = data.map((item) => ({ ...item, name: ratingLabel[item.rating] }));
  return (
    <Card className="h-80 p-5">
      <div className="mb-2">
        <h2 className="font-semibold text-ink">Evaluation mix</h2>
        <p className="text-xs text-muted">All submitted human ratings</p>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie data={chartData} dataKey="count" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={2}>
            {chartData.map((item, index) => <Cell key={item.rating} fill={colors[index % colors.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}

export function ProblemChart({ data }: { data: Array<{ problem: string; count: number }> }) {
  return (
    <Card className="h-80 p-5">
      <div className="mb-4">
        <h2 className="font-semibold text-ink">Reported problems</h2>
        <p className="text-xs text-muted">Non-approved evaluation categories</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data.map((item) => ({ ...item, name: ratingLabel[item.problem as keyof typeof ratingLabel] }))}>
          <CartesianGrid stroke="#edf0ed" vertical={false} />
          <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#2f8f52" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
