# ปฏิทินนัดหมาย · จองทรัพยากร

import จาก `@/components/Scheduler` · ตรรกะเวลา `@/lib/schedule` · props ครบ: [docs/api/04-data.md](../../api/04-data.md) · ตัวอย่างรันได้: หน้า `/scheduler` แบบเต็มจอ 5 ประเภทงาน (`src/app/scheduler/**` — มีกันจองซ้อน · Dialog สร้างนัด · เลือกทรัพยากรที่แสดง)

## ใช้กับงานอะไรได้บ้าง

คอมโพเนนต์ไม่ผูกกับประเภทงาน — "ทรัพยากร" คืออะไรก็ได้ที่ถูกจองเป็นช่วงเวลา (หน้า `/scheduler` มีตัวอย่างครบ 5 แบบ)

| งาน | ทรัพยากร | มุมมองที่เหมาะ |
|---|---|---|
| คลินิก / โรงพยาบาล / ทันตกรรม | แพทย์ ห้องตรวจ เครื่องมือ | `ResourceDay` (หน้าเคาน์เตอร์) · `CalendarWeek` (ตารางแพทย์คนเดียว) |
| ช่างบริการนอกสถานที่ / ขนส่ง | ช่าง ทีม รถ | `ResourceTimeline` (เห็นทั้งทีมทั้งวัน) |
| ร้านเสริมสวย สปา ฟิตเนส | ช่าง เทรนเนอร์ ห้อง | `ResourceDay` |
| จองห้องประชุม / สนามกีฬา / ห้องซ้อม | ห้อง สนาม | `ResourceTimeline` หรือ `ResourceDay` |
| ตารางเรียน / ตารางสอน / ตารางเวร | ห้องเรียน ครู พนักงาน | `CalendarWeek` (เลือกทีละห้อง/คน) |
| ปฏิทินส่วนตัว / ทีม | (ไม่ต้องมี) | `CalendarWeek` |

## วางแบบเต็มจอ (แนะนำ)

ปฏิทินแบบนี้ใช้งานจริงแบบเต็มหน้าจอ — ทำเป็นหน้าแยก ให้กรอบปฏิทินกินพื้นที่ที่เหลือ:

```tsx-snippet
<div className="flex h-dvh flex-col">            // หรือ h-[calc(100dvh-4rem)] ใน AppShell
  <header>…</header>
  <CalendarHeader … />
  <div className="min-h-0 flex-1">                // min-h-0 สำคัญ ไม่งั้น flex ไม่ยอมหด
    <CalendarWeek height="100%" className="h-full" … />
  </div>
</div>
```

- แถบข้างเลือกทรัพยากรที่แสดง (checkbox) + สรุป "วันนี้" ช่วยมากในงานจริง — ดู `src/app/scheduler/SchedulerApp.tsx`
- `ResourceTimeline` แถวยืดเต็มความสูงเองเมื่อทรัพยากรน้อย

## เลือกมุมมอง

| สถานการณ์ | ใช้ |
|---|---|
| ตารางนัด/ตารางงานของคนหรือทีม 7 วัน | `CalendarWeek` |
| วันเดียว เทียบทรัพยากร 2–8 อย่างเป็นคอลัมน์ (ห้อง หมอ ช่าง) | `ResourceDay` |
| ทรัพยากรเยอะ (8+) หรืออยากเห็นภาพรวมแนวนอนทั้งวัน | `ResourceTimeline` |

ทั้งสามแบบใช้ข้อมูลชุดเดียวกัน (`SchedEvent[]`) สลับมุมมองได้ทันที

## ข้อมูล

```ts
type SchedEvent = {
  id: string; title: string;
  start: string; end: string;   // 'YYYY-MM-DDTHH:mm' เวลาท้องถิ่น (แบบเดียวกับ DatePicker withTime)
  resourceId?: string;          // ทรัพยากรที่จอง (จำเป็นสำหรับ ResourceDay/ResourceTimeline)
  tone?: number;                // ช่องสี 0–7 · ไม่ใส่ = สีของ resource
  description?: string; locked?: boolean;
};
type Resource = { id: string; name: string; subtitle?: string; seed?: number; tone?: number };
```

- เวลาไม่มี timezone — ถ้า API ส่ง ISO แบบ UTC ให้แปลงเป็นเวลาท้องถิ่นก่อน (และแปลงกลับตอนบันทึก)
- event ข้ามเที่ยงคืนแสดงเป็นชิ้นของแต่ละวัน (ขอบตัดเป็นเส้นประ) และลากไม่ได้ — แก้ผ่านฟอร์มแทน

## ตัวอย่างเต็ม (สลับ 3 มุมมอง + แก้ไขได้)

```tsx
'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, GanttChartSquare, Users } from 'lucide-react';
import { SegmentedControl } from '@/components/SegmentedControl';
import { toast } from '@/components/feedback';
import { CalendarHeader, CalendarWeek, ResourceDay, ResourceTimeline, dayTitle, weekTitle, type EventChange, type Resource, type SchedEvent } from '@/components/Scheduler';
import { useLang } from '@/lib/i18n/client';
import { todayYmd, toYmd } from '@/lib/calendar';
import { addDaysYmd } from '@/lib/schedule';

const ROOMS: Resource[] = [
  { id: 'a', name: 'ห้องประชุม A', subtitle: '12 ที่นั่ง', seed: 3, tone: 0 },
  { id: 'b', name: 'ห้องประชุม B', subtitle: '6 ที่นั่ง', seed: 5, tone: 1 },
];
type View = 'week' | 'day' | 'timeline';

export function RoomBooking({ initial }: { initial: SchedEvent[] }) {
  const { lang } = useLang();
  const [date, setDate] = useState<string | null>(null);
  const [events, setEvents] = useState(initial);
  const [view, setView] = useState<View>('week');
  const [dir, setDir] = useState<-1 | 1>(1);
  useEffect(() => setDate(toYmd(todayYmd())), []); // "วันนี้" ของเครื่องผู้ใช้ ตั้งหลัง mount

  if (!date) return null;
  const days = view === 'week' ? 7 : 1;
  const go = (d: -1 | 1) => { setDir(d); setDate(addDaysYmd(date, d * days)); };

  // ลากย้าย/ปรับเวลา: บันทึกขึ้น server · ไม่สำเร็จ = คืนค่าเดิม (กล่องเด้งกลับที่เดิมเอง)
  const change = async (ev: SchedEvent, next: EventChange) => {
    setEvents((l) => l.map((e) => (e.id === ev.id ? { ...e, ...next } : e)));
    try {
      await fetch(`/api/bookings/${ev.id}`, { method: 'PATCH', body: JSON.stringify(next) });
    } catch {
      setEvents((l) => l.map((e) => (e.id === ev.id ? ev : e)));
      toast.error('ย้ายไม่สำเร็จ', { description: ev.title });
    }
  };
  const create = (slot: EventChange) => setEvents((l) => [...l, { id: crypto.randomUUID(), title: 'จองใหม่', ...slot, resourceId: slot.resourceId ?? 'a' }]);
  const props = { events, onEventChange: change, onCreate: create, onEventClick: (ev: SchedEvent) => toast.info(ev.title), startHour: 8, endHour: 19 };

  return (
    <div className="space-y-4">
      <CalendarHeader
        title={view === 'week' ? weekTitle(date, lang) : dayTitle(date, lang)} direction={dir}
        onPrev={() => go(-1)} onNext={() => go(1)} onToday={() => setDate(toYmd(todayYmd()))}
      >
        <SegmentedControl<View> size="sm" label="มุมมอง" value={view} onChange={setView} options={[
          { value: 'week', label: 'สัปดาห์', icon: <CalendarDays size={14} /> },
          { value: 'day', label: 'รายห้อง', icon: <Users size={14} /> },
          { value: 'timeline', label: 'ไทม์ไลน์', icon: <GanttChartSquare size={14} /> },
        ]} />
      </CalendarHeader>
      {view === 'week' && <CalendarWeek date={date} resources={ROOMS} height={600} {...props} />}
      {view === 'day' && <ResourceDay date={date} resources={ROOMS} height={600} {...props} />}
      {view === 'timeline' && <ResourceTimeline date={date} resources={ROOMS} {...props} />}
    </div>
  );
}
```

## พฤติกรรม

| การกระทำ | ผล |
|---|---|
| ลาก event | ย้ายเวลา (ปัดตาม `step` ค่าตั้งต้น 15 นาที) · ลากข้ามวัน/ทรัพยากรได้ · event อื่นจัดช่องใหม่ให้แบบสด · มีป้ายเวลาลอยตามระหว่างลาก |
| ลากขอบล่าง (แนวตั้ง) / ขอบขวา (timeline) | ปรับเวลาจบ (ที่จับโผล่ตอนชี้) |
| ลากบนช่องว่าง | สร้างช่วงเวลา → `onCreate` · กดเฉยๆ = ช่วงยาว `createDuration` (ค่าตั้งต้น 60 นาที) เริ่มที่ช่องที่กด (กดช่องสุดท้ายได้ช่วงที่เหลือ เช่น 17:30–18:00) · เมาส์ชี้ช่องว่างเห็นป้าย "+ 09:30" |
| คีย์บอร์ดบนช่องว่าง | Tab เข้ากรอบตาราง → ลูกศรเลือกช่อง/คอลัมน์ · Home/End = ต้น/ท้ายวัน · Enter หรือ Space = สร้าง (เหมือนกดเฉยๆ) · ประกาศช่องผ่าน aria-live · ช่วงปิดประกาศ "จองไม่ได้" และไม่เรียก `onCreate` |
| กด event / Enter ตอนโฟกัส | `onEventClick` (เปิด Dialog/Drawer รายละเอียด) |
| คีย์บอร์ดบน event | ลูกศรตามแกนเวลา = เลื่อน · Shift = ปรับความยาว · ลูกศรขวางแกน = ย้ายวัน/ทรัพยากร · ประกาศผลผ่าน aria-live |
| ลากใกล้ขอบกรอบ | เลื่อนกรอบตามเอง |
| นัดทับกันมากเกินคอลัมน์ | วางเคียงกันได้ตามความกว้าง (อย่างน้อย 2 ช่อง) ที่เหลือรวมเป็นปุ่ม **+N** กดแล้วเห็นรายการ — ไม่ซ้อนทับจนอ่านไม่ออก · ถ้าเจอ +N บ่อย ให้ผู้ใช้กรองทรัพยากรที่แสดง |

## ช่วงปิด · ช่วงว่าง · หัวคอลัมน์ · สี (สำหรับจองห้อง/ทรัพยากร)

| ต้องการ | ใช้ |
|---|---|
| ห้องปิด วันหยุด ลา จองไม่ได้ | `blocked={[{ resourceId?, start, end, label? }]}` — พื้นลายทแยง + ป้าย · กด/ลากทับแล้วไม่เรียก `onCreate` (ไม่ใส่ `resourceId` = ทุกคอลัมน์) · ทั้งวันใส่ 00:00 ถึง 00:00 วันถัดไป |
| ช่วงที่ผ่านไปแล้วจองไม่ได้ | `blockPast` (ถึงตอนนี้) หรือ `blockPast="slot"` (ถึงต้นช่องปัจจุบัน ช่องที่กำลังดำเนินอยู่ยังจองได้ — เหมาะกับจองห้อง) · `dimPast` ให้นัดที่จบแล้วจางลง · ใส่ `now="2026-10-29T10:52"` ถ้าต้องใช้เวลา server (Asia/Bangkok) แทนนาฬิกาเครื่อง (ไม่ใส่ = นาฬิกาเครื่อง เดินเองทุก 30 วินาที) |
| ป้าย "ว่าง 11:00–14:00" ในช่วงว่าง | `freeLabels` (สั้นกว่า `freeMin` นาที = ไม่แสดง ค่าตั้งต้น 60) · วาดเองด้วย `renderFree` · ไม่นับช่วงปิดและนอกเวลาทำการ |
| ติดป้ายที่หัวคอลัมน์ (วันหยุด ห้องปิด ไอคอนอุปกรณ์) | `renderHeader={({ resourceId, ymd, node }) => …}` — `node` คือหัวตั้งต้น จะห่อหรือเปลี่ยนทั้งอันก็ได้ |
| สัปดาห์จันทร์–ศุกร์ | `CalendarWeek hiddenWeekdays={[0, 6]}` |
| ทรัพยากรไม่ใช่คน (ห้อง รถ เครื่องมือ) | `resourceAvatars={false}` — หัวคอลัมน์ใช้แถบสีของทรัพยากรแทน Avatar (ไม่งั้นได้ตัวอักษรแรกของชื่อ ซึ่งมักซ้ำกัน เช่น "ห้อง…") |
| สีเส้น "ตอนนี้" ให้เข้ากับแบรนด์ | `nowColor="rgb(var(--warn-500))"` (ค่าตั้งต้นสี danger ซึ่งสื่อว่าผิดพลาด) · "วันนี้" ของ `CalendarWeek` ตาม `now` ถ้าส่งมา · จุดใต้วันที่เป็นสีของนัดแต่ละอัน |
| สีห้อง/ทรัพยากรที่กำหนดเอง | `Resource.color` หรือ `SchedEvent.color` (สี CSS ใดก็ได้ เช่น `#f97316` · ชนะ `tone`) |

- `blocked` กันแค่การ **สร้าง** · ย้าย/ปรับ event เข้าช่วงปิดยังทำได้ ให้ตรวจใน `onEventChange` (หรือไม่ใส่ `onEventChange` = อ่านอย่างเดียว ซึ่งเหมาะกับการจองที่แก้ผ่านฟอร์ม)
- **มือถือ:** ช่องว่างและ event ที่แก้ไขไม่ได้ปล่อยให้ปัดเลื่อนหน้าจอได้ (กดเฉยๆ = สร้าง) · event ที่ลากได้ (`onEventChange`) ใช้นิ้วลากย้ายโดยไม่เลื่อนหน้าจอ — ถ้าตารางแน่นและเน้นใช้บนมือถือ แนะนำไม่ใส่ `onEventChange` แล้วแก้ผ่านฟอร์ม

- **ไม่ใส่ `onEventChange` = อ่านอย่างเดียว** (ลาก/คีย์บอร์ดไม่ได้ ยังกดดูได้) · ไม่ใส่ `onCreate` = สร้างจากช่องว่างไม่ได้
- คอมโพเนนต์ไม่เก็บข้อมูลเอง: `onEventChange` ต้องอัปเดต `events` · ถ้าไม่อัปเดต (เช่น server ปฏิเสธ) กล่องเด้งกลับที่เดิม
- ตรวจการจองซ้อน (ห้องเดียวกันเวลาเดียวกัน) ทำใน `onEventChange`/`onCreate` เอง — เช่น เช็กด้วย `daySegments` + เวลา แล้ว `toast.error` และไม่อัปเดต
- `locked: true` = ลากไม่ได้ มีไอคอนแม่กุญแจ
- กันจองซ้อนแบบในหน้า `/scheduler`: เช็กทรัพยากรเดียวกันช่วงเวลาทับกันด้วย `absMinutes` (ฟังก์ชัน `conflict` ใน `SchedulerApp.tsx`) แล้ว `toast.error` + ไม่อัปเดต → กล่องเด้งกลับ

## ข้อควรระวัง

- **วันที่ "วันนี้" ตั้งหลัง mount** (`useEffect`) ไม่งั้น server กับเครื่องผู้ใช้วันไม่ตรง → hydration error · คอมโพเนนต์เองจัดการเส้น "ตอนนี้" ให้แล้ว
- ใส่ `height` ให้ CalendarWeek/ResourceDay (กรอบเลื่อนในตัว หัววันติดบน) · ResourceTimeline สูงตามจำนวนแถว (`height="auto"`)
- ช่วงเวลาที่แสดง `startHour`–`endHour` · เวลาทำการ `businessHours={[9, 18]}` (นอกช่วงเป็นพื้นจาง · `false` ปิด)
- จอแคบ: CalendarWeek/ResourceDay เลื่อนแนวนอน (คอลัมน์ไม่แคบกว่า `minColumnWidth`) · บนมือถือที่ต้องใช้บ่อย พิจารณาให้มุมมองเริ่มต้นเป็น `ResourceDay` หรือวันเดียว
- ยังไม่มี: ปฏิทินรายเดือน · event ทั้งวัน (all-day) · นัดซ้ำ (recurring) — ขยายนัดซ้ำเป็นรายการ `SchedEvent` ก่อนส่งเข้า
