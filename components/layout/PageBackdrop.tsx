/**
 * Decoration at the top of the index pages (lessons, simulators, quizzes, formulas,
 * data, periodic table, progress): the benzene lattice and a faint pink glow, full
 * bleed behind the title. The parent must be `relative isolate`.
 */
export function PageBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[300px] w-screen -translate-x-1/2 overflow-hidden">
      <div className="cie-lattice" style={{ ['--lattice-at' as string]: '80% 0%' }} />
      <div className="cie-glow -right-24 -top-48 h-[26rem] w-[26rem] opacity-70" />
    </div>
  );
}
