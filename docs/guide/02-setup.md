# 02 · เอาคลังไปใช้ในโปรเจกต์ใหม่

ตอนนี้คลังยังไม่ได้ทำเป็นแพ็กเกจ npm — ใช้วิธี **ก๊อปไฟล์เข้าโปรเจกต์** (แบบ shadcn/ui) แก้ได้อิสระในแต่ละโปรเจกต์

## ทางเลือก

| วิธี | เหมาะกับ | ทำอย่างไร |
|---|---|---|
| **A. เริ่มจากคลังนี้เลย** (ง่ายสุด) | โปรเจกต์ใหม่ทั้งหมด | ก๊อปทั้ง repo → ลบ `src/app/Gallery.tsx`, `src/app/CiPanel.tsx`, `src/app/dashboard`, `src/app/demo`, `src/app/landing`, `tests/demo-products.test.ts` → เขียน `src/app/page.tsx` ใหม่ |
| **B. ก๊อปเข้าโปรเจกต์ Next.js ที่มีอยู่** | มีโปรเจกต์แล้ว | ทำตามหัวข้อด้านล่างทีละข้อ |

## B. ก๊อปเข้าโปรเจกต์ที่มีอยู่

### 1. ติดตั้งแพ็กเกจ

```bash
npm i framer-motion lucide-react clsx tailwind-merge
```

```bash
npm i recharts react-is
```
(บรรทัดที่สองเฉพาะถ้าใช้กราฟ `src/components/charts`)

ต้องมี: Next.js 15 (App Router) · React 19 · Tailwind CSS **3.4** (ยังไม่รองรับ v4) · TypeScript

### 2. ก๊อปไฟล์

| จาก | ไป | หมายเหตุ |
|---|---|---|
| `src/components/**` | `src/components/` | ทั้งโฟลเดอร์ (รวม `admin/`, `charts/`, `blocks/`) |
| `src/lib/**` | `src/lib/` | รวม `i18n/` (ข้อความของคอมโพเนนต์อยู่ใน `dict.th.ts` / `dict.en.ts`) |
| `src/app/globals.css` | `src/app/globals.css` | **จำเป็น** — ธีมของ Tailwind v4 (`@theme inline`: สี ฟอนต์ `rounded-card` `shadow-glow`) + ตัวแปรสี (token) + ฟอนต์ + CSS ของอนิเมชันทุกตัว · **ต้องเป็น `@theme inline`** ไม่งั้นสี CI/โหมดมืดไม่เปลี่ยน |
| `postcss.config.mjs` | `postcss.config.mjs` | `{ plugins: { '@tailwindcss/postcss': {} } }` (Tailwind v4 — ไม่มี `tailwind.config.ts` แล้ว · `create-next-app` ตั้งให้แบบนี้อยู่แล้ว) |
| `public/fonts/**` | `public/fonts/` | Anuphan (ตัวหนังสือ) + Kanit (หัวข้อ) + ไฟล์สัญญาอนุญาต OFL |

ตั้ง alias ใน `tsconfig.json`: `"paths": { "@/*": ["./src/*"] }` (คอมโพเนนต์ import กันเองด้วย `@/`)

### 3. root layout

คอมโพเนนต์ต้องการ provider 3 ตัวที่ root: ภาษา (`I18nProvider`), ธีมสว่าง/มืด (`ThemeProvider`), และ `FeedbackHost` (toast + กล่องยืนยัน)

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next';
import './globals.css';
import { getLang } from '@/lib/i18n/server';
import { I18nProvider } from '@/lib/i18n/client';
import { FeedbackHost } from '@/components/feedback';
import { ThemeProvider, THEME_INIT_SCRIPT } from '@/components/ThemeProvider';
import { BRAND_CSS } from '@/lib/brand';

export const metadata: Metadata = { title: 'ชื่อเว็บ' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang(); // อ่าน cookie "lang" (ค่าตั้งต้น th)
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        {/* ทาธีมมืด/สว่างก่อน React โหลด (ไม่กระพริบ) */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* สีแบรนด์ของโปรเจกต์ (ดูข้อ 4) */}
        <style id="brand" dangerouslySetInnerHTML={{ __html: BRAND_CSS }} />
      </head>
      <body>
        <I18nProvider lang={lang}>
          <ThemeProvider>
            {children}
            <FeedbackHost />
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
```

> `CiThemeApplier` + `CI_INIT_SCRIPT` (ที่ layout ของคลังนี้ใช้) มีไว้สำหรับ **แผงเปลี่ยนสีตอนรันไทม์** ของหน้า Gallery เท่านั้น โปรเจกต์จริงที่สีแบรนด์ตายตัวไม่ต้องใส่

### 4. สีแบรนด์ (CI) ของโปรเจกต์

ทุกคอมโพเนนต์ใช้ตัวแปร CSS (`--brand-50` … `--brand-700`, `--accent-500`, `--accent2-500`, `--chart-1…8`) ไม่ได้ฝังสีตายตัว
ใส่สีแบรนด์ 1–3 สี แล้วระบบสร้างเฉดทั้งหมดให้ (ตัวหนังสือขาวบนสีหลักอ่านออกเสมอ · โหมดมืดปรับให้เอง · สีกราฟแยกกันออกแม้คนตาบอดสี):

```tsx
// src/lib/brand.ts
import { ciStyleCss } from '@/lib/ci-css';

/** สีแบรนด์: [สีหลัก, สีรอง, สีตกแต่ง] — สีรอง/ตกแต่งไม่ใส่ก็ได้ · harmonize = ปรับสีรองให้เข้ากับสีหลัก */
export const BRAND_CSS = ciStyleCss({ colors: ['#0057B8', '#F5A623', '#00B295'], harmonize: true, active: true }) ?? '';
```

#### เลือกรูปแบบสีให้ตรงกับแบรนด์: 2 โหมด

| | โหมดสีหลัก + สีรอง (`mode: 'brand'` ตั้งต้น) | โหมดพาเลต (`mode: 'palette'`) |
|---|---|---|
| เหมาะกับ | แบรนด์ที่มีสีประจำสีเดียว (องค์กร ธนาคาร แอปส่วนใหญ่) | แบรนด์ที่ไม่มีสีหลัก ใช้ชุดสีหลายสีเท่ากัน (สตูดิโอ ร้านคาเฟ่ งานเด็ก งานสร้างสรรค์ ธีมพาสเทล) |
| ปุ่ม ช่องติ๊ก สวิตช์ แถบ ที่ถูกเลือก | ทุกชนิดเป็นเฉดของสีหลัก · ตัวหนังสือบนปุ่มขาว | **แต่ละชนิดคนละสีจากพาเลต** (ชนิดเดียวกันสีเดียวกันทุกตัว): ตั้งต้น ปุ่ม=ช่อง 1 · ช่องติ๊ก/radio=2 · สวิตช์=3 · แถบ/ตัวเลื่อน=4 · ที่ถูกเลือก (แท็บ วันที่ หน้า)=5 (พาเลตไม่ถึง 5 สีวนกลับมาใช้สีที่ใส่ ไม่ใช้สีที่ระบบเติม) · เปลี่ยนเองด้วย `roles` หรือปุ่ม "สุ่มใหม่" ในแผง · ตัวหนังสือบนสีเลือกเข้ม/ขาวที่อ่านง่ายกว่า · ขอบ/จุดใช้เฉดเข้ม (≥ 3:1) |
| สีเข้ม/ดำ | ตามสีหลัก | **มีแค่ตัวหนังสือ** (`ink`) — ไม่มีส่วนไหนเป็นดำ: ลิงก์ = สีตัวหนังสือ · ปุ่ม/ชิปแบบ `dark` = สีของ "ที่ถูกเลือก" · โลโก้ (`brand-mark`) = ไล่สีพาเลต |
| วงโฟกัส ขอบเน้น พื้นแถวที่เลือก | เฉดของสีหลัก | สีของ "ที่ถูกเลือก" (วงโฟกัส ≥ 3:1) |
| heatmap · วงความคืบหน้า | เฉดของสีหลัก | สีของแถบ (`--heat-lo/hi` · `--ring-from/to`) |
| ชิป แท็ก กรอบไอคอนการ์ด Avatar | เฉดอ่อนของสีหลัก | **หยิบสีจากพาเลตเอง** แต่ละรายการคนละสีแบบคงที่ (ตามข้อความ/ชื่อ — ไม่ต้องใส่ prop) |
| สีกราฟ | จากสีหลัก/รอง/ตกแต่ง | จาก 3 สีแรกของพาเลต |
| แถบความคืบหน้า ตัวเลื่อน | สีหลัก | สีแรกของพาเลต |

```tsx-snippet
// โหมดพาเลต: อย่างน้อย 3 สี สูงสุด 6 (ใส่ไม่ครบ 6 ระบบสร้างเฉดที่เข้ากันเติมให้)
export const BRAND_CSS = ciStyleCss({
  mode: 'palette',
  palette: ['#FFE59A', '#FFB5C1', '#B7E1D1', '#A9D3FF'],
  ink: '#111111',       // ไม่บังคับ: สีเข้มสีเดียวของโหมดนี้ — ตัวหนังสือ และตัวหนังสือบนปุ่มพาสเทล (ตั้งต้น #111111)
  paper: '#F7F3EF',     // ไม่บังคับ: พื้นทั้งหน้า (ธีมมืดได้พื้นมืดอมเฉดเดียวกันเอง)
  roles: { btn: 1, check: 2, switch: 3, fill: 4, sel: 5 }, // ไม่บังคับ: ชนิดตัวควบคุม → ช่องพาเลต (ค่านี้คือค่าตั้งต้น)
  colors: [], harmonize: false, active: true,
}) ?? '';
```

มุมการ์ด (`radius`: `'default'` 18px · `'soft'` 24px · `'round'` 32px) ใช้ได้ทั้งสองโหมด — แนวพาสเทล/สนุกๆ มักใช้มุมมน · สลับโหมดในแผงแล้วพื้นหลัง/ตัวหนังสือของแต่ละโหมดถูกเก็บแยกกัน (`stash`)

ชุดสำเร็จรูปโหมดสีหลัก (`BRAND_PRESETS`): ปะการัง (ปุ่มปะการังเข้ม · สีรองเทอร์ควอยซ์) · ชุดสำเร็จรูปโหมดพาเลต (`PALETTE_PRESETS` ใน `@/lib/ci-css`): พาสเทล · ลูกกวาด · เอิร์ธโทน · ปะการัง · ทะเล · ลองได้ที่แผง "สี CI" ใน Gallery → "พาเลตหลายสี"

**พาเลตทำงานยังไง** — 6 ช่อง แต่ละช่องมี 3 บทบาท (แนวเดียวกับ container/on-container ของ Material 3): `pal-N-bg` พื้น · `pal-N-fg` ตัวหนังสือบนพื้นนั้น (≥ 4.5:1) · `pal-N-solid` จุด/ไอคอน (≥ 3:1) · ทั้งสองโหมดมีพาเลต (โหมดสีหลักสร้างจากสี CI) แต่**คอมโพเนนต์หยิบสีพาเลตเองเฉพาะโหมดพาเลต** — โหมดสีหลักใช้ตรงๆ ได้ด้วย `Chip tone="palette" seed={…}` · `StatCard`/`KpiCard` `palette={…}` · `TagInput variant="colorful"` · ทำเองใช้ `palette(seed)` จาก `@/lib/palette` หรือคลาส `bg-pal-3-bg text-pal-3-fg`

- "สุ่ม" แบบคงที่: ช่องพาเลตคิดจากข้อความ/ชื่อ (hash) ค่าเดิมได้สีเดิมทุกครั้ง ทุกหน้า — สุ่มจริงจะเปลี่ยนสีทุกครั้งที่รีเฟรช ผู้ใช้จำสีหมวดไม่ได้
- คอมโพเนนต์ที่หยิบเองในโหมดพาเลต: `Chip` (tone brand) · `TagInput` · กรอบไอคอน `StatCard` / `KpiCard` / `SectionCard` · `Avatar` · ไอคอนไฟล์รูป/วิดีโอ/เสียงใน `FileDrop` — ทำคอมโพเนนต์เองให้หยิบแบบเดียวกัน: ใส่คลาส `auto-tile` (หรือ `auto-dot`) + `style={autoPalette(seed)}` (สีแบรนด์เดิมเป็นค่าตั้งต้นของโหมดสีหลัก)
- พาสเทลเป็นพื้นเท่านั้น ตัวหนังสือบนพาสเทลใช้ `-fg` ของช่องเดียวกัน · **อย่าใช้พาเลตแทนสีสถานะ** ok/warn/danger (สถานะคงสีเดิมทุกโหมด)
- คอมโพเนนต์ที่ทำเองให้ใช้โทเคนตามชนิด: `bg-ctl-btn text-ctl-btn-on hover:bg-ctl-btn-hover` (ปุ่ม) · `bg-ctl-check text-ctl-check-on` / `border-ctl-check-edge` (ช่องติ๊ก) · `bg-ctl-switch` · `bg-brand-fill` (แถบ) · `bg-ctl-sel text-ctl-sel-on` / `bg-ctl-sel-edge` (ที่ถูกเลือก) — โหมดสีหลักทุกตัวเท่ากับสีหลัก หน้าตาเหมือนเดิม
- ตัวหนังสือบนปุ่ม/ช่องที่ติ๊กใช้ `text-brand-on` (โทเคน `--brand-on`: ขาวในโหมดสีหลัก · สีเข้มเมื่อปุ่มเป็นพาสเทล) — คอมโพเนนต์ที่ทำเองห้ามฝัง `text-white` บน `bg-brand-600`
- โหมดสีหลักที่สีหลักมืดมาก (ดำ กรมท่า) ระบบยกปุ่มให้สว่างขึ้นเฉพาะโหมดมืดเอง ไม่งั้นปุ่มจมหายไปกับพื้นมืด
- ลองดูก่อนได้: แผง "สี CI" ใน Gallery → ปุ่ม "ลองธีมดำ + ครีม + พาสเทล"

> import จาก `@/lib/ci-css` (ไม่ใช่ `ci-store`): `brand.ts` ถูก import จาก root layout ซึ่งเป็น server component ส่วน `ci-store` ใช้ React hook จึงใช้ได้เฉพาะฝั่ง client — ถ้า import ผิด `next build` จะพัง

อยากเห็นผลก่อนตัดสินใจ: เปิด Gallery ของคลังนี้ (`npm run dev` → `/`) แล้วลองสีในแผง "สี CI" ด้านบน — เห็นทุกคอมโพเนนต์เปลี่ยนตาม

### 5. ภาษา (i18n)

- ข้อความในคอมโพเนนต์มาจาก `src/lib/i18n/dict.th.ts` / `dict.en.ts` — **ห้ามลบ key** ที่คอมโพเนนต์ใช้ (เพิ่ม key ของโปรเจกต์ได้ ต้องเพิ่มทั้งสองไฟล์)
- ใน client component: `const t = useT(); t('common.save')` · ใน server component: `const t = await getT()`
- ภาษาอ่านจาก cookie `lang` — ปุ่มสลับภาษาตั้ง cookie แล้ว `router.refresh()`:

```tsx
'use client';

import { useRouter } from 'next/navigation';
import { PillSwitch } from '@/components/PillSwitch';
import { useLang } from '@/lib/i18n/client';

export function LangSwitch() {
  const router = useRouter();
  const { lang } = useLang();
  return (
    <PillSwitch
      label="ภาษา / Language" options={['TH', 'EN']} index={lang === 'en' ? 1 : 0}
      onChange={(i) => {
        document.cookie = `lang=${i === 1 ? 'en' : 'th'}; path=/; max-age=31536000`;
        router.refresh();
      }}
    />
  );
}
```

### 6. ตรวจว่าติดตั้งครบ

วางปุ่มนี้ในหน้าใดก็ได้ — กดแล้วต้องเห็น toast มุมขวาบน และสีปุ่มเป็นสีแบรนด์:

```tsx
'use client';

import { Button } from '@/components/ui';
import { toast } from '@/components/feedback';
import { ThemeToggle } from '@/components/ThemeProvider';

export function SetupCheck() {
  return (
    <div className="flex items-center gap-3 p-6">
      <Button onClick={() => toast.success('ติดตั้งเรียบร้อย')}>ทดสอบ</Button>
      <ThemeToggle />
    </div>
  );
}
```

ถ้าปุ่มไม่มีสี/ไม่มีมุมมน → ยังไม่ได้ก๊อป `globals.css` ของคลัง (บล็อก `@theme inline`) · ถ้าสี CI ไม่เปลี่ยนแต่ปุ่มมีสี → `@theme` ไม่ได้เป็น `@theme inline` · ถ้าไม่มี toast → ลืม `<FeedbackHost />` · ถ้าฟอนต์ไม่ใช่ Anuphan → ลืมก๊อป `public/fonts`
