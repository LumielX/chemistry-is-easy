# การ deploy (M4)

เว็บ deploy บน **Vercel แผนฟรี** จาก repo `LumielX/chemistry-is-easy` (public, DECISIONS D-001) ขั้นตอนที่ต้อง login หรือเชื่อมบัญชีเป็นของเจ้าของงาน Claude ไม่ทำแทน และ **ทุกการ push หรือ deploy ต้องได้รับอนุญาตก่อนเสมอ**

## สิ่งที่เตรียมไว้แล้ว (ตรวจ 2026-12-06)

| เรื่อง | สถานะ |
| --- | --- |
| build | `npm run build` ผ่าน: สร้างไฟล์ที่ generate ก่อน (`prebuild`) และหลัง build ตรวจว่าไม่มี KaTeX ฝั่ง client กับทุกหน้าไม่เกิน 210 KB gzip (`postbuild`) ถ้าไม่ผ่าน Vercel จะหยุด deploy เอง |
| ไฟล์ที่ build ต้องใช้ | อยู่ใน git ครบ: ไฟล์ที่ git ignore มีเพียง `node_modules`, `.next`, ผลเทสต์, `.superpowers/` (บันทึกงาน) และ `.impeccable/` ซึ่ง build ไม่ใช้ · ไฟล์ที่ generate ใหม่ตรงกับใน git (ต่างกันแค่การขึ้นบรรทัด) |
| Node.js | `engines.node >= 20.9.0` ใน `package.json` (Vercel ใช้ Node 20 หรือใหม่กว่าโดยค่าเริ่มต้น) |
| URL ของเว็บ | ค่าเริ่มต้นในโค้ดคือ `https://chemistry-is-easy.vercel.app` (ใช้ใน metadata, sitemap.xml, robots.txt) · ชื่อนี้ยังว่าง (ตอบ `DEPLOYMENT_NOT_FOUND`) |
| security headers | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` ใน `next.config.ts` |
| ค่าคงตัว | ค่า CODATA ที่ใช้ (N_A, R, F, e, h, c) เป็นค่าแน่นอนตามนิยาม SI การปรับค่าของ NIST ปี 2026 จึงไม่เปลี่ยนค่าเหล่านี้ (ข้อที่ DECISIONS ให้ตรวจก่อน deploy) |
| เทสต์ | vitest 1,026 · Playwright 77 · a11y 71 หน้า × 2 ธีม 0 ปัญหา |
| ลิงก์ภายนอก | 2 ลิงก์ของ pcd.go.th ใบรับรอง TLS หมดอายุ (ฝั่งเว็บกรมควบคุมมลพิษ) ผู้เปิดจะเห็นคำเตือนของเบราว์เซอร์ ที่อยู่ลิงก์ถูกต้อง |

## ขั้นตอนที่เจ้าของงานต้องทำเอง

1. เข้า https://vercel.com แล้ว **Sign up / Log in ด้วยบัญชี GitHub** (บัญชีที่เป็นเจ้าของ repo `LumielX/chemistry-is-easy`)
2. กด **Add New… → Project** แล้วเลือก **Import** repo `chemistry-is-easy` (ถ้าไม่เห็น ให้กด *Adjust GitHub App Permissions* แล้วอนุญาต repo นี้)
3. หน้าตั้งค่าโปรเจกต์:
   - **Project Name:** `chemistry-is-easy` (ถ้าถูกใช้แล้ว ใช้ชื่อสำรอง `chemistry-is-easy-th` หรือ `chem-is-easy`)
   - **Framework Preset:** Next.js (Vercel เลือกให้เอง)
   - **Build / Install / Output:** ใช้ค่าเริ่มต้น ไม่ต้องแก้
   - **Environment Variables:** ไม่ต้องใส่ ถ้าใช้ชื่อ `chemistry-is-easy` · ถ้าใช้ชื่ออื่นหรือโดเมนของตัวเอง ให้เพิ่ม `NEXT_PUBLIC_SITE_URL` = URL จริง เช่น `https://chem-is-easy.vercel.app` (ไม่มี `/` ท้าย) เพื่อให้ sitemap และ metadata ชี้ถูก
4. กด **Deploy** แล้วรอจน build เสร็จ (ประมาณ 1–3 นาที) จากนั้นเปิด URL ที่ได้
5. แจ้ง URL จริงให้ Claude เพื่อทำ **M5**: วัด Lighthouse หน้าแรก บทเรียน และเครื่องจำลองที่หนักที่สุด แล้วบันทึกผล

## หลังเชื่อม repo แล้ว

- Vercel จะ **deploy อัตโนมัติทุกครั้งที่ push ขึ้น `main`** ดังนั้นการ push ทุกครั้งเท่ากับการ deploy และต้องขออนุญาตก่อนเช่นเดิม
- ถ้าต้องการปิด deploy อัตโนมัติ ตั้งได้ที่ Project → Settings → Git
- ถ้า build บน Vercel ไม่ผ่าน ให้ดู log ใน Deployments แล้วส่งข้อความ error ให้ Claude
