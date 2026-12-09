import { describe, expect, it } from 'vitest';
import { contrast, parseHex, rgbToOklch } from '@/lib/ci-theme';
import { extendPalette, palette, paletteRoles, paletteSlot, paletteVars, PALETTE_SIZE } from '@/lib/palette';
import { CONTROL_ROLES, ciStyleCss, controlVars, defaultRoles, paletteBrand, paletteSource, shuffleRoles } from '@/lib/ci-css';

const rgb = (ch: string) => ch.split(' ').map((n) => Number(n) / 255) as [number, number, number];
const WHITE: [number, number, number] = [1, 1, 1];
const PASTELS = ['#FFE59A', '#FFB5C1', '#B7E1D1', '#A9D3FF'];
const VIVID = ['#FF0000', '#F5A623', '#00B295', '#0057B8', '#7B4BC4'];

describe('palette: สีหมวดหมู่ 3 บทบาท', () => {
  it('ตัวหนังสือบนพื้นของช่องเดียวกันอ่านออก (≥ 4.5:1) ทั้งสองโหมด ทั้งพาสเทลและสีสด', () => {
    for (const hex of [...PASTELS, ...VIVID]) for (const mode of ['light', 'dark'] as const) {
      const r = paletteRoles(hex, mode);
      expect(contrast(rgb(r.fg), rgb(r.bg)), `${hex} ${mode}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('จุด/ไอคอน (solid) ได้ ≥ 3:1 บนพื้นขาว (non-text contrast)', () => {
    for (const hex of [...PASTELS, ...VIVID]) expect(contrast(rgb(paletteRoles(hex, 'light').solid), WHITE), hex).toBeGreaterThanOrEqual(3);
  });

  it('ใส่พาสเทลมา → ใช้เป็นพื้นตามที่ใส่ · ใส่สีสด → ทำเฉดอ่อนให้เป็นพื้น', () => {
    expect(paletteRoles('#FFE59A', 'light').bg).toBe('255 229 154');
    expect(rgbToOklch(rgb(paletteRoles('#FF0000', 'light').bg)).l).toBeGreaterThan(0.9);
  });

  it('เติมให้ครบ 6 ช่อง: ตัดดำ/เทา/สีซ้ำ สีใหม่ห่างเฉดเดิมและสว่างระดับเดียวกับที่ใส่มา', () => {
    const p = extendPalette(['#111111', ...PASTELS, '#ffe59a']);
    expect(p).toHaveLength(PALETTE_SIZE);
    expect(p.slice(0, 4)).toEqual(PASTELS);
    for (const h of p.slice(4)) expect(rgbToOklch(parseHex(h)!).l, h).toBeGreaterThan(0.8); // พาสเทลได้พาสเทล
    expect(extendPalette([])).toHaveLength(PALETTE_SIZE);
  });

  it('สีหลักดำไม่เข้าพาเลต · สีหลักมีเฉดนำหน้า', () => {
    expect(paletteSource('#111111', PASTELS)[0]).toBe('#FFE59A');
    expect(paletteSource('#FF0000', ['#F5A623'])[0]).toBe('#FF0000');
  });

  it('seed เดิมได้ช่องเดิม · เลขลำดับเรียงช่อง 1→6 วนซ้ำ', () => {
    expect(paletteSlot('ลาป่วย')).toBe(paletteSlot('ลาป่วย'));
    expect([0, 1, 5, 6, -1].map(paletteSlot)).toEqual([1, 2, 6, 1, 6]);
    expect(palette(2).bg).toBe('rgb(var(--pal-3-bg))');
    expect(Object.keys(paletteVars(PASTELS, 'light'))).toHaveLength(12);
  });

  it('CSS ของ CI มีพาเลตครบ 6 ช่องทั้งสองโหมด', () => {
    const css = ciStyleCss({ colors: ['#111111', ...PASTELS], harmonize: false, active: true })!;
    expect(css).toContain('--pal-1-bg: 255 229 154 !important;');
    expect(css.match(/--pal-6-solid/g)).toHaveLength(2);
  });
});

describe('โหมดพาเลต (ไม่มีสีหลัก)', () => {
  const base = { colors: ['#FF0000'], harmonize: true, active: true, mode: 'palette' as const };

  it('พาเลตไม่ถึง 3 สีที่ถูกต้อง → null (คงธีมล่าสุดไว้)', () => {
    expect(ciStyleCss({ ...base, palette: ['#FFE59A', 'zzz'] })).toBeNull();
    expect(ciStyleCss({ ...base })).toBeNull();
  });

  it('ไม่มีดำนอกจากตัวหนังสือ: ปุ่ม/ช่องติ๊ก = สีแรกของพาเลต · ตัวหนังสือบนปุ่มเป็นสีเข้ม · มีกฎ auto ให้คอมโพเนนต์หยิบสีเอง', () => {
    const css = ciStyleCss({ ...base, palette: PASTELS, ink: '#111111' })!;
    expect(css).toContain('--brand-600: 255 229 154 !important;');
    expect(css).toContain('--brand-on: 17 17 17 !important;');
    expect(css).not.toContain('--brand-600: 17 17 17');
    expect(css).toContain('--pal-2-bg: 255 181 193 !important;');
    expect(css).toContain('.auto-tile');
    expect(css).toContain('--ink: 17 17 17 !important;');
  });

  it('เส้นขอบ/วงโฟกัส (500) และลิงก์อ่านออกบนพื้นขาว แม้สีแรกเป็นพาสเทล', () => {
    const b = paletteBrand('#FFE59A', '#111111');
    expect(contrast(rgb(b.light['brand-500']), WHITE)).toBeGreaterThanOrEqual(3);
    expect(contrast(rgb(b.light['brand-link']), WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(rgb(b.light['brand-on']), rgb(b.light['brand-600']))).toBeGreaterThanOrEqual(4.5);
  });

  it('สีแรกเข้ม (เช่น ทะเล #219EBC) → ตัวหนังสือบนปุ่มเลือกที่อ่านง่ายกว่าเอง', () => {
    for (const hex of ['#219EBC', '#7C83FD', '#FF7A90', '#D9A066']) {
      const b = paletteBrand(hex, '#111111');
      expect(contrast(rgb(b.light['brand-on']), rgb(b.light['brand-600'])), hex).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('โหมดสีหลักไม่มีกฎ auto (หน้าตาเดิมไม่เปลี่ยน)', () => {
    expect(ciStyleCss({ colors: ['#FF0000'], harmonize: true, active: true })).not.toContain('.auto-tile');
  });

  it('ไม่ใส่สีตัวหนังสือ → ดำตั้งต้น', () => {
    expect(ciStyleCss({ ...base, palette: PASTELS })).toContain('--ink: 17 17 17 !important;');
  });
});

describe('โหมดพาเลต: สีตามชนิดตัวควบคุม', () => {
  const base = { colors: [], harmonize: false, active: true, mode: 'palette' as const, palette: PASTELS, ink: '#111111' };

  it('พาเลต 4 สี → ที่ถูกเลือกวนกลับไปใช้สีที่ใส่มา (ไม่ใช้สีที่ระบบสร้างเติม)', () => {
    expect(defaultRoles(4)).toEqual({ btn: 1, check: 2, switch: 3, fill: 4, sel: 1 });
    expect(defaultRoles(6)).toEqual({ btn: 1, check: 2, switch: 3, fill: 4, sel: 5 });
    expect(Object.values(shuffleRoles(Math.random, 3)).every((v) => v >= 1 && v <= 3)).toBe(true);
  });

  it('ค่าตั้งต้น: ปุ่ม=ช่อง 1 · ช่องติ๊ก=2 · สวิตช์=3 · แถบ=4 (ไม่มีสีไหนคุมทุกชนิด)', () => {
    const css = ciStyleCss(base)!;
    expect(css).toContain('--ctl-btn: 255 229 154 !important;');
    expect(css).toContain('--ctl-check: 255 181 193 !important;');
    expect(css).toContain('--ctl-switch: 183 225 209 !important;');
    expect(css).toContain('--brand-fill: 169 211 255 !important;');
    expect(css).toMatch(/--ctl-sel: \d+ \d+ \d+ !important;/);
  });

  it('เปลี่ยนการจับคู่เองได้', () => {
    expect(ciStyleCss({ ...base, roles: { switch: 2 } })).toContain('--ctl-switch: 255 181 193 !important;');
  });

  it('ตัวหนังสือ/เครื่องหมายบนสีอ่านออก และขอบ ≥ 3:1 ทุกชนิด', () => {
    for (const hex of [...PASTELS, '#219EBC', '#FF7A90']) for (const r of CONTROL_ROLES) {
      const v = controlVars(r.key, hex, '#111111', 'light');
      const on = v[`ctl-${r.key}-on`];
      if (on) expect(contrast(rgb(on), rgb(v[`ctl-${r.key}`])), `${hex} ${r.key}`).toBeGreaterThanOrEqual(4.5);
      const edge = v[`ctl-${r.key}-edge`];
      if (edge) expect(contrast(rgb(edge), WHITE), `${hex} ${r.key}`).toBeGreaterThanOrEqual(3);
    }
  });

  it('สุ่มใหม่: แต่ละชนิดได้ช่องไม่ซ้ำกัน อยู่ในช่วง 1–6', () => {
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 20; k++) {
      const r = shuffleRoles(rand);
      const vals = Object.values(r);
      expect(new Set(vals).size).toBe(vals.length);
      for (const v of vals) expect(v >= 1 && v <= 6).toBe(true);
    }
  });
});

describe('โหมดพาเลต: ส่วนที่เหลือ (ลิงก์ โฟกัส heatmap โลโก้ มุมการ์ด)', () => {
  const base = { colors: [], harmonize: false, active: true, mode: 'palette' as const, palette: PASTELS, ink: '#111111' };

  it('ลิงก์ = สีตัวหนังสือ · วงโฟกัส/ขอบเน้น = สีของ "ที่ถูกเลือก" (≥ 3:1) · heatmap/วงความคืบหน้า = สีของแถบ', () => {
    const css = ciStyleCss(base)!;
    const light = css.split(":root[data-theme='dark']")[0];
    expect(light).toContain('--brand-link: 17 17 17 !important;');
    expect(light).toMatch(/--heat-lo: [\d ]+ !important;/);
    expect(light).toMatch(/--ring-to: [\d ]+ !important;/);
    const b500 = light.match(/--brand-500: ([\d ]+) !important;/)![1];
    expect(contrast(rgb(b500), WHITE)).toBeGreaterThanOrEqual(3);
  });

  it('ปุ่ม/ชิปแบบ dark และโลโก้ไม่เป็นดำในโหมดพาเลต (มีกฎทับ)', () => {
    const css = ciStyleCss(base)!;
    expect(css).toContain('.variant-dark');
    expect(css).toContain('.brand-mark');
    expect(ciStyleCss({ colors: ['#FF0000'], harmonize: true, active: true })).not.toContain('.variant-dark');
  });

  it('มุมการ์ด: ใส่ได้ทั้งสองโหมด · ปกติไม่ทับ', () => {
    expect(ciStyleCss({ ...base, radius: 'round' })).toContain('--card-radius: 32px !important;');
    expect(ciStyleCss({ colors: ['#FF0000'], harmonize: true, active: true, radius: 'soft' })).toContain('--card-radius: 24px !important;');
    expect(ciStyleCss({ ...base, radius: 'default' })).not.toContain('--card-radius');
  });
});

describe('ชุดสำเร็จรูปโหมดสีหลัก', () => {
  it('ปะการัง: ปุ่มเป็นปะการังเข้มที่ตัวหนังสือขาวอ่านออก · สีตกแต่งเพิ่มเข้า accent-3…', async () => {
    const { BRAND_PRESETS } = await import('@/lib/ci-css');
    const p = BRAND_PRESETS.find((x) => x.key === 'coral')!;
    const css = ciStyleCss({ colors: p.colors, harmonize: p.harmonize, active: true, ink: p.ink })!;
    const light = css.split(":root[data-theme='dark']")[0];
    const b600 = light.match(/--brand-600: ([\d ]+) !important;/)![1];
    expect(contrast(rgb(b600), WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(light).toContain('--brand-500: 240 113 103 !important;');
    expect(light).toContain('--accent-500: 0 175 185 !important;');
    expect(light).toContain('--accent3-500: 0 129 167 !important;');
    expect(light).not.toContain('.auto-tile');
  });
});
