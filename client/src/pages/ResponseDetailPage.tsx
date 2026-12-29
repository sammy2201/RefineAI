import { useState } from 'react';
import { ArrowLeft, Check, GitCompareArrows, LoaderCircle, UserRoundCheck } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { useAsync } from '../hooks/useAsync';
import type { EvaluationRating } from '../types';
import { Button, Card, ErrorState, LoadingState, PageHeader, RatingBadge } from '../components/ui';
import { DiffView } from '../components/DiffView';

const ratings: Array<{ value: EvaluationRating; description: string; label: string }> = [
  { value: 'CORRECT', label: 'Correct', description: 'Accurate and complete' },
  { value: 'PARTIALLY_CORRECT', label: 'Partially correct', description: 'Some valid content' },
  { value: 'INCORRECT', label: 'Incorrect', description: 'Contains factual errors' },
  { value: 'INCOMPLETE', label: 'Incomplete', description: 'Missing important details' },
  { value: 'MISLEADING', label: 'Misleading', description: 'Phrasing or framing is unsafe' },
];

export function ResponseDetailPage() {
  const { id = '' } = useParams();
  const { data, loading, error, reload } = useAsync(() => api.getResponse(id), [id]);
  const [rating, setRating] = useState<EvaluationRating | ''>('');
  const [feedback, setFeedback] = useState('');
  const [correctedContent, setCorrectedContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [showForm, setShowForm] = useState(true);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) return;
    setSaving(true);
    setSaveError('');
    try {
      await api.evaluate(id, {
        rating,
        feedback,
        correctedContent: correctedContent.trim() || undefined,
      });
      setRating('');
      setFeedback('');
      setCorrectedContent('');
      await reload();
      setShowForm(false);
    } catch (caught) {
      setSaveError(caught instanceof Error ? caught.message : 'Evaluation could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading response and feedback…" />;
  if (error) return <ErrorState message={error} retry={reload} />;
  if (!data) return null;

  const latestEvaluation = data.evaluations[0];
  const latestRevision = data.revisions?.[0];

  return (
    <>
      <Link to="/history" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Back to history</Link>
      <PageHeader title="Review generated response" description="Assess the original output, add feedback, and optionally preserve a corrected revision." action={<RatingBadge rating={latestEvaluation?.rating} />} />
      <div className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Original prompt</h2>
              <span className="text-xs text-muted">{formatDate(data.createdAt, true)}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm leading-6">{data.prompt}</p>
            <div className="mt-6 flex items-center gap-2 border-b border-slate-100 pb-3">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-brand-50 text-xs font-semibold text-brand-700">OUT</span>
              <span className="text-sm font-medium">{data.model}</span>
              <span className="ml-auto text-xs text-muted">Original — immutable</span>
            </div>
            <div className="prose-content mt-5 whitespace-pre-wrap">{data.generatedContent}</div>
          </Card>

          {latestRevision && (
            <Card className="p-6">
              <div className="mb-4 flex items-center gap-2">
                <GitCompareArrows className="h-4 w-4 text-brand-600" />
                <h2 className="font-semibold">Latest correction comparison</h2>
              </div>
              <DiffView original={latestRevision.originalContent} revised={latestRevision.revisedContent} />
              {data.revisions && data.revisions.length > 1 && (
                <p className="mt-4 text-xs text-muted">{data.revisions.length} total revisions are preserved below.</p>
              )}
            </Card>
          )}
        </div>

        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><UserRoundCheck className="h-4 w-4 text-brand-600" /><h2 className="font-semibold">Human evaluation</h2></div>
              {!showForm && <button onClick={() => setShowForm(true)} className="text-xs font-medium text-brand-600">Add another</button>}
            </div>
            {showForm ? (
              <form className="mt-5" onSubmit={submit}>
                <p className="mb-2 text-sm font-medium">Quality category</p>
                <div className="grid gap-2">
                  {ratings.map((item) => (
                    <label key={item.value} className={`cursor-pointer rounded-lg border p-3 ${rating === item.value ? 'border-brand-500 bg-brand-50' : 'border-slate-200'}`}>
                      <input type="radio" className="sr-only" name="rating" value={item.value} checked={rating === item.value} onChange={() => setRating(item.value)} />
                      <div className="flex items-center gap-3">
                        <span className={`grid h-4 w-4 place-items-center rounded-full border ${rating === item.value ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300'}`}>{rating === item.value && <Check className="h-3 w-3" />}</span>
                        <div><p className="text-sm font-medium">{item.label}</p><p className="text-xs text-muted">{item.description}</p></div>
                      </div>
                    </label>
                  ))}
                </div>
                <label className="mt-5 block text-sm font-medium" htmlFor="feedback">Reviewer feedback</label>
                <textarea id="feedback" className="input mt-2 min-h-24" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Explain the reasoning behind your evaluation…" minLength={3} maxLength={10000} required />
                <label className="mt-4 block text-sm font-medium" htmlFor="correction">Suggested corrected answer <span className="font-normal text-muted">(optional)</span></label>
                <textarea id="correction" className="input mt-2 min-h-32" value={correctedContent} onChange={(e) => setCorrectedContent(e.target.value)} placeholder="Provide a corrected version without changing the original…" maxLength={100000} />
                {saveError && <div className="mt-3"><ErrorState message={saveError} /></div>}
                <Button type="submit" className="mt-5 w-full" disabled={saving || !rating || feedback.trim().length < 3}>{saving && <LoaderCircle className="h-4 w-4 animate-spin" />}{saving ? 'Saving…' : 'Submit evaluation'}</Button>
              </form>
            ) : <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Evaluation saved. The new feedback appears below.</p>}
          </Card>

          <Card className="p-6">
            <h2 className="font-semibold">Evaluation history</h2>
            <div className="mt-4 space-y-4">
              {data.evaluations.length === 0 ? <p className="text-sm text-muted">No human evaluations yet.</p> : data.evaluations.map((evaluation) => (
                <div key={evaluation.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2"><RatingBadge rating={evaluation.rating} /><span className="text-xs text-muted">{formatDate(evaluation.reviewedAt, true)}</span></div>
                  <p className="mt-3 text-sm leading-6 text-slate-700">{evaluation.feedback}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
