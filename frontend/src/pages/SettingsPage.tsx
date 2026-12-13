import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useIncidents } from '../context/IncidentContext';
import { t } from '../i18n/translations';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { language, setLanguage } = useIncidents();
  const [notifyCritical, setNotifyCritical] = useState(
    () => localStorage.getItem('lifebridge_notify_critical') !== 'false'
  );
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('lifebridge_notify_critical', String(notifyCritical));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: t(language, 'settings') },
        ]}
      />
      <main className="p-4 sm:p-6 space-y-4 max-w-[900px] w-full mx-auto">
        <PageHeader
          title={t(language, 'settings')}
          subtitle="Manage your coordinator profile, language, and notification preferences."
        />

        {saved && (
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-800 font-medium">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>Preferences saved locally.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">Coordinator Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Email</div>
                <div className="font-medium text-slate-900 mt-0.5">
                  {user?.email || 'Not signed in'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Role</div>
                <div className="font-medium text-slate-900 mt-0.5">
                  {user?.role || 'COORDINATOR'}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">Preferences</h2>

            <div className="flex items-center justify-between text-xs">
              <div>
                <div className="font-medium text-slate-800">Interface Language</div>
                <div className="text-slate-500">
                  Switch navigation and UI labels between English and Hindi.
                </div>
              </div>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'EN' | 'HI')}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 text-xs font-medium"
              >
                <option value="EN">English (EN)</option>
                <option value="HI">हिंदी (HI)</option>
              </select>
            </div>

            <label className="flex items-center justify-between text-xs cursor-pointer pt-2 border-t border-slate-100">
              <div>
                <div className="font-medium text-slate-800">
                  Critical Incident Alerts
                </div>
                <div className="text-slate-500">
                  Highlight unread critical incidents in the top notification bell.
                </div>
              </div>
              <input
                type="checkbox"
                checked={notifyCritical}
                onChange={(e) => setNotifyCritical(e.target.checked)}
                className="w-4 h-4 accent-blue-600"
              />
            </label>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
          >
            Save Preferences
          </button>
        </form>
      </main>
    </div>
  );
};
