import { useState } from 'react';
import { BarChart3, FilePlus2, History, Layers3, LayoutDashboard, Menu, Plus, X } from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/generate', label: 'Generate', icon: FilePlus2 },
  { to: '/history', label: 'Response history', icon: History },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
];

export function AppLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
              <Layers3 className="h-4 w-4" />
            </span>
            HumanLoop
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="m-3 rounded-xl bg-slate-900 p-4 text-white">
          <p className="text-xs font-medium text-slate-300">Evaluation workspace</p>
          <p className="mt-1 text-sm font-semibold">Turn feedback into quality.</p>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button className="rounded-lg border border-slate-200 p-2 lg:hidden" onClick={() => setOpen(true)}>
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm text-muted">Response evaluation platform</span>
          </div>
          <Link to="/generate" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            New response
          </Link>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
