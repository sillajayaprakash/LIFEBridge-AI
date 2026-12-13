import React, { useState } from 'react';
import { Search, Calendar, Bell, Menu } from 'lucide-react';
import { Breadcrumbs } from './Breadcrumbs';
import type { BreadcrumbItem } from './Breadcrumbs';
import { useSidebar } from '../context/SidebarContext';
import { useIncidents } from '../context/IncidentContext';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n/translations';

interface TopNavbarProps {
  breadcrumbs?: BreadcrumbItem[];
  leftContent?: React.ReactNode;
  rightContent?: React.ReactNode;
  showSearch?: boolean;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  breadcrumbs,
  leftContent,
  rightContent,
  showSearch = true,
}) => {
  const { openMobile } = useSidebar();
  const { language, apiIncidents } = useIncidents();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [readIds, setReadIds] = useState<string[]>([]);

  const unreadIncidents = apiIncidents.filter((inc) => !readIds.includes(inc.id));
  const initials = (user?.displayName || user?.email || 'U')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={openMobile}
          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div className="min-w-0 truncate">
          {leftContent ? leftContent : breadcrumbs ? <Breadcrumbs items={breadcrumbs} /> : null}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {rightContent ? (
          rightContent
        ) : (
          <>
            {showSearch && (
              <div className="relative hidden md:block">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={t(language, 'searchPlaceholder')}
                  className="w-64 pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            )}

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 font-medium">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Filter date"
                className="bg-transparent text-xs text-slate-700 focus:outline-none"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadIncidents.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadIncidents.length}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-50 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="font-semibold text-slate-900">Notifications</span>
                    {unreadIncidents.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setReadIds(apiIncidents.map((i) => i.id))}
                        className="text-[11px] text-blue-600 hover:text-blue-800 font-medium"
                      >
                        {t(language, 'markAllRead')}
                      </button>
                    )}
                  </div>
                  <div className="py-2 space-y-1.5 max-h-48 overflow-y-auto">
                    {unreadIncidents.length === 0 ? (
                      <div className="text-slate-500 py-2 text-center">
                        {t(language, 'noNotifications')}
                      </div>
                    ) : (
                      unreadIncidents.slice(0, 5).map((inc) => (
                        <div key={inc.id} className="p-2 rounded-lg bg-slate-50">
                          <div className="font-semibold text-slate-800">{inc.id}</div>
                          <div className="text-slate-600 truncate">{inc.title}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div
              title={user?.email || 'Coordinator'}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-semibold"
            >
              {initials}
            </div>
          </>
        )}
      </div>
    </header>
  );
};
