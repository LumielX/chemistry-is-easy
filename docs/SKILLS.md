# SKILLS.md — Skill ที่ใช้ในโปรเจกต์นี้

ไล่ดูเมื่อ 2026-12-01 จากรายการ Skill ในเครื่อง (`~/.claude/skills` และ `~/.claude/plugins/cache`, SKILL.md 120 ไฟล์) และจากรายการที่ Claude Code แสดงในช่วงเริ่ม session

**กฎ (ตามพรอมต์ §0.2):**
- ใช้เฉพาะตัวที่ช่วยงานจริง ถ้าหลายตัวทำเรื่องเดียวกัน เลือกตัวเดียว
- อ่าน `SKILL.md` ให้ครบก่อนใช้ทุกครั้ง
- ถ้าขั้นตอนของ Skill ขัดกับพรอมต์ ให้ยึดพรอมต์ เช่น ตำแหน่งไฟล์ (`docs/PLAN.md` แทน `docs/superpowers/specs/…`) จุดหยุดให้เจ้าของงานดู และห้าม push หรือ deploy เอง
- ห้ามติดตั้ง Skill, plugin หรือ MCP เพิ่มเอง

## ใช้

| Skill | ช่วงงาน | เหตุผล | อ่าน SKILL.md แล้ว |
| --- | --- | --- | --- |
| `superpowers:brainstorming` | M0 วางแผน | ทำความเข้าใจความต้องการ เสนอทางเลือก และให้ reviewer ตรวจแผนก่อนลงมือ | ✅ 2026-12-01 |
| `superpowers:writing-plans` | ต้น M1 | แปลง PLAN ที่อนุมัติแล้วเป็นแผน implementation ทีละงาน | ใช้ตอนเริ่ม M1 |
| `source-driven-development` | ต้น M1 และทุกครั้งที่ใช้ API ใหม่ | ยืนยัน API ของ Next 16.4, Tailwind 4.3 และ KaTeX/mhchem จากเอกสารทางการ ไม่เขียนจากความจำ | ใช้ตอนเริ่ม M1 |
| `mattpocock-skills:research` | ก่อนเขียนเนื้อหาแต่ละบท | ค้นแหล่งหลัก (IUPAC, NIST, PubChem, LibreTexts) แล้วบันทึกผลเป็นไฟล์ในโปรเจกต์ ตรงกับกฎ "อ้างได้เฉพาะหน้าที่เปิดอ่านแล้ว" | ใช้ตอนเริ่มบทแรก |
| `superpowers:test-driven-development` | chemistry-engine, parser, balancer, namer, grading, store | engine คือหัวใจของความถูกต้อง ต้องเขียนเทสต์ที่ fail ก่อน | ใช้ตอนเริ่ม M1 |
| `superpowers:executing-plans` | M1–M3 | ทำตามแผนใน session นี้ มีจุดหยุดให้ตรวจ | ใช้ตอนเริ่ม M1 |
| `impeccable:impeccable` | ธีม, design system, หน้าแรก, ขัดเกลา UI | ครบที่สุดในกลุ่มงานออกแบบ UI ทั้ง shape, critique, audit และ polish | ใช้ตอนทำ UI |
| `dataviz` | กราฟในเครื่องจำลอง (ไทเทรต, ความเข้มข้น–เวลา, half-life) | กติกาการเลือกสีของเส้นกราฟและรูปแบบ mark ที่อ่านได้ทั้ง light/dark | ใช้ตอนทำเครื่องจำลองที่มีกราฟ |
| `design:accessibility-review` | M1b และ M3 | ตรวจ WCAG AA แบบเป็นระบบ ซึ่งเป็นงานคนละแบบกับการออกแบบ | ใช้ตอนตรวจ |
| `performance-optimization` | M3, M5 | Lighthouse บนมือถือ ≥ 90, FCP < 2s และงบขนาด JS | ใช้ตอนวัด |
| `superpowers:systematic-debugging` | เมื่อเทสต์หรือ build fail | หาต้นเหตุก่อนแก้ | ใช้เมื่อเจอปัญหา |
| `superpowers:requesting-code-review` | ปลาย M1b และทุก 3–4 บท | ให้ reviewer ตรวจก่อนถึงจุดหยุด | ใช้ตอน checkpoint |
| `superpowers:verification-before-completion` | ทุกครั้งก่อนบอกว่าเสร็จ | ต้องรันคำสั่งตรวจและเห็นผลจริงก่อน | ใช้ตลอด |
| `mattpocock-skills:writing-for-agents` | เขียน `CLAUDE.md` | เขียนให้ session ถัดไปอ่านแล้วทำต่อได้ ไม่เกิน ~50 บรรทัด | ใช้ตอนเริ่ม M1 |
| `git-workflow-and-versioning` | ทุก commit | commit เป็นช่วงที่ทำงานได้ ข้อความชัด | ใช้ตอนเริ่ม M1 |
| `shipping-and-launch` | M4 | checklist ก่อน deploy | ใช้ตอน M4 |
| `anthropic-skills:built-in-browser` | ค้นแหล่งอ้างอิง ถ่ายรูปหน้าจอ ตรวจหน้าเว็บ | วิธีใช้ browser ในแอป | ✅ 2026-12-01 (อ่านหลังใช้ไปแล้ว 1 ครั้ง ตอนเปิดหน้า Project 14 ของ สสวท.) |

## ซ้ำกัน: เลือกตัวเดียว

| เรื่อง | เลือก | ไม่เลือก | เหตุผล |
| --- | --- | --- | --- |
| TDD | `superpowers:test-driven-development` | `test-driven-development`, `mattpocock-skills:tdd` | ใช้ชุด superpowers ทั้ง flow ให้ต่อเนื่องกัน |
| ออกแบบ UI | `impeccable:impeccable` | `frontend-ui-engineering`, `ui-ux-pro-max`, `design:design-system`, `design:design-critique` | ครอบคลุมตั้งแต่กำหนดทิศทางจนถึง polish ในตัวเดียว |
| ตรวจโค้ด | `superpowers:requesting-code-review` | `code-review-and-quality`, `engineering:code-review`, `mattpocock-skills:code-review`, `ponytail-review`, `caveman-review`, `/code-review` | ต่อกับ flow ของ superpowers |
| ดีบัก | `superpowers:systematic-debugging` | `debugging-and-error-recovery`, `mattpocock-skills:diagnosing-bugs`, `investigate-first`, `engineering:debug` | เหตุผลเดียวกัน |
| ตรวจก่อนบอกว่าเสร็จ | `superpowers:verification-before-completion` | `verify-and-stop` | เหตุผลเดียวกัน |
| ทำตามแผน | `superpowers:executing-plans` | `superpowers:subagent-driven-development`, `mattpocock-skills:implement` | เนื้อหาต้องสอดคล้องกันทั้ง 14 บท จึงทำเองตามลำดับดีกว่าแตกงานให้ subagent หลายตัว (ใช้ subagent รุ่น Opus เฉพาะตอน review) |
| วางแผนงาน | `superpowers:writing-plans` | `planning-and-task-breakdown`, `spec-driven-development`, `engineering:system-design` | ต่อจาก brainstorming โดยตรง |
| ค้นแหล่งข้อมูล | `mattpocock-skills:research` | `anthropic-skills:deep-research` | บันทึกผลเป็นไฟล์ในโปรเจกต์ ทำให้ตรวจย้อนได้ |
| เตรียม deploy | `shipping-and-launch` | `engineering:deploy-checklist`, `ci-cd-and-automation` | เว็บ static บน Vercel ฟรีไม่ต้องมี pipeline เพิ่ม |
| คำสั่ง git | `git-workflow-and-versioning` | `caveman-commit`, `mattpocock-skills:pr` | ยังไม่เปิด PR (ห้าม push เอง) |
| CLAUDE.md | `mattpocock-skills:writing-for-agents` | `context-engineering`, `caveman-compress`, `init` | ตรงกับงานเขียน CLAUDE.md ที่สุด |

## ไม่ใช้

| Skill | เหตุผล |
| --- | --- |
| `caveman*`, `ponytail*`, `cavecrew` | เป็นโหมดตอบสั้นหรือวัดค่าใช้จ่าย ไม่ช่วยคุณภาพงาน |
| `10x-Team:*` | เป็นบทบาททีม (CTO, SRE …) ซ้ำกับ skill ที่เลือกแล้ว |
| `engineering:*` อื่น ๆ (incident-response, standup, tech-debt, testing-strategy, architecture, documentation) | ไม่มี production incident หรือทีม · กลยุทธ์เทสต์และสถาปัตยกรรมอยู่ใน PLAN แล้ว |
| `design:user-research`, `design:research-synthesis`, `design:ux-copy`, `design:design-handoff` | ไม่มีข้อมูลผู้ใช้จริงหรือทีมรับ handoff · ข้อความภาษาไทยเขียนตามแนวเว็บฟิสิกส์ |
| `idea-refine`, `interview-me`, `mattpocock-skills:grilling`, `mattpocock-skills:grill-*` | ความต้องการชัดจากพรอมต์แล้ว |
| `api-and-interface-design`, `mattpocock-skills:codebase-design`, `mattpocock-skills:domain-modeling` | schema ตามแบบเว็บฟิสิกส์และอยู่ใน PLAN แล้ว |
| `security-and-hardening`, `security-review` | ไม่มี backend หรือข้อมูลส่วนตัว (ใส่ security headers ตามเว็บฟิสิกส์) |
| `observability-and-instrumentation` | ไม่มี backend และไม่ใส่ analytics เพื่อความเป็นส่วนตัว |
| `motion-design` | พรอมต์ห้ามใช้ไลบรารีแอนิเมชัน และแอนิเมชันมีน้อย |
| `browser-testing-with-devtools` | ต้องใช้ chrome-devtools MCP ซึ่งไม่ได้ติดตั้ง (ใช้ Playwright และ built-in browser แทน) |
| `constraint-driven-development` | เกณฑ์คุณภาพอยู่ในพรอมต์และ PLAN §10 แล้ว |
| `incremental-implementation`, `lean-build`, `surgical-patch`, `safe-refactor`, `migration`, `deprecation-and-migration`, `code-simplification`, `simplify` | ครอบด้วย executing-plans + TDD แล้ว · migration ของ store ทำตาม PLAN §3.7 |
| `superpowers:using-git-worktrees`, `superpowers:dispatching-parallel-agents`, `superpowers:finishing-a-development-branch` | ทำงานบน branch เดียวในโฟลเดอร์นี้ และไม่ merge หรือ push เอง |
| `doubt-driven-development` | ใช้ builder check และ code review แทน |
| `mattpocock-skills:*` อื่น (to-spec, to-tickets, triage, wayfinder, wizard, prototype, setup-*, handoff, retro, teach, writing-*) | ไม่มี issue tracker · ไม่ต้องทำ prototype |
| `graphify` | ใช้ตอนพิมพ์ `/graphify` เท่านั้น (ตาม CLAUDE.md ของผู้ใช้) |
| `agent-reach` | ใช้ built-in browser กับ WebSearch แทน |
| `anthropic-skills:docx`, `pptx`, `xlsx`, `pdf`, `docs`, `deep-research`, `computer-use`, `chrome-browser`, `consolidate-memory`, `setup-claude`, `explain-usage` | ไม่เกี่ยวกับงานนี้ |
| `artifact-*`, `claude-api`, `schedule`, `loop`, `run`, `plugin-authoring`, `update-config`, `keybindings-help`, `fewer-permission-prompts`, `steward`, `ship-local` | ไม่เกี่ยวกับงานนี้ หรือห้ามเรียกเอง |
| `using-agent-skills`, `superpowers:using-superpowers`, `superpowers:writing-skills`, `superpowers:diagnosing-superpowers`, `mattpocock-skills:ask-matt` | เป็น meta skill |

## เสนอเพิ่ม (ยังไม่ติดตั้ง รออนุญาต)

ตอนนี้ยังไม่มี ส่วน MCP `chrome-devtools` (ที่ `browser-testing-with-devtools` ต้องใช้) อาจช่วยวัด performance ได้ละเอียดขึ้น แต่ Lighthouse CLI กับ Playwright น่าจะพอ จะเสนออีกครั้งเฉพาะถ้าวัดผลด้วยวิธีนี้ไม่ได้
