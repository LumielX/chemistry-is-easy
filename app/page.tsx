import Link from 'next/link';
import { ChapterCard } from '@/components/learning/ChapterCard';
import { ContinueLearning } from '@/components/home/ContinueLearning';
import { ButtonLink } from '@/components/ui/Button';
import { CardLink } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/ui/Icon';
import { chapterHref, getAllChapters } from '@/lib/content/registry';
import { GRADES } from '@/lib/content/taxonomy';
import { getAllSimulators } from '@/lib/simulators/registry';

const TOOLS: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: '/periodic-table', icon: 'table', title: 'ตารางธาตุ', text: 'กดดูสมบัติของ 118 ธาตุ และดูแนวโน้มเป็นแผนที่สี' },
  { href: '/formulas', icon: 'formula', title: 'รวมสูตร', text: 'ทุกสูตรบอกความหมายและหน่วยของตัวแปรครบ' },
  { href: '/data', icon: 'data', title: 'ข้อมูลอ้างอิง', text: 'ค่าคงตัวและมวลอะตอมที่เว็บใช้ พร้อมแหล่งที่มา' },
  { href: '/quiz', icon: 'quiz', title: 'แบบทดสอบ', text: 'ตรวจคำตอบทันที พร้อมคำอธิบายและลิงก์กลับไปทบทวน' },
];

/** The pH scale as a reading aid: numbers and words carry the meaning; the colour band only decorates. */
function PhScale() {
  return (
    <figure className="mt-10 max-w-xl" aria-label="สเกล pH ตั้งแต่ 0 ถึง 14: ต่ำกว่า 7 เป็นกรด 7 เป็นกลาง สูงกว่า 7 เป็นเบส ที่ 25 องศาเซลเซียส">
      <div aria-hidden="true" className="h-3 rounded-full" style={{ background: 'linear-gradient(to right, var(--strand-organic), var(--strand-practice), var(--strand-reactions), var(--secondary), var(--strand-quantities), var(--strand-structure))' }} />
      <div aria-hidden="true" className="cie-num mt-1 flex justify-between text-[0.75rem] text-muted">
        {Array.from({ length: 15 }, (_, i) => (
          <span key={i}>{i}</span>
        ))}
      </div>
      <figcaption aria-hidden="true" className="mt-1 flex justify-between text-[0.85rem]">
        <span>กรด</span>
        <span>กลาง (pH 7 ที่ 25 °C)</span>
        <span>เบส</span>
      </figcaption>
    </figure>
  );
}

export default function Home() {
  const chapters = getAllChapters();
  const sims = getAllSimulators().slice(0, 4);
  return (
    <>
      <section className="border-b border-line bg-surface" data-accent="ionic">
        <div className="cie-container py-14 sm:py-20">
          <h1 className="max-w-[16ch] text-[clamp(2.2rem,6vw,3.6rem)] leading-[1.15]">
            เคมีที่เข้าใจได้ <span className="text-accent-ink">จากการลองเอง</span>
          </h1>
          <p className="mt-4 max-w-[58ch] text-[1.08rem] text-muted">
            เคมี ม.4–ม.6 ครบ 14 บทตามขอบเขตหลักสูตร สสวท. ทุกบทมีเครื่องจำลองที่คำนวณจริง ปรับค่าแล้วเห็นผลทันที และแบบทดสอบพร้อมเฉลย ไม่ต้องสมัคร ไม่ต้องล็อกอิน
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            <ButtonLink href="/lessons" size="lg" iconEnd="arrow-right">
              เริ่มเรียน
            </ButtonLink>
            <ButtonLink href="/simulator" size="lg" variant="outline" icon="flask">
              ลองเครื่องจำลอง
            </ButtonLink>
          </div>
          <div className="mt-6 max-w-md">
            <ContinueLearning chapters={chapters.map((c) => ({ id: c.id, title: c.title, number: c.number, href: chapterHref(c) }))} />
          </div>
          <PhScale />
        </div>
      </section>

      <section className="cie-container py-14" aria-labelledby="grades">
        <h2 id="grades" className="text-[1.6rem]">เลือกชั้นเรียน</h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-3">
          {GRADES.map((g) => (
            <li key={g.id}>
              <CardLink href={`/lessons/${g.id}`} className="h-full">
                <h3 className="text-[1.2rem]">{g.label}</h3>
                <p className="mt-0.5 text-[0.85rem] font-medium text-muted">{g.books}</p>
                <p className="mt-2 text-[0.95rem]">{g.description}</p>
              </CardLink>
            </li>
          ))}
        </ul>
        {chapters.length ? (
          <ul className="mt-8 grid gap-3 md:grid-cols-2">
            {chapters.slice(0, 4).map((c) => (
              <li key={c.id}>
                <ChapterCard chapter={c} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {sims.length ? (
        <section className="cie-container pb-14" aria-labelledby="sims">
          <h2 id="sims" className="text-[1.6rem]">เครื่องจำลอง</h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {sims.map((s) => (
              <li key={s.id} data-accent={s.strand}>
                <CardLink href={`/simulator/${s.id}`} className="h-full">
                  <h3 className="flex items-center gap-2 text-[1.05rem]">
                    <Icon name="flask" size={18} className="text-accent-ink" />
                    {s.title}
                  </h3>
                  <p className="mt-1 text-[0.92rem] text-muted">{s.subtitle}</p>
                </CardLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="cie-container pb-6" aria-labelledby="tools">
        <h2 id="tools" className="text-[1.6rem]">เครื่องมือประกอบการเรียน</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((t) => (
            <li key={t.href}>
              <Link href={t.href} className="cie-press flex h-full gap-3 rounded-md border border-line bg-surface p-4 hover:border-line-strong">
                <Icon name={t.icon} className="mt-0.5 shrink-0 text-accent-ink" />
                <span>
                  <span className="block font-semibold">{t.title}</span>
                  <span className="block text-[0.9rem] text-muted">{t.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
