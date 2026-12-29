import { Link, useNavigate } from 'react-router-dom';
import {
  Stethoscope,
  CalendarPlus,
  Upload,
  Pill,
  FlaskConical,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Droplets,
  Footprints,
  Moon,
  Bell,
  Video,
  MapPin,
  Users,
  ShieldCheck,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { formatDate, formatINR } from '../utils/format';
import { Badge } from '../components/ui';

export function HomePage() {
  const { state, t, activeMember, setActiveMember, markDose, markNotificationRead } = useVivora();
  const navigate = useNavigate();

  const memberAppts = state.appointments
    .filter((a) => a.memberId === activeMember.id && a.status === 'upcoming')
    .sort((a, b) => a.date.localeCompare(b.date));

  const memberFollowUps = state.appointments.filter(
    (a) => a.memberId === activeMember.id && a.status === 'completed' && a.followUpFreeUntil
  );

  const memberMeds = state.medicines.filter((m) => m.memberId === activeMember.id);
  const memberRecords = state.records
    .filter((r) => r.memberId === activeMember.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const memberAlerts = state.notifications
    .filter((n) => n.category !== 'info' && (n.memberId === activeMember.id || n.priority === 'urgent'))
    .slice(0, 4);

  const memberLabs = state.labBookings.filter((l) => l.memberId === activeMember.id);
  const wellnessWeek = state.wellnessByMember[activeMember.id] ?? [];
  const todayWellness = wellnessWeek[wellnessWeek.length - 1] ?? {
    steps: 0,
    waterGlasses: 0,
    sleepHours: 0,
    activeMinutes: 0,
  };

  const recentActivity = state.activityLog
    .filter((a) => a.memberId === activeMember.id)
    .slice(0, 5);

  // Determine the single highest-priority status card (per research report!)
  const nextAppt = memberAppts[0];
  const activeLab = memberLabs.find((b) => b.status !== 'report_ready');

  const quickActions = [
    {
      label: t.home.findDoctor,
      sub: t.home.findDoctorSub,
      icon: Stethoscope,
      to: '/app/doctors',
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: t.home.bookAppointment,
      sub: t.home.bookAppointmentSub,
      icon: CalendarPlus,
      to: '/app/doctors?book=1',
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: t.home.uploadRecord,
      sub: t.home.uploadRecordSub,
      icon: Upload,
      to: '/app/records?upload=1',
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: t.home.orderMedicines,
      sub: t.home.orderMedicinesSub,
      icon: Pill,
      to: '/app/medicines',
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: t.home.bookLabTest,
      sub: t.home.bookLabTestSub,
      icon: FlaskConical,
      to: '/app/labs',
      accent: 'bg-purple-50 text-purple-700',
    },
  ];

  // Flatten today's medication schedule for the active member
  const todaysDoses = memberMeds.flatMap((med) =>
    med.slots.map((slot) => ({
      med,
      slot,
      status: med.dailyStatus[slot],
    }))
  );

  return (
    <div className="animate-fade-in space-y-6">
      {/* Calm Hero Greeting + Family Selector */}
      <section className="vivora-card p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-700">
              {t.home.greeting}, {activeMember.name.split(' ')[0]} · {activeMember.relationship}
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {t.home.mainQuestion}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 sm:text-base">
              {t.home.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {state.familyMembers.map((member) => {
              const selected = member.id === activeMember.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => setActiveMember(member.id)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-all ${
                    selected
                      ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500 hover:text-teal-800'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      selected ? 'bg-white/20 text-white' : 'text-white'
                    }`}
                    style={selected ? undefined : { backgroundColor: member.avatarColor }}
                  >
                    {member.initials}
                  </span>
                  <span>{member.name.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Priority Status Card */}
        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          <div className="flex flex-col justify-between rounded-2xl border border-teal-100 bg-teal-50/70 p-4 lg:col-span-2 sm:flex-row sm:items-center sm:p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white">
                {nextAppt ? (
                  nextAppt.type === 'in-clinic' ? <MapPin className="h-5 w-5" /> : <Video className="h-5 w-5" />
                ) : activeLab ? (
                  <FlaskConical className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider text-teal-800 uppercase">
                  {t.home.nextStatusTitle}
                </p>
                {nextAppt ? (
                  <>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                      {nextAppt.doctorName} · {nextAppt.specialty}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-700">
                      {formatDate(nextAppt.date)} at {nextAppt.time} ·{' '}
                      {nextAppt.type === 'in-clinic' ? nextAppt.clinicLocation : `Online ${nextAppt.type}`}
                    </p>
                  </>
                ) : activeLab ? (
                  <>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                      {activeLab.testName}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-700">
                      {activeLab.collectorName ?? 'Home collection scheduled'} · {activeLab.timeWindow}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="mt-0.5 text-base font-bold text-slate-900 sm:text-lg">
                      All caught up for {activeMember.name.split(' ')[0]}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-700">
                      No urgent visits scheduled. You can review past records or check daily wellness.
                    </p>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate(nextAppt ? '/app/consultations' : activeLab ? '/app/labs' : '/app/records')
              }
              className="vivora-btn-primary mt-4 inline-flex shrink-0 items-center justify-center gap-1.5 px-4 py-2.5 text-sm sm:mt-0 sm:ml-4"
            >
              <span>{nextAppt ? 'Open Consult' : activeLab ? 'Track Sample' : 'View Records'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Profile Health Snapshot */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">Health Profile</p>
              <Badge tone="teal">Blood {activeMember.bloodGroup}</Badge>
            </div>
            <p className="mt-2 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Age:</span> {activeMember.age} yrs ·{' '}
              <span className="font-semibold text-slate-900">City:</span> {activeMember.location.split(',')[0]}
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Allergies:</span>{' '}
              {activeMember.allergies.join(', ')}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              <span className="font-semibold text-slate-800">Conditions:</span>{' '}
              {activeMember.conditions.join(', ')}
            </p>
          </div>
        </div>
      </section>

      {/* 5 Focused Quick Actions */}
      <section>
        <h2 className="mb-3 text-base font-bold text-slate-900">{t.home.quickActionsTitle}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {quickActions.map((action) => (
            <Link
              key={action.label}
              to={action.to}
              className="vivora-card vivora-card-hover flex flex-col items-start gap-3 p-4"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${action.accent}`}>
                <action.icon className="h-5.5 w-5.5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{action.label}</p>
                <p className="mt-0.5 text-xs text-slate-500">{action.sub}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main Two-Column Care Continuity Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Medication Reminders + Appointments */}
        <div className="space-y-6 lg:col-span-7">
          {/* Today's Medications */}
          <section className="vivora-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">{t.home.todayMeds}</h2>
              <Link to="/app/medicines" className="text-xs font-semibold text-teal-700 hover:underline">
                {t.home.viewAll} →
              </Link>
            </div>
            {todaysDoses.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">{t.home.noMedsToday}</p>
            ) : (
              <div className="space-y-2.5">
                {todaysDoses.map(({ med, slot, status }) => (
                  <div
                    key={`${med.id}-${slot}`}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900">{med.name}</span>
                        <Badge tone="slate">{slot}</Badge>
                        {status === 'taken' && <Badge tone="emerald">{t.home.taken}</Badge>}
                        {status === 'missed' && <Badge tone="rose">{t.home.missed}</Badge>}
                        {status === 'pending' && <Badge tone="amber">{t.home.pending}</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {med.dosage} · {med.instructions}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => markDose(med.id, slot, 'taken')}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          status === 'taken'
                            ? 'bg-emerald-600 text-white'
                            : 'border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.home.markTaken}
                      </button>
                      <button
                        type="button"
                        onClick={() => markDose(med.id, slot, 'missed')}
                        className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          status === 'missed'
                            ? 'bg-rose-600 text-white'
                            : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-300 hover:text-rose-700'
                        }`}
                      >
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {t.home.markMissed}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Appointments */}
          <section className="vivora-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 sm:text-lg">{t.home.upcomingAppts}</h2>
              <Link to="/app/doctors" className="text-xs font-semibold text-teal-700 hover:underline">
                {t.home.viewAll} →
              </Link>
            </div>
            {memberAppts.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                <p>{t.home.noUpcomingAppts}</p>
                <Link
                  to="/app/doctors"
                  className="mt-2 inline-block text-xs font-semibold text-teal-700 hover:underline"
                >
                  Find a verified doctor →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {memberAppts.map((appt) => (
                  <div
                    key={appt.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-slate-900">{appt.doctorName}</p>
                        <Badge tone="blue">{appt.type}</Badge>
                      </div>
                      <p className="mt-0.5 text-sm text-slate-600">{appt.specialty} · {appt.reason}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {formatDate(appt.date)} · {appt.time} · Paid {formatINR(appt.totalPaid)}
                      </p>
                    </div>
                    <Link
                      to="/app/consultations"
                      className="vivora-btn-secondary shrink-0 px-3.5 py-2 text-center text-xs"
                    >
                      Open Details
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {memberFollowUps.length > 0 && (
              <div className="mt-4 rounded-xl border border-teal-100 bg-teal-50/50 p-3.5">
                <p className="text-xs font-bold text-teal-900">{t.home.followUps}</p>
                {memberFollowUps.map((f) => (
                  <p key={f.id} className="mt-1 text-xs text-teal-800">
                    Free follow-up window with <span className="font-semibold">{f.doctorName}</span> until{' '}
                    {formatDate(f.followUpFreeUntil!)}.
                  </p>
                ))}
              </div>
            )}
          </section>

          {/* Family Health Overview */}
          <section className="vivora-card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 sm:text-lg">
                <Users className="h-5 w-5 text-teal-700" />
                {t.home.familyOverview}
              </h2>
              <Link to="/app/family" className="text-xs font-semibold text-teal-700 hover:underline">
                Manage →
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {state.familyMembers.map((member) => {
                const medsCount = state.medicines.filter((m) => m.memberId === member.id).length;
                const apptsCount = state.appointments.filter(
                  (a) => a.memberId === member.id && a.status === 'upcoming'
                ).length;
                const recCount = state.records.filter((r) => r.memberId === member.id).length;
                const isSelected = member.id === activeMember.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setActiveMember(member.id)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/50'
                        : 'border-slate-200 bg-white hover:border-teal-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {member.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{member.name}</p>
                        <p className="text-xs text-slate-500">
                          {member.relationship} · {member.age} yrs · {member.bloodGroup}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-3 text-xs text-slate-600">
                      <span>{apptsCount} appt</span>
                      <span>·</span>
                      <span>{medsCount} meds</span>
                      <span>·</span>
                      <span>{recCount} records</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Alerts + Recent Reports + Wellness + Activity */}
        <div className="space-y-6 lg:col-span-5">
          {/* Important Health Alerts */}
          <section className="vivora-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <Bell className="h-4.5 w-4.5 text-teal-700" />
                {t.home.importantAlerts}
              </h2>
              <Link to="/app/notifications" className="text-xs font-semibold text-teal-700 hover:underline">
                {t.home.viewAll} →
              </Link>
            </div>
            {memberAlerts.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">{t.home.allClearAlerts}</p>
            ) : (
              <div className="space-y-2.5">
                {memberAlerts.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl border p-3 ${
                      n.priority === 'urgent' && !n.read
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-slate-200 bg-slate-50/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="shrink-0 text-[11px] font-semibold text-teal-700 hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                      <span>{n.timestamp}</span>
                      {n.actionRoute && (
                        <Link to={n.actionRoute} className="font-semibold text-teal-700 hover:underline">
                          {n.actionLabel ?? 'Open'} →
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Medical Reports */}
          <section className="vivora-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">{t.home.recentReports}</h2>
              <Link to="/app/records" className="text-xs font-semibold text-teal-700 hover:underline">
                {t.home.viewAll} →
              </Link>
            </div>
            {memberRecords.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">{t.home.noReportsYet}</p>
            ) : (
              <div className="space-y-2.5">
                {memberRecords.slice(0, 3).map((rec) => (
                  <Link
                    key={rec.id}
                    to="/app/records"
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 p-3 transition-colors hover:border-teal-400 hover:bg-teal-50/30"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-teal-700">
                      <FileText className="h-4.5 w-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">{rec.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {rec.category} · {formatDate(rec.date)}
                      </p>
                    </div>
                    <Badge tone="emerald">{rec.uploadedStatus}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Wellness Summary */}
          <section className="vivora-card p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">{t.home.wellnessSummary}</h2>
              <Link to="/app/wellness" className="text-xs font-semibold text-teal-700 hover:underline">
                Track →
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-teal-50/70 p-3">
                <Footprints className="h-4 w-4 text-teal-700" />
                <p className="mt-2 text-lg font-extrabold text-slate-900">
                  {todayWellness.steps.toLocaleString('en-IN')}
                </p>
                <p className="text-[11px] text-slate-600">{t.home.stepsToday}</p>
              </div>
              <div className="rounded-xl bg-sky-50/80 p-3">
                <Droplets className="h-4 w-4 text-sky-700" />
                <p className="mt-2 text-lg font-extrabold text-slate-900">
                  {todayWellness.waterGlasses}
                  <span className="text-xs font-semibold text-slate-500">/{state.wellnessGoals.waterTarget}</span>
                </p>
                <p className="text-[11px] text-slate-600">{t.home.waterToday}</p>
              </div>
              <div className="rounded-xl bg-purple-50/70 p-3">
                <Moon className="h-4 w-4 text-purple-700" />
                <p className="mt-2 text-lg font-extrabold text-slate-900">
                  {todayWellness.sleepHours}
                  <span className="text-xs font-semibold text-slate-500">h</span>
                </p>
                <p className="text-[11px] text-slate-600">{t.home.sleepLastNight}</p>
              </div>
            </div>
          </section>

          {/* Recent Health Activity */}
          <section className="vivora-card p-5">
            <h2 className="mb-3 text-base font-bold text-slate-900">{t.home.recentActivity}</h2>
            {recentActivity.length === 0 ? (
              <p className="text-sm text-slate-500">Activity updates will appear here as you use VIVORA.</p>
            ) : (
              <ul className="space-y-3">
                {recentActivity.map((item) => (
                  <li key={item.id} className="flex items-start gap-2.5 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-600" />
                    <div>
                      <p className="text-slate-800">{item.text}</p>
                      <p className="text-xs text-slate-500">{item.timestamp}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* Calm Demo Disclaimer Footer */}
      <p className="text-center text-xs text-slate-500">{t.home.demoDisclaimer}</p>
    </div>
  );
}
