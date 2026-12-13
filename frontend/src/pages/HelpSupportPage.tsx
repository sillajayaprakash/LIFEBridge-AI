import React from 'react';
import { TopNavbar } from '../components/TopNavbar';
import { PageHeader } from '../components/PageHeader';
import { useIncidents } from '../context/IncidentContext';
import { t } from '../i18n/translations';

export const HelpSupportPage: React.FC = () => {
  const { language } = useIncidents();

  const sections = [
    {
      title: '1. Reporting an Incident',
      body: 'Open "Report an Incident", enter a description in English or Hindi, optionally pin your browser location, attach an image or audio file, and click "Analyze with Gemini AI".',
    },
    {
      title: '2. AI Incident Analysis',
      body: 'Gemini structures the report into urgency, hazards, missing information, and conservative safety recommendations. AI output is preliminary and always requires human verification.',
    },
    {
      title: '3. Action Planner',
      body: 'Use the interactive checklist to track immediate actions, next steps, and actions to avoid. Progress is saved to Firestore for live incidents.',
    },
    {
      title: '4. Resource Finder & Verification',
      body: 'Verified official agencies are separated from unverified community listings. Always confirm availability directly with the organization before dispatching.',
    },
    {
      title: '5. Reports & Exports',
      body: 'View live Firestore analytics and export incident briefings as JSON or PDF.',
    },
  ];

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <TopNavbar
        breadcrumbs={[
          { label: 'LIFEBridge AI', to: '/' },
          { label: t(language, 'helpSupport') },
        ]}
      />
      <main className="p-4 sm:p-6 space-y-4 max-w-[900px] w-full mx-auto">
        <PageHeader
          title={t(language, 'helpSupport')}
          subtitle="Coordinator guide for using LIFEBridge AI safely and effectively."
        />
        <div className="space-y-3">
          {sections.map((s) => (
            <div
              key={s.title}
              className="bg-white rounded-xl border border-slate-200 p-5 space-y-1.5"
            >
              <h2 className="text-sm font-semibold text-slate-900">{s.title}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{s.body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};
