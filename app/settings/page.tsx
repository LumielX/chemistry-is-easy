import type { Metadata } from 'next';
import { PageBackdrop } from '@/components/layout/PageBackdrop';
import { SettingsClient } from './SettingsClient';

export const metadata: Metadata = { title: 'ตั้งค่า', description: 'ธีม การเคลื่อนไหว ขนาดตัวอักษร และการล้างข้อมูลที่บันทึกในเครื่อง' };

export default function SettingsPage() {
  return (
    <div className="cie-container relative isolate py-10">
      <PageBackdrop />
      <h1 className="text-[2rem]">ตั้งค่า</h1>
      <p className="mt-2 max-w-[65ch] text-muted">การตั้งค่ามีผลทันทีและจำไว้ในเครื่องนี้</p>
      <div className="mt-8">
        <SettingsClient />
      </div>
    </div>
  );
}
