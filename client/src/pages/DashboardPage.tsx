import { ArrowRight, CheckCircle2, Clock3, FileText, PencilLine } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import { Card, ErrorState, LoadingState, PageHeader, RatingBadge } from '../components/ui';
import { DistributionChart, ReviewTrend } from '../components/charts/OverviewCharts';

export function DashboardPage() {
  const { data, loading, error, reload } = useAsync(() => api.overview(), []);
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} retry={reload} />;
  if (!data) return null;

  const metrics = [
    { label: 'Generated responses', value: data.summary.totalResponses, icon: FileText, note: 'Total generated' },
    { label: 'Awaiting review', value: data.summary.pendingReview, icon: Clock3, note: 'Ready for human input' },
    { label: 'Approved', value: data.summary.approved, icon: CheckCircle2, note: `${data.summary.approvalRate}% approval rate` },
    { label: 'Corrections', value: data.summary.requiringCorrection, icon: PencilLine, note: `${data.summary.correctionRate}% correction rate` },
  ];

  return (
    <>
      <PageHeader
        title="Evaluation overview"
        description="Monitor response quality, review throughput, and the impact of human corrections."
        action={<Link to="/generate" className="btn btn-primary">Generate response</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, note }) => (
          <Card key={label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted">{label}</span>
              <span className="rounded-lg bg-brand-50 p-2 text-brand-600"><Icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-5 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-muted">{note}</p>
          </Card>
        ))}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[1.7fr_1fr]">
        <ReviewTrend data={data.reviewTrend} />
        <DistributionChart data={data.categoryDistribution} />
      </div>
      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-semibold">Recent evaluation activity</h2>
            <p className="text-xs text-muted">The latest human review decisions</p>
          </div>
          <Link to="/history" className="text-sm font-medium text-brand-600">View history</Link>
        </div>
        <div className="divide-y divide-slate-100">
          {data.recentActivity.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">No evaluations have been submitted yet.</p>
          ) : data.recentActivity.map((activity) => (
            <Link key={activity.id} to={`/responses/${activity.aiResponse.id}`} className="flex items-center gap-4 p-4 hover:bg-slate-50">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{activity.aiResponse.prompt}</p>
                <p className="mt-1 truncate text-xs text-muted">{activity.feedback}</p>
              </div>
              <RatingBadge rating={activity.rating} />
              <span className="hidden text-xs text-muted sm:block">{formatDate(activity.reviewedAt)}</span>
              <ArrowRight className="h-4 w-4 text-slate-400" />
            </Link>
          ))}
        </div>
      </Card>
    </>
  );
}
