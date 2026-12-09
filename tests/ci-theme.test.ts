import { describe, it, expect } from 'vitest';
import { brandScale, ciTheme, contrast, harmonize, parseHex, rgbToOklch, oklchToRgb, toHex } from '@/lib/ci-theme';

const rgb = (channels: string) => channels.split(' ').map((n) => Number(n) / 255) as [number, number, number];

describe('ci-theme: สร้างโทเคนจากสี CI', () => {
  it('อ่าน hex ได้ทั้งแบบสั้น/ยาว/ไม่มี # และปฏิเสธค่าที่ผิด', () => {
    expect(toHex(parseHex('#d60000')!)).toBe('#D60000');
    expect(toHex(parseHex('f00')!)).toBe('#FF0000');
    for (const bad of ['', '#12', 'zzzzzz', '#1234567']) expect(parseHex(bad), bad).toBeNull();
  });

  it('แปลง OKLCH ไป-กลับแล้วได้สีเดิม', () => {
    for (const hex of ['#D60000', '#006989', '#F5A623', '#00B295', '#7B4BC4']) {
      expect(toHex(oklchToRgb(rgbToOklch(parseHex(hex)!)))).toBe(hex);
    }
  });

  it('สีสด (ขาวทับไม่ผ่าน) → ใช้เป็น 500 และหรี่ 600 จนตัวหนังสือขาวผ่าน 4.5:1', () => {
    const s = brandScale('#FF0000');
    expect(s.exactAt).toBe('500');
    expect(s.light['brand-500']).toBe('255 0 0');
    expect(s.whiteOn600).toBeGreaterThanOrEqual(4.5);
  });

  it('สีเข้ม (ขาวทับผ่านอยู่แล้ว) → ใช้เป็น 600 ตรงๆ', () => {
    const s = brandScale('#006989');
    expect(s.exactAt).toBe('600');
    expect(s.light['brand-600']).toBe('0 105 137');
  });

  it('สีอ่อนมาก (เหลือง) ก็ยังได้ 600 ที่ตัวหนังสือขาวอ่านออก', () => {
    const s = brandScale('#FFE600');
    expect(contrast(rgb(s.light['brand-600']), [1, 1, 1])).toBeGreaterThanOrEqual(4.5);
  });

  it('สเกลไล่จากอ่อนไปเข้มเสมอ', () => {
    for (const hex of ['#FF0000', '#006989', '#FFE600', '#7B4BC4']) {
      const l = brandScale(hex).light;
      const lum = ['50', '100', '200', '300', '400', '500', '600', '700'].map((k) => rgbToOklch(rgb(l[`brand-${k}`])).l);
      for (let i = 1; i < lum.length; i++) expect(lum[i], `${hex} ${i}`).toBeLessThan(lum[i - 1]);
    }
  });

  it('harmonize คงเฉดสีของสีรองไว้ และปิดได้', () => {
    const before = rgbToOklch(parseHex('#F5A623')!).h;
    const after = rgbToOklch(parseHex(harmonize('#F5A623', '#006989'))!).h;
    expect(Math.abs(after - before)).toBeLessThan(2);
    expect(ciTheme({ primary: '#006989', secondary: '#F5A623', harmonize: false }).light['accent-500']).toBe('245 166 35');
  });

  it('ใส่สีเดียวก็ได้ สีรอง/ตกแต่งใช้ค่าเริ่มต้น', () => {
    const t = ciTheme({ primary: '#006989', harmonize: false });
    expect(t.light['accent-500']).toBe('245 166 35');
    expect(t.light['accent2-500']).toBe('0 178 149');
  });

  it('สีหลักมืดมาก (ดำ/กรมท่า) → ธีมมืดยกปุ่มให้สว่างขึ้น แต่ตัวหนังสือขาวยังผ่าน 4.5:1', () => {
    for (const hex of ['#111111', '#0E1630']) {
      const t = ciTheme({ primary: hex, harmonize: false });
      expect(t.info.darkLifted, hex).toBe(true);
      const d600 = rgb(t.dark['brand-600']);
      expect(rgbToOklch(d600).l, hex).toBeGreaterThan(0.45);
      expect(contrast(d600, [1, 1, 1]), hex).toBeGreaterThanOrEqual(4.5);
    }
    // ดำยังเป็นเทา (ไม่มีเฉดให้ดัน) · กรมท่ายังเป็นน้ำเงิน
    expect(rgbToOklch(rgb(ciTheme({ primary: '#111111' }).dark['brand-600'])).c).toBeLessThan(0.02);
    expect(rgbToOklch(rgb(ciTheme({ primary: '#0E1630' }).dark['brand-600'])).h).toBeGreaterThan(240);
  });

  it('สีหลักที่สว่างพออยู่แล้ว → ไม่แตะปุ่มของธีมมืด', () => {
    const t = ciTheme({ primary: '#FF0000' });
    expect(t.info.darkLifted).toBe(false);
    expect(t.dark['brand-600']).toBeUndefined();
  });

  it('paper กำหนดเอง → ชนะพื้นที่ย้อมจากสีหลัก และธีมมืดได้พื้นมืดอมเฉดเดียวกัน', () => {
    const t = ciTheme({ primary: '#111111', paper: '#F7F3EF', harmonize: true });
    expect(t.light.paper).toBe('247 243 239');
    const dp = rgbToOklch(rgb(t.dark.paper));
    expect(dp.l).toBeCloseTo(0.19, 2);
    // ความสดต่ำมาก ปัดเป็น 8 บิตแล้วเฉดเพี้ยนได้ราว 20° — แค่ต้องยังอยู่ฝั่งโทนอุ่น (ไม่กลายเป็นเทาอมม่วงของระบบ)
    expect(Math.abs(dp.h - rgbToOklch(parseHex('#F7F3EF')!).h)).toBeLessThan(30);
  });

  it('ink กำหนดเอง → soft/mute อ่านออกบนทั้งพื้นและการ์ดขาว', () => {
    const t = ciTheme({ primary: '#111111', paper: '#F7F3EF', ink: '#111111' });
    expect(t.light.ink).toBe('17 17 17');
    const paper = parseHex('#F7F3EF')!;
    for (const [key, min] of [['ink-soft', 7], ['ink-mute', 4.6]] as const) {
      for (const bg of [paper, [1, 1, 1] as [number, number, number]]) expect(contrast(rgb(t.light[key]), bg), key).toBeGreaterThanOrEqual(min);
    }
    expect(rgbToOklch(rgb(t.light['ink-mute'])).l).toBeGreaterThan(rgbToOklch(rgb(t.light['ink-soft'])).l);
    expect(t.dark.ink).toBeDefined();
  });

  it('สีตกแต่งเพิ่ม → accent3…accent6 (สูงสุด 4 สี ข้ามค่าที่ผิด)', () => {
    const t = ciTheme({ primary: '#111111', harmonize: false, extras: ['#B7E1D1', 'zzz', '#A9D3FF', '#111', '#222', '#333'] });
    expect(t.light['accent3-500']).toBe('183 225 209');
    expect(t.light['accent4-500']).toBe('169 211 255');
    expect(t.light['accent6-500']).toBe('34 34 34');
    expect(t.light['accent7-500']).toBeUndefined();
    expect(t.info.extras).toHaveLength(4);
  });

  it('สีหลักไม่มีเฉด (ดำ) → สีเติม (แถบ/ลวดลาย) ใช้สีรองอัตโนมัติ · ปุ่มและพื้นเน้นยังเป็นสีหลัก', () => {
    const t = ciTheme({ primary: '#111111', secondary: '#FFE59A', harmonize: false });
    expect(t.info.accentLed).toBe(true);
    expect(t.light['brand-fill']).toBe('255 229 154');
    expect(t.dark['brand-fill']).toBe('255 229 154');
    expect(t.light['brand-600']).toBe('17 17 17');
    expect(rgbToOklch(rgb(t.light['brand-100'])).c).toBeLessThan(0.02);
  });

  it('สีหลักมีเฉด → ไม่เปลี่ยนอัตโนมัติ (สั่งเปิด/ปิดเองได้)', () => {
    expect(ciTheme({ primary: '#0057B8' }).info.accentLed).toBe(false);
    expect(ciTheme({ primary: '#0057B8' }).light['brand-fill']).toBeUndefined();
    expect(ciTheme({ primary: '#0057B8', accentLed: true }).light['brand-fill']).toBeDefined();
    expect(ciTheme({ primary: '#111111', accentLed: false }).light['brand-fill']).toBeUndefined();
  });
});
