import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="cie-container grid min-h-[60dvh] content-center justify-items-start gap-4 py-16">
      <p className="cie-num text-[4rem] font-semibold leading-none text-accent-ink" aria-hidden="true">
        404
      </p>
      <h1 className="text-[1.75rem]">ไม่พบหน้านี้</h1>
      <p className="max-w-[60ch] text-muted">ลิงก์อาจพิมพ์ผิด หรือหน้านี้ถูกย้ายไปแล้ว ลองค้นหาสิ่งที่ต้องการ หรือกลับไปเริ่มที่หน้าแรก</p>
      <div className="flex flex-wrap gap-2">
        <ButtonLink href="/" icon="book">
          กลับหน้าแรก
        </ButtonLink>
        <ButtonLink href="/search" variant="outline" icon="search">
          ค้นหา
        </ButtonLink>
      </div>
    </div>
  );
}
