import { Icon, type IconName } from '@/components/ui/Icon';

/** The six stages every chapter follows, drawn as a reaction pathway: each stage leads to the next. */
const STEPS: { icon: IconName; name: string; text: string }[] = [
  { icon: 'book', name: 'เรียน', text: 'อ่านเนื้อหาที่อธิบายทีละขั้น พร้อมสมการเคมีและตัวอย่างที่คิดให้ดู' },
  { icon: 'formula', name: 'สำรวจ', text: 'ดูสูตรของบท ทุกตัวแปรบอกความหมายและหน่วย' },
  { icon: 'flask', name: 'ทดลอง', text: 'ปรับค่าในเครื่องจำลองแล้วดูผลที่คำนวณจริงทันที' },
  { icon: 'bulb', name: 'ฝึก', text: 'ทำโจทย์เอง แล้วค่อยเปิดคำใบ้หรือเฉลยทีละขั้น' },
  { icon: 'quiz', name: 'ทดสอบ', text: 'ตรวจคำตอบอัตโนมัติ ข้อที่ผิดบอกเหตุผลว่าทำไมผิด' },
  { icon: 'reset', name: 'ทบทวน', text: 'ดูหัวข้อที่ยังตอบผิดในแบบทดสอบครั้งล่าสุด และเคมีของบทนี้ในชีวิตจริง' },
];

export function LearningPath() {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {STEPS.map((s, i) => (
        <li key={s.name} className="flex">
          <div className="cie-lift flex flex-1 gap-3 rounded-md border border-line bg-surface p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm bg-accent-soft text-accent-ink">
              <Icon name={s.icon} />
            </span>
            <span>
              <span className="block font-semibold">
                <span className="cie-num mr-1.5 text-muted">{i + 1}</span>
                {s.name}
              </span>
              <span className="mt-0.5 block text-[0.88rem] leading-relaxed text-muted">{s.text}</span>
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
