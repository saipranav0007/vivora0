import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Upload,
  Search,
  FileText,
  Eye,
  Download,
  Share2,
  Trash2,
  Clock,
  History,
  Link2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { MedicalRecord, RecordCategory } from '../types';
import { downloadTextFile, formatDate, getTodayISO } from '../utils/format';
import { Badge, EmptyState, Modal, PageHeader } from '../components/ui';

const CATEGORIES: RecordCategory[] = [
  'Prescription',
  'Lab Report',
  'Scan & Imaging',
  'Consultation Note',
  'Discharge Summary',
  'Other',
];

export function RecordsPage() {
  const {
    state,
    activeMember,
    addRecord,
    deleteRecord,
    createShareLink,
    revokeShareLink,
    logRecordAccess,
  } = useVivora();
  const [params] = useSearchParams();

  const [tab, setTab] = useState<'timeline' | 'sharing' | 'history'>('timeline');
  const [memberScope, setMemberScope] = useState<'active' | 'all'>('active');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | RecordCategory>('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');

  const [uploadOpen, setUploadOpen] = useState(params.get('upload') === '1');
  const [previewRec, setPreviewRec] = useState<MedicalRecord | null>(null);
  const [shareRec, setShareRec] = useState<MedicalRecord | null>(null);
  const [shareRecipient, setShareRecipient] = useState('Dr. Ananya Deshmukh');
  const [shareExpiry, setShareExpiry] = useState(3);

  const [form, setForm] = useState({
    title: '',
    category: 'Prescription' as RecordCategory,
    memberId: activeMember.id,
    date: getTodayISO(),
    doctorOrLab: '',
    description: '',
    tags: '',
    fileName: '',
    fileSize: '240 KB',
    fileType: 'application/pdf',
    dataUrl: '' as string | undefined,
  });

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.records
      .filter((r) => (memberScope === 'all' ? true : r.memberId === activeMember.id))
      .filter((r) => (categoryFilter === 'All' ? true : r.category === categoryFilter))
      .filter(
        (r) =>
          !q ||
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.doctorOrLab.toLowerCase().includes(q) ||
          r.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .sort((a, b) => (sortOrder === 'newest' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [state.records, memberScope, activeMember.id, categoryFilter, search, sortOrder]);

  const activeShares = state.records.flatMap((rec) =>
    rec.shares
      .filter((s) => s.active)
      .map((share) => ({ rec, share }))
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = `${Math.max(1, Math.round(file.size / 1024))} KB`;
    if (file.type.startsWith('image/') && file.size < 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        setForm((prev) => ({
          ...prev,
          fileName: file.name,
          fileSize: sizeKb,
          fileType: file.type,
          dataUrl: String(reader.result ?? ''),
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setForm((prev) => ({
        ...prev,
        fileName: file.name,
        fileSize: sizeKb,
        fileType: file.type || 'application/octet-stream',
        dataUrl: undefined,
      }));
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addRecord({
      memberId: form.memberId,
      title: form.title.trim(),
      category: form.category,
      date: form.date,
      doctorOrLab: form.doctorOrLab.trim() || 'Self-uploaded document',
      description: form.description.trim() || 'Added to VIVORA Medical Records Vault.',
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      fileName: form.fileName || `${form.title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
      fileSize: form.fileSize,
      fileType: form.fileType,
      uploadedStatus: 'Uploaded',
      dataUrl: form.dataUrl,
      summaryPoints: form.description ? [form.description] : undefined,
    });
    setUploadOpen(false);
    setForm({
      title: '',
      category: 'Prescription',
      memberId: activeMember.id,
      date: getTodayISO(),
      doctorOrLab: '',
      description: '',
      tags: '',
      fileName: '',
      fileSize: '240 KB',
      fileType: 'application/pdf',
      dataUrl: undefined,
    });
  };

  const handleDownload = (rec: MedicalRecord) => {
    const member = state.familyMembers.find((m) => m.id === rec.memberId);
    logRecordAccess(rec.id, 'Downloaded');
    const summary = [
      'VIVORA — Medical Record Summary (Demo)',
      '======================================',
      `Title: ${rec.title}`,
      `Family Member: ${member?.name ?? 'Unknown'} (${member?.relationship ?? ''})`,
      `Category: ${rec.category}`,
      `Date: ${rec.date}`,
      `Doctor / Lab: ${rec.doctorOrLab}`,
      `Tags: ${rec.tags.join(', ')}`,
      '',
      'Notes:',
      rec.description,
      ...(rec.summaryPoints ? ['', 'Key Points:', ...rec.summaryPoints.map((p) => `- ${p}`)] : []),
      '',
      'Note: Fictional demonstration data. Always review medical documents with a healthcare professional.',
    ].join('\n');
    downloadTextFile(`${rec.fileName.replace(/\.[^.]+$/, '')}_summary.txt`, summary);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Medical Records Vault"
        subtitle="A searchable, chronological health timeline with expiry-based sharing and clear access logs."
        helpContext="Medical Records"
        actions={
          <button
            type="button"
            onClick={() => {
              setForm((prev) => ({ ...prev, memberId: activeMember.id }));
              setUploadOpen(true);
            }}
            className="vivora-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <Upload className="h-4 w-4" />
            Upload Record
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'timeline', label: 'Health Timeline', icon: Clock },
          { id: 'sharing', label: `Shared Links (${activeShares.length})`, icon: Link2 },
          { id: 'history', label: `Access History (${state.accessHistory.length})`, icon: History },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              tab === item.id
                ? 'bg-teal-700 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'timeline' && (
        <>
          {/* Filter Bar */}
          <div className="vivora-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, doctor, lab, or tag..."
                className="vivora-input pl-9"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={memberScope}
                onChange={(e) => setMemberScope(e.target.value as 'active' | 'all')}
                className="vivora-input w-auto"
              >
                <option value="active">{activeMember.name} only</option>
                <option value="all">All family members</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | RecordCategory)}
                className="vivora-input w-auto"
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
                className="vivora-input w-auto"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title="No matching records"
              description="Try changing your search filter or upload a new prescription, scan, or lab report."
              action={
                <button
                  type="button"
                  onClick={() => setUploadOpen(true)}
                  className="vivora-btn-primary px-4 py-2 text-sm"
                >
                  Upload First Record
                </button>
              }
            />
          ) : (
            <div className="relative space-y-4 pl-6 before:absolute before:top-3 before:bottom-3 before:left-2 before:w-0.5 before:bg-teal-200">
              {filteredRecords.map((rec) => {
                const member = state.familyMembers.find((m) => m.id === rec.memberId);
                return (
                  <article key={rec.id} className="vivora-card vivora-card-hover relative p-5">
                    <span className="absolute top-6 -left-[22px] h-3.5 w-3.5 rounded-full border-2 border-white bg-teal-600 shadow-xs" />

                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone="teal">{rec.category}</Badge>
                          <Badge tone="emerald">{rec.uploadedStatus}</Badge>
                          <span className="text-xs font-medium text-slate-500">{formatDate(rec.date)}</span>
                          {member && (
                            <span
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
                              style={{ backgroundColor: member.avatarColor }}
                            >
                              {member.name}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">
                          {rec.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-600">{rec.description}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          Source: <span className="font-medium text-slate-700">{rec.doctorOrLab}</span> · File:{' '}
                          {rec.fileName} ({rec.fileSize})
                        </p>

                        {rec.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {rec.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 md:shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            logRecordAccess(rec.id, 'Viewed');
                            setPreviewRec(rec);
                          }}
                          className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                        >
                          <Eye className="h-3.5 w-3.5" /> Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(rec)}
                          className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" /> Download
                        </button>
                        <button
                          type="button"
                          onClick={() => setShareRec(rec)}
                          className="vivora-btn-primary inline-flex items-center gap-1.5 px-3 py-2 text-xs"
                        >
                          <Share2 className="h-3.5 w-3.5" /> Share
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteRecord(rec.id)}
                          className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:border-rose-300 hover:text-rose-700"
                          aria-label={`Delete ${rec.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'sharing' && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              VIVORA uses <strong>expiry-based sharing</strong> (simulated locally). Share only the exact record a doctor needs and revoke access anytime.
            </p>
          </div>
          {activeShares.length === 0 ? (
            <EmptyState
              icon={<Link2 className="h-6 w-6" />}
              title="No active share links"
              description="Open any medical record and click Share to create a temporary expiring link."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {activeShares.map(({ rec, share }) => (
                <div key={share.id} className="vivora-card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge tone="teal">Active Link</Badge>
                      <h3 className="mt-2 font-bold text-slate-900">{rec.title}</h3>
                      <p className="text-xs text-slate-600">Shared with: {share.sharedWith}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => revokeShareLink(rec.id, share.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Revoke
                    </button>
                  </div>
                  <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
                    https://vivora.demo/share/{share.token}
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Created {formatDate(share.createdAt)} · Expires {formatDate(share.expiresAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="vivora-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Record</th>
                  <th className="px-4 py-3">Accessed By</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.accessHistory.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{entry.recordTitle}</td>
                    <td className="px-4 py-3 text-slate-700">{entry.accessedBy}</td>
                    <td className="px-4 py-3 text-slate-500">{entry.role}</td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          entry.action === 'Link Revoked'
                            ? 'rose'
                            : entry.action === 'Shared'
                              ? 'blue'
                              : entry.action === 'Uploaded'
                                ? 'emerald'
                                : 'slate'
                        }
                      >
                        {entry.action}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{entry.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload Medical Record"
        subtitle="Files stay strictly inside this browser demo via localStorage."
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <div className="rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/40 p-4 text-center">
            <input
              id="record-file"
              type="file"
              accept="image/*,.pdf,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="record-file" className="cursor-pointer">
              <Upload className="mx-auto h-6 w-6 text-teal-700" />
              <p className="mt-1.5 text-sm font-semibold text-teal-900">
                {form.fileName ? `Selected: ${form.fileName} (${form.fileSize})` : 'Choose PDF or image file'}
              </p>
              <p className="text-xs text-slate-500">Or leave blank to add a manual record entry</p>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">Record Title *</label>
              <input
                required
                className="vivora-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Blood Sugar Fasting Report"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Family Member</label>
              <select
                className="vivora-input"
                value={form.memberId}
                onChange={(e) => setForm({ ...form, memberId: e.target.value })}
              >
                {state.familyMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.relationship})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                className="vivora-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as RecordCategory })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Date</label>
              <input
                type="date"
                className="vivora-input"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Doctor or Lab Name</label>
              <input
                className="vivora-input"
                value={form.doctorOrLab}
                onChange={(e) => setForm({ ...form, doctorOrLab: e.target.value })}
                placeholder="e.g., Dr. Ananya Deshmukh"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description / Notes</label>
            <textarea
              rows={2}
              className="vivora-input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short plain-language summary for easy searching later"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Tags (comma-separated)</label>
            <input
              className="vivora-input"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="e.g., Diabetes, Annual Check, Rx"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setUploadOpen(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="vivora-btn-primary px-5 py-2 text-sm">
              Save to Vault
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewRec)}
        onClose={() => setPreviewRec(null)}
        title={previewRec?.title ?? 'Preview'}
        subtitle={previewRec ? `${previewRec.category} · ${formatDate(previewRec.date)} · ${previewRec.doctorOrLab}` : ''}
      >
        {previewRec && (
          <div className="space-y-4">
            {previewRec.dataUrl ? (
              <img
                src={previewRec.dataUrl}
                alt={previewRec.title}
                className="max-h-80 w-full rounded-xl border border-slate-200 object-contain"
              />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Document Summary Preview</p>
                <p className="mt-1">{previewRec.description}</p>
                {previewRec.summaryPoints && (
                  <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-700">
                    {previewRec.summaryPoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-xs text-slate-500">
                  File: {previewRec.fileName} ({previewRec.fileSize}) · Fictional demo preview
                </p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => handleDownload(previewRec)}
                className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm"
              >
                <Download className="h-4 w-4" /> Download Summary
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Share Modal */}
      <Modal
        open={Boolean(shareRec)}
        onClose={() => setShareRec(null)}
        title="Share Record Temporarily"
        subtitle={shareRec ? `Create a simulated expiring link for "${shareRec.title}".` : ''}
        maxWidth="max-w-md"
      >
        {shareRec && (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Recipient (Doctor or Family)</label>
              <input
                className="vivora-input"
                value={shareRecipient}
                onChange={(e) => setShareRecipient(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Link Expiry</label>
              <select
                className="vivora-input"
                value={shareExpiry}
                onChange={(e) => setShareExpiry(Number(e.target.value))}
              >
                <option value={1}>Expires in 24 hours</option>
                <option value={3}>Expires in 3 days</option>
                <option value={7}>Expires in 7 days</option>
              </select>
            </div>
            <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              Consent Note: You can revoke this link anytime from the Shared Links tab. Every access is recorded in Access History.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setShareRec(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  createShareLink(shareRec.id, shareRecipient.trim() || 'Doctor', shareExpiry);
                  setShareRec(null);
                  setTab('sharing');
                }}
                className="vivora-btn-primary px-4 py-2 text-sm"
              >
                Create Link
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
