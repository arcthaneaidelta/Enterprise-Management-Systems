import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import { PageHeader } from '../../components/ui/PageHeader';
import { FieldWrapper, PrimaryButton, TextAreaInput, TextInput } from '../../components/ui/FormFields';
import { useVantage } from '../../store/VantageContext';

export const HelpSupportPage: React.FC = () => {
  const navigate = useNavigate();
  const { pushToast } = useVantage();
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [sent, setSent] = useState(false);

  const journeys = [
    {
      code: 'Journey A',
      title: 'Employee Compensation Workflow',
      steps: [
        'Browse Employee Directory & open Daniel Kowalski’s profile',
        'Inspect the Interstate Distance-Based rule & live preview',
        'Run the 7-step Calculation Engine & save a new batch',
        'Submit, switch roles, approve the batch & view Compensation Reports',
      ],
      startPath: '/app/compensation/employees',
    },
    {
      code: 'Journey B',
      title: 'Fleet Maintenance & Inspections',
      steps: [
        'Explore the 16-vehicle directory & open VEH-204 detail tabs',
        'Launch an interactive 14-point inspection & flag an item',
        'Create a corrective Work Order & assign a workshop',
        'Advance status, record actual cost & view Fleet Cost Reports',
      ],
      startPath: '/app/fleet/vehicles',
    },
    {
      code: 'Journey C',
      title: 'Shared Platform Governance',
      steps: [
        'Inspect cross-module metrics on the Executive Overview',
        'Press Ctrl+K to search across employees, vehicles & suppliers',
        'Add or toggle a Shared Catalog entry and see it propagate live',
        'Switch between Administrator, Compensation & Fleet roles',
      ],
      startPath: '/app/catalogs',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    setSent(true);
    pushToast({
      type: 'success',
      title: 'Demo support request logged',
      description: 'Frontend confirmation generated locally.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Workspace Guide · Interactive Walkthroughs"
        title="Help & Support"
        description="Follow the three guided demonstration journeys or submit a prototype feedback note."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {journeys.map((j) => (
          <div
            key={j.code}
            className="flex flex-col justify-between rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6"
          >
            <div>
              <div className="flex items-center gap-2 text-[#B77D69]">
                <Compass className="h-4 w-4" />
                <span className="font-ui text-[11px] font-semibold uppercase tracking-[0.16em]">
                  {j.code}
                </span>
              </div>
              <h2 className="mt-2 text-[17px] font-semibold text-[#29343A]">{j.title}</h2>
              <ol className="mt-4 space-y-2.5 text-[13px] text-[#667F8A]">
                {j.steps.map((s, idx) => (
                  <li key={idx} className="flex gap-2.5">
                    <span className="font-ui text-[11px] font-semibold text-[#3E515B]">
                      0{idx + 1}
                    </span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-6">
              <PrimaryButton variant="secondary" className="w-full" onClick={() => navigate(j.startPath)}>
                Start {j.code}
                <ArrowRight className="h-4 w-4" />
              </PrimaryButton>
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-2xl rounded-lg border border-[#E4E2DC] bg-[#FCFBF8] p-6">
        <h3 className="text-[16px] font-semibold text-[#29343A]">
          Prototype Feedback &amp; Demo Support
        </h3>
        <p className="mt-1 text-[13px] text-[#667F8A]">
          All changes are stored locally in your browser. Submit a mock support note below to test form confirmation.
        </p>

        {sent ? (
          <div className="mt-5 flex items-center gap-3 rounded-md border border-[#C9D8D5] bg-[#E7ECEB] p-4 text-[13px] text-[#2D4745]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>Demo ticket "{subject}" acknowledged locally.</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <FieldWrapper label="Subject" required>
              <TextInput
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Custom compensation rule formula question"
              />
            </FieldWrapper>
            <FieldWrapper label="Details">
              <TextAreaInput
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe what you would like to review..."
              />
            </FieldWrapper>
            <PrimaryButton type="submit">Submit Demo Ticket</PrimaryButton>
          </form>
        )}
      </div>
    </div>
  );
};
