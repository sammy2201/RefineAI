import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react';
import { AlertCircle, LoaderCircle } from 'lucide-react';
import type { EvaluationRating } from '../types';
import { ratingLabel } from '../lib/format';

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }
>) {
  return (
    <button className={`btn btn-${variant} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
}: PropsWithChildren<{ className?: string }>) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="eyebrow">HumanLoop workspace</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Loading workspace…' }: { label?: string }) {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-sm text-muted">
      <LoaderCircle className="h-5 w-5 animate-spin text-brand-600" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 px-5 py-16 text-center">
      <p className="font-medium text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}

export function ErrorState({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">
        <p>{message}</p>
        {retry && (
          <button className="mt-2 font-medium underline" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

const ratingStyles: Record<EvaluationRating, string> = {
  CORRECT: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  PARTIALLY_CORRECT: 'bg-blue-50 text-blue-700 ring-blue-200',
  INCORRECT: 'bg-red-50 text-red-700 ring-red-200',
  INCOMPLETE: 'bg-amber-50 text-amber-800 ring-amber-200',
  MISLEADING: 'bg-orange-50 text-orange-800 ring-orange-200',
};

export function RatingBadge({ rating }: { rating?: EvaluationRating }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        rating ? ratingStyles[rating] : 'bg-slate-50 text-slate-600 ring-slate-200'
      }`}
    >
      {rating ? ratingLabel[rating] : 'Awaiting review'}
    </span>
  );
}
