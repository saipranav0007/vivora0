import { useState } from 'react';
import {
  Footprints,
  Droplets,
  Moon,
  Heart,
  Plus,
  Minus,
  Sparkles,
  CheckCircle2,
  Settings2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useVivora } from '../context/VivoraContext';
import { Badge, Modal, PageHeader } from '../components/ui';

export function WellnessPage() {
  const { state, activeMember, updateTodayWellness, updateWellnessGoals } = useVivora();
  const [goalModal, setGoalModal] = useState(false);
  const [goalsDraft, setGoalsDraft] = useState(state.wellnessGoals);

  const week = state.wellnessByMember[activeMember.id] ?? [];
  const today = week[week.length - 1] ?? {
    date: '',
    label: 'Today',
    steps: 0,
    waterGlasses: 0,
    sleepHours: 7,
    activeMinutes: 0,
    mood: 'Good' as const,
  };

  const goals = state.wellnessGoals;
  const stepsPct = Math.min(100, Math.round((today.steps / goals.stepsTarget) * 100));
  const waterPct = Math.min(100, Math.round((today.waterGlasses / goals.waterTarget) * 100));
  const sleepPct = Math.min(100, Math.round((today.sleepHours / goals.sleepTarget) * 100));

  const gentleStreak = week.filter((d) => d.waterGlasses >= 5 && d.steps >= Math.round(goals.stepsTarget * 0.5)).length;

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Wellness Tracking"
        subtitle={`Gentle, encouraging daily check-ins for ${activeMember.name} — small steps matter more than perfection.`}
        helpContext="Wellness Tracking"
        actions={
          <button
            type="button"
            onClick={() => {
              setGoalsDraft(goals);
              setGoalModal(true);
            }}
            className="vivora-btn-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-sm"
          >
            <Settings2 className="h-4 w-4" /> Edit Daily Goals
          </button>
        }
      />

      {/* Gentle Streak Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {gentleStreak}-day gentle check-in rhythm this week
            </p>
            <p className="text-xs text-slate-600">
              Every walk, glass of water, and restful night counts — pause anytime without guilt.
            </p>
          </div>
        </div>
        <Badge tone="teal">Encouraging Mode</Badge>
      </div>

      {/* Daily Metric Interactive Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Steps */}
        <section className="vivora-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
              <Footprints className="h-4.5 w-4.5 text-teal-700" /> Daily Steps
            </span>
            {stepsPct >= 100 && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />}
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {today.steps.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-slate-500">
            Goal: {goals.stepsTarget.toLocaleString('en-IN')} steps ({stepsPct}%)
          </p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${stepsPct}%` }} />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => updateTodayWellness({ steps: Math.max(0, today.steps + 500), activeMinutes: today.activeMinutes + 5 })}
              className="vivora-btn-primary inline-flex flex-1 items-center justify-center gap-1 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> 500 steps
            </button>
            <button
              type="button"
              onClick={() => updateTodayWellness({ steps: Math.max(0, today.steps - 500) })}
              className="vivora-btn-secondary inline-flex items-center justify-center px-3 py-2 text-xs"
              aria-label="Subtract 500 steps"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Water */}
        <section className="vivora-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
              <Droplets className="h-4.5 w-4.5 text-sky-600" /> Water Intake
            </span>
            {waterPct >= 100 && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />}
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {today.waterGlasses}{' '}
            <span className="text-base font-semibold text-slate-500">/ {goals.waterTarget} glasses</span>
          </p>
          <p className="text-xs text-slate-500">{waterPct}% of today’s hydration goal</p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-sky-500 transition-all" style={{ width: `${waterPct}%` }} />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => updateTodayWellness({ waterGlasses: today.waterGlasses + 1 })}
              className="vivora-btn-primary inline-flex flex-1 items-center justify-center gap-1 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> 1 glass
            </button>
            <button
              type="button"
              onClick={() => updateTodayWellness({ waterGlasses: Math.max(0, today.waterGlasses - 1) })}
              className="vivora-btn-secondary inline-flex items-center justify-center px-3 py-2 text-xs"
              aria-label="Remove 1 glass"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Sleep */}
        <section className="vivora-card p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-800">
              <Moon className="h-4.5 w-4.5 text-purple-600" /> Sleep Log
            </span>
            {sleepPct >= 100 && <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600" />}
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {today.sleepHours}{' '}
            <span className="text-base font-semibold text-slate-500">hrs</span>
          </p>
          <p className="text-xs text-slate-500">Goal: {goals.sleepTarget} hrs restful sleep</p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-purple-500 transition-all" style={{ width: `${sleepPct}%` }} />
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => updateTodayWellness({ sleepHours: Number((today.sleepHours + 0.5).toFixed(1)) })}
              className="vivora-btn-primary inline-flex flex-1 items-center justify-center gap-1 py-2 text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> 0.5 hr
            </button>
            <button
              type="button"
              onClick={() => updateTodayWellness({ sleepHours: Math.max(0, Number((today.sleepHours - 0.5).toFixed(1))) })}
              className="vivora-btn-secondary inline-flex items-center justify-center px-3 py-2 text-xs"
              aria-label="Subtract 0.5 hour"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>

      {/* Weekly Simple Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="vivora-card p-5">
          <h2 className="mb-1 text-base font-bold text-slate-900">Weekly Steps</h2>
          <p className="mb-4 text-xs text-slate-500">Consistent light movement supports heart and joint health.</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#cbd5e1', fontSize: 12 }}
                />
                <Bar dataKey="steps" name="Steps" fill="#0F766E" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="vivora-card p-5">
          <h2 className="mb-1 text-base font-bold text-slate-900">Weekly Hydration (Glasses)</h2>
          <p className="mb-4 text-xs text-slate-500">Keep a bottle within easy reach for parents and elders.</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={week}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#cbd5e1', fontSize: 12 }}
                />
                <Bar dataKey="waterGlasses" name="Glasses" fill="#0284C7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Mood & Activity History */}
      <section className="vivora-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Heart className="h-4.5 w-4.5 text-rose-500" /> How is {activeMember.name.split(' ')[0]} feeling today?
          </h2>
          <div className="flex gap-2">
            {(['Great', 'Good', 'Calm', 'Tired'] as const).map((mood) => (
              <button
                key={mood}
                type="button"
                onClick={() => updateTodayWellness({ mood })}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  today.mood === mood
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 text-slate-600 hover:border-teal-400'
                }`}
              >
                {mood}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase">
              <tr>
                <th className="py-2">Day</th>
                <th className="py-2">Steps</th>
                <th className="py-2">Water</th>
                <th className="py-2">Sleep</th>
                <th className="py-2">Active Min</th>
                <th className="py-2">Mood</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...week].reverse().map((d) => (
                <tr key={d.date}>
                  <td className="py-2.5 font-medium text-slate-900">{d.label}</td>
                  <td className="py-2.5 text-slate-700">{d.steps.toLocaleString('en-IN')}</td>
                  <td className="py-2.5 text-slate-700">{d.waterGlasses} glasses</td>
                  <td className="py-2.5 text-slate-700">{d.sleepHours} hrs</td>
                  <td className="py-2.5 text-slate-700">{d.activeMinutes} min</td>
                  <td className="py-2.5"><Badge tone="slate">{d.mood}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Customize Daily Wellness Goals" maxWidth="max-w-md">
        <div className="space-y-4">
          <label className="block text-xs font-semibold text-slate-700">
            Daily Steps Goal
            <input
              type="number"
              className="vivora-input mt-1"
              value={goalsDraft.stepsTarget}
              onChange={(e) => setGoalsDraft({ ...goalsDraft, stepsTarget: Number(e.target.value) })}
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Daily Water (glasses)
            <input
              type="number"
              className="vivora-input mt-1"
              value={goalsDraft.waterTarget}
              onChange={(e) => setGoalsDraft({ ...goalsDraft, waterTarget: Number(e.target.value) })}
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Sleep Target (hours)
            <input
              type="number"
              step={0.5}
              className="vivora-input mt-1"
              value={goalsDraft.sleepTarget}
              onChange={(e) => setGoalsDraft({ ...goalsDraft, sleepTarget: Number(e.target.value) })}
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setGoalModal(false)} className="vivora-btn-secondary px-4 py-2 text-sm">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                updateWellnessGoals(goalsDraft);
                setGoalModal(false);
              }}
              className="vivora-btn-primary px-5 py-2 text-sm"
            >
              Save Goals
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
