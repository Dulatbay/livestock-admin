import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', icon: 'dashboard', label: 'Дашборд' },
  { to: '/news', icon: 'newspaper', label: 'Новости' },
] as const;

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-primary-800 text-white flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-white/10">
        <span className="material-symbols-outlined text-2xl mr-3">
          admin_panel_settings
        </span>
        <span className="text-lg font-bold tracking-tight">LUK Admin</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <span className="material-symbols-outlined text-xl">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-white/10 text-xs text-white/40">
        Союз животноводства РК
      </div>
    </aside>
  );
}
