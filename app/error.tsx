'use client';

import { Button } from '@/components/ui/Button';

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="cie-container grid min-h-[60dvh] content-center justify-items-start gap-4 py-16">
      <h1 className="text-[1.75rem]">หน้านี้แสดงผลไม่สำเร็จ</h1>
      <p className="max-w-[60ch] text-muted">
        เกิดข้อผิดพลาดระหว่างแสดงหน้านี้ ความคืบหน้าที่บันทึกไว้ในเครื่องยังอยู่ครบ ลองโหลดส่วนนี้ใหม่อีกครั้ง
      </p>
      <Button onClick={reset} icon="reset">
        ลองใหม่
      </Button>
    </div>
  );
}
