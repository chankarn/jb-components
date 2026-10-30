import type { Resource, SchedEvent } from '@/lib/schedule';
import { addDaysYmd, joinDateTime, weekdayOf } from '@/lib/schedule';

/**
 * ข้อมูลตัวอย่าง 5 แบบของหน้า /scheduler — คอมโพเนนต์เดียวกันใช้ได้กับงานหลายประเภท
 * สร้างนัดแบบสุ่มที่กำหนดผลได้ (seed เดิม = ข้อมูลเดิม) ไม่จองซ้อนในทรัพยากรเดียวกัน มีช่องว่างระหว่างนัดเหมือนตารางจริง
 */
export type PresetKey = 'meeting' | 'clinic' | 'field' | 'salon' | 'school';

export type Preset = {
  key: PresetKey;
  label: string;
  /** คำเรียกทรัพยากร เช่น "ห้อง" "แพทย์" */
  noun: string;
  newTitle: string;
  startHour: number;
  endHour: number;
  businessHours: [number, number];
  step: number;
  resources: Resource[];
  /** ทรัพยากรที่เลือกไว้ตอนเปิด (ไม่ระบุ = ทั้งหมด) */
  defaultSelected?: string[];
  generate: (today: string) => SchedEvent[];
};

/** สุ่มแบบกำหนดผลได้ (mulberry32) */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(r: () => number, xs: readonly T[]) => xs[Math.floor(r() * xs.length)];

/** ตารางนัดทั่วไป: แต่ละทรัพยากรเรียงนัดต่อกันในเวลาทำการ มีช่องว่างสุ่ม */
function sequential(opts: {
  seed: number; resources: Resource[]; open: [number, number]; closed: number[]; titles: readonly string[]; details: readonly string[];
  durations: readonly number[]; gaps: readonly number[]; perDay: [number, number];
}) {
  return (today: string): SchedEvent[] => {
    const out: SchedEvent[] = [];
    for (let d = -6; d <= 8; d++) {
      const ymd = addDaysYmd(today, d);
      if (opts.closed.includes(weekdayOf(ymd))) continue;
      opts.resources.forEach((res, ri) => {
        const r = rng(opts.seed * 1000 + (d + 10) * 37 + ri * 7919);
        const count = opts.perDay[0] + Math.floor(r() * (opts.perDay[1] - opts.perDay[0] + 1));
        let t = opts.open[0] * 60 + pick(r, [0, 30, 60, 90, 120]);
        for (let k = 0; k < count; k++) {
          const dur = pick(r, opts.durations);
          if (t + dur > opts.open[1] * 60) break;
          out.push({
            id: `${opts.seed}-${d}-${ri}-${k}`, title: pick(r, opts.titles), description: pick(r, opts.details),
            start: joinDateTime(ymd, t), end: joinDateTime(ymd, t + dur), resourceId: res.id,
          });
          t += dur + pick(r, opts.gaps);
        }
      });
    }
    return out;
  };
}

const MEETING_ROOMS: Resource[] = [
  { id: 'm1', name: 'ห้องประชุม A', subtitle: '12 ที่นั่ง · ชั้น 3', seed: 3, tone: 0 },
  { id: 'm2', name: 'ห้องประชุม B', subtitle: '6 ที่นั่ง · ชั้น 3', seed: 5, tone: 1 },
  { id: 'm3', name: 'ห้องบอร์ด', subtitle: '20 ที่นั่ง · ชั้น 8', seed: 8, tone: 2 },
  { id: 'm4', name: 'ห้องอบรม', subtitle: '40 ที่นั่ง · ชั้น 1', seed: 11, tone: 3 },
];

const DOCTORS: Resource[] = [
  { id: 'd1', name: 'นพ. ธนา ใจดี', subtitle: 'อายุรกรรม', seed: 21, tone: 0 },
  { id: 'd2', name: 'พญ. ศิริพร แก้วใส', subtitle: 'กุมารเวชกรรม', seed: 24, tone: 5 },
  { id: 'd3', name: 'ทพ. กิตติ ยิ้มสวย', subtitle: 'ทันตกรรม', seed: 27, tone: 2 },
  { id: 'd4', name: 'กภ. นภา ศรีสุข', subtitle: 'กายภาพบำบัด', seed: 30, tone: 3 },
];

const TECHS: Resource[] = [
  { id: 't1', name: 'ช่างเอก', subtitle: 'แอร์ · ไฟฟ้า', seed: 41, tone: 1 },
  { id: 't2', name: 'ช่างบอย', subtitle: 'ประปา', seed: 44, tone: 2 },
  { id: 't3', name: 'ช่างนิด', subtitle: 'เครื่องใช้ไฟฟ้า', seed: 47, tone: 4 },
  { id: 't4', name: 'ทีมติดตั้ง A', subtitle: '3 คน · รถกระบะ', seed: 50, tone: 0 },
];

const STYLISTS: Resource[] = [
  { id: 's1', name: 'พี่แอน', subtitle: 'สไตลิสต์ · ตัดผม', seed: 61, tone: 5 },
  { id: 's2', name: 'พี่โอ๊ต', subtitle: 'ทำสี · ไฮไลต์', seed: 64, tone: 0 },
  { id: 's3', name: 'น้องมิ้น', subtitle: 'ทำเล็บ', seed: 67, tone: 3 },
  { id: 's4', name: 'น้องเจ', subtitle: 'สปา · นวดหน้า', seed: 70, tone: 2 },
];

const CLASSROOMS: Resource[] = [
  { id: 'c1', name: 'ม.1/1', subtitle: 'ครูประจำชั้น: ครูสมศรี', seed: 81, tone: 0 },
  { id: 'c2', name: 'ม.1/2', subtitle: 'ครูประจำชั้น: ครูวิชัย', seed: 84, tone: 1 },
  { id: 'c3', name: 'ม.2/1', subtitle: 'ครูประจำชั้น: ครูมาลี', seed: 87, tone: 2 },
  { id: 'c4', name: 'ม.3/1', subtitle: 'ครูประจำชั้น: ครูอนันต์', seed: 90, tone: 3 },
];

const SUBJECTS = [
  ['คณิตศาสตร์', 'ครูวิชัย'], ['ภาษาไทย', 'ครูสมศรี'], ['วิทยาศาสตร์', 'ครูมาลี'], ['ภาษาอังกฤษ', 'Teacher Anna'],
  ['สังคมศึกษา', 'ครูอนันต์'], ['พลศึกษา', 'ครูเอก'], ['ศิลปะ', 'ครูปิ่น'], ['คอมพิวเตอร์', 'ครูบอส'],
] as const;
/** คาบเรียน (นาทีของวัน) — พักเที่ยง 12:00–13:00 */
const PERIODS: [number, number][] = [[510, 560], [560, 610], [620, 670], [670, 720], [780, 830], [830, 880], [890, 940]];

function timetable(today: string): SchedEvent[] {
  const out: SchedEvent[] = [];
  for (let d = -6; d <= 8; d++) {
    const ymd = addDaysYmd(today, d);
    const wd = weekdayOf(ymd);
    if (wd === 0 || wd === 6) continue;
    CLASSROOMS.forEach((room, ri) => {
      // ตารางสอนซ้ำทุกสัปดาห์: seed ตามวันในสัปดาห์ ไม่ใช่วันที่
      const r = rng(9000 + wd * 31 + ri * 101);
      PERIODS.forEach(([s, e], pi) => {
        if (r() < 0.12) return; // คาบว่าง
        const [subject, teacher] = pick(r, SUBJECTS);
        out.push({ id: `sc-${d}-${ri}-${pi}`, title: subject, description: teacher, start: joinDateTime(ymd, s), end: joinDateTime(ymd, e), resourceId: room.id, tone: SUBJECTS.findIndex((x) => x[0] === subject) % 8 });
      });
    });
  }
  return out;
}

export const PRESETS: Preset[] = [
  {
    key: 'clinic', label: 'คลินิก', noun: 'แพทย์', newTitle: 'นัดผู้ป่วย', startHour: 8, endHour: 20, businessHours: [9, 18], step: 15, resources: DOCTORS,
    defaultSelected: ['d1', 'd2'],
    generate: sequential({
      seed: 2, resources: DOCTORS, open: [9, 18], closed: [0], perDay: [3, 6], durations: [15, 30, 30, 45, 60], gaps: [0, 15, 15, 30, 45, 60],
      titles: ['ตรวจสุขภาพประจำปี', 'ติดตามอาการ', 'ฉีดวัคซีน', 'ปรึกษาผลแล็บ', 'ขูดหินปูน', 'อุดฟัน', 'กายภาพหลัง', 'ตรวจพัฒนาการเด็ก'],
      details: ['คุณสมชาย ใจกว้าง', 'คุณมาลี รักษ์ไทย', 'ด.ญ. ปิ่น', 'คุณอนันต์ ศักดิ์ดี', 'คุณวรรณา ทองดี', 'ด.ช. ภูมิ', 'คุณกิตติ วงศ์ใหญ่'],
    }),
  },
  {
    key: 'field', label: 'ช่างบริการ', noun: 'ช่าง', newTitle: 'งานใหม่', startHour: 7, endHour: 20, businessHours: [8, 18], step: 30, resources: TECHS,
    generate: sequential({
      seed: 3, resources: TECHS, open: [8, 18], closed: [0], perDay: [2, 4], durations: [60, 90, 120, 180], gaps: [30, 45, 60],
      titles: ['ล้างแอร์', 'ติดตั้งแอร์ใหม่', 'ซ่อมเครื่องทำน้ำอุ่น', 'ตรวจระบบไฟ', 'เปลี่ยนก๊อกน้ำ', 'ซ่อมปั๊มน้ำ', 'ติดตั้งเครื่องกรองน้ำ'],
      details: ['คอนโดลุมพินี บางนา', 'บ้าน ซ.อารีย์ 4', 'ร้านกาแฟ สยาม', 'ออฟฟิศ ชั้น 12 อโศก', 'ทาวน์โฮม ลาดพร้าว 71', 'โรงแรม สุขุมวิท 11'],
    }),
  },
  {
    key: 'salon', label: 'ร้านเสริมสวย', noun: 'ช่าง', newTitle: 'นัดลูกค้า', startHour: 9, endHour: 21, businessHours: [10, 20], step: 15, resources: STYLISTS,
    generate: sequential({
      seed: 4, resources: STYLISTS, open: [10, 20], closed: [2], perDay: [3, 6], durations: [30, 45, 60, 90, 120], gaps: [0, 15, 30, 30, 60],
      titles: ['ตัดผม', 'ทำสีผม', 'ไฮไลต์', 'ทำเล็บเจล', 'สปามือเท้า', 'นวดหน้า', 'สระไดร์', 'ยืดผม'],
      details: ['คุณเมย์', 'คุณพลอย', 'คุณแนน', 'คุณกอล์ฟ', 'คุณบีม', 'คุณฝน', 'คุณต้นข้าว'],
    }),
  },
  {
    key: 'meeting', label: 'ห้องประชุม', noun: 'ห้อง', newTitle: 'จองห้อง', startHour: 8, endHour: 19, businessHours: [9, 18], step: 15, resources: MEETING_ROOMS,
    generate: sequential({
      seed: 1, resources: MEETING_ROOMS, open: [9, 18], closed: [0, 6], perDay: [1, 4], durations: [30, 60, 60, 90, 120], gaps: [0, 30, 60, 90],
      titles: ['Daily stand-up', 'วางแผนสปรินต์', 'รีวิวดีไซน์', 'ประชุมลูกค้า', 'สัมภาษณ์งาน', 'Workshop', 'ประชุมผู้บริหาร', 'อบรมทีมขาย'],
      details: ['ทีมผลิตภัณฑ์', 'ฝ่ายขาย', 'ลูกค้า Milky Mart', 'ฝ่ายบุคคล', 'ฝ่ายการตลาด', 'ทีมข้อมูล'],
    }),
  },
  {
    key: 'school', label: 'ตารางสอน', noun: 'ห้องเรียน', newTitle: 'คาบเรียน', startHour: 8, endHour: 16, businessHours: [8, 16], step: 10, resources: CLASSROOMS,
    defaultSelected: ['c1'],
    generate: timetable,
  },
];
