import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { chapterHref, getAllChapters, quizHref } from '@/lib/content/registry';
import { ProgressClient } from './ProgressClient';

export const metadata: Metadata = { title: 'ความคืบหน้า', description: 'บทที่เรียนแล้ว คะแนนดีที่สุด และหัวข้อที่ควรทบทวน' };

export default function ProgressPage() {
  const chapters = getAllChapters().map((c) => ({ id: c.id, number: c.number, title: c.title, href: chapterHref(c), quizHref: quizHref(c) }));
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">ความคืบหน้า</h1>
      <p className="mt-2 max-w-[65ch] text-muted">
        ความคืบหน้าเก็บไว้ในเบราว์เซอร์ของเครื่องนี้เท่านั้น ไม่ส่งไปที่ไหน และไม่ตามไปเครื่องอื่น ล้างข้อมูลได้ที่หน้าตั้งค่า
      </p>
      <div className="mt-8">
        <ProgressClient chapters={chapters} />
      </div>
    </div>
  );
}
