/* Temporary home used to check the design system (Task 8). Task 12 replaces it with the real home page. */
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Card } from '@/components/ui/Card';
import { ChemTile } from '@/components/ui/ChemTile';
import { UiPreview } from './ui-preview';

export default function Home() {
  return (
    <div className="cie-container py-12">
      <h1 className="text-[2.4rem]">Chemistry is Easy</h1>
      <p className="mt-2 max-w-[60ch] text-muted">เรียนเคมี ม.4–ม.6 ด้วยการลองปรับค่าและทดลองเอง</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <ButtonLink href="/lessons" iconEnd="arrow-right">เริ่มเรียน</ButtonLink>
        <ButtonLink href="/simulator" variant="secondary" icon="flask">เครื่องจำลอง</ButtonLink>
        <ButtonLink href="/formulas" variant="outline">ดูสูตร</ButtonLink>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <ChemTile number={1} symbol="Pr" label="ความปลอดภัย" strand="practice" />
        <ChemTile number={2} symbol="St" label="อะตอม" strand="structure" />
        <ChemTile number={4} symbol="Qt" label="โมล" strand="quantities" />
        <ChemTile number={7} symbol="Rx" label="แก๊ส" strand="reactions" />
        <ChemTile number={10} symbol="Io" label="กรด-เบส" strand="ionic" />
        <ChemTile number={12} symbol="Or" label="อินทรีย์" strand="organic" />
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Badge tone="ok" icon="check">ถูกต้อง</Badge>
        <Badge tone="bad" icon="cross">ยังไม่ถูก</Badge>
        <Badge tone="warn" icon="warning">ระวัง</Badge>
        <Badge tone="info" icon="info">ข้อมูล</Badge>
        <Badge>ม.4</Badge>
      </div>
      <div className="mt-8 grid max-w-[70ch] gap-3">
        <Callout variant="mistake">ความเที่ยงกับความแม่นไม่ใช่สิ่งเดียวกัน</Callout>
        <Callout variant="warning" title="กรดเข้มข้น">สวมแว่นตานิรภัยทุกครั้ง</Callout>
        <Callout variant="supplement">สมการนี้เกินหลักสูตร แสดงไว้เพื่อเปรียบเทียบเท่านั้น</Callout>
      </div>
      <Card className="mt-8 max-w-md">
        <UiPreview />
      </Card>
    </div>
  );
}
