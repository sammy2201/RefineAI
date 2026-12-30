import { useState } from 'react';
import { BarChart3, FilePlus2, History, LayoutDashboard, Menu, Plus, X } from 'lucide-react';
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
        className={`fixed inset-y-0 left-0 z-40 flex w-[232px] flex-col border-r border-[#e2e4dc] bg-[#f1f2ed] transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-.02em]">
            <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-[#33382f] text-[11px] font-semibold text-white">
              H
            </span>
            Refine AI
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)} aria-label="Close navigation">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="px-5 pt-5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#9a9f96]">Workspace</p>
        <nav className="flex-1 space-y-1 px-3 py-3">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium ${
                  isActive
                    ? 'bg-[#e2e7dc] text-[#35402f]'
                    : 'text-[#686e65] hover:bg-[#e9ebe5] hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mx-4 mb-5 border-t border-[#dfe1da] pt-4">
          <p className="text-[11px] font-medium text-[#7c8278]">Review workspace</p>
          <p className="mt-1 text-xs leading-5 text-[#9a9f97]">Feedback, organized for better answers.</p>
        </div>
      </aside>

      {open && <button className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden" onClick={() => setOpen(false)} />}

      <div className="lg:pl-[232px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#e3e5de] bg-canvas/95 px-4 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-lg border border-slate-200 p-2 lg:hidden" onClick={() => setOpen(true)}>
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs text-[#8d9289]">Quality operations</span>
          </div>
          <Link to="/generate" className="btn btn-primary">
            <Plus className="h-4 w-4" />
            New response
          </Link>
        </header>
        <main className="mx-auto max-w-[1360px] p-4 sm:p-8 lg:px-10 lg:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
