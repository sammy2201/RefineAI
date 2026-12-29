import { useEffect, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import type { PaginatedResponses } from '../types';
import { Card, EmptyState, ErrorState, LoadingState, PageHeader, RatingBadge } from '../components/ui';

export function HistoryPage() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponses | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        setData(await api.listResponses({ search, status, sort, page, limit: 10 }));
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Could not load responses.');
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search, status, sort, page]);

  return (
    <>
      <PageHeader title="Response history" description="Search, filter, and revisit generated responses and their human evaluations." />
      <Card className="overflow-hidden">
        <div className="grid gap-3 border-b border-[#e8e9e3] bg-[#fbfcf8] p-4 md:grid-cols-[1fr_180px_160px]">
          <label className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input className="input pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search prompts or responses…" />
          </label>
          <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="ALL">All statuses</option>
            <option value="PENDING">Awaiting review</option>
            <option value="CORRECT">Correct</option>
            <option value="PARTIALLY_CORRECT">Partially correct</option>
            <option value="INCORRECT">Incorrect</option>
            <option value="INCOMPLETE">Incomplete</option>
            <option value="MISLEADING">Misleading</option>
          </select>
          <select className="input" value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
        {error ? <div className="p-4"><ErrorState message={error} /></div> : loading ? <LoadingState /> : !data?.items.length ? (
          <div className="p-5"><EmptyState title="No responses found" description="Try another search or generate a new response." /></div>
        ) : (
          <>
            <div className="divide-y divide-[#e9ebe4]">
              {data.items.map((item) => (
                <Link key={item.id} to={`/responses/${item.id}`} className="block p-5 transition-colors hover:bg-[#f8f9f5]">
                  <div className="flex items-start gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <RatingBadge rating={item.evaluations[0]?.rating} />
                        <span className="text-xs text-muted">{formatDate(item.createdAt)} · {item.model}</span>
                      </div>
                      <h2 className="mt-3 line-clamp-1 text-sm font-semibold">{item.prompt}</h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-muted">{item.generatedContent}</p>
                    </div>
                    <ArrowRight className="mt-3 h-4 w-4 shrink-0 text-slate-400" />
                  </div>
                </Link>
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-sm">
              <span className="text-muted">{data.pagination.total} responses</span>
              <div className="flex gap-2">
                <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
                <button className="btn btn-secondary" disabled={page >= data.pagination.pages} onClick={() => setPage((value) => value + 1)}>Next</button>
              </div>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
