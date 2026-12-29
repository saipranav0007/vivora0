import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { INITIAL_VIVORA_STATE } from '../data/mockData';
import { getTranslations, type TranslationDict } from '../i18n';
import type {
  Appointment,
  DoseSlot,
  DoseStatus,
  FamilyMember,
  FontScale,
  LabBooking,
  Language,
  MedicalRecord,
  Medicine,
  NotificationPrefs,
  PrivacySettings,
  SkinObservation,
  SupportTicket,
  ToastMessage,
  VivoraState,
} from '../types';
import { generateId, getFutureISO, getTodayISO } from '../utils/format';

const STORAGE_KEY = 'vivora_healthcare_state_v1';

function loadInitialState(): VivoraState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_VIVORA_STATE;
    const parsed = JSON.parse(raw) as Partial<VivoraState>;
    if (!parsed.familyMembers || parsed.familyMembers.length === 0) {
      return INITIAL_VIVORA_STATE;
    }
    return { ...INITIAL_VIVORA_STATE, ...parsed };
  } catch {
    return INITIAL_VIVORA_STATE;
  }
}

interface VivoraContextValue {
  state: VivoraState;
  t: TranslationDict;
  activeMember: FamilyMember;
  unreadCount: number;
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  setActiveMember: (id: string) => void;
  setLanguage: (lang: Language) => void;
  setFontScale: (scale: FontScale) => void;
  setLightweightMode: (enabled: boolean) => void;
  setHighContrast: (enabled: boolean) => void;
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  updateFamilyMember: (id: string, patch: Partial<FamilyMember>) => void;
  deleteFamilyMember: (id: string) => void;
  bookAppointment: (input: {
    doctorId: string;
    memberId: string;
    date: string;
    time: string;
    type: Appointment['type'];
    reason: string;
    paymentMethod: 'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet';
  }) => { ok: boolean; error?: string; appointment?: Appointment };
  cancelAppointment: (id: string, reason?: string) => void;
  saveConsultationResult: (apptId: string, prescriptionSummary: string, notes: string) => void;
  addRecord: (rec: Omit<MedicalRecord, 'id' | 'shares'>) => void;
  deleteRecord: (id: string) => void;
  createShareLink: (recordId: string, sharedWith: string, expiryDays: number) => void;
  revokeShareLink: (recordId: string, shareId: string) => void;
  logRecordAccess: (recordId: string, action: 'Viewed' | 'Downloaded') => void;
  addMedicine: (med: Omit<Medicine, 'id' | 'dailyStatus' | 'history'>) => void;
  updateMedicine: (id: string, patch: Partial<Medicine>) => void;
  deleteMedicine: (id: string) => void;
  markDose: (medicineId: string, slot: DoseSlot, status: DoseStatus) => void;
  reorderMedicine: (medicineId: string, paymentMethod: 'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet') => void;
  bookLabTest: (input: {
    testId: string;
    memberId: string;
    collectionMethod: 'home' | 'lab';
    date: string;
    timeWindow: string;
    address: string;
    paymentMethod: 'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet';
  }) => LabBooking | null;
  advanceLabStatus: (bookingId: string) => void;
  addSkinObservation: (obs: Omit<SkinObservation, 'id'>) => void;
  deleteSkinObservation: (id: string) => void;
  updateTodayWellness: (patch: Partial<{ steps: number; waterGlasses: number; sleepHours: number; activeMinutes: number; mood: 'Great' | 'Good' | 'Calm' | 'Tired' }>) => void;
  updateWellnessGoals: (patch: Partial<VivoraState['wellnessGoals']>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearReadNotifications: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  createSupportTicket: (input: {
    subject: string;
    category: SupportTicket['category'];
    priority: SupportTicket['priority'];
    description: string;
    linkedRef?: string;
  }) => SupportTicket;
  replySupportTicket: (ticketId: string, text: string) => void;
  updatePrivacySettings: (patch: Partial<PrivacySettings>) => void;
  resetDemoData: () => void;
}

const VivoraContext = createContext<VivoraContextValue | null>(null);

export function VivoraProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<VivoraState>(loadInitialState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g., very large uploaded images)
    }
  }, [state]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('font-standard', 'font-large', 'font-xlarge');
    html.classList.add(`font-${state.fontScale}`);
    html.classList.toggle('lightweight-mode', state.lightweightMode);
    html.classList.toggle('high-contrast', state.highContrast);
    html.lang = state.language;
  }, [state.fontScale, state.lightweightMode, state.highContrast, state.language]);

  const showToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const t = getTranslations(state.language);
  const activeMember =
    state.familyMembers.find((m) => m.id === state.activeMemberId) ?? state.familyMembers[0];
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const logActivity = (memberId: string, text: string, type: VivoraState['activityLog'][0]['type']) => ({
    id: generateId('act'),
    memberId,
    text,
    timestamp: 'Just now',
    type,
  });

  const value: VivoraContextValue = {
    state,
    t,
    activeMember,
    unreadCount,
    toasts,
    showToast,
    dismissToast,
    setActiveMember: (id) => {
      const target = state.familyMembers.find((m) => m.id === id);
      setState((prev) => ({ ...prev, activeMemberId: id }));
      if (target) {
        showToast({ type: 'info', title: `Switched to ${target.name}`, message: `${target.relationship} profile is now active.` });
      }
    },
    setLanguage: (language) => setState((prev) => ({ ...prev, language })),
    setFontScale: (fontScale) => setState((prev) => ({ ...prev, fontScale })),
    setLightweightMode: (lightweightMode) => setState((prev) => ({ ...prev, lightweightMode })),
    setHighContrast: (highContrast) => setState((prev) => ({ ...prev, highContrast })),
    addFamilyMember: (member) => {
      const id = generateId('fam');
      const newMember: FamilyMember = { ...member, id };
      setState((prev) => ({
        ...prev,
        familyMembers: [...prev.familyMembers, newMember],
        wellnessByMember: {
          ...prev.wellnessByMember,
          [id]: [
            { date: getFutureISO(-3), label: 'Thu', steps: 4200, waterGlasses: 6, sleepHours: 7, activeMinutes: 20, mood: 'Good' },
            { date: getFutureISO(-2), label: 'Fri', steps: 4800, waterGlasses: 7, sleepHours: 7.2, activeMinutes: 25, mood: 'Good' },
            { date: getFutureISO(-1), label: 'Sat', steps: 5100, waterGlasses: 7, sleepHours: 7.5, activeMinutes: 30, mood: 'Great' },
            { date: getTodayISO(), label: 'Sun', steps: 3900, waterGlasses: 5, sleepHours: 7.1, activeMinutes: 20, mood: 'Calm' },
          ],
        },
        activityLog: [logActivity(id, `Added family profile for ${member.name} (${member.relationship})`, 'record'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Family member added', message: `${member.name} now has a separate health profile.` });
    },
    updateFamilyMember: (id, patch) => {
      setState((prev) => ({
        ...prev,
        familyMembers: prev.familyMembers.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      showToast({ type: 'success', title: 'Profile updated', message: 'Changes saved locally.' });
    },
    deleteFamilyMember: (id) => {
      const target = state.familyMembers.find((m) => m.id === id);
      if (!target || target.isPrimary) return;
      setState((prev) => {
        const remaining = prev.familyMembers.filter((m) => m.id !== id);
        return {
          ...prev,
          familyMembers: remaining,
          activeMemberId: prev.activeMemberId === id ? remaining[0].id : prev.activeMemberId,
        };
      });
      showToast({ type: 'info', title: 'Profile removed', message: `${target.name}'s profile has been deleted.` });
    },
    bookAppointment: ({ doctorId, memberId, date, time, type, reason, paymentMethod }) => {
      const doctor = state.doctors.find((d) => d.id === doctorId);
      const member = state.familyMembers.find((m) => m.id === memberId);
      if (!doctor || !member) return { ok: false, error: 'Selected doctor or family member not found.' };

      const alreadyBooked = doctor.bookedSlots[date]?.includes(time);
      if (alreadyBooked) {
        return { ok: false, error: 'That slot was just booked. Please pick another available time.' };
      }

      const appt: Appointment = {
        id: generateId('appt'),
        memberId,
        doctorId,
        doctorName: doctor.name,
        specialty: doctor.specialty,
        date,
        time,
        type,
        status: 'upcoming',
        fee: doctor.fee,
        platformFee: 0,
        discount: 0,
        totalPaid: doctor.fee,
        reason: reason.trim() || 'General consultation',
        followUpFreeUntil: getFutureISO(doctor.followUpDays),
        clinicLocation: type === 'in-clinic' ? `${doctor.clinicName}, ${doctor.area}` : `Online ${type[0].toUpperCase()}${type.slice(1)} Consultation`,
        createdAt: getTodayISO(),
      };

      const invoiceNo = `VIV-INV-2026-${Math.floor(2000 + Math.random() * 7000)}`;

      setState((prev) => ({
        ...prev,
        doctors: prev.doctors.map((d) =>
          d.id === doctorId
            ? {
                ...d,
                bookedSlots: {
                  ...d.bookedSlots,
                  [date]: [...(d.bookedSlots[date] ?? []), time],
                },
              }
            : d
        ),
        appointments: [appt, ...prev.appointments],
        transactions: [
          {
            id: generateId('txn'),
            memberId,
            title: `${type === 'in-clinic' ? 'Clinic Visit' : 'Online Consultation'} — ${doctor.name}`,
            category: 'Consultation',
            date: getTodayISO(),
            paymentMethod,
            status: 'paid',
            items: [
              { label: 'Consultation Fee', amount: doctor.fee },
              { label: 'Platform / Convenience Fee', amount: 0 },
            ],
            totalAmount: doctor.fee,
            invoiceNumber: invoiceNo,
          },
          ...prev.transactions,
        ],
        notifications: [
          {
            id: generateId('not'),
            memberId,
            category: 'appointment',
            title: `Appointment confirmed with ${doctor.name}`,
            message: `${member.name} · ${date} at ${time} (${type}). Free follow-up for ${doctor.followUpDays} days.`,
            timestamp: 'Just now',
            read: false,
            priority: 'normal',
            actionRoute: '/app/consultations',
            actionLabel: 'View',
          },
          ...prev.notifications,
        ],
        activityLog: [logActivity(memberId, `Booked ${doctor.name} for ${date} at ${time}`, 'appointment'), ...prev.activityLog],
      }));

      showToast({ type: 'success', title: 'Appointment confirmed!', message: `Booked for ${member.name} with ${doctor.name}.` });
      return { ok: true, appointment: appt };
    },
    cancelAppointment: (id, reason = 'Cancelled by user') => {
      const appt = state.appointments.find((a) => a.id === id);
      if (!appt) return;
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status: 'cancelled' } : a)),
        doctors: prev.doctors.map((d) =>
          d.id === appt.doctorId
            ? {
                ...d,
                bookedSlots: {
                  ...d.bookedSlots,
                  [appt.date]: (d.bookedSlots[appt.date] ?? []).filter((s) => s !== appt.time),
                },
              }
            : d
        ),
        refunds: [
          {
            id: generateId('ref'),
            transactionId: appt.id,
            amount: appt.totalPaid,
            reason,
            requestDate: getTodayISO(),
            expectedDate: getFutureISO(4),
            status: 'Initiated',
          },
          ...prev.refunds,
        ],
        notifications: [
          {
            id: generateId('not'),
            memberId: appt.memberId,
            category: 'appointment',
            title: `Appointment cancelled — Refund initiated`,
            message: `${appt.doctorName} (${appt.date}). Simulated refund of ₹${appt.totalPaid} expected by ${getFutureISO(4)}.`,
            timestamp: 'Just now',
            read: false,
            priority: 'normal',
            actionRoute: '/app/billing',
            actionLabel: 'Track Refund',
          },
          ...prev.notifications,
        ],
        activityLog: [logActivity(appt.memberId, `Cancelled appointment with ${appt.doctorName}; refund tracked`, 'billing'), ...prev.activityLog],
      }));
      showToast({ type: 'info', title: 'Appointment cancelled', message: `₹${appt.totalPaid} simulated refund tracker started.` });
    },
    saveConsultationResult: (apptId, prescriptionSummary, notes) => {
      const appt = state.appointments.find((a) => a.id === apptId);
      if (!appt) return;
      const newRec: MedicalRecord = {
        id: generateId('rec'),
        memberId: appt.memberId,
        title: `Consultation Summary — ${appt.doctorName}`,
        category: 'Consultation Note',
        date: getTodayISO(),
        doctorOrLab: appt.doctorName,
        description: notes,
        tags: [appt.specialty, 'Online Consult', 'Simulated'],
        fileName: `consult_summary_${appt.id}.pdf`,
        fileSize: '140 KB',
        fileType: 'application/pdf',
        uploadedStatus: 'Auto-Saved',
        summaryPoints: [prescriptionSummary, notes],
        shares: [],
      };
      setState((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === apptId ? { ...a, status: 'completed', prescriptionSummary, consultationNotes: notes } : a
        ),
        records: [newRec, ...prev.records],
        activityLog: [logActivity(appt.memberId, `Saved simulated consultation note from ${appt.doctorName}`, 'record'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Saved to Medical Records', message: 'Prescription and follow-up notes added to the timeline.' });
    },
    addRecord: (rec) => {
      const newRec: MedicalRecord = { ...rec, id: generateId('rec'), shares: [] };
      setState((prev) => ({
        ...prev,
        records: [newRec, ...prev.records],
        accessHistory: [
          {
            id: generateId('acc'),
            recordId: newRec.id,
            recordTitle: newRec.title,
            memberId: newRec.memberId,
            accessedBy: activeMember.name,
            role: 'Family Account',
            action: 'Uploaded',
            timestamp: 'Just now',
          },
          ...prev.accessHistory,
        ],
        activityLog: [logActivity(newRec.memberId, `Uploaded "${newRec.title}" (${newRec.category})`, 'record'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Record saved to vault', message: `${rec.title} added to timeline.` });
    },
    deleteRecord: (id) => {
      const rec = state.records.find((r) => r.id === id);
      setState((prev) => ({
        ...prev,
        records: prev.records.filter((r) => r.id !== id),
      }));
      if (rec) showToast({ type: 'info', title: 'Record removed', message: rec.title });
    },
    createShareLink: (recordId, sharedWith, expiryDays) => {
      const rec = state.records.find((r) => r.id === recordId);
      if (!rec) return;
      const link = {
        id: generateId('sh'),
        sharedWith,
        createdAt: getTodayISO(),
        expiresAt: getFutureISO(expiryDays),
        active: true,
        token: `viv-${Math.random().toString(36).slice(2, 9)}`,
      };
      setState((prev) => ({
        ...prev,
        records: prev.records.map((r) => (r.id === recordId ? { ...r, shares: [link, ...r.shares] } : r)),
        accessHistory: [
          {
            id: generateId('acc'),
            recordId,
            recordTitle: rec.title,
            memberId: rec.memberId,
            accessedBy: sharedWith,
            role: `Temp Link (${expiryDays}d)`,
            action: 'Shared',
            timestamp: 'Just now',
          },
          ...prev.accessHistory,
        ],
      }));
      showToast({ type: 'success', title: 'Temporary share link created', message: `Expires on ${link.expiresAt}.` });
    },
    revokeShareLink: (recordId, shareId) => {
      const rec = state.records.find((r) => r.id === recordId);
      setState((prev) => ({
        ...prev,
        records: prev.records.map((r) =>
          r.id === recordId
            ? { ...r, shares: r.shares.map((s) => (s.id === shareId ? { ...s, active: false } : s)) }
            : r
        ),
        accessHistory: rec
          ? [
              {
                id: generateId('acc'),
                recordId,
                recordTitle: rec.title,
                memberId: rec.memberId,
                accessedBy: activeMember.name,
                role: 'Owner',
                action: 'Link Revoked',
                timestamp: 'Just now',
              },
              ...prev.accessHistory,
            ]
          : prev.accessHistory,
      }));
      showToast({ type: 'info', title: 'Share link revoked' });
    },
    logRecordAccess: (recordId, action) => {
      const rec = state.records.find((r) => r.id === recordId);
      if (!rec) return;
      setState((prev) => ({
        ...prev,
        accessHistory: [
          {
            id: generateId('acc'),
            recordId,
            recordTitle: rec.title,
            memberId: rec.memberId,
            accessedBy: activeMember.name,
            role: 'Family Account',
            action,
            timestamp: 'Just now',
          },
          ...prev.accessHistory,
        ],
      }));
    },
    addMedicine: (med) => {
      const newMed: Medicine = {
        ...med,
        id: generateId('med'),
        dailyStatus: { Morning: 'pending', Afternoon: 'pending', Evening: 'pending', Night: 'pending' },
        history: [],
      };
      setState((prev) => ({
        ...prev,
        medicines: [newMed, ...prev.medicines],
        activityLog: [logActivity(med.memberId, `Added medicine: ${med.name} (${med.frequency})`, 'medicine'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Medicine added', message: `${med.name} added to schedule.` });
    },
    updateMedicine: (id, patch) => {
      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
      showToast({ type: 'success', title: 'Medicine updated' });
    },
    deleteMedicine: (id) => {
      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.filter((m) => m.id !== id),
      }));
      showToast({ type: 'info', title: 'Medicine removed' });
    },
    markDose: (medicineId, slot, status) => {
      const med = state.medicines.find((m) => m.id === medicineId);
      if (!med) return;
      const member = state.familyMembers.find((f) => f.id === med.memberId);
      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === medicineId
            ? {
                ...m,
                dailyStatus: { ...m.dailyStatus, [slot]: status },
                stockLeft: status === 'taken' && m.dailyStatus[slot] !== 'taken' ? Math.max(0, m.stockLeft - 1) : m.stockLeft,
                history: [{ date: getTodayISO(), slot, status }, ...m.history].slice(0, 20),
              }
            : m
        ),
        notifications:
          status === 'missed' && (med.important || member?.permissions.receiveMissedDoseAlerts)
            ? [
                {
                  id: generateId('not'),
                  memberId: med.memberId,
                  category: 'missed_dose',
                  title: `Caregiver Alert: Missed ${slot} dose`,
                  message: `${member?.name ?? 'Family member'} missed ${med.name}. Please check in kindly when possible.`,
                  timestamp: 'Just now',
                  read: false,
                  priority: 'urgent',
                  actionRoute: '/app/medicines',
                  actionLabel: 'Check Schedule',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        activityLog: [logActivity(med.memberId, `Marked ${med.name} (${slot}) as ${status}`, 'medicine'), ...prev.activityLog],
      }));

      if (status === 'missed') {
        showToast({
          type: 'warning',
          title: 'Caregiver notification triggered',
          message: `Family alert sent for ${member?.name ?? 'member'}'s missed ${med.name} dose.`,
        });
      } else if (status === 'taken') {
        showToast({ type: 'success', title: 'Dose recorded', message: `${med.name} (${slot}) marked as taken.` });
      }
    },
    reorderMedicine: (medicineId, paymentMethod) => {
      const med = state.medicines.find((m) => m.id === medicineId);
      if (!med) return;
      setState((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => (m.id === medicineId ? { ...m, stockLeft: m.stockLeft + 30 } : m)),
        transactions: [
          {
            id: generateId('txn'),
            memberId: med.memberId,
            title: `Refill Order — ${med.name}`,
            category: 'Medicine Order',
            date: getTodayISO(),
            paymentMethod,
            status: 'paid',
            items: [
              { label: `${med.name} (Partner Pharmacy pack)`, amount: med.pricePerPack },
              { label: 'Delivery Fee', amount: 0 },
            ],
            totalAmount: med.pricePerPack,
            invoiceNumber: `VIV-INV-2026-${Math.floor(3000 + Math.random() * 5000)}`,
          },
          ...prev.transactions,
        ],
        activityLog: [logActivity(med.memberId, `Simulated refill order placed for ${med.name}`, 'medicine'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Refill order simulated', message: `Stock updated for ${med.name}.` });
    },
    bookLabTest: ({ testId, memberId, collectionMethod, date, timeWindow, address, paymentMethod }) => {
      const test = state.labTests.find((l) => l.id === testId);
      if (!test) return null;
      const collectionFee = collectionMethod === 'home' ? test.homeCollectionFee : 0;
      const totalAmount = test.price + collectionFee;
      const booking: LabBooking = {
        id: generateId('lb'),
        memberId,
        testId,
        testName: test.name,
        collectionMethod,
        date,
        timeWindow,
        address: collectionMethod === 'home' ? address : `${test.labName}, ${test.labArea}`,
        status: collectionMethod === 'home' ? 'collector_assigned' : 'scheduled',
        collectorName: collectionMethod === 'home' ? 'Ravi Teja (Certified Phlebotomist)' : undefined,
        collectorEta: collectionMethod === 'home' ? `Expected ${timeWindow} on ${date}` : undefined,
        totalAmount,
        testPrice: test.price,
        collectionFee,
        createdAt: getTodayISO(),
      };
      setState((prev) => ({
        ...prev,
        labBookings: [booking, ...prev.labBookings],
        transactions: [
          {
            id: generateId('txn'),
            memberId,
            title: `Lab Test — ${test.name}`,
            category: 'Lab Test',
            date: getTodayISO(),
            paymentMethod,
            status: 'paid',
            items: [
              { label: test.name, amount: test.price },
              { label: collectionMethod === 'home' ? 'Home Collection Charge' : 'Lab Visit', amount: collectionFee },
            ],
            totalAmount,
            invoiceNumber: `VIV-INV-2026-${Math.floor(4000 + Math.random() * 4000)}`,
          },
          ...prev.transactions,
        ],
        notifications: [
          {
            id: generateId('not'),
            memberId,
            category: 'lab',
            title: `Lab booking confirmed: ${test.name}`,
            message: `${collectionMethod === 'home' ? 'Home sample pickup' : 'Lab visit'} on ${date} (${timeWindow}).`,
            timestamp: 'Just now',
            read: false,
            priority: 'normal',
            actionRoute: '/app/labs',
            actionLabel: 'Track',
          },
          ...prev.notifications,
        ],
        activityLog: [logActivity(memberId, `Booked lab test: ${test.name}`, 'lab'), ...prev.activityLog],
      }));
      showToast({ type: 'success', title: 'Lab test booked', message: `${test.name} scheduled for ${date}.` });
      return booking;
    },
    advanceLabStatus: (bookingId) => {
      const order: LabBooking['status'][] = ['scheduled', 'collector_assigned', 'sample_collected', 'processing', 'report_ready'];
      const booking = state.labBookings.find((b) => b.id === bookingId);
      if (!booking) return;
      const idx = order.indexOf(booking.status);
      if (idx >= order.length - 1) return;
      const nextStatus = order[idx + 1];
      setState((prev) => ({
        ...prev,
        labBookings: prev.labBookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: nextStatus,
                reportSummary:
                  nextStatus === 'report_ready'
                    ? [
                        'Sample markers appear within typical reference ranges (demonstration summary).',
                        'Discuss exact values with your doctor before making any decisions.',
                      ]
                    : b.reportSummary,
              }
            : b
        ),
        records:
          nextStatus === 'report_ready'
            ? [
                {
                  id: generateId('rec'),
                  memberId: booking.memberId,
                  title: `${booking.testName} Report`,
                  category: 'Lab Report',
                  date: getTodayISO(),
                  doctorOrLab: 'VIVORA Partner Diagnostics',
                  description: 'Auto-saved from completed demo lab booking.',
                  tags: ['Lab Report', 'Auto-Saved'],
                  fileName: `${booking.id}_report.pdf`,
                  fileSize: '360 KB',
                  fileType: 'application/pdf',
                  uploadedStatus: 'Auto-Saved',
                  summaryPoints: ['Demo report summary ready — always consult a healthcare professional for interpretation.'],
                  shares: [],
                },
                ...prev.records,
              ]
            : prev.records,
      }));
      showToast({
        type: 'success',
        title: `Lab status updated: ${nextStatus.replace('_', ' ')}`,
        message: nextStatus === 'report_ready' ? 'Report auto-saved to Medical Records vault!' : undefined,
      });
    },
    addSkinObservation: (obs) => {
      const entry: SkinObservation = { ...obs, id: generateId('skin') };
      setState((prev) => ({
        ...prev,
        skinObservations: [entry, ...prev.skinObservations],
        activityLog: [logActivity(obs.memberId, `Saved preliminary skin observation (${obs.bodyArea})`, 'skin'), ...prev.activityLog],
      }));
      showToast({ type: 'info', title: 'Simulated observation saved', message: 'Preliminary only — not a medical diagnosis.' });
    },
    deleteSkinObservation: (id) => {
      setState((prev) => ({
        ...prev,
        skinObservations: prev.skinObservations.filter((s) => s.id !== id),
      }));
      showToast({ type: 'info', title: 'Uploaded skin photo deleted' });
    },
    updateTodayWellness: (patch) => {
      setState((prev) => {
        const list = [...(prev.wellnessByMember[prev.activeMemberId] ?? [])];
        if (list.length === 0) {
          list.push({
            date: getTodayISO(),
            label: 'Today',
            steps: 0,
            waterGlasses: 0,
            sleepHours: 7,
            activeMinutes: 0,
            mood: 'Good',
            ...patch,
          });
        } else {
          list[list.length - 1] = { ...list[list.length - 1], ...patch };
        }
        return {
          ...prev,
          wellnessByMember: {
            ...prev.wellnessByMember,
            [prev.activeMemberId]: list,
          },
        };
      });
    },
    updateWellnessGoals: (patch) => {
      setState((prev) => ({ ...prev, wellnessGoals: { ...prev.wellnessGoals, ...patch } }));
      showToast({ type: 'success', title: 'Daily wellness goals updated' });
    },
    markNotificationRead: (id) => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    markAllNotificationsRead: () => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      }));
      showToast({ type: 'success', title: 'All notifications marked read' });
    },
    clearReadNotifications: () => {
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.filter((n) => !n.read),
      }));
      showToast({ type: 'info', title: 'Cleared read notifications' });
    },
    updateNotificationPrefs: (patch) => {
      setState((prev) => ({ ...prev, notificationPrefs: { ...prev.notificationPrefs, ...patch } }));
      showToast({ type: 'success', title: 'Notification preferences saved' });
    },
    createSupportTicket: ({ subject, category, priority, description, linkedRef }) => {
      const ticket: SupportTicket = {
        id: generateId('tkt'),
        ticketNumber: `VIV-2026-${Math.floor(5000 + Math.random() * 4999)}`,
        subject,
        category,
        linkedRef,
        priority,
        status: 'Open',
        createdAt: getTodayISO(),
        lastUpdate: 'Just now',
        description,
        messages: [{ sender: 'user', text: description, time: 'Just now' }],
      };
      setState((prev) => ({ ...prev, supportTickets: [ticket, ...prev.supportTickets] }));
      showToast({ type: 'success', title: `Ticket ${ticket.ticketNumber} created`, message: 'Our demo support queue has logged your request.' });
      return ticket;
    },
    replySupportTicket: (ticketId, text) => {
      setState((prev) => ({
        ...prev,
        supportTickets: prev.supportTickets.map((tk) =>
          tk.id === ticketId
            ? {
                ...tk,
                status: 'In Progress',
                lastUpdate: 'Just now',
                messages: [
                  ...tk.messages,
                  { sender: 'user', text, time: 'Just now' },
                  {
                    sender: 'support',
                    text: 'Thank you for sharing the details. A care coordinator will follow up shortly (simulated response).',
                    time: 'Just now',
                  },
                ],
              }
            : tk
        ),
      }));
    },
    updatePrivacySettings: (patch) => {
      setState((prev) => ({ ...prev, privacySettings: { ...prev.privacySettings, ...patch } }));
      showToast({ type: 'success', title: 'Privacy preference updated' });
    },
    resetDemoData: () => {
      localStorage.removeItem(STORAGE_KEY);
      setState(INITIAL_VIVORA_STATE);
      showToast({ type: 'info', title: 'Demo data restored', message: 'All sample profiles and records reset cleanly.' });
    },
  };

  return <VivoraContext.Provider value={value}>{children}</VivoraContext.Provider>;
}

export function useVivora() {
  const ctx = useContext(VivoraContext);
  if (!ctx) throw new Error('useVivora must be used within VivoraProvider');
  return ctx;
}
