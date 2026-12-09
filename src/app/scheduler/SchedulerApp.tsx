'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft, CalendarClock, CalendarDays, Clock, GanttChartSquare, Maximize2, Plus, Trash2, Users } from 'lucide-react';
import { Button, Field, Input } from '@/components/ui';
import { Select } from '@/components/Select';
import { Checkbox } from '@/components/Choice';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Dialog } from '@/components/Overlay';
import { Avatar } from '@/components/Avatar';
import { ThemeToggle } from '@/components/ThemeProvider';
import { toast } from '@/components/feedback';
import { CalendarHeader, CalendarWeek, ResourceDay, ResourceTimeline, dayTitle, weekTitle, type EventChange, type SchedEvent } from '@/components/Scheduler';
import { useLang } from '@/lib/i18n/client';
import { todayYmd, toYmd } from '@/lib/calendar';
import { absMinutes, addDaysYmd, durationLabel, parseDateTime, timeRangeLabel, weekDays } from '@/lib/schedule';
import { cn } from '@/lib/utils';
import { PRESETS, type PresetKey } from './presets';

type View = 'week' | 'day' | 'timeline';
const chart = (n?: number) => `rgb(var(--chart-${((n ?? 0) % 8) + 1}))`;

/** ช่วงนี้ทรัพยากรเดียวกันมีนัดอื่นอยู่ไหม (จองซ้อน) */
function conflict(list: SchedEvent[], id: string | null, next: EventChange) {
  const s = absMinutes(next.start), e = absMinutes(next.end);
  return list.find((x) => x.id !== id && x.resourceId === next.resourceId && absMinutes(x.start) < e && absMinutes(x.end) > s);
}

/**
 * แอปตัวอย่างตารางนัด (หน้า /scheduler แบบเต็มจอ และฝังใน Gallery ด้วย `embedded`)
 * 5 ประเภทงานบนคอมโพเนนต์ชุดเดียว · เลือกทรัพยากรที่แสดง · ลาก/ปรับ/สร้าง · กันจองซ้อน · ข้อมูลอยู่ใน state
 */
export function SchedulerApp({ embedded = false }: { embedded?: boolean }) {
  const { lang } = useLang();
  const [presetKey, setPresetKey] = React.useState<PresetKey>('clinic');
  const preset = PRESETS.find((p) => p.key === presetKey)!;
  const [today, setToday] = React.useState<string | null>(null);
  const [date, setDate] = React.useState<string | null>(null);
  const [events, setEvents] = React.useState<SchedEvent[]>([]);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [view, setView] = React.useState<View>('week');
  const [dir, setDir] = React.useState<-1 | 1>(1);
  const [detail, setDetail] = React.useState<SchedEvent | null>(null);
  const [draft, setDraft] = React.useState<(EventChange & { title: string }) | null>(null);

  // วันนี้ของเครื่องผู้ใช้ (ตั้งหลัง mount กัน server/client ไม่ตรง) · เปลี่ยนประเภท = ข้อมูลชุดใหม่
  React.useEffect(() => { const t = toYmd(todayYmd()); setToday(t); setDate((d) => d ?? t); }, []);
  React.useEffect(() => {
    if (!today) return;
    setEvents(preset.generate(today));
    setSelected(preset.defaultSelected ?? preset.resources.map((r) => r.id));
  }, [presetKey, today]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!date || !today) return <div className={cn('animate-pulse rounded-card bg-ink/[0.04]', embedded ? 'h-[760px]' : 'h-dvh')} />;

  const resources = preset.resources.filter((r) => selected.includes(r.id));
  const shown = events.filter((e) => !e.resourceId || selected.includes(e.resourceId));
  const go = (d: -1 | 1) => { setDir(d); setDate(addDaysYmd(date, d * (view === 'week' ? 7 : 1))); };
  const resName = (id?: string) => preset.resources.find((r) => r.id === id)?.name ?? '';

  const change = (ev: SchedEvent, next: EventChange) => {
    const clash = conflict(events, ev.id, next);
    if (clash) { toast.error(`ช่วงนี้ ${resName(next.resourceId)} มีนัดแล้ว`, { description: `${clash.title} · ${timeRangeLabel(parseDateTime(clash.start)!.min, parseDateTime(clash.end)!.min)}` }); return; }
    setEvents((l) => l.map((e) => (e.id === ev.id ? { ...e, ...next } : e)));
  };
  const create = (slot: EventChange) => setDraft({ ...slot, resourceId: slot.resourceId ?? resources[0]?.id, title: '' });
  const saveDraft = () => {
    if (!draft) return;
    const next = { ...draft, title: draft.title.trim() || preset.newTitle };
    const clash = conflict(events, null, next);
    if (clash) { toast.error(`ช่วงนี้ ${resName(next.resourceId)} มีนัดแล้ว`, { description: clash.title }); return; }
    setEvents((l) => [...l, { id: `n${Date.now()}`, ...next }]);
    setDraft(null);
    toast.success('บันทึกนัดแล้ว', { description: `${next.title} · ${resName(next.resourceId)}` });
  };

  // ห้องประชุม: โชว์ความสามารถจองห้อง — ช่วงที่ผ่านไปแล้วจองไม่ได้ · ป้าย "ว่าง" · ห้องสุดท้ายปิดซ่อมพรุ่งนี้ · สัปดาห์แสดงจันทร์–ศุกร์
  const meeting = preset.key === 'meeting';
  const closedRoom = preset.resources[preset.resources.length - 1];
  const meetingProps = meeting ? {
    blockPast: 'slot' as const, dimPast: true, resourceAvatars: false, nowColor: 'rgb(var(--warn-500))', freeLabels: true, createDuration: 60,
    blocked: [{ resourceId: closedRoom.id, start: `${addDaysYmd(today, 1)}T00:00`, end: `${addDaysYmd(today, 2)}T00:00`, label: 'ปิดซ่อมบำรุง' }],
  } : {};
  const props = { ...meetingProps, events: shown, onEventChange: change, onCreate: create, onEventClick: setDetail, startHour: preset.startHour, endHour: preset.endHour, businessHours: preset.businessHours, step: preset.step, height: '100%', className: 'h-full' };

  // สรุปด้านข้าง: นัดวันนี้ของทรัพยากรที่เลือก + นัดถัดไป
  const todays = shown.filter((e) => e.start.startsWith(today)).sort((a, b) => a.start.localeCompare(b.start));
  const nowStr = (() => { const d = new Date(); return `${today}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; })();
  const next = shown.filter((e) => e.start >= nowStr).sort((a, b) => a.start.localeCompare(b.start))[0];
  const period = view === 'week' ? weekDays(date) : [date];
  const countIn = (rid: string) => events.filter((e) => e.resourceId === rid && period.some((d) => e.start.startsWith(d))).length;

  const toggle = (id: string, on: boolean) => setSelected((s) => (on ? [...s, id] : s.filter((x) => x !== id)));
  const presetSwitch = (
    <>
      <div className="hidden md:block">
        <SegmentedControl<PresetKey> size="sm" label="ประเภทงาน" value={presetKey} onChange={setPresetKey} options={PRESETS.map((p) => ({ value: p.key, label: p.label }))} />
      </div>
      <Select variant="pill" aria-label="ประเภทงาน" value={presetKey} onChange={(e) => setPresetKey(e.target.value as PresetKey)} className="md:hidden">
        {PRESETS.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
      </Select>
    </>
  );

  const sel = detail && parseDateTime(detail.start);
  const selEnd = detail && parseDateTime(detail.end);
  const draftS = draft && parseDateTime(draft.start);
  const draftE = draft && parseDateTime(draft.end);

  return (
    <div className={cn('flex flex-col', embedded ? 'h-[780px] gap-4' : 'h-dvh bg-paper')}>
      {/* แถบบนของแอป (หน้าเต็มจอ) */}
      {!embedded ? (
        <header className="flex flex-wrap items-center gap-3 border-b border-ink/[0.07] bg-surface/80 px-4 py-3 backdrop-blur sm:px-6">
          <Link href="/" aria-label="กลับหน้า Gallery" className="grid size-9 place-items-center rounded-full text-ink-soft transition hover:bg-ink/[0.06] hover:text-ink"><ArrowLeft size={18} /></Link>
          <span className="brand-mark grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-brand-on shadow-[0_8px_20px_-8px_rgb(var(--brand-600)/.8)]"><CalendarClock size={18} /></span>
          <div className="mr-auto min-w-0">
            <p className="truncate font-display text-lg font-semibold leading-tight">ตารางนัดหมาย</p>
            <p className="hidden truncate text-xs text-ink-mute sm:block">ตัวอย่างจาก jb-components · คอมโพเนนต์เดียวใช้ได้หลายประเภทงาน</p>
          </div>
          {/* จอแคบ: ตัวเลือกประเภทงานลงแถวใหม่เต็มความกว้าง */}
          <div className="order-last w-full md:order-none md:w-auto">{presetSwitch}</div>
          <ThemeToggle />
        </header>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {presetSwitch}
          <Link href="/scheduler" className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-pill bg-ink px-4 text-sm font-semibold text-paper transition hover:-translate-y-0.5">
            <Maximize2 size={14} /> เปิดแบบเต็มจอ
          </Link>
        </div>
      )}

      <div className={cn('flex min-h-0 flex-1 gap-4', !embedded && 'p-4 sm:p-6')}>
        {/* แถบข้าง: สรุปวันนี้ + เลือกทรัพยากร */}
        <aside className="hidden w-64 shrink-0 flex-col gap-4 lg:flex">
          <Button onClick={() => create({ start: `${date}T${String(preset.businessHours[0]).padStart(2, '0')}:00`, end: `${date}T${String(preset.businessHours[0] + 1).padStart(2, '0')}:00`, resourceId: resources[0]?.id })} disabled={!resources.length}>
            <Plus size={16} /> {preset.newTitle}
          </Button>
          <section className="rounded-card bg-surface p-4 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-mute">วันนี้</p>
            <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{todays.length}<span className="ml-1.5 text-sm font-normal text-ink-mute">นัด</span></p>
            {next ? (
              <button type="button" onClick={() => setDetail(next)} className="mt-3 w-full rounded-xl bg-brand-50 p-3 text-left transition hover:bg-brand-100">
                <p className="text-[11px] font-semibold text-brand-link">ถัดไป · {timeRangeLabel(parseDateTime(next.start)!.min, parseDateTime(next.end)!.min)}</p>
                <p className="truncate text-sm font-semibold">{next.title}</p>
                <p className="truncate text-xs text-ink-mute">{resName(next.resourceId)}{next.description ? ` · ${next.description}` : ''}</p>
              </button>
            ) : <p className="mt-3 text-xs text-ink-mute">ไม่มีนัดถัดไปแล้ววันนี้</p>}
          </section>
          <section className="min-h-0 flex-1 overflow-auto rounded-card bg-surface p-4 shadow-card">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-mute">{preset.noun}</p>
              <button type="button" onClick={() => setSelected(selected.length === preset.resources.length ? [preset.resources[0].id] : preset.resources.map((r) => r.id))} className="text-xs font-semibold text-brand-link hover:underline">
                {selected.length === preset.resources.length ? 'เลือกคนเดียว' : 'แสดงทั้งหมด'}
              </button>
            </div>
            <ul className="space-y-1">
              {preset.resources.map((r) => (
                <li key={r.id} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1.5 transition hover:bg-ink/[0.03]">
                  <Checkbox aria-label={r.name} checked={selected.includes(r.id)} onChange={(e) => toggle(r.id, e.target.checked)} />
                  <Avatar name={r.name} seed={r.seed ?? 1} size={30} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{r.name}</span>
                    <span className="block truncate text-[11px] text-ink-mute">{r.subtitle}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold tabular-nums text-ink-mute">
                    {countIn(r.id)}<span className="size-2 rounded-full" style={{ background: chart(r.tone) }} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col gap-3">
          <CalendarHeader
            title={view === 'week' ? weekTitle(date, lang) : dayTitle(date, lang)}
            subtitle={`${resources.length}/${preset.resources.length} ${preset.noun} · ลากเพื่อย้าย · ลากบนช่องว่างเพื่อเพิ่ม`}
            direction={dir} onPrev={() => go(-1)} onNext={() => go(1)} onToday={() => { setDir(date > today ? -1 : 1); setDate(today); }}
          >
            <SegmentedControl<View>
              size="sm" label="มุมมอง" value={view} onChange={setView}
              options={[
                { value: 'week', label: 'สัปดาห์', icon: <CalendarDays size={14} /> },
                { value: 'day', label: `ราย${preset.noun}`, icon: <Users size={14} /> },
                { value: 'timeline', label: 'ไทม์ไลน์', icon: <GanttChartSquare size={14} /> },
              ]}
            />
          </CalendarHeader>

          {/* จอแคบ: เลือกทรัพยากรเป็นชิป */}
          <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden">
            {preset.resources.map((r) => {
              const on = selected.includes(r.id);
              return (
                <button key={r.id} type="button" aria-pressed={on} onClick={() => toggle(r.id, !on)}
                  className={cn('flex shrink-0 items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-semibold transition', on ? 'border-transparent bg-surface text-ink shadow-card' : 'border-ink/15 text-ink-mute')}>
                  <span className="size-2 rounded-full" style={{ background: on ? chart(r.tone) : 'rgb(var(--ink) / .25)' }} />{r.name}
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1">
            {!resources.length ? (
              <div className="grid h-full place-items-center rounded-card bg-surface text-sm text-ink-mute shadow-card">เลือก{preset.noun}อย่างน้อย 1 รายการเพื่อดูตาราง</div>
            ) : view === 'week' ? (
              <CalendarWeek key={presetKey} date={date} resources={preset.resources} minColumnWidth={128} hiddenWeekdays={meeting ? [0, 6] : undefined} {...props} />
            ) : view === 'day' ? (
              <ResourceDay key={presetKey} date={date} resources={resources} {...props} />
            ) : (
              <ResourceTimeline key={presetKey} date={date} resources={resources} {...props} />
            )}
          </div>
        </main>
      </div>

      {/* รายละเอียดนัด */}
      <Dialog
        open={!!detail} onClose={() => setDetail(null)} size="sm" title={detail?.title ?? ''} icon={<CalendarDays size={20} />}
        description={detail && sel && selEnd ? `${dayTitle(sel.ymd, lang)} · ${timeRangeLabel(sel.min, selEnd.min)}` : undefined}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDetail(null)}>ปิด</Button>
            <Button variant="danger" onClick={() => {
              const ev = detail!;
              setEvents((l) => l.filter((e) => e.id !== ev.id));
              setDetail(null);
              toast.success('ยกเลิกนัดแล้ว', { description: ev.title, action: { label: 'เลิกทำ', onClick: () => setEvents((l) => [...l, ev]) } });
            }}><Trash2 size={15} /> ยกเลิกนัด</Button>
          </>
        }
      >
        {detail && sel && selEnd && (
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2.5 text-sm">
            <Users size={16} className="text-ink-mute" /><dd>{resName(detail.resourceId)}</dd>
            <Clock size={16} className="text-ink-mute" /><dd>{durationLabel(selEnd.min - sel.min, lang)}</dd>
            {detail.description && <><CalendarClock size={16} className="text-ink-mute" /><dd>{detail.description}</dd></>}
          </dl>
        )}
      </Dialog>

      {/* สร้างนัด */}
      <Dialog
        open={!!draft} onClose={() => setDraft(null)} size="sm" title={preset.newTitle} icon={<Plus size={20} />}
        description={draft && draftS && draftE ? `${dayTitle(draftS.ymd, lang)} · ${timeRangeLabel(draftS.min, draftE.min)} · ${durationLabel(draftE.min - draftS.min, lang)}` : undefined}
        footer={<><Button variant="ghost" onClick={() => setDraft(null)}>ยกเลิก</Button><Button onClick={saveDraft}>บันทึก</Button></>}
      >
        {draft && (
          <form onSubmit={(e) => { e.preventDefault(); saveDraft(); }} className="space-y-4">
            <Field label="ชื่อนัด"><Input autoFocus value={draft.title} placeholder={preset.newTitle} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
            <Field label={preset.noun} as="div">
              <Select value={draft.resourceId ?? ''} onChange={(e) => setDraft({ ...draft, resourceId: e.target.value })}>
                {preset.resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
            </Field>
          </form>
        )}
      </Dialog>
    </div>
  );
}
