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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="eyebrow">Refine AI</p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-[-.035em] text-ink sm:text-[34px]">{title}</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-6 text-muted">{description}</p>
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
    <div className="rounded-xl border border-dashed border-[#d6d9cf] bg-[#fafbf7] px-5 py-16 text-center">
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
  CORRECT: 'bg-[#edf4e9] text-[#557149] ring-[#d8e5d1]',
  PARTIALLY_CORRECT: 'bg-[#edf1f2] text-[#607579] ring-[#d9e1e2]',
  INCORRECT: 'bg-[#f7ece9] text-[#9a5b4e] ring-[#ead5cf]',
  INCOMPLETE: 'bg-[#f6f0e2] text-[#8d7444] ring-[#e9ddc2]',
  MISLEADING: 'bg-[#f5ede6] text-[#976a4d] ring-[#e7d8cb]',
};

export function RatingBadge({ rating }: { rating?: EvaluationRating }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        rating ? ratingStyles[rating] : 'bg-[#f1f2ee] text-[#70756d] ring-[#e0e2dc]'
      }`}
    >
      {rating ? ratingLabel[rating] : 'Awaiting review'}
    </span>
  );
}
