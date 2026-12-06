import Link from 'next/link';
import { ChapterCard } from '@/components/learning/ChapterCard';
import { ContinueLearning } from '@/components/home/ContinueLearning';
import { HeroBackdrop } from '@/components/home/HeroBackdrop';
import { LearningPath } from '@/components/home/LearningPath';
import { StatTiles } from '@/components/home/StatTiles';
import { StrandGrid } from '@/components/home/StrandGrid';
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

/** Section heading with a one-line intro and a "see all" link that sits beside the heading on wide screens. */
function SectionHead({ id, title, text, href, linkText }: { id: string; title: string; text: string; href: string; linkText: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div>
        <h2 id={id} className="text-[1.6rem]">
          {title}
        </h2>
        <p className="mt-1 max-w-[62ch] text-muted">{text}</p>
      </div>
      <Link href={href} className="group inline-flex items-center gap-1.5 py-1 font-semibold text-accent-ink">
        <span className="underline-offset-4 group-hover:underline">{linkText}</span>
        <Icon name="arrow-right" size={18} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

/** The pH scale as a reading aid: numbers and words carry the meaning; the colour band only decorates. */
function PhScale() {
  return (
    <figure className="cie-enter mt-8 max-w-xl" style={{ ['--d' as string]: '560ms' }} aria-label="สเกล pH ตั้งแต่ 0 ถึง 14: ต่ำกว่า 7 เป็นกรด 7 เป็นกลาง สูงกว่า 7 เป็นเบส ที่ 25 องศาเซลเซียส">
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
  const allSims = getAllSimulators();
  const sims = allSims.slice(0, 4);
  const stats = [
    { value: chapters.length, label: 'บทเรียน', symbol: 'Ch' },
    { value: allSims.length, label: 'เครื่องจำลอง', symbol: 'Sm' },
    { value: chapters.reduce((t, c) => t + c.quiz.length + c.practice.length, 0), label: 'ข้อสอบและโจทย์', symbol: 'Qz' },
    { value: chapters.reduce((t, c) => t + c.formulas.length, 0), label: 'สูตรพร้อมคำอธิบาย', symbol: 'Fx' },
  ];
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-line bg-surface" data-accent="ionic">
        <HeroBackdrop />
        <div className="cie-container relative py-14 sm:py-20">
          <h1 className="cie-enter max-w-[16ch] text-[clamp(2.2rem,6vw,3.6rem)] leading-[1.15]">
            เคมีที่เข้าใจได้ <span className="text-accent-ink">จากการลองเอง</span>
          </h1>
          <p className="cie-enter mt-4 max-w-[58ch] text-[1.08rem] text-muted" style={{ ['--d' as string]: '80ms' }}>
            เคมี ม.4–ม.6 ครบ 14 บทตามขอบเขตหลักสูตร สสวท. ทุกบทมีเครื่องจำลองที่คำนวณจริง ปรับค่าแล้วเห็นผลทันที และแบบทดสอบพร้อมเฉลย ไม่ต้องสมัคร ไม่ต้องล็อกอิน
          </p>
          <div className="cie-enter mt-7 flex flex-wrap gap-2" style={{ ['--d' as string]: '160ms' }}>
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
          <StatTiles stats={stats} />
          <PhScale />
        </div>
      </section>

      <section className="cie-container py-14" aria-labelledby="path">
        <h2 id="path" className="text-[1.6rem]">ทุกบทเรียนตามเส้นทางเดียวกัน</h2>
        <p className="mt-1 max-w-[62ch] text-muted">หกขั้นจากอ่านเข้าใจไปจนตรวจว่าเข้าใจจริง จึงรู้เสมอว่าอยู่ตรงไหนของบทและเหลืออะไรอีก</p>
        <LearningPath />
      </section>

      <section className="cie-container pb-14" aria-labelledby="grades">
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
      </section>

      {chapters.length ? (
        <section className="cie-container pb-14" aria-labelledby="start">
          <SectionHead
            id="start"
            title="เริ่มจากบทแรกก็ได้"
            text="สี่บทแรกของ ม.4 ปูพื้นที่บทหลังใช้ต่อ ตั้งแต่ความปลอดภัยในแล็บไปจนถึงโมล"
            href="/lessons"
            linkText={`ดูบทเรียนทั้ง ${chapters.length} บท`}
          />
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {chapters.slice(0, 4).map((c) => (
              <li key={c.id}>
                <ChapterCard chapter={c} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="cie-container pb-14" aria-labelledby="strands">
        <h2 id="strands" className="text-[1.6rem]">เคมีทั้งหมดใน 6 หมวด</h2>
        <p className="mt-1 max-w-[62ch] text-muted">แต่ละหมวดมีสีประจำตัวที่ใช้ทั้งเว็บ ทั้งในป้ายบทเรียน เครื่องจำลอง และแบบทดสอบ</p>
        <StrandGrid chapters={chapters} />
      </section>

      {sims.length ? (
        <section className="cie-container pb-14" aria-labelledby="sims">
          <SectionHead
            id="sims"
            title="เครื่องจำลอง"
            text="ทุกตัวคำนวณจากสมการหรือข้อมูลเคมีจริง ลองปรับค่าแล้วดูตัวเลขและกราฟเปลี่ยนตาม"
            href="/simulator"
            linkText={`ดูทั้ง ${allSims.length} ตัว`}
          />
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
              <Link href={t.href} className="cie-lift flex h-full gap-3 rounded-md border border-line bg-surface p-4">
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
