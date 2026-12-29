import { useMemo, useState } from 'react';
import {
  Search,
  Home,
  Building2,
  Clock,
  CheckCircle2,
  ArrowRight,
  FlaskConical,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import type { LabTest } from '../types';
import { formatDate, formatINR, getFutureISO } from '../utils/format';
import { Badge, DisclaimerBanner, Modal, PageHeader } from '../components/ui';

const STATUS_STEPS = [
  { key: 'scheduled', label: 'Scheduled' },
  { key: 'collector_assigned', label: 'Collector Assigned' },
  { key: 'sample_collected', label: 'Sample Collected' },
  { key: 'processing', label: 'Lab Processing' },
  { key: 'report_ready', label: 'Report Ready' },
] as const;

export function LabsPage() {
  const { state, t, activeMember, bookLabTest, advanceLabStatus } = useVivora();

  const [tab, setTab] = useState<'tests' | 'bookings'>('tests');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [bookingTest, setBookingTest] = useState<LabTest | null>(null);
  const [collectionMethod, setCollectionMethod] = useState<'home' | 'lab'>('home');
  const [memberId, setMemberId] = useState(activeMember.id);
  const [date, setDate] = useState(getFutureISO(1));
  const [timeWindow, setTimeWindow] = useState('');
  const [address, setAddress] = useState('Flat 302, Madhapur, Hyderabad');
  const [payMethod, setPayMethod] = useState<'UPI' | 'Credit / Debit Card' | 'Net Banking' | 'Wallet'>('UPI');

  const categories = ['All', ...Array.from(new Set(state.labTests.map((l) => l.category)))];

  const filteredTests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.labTests.filter(
      (l) =>
        (category === 'All' || l.category === category) &&
        (!q || l.name.toLowerCase().includes(q) || l.includedList.some((i) => i.toLowerCase().includes(q)))
    );
  }, [state.labTests, search, category]);

  const openBook = (test: LabTest) => {
    setBookingTest(test);
    setMemberId(activeMember.id);
    setCollectionMethod('home');
    setDate(getFutureISO(1));
    setTimeWindow(test.availableSlots[0]);
  };

  const confirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTest) return;
    bookLabTest({
      testId: bookingTest.id,
      memberId,
      collectionMethod,
      date,
      timeWindow,
      address,
      paymentMethod: payMethod,
    });
    setBookingTest(null);
    setTab('bookings');
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Lab Tests & Diagnostics"
        subtitle="Clear inclusions, home sample collection windows, live collector tracking, and plain-language report summaries."
        helpContext="Lab Tests"
        actions={
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('tests')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'tests' ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
              }`}
            >
              Browse Tests
            </button>
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`rounded-xl px-4 py-2 text-sm font-semibold ${
                tab === 'bookings' ? 'bg-teal-700 text-white' : 'vivora-btn-secondary'
              }`}
            >
              Tracking & Reports ({state.labBookings.length})
            </button>
          </div>
        }
      />

      <DisclaimerBanner tone="teal" text={t.disclaimers.labReport} />

      {tab === 'tests' ? (
        <>
          <div className="vivora-card flex flex-col gap-3 p-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="vivora-input pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search HbA1c, thyroid, vitamin D, senior package..."
              />
            </div>
            <select
              className="vivora-input sm:w-56"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {filteredTests.map((test) => (
              <article key={test.id} className="vivora-card vivora-card-hover flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge tone={test.isPackage ? 'purple' : 'blue'}>
                        {test.isPackage ? `Package · ${test.testsIncluded} tests` : 'Individual Test'}
                      </Badge>
                      {test.fastingRequired && <Badge tone="amber">Fasting required</Badge>}
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-900 sm:text-lg">{test.name}</h2>
                    <p className="text-xs text-slate-500">{test.labName} · {test.labArea}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-slate-900">{formatINR(test.price)}</p>
                    <p className="text-xs text-slate-400 line-through">{formatINR(test.originalPrice)}</p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  <p><strong>Why recommended:</strong> {test.whyRecommended}</p>
                  <p className="mt-1"><strong>Included:</strong> {test.includedList.join(', ')}</p>
                  <p className="mt-1 text-slate-500"><strong>Not included:</strong> {test.excludedNote}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-teal-700" />
                      Report ~{test.reportHours} hrs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Home className="h-3.5 w-3.5 text-teal-700" />
                      {test.homeCollectionFee === 0 ? 'Free home pickup' : `Pickup ₹${test.homeCollectionFee}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBook(test)}
                    className="vivora-btn-primary px-4 py-2 text-xs"
                  >
                    Book Test
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {state.labBookings.map((booking) => {
            const member = state.familyMembers.find((m) => m.id === booking.memberId);
            const activeStepIdx = STATUS_STEPS.findIndex((s) => s.key === booking.status);
            return (
              <div key={booking.id} className="vivora-card p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={booking.status === 'report_ready' ? 'emerald' : 'blue'}>
                        {booking.status.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs font-semibold text-slate-600">
                        For: {member?.name} ({member?.relationship})
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">{booking.testName}</h3>
                    <p className="text-xs text-slate-600">
                      {booking.collectionMethod === 'home' ? 'Home sample pickup' : 'Lab visit'} ·{' '}
                      {formatDate(booking.date)} ({booking.timeWindow})
                    </p>
                    {booking.collectorName && (
                      <p className="mt-1 text-xs font-medium text-teal-800">
                        Collector: {booking.collectorName} · {booking.collectorEta}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-extrabold text-slate-900">{formatINR(booking.totalAmount)}</span>
                    {booking.status !== 'report_ready' && (
                      <button
                        type="button"
                        onClick={() => advanceLabStatus(booking.id)}
                        className="vivora-btn-secondary inline-flex items-center gap-1 px-3 py-1.5 text-xs"
                      >
                        Simulate Next Step <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Tracking Progress Bar */}
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {STATUS_STEPS.map((st, idx) => {
                    const done = idx <= activeStepIdx;
                    return (
                      <div
                        key={st.key}
                        className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-semibold ${
                          done
                            ? 'border-teal-200 bg-teal-50 text-teal-900'
                            : 'border-slate-200 bg-slate-50 text-slate-400'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                        ) : (
                          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="truncate">{st.label}</span>
                      </div>
                    );
                  })}
                </div>

                {booking.reportSummary && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
                    <p className="font-bold">Simple Report Explanation (Auto-saved to Records Vault)</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4">
                      {booking.reportSummary.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <p className="mt-2 font-semibold text-emerald-800">
                      Reminder: Always discuss laboratory reports with a qualified doctor.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      <Modal
        open={Boolean(bookingTest)}
        onClose={() => setBookingTest(null)}
        title={bookingTest ? `Book: ${bookingTest.name}` : 'Book Lab Test'}
        subtitle="Full price shown upfront before confirmation."
      >
        {bookingTest && (
          <form onSubmit={confirmBooking} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCollectionMethod('home')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                  collectionMethod === 'home'
                    ? 'border-teal-700 bg-teal-50 text-teal-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Home className="h-4 w-4" /> Home Collection ({bookingTest.homeCollectionFee === 0 ? 'Free' : `₹${bookingTest.homeCollectionFee}`})
              </button>
              <button
                type="button"
                onClick={() => setCollectionMethod('lab')}
                className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold ${
                  collectionMethod === 'lab'
                    ? 'border-teal-700 bg-teal-50 text-teal-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                <Building2 className="h-4 w-4" /> Visit Lab (Free)
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Family Member</label>
                <select className="vivora-input" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                  {state.familyMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.relationship})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Collection Date</label>
                <input type="date" className="vivora-input" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Time Window</label>
              <div className="flex flex-wrap gap-2">
                {bookingTest.availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeWindow(slot)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                      timeWindow === slot ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {collectionMethod === 'home' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Pickup Address</label>
                <input className="vivora-input" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>
            )}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <div className="flex justify-between">
                <span>Test / Package Price</span>
                <span>{formatINR(bookingTest.price)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Collection Charge</span>
                <span>{formatINR(collectionMethod === 'home' ? bookingTest.homeCollectionFee : 0)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-extrabold text-slate-900">
                <span>Total Payable (Simulated)</span>
                <span>{formatINR(bookingTest.price + (collectionMethod === 'home' ? bookingTest.homeCollectionFee : 0))}</span>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Payment Method</label>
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
              <button type="button" onClick={() => setBookingTest(null)} className="vivora-btn-secondary px-4 py-2 text-sm">
                Cancel
              </button>
              <button type="submit" className="vivora-btn-primary px-5 py-2 text-sm">
                Confirm Lab Booking
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
