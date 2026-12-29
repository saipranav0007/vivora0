import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Download,
  Trash2,
  RotateCcw,
  Fingerprint,
  FileKey2,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { downloadTextFile } from '../utils/format';
import { Badge, DisclaimerBanner, Modal, PageHeader, ToggleSwitch } from '../components/ui';

export function PrivacyPage() {
  const { state, t, updatePrivacySettings, resetDemoData, showToast } = useVivora();
  const [deleteModal, setDeleteModal] = useState(false);
  const [resetModal, setResetModal] = useState(false);
  const [pinDraft, setPinDraft] = useState(state.privacySettings.appLockPin);

  const p = state.privacySettings;

  const handleExport = () => {
    downloadTextFile('vivora_demo_health_export.json', JSON.stringify(state, null, 2), 'application/json');
    showToast({ type: 'success', title: 'Data export downloaded', message: 'Saved as vivora_demo_health_export.json' });
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Privacy & Security"
        subtitle="Plain-language control over who can see your family’s health information — no confusing legal walls."
        helpContext="Privacy & Security"
      />

      <DisclaimerBanner tone="amber" title="Frontend Simulation Notice" text={t.disclaimers.simulatedPrivacy} />

      {/* Plain-language Summary */}
      <section className="vivora-card grid gap-4 p-5 sm:grid-cols-3">
        <div className="rounded-2xl bg-teal-50/70 p-4">
          <ShieldCheck className="h-5 w-5 text-teal-700" />
          <h2 className="mt-2 text-sm font-bold text-slate-900">Your data is never sold</h2>
          <p className="mt-1 text-xs text-slate-600">
            Health records are never used for advertising or cold marketing calls.
          </p>
        </div>
        <div className="rounded-2xl bg-sky-50/70 p-4">
          <FileKey2 className="h-5 w-5 text-sky-700" />
          <h2 className="mt-2 text-sm font-bold text-slate-900">Consent before sharing</h2>
          <p className="mt-1 text-xs text-slate-600">
            Share specific records using expiring links you can revoke anytime.
          </p>
        </div>
        <div className="rounded-2xl bg-emerald-50/70 p-4">
          <Lock className="h-5 w-5 text-emerald-700" />
          <h2 className="mt-2 text-sm font-bold text-slate-900">Full export & delete</h2>
          <p className="mt-1 text-xs text-slate-600">
            Download your entire demo archive or reset/delete everything with one click.
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Sharing & Consent */}
        <section className="vivora-card p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Consent & Sharing Permissions</h2>
          <div className="divide-y divide-slate-100">
            <ToggleSwitch
              label="Share short summary with booked doctors"
              description="Lets your consulting doctor see basic allergies and conditions you approve."
              checked={p.shareSummaryWithDoctors}
              onChange={(v) => updatePrivacySettings({ shareSummaryWithDoctors: v })}
            />
            <ToggleSwitch
              label="Allow emergency profile view"
              description="Shows blood group, allergies, and emergency contact for family safety."
              checked={p.allowEmergencyProfile}
              onChange={(v) => updatePrivacySettings({ allowEmergencyProfile: v })}
            />
            <ToggleSwitch
              label="Block all promotional / marketing calls"
              description="Strictly keeps your phone number for care updates only."
              checked={p.noMarketingCalls}
              onChange={(v) => updatePrivacySettings({ noMarketingCalls: v })}
            />
            <ToggleSwitch
              label="Share anonymous usability analytics"
              description="Optional — off by default."
              checked={p.analyticsOptIn}
              onChange={(v) => updatePrivacySettings({ analyticsOptIn: v })}
            />
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">ABHA Health ID (Simulated)</p>
                <p className="text-xs text-slate-500">Prepared for Ayushman Bharat Digital Mission record linking.</p>
              </div>
              <Badge tone={p.abhaLinked ? 'emerald' : 'slate'}>{p.abhaLinked ? 'Linked (Demo)' : 'Not linked'}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className="vivora-input flex-1 font-mono text-xs"
                value={p.abhaNumber}
                onChange={(e) => updatePrivacySettings({ abhaNumber: e.target.value })}
                aria-label="Simulated ABHA number"
              />
              <button
                type="button"
                onClick={() => updatePrivacySettings({ abhaLinked: !p.abhaLinked })}
                className="vivora-btn-secondary px-4 py-2 text-xs"
              >
                {p.abhaLinked ? 'Unlink' : 'Link ABHA'}
              </button>
            </div>
          </div>
        </section>

        {/* App Lock & Data Controls */}
        <section className="vivora-card space-y-5 p-5">
          <div>
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
              <Fingerprint className="h-4.5 w-4.5 text-teal-700" />
              App Lock Settings (Simulated UX)
            </h2>
            <div className="divide-y divide-slate-100">
              <ToggleSwitch
                label="Enable 4-digit PIN app lock"
                description="UX preview only — does not enforce OS-level security."
                checked={p.appLockEnabled}
                onChange={(v) => updatePrivacySettings({ appLockEnabled: v })}
              />
              {p.appLockEnabled && (
                <div className="flex items-center gap-2 py-3">
                  <input
                    type="password"
                    maxLength={4}
                    className="vivora-input w-28 font-mono tracking-widest"
                    value={pinDraft}
                    onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  />
                  <button
                    type="button"
                    onClick={() => updatePrivacySettings({ appLockPin: pinDraft || '2468' })}
                    className="vivora-btn-primary px-3.5 py-2 text-xs"
                  >
                    Save PIN
                  </button>
                </div>
              )}
              <ToggleSwitch
                label="Biometric lock preference"
                description="Demonstrates Face/Fingerprint lock toggle (simulated)."
                checked={p.biometricEnabled}
                onChange={(v) => updatePrivacySettings({ biometricEnabled: v })}
              />
            </div>
          </div>

          <div className="space-y-2.5 border-t border-slate-100 pt-4">
            <h3 className="text-sm font-bold text-slate-900">Your Data Controls</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="vivora-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <Download className="h-4 w-4" /> Export All Data (JSON)
              </button>
              <button
                type="button"
                onClick={() => setResetModal(true)}
                className="vivora-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Data
              </button>
              <button
                type="button"
                onClick={() => setDeleteModal(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" /> Request Data Deletion
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Record Access Log */}
      <section className="vivora-card p-5">
        <h2 className="mb-3 text-base font-bold text-slate-900">Recent Record Access Log</h2>
        <div className="space-y-2">
          {state.accessHistory.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs"
            >
              <span>
                <strong className="text-slate-900">{item.accessedBy}</strong> ({item.role}) ·{' '}
                <span className="text-slate-600">{item.action}</span> “{item.recordTitle}”
              </span>
              <span className="text-slate-500">{item.timestamp}</span>
            </div>
          ))}
        </div>
      </section>

      <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Request Account / Data Deletion" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            In this frontend demonstration, confirming clears all locally stored browser state and restores fresh sample profiles. No remote server data exists.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setDeleteModal(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setDeleteModal(false);
                showToast({ type: 'info', title: 'Deletion request simulated', message: 'Local demo data cleared and reset.' });
              }}
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Simulated Request
            </button>
          </div>
        </div>
      </Modal>

      <Modal open={resetModal} onClose={() => setResetModal(false)} title="Reset Presentation Demo Data?" maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Restores all initial sample family profiles, doctors, appointments, records, and notifications cleanly.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setResetModal(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setResetModal(false);
              }}
              className="vivora-btn-primary px-4 py-2 text-sm"
            >
              Reset Demo
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
