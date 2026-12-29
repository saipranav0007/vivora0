import { useState } from 'react';
import { Languages, Type, WifiLow, Contrast, Mic, CheckCircle2 } from 'lucide-react';
import { useVivora } from '../context/VivoraContext';
import { LANGUAGE_META } from '../i18n';
import type { FontScale, Language } from '../types';
import { PageHeader, ToggleSwitch } from '../components/ui';

export function SettingsPage() {
  const {
    state,
    t,
    setLanguage,
    setFontScale,
    setLightweightMode,
    setHighContrast,
    showToast,
  } = useVivora();
  const [voiceResult, setVoiceResult] = useState('');
  const [listening, setListening] = useState(false);

  const testVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        start: () => void;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
      };
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setVoiceResult('Browser speech API not detected — try Chrome/Edge on mobile or desktop.');
      showToast({ type: 'info', title: 'Voice input fallback shown' });
      return;
    }
    try {
      const recog = new SR();
      recog.lang = state.language === 'te' ? 'te-IN' : state.language === 'hi' ? 'hi-IN' : 'en-IN';
      setListening(true);
      recog.onresult = (e) => setVoiceResult(`Heard: "${e.results[0]?.[0]?.transcript ?? ''}"`);
      recog.onerror = () => {
        setListening(false);
        setVoiceResult('Microphone permission denied or unavailable.');
      };
      recog.onend = () => setListening(false);
      recog.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t.settings.title}
        subtitle={t.settings.subtitle}
        helpContext="Language & Accessibility"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Language */}
        <section className="vivora-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Languages className="h-5 w-5 text-teal-700" />
            {t.settings.languageLabel}
          </h2>
          <p className="mb-4 text-xs text-slate-600">
            Telugu-first regional support helps parents and grandparents navigate comfortably.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {(['en', 'te', 'hi'] as Language[]).map((code) => {
              const selected = state.language === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLanguage(code)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-100'
                      : 'border-slate-200 hover:border-teal-400'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-base font-bold text-slate-900">
                      {LANGUAGE_META[code].native}
                    </span>
                    {selected && <CheckCircle2 className="h-4.5 w-4.5 text-teal-700" />}
                  </div>
                  <span className="mt-1 text-xs text-slate-500">{LANGUAGE_META[code].label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Text Size */}
        <section className="vivora-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
            <Type className="h-5 w-5 text-teal-700" />
            {t.settings.fontSizeLabel}
          </h2>
          <p className="mb-4 text-xs text-slate-600">
            Applies instantly across every dashboard, reminder, and record card.
          </p>
          <div className="grid gap-2.5 sm:grid-cols-3">
            {(
              [
                { id: 'standard', label: t.settings.standard, sample: 'text-sm' },
                { id: 'large', label: t.settings.large, sample: 'text-base' },
                { id: 'xlarge', label: t.settings.xlarge, sample: 'text-lg' },
              ] as { id: FontScale; label: string; sample: string }[]
            ).map((opt) => {
              const selected = state.fontScale === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFontScale(opt.id)}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-teal-700 bg-teal-50 ring-2 ring-teal-100'
                      : 'border-slate-200 hover:border-teal-400'
                  }`}
                >
                  <span className={`font-extrabold text-slate-900 ${opt.sample}`}>Aa</span>
                  <span className="mt-1 text-xs font-semibold text-slate-700">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Lightweight & High Contrast */}
        <section className="vivora-card divide-y divide-slate-100 p-5">
          <div className="pb-3">
            <div className="mb-1 flex items-center gap-2 text-sm font-bold text-slate-900">
              <WifiLow className="h-4.5 w-4.5 text-teal-700" /> Performance & Clarity
            </div>
            <ToggleSwitch
              label={t.settings.lightweightTitle}
              description={t.settings.lightweightDesc}
              checked={state.lightweightMode}
              onChange={setLightweightMode}
            />
          </div>
          <div className="pt-3">
            <div className="mb-1 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Contrast className="h-4.5 w-4.5 text-teal-700" /> Readability
            </div>
            <ToggleSwitch
              label={t.settings.contrastTitle}
              description={t.settings.contrastDesc}
              checked={state.highContrast}
              onChange={setHighContrast}
            />
          </div>
        </section>

        {/* Voice Input Test */}
        <section className="vivora-card p-5">
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-900">
            <Mic className="h-5 w-5 text-teal-700" />
            {t.settings.voiceTitle}
          </h2>
          <p className="text-xs text-slate-600">{t.settings.voiceDesc}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={testVoice}
              className="vivora-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm"
            >
              <Mic className="h-4 w-4" />
              {listening ? t.header.voiceListening : 'Test Voice Input'}
            </button>
          </div>
          {voiceResult && (
            <p className="mt-3 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-700">
              {voiceResult}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
