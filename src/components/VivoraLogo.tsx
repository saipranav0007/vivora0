export function VivoraLogo({
  tagline,
  compact = false,
}: {
  tagline?: string;
  compact?: boolean;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 shadow-sm">
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M10 12L20 29L30 12"
            stroke="#FFFFFF"
            strokeWidth="3.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 20H17L19 16.5L21.5 23L23.5 20H27"
            stroke="#5EEAD4"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="font-display block text-lg font-extrabold tracking-tight text-slate-900">
            VIVORA
          </span>
          {tagline && (
            <span className="block text-[11px] font-medium text-teal-800">{tagline}</span>
          )}
        </div>
      )}
    </div>
  );
}
