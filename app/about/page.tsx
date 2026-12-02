import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'เกี่ยวกับเว็บ', description: 'Chemistry is Easy จัดทำโดย Narawit Luekhajon · ลิขสิทธิ์และแหล่งข้อมูล' };

const LIBS: [string, string, string][] = [
  ['Next.js', 'MIT', 'https://github.com/vercel/next.js'],
  ['React', 'MIT', 'https://github.com/facebook/react'],
  ['KaTeX (รวม mhchem)', 'MIT', 'https://github.com/KaTeX/KaTeX'],
  ['Zustand', 'MIT', 'https://github.com/pmndrs/zustand'],
  ['Tailwind CSS', 'MIT', 'https://github.com/tailwindlabs/tailwindcss'],
  ['clsx', 'MIT', 'https://github.com/lukeed/clsx'],
  ['ฟอนต์ IBM Plex Sans Thai', 'SIL Open Font License 1.1', 'https://fonts.google.com/specimen/IBM+Plex+Sans+Thai/license'],
];

export default function AboutPage() {
  return (
    <div className="cie-container py-10">
      <div className="max-w-[70ch]">
        <h1 className="text-[2rem]">เกี่ยวกับ Chemistry is Easy</h1>
        <p className="mt-1 text-muted">จัดทำโดย Narawit Luekhajon</p>
        <p className="mt-5">
          เว็บเรียนเคมีระดับ ม.4–ม.6 สำหรับนักเรียนและผู้สนใจ เน้นให้เข้าใจจากการได้ลองปรับค่าและทดลองเอง เครื่องจำลองทุกตัวคำนวณจากสมการหรือข้อมูลเคมีจริง
          ไม่ต้องสมัครสมาชิก ไม่มีระบบหลังบ้าน และความคืบหน้าเก็บไว้ในเบราว์เซอร์ของผู้ใช้เท่านั้น
        </p>
        <p className="mt-3">
          เป็นเว็บพี่น้องของ{' '}
          <a href="https://physics-is-easy.vercel.app" className="text-accent-ink underline underline-offset-4" rel="noopener">
            Physics is Easy
          </a>
        </p>

        <h2 className="mt-10 text-[1.3rem]">เนื้อหาและความถูกต้อง</h2>
        <p className="mt-2">
          ขอบเขตของบทเรียนอ้างอิงหนังสือเรียนรายวิชาเพิ่มเติมเคมี เล่ม 1–6 ของ สสวท. (หลักสูตรฉบับปรับปรุง พ.ศ. 2560) เป็นกรอบหัวข้อเท่านั้น
          เนื้อหา ภาพ ตาราง และโจทย์ทั้งหมดเขียนขึ้นใหม่ ตัวเลขและข้อเท็จจริงทุกบทมาจากแหล่งที่ระบุไว้ท้ายบท ค่าคงตัวและข้อมูลธาตุดูได้ที่
          <Link href="/data" className="text-accent-ink underline underline-offset-4">ข้อมูลอ้างอิง</Link>
        </p>

        <h2 className="mt-10 text-[1.3rem]">ลิขสิทธิ์</h2>
        <p className="mt-2">© 2026 Narawit Luekhajon สงวนลิขสิทธิ์ทั้งโค้ดและเนื้อหาของเว็บนี้</p>
        <p className="mt-2 text-muted">ซอฟต์แวร์และฟอนต์ที่ใช้สร้างเว็บนี้เป็นของเจ้าของแต่ละราย และใช้ตามสัญญาอนุญาตของตนเอง</p>
        <ul className="mt-3 grid gap-1.5">
          {LIBS.map(([name, license, url]) => (
            <li key={name}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-accent-ink underline underline-offset-4">{name}</a>
              <span className="text-muted"> · {license}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[0.92rem] text-muted">
          ข้อมูลธาตุ: มวลอะตอมจาก IUPAC CIAAW (CC BY-NC-ND 4.0), สมบัติอื่นจาก PubChem (NLM), ชื่อธาตุภาษาไทยจากชุดข้อมูลเปิดของสำนักงานราชบัณฑิตยสภา,
          ค่าคงตัวจาก NIST CODATA รายละเอียดอยู่ที่หน้าข้อมูลอ้างอิงและตารางธาตุ
        </p>
      </div>
    </div>
  );
}
