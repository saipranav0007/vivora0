import { useState } from 'react';
import {
  UserPlus,
  Edit3,
  Trash2,
  Shield,
  BellRing,
  CheckCircle2,
  Calendar,
  Pill,
  FileText,
  Phone,
  MapPin,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { FamilyMember } from '../types';
import { formatDate } from '../utils/format';
import { Badge, Modal, PageHeader, ToggleSwitch } from '../components/ui';

const AVATAR_COLORS = ['#0F766E', '#0369A1', '#7C3AED', '#B45309', '#BE123C', '#059669'];
const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const EMPTY_FORM = {
  name: '',
  age: '30',
  gender: 'Female' as FamilyMember['gender'],
  relationship: 'Parent',
  bloodGroup: 'O+',
  phone: '',
  location: 'Hyderabad',
  allergies: '',
  conditions: '',
  emergencyContact: '',
};

export function FamilyPage() {
  const {
    state,
    t,
    activeMember,
    setActiveMember,
    addFamilyMember,
    updateFamilyMember,
    deleteFamilyMember,
  } = useVivora();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<FamilyMember | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  const openAdd = () => {
    setEditingMember(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (member: FamilyMember) => {
    setEditingMember(member);
    setForm({
      name: member.name,
      age: String(member.age),
      gender: member.gender,
      relationship: member.relationship,
      bloodGroup: member.bloodGroup,
      phone: member.phone ?? '',
      location: member.location,
      allergies: member.allergies.join(', '),
      conditions: member.conditions.join(', '),
      emergencyContact: member.emergencyContact,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError('Please enter the family member’s full name.');
      return;
    }
    const ageNum = Number(form.age);
    if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setFormError('Please enter a valid age between 0 and 120.');
      return;
    }
    const initials = form.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? '')
      .join('');
    const allergies = form.allergies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const conditions = form.conditions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (editingMember) {
      updateFamilyMember(editingMember.id, {
        name: form.name.trim(),
        age: ageNum,
        gender: form.gender,
        relationship: form.relationship.trim() || 'Family',
        bloodGroup: form.bloodGroup,
        phone: form.phone.trim(),
        location: form.location.trim() || 'Hyderabad',
        initials: initials || 'FM',
        allergies: allergies.length ? allergies : ['No known allergies'],
        conditions: conditions.length ? conditions : ['None reported'],
        emergencyContact: form.emergencyContact.trim() || 'Primary Account Holder',
      });
    } else {
      addFamilyMember({
        name: form.name.trim(),
        age: ageNum,
        gender: form.gender,
        relationship: form.relationship.trim() || 'Family',
        bloodGroup: form.bloodGroup,
        phone: form.phone.trim(),
        location: form.location.trim() || 'Hyderabad',
        avatarColor: AVATAR_COLORS[state.familyMembers.length % AVATAR_COLORS.length],
        initials: initials || 'FM',
        allergies: allergies.length ? allergies : ['No known allergies'],
        conditions: conditions.length ? conditions : ['None reported'],
        emergencyContact: form.emergencyContact.trim() || 'Primary Account Holder',
        permissions: {
          viewRecords: true,
          manageAppointments: true,
          receiveMissedDoseAlerts: true,
          viewBilling: true,
        },
      });
    }
    setModalOpen(false);
  };

  const caregiverAlerts = state.notifications.filter(
    (n) => n.category === 'missed_dose' || n.category === 'caregiver' || n.category === 'appointment'
  );

  const selectedAppts = state.appointments.filter((a) => a.memberId === activeMember.id);
  const selectedMeds = state.medicines.filter((m) => m.memberId === activeMember.id);
  const selectedRecords = state.records.filter((r) => r.memberId === activeMember.id);

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Family Profiles"
        subtitle="Keep every family member’s records, medicines, and appointments completely separate — managed from one calm account."
        helpContext="Family Profiles"
        actions={
          <button
            type="button"
            onClick={openAdd}
            className="vivora-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <UserPlus className="h-4 w-4" />
            Add Family Member
          </button>
        }
      />

      {/* Family Profile Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {state.familyMembers.map((member) => {
          const isSelected = member.id === activeMember.id;
          const medsCount = state.medicines.filter((m) => m.memberId === member.id).length;
          const recCount = state.records.filter((r) => r.memberId === member.id).length;
          const apptCount = state.appointments.filter(
            (a) => a.memberId === member.id && a.status === 'upcoming'
          ).length;

          return (
            <div
              key={member.id}
              className={`vivora-card flex flex-col p-5 transition-all ${
                isSelected ? 'border-teal-600 ring-2 ring-teal-100' : 'vivora-card-hover'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-base font-bold text-white"
                    style={{ backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </span>
                  <div>
                    <h2 className="font-bold text-slate-900">{member.name}</h2>
                    <p className="text-xs text-slate-500">
                      {member.relationship} · {member.age} yrs · {member.gender}
                    </p>
                  </div>
                </div>
                {isSelected && <Badge tone="teal">{t.common.activeMember}</Badge>}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                <Badge tone="slate">Blood {member.bloodGroup}</Badge>
                {member.abhaId && <Badge tone="emerald">ABHA Linked</Badge>}
              </div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>
                  <span className="font-semibold text-slate-800">Allergies:</span>{' '}
                  {member.allergies.join(', ')}
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Conditions:</span>{' '}
                  {member.conditions.join(', ')}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center">
                <div>
                  <p className="text-sm font-bold text-slate-900">{apptCount}</p>
                  <p className="text-[11px] text-slate-500">Upcoming</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{medsCount}</p>
                  <p className="text-[11px] text-slate-500">Meds</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{recCount}</p>
                  <p className="text-[11px] text-slate-500">Records</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveMember(member.id)}
                  disabled={isSelected}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-teal-50 text-teal-800'
                      : 'vivora-btn-primary'
                  }`}
                >
                  {isSelected ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Active
                    </span>
                  ) : (
                    'Switch Profile'
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(member)}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-teal-500 hover:text-teal-700"
                  aria-label={`Edit ${member.name}`}
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                {!member.isPrimary && (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(member)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-rose-400 hover:text-rose-700"
                    aria-label={`Delete ${member.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Member Individual Dashboard + Permissions */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="vivora-card p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Individual Summary: {activeMember.name}
              </h2>
              <p className="text-xs text-slate-500">
                Records shown below belong exclusively to {activeMember.name} ({activeMember.relationship}).
              </p>
            </div>
            <Badge tone="teal">Zero data mixing</Badge>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-3.5 text-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> Location
              </p>
              <p className="mt-1 font-medium text-slate-900">{activeMember.location}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 text-sm">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Phone className="h-3.5 w-3.5" /> Emergency Contact
              </p>
              <p className="mt-1 font-medium text-slate-900">{activeMember.emergencyContact}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Calendar className="h-4 w-4 text-teal-700" /> Appointments
              </p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">{selectedAppts.length}</p>
              {selectedAppts[0] && (
                <p className="mt-1 text-xs text-slate-500">
                  Latest: {selectedAppts[0].doctorName} ({formatDate(selectedAppts[0].date)})
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Pill className="h-4 w-4 text-amber-600" /> Active Medicines
              </p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">{selectedMeds.length}</p>
              {selectedMeds[0] && (
                <p className="mt-1 truncate text-xs text-slate-500">{selectedMeds[0].name}</p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <FileText className="h-4 w-4 text-sky-700" /> Vault Records
              </p>
              <p className="mt-2 text-xl font-extrabold text-slate-900">{selectedRecords.length}</p>
              {selectedRecords[0] && (
                <p className="mt-1 truncate text-xs text-slate-500">{selectedRecords[0].title}</p>
              )}
            </div>
          </div>

          {/* Caregiver Permissions */}
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Shield className="h-4 w-4 text-teal-700" />
              Caregiver Permissions for {activeMember.name}
            </h3>
            <p className="mb-3 mt-0.5 text-xs text-slate-500">
              Control what the primary caregiver account can view or act on for this profile.
            </p>
            <div className="divide-y divide-slate-100">
              <ToggleSwitch
                label="View medical records & lab reports"
                description="Allow opening prescriptions and diagnostic PDFs."
                checked={activeMember.permissions.viewRecords}
                onChange={(next) =>
                  updateFamilyMember(activeMember.id, {
                    permissions: { ...activeMember.permissions, viewRecords: next },
                  })
                }
              />
              <ToggleSwitch
                label="Book & manage doctor appointments"
                description="Allow scheduling clinic visits or online consultations."
                checked={activeMember.permissions.manageAppointments}
                onChange={(next) =>
                  updateFamilyMember(activeMember.id, {
                    permissions: { ...activeMember.permissions, manageAppointments: next },
                  })
                }
              />
              <ToggleSwitch
                label="Receive missed medication alerts"
                description="Send a gentle family alert if an important dose is marked missed."
                checked={activeMember.permissions.receiveMissedDoseAlerts}
                onChange={(next) =>
                  updateFamilyMember(activeMember.id, {
                    permissions: { ...activeMember.permissions, receiveMissedDoseAlerts: next },
                  })
                }
              />
              <ToggleSwitch
                label="View billing & invoices"
                description="Show consultation receipts and refill payment summaries."
                checked={activeMember.permissions.viewBilling}
                onChange={(next) =>
                  updateFamilyMember(activeMember.id, {
                    permissions: { ...activeMember.permissions, viewBilling: next },
                  })
                }
              />
            </div>
          </div>
        </section>

        {/* Caregiver Notification Interface */}
        <section className="vivora-card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <BellRing className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Caregiver Notification Feed</h2>
              <p className="text-xs text-slate-500">
                Missed doses & upcoming appointments across your family.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            {caregiverAlerts.slice(0, 6).map((alert) => {
              const member = state.familyMembers.find((m) => m.id === alert.memberId);
              return (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-3.5 ${
                    alert.category === 'missed_dose'
                      ? 'border-rose-200 bg-rose-50/60'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      {member?.name ?? 'Family'} · {member?.relationship ?? ''}
                    </span>
                    <Badge tone={alert.category === 'missed_dose' ? 'rose' : 'blue'}>
                      {alert.category === 'missed_dose' ? 'Missed Dose' : 'Care Alert'}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-slate-900">{alert.title}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{alert.message}</p>
                  <p className="mt-1.5 text-[11px] text-slate-400">{alert.timestamp}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Add / Edit Member Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMember ? 'Edit Family Profile' : 'Add Family Member'}
        subtitle="Each member gets their own separate records, reminders, and appointments."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {formError}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
              <input
                className="vivora-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Madhavi Reddy"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Relationship</label>
              <select
                className="vivora-input"
                value={form.relationship}
                onChange={(e) => setForm({ ...form, relationship: e.target.value })}
              >
                <option>Father</option>
                <option>Mother</option>
                <option>Grandfather</option>
                <option>Grandmother</option>
                <option>Spouse</option>
                <option>Child</option>
                <option>Sibling</option>
                <option>Relative</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Age *</label>
              <input
                type="number"
                className="vivora-input"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                min={0}
                max={120}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gender</label>
              <select
                className="vivora-input"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as FamilyMember['gender'] })}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Blood Group</label>
              <select
                className="vivora-input"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg}>{bg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">City / Area</label>
              <input
                className="vivora-input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Hyderabad"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Known Allergies (comma-separated, sample data)
            </label>
            <input
              className="vivora-input"
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder="e.g., Penicillin, Dust"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Existing Health Conditions (comma-separated)
            </label>
            <input
              className="vivora-input"
              value={form.conditions}
              onChange={(e) => setForm({ ...form, conditions: e.target.value })}
              placeholder="e.g., Hypertension, Mild Asthma"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Emergency Contact</label>
            <input
              className="vivora-input"
              value={form.emergencyContact}
              onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
              placeholder="Name & phone number"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              {t.common.cancel}
            </button>
            <button type="submit" className="vivora-btn-primary px-5 py-2 text-sm">
              {editingMember ? 'Save Changes' : 'Create Profile'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        title="Delete Family Profile?"
        maxWidth="max-w-md"
      >
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Are you sure you want to remove <span className="font-bold text-slate-900">{confirmDelete.name}</span> ({confirmDelete.relationship}) from this demo account?
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmDelete(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteFamilyMember(confirmDelete.id);
                  setConfirmDelete(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Delete Profile
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
