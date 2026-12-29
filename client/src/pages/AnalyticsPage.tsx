import { ArrowDownRight, CheckCircle2, PencilLine } from 'lucide-react';
import { api } from '../lib/api';
import { useAsync } from '../hooks/useAsync';
import { Card, ErrorState, LoadingState, PageHeader } from '../components/ui';
import { DistributionChart, ProblemChart, ReviewTrend } from '../components/charts/OverviewCharts';
import { ratingLabel } from '../lib/format';

export function AnalyticsPage() {
  const { data, loading, error, reload } = useAsync(async () => {
    const [overview, evaluations] = await Promise.all([api.overview(), api.evaluationAnalytics()]);
    return { overview, evaluations };
  }, []);

  if (loading) return <LoadingState label="Calculating analytics…" />;
  if (error) return <ErrorState message={error} retry={reload} />;
  if (!data) return null;

  return (
    <>
      <PageHeader title="Quality analytics" description="Understand evaluation patterns and the issues humans identify in generated content." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5"><CheckCircle2 className="h-5 w-5 text-emerald-600" /><p className="mt-4 text-2xl font-semibold">{data.overview.summary.approvalRate}%</p><p className="text-sm text-muted">Approval rate</p></Card>
        <Card className="p-5"><PencilLine className="h-5 w-5 text-blue-600" /><p className="mt-4 text-2xl font-semibold">{data.evaluations.reviewedWithCorrections}</p><p className="text-sm text-muted">Evaluations with corrections</p></Card>
        <Card className="p-5"><ArrowDownRight className="h-5 w-5 text-amber-600" /><p className="mt-4 text-2xl font-semibold">{data.evaluations.totalEvaluations}</p><p className="text-sm text-muted">Feedback submissions</p></Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ReviewTrend data={data.overview.reviewTrend} />
        <DistributionChart data={data.overview.categoryDistribution} />
        <ProblemChart data={data.evaluations.problems} />
        <Card className="p-5">
          <h2 className="font-semibold">Feedback themes</h2>
          <p className="text-xs text-muted">Keywords found in reviewer feedback</p>
          <div className="mt-6 space-y-4">
            {data.evaluations.feedbackTrends.map((trend) => (
              <div key={trend.term}>
                <div className="mb-1.5 flex justify-between text-sm"><span>{trend.term}</span><span className="text-muted">{trend.count}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${data.evaluations.totalEvaluations ? Math.max(4, trend.count / data.evaluations.totalEvaluations * 100) : 0}%` }} /></div>
              </div>
            ))}
          </div>
          <div className="mt-7 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-medium">Rating breakdown</h3>
            <div className="mt-3 space-y-2">
              {data.evaluations.distribution.map((item) => (
                <div key={item.rating} className="flex items-center justify-between text-sm"><span>{ratingLabel[item.rating]}</span><span className="text-muted">{item.count} · {item.percentage}%</span></div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
