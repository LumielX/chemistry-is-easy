/**
 * Accuracy (closeness to the true value) vs precision (closeness of repeated
 * results to each other), after the JCGM VIM 2.13 / 2.15 definitions.
 */
const PANELS: { title: string; sub: string; pts: [number, number][] }[] = [
  { title: 'แม่นและเที่ยง', sub: 'ใกล้ค่าจริง และใกล้กันเอง', pts: [[0, -3], [3, 2], [-2, 2], [2, -1], [-3, -1]] },
  { title: 'เที่ยงแต่ไม่แม่น', sub: 'ใกล้กันเอง แต่ห่างค่าจริง', pts: [[24, -22], [27, -19], [22, -18], [26, -24], [23, -25]] },
  { title: 'แม่นแต่ไม่เที่ยง', sub: 'เฉลี่ยใกล้ค่าจริง แต่กระจาย', pts: [[-26, 4], [22, 20], [6, -28], [-12, -18], [12, 16]] },
  { title: 'ไม่แม่นและไม่เที่ยง', sub: 'ห่างค่าจริง และกระจาย', pts: [[30, 28], [-6, 34], [34, -2], [18, 38], [40, 18]] },
];

export function AccuracyPrecision() {
  return (
    <svg viewBox="0 0 640 220" role="img" aria-labelledby="fig-ap-title" className="mx-auto block h-auto w-full max-w-[680px]">
      <title id="fig-ap-title">
        เป้า 4 แบบเปรียบเทียบความแม่นกับความเที่ยง: แม่นและเที่ยง, เที่ยงแต่ไม่แม่น, แม่นแต่ไม่เที่ยง, และไม่แม่นไม่เที่ยง จุดกลางเป้าคือค่าจริง
      </title>
      {PANELS.map((p, i) => {
        const cx = 80 + i * 160;
        const cy = 95;
        return (
          <g key={p.title}>
            {[56, 38, 20].map((r) => (
              <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke="var(--border-strong)" strokeWidth="1.4" />
            ))}
            <circle cx={cx} cy={cy} r="4" fill="var(--text)" />
            {p.pts.map(([dx, dy], j) => (
              <circle key={j} cx={cx + dx} cy={cy + dy} r="4.5" fill="var(--primary)" stroke="var(--surface)" strokeWidth="1" />
            ))}
            <text x={cx} y="180" textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--text)">
              {p.title}
            </text>
            <text x={cx} y="200" textAnchor="middle" fontSize="11.5" fill="var(--text-muted)">
              {p.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
