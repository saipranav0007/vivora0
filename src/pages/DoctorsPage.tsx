import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  BadgeCheck,
  MapPin,
  Clock,
  Star,
  Languages,
  Video,
  Phone,
  MessageSquare,
  Calendar,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { ConsultationType, Doctor } from '../types';
import { formatDate, formatINR, getFutureISO, getTodayISO } from '../utils/format';
import { Badge, EmptyState, Modal, PageHeader } from '../components/ui';

const SPECIALTIES = [
  'All',
  'General Physician',
  'Dermatologist',
  'Cardiologist',
  'Neurologist',
  'Pediatrician',
  'Orthopedic',
  'Gynecologist',
  'Diabetologist',
];

export function DoctorsPage() {
  const { state, activeMember, bookAppointment, cancelAppointment, showToast } = useVivora();
  const [params] = useSearchParams();

  const [tab, setTab] = useState<'discover' | 'appointments'>('discover');
  const [search, setSearch] = useState(params.get('specialty') ?? '');
  const [specialty, setSpecialty] = useState(params.get('specialty') || 'All');
  const [language, setLanguage] = useState('All');
  const [maxFee, setMaxFee] = useState(1200);
  const [maxDistance, setMaxDistance] = useState(10);
  const [minExp, setMinExp] = useState(0);
  const [consultFilter, setConsultFilter] = useState<'all' | ConsultationType>('all');

  const initialDoc = params.get('doctor')
    ? state.doctors.find((d) => d.id === params.get('doctor')) ?? null
    : null;
  const [profileDoc, setProfileDoc] = useState<Doctor | null>(initialDoc);
  const [bookingDoc, setBookingDoc] = useState<Doctor | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [bookType, setBookType] = useState<ConsultationType>('video');
  const [bookDate, setBookDate] = useState(getTodayISO());
  const [bookSlot, setBookSlot] = useState('');
  const [bookMemberId, setBookMemberId] = useState(activeMember.id);
  const [bookReason, setBookReason] = useState('');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet'>('UPI');
  const [bookError, setBookError] = useState('');
  const [confirmedApptId, setConfirmedApptId] = useState<string | null>(null);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.doctors.filter((d) => {
      if (specialty !== 'All' && d.specialty !== specialty) return false;
      if (language !== 'All' && !d.languages.includes(language)) return false;
      if (d.fee > maxFee) return false;
      if (d.distanceKm > maxDistance) return false;
      if (d.experienceYears < minExp) return false;
      if (consultFilter !== 'all' && !d.consultationTypes.includes(consultFilter)) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.specialty.toLowerCase().includes(q) &&
        !d.simpleSpecialty.toLowerCase().includes(q) &&
        !d.area.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.doctors, search, specialty, language, maxFee, maxDistance, minExp, consultFilter]);

  const startBooking = (doc: Doctor, preferredType?: ConsultationType) => {
    setProfileDoc(null);
    setBookingDoc(doc);
    setBookType(preferredType ?? doc.consultationTypes[0]);
    setBookDate(getFutureISO(1));
    setBookSlot('');
    setBookMemberId(activeMember.id);
    setBookReason('');
    setPayMethod('UPI');
    setBookError('');
    setConfirmedApptId(null);
    setStep(1);
  };

  const handleConfirmBooking = () => {
    if (!bookingDoc) return;
    if (!bookSlot) {
      setBookError('Please select an available time slot.');
      return;
    }
    const res = bookAppointment({
      doctorId: bookingDoc.id,
      memberId: bookMemberId,
      date: bookDate,
      time: bookSlot,
      type: bookType,
      reason: bookReason,
      paymentMethod: payMethod,
    });
    if (!res.ok) {
      setBookError(res.error ?? 'Could not complete booking.');
      return;
    }
    setBookError('');
    setConfirmedApptId(res.appointment?.id ?? 'confirmed');
    setStep(3);
  };

  const clearFilters = () => {
    setSearch('');
    setSpecialty('All');
    setLanguage('All');
    setMaxFee(1200);
    setMaxDistance(10);
    setMinExp(0);
    setConsultFilter('all');
  };

  const typeIcon = (t: ConsultationType) => {
    if (t === 'video') return <Video className="h-3.5 w-3.5" />;
    if (t === 'audio') return <Phone className="h-3.5 w-3.5" />;
    if (t === 'chat') return <MessageSquare className="h-3.5 w-3.5" />;
    return <MapPin className="h-3.5 w-3.5" />;
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Doctors & Appointments"
        subtitle="Verified specialists with plain-language specialties, Telugu/Hindi/English options, distance, and full upfront fees."
        helpContext="Doctor Booking"
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('discover')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'discover' ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
              }`}
            >
              Find Doctors
            </button>
            <button
              type="button"
              onClick={() => setTab('appointments')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'appointments' ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
              }`}
            >
              My Appointments ({state.appointments.length})
            </button>
          </div>
        }
      />

      {tab === 'discover' ? (
        <>
          {/* Filter Panel */}
          <div className="vivora-card space-y-4 p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  className="vivora-input pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search doctor, symptom (e.g., skin, heart) or area..."
                />
              </div>
              <select
                className="vivora-input md:col-span-3"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              >
                {SPECIALTIES.map((s) => (
                  <option key={s} value={s}>
                    {s === 'All' ? 'All Specialties' : s}
                  </option>
                ))}
              </select>
              <select
                className="vivora-input md:col-span-2"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="All">Any Language</option>
                <option value="Telugu">Telugu</option>
                <option value="Hindi">Hindi</option>
                <option value="English">English</option>
              </select>
              <select
                className="vivora-input md:col-span-2"
                value={consultFilter}
                onChange={(e) => setConsultFilter(e.target.value as 'all' | ConsultationType)}
              >
                <option value="all">Any Mode</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="chat">Chat</option>
                <option value="in-clinic">In-Clinic</option>
              </select>
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-3 sm:grid-cols-3 lg:items-center">
              <label className="text-xs font-semibold text-slate-700">
                Max Fee: <span className="text-teal-700">{formatINR(maxFee)}</span>
                <input
                  type="range"
                  min={400}
                  max={1200}
                  step={50}
                  value={maxFee}
                  onChange={(e) => setMaxFee(Number(e.target.value))}
                  className="mt-1 block w-full accent-teal-700"
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Max Distance: <span className="text-teal-700">{maxDistance} km</span>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={maxDistance}
                  onChange={(e) => setMaxDistance(Number(e.target.value))}
                  className="mt-1 block w-full accent-teal-700"
                />
              </label>
              <div className="flex items-end justify-between gap-3">
                <label className="flex-1 text-xs font-semibold text-slate-700">
                  Min Experience
                  <select
                    className="vivora-input mt-1 py-1.5 text-xs"
                    value={minExp}
                    onChange={(e) => setMinExp(Number(e.target.value))}
                  >
                    <option value={0}>Any</option>
                    <option value={10}>10+ yrs</option>
                    <option value={15}>15+ yrs</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-500">
            Showing {filteredDoctors.length} of {state.doctors.length} verified doctors (sample directory)
          </p>

          {filteredDoctors.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No doctors match these filters"
              description="Try expanding your fee range, distance, or language preference."
              action={
                <button type="button" onClick={clearFilters} className="vivora-btn-primary px-4 py-2 text-sm">
                  Clear All Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredDoctors.map((doc) => (
                <article key={doc.id} className="vivora-card vivora-card-hover flex flex-col p-5">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold text-white"
                      style={{ backgroundColor: doc.avatarColor }}
                    >
                      {doc.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h2 className="text-base font-bold text-slate-900">{doc.name}</h2>
                        {doc.verified && (
                          <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-teal-700" title="Verified qualification (demo)">
                            <BadgeCheck className="h-4 w-4" />
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-teal-800">
                        {doc.specialty}
                        <span className="font-normal text-slate-500"> · {doc.simpleSpecialty}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {doc.qualifications} · {doc.experienceYears} yrs exp
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900">{formatINR(doc.fee)}</p>
                      <p className="text-[11px] font-medium text-emerald-700">₹0 extra fee</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <strong className="text-slate-900">{doc.rating}</strong> ({doc.reviewCount})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Languages className="h-3.5 w-3.5 text-slate-400" />
                      {doc.languages.join(', ')}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {doc.area.split(',')[0]} · {doc.distanceKm} km (~{doc.travelMinutes} min)
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {doc.consultationTypes.map((ct) => (
                      <Badge key={ct} tone="slate">
                        {typeIcon(ct)}
                        <span className="capitalize">{ct}</span>
                      </Badge>
                    ))}
                    <Badge tone="teal">{doc.followUpDays}-day free follow-up</Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <Clock className="h-3.5 w-3.5" />
                      Next: {doc.nextAvailable}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setProfileDoc(doc)}
                        className="vivora-btn-secondary px-3.5 py-2 text-xs"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => startBooking(doc)}
                        className="vivora-btn-primary px-4 py-2 text-xs"
                      >
                        Book Slot
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {state.appointments.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-6 w-6" />}
              title="No appointments yet"
              description="Book a consultation with any verified specialist."
            />
          ) : (
            state.appointments.map((appt) => {
              const member = state.familyMembers.find((m) => m.id === appt.memberId);
              const doctor = state.doctors.find((d) => d.id === appt.doctorId);
              const statusTone =
                appt.status === 'upcoming'
                  ? 'blue'
                  : appt.status === 'completed'
                    ? 'emerald'
                    : 'rose';
              return (
                <div key={appt.id} className="vivora-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={statusTone}>{appt.status}</Badge>
                      <Badge tone="slate">{appt.type}</Badge>
                      <span className="text-xs font-semibold text-slate-600">
                        For: {member?.name ?? 'Member'} ({member?.relationship})
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {appt.doctorName} · {appt.specialty}
                    </h3>
                    <p className="text-sm text-slate-600">{appt.reason}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(appt.date)} at {appt.time} · Total paid: {formatINR(appt.totalPaid)} (₹0 platform fee)
                    </p>
                    {appt.prescriptionSummary && (
                      <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                        <strong>Summary:</strong> {appt.prescriptionSummary}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    {appt.status === 'upcoming' && (
                      <>
                        {appt.type !== 'in-clinic' && (
                          <Link
                            to="/app/consultations"
                            className="vivora-btn-primary px-3.5 py-2 text-xs"
                          >
                            Join Consult
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => cancelAppointment(appt.id)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </button>
                      </>
                    )}
                    {doctor && (
                      <button
                        type="button"
                        onClick={() => startBooking(doctor, appt.type)}
                        className="vivora-btn-secondary inline-flex items-center gap-1 px-3 py-2 text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Book Again
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Doctor Profile Modal */}
      <Modal
        open={Boolean(profileDoc)}
        onClose={() => setProfileDoc(null)}
        title={profileDoc?.name ?? 'Doctor Profile'}
        subtitle={profileDoc ? `${profileDoc.specialty} (${profileDoc.simpleSpecialty})` : ''}
      >
        {profileDoc && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white"
                style={{ backgroundColor: profileDoc.avatarColor }}
              >
                {profileDoc.initials}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{profileDoc.qualifications}</p>
                <p className="text-sm text-slate-600">{profileDoc.experienceYears} years experience · {profileDoc.languages.join(', ')}</p>
                <p className="mt-1 text-xs font-semibold text-teal-800">
                  {profileDoc.clinicName}, {profileDoc.area} ({profileDoc.distanceKm} km · ~{profileDoc.travelMinutes} min)
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-700">{profileDoc.about}</p>
            <div>
              <h3 className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Patient Feedback (Sample)
              </h3>
              <div className="space-y-2">
                {profileDoc.reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{rev.author}</span>
                      <span className="text-xs text-amber-600">{'★'.repeat(rev.rating)}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{rev.comment}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <div>
                <p className="text-lg font-extrabold text-slate-900">{formatINR(profileDoc.fee)}</p>
                <p className="text-xs text-emerald-700">Includes {profileDoc.followUpDays}-day free follow-up</p>
              </div>
              <button
                type="button"
                onClick={() => startBooking(profileDoc)}
                className="vivora-btn-primary px-5 py-2.5 text-sm"
              >
                Book Appointment
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Multi-Step Booking Modal */}
      <Modal
        open={Boolean(bookingDoc)}
        onClose={() => setBookingDoc(null)}
        title={bookingDoc ? `Book with ${bookingDoc.name}` : 'Book Appointment'}
        subtitle={step === 3 ? 'Booking confirmed!' : 'Full price shown upfront — slot availability is rechecked before confirmation.'}
      >
        {bookingDoc && (
          <div className="space-y-4">
            {bookError && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {bookError}
              </p>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Consultation Type</label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {bookingDoc.consultationTypes.map((ct) => (
                      <button
                        key={ct}
                        type="button"
                        onClick={() => setBookType(ct)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold capitalize ${
                          bookType === ct
                            ? 'border-teal-700 bg-teal-50 text-teal-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {typeIcon(ct)}
                        {ct}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Family Member</label>
                    <select
                      className="vivora-input"
                      value={bookMemberId}
                      onChange={(e) => setBookMemberId(e.target.value)}
                    >
                      {state.familyMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.relationship})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">Date</label>
                    <input
                      type="date"
                      className="vivora-input"
                      min={getTodayISO()}
                      value={bookDate}
                      onChange={(e) => {
                        setBookDate(e.target.value);
                        setBookSlot('');
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Available Slots</label>
                  <div className="flex flex-wrap gap-2">
                    {bookingDoc.availableSlots.map((slot) => {
                      const taken = bookingDoc.bookedSlots[bookDate]?.includes(slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={taken}
                          onClick={() => setBookSlot(slot)}
                          className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                            taken
                              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through'
                              : bookSlot === slot
                                ? 'border-teal-700 bg-teal-700 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500'
                          }`}
                        >
                          {slot} {taken ? '(Booked)' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Short Symptom Summary (helps doctor start informed)
                  </label>
                  <input
                    className="vivora-input"
                    value={bookReason}
                    onChange={(e) => setBookReason(e.target.value)}
                    placeholder="e.g., Mild fever since 2 days, routine BP check"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setBookingDoc(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!bookSlot) {
                        setBookError('Please select an available time slot first.');
                        return;
                      }
                      setBookError('');
                      showToast({ type: 'info', title: 'Slot rechecked', message: `${bookSlot} on ${bookDate} is available.` });
                      setStep(2);
                    }}
                    className="vivora-btn-primary px-5 py-2 text-sm"
                  >
                    Review Price & Details
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-4 text-sm">
                  <p className="font-bold text-slate-900">{bookingDoc.name}</p>
                  <p className="text-xs text-slate-600">
                    {formatDate(bookDate)} at {bookSlot} · <span className="capitalize">{bookType}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Patient: <strong>{state.familyMembers.find((m) => m.id === bookMemberId)?.name}</strong>
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 text-sm">
                  <p className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    Transparent Price Breakdown
                  </p>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Doctor Consultation Fee</span>
                    <span className="font-semibold">{formatINR(bookingDoc.fee)}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Platform / Convenience Fee</span>
                    <span className="font-semibold text-emerald-700">₹0</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600">Free Follow-up Window</span>
                    <span className="font-semibold text-teal-700">{bookingDoc.followUpDays} days</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                    <span>Total Payable (Simulated)</span>
                    <span>{formatINR(bookingDoc.fee)}</span>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Payment Method (No real charge)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['UPI', 'Credit / Debit Card', 'Net Banking', 'Wallet'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPayMethod(m)}
                        className={`rounded-xl border py-2 text-xs font-semibold ${
                          payMethod === m
                            ? 'border-teal-700 bg-teal-50 text-teal-800'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button type="button" onClick={() => setStep(1)} className="vivora-btn-secondary px-4 py-2 text-sm">
                    Back
                  </button>
                  <button type="button" onClick={handleConfirmBooking} className="vivora-btn-primary px-5 py-2 text-sm">
                    Confirm Appointment
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4 py-3 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Appointment Confirmed!</h3>
                <p className="text-sm text-slate-600">
                  Reference ID: <span className="font-mono font-semibold">{confirmedApptId}</span>
                  <br />
                  {bookingDoc.name} · {formatDate(bookDate)} at {bookSlot}
                </p>
                <div className="flex justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingDoc(null);
                      setTab('appointments');
                    }}
                    className="vivora-btn-primary px-5 py-2.5 text-sm"
                  >
                    View My Appointments
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
