'use client';

import Link from 'next/link';
import { Copy } from 'lucide-react';
import { EmptyState, type EmptyArt, type EmptyKind } from '@/components/EmptyState';
import { ThemeToggle } from '@/components/ThemeProvider';
import { toast } from '@/components/feedback';

type Item = { kind: EmptyKind; art?: EmptyArt };

const GROUPS: { title: string; note: string; items: Item[] }[] = [
  {
    title: 'ภาพตั้งต้นตาม kind',
    note: 'ใส่แค่ kind ได้ภาพ + ข้อความไทย/อังกฤษให้เลย',
    items: (['nodata', 'first', 'search', 'error', 'offline', 'locked', 'notfound', 'done', 'quiet'] as const).map((kind) => ({ kind })),
  },
  {
    title: 'ชุดไม่มีข้อมูล',
    note: 'ใช้คู่กับ kind="nodata" (ค่าตั้งต้น) — เปลี่ยนแค่ภาพ · table/chart เหมาะในตารางและกราฟ',
    items: (['table', 'chart', 'drawer', 'shelf', 'fishbowl', 'nest'] as const).map((art) => ({ kind: 'nodata', art })),
  },
  {
    title: 'ชุดเริ่มต้น / ยังไม่มีรายการ',
    note: 'ใช้คู่กับ kind="first" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ first',
    items: (['slot', 'seedling', 'rocket', 'box', 'paper', 'blocks'] as const).map((art) => ({ kind: 'first', art })),
  },
  {
    title: 'ชุดค้นไม่เจอ',
    note: 'ใช้คู่กับ kind="search" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ search',
    items: (['binoculars', 'searchbar', 'fishing', 'funnel', 'map', 'tumbleweed'] as const).map((art) => ({ kind: 'search', art })),
  },
  {
    title: 'ชุดโหลดไม่สำเร็จ',
    note: 'ใช้คู่กับ kind="error" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ error (ควรมีปุ่ม "ลองอีกครั้ง")',
    items: (['retry', 'robot', 'server', 'bug', 'link', 'bandage', 'stuck'] as const).map((art) => ({ kind: 'error', art })),
  },
  {
    title: 'ชุดออฟไลน์',
    note: 'ใช้คู่กับ kind="offline" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ offline (ควรมีปุ่ม "ลองอีกครั้ง")',
    items: (['banner', 'phone', 'satellite', 'island', 'tincan', 'paperplane'] as const).map((art) => ({ kind: 'offline', art })),
  },
  {
    title: 'ชุดไม่มีสิทธิ์',
    note: 'ใช้คู่กับ kind="locked" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ locked',
    items: (['denied', 'keycard', 'rope', 'door', 'vault', 'barrier'] as const).map((art) => ({ kind: 'locked', art })),
  },
  {
    title: 'ชุดไม่พบหน้า',
    note: 'ใช้คู่กับ kind="notfound" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ notfound (ควรมีปุ่มกลับหน้าแรก)',
    items: (['browser', 'sitemap', 'ufo', 'deadend', 'maze', 'ghost'] as const).map((art) => ({ kind: 'notfound', art })),
  },
  {
    title: 'ชุดทำครบแล้ว',
    note: 'ใช้คู่กับ kind="done" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ done',
    items: (['allclear', 'inbox', 'trophy', 'summit', 'party', 'coffee'] as const).map((art) => ({ kind: 'done', art })),
  },
  {
    title: 'ชุดไม่มีการแจ้งเตือน',
    note: 'ใช้คู่กับ kind="quiet" — เปลี่ยนแค่ภาพ ข้อความยังเป็นของ quiet',
    items: (['panel', 'lockscreen', 'mailbox', 'zen', 'beach', 'paperboat'] as const).map((art) => ({ kind: 'quiet', art })),
  },
];

const codeOf = ({ kind, art }: Item) => `<EmptyState kind="${kind}"${art ? ` art="${art}"` : ''} />`;

/** หน้าดูภาพ EmptyState ทุกแบบขนาดเต็ม (ภาพตาม kind + ภาพทางเลือก) · ลองสลับโหมดมืด/สี CI ได้ */
export function EmptyStatesShowcase() {
  return (
    <main className="mx-auto max-w-6xl space-y-10 p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/" className="text-xs font-semibold text-brand-link hover:underline">← กลับหน้ารวม</Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink">EmptyState — ภาพทั้งหมด</h1>
          <p className="text-sm text-ink-mute">ภาพใช้โทเคนสีทั้งหมด เปลี่ยนตามสี CI / โหมดพาเลต / โหมดมืดเอง · กดไอคอนคัดลอกเพื่อเอาโค้ดไปใช้</p>
        </div>
        <ThemeToggle />
      </header>

      {GROUPS.map((g) => (
        <section key={g.title} className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">{g.title} <span className="text-sm font-normal text-ink-mute">({g.items.length})</span></h2>
            <p className="text-sm text-ink-mute">{g.note}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map((it) => {
              const code = codeOf(it);
              return (
                <div key={code} className="relative rounded-card bg-surface shadow-card">
                  <EmptyState kind={it.kind} art={it.art} />
                  <div className="flex items-center justify-center gap-1 pb-4">
                    <code className="font-mono text-[11px] text-ink-mute">kind=&quot;{it.kind}&quot;{it.art && <> art=&quot;{it.art}&quot;</>}</code>
                    <button
                      type="button" aria-label={`คัดลอก ${code}`}
                      onClick={() => { void navigator.clipboard.writeText(code).then(() => toast.success('คัดลอกแล้ว', { description: code })); }}
                      className="grid size-7 place-items-center rounded-full text-ink-mute transition hover:bg-ink/5 hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-500"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
