/**
 * Reading a concave meniscus: the lowest point, with the eye level with it.
 * Eyes above or below the line read with parallax (NIST GMP 3; Harvey §2.4).
 */
export function MeniscusEyeLevel() {
  return (
    <svg viewBox="0 0 520 260" role="img" aria-labelledby="fig-meniscus-title" className="mx-auto block h-auto w-full max-w-[560px]">
      <title id="fig-meniscus-title">
        การอ่านปริมาตรที่จุดต่ำสุดของส่วนโค้งของของเหลว ตาต้องอยู่ระดับเดียวกับจุดนั้น ถ้าตาอยู่สูงหรือต่ำกว่าจะเกิดความคลาดเคลื่อนจากมุมมอง
      </title>
      {/* Tube */}
      <rect x="250" y="20" width="90" height="220" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="2" />
      <path d="M250 120 Q 295 142 340 120 L 340 240 L 250 240 Z" style={{ fill: 'color-mix(in oklab, var(--secondary) 26%, var(--surface))' }} />
      <path d="M250 120 Q 295 142 340 120" fill="none" stroke="var(--secondary)" strokeWidth="2.5" />
      {[60, 80, 100, 131, 160, 180, 200].map((y) => (
        <line key={y} x1="250" x2={y === 131 ? 290 : 272} y1={y} y2={y} stroke="var(--text)" strokeWidth={y === 131 ? 1.8 : 1.2} />
      ))}
      {/* Eyes */}
      {[
        { y: 60, label: 'ตาสูงเกินไป', ok: false },
        { y: 131, label: 'ระดับสายตาถูกต้อง', ok: true },
        { y: 205, label: 'ตาต่ำเกินไป', ok: false },
      ].map((e) => (
        <g key={e.y}>
          <ellipse cx="80" cy={e.y} rx="18" ry="10" fill="var(--surface)" stroke="var(--text)" strokeWidth="1.6" />
          <circle cx="86" cy={e.y} r="5" fill="var(--text)" />
          <line x1="100" y1={e.y} x2="292" y2="131" stroke={e.ok ? 'var(--ok)' : 'var(--bad)'} strokeWidth="1.6" strokeDasharray={e.ok ? undefined : '6 5'} />
          <text x="20" y={e.y + 28} fontSize="13" fill={e.ok ? 'var(--ok)' : 'var(--bad)'}>
            {e.label}
          </text>
        </g>
      ))}
      <text x="352" y="135" fontSize="13" fill="var(--text)">อ่านที่จุดต่ำสุด</text>
      <text x="352" y="152" fontSize="13" fill="var(--text)">ของส่วนโค้ง</text>
    </svg>
  );
}
