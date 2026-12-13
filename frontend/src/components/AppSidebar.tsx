import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Bell,
  ListChecks,
  Sparkles,
  MapPin,
  GitBranch,
  BarChart3,
  Settings,
  HelpCircle,
  ShieldPlus,
  Languages,
  LogOut,
  X,
} from 'lucide-react';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n/translations';

const navItems = [
  { to: '/', labelKey: 'overview', icon: LayoutGrid },
  { to: '/report', labelKey: 'reportIncident', icon: Bell },
  { to: '/incidents', labelKey: 'incidentManagement', icon: ListChecks },
  { to: '/analysis', labelKey: 'aiAnalysis', icon: Sparkles },
  { to: '/resources', labelKey: 'resourceFinder', icon: MapPin },
  { to: '/planner', labelKey: 'responsePlanner', icon: GitBranch },
  { to: '/reports', labelKey: 'reportsAnalytics', icon: BarChart3 },
  { to: '/settings', labelKey: 'settings', icon: Settings },
];

interface AppSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  mobileOpen = false,
  onClose,
}) => {
  const { language, setLanguage } = useIncidents();
  const { user, logout, isAuthEnabled } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 shrink-0 bg-[#0B1221] text-slate-300 flex flex-col min-h-screen select-none border-r border-slate-800/80 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="px-4 py-5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <ShieldPlus className="w-5 h-5" />
            </div>
            <div>
              <div className="text-white font-semibold text-sm leading-tight tracking-tight">
                LIFEBridge AI
              </div>
              <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                Emergency Intelligence
              </div>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-800/90 text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{t(language, item.labelKey)}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="px-3 py-3 border-t border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Languages className="w-3.5 h-3.5" />
            <span>Language</span>
          </div>
          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-md">
            <button
              type="button"
              onClick={() => setLanguage('EN')}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors ${
                language === 'EN'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('HI')}
              className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors ${
                language === 'HI'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        <NavLink
          to="/help"
          onClick={onClose}
          className={({ isActive }) =>
            `w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-lg transition-colors ${
              isActive
                ? 'bg-slate-800/90 text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`
          }
        >
          <HelpCircle className="w-4 h-4" />
          <span>{t(language, 'helpSupport')}</span>
        </NavLink>

        <div className="flex items-center justify-between gap-2 px-2 pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
              {(user?.displayName || user?.email || 'U').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-white truncate">
                {user?.displayName || user?.email || 'Coordinator'}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {user?.role === 'ADMIN' ? 'Administrator' : 'Response Coordinator'}
              </div>
            </div>
          </div>
          {isAuthEnabled && (
            <button
              type="button"
              onClick={() => void logout()}
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};
