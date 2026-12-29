import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Camera,
  Upload,
  Stethoscope,
  Trash2,
  ShieldAlert,
  Sun,
  Focus,
  Maximize2,
  Columns2,
  CheckCircle2,
} from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { Badge, DisclaimerBanner, PageHeader } from '../components/ui';

export function SkinCheckPage() {
  const { state, t, activeMember, addSkinObservation, deleteSkinObservation } = useVivora();

  const [bodyArea, setBodyArea] = useState('Left forearm');
  const [durationNote, setDurationNote] = useState('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>(['Mild dryness']);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(undefined);
  const [analyzing, setAnalyzing] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const memberObs = state.skinObservations.filter((s) => s.memberId === activeMember.id);
  const allObs = memberObs.length > 0 ? memberObs : state.skinObservations;

  const SYMPTOMS = ['Mild dryness', 'Redness', 'Itching', 'Small bumps', 'Colour change', 'Flaking'];

  const toggleSymptom = (sym: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  };

  const runSimulatedObservation = () => {
    setAnalyzing(true);
    window.setTimeout(() => {
      addSkinObservation({
        memberId: activeMember.id,
        dateTime: `${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} · ${new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`,
        bodyArea: bodyArea.trim() || 'Skin area',
        durationNote: durationNote.trim() || 'First logged observation',
        symptoms: selectedSymptoms.length ? selectedSymptoms : ['General check'],
        imageUrl: previewUrl,
        placeholderTone: '#E8CFC1',
        imageQuality: previewUrl ? 'Good' : 'Fair',
        confidenceLabel: previewUrl ? 'Moderate (Simulated)' : 'Low — Clearer Photo Suggested (Simulated)',
        confidencePercent: previewUrl ? 64 : 42,
        preliminaryNotes: [
          'This is a frontend simulation — no real AI model inspected the image.',
          `Logged note for ${bodyArea}: ${selectedSymptoms.join(', ') || 'routine tracking'}.`,
          'Track changes over 5–7 days in consistent natural lighting for better doctor context.',
        ],
        educationalInfo:
          'Common irritants like soaps, heat, or seasonal dryness can cause temporary skin changes. Avoid self-prescribing steroid creams without medical evaluation.',
        nextStep:
          'If the area spreads, becomes painful, bleeds, or persists beyond a week, consult a qualified dermatologist.',
      });
      setAnalyzing(false);
      setPreviewUrl(undefined);
      setDurationNote('');
    }, 900);
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(-2)
    );
  };

  const compareItems = allObs.filter((o) => compareIds.includes(o.id));

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title="AI-Assisted Skin Observation"
        subtitle="Track skin photos over time with quality guidance and escalate directly to a dermatologist when needed."
        helpContext="AI Skin Observation"
        actions={
          <Link
            to="/app/doctors?specialty=Dermatologist"
            className="vivora-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
          >
            <Stethoscope className="h-4 w-4" />
            Consult a Dermatologist
          </Link>
        }
      />

      <DisclaimerBanner
        tone="rose"
        title="Important Medical Safety Notice"
        text={t.disclaimers.aiSkin}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Upload & Quality Panel */}
        <section className="vivora-card space-y-4 p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">New Preliminary Observation (Simulated)</h2>

          <div className="rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/35 p-5 text-center">
            {previewUrl ? (
              <div className="space-y-3">
                <img
                  src={previewUrl}
                  alt="Uploaded skin preview"
                  className="mx-auto max-h-52 rounded-xl border border-slate-200 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPreviewUrl(undefined)}
                  className="text-xs font-semibold text-rose-700 hover:underline"
                >
                  Remove selected photo
                </button>
              </div>
            ) : (
              <div>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-teal-700 shadow-xs">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-800">Upload or capture a skin photo</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Stored locally in your browser demo — delete anytime.
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <label className="vivora-btn-primary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Choose Photo
                    <input type="file" accept="image/*" onChange={handleImagePick} className="hidden" />
                  </label>
                  <label className="vivora-btn-secondary inline-flex cursor-pointer items-center gap-1.5 px-3.5 py-2 text-xs">
                    <Camera className="h-3.5 w-3.5" /> Use Camera
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleImagePick}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Photo Quality Guidance */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-600">
            <div className="rounded-xl bg-slate-50 p-2.5">
              <Sun className="mx-auto mb-1 h-4 w-4 text-amber-500" />
              Daylight
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <Focus className="mx-auto mb-1 h-4 w-4 text-teal-600" />
              Steady focus
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5">
              <Maximize2 className="mx-auto mb-1 h-4 w-4 text-sky-600" />
              15–20 cm away
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Body Area</label>
              <input className="vivora-input" value={bodyArea} onChange={(e) => setBodyArea(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">How long noticed?</label>
              <input
                className="vivora-input"
                value={durationNote}
                onChange={(e) => setDurationNote(e.target.value)}
                placeholder="e.g., 4 days, mild itch after shower"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Visible Notes</label>
              <div className="flex flex-wrap gap-1.5">
                {SYMPTOMS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                      selectedSymptoms.includes(sym)
                        ? 'border-teal-700 bg-teal-50 text-teal-800'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={analyzing}
            onClick={runSimulatedObservation}
            className="vivora-btn-primary w-full py-2.5 text-sm disabled:opacity-60"
          >
            {analyzing ? 'Generating Simulated Preliminary Observation...' : 'Generate Preliminary Observation (Demo)'}
          </button>

          <p className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] text-slate-600">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
            <span>
              <strong>Photo privacy:</strong> No image leaves your browser in this demo. You can delete any saved observation photo immediately using the trash icon.
            </span>
          </p>
        </section>

        {/* Observation History + Comparison */}
        <section className="space-y-4 lg:col-span-7">
          {compareItems.length === 2 && (
            <div className="vivora-card border-teal-300 bg-teal-50/40 p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold text-teal-900">
                  <Columns2 className="h-4 w-4" /> Side-by-Side Photo Comparison
                </h2>
                <button
                  type="button"
                  onClick={() => setCompareIds([])}
                  className="text-xs font-semibold text-teal-800 hover:underline"
                >
                  Clear comparison
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {compareItems.map((item) => (
                  <div key={item.id} className="rounded-xl border border-teal-200 bg-white p-3">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.bodyArea} className="h-36 w-full rounded-lg object-cover" />
                    ) : (
                      <div
                        className="flex h-36 w-full items-center justify-center rounded-lg text-xs font-semibold text-slate-700"
                        style={{ backgroundColor: item.placeholderTone }}
                      >
                        Sample Reference Tile ({item.bodyArea})
                      </div>
                    )}
                    <p className="mt-2 text-xs font-bold text-slate-900">{item.dateTime}</p>
                    <p className="text-[11px] text-slate-600">{item.symptoms.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Observation History ({allObs.length})
            </h2>
            <span className="text-xs text-slate-500">Select any 2 entries to compare</span>
          </div>

          <div className="space-y-4">
            {allObs.map((obs) => {
              const isComparing = compareIds.includes(obs.id);
              return (
                <article key={obs.id} className="vivora-card p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {obs.imageUrl ? (
                      <img
                        src={obs.imageUrl}
                        alt={obs.bodyArea}
                        className="h-28 w-28 shrink-0 rounded-2xl border border-slate-200 object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-slate-200 text-center text-[11px] font-semibold text-slate-700 p-2"
                        style={{ backgroundColor: obs.placeholderTone }}
                      >
                        Sample Photo Placeholder
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-slate-900">{obs.bodyArea}</h3>
                            <Badge tone="amber">{obs.confidenceLabel}</Badge>
                            <Badge tone={obs.imageQuality === 'Good' ? 'emerald' : 'slate'}>
                              Quality: {obs.imageQuality}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500">{obs.dateTime} · {obs.durationNote}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleCompare(obs.id)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                              isComparing
                                ? 'border-teal-700 bg-teal-700 text-white'
                                : 'border-slate-200 text-slate-600 hover:border-teal-500'
                            }`}
                          >
                            {isComparing && <CheckCircle2 className="h-3 w-3" />}
                            Compare
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteSkinObservation(obs.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                            aria-label="Delete skin observation"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Confidence Indicator Bar */}
                      <div className="mt-3">
                        <div className="mb-1 flex justify-between text-[11px] font-semibold text-slate-600">
                          <span>Demo Confidence Indicator (Simulated)</span>
                          <span>{obs.confidencePercent}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-amber-500"
                            style={{ width: `${obs.confidencePercent}%` }}
                          />
                        </div>
                      </div>

                      <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-700">
                        {obs.preliminaryNotes.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                      <p className="mt-2 text-xs text-slate-600">
                        <strong>General education:</strong> {obs.educationalInfo}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50/70 px-3 py-2 text-xs text-teal-900">
                        <span><strong>Recommended next step:</strong> {obs.nextStep}</span>
                        <Link
                          to="/app/doctors?specialty=Dermatologist"
                          className="shrink-0 font-bold text-teal-800 underline"
                        >
                          See Dermatologists →
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
