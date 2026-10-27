import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { ciStyleCss } from '@/lib/ci-css';
import { ciStyleCss as viaStore, DEFAULT_CI } from '@/lib/ci-store';

describe('ci-css: ใช้ใน server component ได้', () => {
  it('ci-store ยัง export ciStyleCss ตัวเดียวกัน (ไม่ทำให้โค้ดเดิมพัง)', () => {
    expect(viaStore).toBe(ciStyleCss);
    expect(ciStyleCss(DEFAULT_CI)).toBeNull();
  });

  it('ไม่ import React หรือไฟล์ที่ใช้ React (โมดูลที่ root layout import ต้องเป็นฝั่ง server ล้วน)', () => {
    const seen = new Set<string>();
    const walk = (rel: string) => {
      if (seen.has(rel)) return;
      seen.add(rel);
      const src = fs.readFileSync(path.join(__dirname, '..', 'src', `${rel}.ts`), 'utf8');
      expect(src, rel).not.toMatch(/from ['"]react['"]/);
      expect(src, rel).not.toMatch(/^['"]use client['"]/m);
      for (const m of src.matchAll(/from ['"]@\/([^'"]+)['"]/g)) walk(m[1]);
    };
    walk('lib/ci-css');
  });
});
