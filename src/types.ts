export type Language = 'en' | 'te' | 'hi';
export type FontScale = 'standard' | 'large' | 'xlarge';

export type RecordCategory =
  | 'Prescription'
  | 'Lab Report'
  | 'Scan & Imaging'
  | 'Consultation Note'
  | 'Discharge Summary'
  | 'Other';

export type ConsultationType = 'video' | 'audio' | 'chat' | 'in-clinic';

export type DoseSlot = 'Morning' | 'Afternoon' | 'Evening' | 'Night';
export type DoseStatus = 'pending' | 'taken' | 'missed';

export interface CaregiverPermissions {
  viewRecords: boolean;
  manageAppointments: boolean;
  receiveMissedDoseAlerts: boolean;
  viewBilling: boolean;
}

export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  gender: 'Female' | 'Male' | 'Other';
  relationship: string;
  bloodGroup: string;
  phone?: string;
  location: string;
  avatarColor: string;
  initials: string;
  allergies: string[];
  conditions: string[];
  emergencyContact: string;
  abhaId?: string;
  isPrimary?: boolean;
  permissions: CaregiverPermissions;
}

export interface DoctorReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  simpleSpecialty: string;
  qualifications: string;
  experienceYears: number;
  fee: number;
  followUpDays: number;
  languages: string[];
  clinicName: string;
  area: string;
  distanceKm: number;
  travelMinutes: number;
  rating: number;
  reviewCount: number;
  verified: boolean;
  avatarColor: string;
  initials: string;
  consultationTypes: ConsultationType[];
  about: string;
  nextAvailable: string;
  availableSlots: string[];
  bookedSlots: Record<string, string[]>; // date -> slots already booked
  reviews: DoctorReview[];
}

export interface Appointment {
  id: string;
  memberId: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: ConsultationType;
  status: 'upcoming' | 'completed' | 'cancelled' | 'rescheduled';
  fee: number;
  platformFee: number;
  discount: number;
  totalPaid: number;
  reason: string;
  followUpDate?: string;
  followUpFreeUntil?: string;
  clinicLocation?: string;
  prescriptionSummary?: string;
  consultationNotes?: string;
  createdAt: string;
}

export interface RecordShareLink {
  id: string;
  sharedWith: string;
  createdAt: string;
  expiresAt: string;
  active: boolean;
  token: string;
}

export interface AccessHistoryEntry {
  id: string;
  recordId: string;
  recordTitle: string;
  memberId: string;
  accessedBy: string;
  role: string;
  action: 'Viewed' | 'Downloaded' | 'Shared' | 'Uploaded' | 'Link Revoked';
  timestamp: string;
}

export interface MedicalRecord {
  id: string;
  memberId: string;
  title: string;
  category: RecordCategory;
  date: string;
  doctorOrLab: string;
  description: string;
  tags: string[];
  fileName: string;
  fileSize: string;
  fileType: string;
  uploadedStatus: 'Verified' | 'Uploaded' | 'Auto-Saved';
  dataUrl?: string;
  summaryPoints?: string[];
  shares: RecordShareLink[];
}

export interface Medicine {
  id: string;
  memberId: string;
  name: string;
  genericName: string;
  dosage: string;
  frequency: string;
  slots: DoseSlot[];
  instructions: string;
  startDate: string;
  endDate: string;
  prescribedBy: string;
  stockLeft: number;
  refillThreshold: number;
  pricePerPack: number;
  genericEstimate?: number;
  important: boolean;
  dailyStatus: Record<DoseSlot, DoseStatus>;
  history: { date: string; slot: DoseSlot; status: DoseStatus }[];
}

export interface LabTest {
  id: string;
  name: string;
  category: string;
  isPackage: boolean;
  testsIncluded: number;
  includedList: string[];
  excludedNote: string;
  whyRecommended: string;
  fastingRequired: boolean;
  reportHours: number;
  price: number;
  originalPrice: number;
  homeCollectionFee: number;
  labName: string;
  labArea: string;
  availableSlots: string[];
}

export interface LabBooking {
  id: string;
  memberId: string;
  testId: string;
  testName: string;
  collectionMethod: 'home' | 'lab';
  date: string;
  timeWindow: string;
  address: string;
  status: 'scheduled' | 'collector_assigned' | 'sample_collected' | 'processing' | 'report_ready';
  collectorName?: string;
  collectorEta?: string;
  totalAmount: number;
  testPrice: number;
  collectionFee: number;
  reportSummary?: string[];
  createdAt: string;
}

export interface SkinObservation {
  id: string;
  memberId: string;
  dateTime: string;
  bodyArea: string;
  durationNote: string;
  symptoms: string[];
  imageUrl?: string;
  placeholderTone: string;
  imageQuality: 'Good' | 'Fair' | 'Low Light';
  confidenceLabel: 'Moderate (Simulated)' | 'Low — Clearer Photo Suggested (Simulated)';
  confidencePercent: number;
  preliminaryNotes: string[];
  educationalInfo: string;
  nextStep: string;
}

export interface WellnessDay {
  date: string;
  label: string;
  steps: number;
  waterGlasses: number;
  sleepHours: number;
  activeMinutes: number;
  mood: 'Great' | 'Good' | 'Calm' | 'Tired';
}

export interface WellnessGoal {
  stepsTarget: number;
  waterTarget: number;
  sleepTarget: number;
  activeMinutesTarget: number;
}

export interface AppNotification {
  id: string;
  memberId: string;
  category: 'medication' | 'missed_dose' | 'appointment' | 'followup' | 'lab' | 'caregiver' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'urgent' | 'normal' | 'low';
  actionRoute?: string;
  actionLabel?: string;
}

export interface NotificationPrefs {
  medicationAlerts: boolean;
  caregiverAlerts: boolean;
  appointmentAlerts: boolean;
  labAlerts: boolean;
  wellnessTips: boolean;
  channelSms: boolean;
  channelWhatsapp: boolean;
  channelEmail: boolean;
  reminderFrequency: 'standard' | 'gentle' | 'persistent';
}

export interface BillingTransaction {
  id: string;
  memberId: string;
  title: string;
  category: 'Consultation' | 'Medicine Order' | 'Lab Test';
  date: string;
  paymentMethod: 'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet';
  status: 'paid' | 'refund_requested' | 'refunded';
  items: { label: string; amount: number }[];
  totalAmount: number;
  invoiceNumber: string;
}

export interface RefundRecord {
  id: string;
  transactionId: string;
  amount: number;
  reason: string;
  requestDate: string;
  expectedDate: string;
  status: 'Initiated' | 'Under Review' | 'Processed' | 'Completed';
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  category: 'Appointment' | 'Medicine Order' | 'Lab Test' | 'Billing & Refund' | 'Records & Privacy' | 'General';
  linkedRef?: string;
  priority: 'Normal' | 'Urgent';
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  lastUpdate: string;
  description: string;
  messages: { sender: 'user' | 'support'; text: string; time: string }[];
}

export interface PrivacySettings {
  appLockEnabled: boolean;
  appLockPin: string;
  biometricEnabled: boolean;
  shareSummaryWithDoctors: boolean;
  allowEmergencyProfile: boolean;
  abhaLinked: boolean;
  abhaNumber: string;
  analyticsOptIn: boolean;
  noMarketingCalls: boolean;
}

export interface ActivityLogItem {
  id: string;
  memberId: string;
  text: string;
  timestamp: string;
  type: 'appointment' | 'record' | 'medicine' | 'lab' | 'skin' | 'wellness' | 'billing';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

export interface VivoraState {
  activeMemberId: string;
  language: Language;
  fontScale: FontScale;
  lightweightMode: boolean;
  highContrast: boolean;
  familyMembers: FamilyMember[];
  doctors: Doctor[];
  appointments: Appointment[];
  records: MedicalRecord[];
  accessHistory: AccessHistoryEntry[];
  medicines: Medicine[];
  labTests: LabTest[];
  labBookings: LabBooking[];
  skinObservations: SkinObservation[];
  wellnessByMember: Record<string, WellnessDay[]>;
  wellnessGoals: WellnessGoal;
  notifications: AppNotification[];
  notificationPrefs: NotificationPrefs;
  transactions: BillingTransaction[];
  refunds: RefundRecord[];
  supportTickets: SupportTicket[];
  privacySettings: PrivacySettings;
  activityLog: ActivityLogItem[];
}
