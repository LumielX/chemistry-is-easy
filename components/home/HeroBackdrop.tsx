/**
 * Decoration behind the home hero (aria-hidden): a benzene-ring lattice, the
 * phenolphthalein-pink glow that blooms once on load, and three ball-and-stick
 * molecules drifting slowly. All motion lives in styles/motion.css, so the
 * site's reduced-motion setting stops it.
 */
const BOND = { stroke: 'var(--text-faint)', strokeWidth: 3, strokeLinecap: 'round' as const };

function Water() {
  // Bent: H–O–H about 104.5°.
  return (
    <svg viewBox="0 0 90 70" width="90" height="70">
      <line x1="45" y1="24" x2="17" y2="50" {...BOND} />
      <line x1="45" y1="24" x2="73" y2="50" {...BOND} />
      <circle cx="45" cy="24" r="14" fill="var(--bad)" />
      <circle cx="17" cy="50" r="9" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
      <circle cx="73" cy="50" r="9" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
    </svg>
  );
}

function CarbonDioxide() {
  // Linear O=C=O, double bonds as two lines.
  return (
    <svg viewBox="0 0 120 40" width="120" height="40">
      {[-4, 4].map((o) => (
        <g key={o}>
          <line x1="20" y1={20 + o} x2="60" y2={20 + o} {...BOND} strokeWidth={2.5} />
          <line x1="60" y1={20 + o} x2="100" y2={20 + o} {...BOND} strokeWidth={2.5} />
        </g>
      ))}
      <circle cx="60" cy="20" r="12" fill="var(--text)" opacity="0.85" />
      <circle cx="19" cy="20" r="13" fill="var(--bad)" />
      <circle cx="101" cy="20" r="13" fill="var(--bad)" />
    </svg>
  );
}

function Benzene() {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [50 + 32 * Math.cos(a), 50 + 32 * Math.sin(a)] as const;
  });
  return (
    <svg viewBox="0 0 100 100" width="100" height="100">
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="18" fill="none" stroke="var(--accent)" strokeWidth="2.5" opacity="0.7" />
    </svg>
  );
}

export function HeroBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="cie-lattice" />
      <div className="cie-glow cie-bloom left-[52%] top-[-18%] h-[34rem] w-[34rem] sm:left-[58%]" />
      <div className="absolute inset-0 hidden md:block">
        <div className="cie-drift absolute right-[8%] top-[16%] opacity-90" style={{ ['--dur' as string]: '14s' }}>
          <Benzene />
        </div>
        <div className="cie-drift absolute right-[30%] top-[52%] opacity-80" style={{ ['--dur' as string]: '11s', ['--d' as string]: '-4s' }}>
          <Water />
        </div>
        <div className="cie-drift absolute right-[6%] bottom-[12%] opacity-75" style={{ ['--dur' as string]: '16s', ['--d' as string]: '-8s' }}>
          <CarbonDioxide />
        </div>
      </div>
    </div>
  );
}
