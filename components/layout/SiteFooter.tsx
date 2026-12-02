import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-surface">
      <div className="cie-container grid gap-8 py-10 text-[0.92rem] sm:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="font-semibold">Chemistry is Easy</p>
          <p className="mt-1 text-muted">เรียนเคมี ม.4–ม.6 ด้วยการลองปรับค่าและทดลองเอง</p>
          <p className="mt-3 text-muted">จัดทำโดย Narawit Luekhajon</p>
        </div>
        <nav aria-label="ลิงก์ท้ายหน้า" className="grid content-start gap-2">
          <Link href="/lessons" className="text-muted hover:text-text">บทเรียน</Link>
          <Link href="/simulator" className="text-muted hover:text-text">เครื่องจำลอง</Link>
          <Link href="/about" className="text-muted hover:text-text">เกี่ยวกับเว็บ</Link>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="cie-container py-4 text-[0.82rem] text-muted">
          © 2026 Narawit Luekhajon สงวนลิขสิทธิ์ · เนื้อหาอ้างอิงขอบเขตหลักสูตร สสวท. และเขียนขึ้นใหม่ทั้งหมด
        </p>
      </div>
    </footer>
  );
}
