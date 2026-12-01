# M1 + M1b: ระบบหลัก + บทที่ 1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task (เลือกไว้ใน docs/SKILLS.md ซึ่งเจ้าของงานอนุมัติพร้อม PLAN). Steps use checkbox (`- [ ]`) syntax for tracking. Subagent ใด ๆ ต้องเป็นรุ่น Opus

**Goal:** ระบบหลักของ Chemistry is Easy ทำงานครบทุกหน้า และบทที่ 1 "ความปลอดภัยและทักษะในปฏิบัติการเคมี" มีครบ 10 องค์ประกอบ พร้อมเครื่องจำลอง `measurement-lab` แล้ว **หยุดให้เจ้าของงานดู**

**Architecture:** Next.js App Router แบบ SSG ทุกหน้า เนื้อหาเป็นไฟล์ `.ts` ตาม schema `Chapter` ที่ถูกตรวจตอน build การคำนวณเคมีทั้งหมดอยู่ใน `lib/chemistry-engine/` (TypeScript ล้วน) KaTeX + mhchem render ฝั่ง server แล้วส่งเป็น segment ธีมทั้งหมดสร้างจาก `lib/theme/tokens.ts`

**Tech Stack:** next 16.4.6 · react 19.3.1 · typescript 6.0.3 · tailwindcss 4.3.5 · zustand 5.1.0 · katex 0.19.1 · vitest 5.1.2 · eslint 10.16.0 (ถอยเป็น 9.x ได้ ดู D-005) · @playwright/test 1.65.1 · clsx 2.1.1

**Spec:** `docs/PLAN.md` (อนุมัติ 2026-12-01) + `docs/DECISIONS.md` (D-001–D-008) + brief `C:\Users\Sxnflower\Downloads\chemistry-is-easy-prompt.md`

**Repo ต้นแบบ (อ่านอย่างเดียว):** `C:\Users\SXNFLO~1\AppData\Local\Temp\claude\19feb743d925c43f\b6d291ad-a00f-41af-be5e-6b9ac0d0eb82\scratchpad\ref\physics-is-easy` ถ้าโฟลเดอร์หาย ให้ clone `https://github.com/LumielX/physics-is-easy` ที่ commit `ae31446` มาไว้ใน scratchpad ใหม่ เรียกว่า `$PHY` ในแผนนี้

## Global Constraints

- เนื้อหาและ UI เป็นภาษาไทยทั้งหมด ใช้ศัพท์เทคนิคภาษาอังกฤษได้ · footer และหน้า about มี "จัดทำโดย Narawit Luekhajon"
- License: สงวนสิทธิ์ทั้งหมด · `package.json` ใช้ `"license": "UNLICENSED"` · ไม่มีไฟล์ LICENSE แบบโอเพนซอร์ส (D-002)
- `lib/chemistry-engine/**` ห้าม import `react`, `react-dom`, `next/*` หรือใช้ `window`/`document` (บังคับด้วย ESLint `no-restricted-imports` และ `no-restricted-globals`)
- ห้ามใช้ไลบรารีกราฟ แอนิเมชัน หรือ 3D · ภาพเป็น Canvas 2D หรือ SVG เท่านั้น
- `katex` import ได้เฉพาะในไฟล์ที่มี `import 'server-only'`
- ห้ามแต่งตัวเลข ข้อมูล หรือแหล่งอ้างอิง · แหล่ง `web` ต้องเปิดอ่านจริง และมี `accessed: 'YYYY-MM-DD'` · แหล่ง `book` อ้างระดับบทเท่านั้น ห้ามมีเลขหน้า · ห้ามคัดลอกข้อความ รูป ตาราง หรือโจทย์จากหนังสือ สสวท.
- ค่าตามหลักสูตร: แก๊ส 1 mol = 22.4 dm³ ที่ STP (0 °C, 1 atm) · N_A ในเนื้อหาใช้ 6.02 × 10²³ · Kw = 1.0 × 10⁻¹⁴ ที่ 25 °C (D-007)
- ค่าสมมุติใช้ได้เฉพาะกับสารหรือสถานการณ์สมมุติที่ติดป้าย "สารสมมุติ" หรือ "ค่าสมมุติในโจทย์" (D-008)
- สีทุกคู่ที่ใช้จริงต้องผ่าน contrast 4.5:1 (ข้อความ) และ 3:1 (ขอบหรือไอคอน) ทั้งสองธีม · ห้ามใช้สีอย่างเดียวในการสื่อความหมาย
- touch target ≥ 44×44 px · ใช้คีย์บอร์ดได้ครบ · เคารพ `prefers-reduced-motion` และค่าที่ตั้งในหน้าตั้งค่า
- localStorage keys: `cie:progress`, `cie:settings` · class prefix ของ CSS: `cie-`
- ทุก commit ลงท้ายด้วย `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` · **ห้าม push หรือ deploy** · ห้ามแก้ repo ฟิสิกส์
- gate ก่อนปิดทุก task ที่แตะโค้ด: `npm run typecheck && npm test && npm run lint` · ก่อนปิด Task 8, 12 และ 16: `npm run build` ด้วย
- อัปเดต `docs/STATUS.md` ทุกครั้งที่จบ task

## Review Focus

1. **การค้นคำไทยที่ตัดคำไม่ตรงกัน** เช่น ค้น "ไทเทรต" ต้องเจอหัวข้อ "การไทเทรต" และค้น "ความปลอดภัย" ต้องเจอบทที่ 1 → Task 7 `finds Thai words inside compounds`
2. **localStorage ใช้ไม่ได้หรือข้อมูลเสีย** (Safari private mode, JSON ที่ถูกแก้มือ, เวอร์ชันในอนาคต) → แอปต้องไม่พัง และกลับไปใช้ค่าเริ่มต้น → Task 6 `survives corrupt or unavailable storage`
3. **สูตรเคมีที่ผู้ใช้พิมพ์หรือวางมา** (`CO` กับ `Co`, ตัวห้อย ₂, ประจุ ⁺/²⁻, ช่องว่าง, `·`) → parse ได้หรือแจ้งตำแหน่งที่ผิดเป็นภาษาไทย → Task 3 `parses pasted unicode and reports the failing index`
4. **ธีมแวบตอนโหลดหน้า และ reduced motion** → dark mode ต้องไม่แวบเป็นสีขาว · เครื่องจำลองต้องหยุด loop เมื่อลด motion หรือแท็บซ่อน → Task 8 Step 4 (ตรวจ bootstrap script ที่สร้างใน Task 6) และ Task 10 `pauses when reduced motion or hidden`
5. **จอแคบ 360 px** (ตารางกว้าง สมการยาว ตารางธาตุ) → ไม่มี horizontal scroll ของทั้งหน้า (ตารางและสมการ scroll เฉพาะในกล่องของตัวเอง) → Task 16 Playwright `no horizontal overflow at 360px`

---

## โครงไฟล์ (ส่วนที่ M1 สร้าง)

```
app/                      layout.tsx, globals.css, page.tsx, not-found.tsx, error.tsx, sitemap.ts, robots.ts, icon.svg
  lessons/ page.tsx, [grade]/page.tsx, [grade]/[chapter]/page.tsx
  simulator/ page.tsx, [id]/page.tsx
  quiz/ page.tsx, [chapter]/page.tsx
  formulas/ periodic-table/ data/ search/ progress/ settings/ about/   (page.tsx + *Client.tsx ถ้าต้องใช้ state)
components/ui/            Button, Card, Badge, Callout, Tabs, Slider, ChemTile, RichText, Icon
components/layout/        SiteHeader, SiteFooter, SkipLink
components/theme/         ThemeProvider, ThemeToggle
components/learning/      BlockRenderer, StageNav, PracticeList, ReviewSection, SafetyBox, EquationView, FormulaCard
components/quiz/          QuestionCard, QuizRunner
components/simulators/    SimulatorShell, Controls, SimCanvas, LiveSummary, SimulatorEmbed, loader.tsx, labs/MeasurementLab.tsx
components/chem/          PeriodicGrid, ElementDetail, GhsIcon
lib/theme/                tokens.ts, contrast.ts
lib/content/              types.ts, taxonomy.ts, registry.ts, validate.ts, rich-text.ts (server-only), equations.ts, generated/index.ts
lib/chemistry-engine/     index.ts, data/{elements.ts, constants.ts, ghs.ts, instruments.ts}, formula/{parse.ts, mass.ts}, equation/{check.ts, toCe.ts}, sigfig.ts, measurement.ts, checks.ts
lib/quiz-engine/          grading.ts
lib/progress/             store.ts, migrate.ts
lib/settings/             preferences.ts
lib/search/               tokenize.ts, index.ts
lib/simulators/           types.ts, registry.ts, useSimParams.ts, draw.ts
content/chemistry/m4/     01-lab-safety.ts
scripts/                  gen-content-index.ts, gen-theme-css.ts, check-bundle.mjs, check-links.mjs
styles/                   theme.generated.css, motion.css
tests/                    *.test.ts (vitest) · e2e/*.spec.ts (playwright)
```

---

### Task 1: Scaffold, tooling, CLAUDE.md, STATUS.md

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `postcss.config.mjs`, `playwright.config.ts`, `.gitignore`, `next-env.d.ts`, `app/layout.tsx` (ชั่วคราว), `app/page.tsx` (ชั่วคราว), `CLAUDE.md`, `docs/STATUS.md`, `tests/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `start`, `lint`, `typecheck` (`tsc --noEmit`), `test` (`vitest run`), `test:e2e`, `gen` (รัน `scripts/gen-*.ts` ทั้งหมดด้วย `node --experimental-strip-types`) · `predev`/`prebuild`/`pretest`/`pretypecheck` = `npm run gen` · `check:bundle` · `check:links`

- [ ] **Step 1:** `git init` ใน `X:\TheData\Chemistry-is-easy` (branch `main`) แล้ว commit docs ที่มีอยู่: `docs: add plan, decisions, curriculum, skills`
- [ ] **Step 2:** เขียน `package.json` ด้วยเวอร์ชันใน Tech Stack (ใส่เป็น exact version) แล้วรัน `npm install` · ถ้า ESLint 10 ติดตั้งไม่ผ่านหรือ `eslint-config-next` เตือนเรื่อง peer ให้ใช้ `eslint@9` และเพิ่มบันทึกใน D-005
- [ ] **Step 3:** คัดลอกและปรับ config จาก `$PHY`: `tsconfig.json` (strict, `noUncheckedIndexedAccess: true` · เว็บฟิสิกส์ปิดไว้) · `next.config.ts` (security headers เดิม) · `vitest.config.ts` (เพิ่ม `include: ['tests/**/*.test.ts']`) · `postcss.config.mjs` · `eslint.config.mjs` แบบ flat **โดยไม่ลดกฎ react-hooks เป็น warning** และเพิ่ม override สำหรับ `lib/chemistry-engine/**` ด้วย `no-restricted-imports: ['react','react-dom','next','next/*']` และ `no-restricted-globals: ['window','document']`
- [ ] **Step 4:** เขียน `tests/smoke.test.ts` ชื่อ `toolchain runs` ที่ `expect(1 + 1).toBe(2)` แล้วรัน gate ทั้ง 4 คำสั่ง (`typecheck`, `test`, `lint`, `build`) · Expected: ผ่านทั้งหมด
- [ ] **Step 5:** เขียน `CLAUDE.md` (≤ 50 บรรทัด · อ่าน skill `mattpocock-skills:writing-for-agents` ก่อน) ให้มี: อ่าน `docs/STATUS.md` และ `docs/DECISIONS.md` ก่อนเริ่ม · Global Constraints แบบย่อ · คำสั่ง gate · ห้าม push หรือ deploy · subagent ต้องเป็น Opus · ตอบเจ้าของงานเป็นภาษาไทย
- [ ] **Step 6:** เขียน `docs/STATUS.md`: ตารางสถานะ 14 บท (ขั้น: ยังไม่เริ่ม / เนื้อหา / ตรวจแหล่ง / gate ผ่าน) · ตาราง 29 เครื่องจำลอง · ส่วน "งานถัดไป"
- [ ] **Step 7:** Commit `chore: scaffold Next.js project with strict tooling`

### Task 2: Theme tokens + เทสต์ contrast + CSS ที่สร้างอัตโนมัติ

**Files:**
- Create: `lib/theme/contrast.ts`, `lib/theme/tokens.ts`, `scripts/gen-theme-css.ts`, `styles/theme.generated.css` (สร้างโดยสคริปต์ และ commit ไว้), `tests/theme.test.ts`

**Interfaces:**
- Produces:
  - `relativeLuminance(hex: string): number`, `contrastRatio(a: string, b: string): number` ใน `contrast.ts`
  - `type ThemeName = 'light' | 'dark'`
  - `type Strand = 'practice' | 'structure' | 'quantities' | 'reactions' | 'ionic' | 'organic'`
  - `TOKENS: Record<ThemeName, { bg; surface; surface2; text; muted; faint; border; borderStrong; onAccent; primary; secondary; ok; bad; warn; strands: Record<Strand, string> }>` (ค่าทั้งหมดตาม PLAN §5.1)
  - `CONTRAST_PAIRS: { fg: TokenPath; bg: TokenPath; min: 4.5 | 3 }[]`
  - CSS variables `--bg --surface --surface-2 --text --text-muted --text-faint --border --border-strong --primary --secondary --on-accent --ok --bad --warn --accent` และ `--accent-soft` (= `color-mix(in oklab, var(--accent) 12%, var(--surface))`) · `[data-accent=<strand>]` ตั้งค่า `--accent` · `:root[data-theme=dark]` สลับชุดค่า

- [ ] **Step 1:** เขียนเทสต์ `contrastRatio('#ffffff','#000000')` ≈ 21 และ `contrastRatio('#c12c83','#ffffff')` ≈ 5.31 (±0.01) แล้วรันให้ fail
- [ ] **Step 2:** Implement `contrast.ts` ตามสูตร WCAG 2.x (ใช้สูตรเดียวกับ `scratchpad/theme/contrast.mjs`) แล้วรันให้ผ่าน
- [ ] **Step 3:** เขียนเทสต์ `every declared pair passes AA in both themes` ที่วนทุก `CONTRAST_PAIRS` × ทั้งสองธีม รวมคู่ text, muted บน bg/surface/surface-2, primary, secondary, ok, bad, warn และทุก strand บน bg/surface/surface-2, `onAccent` บนทุก accent และ accent บน `accent-soft` (คำนวณ `color-mix` ใน oklab ด้วยฟังก์ชันในเทสต์) · faint และ borderStrong ใช้เกณฑ์ 3:1
- [ ] **Step 4:** ใส่ค่าใน `tokens.ts` แล้วรันเทสต์ · ถ้าคู่ใดไม่ผ่าน (เช่น accent บน accent-soft) ให้ปรับค่าความสว่างใน OKLCH ทีละ 0.005 ด้วยสคริปต์เดิม แล้วอัปเดตตารางใน PLAN §5.1 ให้ตรง
- [ ] **Step 5:** เขียน `scripts/gen-theme-css.ts` ที่สร้าง `styles/theme.generated.css` จาก `TOKENS` และเทสต์ `generated css matches tokens` (สร้างใหม่ในหน่วยความจำแล้วเทียบกับไฟล์ที่ commit)
- [ ] **Step 6:** gate แล้ว commit `feat(theme): token source, generated CSS, contrast tests`

### Task 3: Engine — ข้อมูลธาตุ, parser สูตร, ตรวจดุลสมการ, toCe

**Files:**
- Create: `lib/chemistry-engine/data/elements.ts`, `data/constants.ts`, `formula/parse.ts`, `formula/mass.ts`, `equation/check.ts`, `equation/toCe.ts`, `index.ts`, `tests/engine/formula.test.ts`, `tests/engine/equation.test.ts`, `tests/engine/data.test.ts`, `docs/research/elements.md`

**Interfaces:**
- Produces:
  - `interface Element { z: number; symbol: string; nameTh: string; nameEn: string; atomicWeight: number | null; weightNote?: string; group: number | null; period: number; block: 's'|'p'|'d'|'f'; category: ElementCategory; electronegativity: number | null; ionizationEnergy: number | null /* kJ/mol */; electronAffinity: number | null /* kJ/mol */ }`
  - `ELEMENTS: readonly Element[]` (118 ตัว) · `ELEMENT_BY_SYMBOL: ReadonlyMap<string, Element>` · `SOURCES: DataSource[]` ซึ่ง export จากทุกไฟล์ใน `data/`
  - `type DataSource = { title: string; publisher: string; url: string; accessed: string; fields: string[] }`
  - `CONSTANTS`: `N_A`, `R` (8.314 J mol⁻¹ K⁻¹ และ 0.0821 L atm mol⁻¹ K⁻¹), `F`, `MOLAR_VOLUME_STP = 22.4` (dm³/mol, ตามหลักสูตร), `KW_25C = 1.0e-14` แต่ละตัวมี `{ value, unit, source }`
  - `parseFormula(input: string): ParseResult` → `{ ok: true; value: { counts: Record<string, number>; charge: number; normalized: string } } | { ok: false; error: { messageTh: string; index: number } }`
  - `molarMass(counts: Record<string, number>): number` (โยน error ถ้าธาตุไม่มีมวลอะตอม)
  - `type Species = { formula: string; coef?: number; state?: 's'|'l'|'g'|'aq'; display?: string }`
  - `type NuclearSpecies = { symbol: string; A: number; Z: number; coef?: number }` (`symbol` รับ `alpha`, `beta-`, `beta+`, `n`, `gamma` และสัญลักษณ์ธาตุ)
  - `type ChemEquation = { kind: 'chemical' | 'organic'; reactants: Species[]; products: Species[]; arrow: 'forward' | 'equilibrium' } | { kind: 'nuclear'; reactants: NuclearSpecies[]; products: NuclearSpecies[]; arrow: 'forward' }` (ชนิด `polymer` เพิ่มใน M2 ตอนบทที่ 13 ตาม PLAN §3.4 · M1 ยังไม่มี)
  - `checkBalance(eq: ChemEquation): { balanced: boolean; atomDiff: Record<string, number>; chargeDiff: number; problems: string[] }`
  - `toCe(eq: ChemEquation): string` (สตริงที่ใส่ใน `\ce{}` ได้ เช่น `2H2(g) + O2(g) -> 2H2O(l)`)

- [ ] **Step 1 (research):** อ่าน skill `mattpocock-skills:research` แล้วเปิดอ่านจริงและบันทึกใน `docs/research/elements.md`: (ก) หน้า IUPAC CIAAW standard atomic weights (abridged หรือ conventional) (ข) PubChem Periodic Table (EN, IE₁, EA, ชื่อ, หมู่, คาบ) (ค) NIST CODATA ค่า N_A, R, F (ง) ชื่อธาตุภาษาไทยจากแหล่งที่อ้างอิงได้ (ราชบัณฑิตยสภาหรือ สสวท.) **ถ้าต้องดาวน์โหลดไฟล์ข้อมูล** (เช่น PubChem periodic table JSON) ให้ขออนุญาตเจ้าของงานก่อน โดยบอกชื่อไฟล์ แหล่ง และขนาด · ถ้าหาแหล่งชื่อไทยไม่ได้ ให้แจ้งเจ้าของงานและเว้น `nameTh` ไว้ก่อน
- [ ] **Step 2:** เขียนเทสต์ `data.test.ts`: มี 118 ธาตุ, Z ต่อเนื่อง 1–118, สัญลักษณ์ไม่ซ้ำ · H = 1.008, C = 12.011, O = 15.999, Cl = 35.45, Fe = 55.845 (ใส่ค่าจริงตามที่อ่านจากแหล่งใน Step 1 ถ้าต่างจากนี้ให้ยึดแหล่ง) · ทุกไฟล์ใน `data/` export `SOURCES` ที่มี `accessed` ตรงรูปแบบ `YYYY-MM-DD`
- [ ] **Step 3:** สร้าง `elements.ts` จากข้อมูลที่อ่าน (ถ้าได้รับอนุญาตให้ดาวน์โหลด ให้เขียนสคริปต์แปลงไฟล์ใน `scripts/` และ commit ทั้งสคริปต์และผลลัพธ์) แล้วรันเทสต์ให้ผ่าน
- [ ] **Step 4:** เขียนเทสต์ `formula.test.ts` อย่างน้อย 40 กรณี เช่น `H2O` → {H:2,O:1} · `Fe2(SO4)3` · `[Cu(NH3)4]^2+` (charge +2) · `CuSO4·5H2O` และ `CuSO4*5H2O` · `SO4^2-`, `NH4+`, `e-` · `CH3COOH` → {C:2,H:4,O:2} · **`parses pasted unicode and reports the failing index`**: `H₂O` ได้เหมือน `H2O`, `SO₄²⁻` charge −2, `Xx2` error ที่ index 0, `Fe2(SO4` error ปิดวงเล็บ, `H0` error ตัวห้อย 0, `co2` error ที่แนะนำว่า "หมายถึง CO₂ หรือ Co?" · molarMass(`H2O`) ≈ 18.015
- [ ] **Step 5:** Implement `parse.ts` แบบ recursive descent (tokenize → group → multiplier) แปลงตัวห้อยและตัวยก unicode ก่อน · ข้อความ error เป็นภาษาไทย · แล้วรันให้ผ่าน
- [ ] **Step 6:** เขียนเทสต์ `equation.test.ts`: `2H2 + O2 -> 2H2O` balanced · `H2 + O2 -> H2O` ไม่ balanced (atomDiff O = −1) · ไอออนิกสุทธิ `Ag+ + Cl- -> AgCl` balanced (ประจุ 0 = 0) · `Cu + 2Ag+ -> Cu2+ + 2Ag` balanced · nuclear `U-238 -> Th-234 + alpha` balanced (A และ Z) · organic `CH3COOH + C2H5OH <=> CH3COOC2H5 + H2O` balanced · toCe ของสมการแรก = `2H2(g) + O2(g) -> 2H2O(l)` เมื่อมีสถานะ
- [ ] **Step 7:** Implement `check.ts` และ `toCe.ts` (สำหรับ organic ตรวจด้วย `formula` และตรวจด้วยว่า `parseFormula(display)` ได้ counts เท่ากับ `formula`) แล้วรันให้ผ่าน
- [ ] **Step 8:** gate แล้ว commit `feat(engine): element data, formula parser, equation balance check`

### Task 4: Content schema, taxonomy, validation, codegen ของ content index

**Files:**
- Create: `lib/content/types.ts`, `lib/content/taxonomy.ts`, `lib/content/validate.ts`, `lib/content/registry.ts`, `lib/content/generated/index.ts` (สร้างโดยสคริปต์), `scripts/gen-content-index.ts`, `lib/chemistry-engine/checks.ts`, `tests/content-schema.test.ts`, `tests/fixtures/chapters.ts`

**Interfaces:**
- Consumes: `ChemEquation`, `checkBalance` (Task 3) · `Strand` (Task 2)
- Produces (ต่อจาก `$PHY/lib/content/types.ts` ยกเว้นที่ระบุ):
  - `Grade = 'm4'|'m5'|'m6'` · `Difficulty = 1|2|3`
  - `Source = { kind: 'web'; title; publisher; url; accessed: string; detail?: string } | { kind: 'book'; title; publisher; year?: number; chapterRef: string }`
  - `Block` = ของเว็บฟิสิกส์ + `{ kind: 'equation'; id: string; equation: ChemEquation; caption?: string }` + `{ kind: 'safety'; hazards: GhsCode[]; title?: string; text: string }` โดย `GhsCode = 'GHS01' | … | 'GHS09'` นิยามใน `types.ts` · callout variant เพิ่ม `'supplement'` (ป้าย "เสริม: นอกหลักสูตร")
  - ข้อความในเนื้อหารองรับ `{{eq:<id>}}` ซึ่งอ้างถึง equation block ในบทเดียวกัน
  - `MCQQuestion = QuestionBase & { type: 'mcq'; options: { text: string; correct?: true; whyWrong?: string; value?: number }[]; check?: Check }`
  - `MultiQuestion = QuestionBase & { type: 'multi'; options: { text: string; correct?: true; whyWrong?: string }[] }`
  - `NumericalQuestion` และ `ProblemQuestion` มี `check?: Check` · `ConceptualQuestion` มี `scored: false` (literal type)
  - `Check = { fn: CheckFnName; args: Record<string, number | string> }` · `CHECKS: Record<CheckFnName, (args) => number>` ใน `chemistry-engine/checks.ts` (เริ่มด้วย `molarMass`, `sigfigCount`, `roundSigFigs`, `unitConvert`)
  - `Chapter` = ของเว็บฟิสิกส์ (objectives, learn, formulas, simulators, practice, quiz, applications, importance, funFacts, furtherReading, sources, keywords) โดยใช้ `strand: Strand` ใหม่
  - `validateChapter(c: Chapter, ctx: { simulatorIds: Set<string>; figureIds: Set<string> }): string[]` (คืนรายการ error ภาษาอังกฤษพร้อม path เช่น `m4-01/quiz/q3: mcq must have exactly 1 correct option`)
  - `registry.ts`: `getAllChapters()`, `getChapter(grade, slug)`, `getChapterById(id)`, `getChaptersByGrade(g)`, `chapterHref(c)`, `quizHref(c)`, `getNeighbours(id)`, `getAllFormulas()`, `getChapterOutline(c)` (ชื่อเดียวกับเว็บฟิสิกส์) · เรียก `validateChapter` ทุกบทตอน import ใน production build และ `throw` ถ้ามี error
  - `GRADES`, `STRANDS` (label, labelEn, description, icon text 2 ตัวอักษรสำหรับ ChemTile เช่น `Ps`, `St`, `Qt`, `Rx`, `Io`, `Or`) ใน `taxonomy.ts`

- [ ] **Step 1:** เขียน fixtures ใน `tests/fixtures/chapters.ts` (บทสมมุติที่ถูกต้อง 1 บท และสร้างตัวเสียจากตัวนั้นด้วยการ clone แล้วแก้ทีละจุด) และเทสต์ `validateChapter` ที่ต้องรายงาน error สำหรับ: ไม่มี sources · web source ไม่มี accessed หรือรูปแบบผิด · book source มี "หน้า" หรือ `p.` · MCQ มี correct 0 หรือ 2 ข้อ · ตัวเลือกผิดไม่มี whyWrong · ตัวเลือกซ้ำกัน · MCQ ที่มี `check` แต่ตัวเลือกที่ `value` อยู่ภายใน ±1% ของค่าที่คำนวณได้ ไม่ใช่ตัวที่ correct หรือมีมากกว่า 1 ตัว · multi ไม่มีตัวเลือกผิด · numerical ที่ `check` คำนวณได้ไม่ตรง `answer` (เกิน tolerance) · equation block ไม่ดุล · `{{eq:x}}` อ้าง id ที่ไม่มี · quiz anchor ไม่มีหัวข้อ · simulator หรือ figure ที่อ้างไม่มีใน ctx · id ซ้ำ · องค์ประกอบขั้นต่ำ (objectives ≥ 3, learn ≥ 8, formulas ≥ 1, simulators ≥ 1, practice ≥ 3, quiz ≥ 8 และมีอย่างน้อย 4 ชนิด, applications ≥ 2, importance > 40 ตัวอักษร, funFacts ≥ 1, furtherReading ≥ 1) · บทที่ถูกต้องต้องได้ `[]`
- [ ] **Step 2:** รันให้ fail แล้ว implement `types.ts`, `checks.ts`, `validate.ts` แล้วรันให้ผ่าน
- [ ] **Step 3:** เขียน `scripts/gen-content-index.ts` (สแกน `content/chemistry/m*/*.ts` เรียงตามชื่อไฟล์ แล้วเขียน import แบบ static + `export const allChapters = [...]`) และเทสต์ `generated index lists every content file`
- [ ] **Step 4:** Implement `registry.ts` และ `taxonomy.ts` แล้ว gate และ commit `feat(content): schema, validation, generated chapter index`

### Task 5: Rich text (server-only KaTeX + mhchem) และเทสต์ bundle

**Files:**
- Create: `lib/content/rich-text.ts`, `components/ui/RichText.tsx`, `components/learning/EquationView.tsx`, `scripts/check-bundle.mjs`, `tests/rich-text.test.ts`

**Interfaces:**
- Consumes: `toCe` (Task 3), `Chapter` (Task 4)
- Produces:
  - `RichSegment` (ของเว็บฟิสิกส์ + `{ t: 'chem'; html: string }`)
  - `toRich(text: string, ctx?: { equations: Map<string, ChemEquation> }): RichSegment[]` (รองรับ `$...$`, `\ce{}` ภายใน `$`, `{{eq:id}}`, `**b**`, `*i*`, `` `code` ``, `[t](href)`)
  - `renderMathHtml(latex: string, display?: boolean): string` · `renderEquationHtml(eq: ChemEquation): string`
  - `prepareQuiz(qs: QuizQuestion[])` และ `preparePractice(ps)` แปลงทุกช่องข้อความเป็น segment ก่อนส่งให้ client component (แบบเดียวกับเว็บฟิสิกส์)
  - `<RichText segments={RichSegment[]} />` (client-safe, ไม่ import katex)

- [ ] **Step 1:** ตรวจ path ของ mhchem ใน `node_modules/katex/contrib/mhchem*` และเอกสาร KaTeX 0.19 (skill `source-driven-development`) แล้วบันทึกใน DECISIONS ถ้าต่างจากที่คาด
- [ ] **Step 2:** เขียนเทสต์: `toRich('น้ำคือ $\\ce{H2O}$')` ได้ segment `math` ที่ HTML มี `class="katex"` · `{{eq:e1}}` render เป็น HTML ของสมการ · `{{eq:missing}}` throw · ข้อความที่ไม่มี markup ได้ text segment เดียว
- [ ] **Step 3:** Implement (บรรทัดแรก `import 'server-only'` และ mock `server-only` ใน vitest config) แล้วรันให้ผ่าน
- [ ] **Step 4:** เขียน `scripts/check-bundle.mjs`: อ่านทุกไฟล์ `.next/static/chunks/**/*.js` แล้ว exit 1 ถ้าพบสตริง `katex` หรือ `mhchem` · พิมพ์ขนาดรวมของ JS ที่แต่ละ route โหลด (จาก build manifest) · ผูกเป็น `postbuild`
- [ ] **Step 5:** gate และ commit `feat(content): server-only rich text with mhchem`

### Task 6: Stores — progress และ settings พร้อม migrate

**Files:**
- Create: `lib/progress/store.ts`, `lib/progress/migrate.ts`, `lib/settings/preferences.ts`, `tests/store.test.ts`

**Interfaces:**
- Produces:
  - `Stage = 'learn'|'explore'|'experiment'|'practice'|'quiz'|'review'` · `STAGES` (label ไทย: เรียน สำรวจ ทดลอง ฝึก ทดสอบ ทบทวน)
  - `useProgress` (zustand persist, name `cie:progress`, `version: 1`, `migrate: migrateProgress`) สถานะ `{ chapters: Record<chapterId, { stages: Stage[]; bestScore?: number; lastScore?: number; attempts: number; lastVisited?: string; weakTopics?: string[] }>; recent: string[] }` · action `markStage`, `recordQuiz`, `visit`, `resetChapter`, `resetAll`
  - `migrateProgress(persisted: unknown, fromVersion: number): ProgressData` (รับข้อมูลที่ผิดรูปแบบแล้วคืนค่าเริ่มต้นโดยไม่ throw · ตัด chapterId ที่ไม่มีใน registry ทิ้ง)
  - `preferences.ts`: `ThemeSetting = 'system'|'light'|'dark'` · `MotionSetting = 'system'|'reduce'|'full'` · `DensitySetting = 'normal'|'comfortable'|'large'` · `THEME_BOOTSTRAP_SCRIPT` (inline script ที่ตั้ง `data-theme`, `data-motion`, `data-density` บน `<html>` ก่อน paint และอยู่ใน try/catch) · `readPreferences()`, `writePreferences()`, `resolveTheme()`, `prefersReducedMotion(): boolean`

- [ ] **Step 1:** เขียนเทสต์: markStage แล้ว stage อยู่ใน state · recordQuiz เก็บ bestScore สูงสุด · resetAll ล้างหมด · `migrateProgress({ chapters: { 'm4-01': {...}, 'gone-99': {...} } }, 1)` ตัด `gone-99` ทิ้ง · **`survives corrupt or unavailable storage`**: `migrateProgress('garbage', 1)`, `migrateProgress(null, 1)` และ `migrateProgress({...}, 99)` คืนค่าเริ่มต้น · ถ้า `localStorage.setItem` throw ทุกครั้ง (stub) action ต้องยังอัปเดต state ในหน่วยความจำได้
- [ ] **Step 2:** รันให้ fail แล้ว implement (ใช้ `createJSONStorage` ที่ห่อด้วย try/catch) แล้วรันให้ผ่าน
- [ ] **Step 3:** gate และ commit `feat(state): versioned progress and settings stores`

### Task 7: Quiz grading และ search

**Files:**
- Create: `lib/quiz-engine/grading.ts`, `lib/search/tokenize.ts`, `lib/search/index.ts`, `tests/grading.test.ts`, `tests/search.test.ts`

**Interfaces:**
- Consumes: `QuizQuestion` (Task 4), registry (Task 4)
- Produces:
  - `Answer` (แบบเดียวกับเว็บฟิสิกส์ แต่ `mcq` และ `multi` ใช้ index ของ options) · `gradeQuestion(q, a): GradedQuestion` · `gradeQuiz(qs, answers): QuizResult` · `PASS_MARK = 60` · `buildReviewPlan(result, chapter)`
  - ข้อ `conceptual` ไม่นับรวมทั้งในตัวตั้งและตัวหารของคะแนน (`QuizResult.selfAssessed` เก็บแยก)
  - `tokenizeThai(text: string): string[]` (ใช้ `Intl.Segmenter('th',{granularity:'word'})` เก็บเฉพาะ `isWordLike` · lowercase · ตัดวรรณยุกต์ซ้ำ)
  - `SearchEntry { id; kind: 'chapter'|'section'|'formula'|'simulator'|'quiz'|'element'|'data'; title; detail; href; tokens: string[]; text: string }`
  - `buildSearchIndex(): SearchEntry[]` · `searchEntries(index, q, limit = 30): SearchEntry[]` (คะแนน: token ตรงทั้งคำ > prefix ของ token > substring ของ `text` ที่ normalize แล้ว · title มีน้ำหนัก ×3)
  - route handler `app/search-index.json/route.ts` แบบ `export const dynamic = 'force-static'`

- [ ] **Step 1:** เขียนเทสต์ grading: perfect attempt ได้ 100 · ข้อเปล่าได้ 0 · conceptual ไม่เปลี่ยน percent · numerical ภายใน tolerance ถูก นอก tolerance ผิด · problem ได้คะแนนตามสัดส่วนขั้นที่ถูก
- [ ] **Step 2:** Implement grading แล้วรันให้ผ่าน
- [ ] **Step 3:** เขียนเทสต์ search ด้วยบทสมมุติจาก fixtures: query ว่างได้ `[]` · **`finds Thai words inside compounds`**: "ไทเทรต" เจอ "การไทเทรต", "ปลอดภัย" เจอ "ความปลอดภัยในปฏิบัติการ" · ค้นสัญลักษณ์ "Fe" เจอธาตุเหล็ก · ทุก href เริ่มด้วย `/`
- [ ] **Step 4:** Implement แล้วรันให้ผ่าน · gate และ commit `feat: quiz grading and Thai-aware search`

### Task 8: UI foundation — layout, ธีม, design system

**Files:**
- Create: `app/layout.tsx`, `app/globals.css`, `styles/motion.css`, `components/theme/*`, `components/layout/*`, `components/ui/*`, `app/icon.svg`, `app/not-found.tsx`, `app/error.tsx`
- อ่าน skill `impeccable:impeccable` ก่อนเริ่ม task นี้ และทำตามขั้นตอนของ skill ในส่วนที่ไม่ขัดกับ PLAN

**Interfaces:**
- Consumes: tokens CSS (Task 2), preferences (Task 6)
- Produces: `<Button variant="primary|secondary|ghost" size="md|lg">`, `<Card>`, `<Badge tone>`, `<Callout variant>`, `<Tabs>`, `<Slider>` (input range + ปุ่ม −/+ + ช่องตัวเลข, รองรับลูกศร PageUp/PageDown Home/End), `<ChemTile number symbol label strand size>`, `<Icon name>` (SVG inline ชุดเล็ก) · `SiteHeader` (โลโก้, ลิงก์ บทเรียน เครื่องจำลอง แบบทดสอบ สูตร ตารางธาตุ, ค้นหา, ปุ่มธีม, เมนูมือถือที่ trap focus และปิดด้วย Esc) · `SiteFooter` ("จัดทำโดย Narawit Luekhajon", ลิงก์ about, เว็บพี่น้อง Physics is Easy)

- [ ] **Step 1:** Port `ThemeProvider`, `ThemeToggle`, `SiteHeader`, `SiteFooter`, ชุด `ui/*` และ `motion.css` จาก `$PHY` แล้วเปลี่ยนเป็น token ใหม่ ภาษาของเว็บเคมี และ prefix `cie-` · layout ใส่ `THEME_BOOTSTRAP_SCRIPT` ใน `<head>` · ฟอนต์ IBM Plex Sans Thai (`subsets: ['thai','latin']`, weight 400/500/600/700, `display: 'swap'`) · **ไม่** import KaTeX CSS ใน root layout (import ใน layout ของ lessons, quiz และ formulas แทน)
- [ ] **Step 2:** `globals.css` ใช้ `@import 'tailwindcss'` + `theme.generated.css` + `motion.css` และ `@theme inline` ที่ map token เป็น utility เหมือนเว็บฟิสิกส์
- [ ] **Step 3:** หน้า 404 (ไทย มีลิงก์กลับหน้าแรกและค้นหา) และ `error.tsx`
- [ ] **Step 4:** รัน `npm run dev` แล้วเปิดดูด้วย built-in browser ทั้งสองธีมที่ 360/768/1280 px (skill `run`) · ตรวจว่าเปลี่ยนธีมแล้วรีโหลดไม่แวบ · ใช้ Tab เดินได้ครบและมี focus ring
- [ ] **Step 5:** gate + `npm run build` แล้ว commit `feat(ui): layout, theme switching, design system primitives`

### Task 9: หน้าบทเรียน (learning flow)

**Files:**
- Create: `components/learning/{BlockRenderer,StageNav,PracticeList,ReviewSection,SafetyBox,FormulaCard}.tsx`, `components/quiz/{QuestionCard,QuizRunner}.tsx`, `components/chem/GhsIcon.tsx`, `lib/chemistry-engine/data/ghs.ts`, `app/lessons/layout.tsx`, `app/lessons/page.tsx`, `app/lessons/[grade]/page.tsx`, `app/lessons/[grade]/[chapter]/page.tsx`

**Interfaces:**
- Consumes: registry (Task 4), rich text (Task 5), stores (Task 6), grading (Task 7), ui (Task 8)
- Produces:
  - หน้าบทเรียนมี section id: `learn`, `explore`, `experiment`, `practice`, `quiz`, `review` ตามลำดับ (StageNav แบบ sticky ใช้ IntersectionObserver)
  - `GHS: Record<GhsCode, { nameTh: string; meaningTh: string; source: DataSource }>` (ข้อมูลจาก UN GHS หรือ OSHA ที่เปิดอ่านจริง) · `<GhsIcon code>` วาด SVG เอง (กรอบสี่เหลี่ยมขนมเปียกปูนขอบแดง) และมี `<title>` ภาษาไทย
  - `QuizRunner` แสดงผล: ✓/✗ + ข้อความ + คำอธิบาย + ลิงก์ `#anchor` กลับไปหัวข้อ · ข้อ conceptual แสดงคำตอบตัวอย่าง แล้วให้ผู้เรียนเลือก "ตรงกับคำตอบตัวอย่าง / ตรงบางส่วน / ยังไม่ตรง" พร้อมข้อความ "ไม่นับคะแนน"

- [ ] **Step 1:** Port component จาก `$PHY` แล้วเพิ่ม renderer ของ block `equation`, `safety` และ callout `supplement`
- [ ] **Step 2:** ทำหน้า `/lessons`, `/lessons/[grade]` และ `/lessons/[grade]/[chapter]` ด้วย `generateStaticParams` จาก registry และ `generateMetadata`
- [ ] **Step 3:** ใช้บทสมมุติจาก fixtures ระหว่างพัฒนา (โหลดผ่าน env `CIE_FIXTURES=1` เท่านั้น ห้ามติดไปใน production) แล้วเปิดดูในเบราว์เซอร์ว่า block ทุกชนิด render ได้
- [ ] **Step 4:** gate แล้ว commit `feat(lessons): chapter pages with six-stage flow`

### Task 10: Simulator framework และหน้ารวมเครื่องจำลอง

**Files:**
- Create: `lib/simulators/{types,registry,useSimParams,draw}.ts`, `components/simulators/{SimulatorShell,Controls,SimCanvas,LiveSummary,SimulatorEmbed,loader}.tsx`, `app/simulator/page.tsx`, `app/simulator/[id]/page.tsx`, `tests/simulators.test.ts`

**Interfaces:**
- Produces:
  - `ParamSpec`, `Preset`, `Readout`, `SimulatorMeta` ตามเว็บฟิสิกส์ แต่ `strand: Strand` และเพิ่ม `tryThis: string[]` (≥ 1) กับ `supplement?: string[]` (ส่วนที่เกินหลักสูตร)
  - `SIMULATORS: SimulatorMeta[]` · `getSimulator(id)`, `getSimulatorsByChapter(chapterId)`, `getAllSimulators()`
  - `<SimulatorShell meta params presets readouts summary={string} onReset>` โดย `summary` เป็น prop บังคับ แล้วส่งต่อให้ `<LiveSummary text>` (`aria-live="polite"`, debounce 400 ms)
  - `<SimCanvas draw={(env: FrameEnv) => void} animate={boolean} ariaLabel={string} resetKey>` ซึ่งหยุด rAF เมื่อ `document.hidden`, เมื่อออกนอกจอ (IntersectionObserver) และเมื่อ reduced motion (ทั้ง media query และ `data-motion="reduce"`) โดยวาดเฟรมเดียวเป็นภาพนิ่ง
  - `loader.tsx`: `next/dynamic` ต่อ simulator id (ไม่ใช้ `ssr: false` ถ้าไม่จำเป็น) · simulator แต่ละตัวโหลดเฉพาะหน้าที่ใช้
- แก้ปัญหา D-007 ของเว็บฟิสิกส์ (ที่ต้องลดกฎ react-hooks): เก็บค่า params ล่าสุดไว้ใน ref ผ่าน `useEffect` (ไม่เขียน ref ระหว่าง render) และ `draw` อ่านจาก ref นั้น

- [ ] **Step 1:** เขียนเทสต์ registry: ทุก simulator มี chapterId ที่มีอยู่จริง, `tryThis.length ≥ 1`, id ไม่ซ้ำ และมี component ใน loader · ทุกบทที่อ้าง simulator ต้องมีใน registry
- [ ] **Step 2:** เขียนเทสต์ (jsdom เฉพาะไฟล์นี้) **`pauses when reduced motion or hidden`**: render `SimCanvas` ที่ `animate` แล้วนับจำนวนครั้งที่เรียก `draw` · เมื่อ `data-motion="reduce"` เรียกไม่เกิน 1 ครั้ง · เมื่อ `document.hidden = true` (ยิง `visibilitychange`) ต้องหยุดเรียกเพิ่ม (ใช้ fake timers + stub rAF)
- [ ] **Step 3:** Port และปรับ component แล้วรันเทสต์ให้ผ่าน · ESLint ต้องผ่านโดยไม่ลดกฎใด
- [ ] **Step 4:** หน้า `/simulator` (กรองตามบทและหมวด) และ `/simulator/[id]` แล้ว gate และ commit `feat(sim): accessible simulator framework`

### Task 11: ข้อมูลธาตุบนเว็บ — /periodic-table และ /data

**Files:**
- Create: `components/chem/{PeriodicGrid,ElementDetail}.tsx`, `app/periodic-table/page.tsx`, `app/periodic-table/PeriodicTableClient.tsx`, `app/data/page.tsx`, `tests/periodic.test.ts`

**Interfaces:**
- Consumes: `ELEMENTS`, `CONSTANTS`, `SOURCES` (Task 3)
- Produces: `elementGridPosition(z: number): { row: number; col: number }` (แถว 1–7 + แถวแลนทาไนด์/แอกทิไนด์ 9–10) · `<PeriodicGrid mode="category"|"electronegativity"|"ionization"|"affinity" showValues onSelect>`

- [ ] **Step 1:** เขียนเทสต์ตำแหน่ง: H (1,1), He (1,18), Na (3,1), Fe (4,8), La (6,3), Ce (9,4), Lu (9,17), Th (10,4)
- [ ] **Step 2:** Implement แล้วรันให้ผ่าน
- [ ] **Step 3:** หน้า `/periodic-table`: grid เป็น `role="grid"` เดินด้วยลูกศรได้ · แต่ละช่องมีสัญลักษณ์ เลขอะตอม และตัวย่อหมวด (ไม่ใช้สีอย่างเดียว) · โหมดแผนที่สีมี legend ตัวเลขและปุ่ม "แสดงตัวเลข" · กดแล้วเปิดแผง `ElementDetail` · ธาตุที่ไม่มีข้อมูลแสดง "ไม่มีข้อมูล" · บนจอ 360 px ให้ grid scroll แนวนอนในกล่องของตัวเอง · ท้ายหน้าแสดงแหล่งข้อมูลจาก `SOURCES`
- [ ] **Step 4:** หน้า `/data`: ตารางค่าคงตัว (ค่าตามหลักสูตรคู่กับค่า CODATA) และตารางมวลอะตอม · ใต้ทุกตารางมีแหล่งอ้างอิงและวันที่เข้าถึง (ตาราง E°, Ka/Kb และ K_b/K_f ของตัวทำละลายจะเพิ่มพร้อมบทที่ 5, 10 และ 11)
- [ ] **Step 5:** gate แล้ว commit `feat: periodic table and reference data pages`

### Task 12: หน้ารวมที่เหลือ

**Files:**
- Create: `app/page.tsx`, `app/quiz/page.tsx`, `app/quiz/[chapter]/page.tsx`, `app/formulas/page.tsx`, `app/search/{page,SearchClient}.tsx`, `app/progress/{page,ProgressClient}.tsx`, `app/settings/{page,SettingsClient}.tsx`, `app/about/page.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/search-index.json/route.ts`

**Interfaces:**
- Consumes: ทุก task ก่อนหน้า

- [ ] **Step 1:** หน้าแรก: ชื่อเว็บ "Chemistry is Easy" + ประโยคแนะนำ · ทางเข้า ม.4, ม.5, ม.6 · แถบ pH 0–14 ที่มีตัวเลขกำกับ · เครื่องจำลองเด่น · "เรียนต่อจากที่ค้างไว้" (client island อ่าน `recent`)
- [ ] **Step 2:** `/quiz` และ `/quiz/[chapter]` · `/formulas` (จัดกลุ่มตามบท แสดงตัวแปร ความหมาย และหน่วย) · `/search` (โหลด `/search-index.json` แบบ lazy, ช่องค้นหาที่ debounce, ผลแยกตามชนิด, `aria-live` บอกจำนวนผลลัพธ์)
- [ ] **Step 3:** `/progress` (บทที่เรียนแล้ว คะแนนดีที่สุด หัวข้อที่ควรทบทวน และหมายเหตุว่าข้อมูลเก็บในเครื่องนี้เท่านั้น) · `/settings` (ธีม, motion, ขนาดตัวอักษร, ปุ่มล้างข้อมูลพร้อม dialog ยืนยันที่ trap focus)
- [ ] **Step 4:** `/about`: เกี่ยวกับเว็บ · "จัดทำโดย Narawit Luekhajon" · "© 2026 Narawit Luekhajon สงวนลิขสิทธิ์ทั้งโค้ดและเนื้อหา" · license ของไลบรารีและฟอนต์ (Next.js MIT, React MIT, KaTeX MIT, Zustand MIT, Tailwind MIT, IBM Plex Sans Thai SIL OFL 1.1 ตรวจจาก `node_modules/*/package.json` และหน้าฟอนต์จริง) · ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
- [ ] **Step 5:** `sitemap.ts` สร้างจาก registry (บท แบบทดสอบ เครื่องจำลอง และหน้าคงที่) · `robots.ts`
- [ ] **Step 6:** gate + `npm run build` + `npm run check:bundle` · Expected: ไม่พบ katex ใน client chunk แล้วบันทึกขนาด JS ของแต่ละหน้าลง STATUS · commit `feat: home, quiz, formulas, search, progress, settings, about`

### Task 13: Engine บทที่ 1 — เลขนัยสำคัญ และการอ่านค่าเครื่องมือ

**Files:**
- Create: `lib/chemistry-engine/sigfig.ts`, `lib/chemistry-engine/measurement.ts`, `lib/chemistry-engine/data/instruments.ts`, `tests/engine/sigfig.test.ts`, `tests/engine/measurement.test.ts`, `docs/research/ch01.md`

**Interfaces:**
- Produces:
  - `countSigFigs(s: string): { count: number; ambiguous: boolean } | { error: string }` (รับ `0.00520`, `1.20e3`, `1.20×10^3`, `1500`, `1500.`)
  - `roundToSigFigs(x: number, n: number): string` (คงศูนย์ท้าย เช่น `roundToSigFigs(2.5, 3)` = `"2.50"`)
  - `combine(op: '+'|'-'|'×'|'÷', a: string, b: string): { value: string; rule: 'decimal-places' | 'sig-figs'; explanationTh: string }`
  - `Instrument = { id; nameTh; kind: 'buret'|'pipet'|'cylinder'|'beaker'|'balance'|'flask'; capacity: number; unit: 'cm³'|'g'; resolution: number; source: DataSource }`
  - `readInstrument(inst: Instrument, trueValue: number): { reading: string; uncertainty: string }` (บันทึกถึงตำแหน่งที่ประมาณได้ 1 ตำแหน่งเลยขีดที่ละเอียดที่สุด สำหรับอุปกรณ์แบบมีขีด และตามความละเอียดของจอสำหรับเครื่องชั่งดิจิทัล)

- [ ] **Step 1 (research):** อ่านและบันทึกใน `docs/research/ch01.md` จากแหล่งที่เปิดได้จริง: กฎเลขนัยสำคัญ (LibreTexts) · หน่วย SI และคำอุปสรรค (BIPM SI Brochure) · ความละเอียดและความคลาดเคลื่อนที่ยอมรับของบิวเรต ปิเปต และขวดวัดปริมาตร (มาตรฐานหรือแหล่งที่อ้างอิงมาตรฐาน) · GHS pictograms (UN GHS หรือ OSHA) · ข้อปฏิบัติความปลอดภัยในห้องปฏิบัติการ (ACS หรือ OSHA หรือเอกสารภาษาไทยของหน่วยงานรัฐที่เปิดได้) · ถ้าข้อมูลส่วนใดหาแหล่งที่ตรวจได้ไม่เจอ ให้แจ้งเจ้าของงาน
- [ ] **Step 2:** เขียนเทสต์: `0.00520` → 3 · `1500` → `{count: 2, ambiguous: true}` · `1500.` → 4 · `1.20e3` → 3 · `"abc"` → error · `roundToSigFigs(0.0012345, 3)` = `"0.00123"` · `combine('+','12.11','0.3')` = `"12.4"` (decimal-places) · `combine('×','2.0','3.14159')` = `"6.3"` (sig-figs) · `readInstrument(cylinder 10 cm³ ขีดละ 0.2, 7.43)` ได้ `"7.4"` และ `±0.1`
- [ ] **Step 3:** Implement แล้วรันให้ผ่าน · gate และ commit `feat(engine): significant figures and instrument readings`

### Task 14: เครื่องจำลอง `measurement-lab`

**Files:**
- Create: `components/simulators/labs/MeasurementLab.tsx`, `lib/simulators/registry.ts` (เพิ่ม meta), `tests/simulators/measurement-lab.test.ts`

**Interfaces:**
- Consumes: `SimulatorShell`, `SimCanvas` (Task 10) · `readInstrument`, `countSigFigs`, `combine` (Task 13)
- Produces: meta `{ id: 'measurement-lab', chapterId: 'm4-01', strand: 'practice' }` · ฟังก์ชันสร้างข้อความสรุป `measurementSummary(state): string` (export เพื่อเทสต์)

- [ ] **Step 1:** เขียนเทสต์ `measurementSummary`: ระบุชื่ออุปกรณ์ ค่าที่อ่าน จำนวนเลขนัยสำคัญ และความไม่แน่นอนเป็นประโยคภาษาไทย เช่น "กระบอกตวง 10 cm³ อ่านได้ 7.4 cm³ (เลขนัยสำคัญ 2 ตัว) ความไม่แน่นอน ±0.1 cm³"
- [ ] **Step 2:** Implement 3 แท็บ: (1) **อ่านค่า:** เลือกอุปกรณ์ ปรับปริมาณจริง แล้ววาดขีดและส่วนโค้งของของเหลวแบบ 2D ให้ผู้ใช้พิมพ์ค่าที่อ่านได้แล้วตรวจ (2) **เลือกอุปกรณ์:** โจทย์ "ต้องการวัด 25.00 cm³" ให้เลือกอุปกรณ์ แล้วบอกเหตุผลจากความละเอียด (3) **คำนวณ:** ใส่ตัวเลข 2 ตัวกับตัวดำเนินการ แล้วแสดงผลตามกฎพร้อมคำอธิบาย · preset อย่างน้อย 3 แบบ · ใช้คีย์บอร์ดได้ครบ · ภาพมี `aria-label` และมี LiveSummary
- [ ] **Step 3:** เปิดดูในเบราว์เซอร์ทั้งสองธีมที่ 360 px และ 1280 px และลองใช้ด้วยคีย์บอร์ดอย่างเดียว
- [ ] **Step 4:** gate แล้ว commit `feat(sim): measurement-lab`

### Task 15: เนื้อหาบทที่ 1

**Files:**
- Create: `content/chemistry/m4/01-lab-safety.ts`, `components/figures/*` (SVG ที่บทนี้ใช้), `tests/content.test.ts`
- Modify: `docs/STATUS.md`

**Interfaces:**
- Consumes: schema (Task 4), GHS (Task 9), engine checks (Task 13)
- Produces: `chapter` ที่มี `id: 'm4-01'`, `grade: 'm4'`, `number: 1`, `slug: 'lab-safety'`, `title: 'ความปลอดภัยและทักษะในปฏิบัติการเคมี'`, `titleEn: 'Laboratory Safety and Skills'`, `strand: 'practice'`, `simulators: ['measurement-lab']`

- [ ] **Step 1:** เขียน `tests/content.test.ts` ที่รัน `validateChapter` กับทุกบทจริงใน registry และต้องได้ `[]` · registry มีบทเลขไม่ซ้ำ · มีชนิดข้อสอบรวมอย่างน้อย 5 จาก 6 ชนิดทั้งเว็บ (ตอนนี้มีบทเดียว จึงใช้กับบทนี้)
- [ ] **Step 2:** เขียนเนื้อหาให้ครอบคลุมหัวข้อใน `docs/CURRICULUM.md` แถวบทที่ 1 **โดยเขียนใหม่ทั้งหมด** · ครบ 10 องค์ประกอบ · ทุกครั้งที่พูดถึงสารอันตรายใช้ block `safety` · สูตรเลขนัยสำคัญและแฟกเตอร์เปลี่ยนหน่วยมีตัวแปรและหน่วยครบ · ตัวอย่างพร้อมวิธีทำ · กล่องจุดที่มักเข้าใจผิด (เช่น ความเที่ยงกับความแม่น) · แผนภาพ SVG อย่างน้อย 1 ภาพ · โจทย์ฝึก ≥ 4 ข้อ พร้อมเฉลยทีละขั้น · แบบทดสอบ ≥ 10 ข้อ ใช้ ≥ 5 ชนิด และข้อตัวเลขใช้ `check` · sources มาจาก `docs/research/ch01.md` เท่านั้น
- [ ] **Step 3:** รัน `npm test` · Expected: `content.test.ts` ผ่าน
- [ ] **Step 4:** เขียน `scripts/check-links.mjs` (ดึงทุก `url` จาก sources ของทุกบทและ `SOURCES` ใน `data/` แล้วยิง GET พร้อม timeout 15 วินาที รายงาน URL ที่ไม่ได้ 2xx/3xx และ exit 1) แล้วรัน `npm run check:links` · Expected: ทุกลิงก์ใช้ได้
- [ ] **Step 5:** ไล่ตรวจทุกตัวเลขและข้อเท็จจริงในบทกับแหล่งใน `docs/research/ch01.md` อีกรอบ (PLAN §10 "ด้วยมือ") แล้วบันทึกผลใน STATUS ว่าตรวจข้อไหนกับแหล่งไหน
- [ ] **Step 6:** gate + build แล้ว commit `content: chapter 1 lab safety and skills`

### Task 16: Playwright, a11y, code review, ปิด M1b

**Files:**
- Create: `playwright.config.ts` (ถ้ายังไม่มี), `tests/e2e/routes.spec.ts`, `tests/e2e/a11y.spec.ts`
- Modify: `docs/STATUS.md`, `docs/PLAN.md` §5b (ผลการวัด)

- [ ] **Step 1:** ถ้าต้องดาวน์โหลด browser ของ Playwright (`npx playwright install chromium`, ราว 150 MB) ให้ขออนุญาตเจ้าของงานก่อน · ถ้าไม่ได้รับอนุญาต ให้ใช้ Chrome หรือ Edge ที่ติดตั้งอยู่ผ่าน `channel`
- [ ] **Step 2:** เขียน `routes.spec.ts`: ทุก route ใน sitemap ตอบ 200 และมี `<h1>` · `/ไม่มีหน้านี้` ได้ 404 ภาษาไทย · **`no horizontal overflow at 360px`** (`document.documentElement.scrollWidth <= 360` บนทุก route) · ค้นหา "ปลอดภัย" ในหน้า `/search` แล้วเจอบทที่ 1 · ทำแบบทดสอบบทที่ 1 ให้ถูกหมดแล้ว `/progress` แสดงคะแนน 100
- [ ] **Step 3:** เขียน `a11y.spec.ts`: ใช้ Tab เดินถึงทุกตัวควบคุมของ `measurement-lab` · เปลี่ยนค่า slider ด้วยลูกศรแล้วข้อความใน `aria-live` เปลี่ยน · ทุก `img`/`svg` ที่สื่อความหมายมีชื่อที่เข้าถึงได้
- [ ] **Step 4:** รัน `npm run build && npx playwright test` · Expected: ผ่านทั้งหมด
- [ ] **Step 5:** อ่าน skill `design:accessibility-review` แล้วตรวจหน้าแรก หน้าบทที่ 1 และ `measurement-lab` บันทึกผลและแก้จุดที่ไม่ผ่าน
- [ ] **Step 6:** อ่าน skill `superpowers:requesting-code-review` แล้วส่ง reviewer (Opus) ตรวจทั้ง branch เทียบกับ PLAN และแผนนี้ · แก้ข้อที่ยืนยันแล้วว่าถูกต้อง (skill `superpowers:receiving-code-review`)
- [ ] **Step 7:** อ่าน skill `superpowers:verification-before-completion` · รัน gate ทั้งหมด (`typecheck`, `test`, `lint`, `build`, `check:bundle`, `test:e2e`) และ `check:links` · บันทึกผลจริง (จำนวนหน้า จำนวนเทสต์ ขนาด JS) ลง STATUS และ PLAN §5b
- [ ] **Step 8:** ถ่ายรูปหน้าจอ (หน้าแรก บทที่ 1 measurement-lab แบบทดสอบ) ไว้ใน `docs/screenshots/` สำหรับ README ภายหลัง
- [ ] **Step 9:** commit `test: e2e smoke and a11y; close M1b` แล้ว **หยุดให้เจ้าของงานดู** (ไม่ push)
