'use client';

import { useMemo } from 'react';
import { ArrowDown, ArrowLeftRight, ArrowUp, Palette, Plus, RotateCcw, Shuffle, X } from 'lucide-react';
import { Button, Chip, Field, Input } from '@/components/ui';
import { PillSwitch } from '@/components/PillSwitch';
import { SegmentedControl } from '@/components/SegmentedControl';
import { MAX_EXTRAS, ciTheme, parseHex, toHex } from '@/lib/ci-theme';
import { chartPalette, checkPalette, similarCiPairs } from '@/lib/chart-palette';
import { resetCi, setCiState, useCiState } from '@/lib/ci-store';
import { BRAND_PRESETS, CARD_RADIUS, CONTROL_ROLES, DEFAULT_NEUTRAL, defaultRoles, type CardRadius, MAX_PALETTE, MIN_PALETTE, PALETTE_PRESETS, paletteBrand, paletteSource, shuffleRoles } from '@/lib/ci-css';
import { extendPalette, paletteVars } from '@/lib/palette';
import { cn } from '@/lib/utils';

/**
 * แผงใส่สี CI: ใส่อย่างน้อย 1 สี (ได้หลายสี) แล้วทั้งแอปเปลี่ยนตามทันที (ทุกหน้า รวมถึง /dashboard)
 * ลำดับของสี = บทบาท (หลัก → รอง → ตกแต่ง) · สลับ/เลื่อนลำดับเพื่อเปลี่ยนว่าสีไหนใช้ตรงไหน
 * ค่าอยู่ใน store กลาง (`lib/ci-store`) จำไว้ในเบราว์เซอร์นี้ — แผงนี้วางกี่หน้าก็ได้ แก้ที่ไหนก็ได้ผลเหมือนกัน
 */
const ROLES = [
  { name: 'สีหลัก', where: 'ปุ่ม แท็บ เส้นใต้ ลิงก์ วงแหวนความคืบหน้า' },
  { name: 'สีรอง', where: 'ภาพประกอบ (โฟลเดอร์ใน EmptyState) ลวดลาย' },
  { name: 'ตกแต่ง', where: 'ลวดลายเสริม จุด/เส้นประใน Backdrop' },
];
// สีที่ 4–7 = สีตกแต่งเพิ่ม (accent-3 … accent-6)
const extraRole = (i: number) => (i >= 3 && i < 3 + MAX_EXTRAS ? { name: 'ตกแต่งเพิ่ม', where: `ชิป blob การ์ด · คลาส bg-accent-${i}` } : undefined);
const SUGGEST = ['#006989', '#7B4BC4', '#D63C76', '#0E8C8C', '#E8302F', '#3FA3C2', '#F5A623', '#00B295'];

const valid = (s: string) => parseHex(s) !== null;
const norm = (s: string) => toHex(parseHex(s)!);
const rgbOf = (channels: string) => `rgb(${channels.split(' ').join(',')})`;

/** แผงแก้สี CI — แก้ค่าใน store กลาง (`lib/ci-store`) ส่วนการทาสีทั้งแอปทำโดย <CiThemeApplier/> ที่ root layout */
export function CiPanel() {
  const { mode = 'brand', active, palette: pal, paper, ink, stash, radius = 'default' } = useCiState();
  // สลับโหมด: เก็บพื้น/ตัวหนังสือของโหมดเดิม แล้วคืนของโหมดใหม่ (พื้นครีมของพาสเทลไม่ค้างไปโหมดสีหลัก)
  // เปิดโหมดพาเลตครั้งแรก (ยังไม่มีพาเลต) → เริ่มจากชุดสำเร็จรูปแรก ให้เห็นผลทันที
  const switchMode = (m: 'brand' | 'palette') => {
    if (m === mode) return;
    const nextStash = { ...stash, [mode]: { paper, ink } };
    const first = PALETTE_PRESETS[0];
    if (m === 'palette' && !pal?.length) setCiState({ mode: m, active: true, palette: first.palette, neutral: first.neutral, paper: first.paper, ink: first.ink, stash: nextStash });
    else setCiState({ mode: m, active: true, paper: stash?.[m]?.paper, ink: stash?.[m]?.ink, stash: nextStash });
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Chip tone={active ? 'dark' : 'mute'}>{active ? 'กำลังใช้สี CI' : 'ใช้สีตั้งต้นของระบบ'}</Chip>
        <SegmentedControl<'brand' | 'palette'>
          label="รูปแบบสี" value={mode} onChange={switchMode}
          options={[{ value: 'brand', label: 'สีหลัก + สีรอง' }, { value: 'palette', label: 'พาเลตหลายสี', icon: <Palette size={14} /> }]}
        />
        <span className="ml-auto flex items-center gap-2 text-xs font-semibold text-ink-soft">
          มุมการ์ด
          <SegmentedControl<CardRadius>
            size="sm" label="มุมการ์ด" value={radius} onChange={(r) => setCiState({ radius: r === 'default' ? undefined : r, active: true })}
            options={(Object.keys(CARD_RADIUS) as CardRadius[]).map((k) => ({ value: k, label: CARD_RADIUS[k].name }))}
          />
        </span>
        <Button size="sm" variant="ghost" onClick={() => resetCi()}><RotateCcw size={14} /> รีเซ็ต</Button>
      </div>
      <p className="text-xs text-ink-mute">
        {mode === 'brand'
          ? 'แบรนด์มีสีหลักสีเดียว: ปุ่ม แท็บ ลิงก์ พื้นเน้น เป็นเฉดของสีหลัก · สีรอง/ตกแต่งใช้กับภาพประกอบและลวดลาย'
          : 'ไม่มีสีหลัก: ตัวควบคุมแต่ละชนิด (ปุ่ม ช่องติ๊ก สวิตช์ แถบ ที่ถูกเลือก) ได้คนละสีจากพาเลต · ชิป แท็ก กรอบไอคอนการ์ด Avatar หยิบสีเองต่อรายการ · สีเข้มมีแค่ตัวหนังสือ'}
      </p>
      {mode === 'brand' ? <BrandEditor /> : <PaletteEditor />}
    </div>
  );
}

/** โหมดพาเลต: ชุดสี 3–6 สี + สีโครง + พื้น/ตัวหนังสือ + ชุดสำเร็จรูป */
function PaletteEditor() {
  const { palette: pal = [], neutral, paper, ink, roles: savedRoles } = useCiState();
  const roles = { ...defaultRoles((pal.length ? pal : PALETTE_PRESETS[0].palette).filter(valid).length), ...savedRoles };
  const list = pal.length ? pal : PALETTE_PRESETS[0].palette;
  const update = (next: string[]) => setCiState({ palette: next, active: true, mode: 'palette' });
  const validCount = list.filter(valid).length;
  // สีจริงของ 6 ช่อง (ที่ใส่มา + ที่ระบบเติม) และบทบาทของแต่ละช่อง
  const fullHex = useMemo(() => extendPalette(list.filter(valid).map(norm)), [list]);
  const full = useMemo(() => (validCount >= MIN_PALETTE ? paletteVars(fullHex, 'light') : null), [fullHex, validCount]);
  // ปุ่มหลัก = สีแรกของพาเลต · ตัวหนังสือบนปุ่ม = สีตัวหนังสือหรือขาว (ตามที่ระบบเลือก)
  const btn = useMemo(() => {
    const ok = list.filter(valid).map(norm);
    if (ok.length < MIN_PALETTE) return { bg: 'transparent', on: 'inherit' };
    const hex = extendPalette(ok)[roles.btn - 1];
    const b = paletteBrand(hex, ink && valid(ink) ? norm(ink) : neutral && valid(neutral) ? norm(neutral) : DEFAULT_NEUTRAL);
    return { bg: hex, on: rgbOf(b.light['brand-on']) };
  }, [list, ink, neutral, roles.btn]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-soft">ชุดสำเร็จรูป</span>
        {PALETTE_PRESETS.map((p) => (
          <button
            key={p.key} type="button" onClick={() => setCiState({ mode: 'palette', active: true, palette: p.palette, neutral: p.neutral, paper: p.paper, ink: p.ink, roles: undefined })}
            className="inline-flex items-center gap-2 rounded-pill border border-ink/10 bg-surface py-1 pl-1.5 pr-3 text-xs font-semibold text-ink transition hover:border-ink/30"
          >
            <span className="flex -space-x-1">{p.palette.slice(0, 4).map((c) => <span key={c} className="size-4 rounded-full ring-2 ring-surface" style={{ background: c }} />)}</span>
            {p.name}
          </button>
        ))}
      </div>

      <ul className="grid gap-2 sm:grid-cols-2">
        {list.map((c, i) => {
          const ok = valid(c);
          return (
            <li key={i} className="flex items-start gap-3 rounded-2xl border border-ink/10 p-3">
              <label className="relative mt-6 h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-ink/15" style={{ background: ok ? norm(c) : 'transparent' }} title="เลือกสี">
                <input type="color" aria-label={`เลือกสีพาเลตที่ ${i + 1}`} value={ok ? norm(c).toLowerCase() : '#000000'} onChange={(e) => update(list.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)))} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
              <div className="min-w-0 flex-1">
                <Field label={`สีที่ ${i + 1}`} error={ok ? undefined : 'รหัสสีไม่ถูกต้อง'}>
                  <Input value={c} onChange={(e) => update(list.map((x, j) => (j === i ? e.target.value : x)))} spellCheck={false} className="font-mono uppercase" />
                </Field>
              </div>
              <div className="flex shrink-0 gap-1 pt-6">
                <IconBtn label="เลื่อนขึ้น" disabled={i === 0} onClick={() => { const n = [...list]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; update(n); }}><ArrowUp size={15} /></IconBtn>
                <IconBtn label="ลบสีนี้" disabled={list.length <= MIN_PALETTE} onClick={() => update(list.filter((_, j) => j !== i))}><X size={15} /></IconBtn>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" variant="outline" disabled={list.length >= MAX_PALETTE} onClick={() => update([...list, extendPalette(list.filter(valid))[list.filter(valid).length] ?? '#A9D3FF'])}>
          <Plus size={14} /> เพิ่มสี
        </Button>
        <span className="text-[11px] text-ink-mute">อย่างน้อย {MIN_PALETTE} สี สูงสุด {MAX_PALETTE} สี · ใส่ไม่ครบ {MAX_PALETTE} ระบบสร้างเฉดที่เข้ากันเติมให้ · ปุ่ม &quot;เพิ่มสี&quot; เสนอสีที่ห่างจากสีเดิมให้</span>
      </div>

      {full && (
        <div className="space-y-2 rounded-2xl border border-ink/10 p-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold text-ink-soft">สีของตัวควบคุมแต่ละชนิด (ชนิดเดียวกันสีเดียวกันทุกตัว)</p>
            <Button size="sm" variant="outline" className="ml-auto" onClick={() => setCiState({ roles: shuffleRoles(Math.random, list.filter(valid).length), active: true })}><Shuffle size={14} /> สุ่มใหม่</Button>
          </div>
          {CONTROL_ROLES.map((r) => (
            <div key={r.key} role="radiogroup" aria-label={r.name} className="flex flex-wrap items-center gap-2">
              <span className="w-48 text-xs text-ink">{r.name}</span>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n} type="button" role="radio" aria-checked={roles[r.key] === n} aria-label={`ช่อง ${n}`}
                  onClick={() => setCiState({ roles: { ...roles, [r.key]: n }, active: true })}
                  className={cn('size-7 rounded-full border border-ink/10 transition', roles[r.key] === n ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : 'hover:scale-110')}
                  style={{ background: fullHex[n - 1] }}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <OptionalColor label="ตัวหนังสือ (ink)" hint={`ว่าง = ${DEFAULT_NEUTRAL} · สีเข้มสีเดียวของโหมดนี้ (รวมตัวหนังสือบนปุ่มพาสเทล)`} value={ink} onChange={(v) => setCiState({ ink: v, neutral: undefined, active: true })} />
        <OptionalColor label="พื้นหลัง (paper)" hint="ว่าง = ตามระบบ" value={paper} onChange={(v) => setCiState({ paper: v, active: true })} />
      </div>

      {validCount < MIN_PALETTE && <p role="alert" className="text-xs font-semibold text-danger-700">ต้องมีสีที่ถูกต้องอย่างน้อย {MIN_PALETTE} สี (ตอนนี้ {validCount}) — ระบบคงสีล่าสุดไว้จนกว่าจะครบ</p>}
      {full && (
        <div className="space-y-3 rounded-2xl bg-ink/[.04] p-4">
          <p className="text-xs font-semibold text-ink-soft">ตัวอย่างที่ระบบสร้าง</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="h-9 rounded-pill px-4 text-xs font-semibold leading-9" style={{ background: btn.bg, color: btn.on }}>ปุ่มหลัก</span>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <span key={n} className="inline-flex items-center gap-1.5 rounded-pill py-1 pl-2 pr-3 text-xs font-semibold" style={{ background: rgbOf(full[`pal-${n}-bg`]), color: rgbOf(full[`pal-${n}-fg`]) }}>
                <span className="size-2 rounded-full" style={{ background: rgbOf(full[`pal-${n}-solid`]) }} />ช่อง {n}{n > validCount ? ' (สร้างให้)' : ''}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-ink-mute">ตัวหนังสือบนพื้นแต่ละช่องอ่านออก ≥ 4.5:1 · จุด ≥ 3:1 บนพื้นขาว · โหมดมืดสร้างให้เอง · สีกราฟสร้างจาก 3 สีแรกของพาเลต</p>
        </div>
      )}
    </div>
  );
}

/** โหมดสีหลัก + สีรอง (แบบเดิม) */
function BrandEditor() {
  const { colors, harmonize: tune, active, paper, ink, accentLed } = useCiState();

  // ใช้แค่ 3 สีแรก (หลัก/รอง/ตกแต่ง) · สีที่ 4 ขึ้นไปเป็นสำรอง
  const roleKey = colors.slice(0, 3).join('|');
  const extrasKey = colors.slice(3).join('|');
  const theme = useMemo(() => {
    const [primary, secondary, decor] = roleKey.split('|').map((c) => (valid(c) ? norm(c) : undefined));
    const extras = extrasKey ? extrasKey.split('|').filter(valid) : [];
    return primary ? ciTheme({ primary, secondary, decor, harmonize: tune, extras, paper: paper && valid(paper) ? paper : undefined, ink: ink && valid(ink) ? ink : undefined, accentLed }) : null;
  }, [roleKey, extrasKey, tune, paper, ink, accentLed]);

  // สีกราฟ (--chart-N): ช่อง 1–3 ตามสีหลัก/รอง/ตกแต่งที่ระบบสร้าง (หลังปรับโทน) แล้วบีบเข้าเกณฑ์ตาบอดสีของกราฟ
  const chartCi = useMemo(() => {
    const primary = roleKey.split('|')[0];
    return theme && valid(primary) ? { primary: norm(primary), secondary: theme.info.secondary, decor: theme.info.decor } : null;
  }, [roleKey, theme]);
  const chartChecks = useMemo(
    () => (chartCi ? (['light', 'dark'] as const).map((m) => ({ mode: m, hexes: chartPalette(chartCi, m), check: checkPalette(chartPalette(chartCi, m), m) })) : null),
    [chartCi],
  );

  // พาเลต 6 ช่อง (สีหมวดหมู่) ที่ระบบจะสร้าง — ดูเฉพาะโหมดสว่างในแผง
  const pal = useMemo(() => (theme && chartCi ? paletteVars(paletteSource(chartCi.primary, [theme.info.secondary, theme.info.decor, ...theme.info.extras]), 'light') : null), [theme, chartCi]);

  const similar = useMemo(() => (chartChecks ? similarCiPairs(chartChecks[0].hexes.slice(0, 3)) : []), [chartChecks]);

  const update = (next: string[]) => setCiState({ colors: next, active: true });
  const setAt = (i: number, v: string) => update(colors.map((c, j) => (j === i ? v : c)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...colors];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update(next);
  };
  const add = () => update([...colors, SUGGEST.find((s) => !colors.map((c) => c.toUpperCase()).includes(s)) ?? '#7B4BC4']);
  const remove = (i: number) => update(colors.filter((_, j) => j !== i));
  const reset = () => resetCi();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-soft">ชุดสำเร็จรูป</span>
        {BRAND_PRESETS.map((p) => (
          <button
            key={p.key} type="button" onClick={() => setCiState({ mode: 'brand', active: true, colors: p.colors, harmonize: p.harmonize, paper: p.paper, ink: p.ink, accentLed: undefined })}
            className="inline-flex items-center gap-2 rounded-pill border border-ink/10 bg-surface py-1 pl-1.5 pr-3 text-xs font-semibold text-ink transition hover:border-ink/30"
          >
            <span className="flex -space-x-1">{p.colors.slice(0, 4).map((c) => <span key={c} className="size-4 rounded-full ring-2 ring-surface" style={{ background: c }} />)}</span>
            {p.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            ปรับโทนให้เข้ากัน
            <PillSwitch label="ปรับโทนให้เข้ากัน" index={tune ? 1 : 0} onChange={(i) => setCiState({ harmonize: i === 1, active: true })} options={['ปิด', 'เปิด']} />
          </span>
          <span className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
            สีรองเป็นสีเน้น
            <SegmentedControl<'auto' | 'on' | 'off'>
              size="sm" label="ใช้สีรองเป็นสีเน้น (พื้นเน้น แถบความคืบหน้า ตัวเลื่อน)"
              value={accentLed === undefined ? 'auto' : accentLed ? 'on' : 'off'}
              onChange={(v) => setCiState({ accentLed: v === 'auto' ? undefined : v === 'on', active: true })}
              options={[{ value: 'auto', label: 'อัตโนมัติ' }, { value: 'on', label: 'เปิด' }, { value: 'off', label: 'ปิด' }]}
            />
          </span>
          {colors.length >= 2 && (
            <Button size="sm" variant="outline" onClick={() => move(0, 1)}><ArrowLeftRight size={14} /> สลับสีหลัก↔สีรอง</Button>
          )}
        </div>
      </div>

      <ul className="space-y-2">
        {colors.map((c, i) => {
          const ok = valid(c);
          const role = ROLES[i] ?? extraRole(i);
          return (
            <li key={i} className="flex flex-wrap items-start gap-3 rounded-2xl border border-ink/10 p-3 sm:flex-nowrap">
              <div className="w-24 shrink-0 pt-1">
                <p className={cn('text-sm font-bold', role ? 'text-ink' : 'text-ink-mute')}>{role?.name ?? `สีที่ ${i + 1}`}</p>
                <p className="text-[11px] leading-snug text-ink-mute">{role ? `#${i + 1}` : 'สำรอง ยังไม่ได้ใช้'}</p>
              </div>
              {/* ช่องสี: กดที่สี่เหลี่ยมเพื่อเปิดตัวเลือกสีของเครื่อง หรือพิมพ์รหัส hex ในช่องข้างๆ */}
              <label className="relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-ink/15 shadow-card" style={{ background: ok ? norm(c) : 'transparent' }} title="เลือกสี">
                <input type="color" aria-label={`เลือก${role?.name ?? `สีที่ ${i + 1}`}`} value={ok ? norm(c).toLowerCase() : '#000000'} onChange={(e) => setAt(i, e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" />
              </label>
              <div className="min-w-[9rem] flex-1">
                <Field label="รหัสสี" error={ok ? undefined : 'รหัสสีไม่ถูกต้อง เช่น #D60000'} hint={role?.where}>
                  <Input value={c} onChange={(e) => setAt(i, e.target.value)} spellCheck={false} className="font-mono uppercase" />
                </Field>
              </div>
              <div className="flex shrink-0 gap-1 pt-6">
                <IconBtn label="เลื่อนขึ้น" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={15} /></IconBtn>
                <IconBtn label="เลื่อนลง" disabled={i === colors.length - 1} onClick={() => move(i, 1)}><ArrowDown size={15} /></IconBtn>
                <IconBtn label="ลบสีนี้" disabled={colors.length === 1} onClick={() => remove(i)}><X size={15} /></IconBtn>
              </div>
            </li>
          );
        })}
      </ul>

      <Button size="sm" variant="outline" onClick={add}><Plus size={14} /> เพิ่มสี</Button>

      {/* พื้นหลัง/ตัวหนังสือ: ไม่บังคับ · ว่าง = ตามระบบ */}
      <div className="grid gap-3 sm:grid-cols-2">
        <OptionalColor label="พื้นหลัง (paper)" hint="ว่าง = ตามระบบ · ธีมมืดได้พื้นมืดอมเฉดเดียวกัน" value={paper} onChange={(v) => setCiState({ paper: v, active: true })} />
        <OptionalColor label="ตัวหนังสือ (ink)" hint="ว่าง = ตามระบบ · สีรอง/จางสร้างให้ อ่านออกตามเกณฑ์เสมอ" value={ink} onChange={(v) => setCiState({ ink: v, active: true })} />
      </div>

      {theme && (
        <div className="space-y-3 rounded-2xl bg-ink/[.04] p-4">
          <p className="text-xs font-semibold text-ink-soft">ผลลัพธ์ที่ระบบสร้างให้</p>
          <div className="flex flex-wrap items-end gap-1.5">
            {['50', '100', '200', '300', '400', '500', '600', '700'].map((k) => (
              <div key={k} className="flex flex-col items-center gap-1">
                <span className={cn('h-9 w-9 rounded-lg border border-ink/10', theme.info.exactAt === k && 'ring-2 ring-ink ring-offset-2 ring-offset-surface')} style={{ background: rgbOf(theme.light[`brand-${k}`]) }} />
                <span className="text-[10px] tabular-nums text-ink-mute">{k}</span>
              </div>
            ))}
            <span className="ml-2 h-9 rounded-pill px-3 text-xs font-semibold leading-9 text-brand-on" style={{ background: rgbOf(theme.light['brand-600']) }}>
              ตัวหนังสือขาวบน 600 · {theme.info.whiteOn600.toFixed(1)}:1 {theme.info.whiteOn600 >= 4.5 ? '✓' : '✗'}
            </span>
          </div>
          {theme.info.accentLed && (
            <p className="flex flex-wrap items-center gap-2 text-[11px] text-ink-mute">
              <span className="h-6 w-16 rounded-pill bg-brand-100" /><span className="h-1.5 w-16 rounded-pill bg-brand-fill" />
              สีรองเป็นสีเน้น: พื้นที่ถูกเลือก ชิป แถบความคืบหน้า ตัวเลื่อน ใช้สีรอง · สีหลักใช้กับปุ่มทึบ ขอบโฟกัส และลิงก์
            </p>
          )}
          {theme.info.darkLifted && (
            <p className="flex flex-wrap items-center gap-2 text-[11px] text-ink-mute">
              <span className="h-6 rounded-pill px-2.5 text-[11px] font-semibold leading-6 text-brand-on" style={{ background: rgbOf(theme.dark['brand-600']) }}>ปุ่มในโหมดมืด</span>
              สีหลักมืดมาก ถ้าใช้ตรงๆ ปุ่มจะจมหายบนพื้นมืด ระบบจึงยกให้สว่างขึ้นเฉพาะโหมดมืด
            </p>
          )}
          <p className="text-[11px] text-ink-mute">
            กรอบดำ = สี CI ที่ใส่ตรงๆ (ช่อง {theme.info.exactAt}) · {theme.info.exactAt === '500' ? 'สีนี้สดเกินให้ตัวหนังสือขาวทับ ระบบหรี่เป็น 600 ให้ใช้กับปุ่ม' : 'สีนี้เข้มพอให้ตัวหนังสือขาวทับ ระบบใช้เป็น 600 และทำ 500 ให้สดขึ้นสำหรับไอคอน/เส้น'}
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-ink-soft">
            <Swatch label="สีรองที่ใช้จริง" hex={theme.info.secondary} given={colors[1]} tuned={tune} />
            <Swatch label="สีตกแต่งที่ใช้จริง" hex={theme.info.decor} given={colors[2]} tuned={tune} />
          </div>

          {pal && (
            <div className="space-y-2 border-t border-ink/10 pt-3">
              <p className="text-xs font-semibold text-ink-soft">พาเลต 6 ช่อง (สีหมวดหมู่: ชิป ไอคอนในการ์ด จุดในรายการ — แต่ละรายการได้สีของตัวเอง)</p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <span key={n} className="inline-flex items-center gap-1.5 rounded-pill py-1 pl-2 pr-3 text-xs font-semibold" style={{ background: rgbOf(pal[`pal-${n}-bg`]), color: rgbOf(pal[`pal-${n}-fg`]) }}>
                    <span className="size-2 rounded-full" style={{ background: rgbOf(pal[`pal-${n}-solid`]) }} />ช่อง {n}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-ink-mute">ช่องที่สีไม่พอ ระบบสร้างเฉดใหม่ที่ห่างจากสีเดิมให้ (สว่าง/สดระดับเดียวกับที่ใส่มา) · ตัวหนังสือบนพื้นอ่านออก ≥ 4.5:1 · จุด ≥ 3:1</p>
            </div>
          )}

          {chartChecks && (
            <div className="space-y-2 border-t border-ink/10 pt-3">
              <p className="text-xs font-semibold text-ink-soft">สีกราฟ 8 ช่อง (ช่อง 1–3 = สีหลัก/รอง/ตกแต่ง ช่อง 4–8 สร้างจากชุดสีนี้เอง ความสดระดับเดียวกัน)</p>
              {chartChecks.map(({ mode, hexes, check }) => (
                <div key={mode} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="w-12 text-[11px] text-ink-mute">{mode === 'light' ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
                  <span className="flex gap-1">{hexes.map((h, i) => <span key={i} title={h} className="size-5 rounded-md border border-ink/10" style={{ background: h }} />)}</span>
                  <span className={cn('text-[11px] font-semibold', check.ok ? 'text-ok-700' : 'text-danger-700')}>
                    {check.ok ? '✓ ผ่านเกณฑ์ตาบอดสี' : '✗ ไม่ผ่านเกณฑ์'} · ΔE {check.cvd.toFixed(1)}/{check.normal.toFixed(1)}
                  </span>
                  {check.lowContrast.length > 0 && <span className="text-[11px] text-ink-mute">{check.lowContrast.length} สีคอนทราสต์ต่ำ — กราฟมี label/ตารางข้อมูลช่วยอ่านเสมอ</span>}
                </div>
              ))}
              {similar.length > 0 && (
                <p role="alert" className="rounded-lg bg-warn-50 px-3 py-2 text-[11px] font-semibold text-warn-700">
                  ⚠ {similar.map(([i, j]) => `${ROLES[i].name}กับ${ROLES[j].name}`).join(' · ')} ในกราฟแทบแยกกันไม่ออก (ΔE {Math.min(...similar.map((x) => x[2])).toFixed(0)} · ควร ≥ 15) —
                  ลองเปลี่ยนสีใดสีหนึ่งให้ต่างเฉดหรือต่างความสว่างมากขึ้น (เช่น สีอ่อนมากอย่าง Almond จะถูกดันให้เข้มจนกลายเป็นเฉดเดียวกับสีหลัก)
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Swatch({ label, hex, given, tuned }: { label: string; hex: string; given?: string; tuned: boolean }) {
  const source = given && valid(given) ? norm(given) : null;
  return (
    <span className="flex items-center gap-2">
      <span className="h-6 w-6 rounded-md border border-ink/10" style={{ background: hex }} />
      {label} <span className="font-mono">{hex}</span>
      <span className="text-ink-mute">{!source ? '(ค่าเริ่มต้น)' : tuned && source !== hex ? `(ปรับจาก ${source})` : ''}</span>
    </span>
  );
}

function OptionalColor({ label, hint, value, onChange }: { label: string; hint: string; value?: string; onChange: (v: string | undefined) => void }) {
  const ok = !value || valid(value);
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-ink/10 p-3">
      <label className="relative mt-6 h-10 w-10 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-ink/15" style={{ background: value && ok ? norm(value) : 'repeating-conic-gradient(rgb(var(--ink)/.08) 0 25%, transparent 0 50%) 0 0/10px 10px' }} title="เลือกสี">
        <input type="color" aria-label={`เลือก${label}`} value={value && ok ? norm(value).toLowerCase() : '#ffffff'} onChange={(e) => onChange(e.target.value.toUpperCase())} className="absolute inset-0 cursor-pointer opacity-0" />
      </label>
      <div className="min-w-0 flex-1">
        <Field label={label} hint={hint} error={ok ? undefined : 'รหัสสีไม่ถูกต้อง เช่น #F7F3EF'}>
          <Input value={value ?? ''} placeholder="ตามระบบ" onChange={(e) => onChange(e.target.value || undefined)} spellCheck={false} className="font-mono uppercase" />
        </Field>
      </div>
      {value && <div className="pt-6"><IconBtn label={`ล้าง${label}`} onClick={() => onChange(undefined)}><X size={15} /></IconBtn></div>}
    </div>
  );
}

function IconBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-full text-ink-mute transition hover:bg-ink/8 hover:text-ink disabled:pointer-events-none disabled:opacity-30">
      {children}
    </button>
  );
}
