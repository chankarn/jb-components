import { useSyncExternalStore } from 'react';
import { DEFAULT_DECOR, DEFAULT_SECONDARY } from '@/lib/ci-theme';
import { ciStyleCss, type CiState } from '@/lib/ci-css';
import { STATE_KEY } from '@/lib/ci-script';

export { CI_INIT_SCRIPT, CSS_KEY, STATE_KEY, STYLE_ID } from '@/lib/ci-script';

/**
 * สถานะสี CI ระดับทั้งแอป (หลายหน้า/หลายแท็บใช้ร่วมกัน)
 *
 * - เก็บที่เดียว: `useCiState()` อ่าน · `setCiState()` แก้ · จำใน localStorage · แท็บอื่นเปลี่ยนก็ตามด้วย (storage event)
 * - ตัวทาสีจริงคือ <CiThemeApplier/> ที่ root layout — ไม่ผูกกับหน้าไหน จึงเลือกสีหน้าหลักแล้วไปหน้า dashboard ได้สีเดียวกัน
 * - `ciStyleCss()` อยู่ใน `ci-css.ts` (ฟังก์ชันล้วน ไม่พึ่ง React — server component import ได้ · ที่นี่ re-export ให้เหมือนเดิม) · ผลลัพธ์ถูกเก็บไว้ใน localStorage อีกที (`CSS_KEY`) ให้สคริปต์ใน <head>
 *   (`CI_INIT_SCRIPT`) ทาก่อน React โหลด ไม่เห็นสีตั้งต้นกระพริบทุกครั้งที่เปิดหน้า
 */
export type { CiState };
export { ciStyleCss };

export const DEFAULT_COLORS = ['#FF0000', DEFAULT_SECONDARY, DEFAULT_DECOR];
export const DEFAULT_CI: CiState = { colors: DEFAULT_COLORS, harmonize: true, active: false };

// ── store ────────────────────────────────────────────────────────────────
let state: CiState = DEFAULT_CI;
let hydrated = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function readStorage(): CiState | null {
  try {
    const v = JSON.parse(localStorage.getItem(STATE_KEY) ?? 'null');
    if (!v || !Array.isArray(v.colors) || !v.colors.length) return null;
    return { colors: v.colors.map(String), harmonize: v.harmonize !== false, active: !!v.active };
  } catch {
    return null;
  }
}

/** อ่านค่าที่จำไว้ครั้งเดียวหลัง mount (ฝั่ง server/ตอน hydrate ใช้ค่าตั้งต้นก่อน กัน HTML ไม่ตรงกัน) + ตามแท็บอื่น */
export function hydrateCi() {
  if (hydrated) return;
  hydrated = true;
  const v = readStorage();
  if (v) { state = v; emit(); }
  window.addEventListener('storage', (e) => {
    if (e.key !== STATE_KEY) return;
    state = readStorage() ?? DEFAULT_CI;
    emit();
  });
}

export function setCiState(patch: Partial<CiState>) {
  state = { ...state, ...patch };
  try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch { /* ใช้ได้โดยไม่จำค่า */ }
  emit();
}

export const resetCi = () => setCiState({ ...DEFAULT_CI });

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useCiState = (): CiState => useSyncExternalStore(subscribe, () => state, () => DEFAULT_CI);
