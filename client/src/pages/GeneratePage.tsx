import { useState } from 'react';
import { ArrowRight, Copy, FileOutput, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import type { AIResponse } from '../types';
import { formatDate } from '../lib/format';
import { Button, Card, ErrorState, PageHeader } from '../components/ui';

export function GeneratePage() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState<AIResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      setResponse(await api.generate(prompt));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Generation failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Generate a response"
        description="Ask the model a question, then evaluate its output and preserve feedback for continuous improvement."
      />
      <div className="grid gap-5 xl:grid-cols-[.8fr_1.2fr]">
        <Card className="h-fit p-6 sm:p-7">
          <form onSubmit={submit}>
            <label htmlFor="prompt" className="text-sm font-medium">Question or instruction</label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="e.g. Explain how human feedback improves generated response quality…"
              className="input mt-3 min-h-64 resize-y text-[15px] leading-7"
              minLength={3}
              maxLength={20000}
              required
            />
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted">Generated securely by the backend</span>
              <span className="text-xs text-muted">{prompt.length.toLocaleString()} / 20,000</span>
            </div>
            <Button type="submit" disabled={loading || !prompt.trim()} className="mt-5 w-full">
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileOutput className="h-4 w-4" />}
              {loading ? 'Generating…' : 'Generate response'}
            </Button>
          </form>
          {error && <div className="mt-4"><ErrorState message={error} /></div>}
        </Card>
        <Card className="min-h-[470px] p-6 sm:p-8">
          {!response ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-[#e1e3dc] bg-[#f4f5f0] text-[#838980]"><FileOutput className="h-4 w-4" /></span>
                <h2 className="mt-4 font-semibold">Your response will appear here</h2>
                <p className="mt-1 max-w-sm text-sm text-muted">Every generated response is saved automatically and becomes available for human evaluation.</p>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-50 text-brand-600"><FileOutput className="h-4 w-4" /></span><span className="font-medium">{response.model}</span></div>
                <span className="text-xs text-muted">{formatDate(response.createdAt, true)}</span>
              </div>
              <div className="prose-content mt-5 whitespace-pre-wrap">{response.generatedContent}</div>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
                <Link to={`/responses/${response.id}`} className="btn btn-primary">Evaluate response <ArrowRight className="h-4 w-4" /></Link>
                <Button variant="secondary" onClick={() => void navigator.clipboard.writeText(response.generatedContent)}><Copy className="h-4 w-4" />Copy</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
