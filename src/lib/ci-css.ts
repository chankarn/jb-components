import { ciTheme, ciThemeCss, parseHex, toHex } from '@/lib/ci-theme';
import { chartThemeCss } from '@/lib/chart-palette';

/**
 * สถานะสี CI ระดับทั้งแอป (หลายหน้า/หลายแท็บใช้ร่วมกัน) — ดู `ci-store.ts`
 */
export type CiState = {
  /** ลำดับ = บทบาท: หลัก → รอง → ตกแต่ง (สีที่ 4 ขึ้นไปสำรอง) */
  colors: string[];
  /** ปรับโทนสีรอง/ตกแต่ง/พื้นหลังให้เข้ากับสีหลัก */
  harmonize: boolean;
  /** false = ใช้สีตั้งต้นของระบบ (globals.css) */
  active: boolean;
};

const valid = (s: string | undefined) => !!s && parseHex(s) !== null;
const norm = (s: string) => toHex(parseHex(s)!);

/**
 * CSS ที่ทับตัวแปรสีทั้งหมด (แบรนด์ + สีกราฟ) · null = ไม่ต้องทาอะไร (ปิดอยู่ หรือสีหลักยังพิมพ์ไม่ครบ)
 *
 * ฟังก์ชันล้วน ไม่พึ่ง React — import จาก server component (root layout) ได้ ใช้ไฟล์นี้ ไม่ใช่ `ci-store`
 * (ci-store ใช้ hook จึงใช้ได้เฉพาะฝั่ง client)
 */
export function ciStyleCss(s: CiState): string | null {
  if (!s.active || !valid(s.colors[0])) return null;
  const [primary, secondary, decor] = s.colors.slice(0, 3).map((c) => (valid(c) ? norm(c) : undefined));
  const theme = ciTheme({ primary: primary!, secondary, decor, harmonize: s.harmonize });
  return `${ciThemeCss(theme)}\n${chartThemeCss({ primary: primary!, secondary: theme.info.secondary, decor: theme.info.decor })}`;
}
