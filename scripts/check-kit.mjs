#!/usr/bin/env node
/**
 * ตรวจ kit.json (manifest ที่ autopilot / install-kit.mjs อ่าน) ให้ตรงกับคลังจริง
 * รัน: npm run kit:check (รันทุกครั้งที่เพิ่ม/ลบ/ย้ายไฟล์ใน src หรือเปลี่ยน dependency)
 *
 * ตรวจ: ทุก path ใน copy มีอยู่จริง · dependency ตรงกับ package.json · ชื่อคอมโพเนนต์มีไฟล์จริง · ทุกไฟล์ใน src/components อยู่ในรายการ
 * · template ของ brand ถูก import ฝั่ง server ได้ (ไฟล์ที่ไล่ตาม @/ ไม่ใช้ React และไม่เป็น 'use client')
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const kit = JSON.parse(read('kit.json'));
const pkg = JSON.parse(read('package.json'));
const errors = [];
const err = (m) => errors.push(m);

for (const c of kit.copy || []) if (!exists(c.from)) err(`copy: ไม่มี ${c.from}`);

const all = { ...pkg.dependencies, ...pkg.devDependencies };
for (const d of [...(kit.dependencies || []), ...(kit.devDependencies || [])]) {
  const at = d.lastIndexOf('@');
  const [name, range] = [d.slice(0, at), d.slice(at + 1)];
  if (!all[name]) err(`dependency ${name} ไม่อยู่ใน package.json`);
  else if (all[name] !== range) err(`dependency ${name}: kit.json ${range} แต่ package.json ${all[name]}`);
}
const listed = new Set([...(kit.dependencies || []), ...(kit.devDependencies || [])].map((d) => d.slice(0, d.lastIndexOf('@'))));
const SCAFFOLD = new Set(['next', 'react', 'react-dom']); // มากับ create-next-app ไม่ต้องอยู่ใน kit.json
for (const name of Object.keys(pkg.dependencies || {})) if (!listed.has(name) && !SCAFFOLD.has(name)) err(`package.json dependency ${name} ไม่อยู่ใน kit.json`);

for (const entry of kit.components || []) {
  const base = entry.split(' ')[0];
  if (!['tsx', 'ts'].some((x) => exists(`src/components/${base}.${x}`)) && !exists(`src/components/${base}`)) err(`components: ไม่พบไฟล์ของ "${entry}"`);
}
// ทุกไฟล์/โฟลเดอร์ใน src/components ต้องอยู่ในรายการ components (ไม่งั้น designer/dev ไม่รู้ว่ามี และเขียนซ้ำเอง)
const listedBases = new Set((kit.components || []).map((e) => e.split(' ')[0]));
for (const e of fs.readdirSync(path.join(ROOT, 'src/components'), { withFileTypes: true })) {
  const name = e.isDirectory() ? e.name : e.name.replace(/\.tsx?$/, '');
  if (!/\.tsx?$|^[^.]+$/.test(e.name)) continue;
  const covered = listedBases.has(name) || [...listedBases].some((b) => b.startsWith(`${name}/`));
  if (!covered) err(`components: src/components/${e.name} ไม่อยู่ใน kit.json (เพิ่มชื่อคอมโพเนนต์ที่ export)`);
}
for (const [k, v] of Object.entries(kit.docs || {})) if (!exists(v)) err(`docs.${k}: ไม่มี ${v}`);

// ไฟล์ที่ root layout (server) import ต้องไม่ลากฝั่ง client เข้ามา
const tpl = (kit.brand && kit.brand.template) || '';
if (!tpl.includes('{{COLORS}}')) err('brand.template ไม่มี {{COLORS}}');
const seen = new Set();
const resolve = (rel) => ['.ts', '.tsx', '/index.ts', '/index.tsx'].map((e) => `src/${rel}${e}`).find(exists);
const walk = (rel, from) => {
  const file = resolve(rel);
  if (!file) return err(`brand: ${from} import @/${rel} ไม่พบไฟล์`);
  if (seen.has(file)) return;
  seen.add(file);
  const src = read(file);
  if (/^['"]use client['"]/m.test(src)) err(`brand ลากไฟล์ฝั่ง client เข้ามา: ${file} (จาก ${from})`);
  if (/from ['"]react['"]/.test(src)) err(`brand ลากไฟล์ที่ import react เข้ามา: ${file} (จาก ${from})`);
  for (const m of src.matchAll(/from ['"]@\/([^'"]+)['"]/g)) walk(m[1], file);
};
for (const m of tpl.matchAll(/from ['"]@\/([^'"]+)['"]/g)) walk(m[1], 'brand.template');

if (errors.length) { console.error(`kit.json ไม่ตรงกับคลัง (${errors.length} ข้อ):\n- ${errors.join('\n- ')}`); process.exit(1); }
console.log(`kit.json ตรงกับคลัง: copy ${kit.copy.length} รายการ · dependency ${listed.size} ตัว · คอมโพเนนต์ ${kit.components.length} · brand ใช้ได้ฝั่ง server (${seen.size} ไฟล์)`);
