import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Thai } from 'next/font/google';
import './globals.css';

import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { THEME_BOOTSTRAP_SCRIPT } from '@/lib/settings/preferences';
import { TOKENS } from '@/lib/theme/tokens';

const thai = IBM_Plex_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-thai',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://chemistry-is-easy.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Chemistry is Easy · เรียนเคมี ม.4–ม.6 ให้เข้าใจจริง', template: '%s · Chemistry is Easy' },
  description: 'เว็บเรียนเคมี ม.4–ม.6 ครบ 14 บทตามขอบเขตหลักสูตร สสวท. พร้อมเครื่องจำลองที่คำนวณจริง ปรับค่าแล้วเห็นผลทันที และแบบทดสอบพร้อมเฉลย',
  authors: [{ name: 'Narawit Luekhajon' }],
  creator: 'Narawit Luekhajon',
  openGraph: { type: 'website', locale: 'th_TH', siteName: 'Chemistry is Easy' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: TOKENS.light.bg },
    { media: '(prefers-color-scheme: dark)', color: TOKENS.dark.bg },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning className={thai.variable}>
      <head>
        {/* Applies stored theme, motion and text size before first paint — no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOTSTRAP_SCRIPT }} />
      </head>
      <body>
        <a href="#main" className="cie-skip">
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="min-h-[70dvh] outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
