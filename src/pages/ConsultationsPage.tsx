import { useState } from 'react';
import {
  Video,
  Phone,
  MessageSquare,
  Send,
  Mic,
  MicOff,
  VideoOff,
  FileCheck,
  WifiLow,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { formatDate } from '../utils/format';
import { Badge, DisclaimerBanner, EmptyState, PageHeader } from '../components/ui';

export function ConsultationsPage() {
  const { state, t, activeMember, saveConsultationResult } = useVivora();

  const onlineAppts = state.appointments.filter(
    (a) => a.type !== 'in-clinic' && (a.memberId === activeMember.id || a.status === 'upcoming')
  );
  const [selectedId, setSelectedId] = useState(onlineAppts[0]?.id ?? '');
  const activeAppt = state.appointments.find((a) => a.id === selectedId) ?? onlineAppts[0];

  const [mode, setMode] = useState<'chat' | 'audio' | 'video'>('video');
  const [sessionState, setSessionState] = useState<'waiting' | 'active' | 'summary'>('waiting');
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [symptomPrep, setSymptomPrep] = useState('');
  const [draft, setDraft] = useState('');
  const [savedFlag, setSavedFlag] = useState(false);

  const [messages, setMessages] = useState<{ sender: 'doctor' | 'patient'; text: string; time: string }[]>([
    {
      sender: 'doctor',
      text: 'Hello! I have reviewed your short note. This is a simulated consultation interface for demonstration.',
      time: 'Now',
    },
  ]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    const text = draft.trim();
    setMessages((prev) => [
      ...prev,
      { sender: 'patient' as const, text, time: 'Just now' },
    ]);
    setDraft('');
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'doctor' as const,
          text: 'Thank you for explaining. (Simulated reply) Stay hydrated, continue your prescribed schedule, and let’s save a summary to your records.',
          time: 'Just now',
        },
      ]);
    }, 650);
  };

  const handleEndAndSummarize = () => {
    setSessionState('summary');
    setSavedFlag(false);
  };

  const handleSaveToVault = () => {
    if (!activeAppt) return;
    saveConsultationResult(
      activeAppt.id,
      'Sample Rx (Demo): Continue prescribed daily medicines as instructed. Follow up if symptoms worsen.',
      `Simulated ${mode} consultation completed. Note: ${symptomPrep || activeAppt.reason}. Recommended follow-up within 7 days.`
    );
    setSavedFlag(true);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="Online Consultation"
        subtitle="Calm waiting room, chat/audio/video switching for weak networks, and direct save to Medical Records."
        helpContext="Online Consultation"
      />

      <DisclaimerBanner tone="amber" title="Frontend Simulation Notice" text={t.disclaimers.simulatedConsult} />

      {!activeAppt ? (
        <EmptyState
          icon={<Video className="h-6 w-6" />}
          title="No online consultations scheduled"
          description="Book a video, audio, or chat appointment from the Doctors directory to test this consultation workflow."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left selector */}
          <div className="space-y-3 lg:col-span-4">
            <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
              Appointments
            </h2>
            {onlineAppts.map((appt) => {
              const member = state.familyMembers.find((m) => m.id === appt.memberId);
              const selected = appt.id === activeAppt.id;
              return (
                <button
                  key={appt.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(appt.id);
                    setSessionState('waiting');
                    setSavedFlag(false);
                  }}
                  className={`vivora-card w-full p-4 text-left transition-all ${
                    selected ? 'border-teal-600 ring-2 ring-teal-100' : 'hover:border-teal-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={appt.status === 'upcoming' ? 'blue' : 'emerald'}>{appt.status}</Badge>
                    <span className="text-[11px] font-semibold text-slate-500 capitalize">{appt.type}</span>
                  </div>
                  <p className="mt-2 font-bold text-slate-900">{appt.doctorName}</p>
                  <p className="text-xs text-slate-600">{appt.specialty} · For {member?.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatDate(appt.date)} · {appt.time}</p>
                </button>
              );
            })}
          </div>

          {/* Right session workspace */}
          <div className="vivora-card overflow-hidden lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 p-4">
              <div>
                <h3 className="font-bold text-slate-900">{activeAppt.doctorName}</h3>
                <p className="text-xs text-slate-600">
                  {activeAppt.specialty} · {formatDate(activeAppt.date)} at {activeAppt.time}
                </p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                {(['video', 'audio', 'chat'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                      mode === m ? 'bg-teal-700 text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {m === 'video' ? <Video className="h-3.5 w-3.5" /> : m === 'audio' ? <Phone className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {sessionState === 'waiting' && (
              <div className="space-y-5 p-6">
                <div className="flex flex-col items-center rounded-2xl border border-teal-100 bg-teal-50/50 p-6 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-white">
                    <Clock className="h-7 w-7" />
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-slate-900">Ready in Waiting Room (Simulated)</h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Queue position: <strong>#1 (Next)</strong> · Expected wait: <strong>~2 minutes</strong>
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-teal-800">
                    <WifiLow className="h-3.5 w-3.5" /> Weak network? Switch to Audio mode anytime without losing chat history.
                  </p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Short Symptom Summary (sent before the doctor joins)
                  </label>
                  <textarea
                    rows={2}
                    className="vivora-input"
                    value={symptomPrep}
                    onChange={(e) => setSymptomPrep(e.target.value)}
                    placeholder={`Reason: ${activeAppt.reason}`}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSessionState('active')}
                    className="vivora-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
                  >
                    Start Simulated {mode.charAt(0).toUpperCase() + mode.slice(1)} Session
                  </button>
                </div>
              </div>
            )}

            {sessionState === 'active' && (
              <div className="space-y-4 p-5">
                {mode !== 'chat' && (
                  <div className="relative flex h-56 flex-col items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-700 text-xl font-bold">
                      {activeAppt.doctorName.split(' ').slice(1).map((n) => n[0]).join('')}
                    </div>
                    <p className="mt-3 text-sm font-semibold">{activeAppt.doctorName}</p>
                    <p className="text-xs text-teal-300">
                      Simulated {mode === 'video' ? (cameraOff ? 'Video paused' : 'Video call active') : 'Audio call active'} · No live stream
                    </p>
                    <div className="absolute bottom-4 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setMuted((v) => !v)}
                        className={`rounded-full p-2.5 ${muted ? 'bg-rose-600' : 'bg-white/15 hover:bg-white/25'}`}
                        aria-label="Toggle microphone"
                      >
                        {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </button>
                      {mode === 'video' && (
                        <button
                          type="button"
                          onClick={() => setCameraOff((v) => !v)}
                          className={`rounded-full p-2.5 ${cameraOff ? 'bg-rose-600' : 'bg-white/15 hover:bg-white/25'}`}
                          aria-label="Toggle camera"
                        >
                          {cameraOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setMode('audio')}
                        className="rounded-full bg-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/25"
                      >
                        Audio Only
                      </button>
                    </div>
                  </div>
                )}

                {/* Chat transcript */}
                <div className="max-h-56 space-y-2.5 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm ${
                        m.sender === 'patient'
                          ? 'ml-auto bg-teal-700 text-white'
                          : 'border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <p>{m.text}</p>
                      <p className={`mt-1 text-[10px] ${m.sender === 'patient' ? 'text-teal-100' : 'text-slate-400'}`}>
                        {m.time}
                      </p>
                    </div>
                  ))}
                </div>

                <form onSubmit={sendMessage} className="flex gap-2">
                  <input
                    className="vivora-input"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message in this simulated consultation..."
                  />
                  <button type="submit" className="vivora-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm">
                    <Send className="h-4 w-4" /> Send
                  </button>
                </form>

                <div className="flex justify-end border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={handleEndAndSummarize}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    End & View Summary
                  </button>
                </div>
              </div>
            )}

            {sessionState === 'summary' && (
              <div className="space-y-4 p-6">
                <div className="flex items-center gap-2 text-emerald-700">
                  <FileCheck className="h-5 w-5" />
                  <h4 className="text-lg font-bold text-slate-900">What To Do Next (Simulated Summary)</h4>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="font-bold text-slate-900">Sample Prescription Note</p>
                  <p className="mt-1">
                    Continue prescribed daily medicines as instructed. Stay well hydrated and rest adequately.
                  </p>
                  <p className="mt-3 font-bold text-slate-900">Follow-up Recommendation</p>
                  <p className="mt-1">
                    Free follow-up chat window active for 5–7 days if symptoms persist or new questions come up.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSessionState('active')}
                    className="vivora-btn-secondary px-4 py-2 text-sm"
                  >
                    Back to Session
                  </button>
                  <button
                    type="button"
                    disabled={savedFlag}
                    onClick={handleSaveToVault}
                    className="vivora-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm disabled:bg-emerald-600"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {savedFlag ? 'Saved to Medical Records!' : 'Save to Medical Records'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
