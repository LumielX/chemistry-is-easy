import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { SearchClient } from './SearchClient';

export const metadata: Metadata = { title: 'ค้นหา', description: 'ค้นหาบทเรียน หัวข้อ สูตร เครื่องจำลอง แบบทดสอบ และธาตุ' };

export default function SearchPage() {
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">ค้นหา</h1>
      <p className="mt-2 max-w-[65ch] text-muted">ค้นได้ทั้งบทเรียน หัวข้อ สูตร เครื่องจำลอง แบบทดสอบ และธาตุ พิมพ์ภาษาไทยหรืออังกฤษก็ได้</p>
      <div className="mt-6">
        <SearchClient />
      </div>
    </div>
  );
}
