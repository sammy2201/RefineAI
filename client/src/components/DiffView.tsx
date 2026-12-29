function tokenize(content: string) {
  return content.split(/(\s+)/).filter(Boolean);
}

export function DiffView({ original, revised }: { original: string; revised: string }) {
  const originalTokens = new Set(tokenize(original).filter((token) => token.trim()).map((token) => token.toLowerCase()));
  const revisedTokens = new Set(tokenize(revised).filter((token) => token.trim()).map((token) => token.toLowerCase()));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-red-100 bg-red-50/40 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-700">Original generated response</p>
        <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {tokenize(original).map((token, index) => {
            const changed = token.trim() && !revisedTokens.has(token.toLowerCase());
            return <span key={index} className={changed ? 'rounded bg-red-100 text-red-900' : ''}>{token}</span>;
          })}
        </div>
      </div>
      <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-700">Human-corrected response</p>
        <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {tokenize(revised).map((token, index) => {
            const changed = token.trim() && !originalTokens.has(token.toLowerCase());
            return <span key={index} className={changed ? 'rounded bg-emerald-100 text-emerald-900' : ''}>{token}</span>;
          })}
        </div>
      </div>
    </div>
  );
}
