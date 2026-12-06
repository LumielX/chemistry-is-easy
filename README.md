# Chemistry is Easy

เว็บเรียนเคมี ม.4–ม.6 ครบ 14 บทตามขอบเขตหลักสูตร สสวท. (ฉบับปรับปรุง พ.ศ. 2560) ทุกบทมีเครื่องจำลองที่คำนวณจริง ปรับค่าแล้วเห็นผลทันที

![หน้าแรก](docs/screenshots/home-light.png)

## มีอะไรบ้าง

- **บทเรียน 14 บท** (ม.4 บทที่ 1–6 · ม.5 บทที่ 7–11 · ม.6 บทที่ 12–14) แต่ละบทมีเนื้อหา ตัวอย่าง สูตร แบบฝึก แบบทดสอบ การนำไปใช้ และแหล่งอ้างอิง
- **เครื่องจำลอง 29 ตัว** เช่น การไทเทรต เซลล์กัลวานิก หลักของเลอชาเตอลิเอ ตัวเรียกชื่อสารอินทรีย์ การเกิดพอลิเมอร์ และการบำบัดน้ำเสีย ทุกตัวใช้ได้ด้วยคีย์บอร์ดและประกาศผลให้โปรแกรมอ่านหน้าจอ
- **แบบทดสอบ** ที่ตรวจคำตอบด้วย engine เดียวกับเครื่องจำลอง
- หน้า **สูตร ตารางธาตุ ข้อมูลอ้างอิง การค้นหาภาษาไทย และความคืบหน้า** (เก็บในเครื่องของผู้เรียน)
- ธีมสว่างและมืด และตัวเลือกลดการเคลื่อนไหว

| | |
| --- | --- |
| ![การไทเทรต](docs/screenshots/titration-light.png) | ![เซลล์กัลวานิก](docs/screenshots/galvanic-cell-dark.png) |
| ![ตัวเรียกชื่อสารอินทรีย์](docs/screenshots/iupac-namer-light.png) | ![การเกิดพอลิเมอร์](docs/screenshots/polymerization-light.png) |

รูปหน้าจอทั้งหมดอยู่ใน [`docs/screenshots/`](docs/screenshots/)

## หลักของเนื้อหา

- **ความถูกต้องมาก่อน:** ทุกตัวเลขและข้อเท็จจริงมาจากแหล่งที่เปิดอ่านจริง บันทึกไว้ใน `docs/research/chNN.md` พร้อมวันที่เข้าถึง และตรวจซ้ำก่อนปิดแต่ละบท (ตารางผลอยู่ใน `docs/STATUS.md`)
- **ขอบเขตหลักสูตร:** สอนตามผลการเรียนรู้ ส่วนที่เกินติดป้าย "เสริม" และไม่ออกข้อสอบ ค่าสมมุติใช้เฉพาะเมื่อติดป้ายชัด
- **เนื้อหาเขียนใหม่ทั้งหมด:** หนังสือเรียน สสวท. ใช้เป็นกรอบหัวข้อเท่านั้น
- เหตุผลของการตัดสินใจทุกข้ออยู่ใน [`docs/DECISIONS.md`](docs/DECISIONS.md) และสเปกหลักอยู่ใน [`docs/PLAN.md`](docs/PLAN.md)

## เทคโนโลยี

Next.js 16 (App Router, หน้าส่วนใหญ่สร้างล่วงหน้า) · React 19 · TypeScript (strict) · Tailwind CSS 4 · KaTeX และ mhchem (แสดงผลฝั่ง server เท่านั้น) · Zustand · Vitest · Playwright

## เริ่มใช้งาน

ต้องมี Node.js 20.9 ขึ้นไป

```bash
npm install
npm run dev          # http://localhost:3000
```

| คำสั่ง | ทำอะไร |
| --- | --- |
| `npm run gen` | สร้าง CSS ของธีมและดัชนีบทเรียน (คำสั่งอื่นเรียกให้เอง) |
| `npm run typecheck` | ตรวจชนิดข้อมูล |
| `npm test` | เทสต์ engine เนื้อหา และเครื่องจำลอง (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | build แล้วตรวจว่าไม่มี KaTeX ฝั่ง client และทุกหน้าไม่เกินงบ JS 210 KB gzip |
| `npm run test:e2e` | Playwright (เปิด `npm run start -- -p 3100` ให้เอง ใช้ Chrome ที่ติดตั้งในเครื่อง) |
| `npm run check:a11y -- http://localhost:3100` | ตรวจการเข้าถึงทุกหน้าทั้งสองธีม |
| `npm run check:links` | ตรวจลิงก์ภายนอกในแหล่งอ้างอิง |

ด่านก่อนปิดทุกงาน: `npm run typecheck && npm test && npm run lint && npm run build`

## โครงสร้าง

```
app/                         หน้าเว็บ (Next.js App Router)
components/                  UI, บทเรียน, แบบทดสอบ, เครื่องจำลอง (components/simulators/labs/)
content/chemistry/m4|m5|m6/  เนื้อหาแต่ละบท (ไฟล์ละบท export `chapter`)
lib/chemistry-engine/        คำนวณเคมีล้วน ไม่แตะ React หรือ DOM (ESLint บังคับ) และข้อมูลพร้อมแหล่งที่มา (data/)
lib/simulators/              ตรรกะของเครื่องจำลองที่ไม่ผูกกับ UI และ registry
lib/content/                 schema, validator และดัชนีที่สร้างอัตโนมัติ
docs/                        PLAN, DECISIONS, STATUS, บันทึกการค้นคว้ารายบท, รูปหน้าจอ
tests/                       Vitest (tests/engine, tests/simulators) และ Playwright (tests/e2e)
```

## เพิ่มบทใหม่

เพิ่มไฟล์ `content/chemistry/m<ชั้น>/<NN>-<slug>.ts` ที่ export `chapter: Chapter` แล้วเมนู หน้ารวม sitemap หน้าสูตร หน้าแบบทดสอบ และการค้นหาจะอัปเดตเอง `validateChapter` จะบอกทุกอย่างที่ยังขาด เช่น จำนวนขั้นต่ำของแต่ละส่วน คำอธิบายของตัวเลือกที่ผิด สมการที่ไม่ดุล หรือคำตอบที่ไม่ตรงกับ engine

## ลิขสิทธิ์

© 2026 Narawit Luekhajon สงวนลิขสิทธิ์ทั้งโค้ดและเนื้อหา (All rights reserved)

ไลบรารีและฟอนต์ภายนอกใช้สัญญาอนุญาตของตัวเอง เช่น Next.js, React, KaTeX และ Tailwind CSS (MIT) และฟอนต์ IBM Plex Sans Thai (SIL Open Font License 1.1) รายการทั้งหมดอยู่ในหน้า "เกี่ยวกับเว็บ" (`/about`) ข้อมูลจากแหล่งภายนอก เช่น PubChem และ CIAAW อ้างอิงไว้ในหน้า `/data` และในแต่ละบท
