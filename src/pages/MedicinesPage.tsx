import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit3,
  Trash2,
  Sun,
  Sunset,
  Moon,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Upload,
  Package,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { DoseSlot, Medicine } from '../types';
import { formatDate, formatINR, getFutureISO, getTodayISO } from '../utils/format';
import { Badge, DisclaimerBanner, EmptyState, Modal, PageHeader } from '../components/ui';

const SLOTS: DoseSlot[] = ['Morning', 'Afternoon', 'Evening', 'Night'];

export function MedicinesPage() {
  const {
    state,
    t,
    activeMember,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    markDose,
    reorderMedicine,
  } = useVivora();

  const [tab, setTab] = useState<'schedule' | 'list' | 'history'>('schedule');
  const [addOpen, setAddOpen] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [reorderMed, setReorderMed] = useState<Medicine | null>(null);
  const [payMethod, setPayMethod] = useState<'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet'>('UPI');

  const [form, setForm] = useState({
    name: '',
    genericName: '',
    dosage: '1 tablet',
    frequency: 'Once daily',
    slots: ['Morning'] as DoseSlot[],
    instructions: 'After meal with water',
    prescribedBy: 'Dr. Ananya Deshmukh',
    stockLeft: '15',
    pricePerPack: '120',
    important: false,
  });

  const memberMeds = state.medicines.filter((m) => m.memberId === activeMember.id);

  const toggleSlot = (slot: DoseSlot) => {
    setForm((prev) => ({
      ...prev,
      slots: prev.slots.includes(slot) ? prev.slots.filter((s) => s !== slot) : [...prev.slots, slot],
    }));
  };

  const openAdd = () => {
    setEditingMed(null);
    setForm({
      name: '',
      genericName: '',
      dosage: '1 tablet',
      frequency: 'Once daily',
      slots: ['Morning'],
      instructions: 'After meal with water',
      prescribedBy: 'Dr. Ananya Deshmukh',
      stockLeft: '15',
      pricePerPack: '120',
      important: false,
    });
    setAddOpen(true);
  };

  const openEdit = (med: Medicine) => {
    setEditingMed(med);
    setForm({
      name: med.name,
      genericName: med.genericName,
      dosage: med.dosage,
      frequency: med.frequency,
      slots: med.slots,
      instructions: med.instructions,
      prescribedBy: med.prescribedBy,
      stockLeft: String(med.stockLeft),
      pricePerPack: String(med.pricePerPack),
      important: med.important,
    });
    setAddOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.slots.length === 0) return;
    if (editingMed) {
      updateMedicine(editingMed.id, {
        name: form.name.trim(),
        genericName: form.genericName.trim() || form.name.trim(),
        dosage: form.dosage.trim() || '1 tablet',
        frequency: form.frequency,
        slots: form.slots,
        instructions: form.instructions.trim() || 'As directed by doctor',
        prescribedBy: form.prescribedBy.trim() || 'Family Physician',
        stockLeft: Math.max(0, Number(form.stockLeft) || 0),
        pricePerPack: Math.max(20, Number(form.pricePerPack) || 120),
        important: form.important,
      });
    } else {
      addMedicine({
        memberId: activeMember.id,
        name: form.name.trim(),
        genericName: form.genericName.trim() || form.name.trim(),
        dosage: form.dosage.trim() || '1 tablet',
        frequency: form.frequency,
        slots: form.slots,
        instructions: form.instructions.trim() || 'As directed by doctor',
        startDate: getTodayISO(),
        endDate: getFutureISO(30),
        prescribedBy: form.prescribedBy.trim() || 'Family Physician',
        stockLeft: Math.max(1, Number(form.stockLeft) || 15),
        refillThreshold: 7,
        pricePerPack: Math.max(20, Number(form.pricePerPack) || 120),
        important: form.important,
      });
    }
    setAddOpen(false);
    setEditingMed(null);
  };

  const slotIcon = (slot: DoseSlot) => {
    if (slot === 'Morning') return <Sun className="h-4 w-4 text-amber-500" />;
    if (slot === 'Afternoon') return <Sun className="h-4 w-4 text-orange-500" />;
    if (slot === 'Evening') return <Sunset className="h-4 w-4 text-purple-500" />;
    return <Moon className="h-4 w-4 text-indigo-500" />;
  };

  const lowStockMeds = memberMeds.filter((m) => m.stockLeft <= m.refillThreshold);

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Medicine Management"
        subtitle={`Daily timetable, refill reminders, and repeat orders for ${activeMember.name} (${activeMember.relationship}).`}
        helpContext="Medicines & Refills"
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to="/app/records?upload=1"
              className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm"
            >
              <Upload className="h-4 w-4" />
              Upload Rx
            </Link>
            <button
              type="button"
              onClick={openAdd}
              className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 text-sm"
            >
              <Plus className="h-4 w-4" />
              Add Medicine
            </button>
          </div>
        }
      />

      <DisclaimerBanner tone="amber" text={t.disclaimers.genericMed} />

      {lowStockMeds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span className="inline-flex items-center gap-2 font-semibold">
            <Package className="h-4.5 w-4.5" />
            Refill reminder: {lowStockMeds.map((m) => `${m.name} (${m.stockLeft} left)`).join(', ')}
          </span>
          <button
            type="button"
            onClick={() => setReorderMed(lowStockMeds[0])}
            className="rounded-xl bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
          >
            Repeat Order
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'schedule', label: 'Daily Timetable' },
          { id: 'list', label: `All Medicines (${memberMeds.length})` },
          { id: 'history', label: 'Dose History' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${
              tab === item.id ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'schedule' && (
        <div className="grid gap-4 md:grid-cols-2">
          {SLOTS.map((slot) => {
            const slotMeds = memberMeds.filter((m) => m.slots.includes(slot));
            return (
              <section key={slot} className="vivora-card p-5">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                    {slotIcon(slot)} {slot}
                  </h2>
                  <Badge tone="slate">{slotMeds.length} scheduled</Badge>
                </div>
                {slotMeds.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500">
                    No medicines scheduled for {slot.toLowerCase()}.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {slotMeds.map((med) => {
                      const status = med.dailyStatus[slot];
                      return (
                        <div key={med.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-slate-900">{med.name}</p>
                              <p className="text-xs text-slate-600">{med.dosage} · {med.instructions}</p>
                            </div>
                            <Badge
                              tone={
                                status === 'taken' ? 'emerald' : status === 'missed' ? 'rose' : 'amber'
                              }
                            >
                              {status}
                            </Badge>
                          </div>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => markDose(med.id, slot, 'taken')}
                              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold ${
                                status === 'taken'
                                  ? 'bg-emerald-600 text-white'
                                  : 'border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Taken
                            </button>
                            <button
                              type="button"
                              onClick={() => markDose(med.id, slot, 'missed')}
                              className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold ${
                                status === 'missed'
                                  ? 'bg-rose-600 text-white'
                                  : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-700'
                              }`}
                            >
                              <AlertTriangle className="h-3.5 w-3.5" /> Missed
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {tab === 'list' && (
        memberMeds.length === 0 ? (
          <EmptyState
            icon={<Package className="h-6 w-6" />}
            title="No medicines added yet"
            description="Add ongoing prescriptions to track timings and refill alerts."
            action={
              <button type="button" onClick={() => setAddOpen(true)} className="vivora-btn-primary px-4 py-2 text-sm">
                Add First Medicine
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {memberMeds.map((med) => {
              const needsRefill = med.stockLeft <= med.refillThreshold;
              return (
                <article key={med.id} className="vivora-card p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">{med.name}</h3>
                        {med.important && <Badge tone="rose">Important</Badge>}
                        {needsRefill && <Badge tone="amber">Refill Soon</Badge>}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Salt/Generic: {med.genericName} · Prescribed by {med.prescribedBy}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(med)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                        aria-label={`Edit ${med.name}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMedicine(med.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                        aria-label={`Remove ${med.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1 text-xs text-slate-600">
                    <p><strong>Dose:</strong> {med.dosage} · {med.frequency} ({med.slots.join(', ')})</p>
                    <p><strong>Instructions:</strong> {med.instructions}</p>
                    <p><strong>Duration:</strong> {formatDate(med.startDate)} → {formatDate(med.endDate)}</p>
                    <p><strong>Estimated stock left:</strong> {med.stockLeft} units</p>
                  </div>

                  {med.genericEstimate && (
                    <div className="mt-3 rounded-xl bg-teal-50/70 p-2.5 text-xs text-teal-900">
                      Generic option info (approx. {formatINR(med.genericEstimate)} vs {formatINR(med.pricePerPack)}):{' '}
                      <span className="font-semibold">Ask your doctor or pharmacist first.</span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-extrabold text-slate-900">{formatINR(med.pricePerPack)} / pack</span>
                    <button
                      type="button"
                      onClick={() => setReorderMed(med)}
                      className="vivora-btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Repeat Order
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      )}

      {tab === 'history' && (
        <div className="vivora-card p-5">
          <h2 className="mb-3 text-base font-bold text-slate-900">Recent Dose History</h2>
          {memberMeds.every((m) => m.history.length === 0) ? (
            <p className="text-sm text-slate-500">Mark doses as Taken or Missed in the Daily Timetable to build history.</p>
          ) : (
            <div className="space-y-2">
              {memberMeds.flatMap((med) =>
                med.history.map((h, i) => (
                  <div
                    key={`${med.id}-${i}`}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-2.5 text-sm"
                  >
                    <span>
                      <strong>{med.name}</strong> · <span className="text-slate-500">{h.slot}</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">{formatDate(h.date)}</span>
                      <Badge tone={h.status === 'taken' ? 'emerald' : 'rose'}>{h.status}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Medicine Modal */}
      <Modal
        open={addOpen}
        onClose={() => {
          setAddOpen(false);
          setEditingMed(null);
        }}
        title={editingMed ? 'Edit Medicine' : 'Add Medicine'}
        subtitle={`Assigned to ${activeMember.name} (${activeMember.relationship}).`}
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Medicine Name *</label>
              <input
                required
                className="vivora-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Pantoprazole 40 mg"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Generic / Composition</label>
              <input
                className="vivora-input"
                value={form.genericName}
                onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                placeholder="Optional"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Dosage</label>
              <input
                className="vivora-input"
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Prescribed By</label>
              <input
                className="vivora-input"
                value={form.prescribedBy}
                onChange={(e) => setForm({ ...form, prescribedBy: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Units in Pack / Stock</label>
              <input
                type="number"
                className="vivora-input"
                value={form.stockLeft}
                onChange={(e) => setForm({ ...form, stockLeft: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Pack Price (₹)</label>
              <input
                type="number"
                className="vivora-input"
                value={form.pricePerPack}
                onChange={(e) => setForm({ ...form, pricePerPack: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Daily Timetable Slots *</label>
            <div className="flex flex-wrap gap-2">
              {SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                    form.slots.includes(slot)
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Instructions</label>
            <input
              className="vivora-input"
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.important}
              onChange={(e) => setForm({ ...form, important: e.target.checked })}
              className="h-4 w-4 accent-teal-700"
            />
            Notify caregiver immediately if a dose is missed
          </label>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAddOpen(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="vivora-btn-primary px-5 py-2 text-sm">
              Save Medicine
            </button>
          </div>
        </form>
      </Modal>

      {/* Reorder Modal */}
      <Modal
        open={Boolean(reorderMed)}
        onClose={() => setReorderMed(null)}
        title="Repeat Medicine Order (Partner Pharmacy Demo)"
        maxWidth="max-w-md"
      >
        {reorderMed && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-bold text-slate-900">{reorderMed.name}</p>
              <p className="text-xs text-slate-600">Local pharmacy partner stock: Available (demo check)</p>
              <div className="mt-3 flex justify-between border-t border-slate-200 pt-2">
                <span>Refill Pack</span>
                <strong>{formatINR(reorderMed.pricePerPack)}</strong>
              </div>
              <div className="flex justify-between text-xs text-emerald-700">
                <span>Delivery Charge</span>
                <span>₹0</span>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Payment Method (Simulated)</label>
              <select
                className="vivora-input"
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as typeof payMethod)}
              >
                <option>UPI</option>
                <option>Credit / Debit Card</option>
                <option>Net Banking</option>
                <option>Wallet</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReorderMed(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  reorderMedicine(reorderMed.id, payMethod);
                  setReorderMed(null);
                }}
                className="vivora-btn-primary px-5 py-2 text-sm"
              >
                Confirm Order ({formatINR(reorderMed.pricePerPack)})
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
