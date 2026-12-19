# แสดงข้อมูลและหลังบ้าน

> สร้างอัตโนมัติด้วย `npm run docs:api` — ห้ามแก้ด้วยมือ

## `@/components/admin/kit`

```ts
import { DataTable, Toolbar, FilterSelect, Pagination, SectionCard, StatCard, AdminPageHeader, InfoNote, Column, PAGE_SIZES, Dialog, Drawer } from '@/components/admin/kit';
```

### `DataTable`

> ชนิดข้อมูล: `T extends { id: number; }`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `columns` **(จำเป็น)** | `Column<T>[]` |  |  |
| `rows` **(จำเป็น)** | `T[] \| null` |  |  |
| `loading` | `boolean` |  |  |
| `empty` | `string` |  |  |
| `onRowClick` | `((row: T) => void)` |  |  |
| `paginate` | `number` |  | แบ่งหน้าฝั่ง client สำหรับตารางที่โหลดข้อมูลมาทั้งชุด — ใส่เป็นจำนวนแถวต่อหน้าเริ่มต้น (เช่น 10) · ตารางที่แบ่งหน้าจาก server ไม่ต้องใส่ |

### `Toolbar`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `q` **(จำเป็น)** | `string` |  |  |
| `onSearch` **(จำเป็น)** | `(v: string) => void` |  |  |
| `placeholder` | `string` |  |  |
| `children` | `ReactNode` |  |  |

### `FilterSelect`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `value` **(จำเป็น)** | `string` |  |  |
| `onChange` **(จำเป็น)** | `(v: string) => void` |  |  |
| `options` **(จำเป็น)** | `{ value: string; label: string; }[]` |  |  |

### `Pagination`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `page` **(จำเป็น)** | `number` |  |  |
| `pages` **(จำเป็น)** | `number` |  |  |
| `total` **(จำเป็น)** | `number` |  |  |
| `onChange` **(จำเป็น)** | `(p: number) => void` |  |  |
| `perPage` | `number` |  | ใส่คู่กับ onPerPageChange เพื่อให้เลือกจำนวนแถวต่อหน้าได้ |
| `onPerPageChange` | `((n: number) => void)` |  |  |
| `pageSizes` | `number[]` | `PAGE_SIZES` |  |

### `SectionCard`

การ์ดหัวข้อของฟอร์ม/หน้าตั้งค่า: หัว (ไอคอน · ชื่อ · คำอธิบาย · ปุ่มด้านขวา) แล้วเนื้อหาด้านล่าง
- `collapsible` กดหัวเพื่อพับ/กาง (ยืดหดนุ่ม · `defaultOpen`)
- `help` = คำอธิบายยาว แสดงเมื่อกดไอคอน ? ข้างหัวข้อ


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `title` **(จำเป็น)** | `string` |  |  |
| `hint` | `string` |  |  |
| `help` | `string` |  |  |
| `icon` | `ReactNode` |  |  |
| `actions` | `ReactNode` |  | ปุ่ม/ลิงก์ชิดขวาของหัวการ์ด |
| `collapsible` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `true` |  |
| `children` **(จำเป็น)** | `ReactNode` |  |  |
| `className` | `string` |  |  |

### `StatCard`

การ์ดตัวเลขสรุป
- ตัวเลขวิ่งขึ้นตอนเลื่อนมาเห็น (เมื่อ value เป็นตัวเลข) · `format` กำหนดรูปแบบ เช่น `฿${n}`
- `icon` ในกรอบสีตาม `tone` · `delta` = % เปลี่ยนแปลง (ชิป ↑ เขียว / ↓ แดง · `deltaInverse` เมื่อ "ลด = ดี" เช่น จำนวนค้าง)
- `trend` = ชุดตัวเลขย้อนหลัง วาดเป็นเส้นจิ๋ว · `onClick` → การ์ดกดได้ ยกขึ้นตอนชี้พร้อมลูกศร
- การ์ดในแถวเดียวกันสูงเท่ากันเสมอ (มี/ไม่มี hint ก็ตรงกัน)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `label` **(จำเป็น)** | `string` |  |  |
| `value` **(จำเป็น)** | `string \| number` |  |  |
| `hint` | `string` |  |  |
| `tone` | `"danger" \| "done" \| "default" \| "warn"` | `'default'` |  |
| `palette` | `string \| number` |  | กรอบไอคอนสีจากพาเลต (seed = ชื่อ/ลำดับของการ์ด) ให้การ์ดในแถวต่างสีกัน · ใช้เมื่อ tone เป็น default (tone สถานะชนะ) |
| `onClick` | `(() => void)` |  |  |
| `icon` | `ReactNode` |  |  |
| `delta` | `number \| null` |  |  |
| `deltaInverse` | `boolean` |  |  |
| `trend` | `number[]` |  |  |
| `format` | `((n: number) => string)` |  |  |

### `AdminPageHeader`

หัวหน้าทุกหน้าหลังบ้าน (FR-A-01 ข้อ 6): breadcrumb/eyebrow · H1 · คำอธิบาย · ชิปสรุปตัวเลข · ปุ่มด้านขวา


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `title` **(จำเป็น)** | `string` |  |  |
| `stats` | `{ label: string; value: string \| number; tone?: Tone \| undefined; }[]` |  | เช่น [{ label: 'คอร์สทั้งหมด', value: 8 }, { label: 'เผยแพร่', value: 6, tone: 'done' }] |
| `actions` | `ReactNode` |  |  |
| `description` | `ReactNode` |  |  |
| `breadcrumb` | `ReactNode` |  | วาง <Breadcrumb/> หรือข้อความเล็กเหนือหัวข้อ |

### `InfoNote`

กล่องคำแนะนำ/หมายเหตุ: แถบสีซ้าย + ไอคอนตาม `tone` (info · tip · success · warn · danger) + หัวข้อ (ไม่บังคับ)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `children` **(จำเป็น)** | `ReactNode` |  |  |
| `tone` | `"danger" \| "success" \| "info" \| "warn" \| "tip"` | `'info'` |  |
| `title` | `string` |  |  |
| `className` | `string` |  |  |

### type `Column`

```ts
type Column<T> = {
  key: string;
  header: string;
  /** ความกว้างคงที่ เช่น 'w-28' — เว้นว่างให้ยืดตามเนื้อหา */
  className?: string;
  render: (row: T) => React.ReactNode;
};
```

### `PAGE_SIZES`

ชนิด: `number[]`

### `Dialog` (มาจาก Overlay.tsx)

Dialog: หน้าต่างกลางจอ สำหรับฟอร์มสั้น/ยืนยัน · เนื้อหายาวหรือรายการให้เลื่อนดูใช้ Drawer
- เข้าแบบสปริงจากเบลอเป็นคม · ฉากหลังเบลอ · หัวเป็นแสงไล่สีนุ่มๆ (+ `icon` ในกรอบสี ตาม `tone`)
- เนื้อหาค่อยๆ ลอยขึ้นทีละบล็อก · เลื่อนแล้วมีเงาที่หัว/ท้ายบอกว่ามีต่อ
- จอแคบ: เป็น bottom sheet เลื่อนขึ้นจากล่าง มีที่จับ ปัดลงเพื่อปิด
- `variant="alert"`: แบบกล่องยืนยัน ไอคอนใหญ่ตรงกลาง ปุ่มเต็มแถว (role="alertdialog")


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `open` **(จำเป็น)** | `boolean` |  |  |
| `onClose` **(จำเป็น)** | `() => void` |  |  |
| `title` **(จำเป็น)** | `string` |  |  |
| `description` | `ReactNode` |  | บรรทัดรองใต้หัวข้อ |
| `children` | `ReactNode` |  |  |
| `footer` | `ReactNode` |  | ปุ่มด้านล่าง (ชิดขวา · จอแคบยืดเต็มแถว) |
| `dismissible` | `boolean` | `true` | false = ปิดด้วย Esc/คลิกฉากหลัง/ปัดลงไม่ได้ (หน้าต่างเด้งเตือนแทน) และไม่มีปุ่ม × (Dialog) — ต้องมีปุ่มใน footer ที่พาออกได้เอง |
| `className` | `string` |  |  |
| `size` | `"md" \| "sm" \| "lg" \| "xl"` | `'md'` |  |
| `icon` | `ReactNode` |  |  |
| `tone` | `"danger" \| "brand" \| "success"` | `'brand'` |  |
| `variant` | `"default" \| "alert"` | `'default'` |  |

### `Drawer` (มาจาก Overlay.tsx)

Drawer: แผงเลื่อนออกจากขอบจอ สำหรับรายละเอียด/ฟอร์มยาว/ตัวกรอง
- จอกว้างเป็นแผงลอยมุมมนห่างขอบเล็กน้อย · จอแคบชิดขอบเต็มความสูง
- เลื่อนเข้าแบบสปริง · ปัดกลับทางขอบ (ขวา/ซ้าย/ลง) เพื่อปิด · เนื้อหาค่อยๆ ลอยขึ้นทีละบล็อก · หัว/ท้ายติดอยู่กับที่มีเงาตอนเลื่อน
- `side`: right (ค่าตั้งต้น) · left · bottom


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `open` **(จำเป็น)** | `boolean` |  |  |
| `onClose` **(จำเป็น)** | `() => void` |  |  |
| `title` **(จำเป็น)** | `string` |  |  |
| `description` | `ReactNode` |  | บรรทัดรองใต้หัวข้อ |
| `children` | `ReactNode` |  |  |
| `footer` | `ReactNode` |  | ปุ่มด้านล่าง (ชิดขวา · จอแคบยืดเต็มแถว) |
| `dismissible` | `boolean` | `true` | false = ปิดด้วย Esc/คลิกฉากหลัง/ปัดลงไม่ได้ (หน้าต่างเด้งเตือนแทน) และไม่มีปุ่ม × (Dialog) — ต้องมีปุ่มใน footer ที่พาออกได้เอง |
| `className` | `string` |  |  |
| `side` | `"right" \| "left" \| "bottom"` | `'right'` |  |
| `size` | `"md" \| "sm" \| "lg"` | `'md'` |  |


## `@/components/admin/RowMenu`

```ts
import { RowMenu, RowMenuItem } from '@/components/admin/RowMenu';
```

### `RowMenu`

เมนู "…" ท้ายแถวตาราง รวม action หลายอันไว้ที่เดียว
ใช้ DropdownMenu กลาง: ตามปุ่มตอนเลื่อนหน้า (เดิมปิดทิ้ง) · คีย์บอร์ด ↑↓/พิมพ์ตัวอักษร/Esc · รายการอันตรายมีเส้นคั่นก่อน
คลิกในเมนูไม่ลามไปเป็นคลิกแถว (แถวที่กดเปิดรายละเอียดได้)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `items` **(จำเป็น)** | `RowMenuItem[]` |  |  |
| `label` | `string` |  |  |

### type `RowMenuItem`

```ts
type RowMenuItem = {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
  hidden?: boolean;
};
```


## `@/components/Table`

```ts
import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption, rowClass } from '@/components/Table';
```

### `Table`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableHeader`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableBody`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableFooter`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableRow`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableHead`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableCell`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TableCaption`



รับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `rowClass`

แถวที่เลื่อนเข้า/ออกแบบมีอนิเมชัน (framer-motion) — ใช้ภายใน <AnimatePresence> · ค่าอนิเมชันกำหนดเองได้ผ่าน props ของ motion.tr

ชนิด: `"border-b border-ink/8 transition-colors hover:bg-brand-50/60"`


## `@/components/StatusBadge`

```ts
import { StatusBadge } from '@/components/StatusBadge';
```

### `StatusBadge`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `status` **(จำเป็น)** | `string` |  |  |
| `className` | `string` |  |  |


## `@/components/Avatar`

```ts
import { Avatar } from '@/components/Avatar';
```

### `Avatar`

วงกลมตัวอักษรแรกของชื่อ — สีไล่ตาม seed (เช่น id ผู้ใช้) ให้แต่ละคนต่างกันแต่คงเดิมทุกครั้ง · `muted` ใช้กับบัญชีที่ถูกปิดสิทธิ์


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `name` **(จำเป็น)** | `string` |  |  |
| `seed` **(จำเป็น)** | `number` |  |  |
| `size` | `number` | `36` |  |
| `muted` | `boolean` |  |  |
| `className` | `string` |  |  |


## `@/components/EmptyState`

```ts
import { NoDataArt, EmptyState, EmptyKind, EmptyAltArt, EmptyArt, EMPTY_ART } from '@/components/EmptyState';
```

### `NoDataArt`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `className` | `string` |  |  |

### `EmptyState`

สถานะว่าง/ผิดปกติ: ภาพประกอบ + หัวข้อ + คำอธิบาย + ปุ่ม (ไม่บังคับ)
- `kind` เลือกภาพและข้อความตั้งต้น (ไทย/อังกฤษตามภาษา) · ใส่ `title`/`description` เองเพื่อทับข้อความ
- `art` เปลี่ยนเฉพาะภาพ (ข้อความยังตาม kind) — ภาพทางเลือก: slot ช่องรอการ์ด · seedling ต้นกล้า · rocket จรวด
  · box กล่องเปิด · paper กระดาษบรรทัดแรก · blocks ตัวต่อ (ชุดเริ่มต้น)
  · binoculars กล้องส่องทางไกล · searchbar ช่องค้นหาผลว่าง · fishing ตกปลา · funnel กรวยกรอง · map แผนที่ · tumbleweed ทะเลทราย (ชุดค้นไม่เจอ)
  · retry หน้าต่างแจ้งผิดพลาด + ปุ่มลองใหม่ (ทางการ) · robot หุ่นยนต์เสีย · server เซิร์ฟเวอร์ไฟแดง · bug แมลงในโค้ด · link การเชื่อมต่อขาด · bandage กระดาษแปะพลาสเตอร์ · stuck แถบโหลดค้าง (ชุดโหลดไม่สำเร็จ)
  · banner แถบแจ้งออฟไลน์ (ทางการ) · phone มือถือไม่มีสัญญาณ (ทางการ) · satellite จานดาวเทียม · island เกาะร้าง · tincan โทรศัพท์กระป๋องเชือกขาด · paperplane เครื่องบินกระดาษร่วง (ชุดออฟไลน์)
  · denied หน้าต่างล็อก + ขอสิทธิ์ (ทางการ) · keycard บัตรแตะไม่ผ่าน (ทางการ) · rope เชือกกั้น · door ประตูล็อก · vault ตู้เซฟ · barrier ไม้กั้นทาง (ชุดไม่มีสิทธิ์)
  · browser หน้า 404 ในเบราว์เซอร์ (ทางการ) · sitemap แผนผังหน้าหาย (ทางการ) · ufo ยูเอฟโอดูดหน้า · deadend ทางตัน · maze เขาวงกต · ghost ผีน้อย (ชุดไม่พบหน้า)
  · allclear รายการติ๊กครบ (ทางการ) · inbox กล่องจดหมายว่าง (ทางการ) · trophy ถ้วยรางวัล · summit ปักธงยอดเขา · party ฉลอง · coffee พักกาแฟ (ชุดทำครบแล้ว)
  · panel กล่องแจ้งเตือนว่าง (ทางการ) · lockscreen จอล็อกห้ามรบกวน (ทางการ) · mailbox ตู้จดหมายว่าง · zen สวนเซน · beach ชายหาด · paperboat เรือกระดาษ (ชุดไม่มีการแจ้งเตือน)
  · table ตารางว่าง (ทางการ) · chart กราฟว่าง (ทางการ) · drawer ลิ้นชักว่าง · shelf ชั้นวางว่าง (เหลือรอยของที่เคยวาง) · fishbowl โหลปลาไม่มีปลา · nest รังนกว่าง (ชุดไม่มีข้อมูล)
  (หรือใส่ชื่อ kind อื่นเพื่อยืมภาพก็ได้)
  แนะนำเลือกภาพเดียวต่อสถานะทั้งโปรเจกต์ ไม่สลับไปมาคนละหน้า · ส่ง element เองได้ (เช่น ภาพจาก unDraw ที่แปลงสีแล้ว)
  nodata ไม่มีข้อมูล · first ใช้ครั้งแรก (ควรมีปุ่มเพิ่ม) · search ค้น/กรองไม่เจอ · error โหลดไม่สำเร็จ (ควรมีปุ่มลองอีกครั้ง)
  offline ไม่มีเน็ต · locked ไม่มีสิทธิ์ · notfound ไม่พบหน้า · done ทำครบแล้ว · quiet ไม่มีการแจ้งเตือน
- size: md = ทั้งหน้า/การ์ดใหญ่ · sm = ในตาราง/กล่องเล็ก
- ภาพใช้โทเคนสีทั้งหมด เปลี่ยนตามสี CI / โหมดพาเลต / โหมดมืดเอง


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `kind` | `"search" \| "done" \| "error" \| "nodata" \| "first" \| "offline" \| "locked" \| "notfound" \| "quiet"` | `'nodata'` |  |
| `art` | `ReactElement<unknown, string \| JSXElementConstructor<any>> \| EmptyArt` |  | เปลี่ยนเฉพาะภาพ — ชื่อภาพในคลัง หรือ element ที่วาดเอง (จัดขนาดเอง) · ไม่ใส่ = ภาพของ kind |
| `title` | `string` |  | ไม่ใส่ = ข้อความตั้งต้นของ kind |
| `description` | `string` |  | ไม่ใส่ = ข้อความตั้งต้นของ kind (เฉพาะเมื่อไม่ได้ใส่ title เอง) · ใส่ '' เพื่อไม่แสดง |
| `action` | `ReactNode` |  |  |
| `size` | `"md" \| "sm"` | `'md'` |  |
| `className` | `string` |  |  |
| `card` | `boolean` |  | ห่อด้วยการ์ด — ใช้เมื่อสถานะว่างอยู่โดดๆ บนพื้นหน้า (ถ้าอยู่ในการ์ด/ตารางอยู่แล้วไม่ต้องใส่) |

### type `EmptyKind`

```ts
type EmptyKind = 'nodata' | 'first' | 'search' | 'error' | 'offline' | 'locked' | 'notfound' | 'done' | 'quiet';
```

### type `EmptyAltArt`

ภาพทางเลือกที่ไม่มีข้อความตั้งต้นของตัวเอง — ใช้ผ่าน `art` คู่กับ kind ใดก็ได้

```ts
type EmptyAltArt =
  | 'slot' | 'seedling' | 'rocket' | 'box' | 'paper' | 'blocks' // เริ่มต้น/ยังไม่มีรายการ
  | 'binoculars' | 'searchbar' | 'fishing' | 'funnel' | 'map' | 'tumbleweed' // ค้นไม่เจอ
  | 'retry' | 'robot' | 'server' | 'bug' | 'link' | 'bandage' | 'stuck' // โหลดไม่สำเร็จ
  | 'banner' | 'phone' | 'satellite' | 'island' | 'tincan' | 'paperplane' // ออฟไลน์
  | 'denied' | 'keycard' | 'rope' | 'door' | 'vault' | 'barrier' // ไม่มีสิทธิ์
  | 'browser' | 'sitemap' | 'ufo' | 'deadend' | 'maze' | 'ghost' // ไม่พบหน้า
  | 'allclear' | 'inbox' | 'trophy' | 'summit' | 'party' | 'coffee' // ทำครบแล้ว
  | 'panel' | 'lockscreen' | 'mailbox' | 'zen' | 'beach' | 'paperboat' // ไม่มีการแจ้งเตือน
  | 'table' | 'chart' | 'drawer' | 'shelf' | 'fishbowl' | 'nest';
```

### type `EmptyArt`

```ts
type EmptyArt = EmptyKind | EmptyAltArt;
```

### `EMPTY_ART`

ภาพทั้งหมด (ตาม kind + ภาพทางเลือก) — ใช้เดี่ยวๆ ได้ (เช่น ในหน้า 404 ที่จัดเอง)

ชนิด: `Record<EmptyArt, (p: { className?: string \| undefined; }) => ReactElement<unknown, string \| JSXElementConstructor<any>>>`


## `@/components/ProgressRing`

```ts
import { ProgressRing } from '@/components/ProgressRing';
```

### `ProgressRing`

วงแหวนความคืบหน้า (SVG) — ตัวเลขกลางวง · ใช้สีแบรนด์ปัจจุบัน
- วงเดินและตัวเลขนับขึ้นพร้อมกันตอนแสดงครั้งแรกและทุกครั้งที่ค่าเปลี่ยน (ต่อจากค่าเดิม ไม่เริ่มจาก 0 ใหม่)
- ปลายวงไล่เฉดจาก --ring-from ไป --ring-to (ตั้งต้น brand-400 → brand-600 · โหมดพาเลตเป็นสีของแถบ) · ครบ 100% วงเปลี่ยนเป็นสีเขียว (ok) พร้อมวงคลื่นเด้งออกหนึ่งครั้ง
- ผู้ใช้ตั้งลดการเคลื่อนไหวในระบบ → แสดงค่าสุดท้ายทันที ไม่เล่นอนิเมชัน
- เข้าถึงได้: role=progressbar บอกค่าจริงเสมอ (ไม่ใช่ค่าระหว่างนับ)
`animated={false}` ปิดอนิเมชัน · `completeTone={false}` ไม่เปลี่ยนเป็นสีเขียวเมื่อครบ


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `percent` **(จำเป็น)** | `number` |  |  |
| `size` | `number` | `64` |  |
| `stroke` | `number` | `7` |  |
| `duration` | `number` | `1.4` | วินาที ต่อการเดินหนึ่งครั้ง |
| `animated` | `boolean` | `true` |  |
| `completeTone` | `boolean` | `true` |  |
| `className` | `string` |  |  |


## `@/components/AnimatedNumber`

```ts
import { AnimatedNumber } from '@/components/AnimatedNumber';
```

### `AnimatedNumber`

AnimatedNumber: ตัวเลขวิ่งขึ้นตอนเลื่อนมาเห็นครั้งแรก (เร็วตอนต้น ช้าลงตอนท้าย) · ค่าเปลี่ยน → วิ่งจากค่าเดิมไปค่าใหม่
- `format` กำหนดรูปแบบ (ค่าตั้งต้น: comma + ทศนิยมเท่าค่าปลายทาง) · ตัวเลขกว้างเท่ากัน (tabular-nums) ข้อความไม่สั่นตอนวิ่ง
- screen reader อ่านค่าสุดท้ายทันที (ค่าที่วิ่งอยู่ซ่อนไว้) · ผู้ใช้ตั้งลดการเคลื่อนไหว = แสดงค่าจริงเลย


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `value` **(จำเป็น)** | `number` |  |  |
| `format` | `((n: number) => string)` |  |  |
| `duration` | `number` | `1100` |  |
| `className` | `string` |  |  |


## `@/components/Loading`

```ts
import { Loader, LoadingButton, TopProgress, LoadingOverlay, LoaderVariant, LoadingStatus } from '@/components/Loading';
```

### `Loader`

Loader: ตัวบอกกำลังโหลด
- `ring` วงแหวนไล่สีหมุนพร้อมเส้นยืดหด · `dots` จุดเด้งเป็นคลื่น · `bars` แท่งอีควอไลเซอร์
- `orbit` ดาวเทียมสองดวงโคจรรอบจุดกลาง · `pulse` วงเรดาร์กระเพื่อม · `grid` ตาราง 3×3 ยุบพองเป็นคลื่นทแยง
- role="status" + ข้อความซ่อนสำหรับ screen reader (`label`) · ขนาดด้วย `size` (px) · สีตาม `currentColor` ถ้าใส่ `tone="current"`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `variant` | `"ring" \| "dots" \| "bars" \| "orbit" \| "pulse" \| "grid"` | `'ring'` |  |
| `size` | `number` | `28` |  |
| `label` | `string` |  |  |
| `tone` | `"brand" \| "current"` | `'brand'` | `brand` = สีแบรนด์ (ไล่เฉด) · `current` = ใช้สีตัวอักษรรอบข้าง (เช่น ในปุ่ม) |
| `className` | `string` |  |  |

### `LoadingButton`

LoadingButton: ปุ่มที่แปลงร่างตามสถานะ (ความกว้างคงเดิม ปุ่มข้างๆ ไม่ขยับ)
- `loading` ป้ายเลื่อนขึ้นหาย วงหมุนเลื่อนขึ้นมาแทน · กดซ้ำไม่ได้ (aria-busy) แต่ยังโฟกัสอยู่
- `success` ปุ่มเป็นสีเขียว ติ๊กวาดเส้น + ประกายกระจาย · `error` สีแดงและปุ่มสั่น
- คุมสถานะเองจากภายนอก (เช่น ตั้ง success แล้ว setTimeout กลับเป็น idle)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `variant` | `"primary" \| "dark" \| "outline" \| "ghost" \| "danger"` |  |  |
| `size` | `"md" \| "sm"` |  |  |
| `status` | `"success" \| "error" \| "loading" \| "idle"` | `'idle'` |  |
| `loadingText` | `ReactNode` |  | ข้อความตอนโหลด (ไม่ใส่ = มีแต่วงหมุน) — ควรสั้นไม่เกินความยาวป้ายปกติ เพราะปุ่มกว้างเท่าเดิม |
| `successText` | `ReactNode` |  |  |
| `errorText` | `ReactNode` |  |  |

และรับ props มาตรฐานของ element HTML ด้านในได้ทั้งหมด (`className`, `onClick`, `disabled`, `aria-*` ฯลฯ)

### `TopProgress`

TopProgress: แถบโหลดบางๆ ชิดขอบบนจอ (แบบ YouTube/GitHub) — วางครั้งเดียวในหน้า คุมด้วย `active`
- เริ่มแล้วคืบเข้าหา ~94% ช้าลงเรื่อยๆ (ไม่รู้ว่าเหลือเท่าไรจึงไม่หยุดนิ่ง) · เสร็จ → พุ่งเต็มแล้วจางหาย
- ปลายแถบมีแสงเรือง + แถบแสงวิ่งผ่าน · โหลดเร็วกว่า 150ms ไม่แสดงเลย (ไม่กะพริบ)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `active` **(จำเป็น)** | `boolean` |  |  |
| `className` | `string` |  |  |

### `LoadingOverlay`

LoadingOverlay: ห่อการ์ด/ตาราง ระหว่างโหลดข้อมูลใหม่ — ของเดิมยังเห็นจางๆ ใต้ม่านเบลอ (ไม่กระโดดเป็นโครงว่าง)
- ข้อความมีจุด … วิ่ง · เนื้อหาข้างใต้ aria-busy และกด Tab เข้าไม่ได้ระหว่างโหลด
- โหลดครั้งแรกที่ยังไม่มีข้อมูลเลย ใช้ Skeleton แทนจะดีกว่า


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `show` **(จำเป็น)** | `boolean` |  |  |
| `label` | `string` |  |  |
| `variant` | `"ring" \| "dots" \| "bars" \| "orbit" \| "pulse" \| "grid"` | `'ring'` |  |
| `children` **(จำเป็น)** | `ReactNode` |  |  |
| `className` | `string` |  |  |

### type `LoaderVariant`

```ts
type LoaderVariant = 'ring' | 'dots' | 'bars' | 'orbit' | 'pulse' | 'grid';
```

### type `LoadingStatus`

```ts
type LoadingStatus = 'idle' | 'loading' | 'success' | 'error';
```


## `@/components/ExpandButton`

```ts
import { ExpandButton } from '@/components/ExpandButton';
```

### `ExpandButton`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `icon` **(จำเป็น)** | `ReactNode` |  |  |
| `label` **(จำเป็น)** | `string` |  |  |
| `href` | `string` |  | มี href = ลิงก์เปิดแท็บใหม่ ไม่มี = ปุ่มที่เรียก onClick |
| `onClick` | `(() => void)` |  |  |
| `className` | `string` |  | ทับสีตั้งต้น (พื้น brand-600 ตัวหนังสือขาว) เช่น "bg-[#06C755] text-brand-on" · ใช้ได้ทั่วไป ไม่ผูกกับการแชร์ |
| `size` | `number` | `52` | เส้นผ่านศูนย์กลางตอนหด (px) |
| `expandedWidth` | `number` | `200` | ความกว้างตอนยืด (px) |


## `@/components/ShareButtons`

```ts
import { ShareButtons } from '@/components/ShareButtons';
```

### `ShareButtons`

ปุ่มแชร์ LINE / Facebook (ย้ายมาจากหน้า /fortune ของ wunped)
- แชร์ลิงก์อย่างเดียว: ทั้งสองแพลตฟอร์มไม่ให้เติมข้อความให้แล้ว สิ่งที่โชว์ในโพสต์มาจาก Open Graph ของหน้านั้น
- `url` ไม่ใส่ = หน้าปัจจุบัน · สีพื้นเป็นสีแบรนด์ของ LINE/Facebook เอง ไม่ตามสี CI
- ปุ่มเป็นวงกลมไอคอนที่ยืดเป็นแคปซูลโชว์ข้อความเมื่อชี้ (จอสัมผัสโชว์เป็นแคปซูลตลอด)


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `url` | `string` |  |  |
| `className` | `string` |  |  |


## `@/components/Scheduler`

```ts
import { CalendarWeek, ResourceDay, ResourceTimeline, weekTitle, dayTitle, CalendarHeader, Blocked, Resource, SchedEvent, EventChange } from '@/components/Scheduler';
```

### `CalendarWeek`

CalendarWeek: ปฏิทินรายสัปดาห์ (7 วัน × ชั่วโมง)
- event ที่เวลาทับกันแบ่งช่องเอง (ตัวที่ข้างขวาว่างขยายกว้าง) · event ข้ามวันถูกตัดเป็นชิ้นต่อวัน
- ลากย้าย (ข้ามวันได้) · ลากขอบล่างปรับเวลาจบ · ลากบนช่องว่างเพื่อสร้าง · ระหว่างลาก event อื่นหลบให้แบบสด + ป้ายเวลา
- เส้น "ตอนนี้" มีจุดเต้น · เปิดมาเลื่อนไปที่เวลาปัจจุบัน · วันนี้/เสาร์อาทิตย์/นอกเวลาทำการมีพื้นต่างกัน
- คีย์บอร์ด: Tab ไปที่ event · ↑↓ เลื่อนเวลา · Shift+↑↓ ปรับความยาว · ←→ ย้ายวัน · Enter เปิด
- จอแคบเลื่อนแนวนอนได้ (คอลัมน์ไม่แคบกว่า `minColumnWidth`) · หัววันและคอลัมน์เวลาติดขอบ


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `events` **(จำเป็น)** | `SchedEvent[]` |  |  |
| `startHour` | `number` |  | ชั่วโมงแรก/สุดท้ายที่แสดง (ค่าตั้งต้น 7–21) |
| `endHour` | `number` |  |  |
| `step` | `number` |  | ช่วงนาทีที่ลาก/ปรับได้ (ค่าตั้งต้น 15) |
| `businessHours` | `false \| [number, number]` |  | เวลาทำการ [เริ่ม, จบ] — นอกช่วงเป็นพื้นลายจาง · false = ไม่แสดง |
| `onEventClick` | `((ev: SchedEvent) => void)` |  | กดที่ event (หรือ Enter ตอนโฟกัส) |
| `onEventChange` | `((ev: SchedEvent, next: EventChange) => void)` |  | มีค่า = ลากย้าย/ลากขอบปรับเวลา/คีย์บอร์ดได้ · ฝั่งที่ใช้ต้องอัปเดต events เอง (ไม่อัปเดต = เด้งกลับที่เดิม) |
| `onCreate` | `((slot: EventChange) => void)` |  | มีค่า = กด/ลากบนช่องว่างเพื่อสร้าง (กดเฉยๆ ได้ช่วง 1 ชั่วโมง) |
| `renderEvent` | `((ev: SchedEvent, info: { start: number; end: number; compact: boolean; }) => ReactNode)` |  | วาดเนื้อหาในกล่อง event เอง |
| `blocked` | `Blocked[]` |  | ช่วงที่สร้างไม่ได้ (ห้องปิด วันหยุด ลา) — วาดเป็นพื้นลายทแยง (+ `label`) กดหรือลากทับแล้วไม่เรียก `onCreate` ระวัง: ยังย้าย/ปรับ event เข้าช่วงนี้ได้ ตรวจใน `onEventChange` เอง |
| `blockPast` | `boolean \| "slot"` |  | ช่วงที่ผ่านไปแล้วเป็นช่วงปิด: true = ถึง "ตอนนี้" · 'slot' = ถึงต้นช่องปัจจุบัน (ช่องที่กำลังดำเนินอยู่ยังจองได้) |
| `dimPast` | `boolean` |  | true = event ที่จบไปแล้วจางลง |
| `nowColor` | `string` |  | สีของเส้น/ป้าย "ตอนนี้" (สี CSS ใดก็ได้) · ค่าตั้งต้นสี danger |
| `resourceAvatars` | `boolean` |  | ResourceDay/ResourceTimeline: false = หัวคอลัมน์ไม่มี Avatar (ใช้แถบสีของทรัพยากรแทน) — เหมาะกับห้อง รถ เครื่องมือ |
| `now` | `string` |  | เวลา "ตอนนี้" `YYYY-MM-DDTHH:mm` (เช่น เวลาจาก server / Asia/Bangkok) · ไม่ใส่ = นาฬิกาเครื่อง และเดินเองทุก 30 วินาที |
| `createDuration` | `number` |  | ความยาว (นาที) ของช่วงที่สร้างเมื่อกดเฉยๆ หรือกด Enter บนช่อง (ค่าตั้งต้น 60) |
| `freeLabels` | `boolean` |  | true = เขียน "ว่าง 11:00–14:00" ในช่วงว่างที่ยาวพอ (ไม่นับช่วงปิดและนอกเวลาทำการ) |
| `freeMin` | `number` |  | ช่วงว่างที่สั้นกว่านี้ (นาที) ไม่แสดงป้าย (ค่าตั้งต้น 60) |
| `renderFree` | `((r: { start: number; end: number; resourceId?: string \| undefined; ymd: string; }) => ReactNode)` |  | วาดเนื้อหาช่วงว่างเอง (ใช้แทนข้อความตั้งต้นของ `freeLabels`) |
| `renderHeader` | `((info: { resourceId?: string \| undefined; ymd: string; node: ReactNode; }) => ReactNode)` |  | ปรับหัวคอลัมน์: รับหัวตั้งต้น (`node`) คืนอันที่จะวาง — ใช้ติดป้ายวันหยุด/ห้องปิด หรือเปลี่ยนทั้งหัว |
| `height` | `string \| number` |  | ความสูงของกรอบ (เลื่อนในกรอบ) · ค่าตั้งต้น 640 |
| `className` | `string` |  |  |
| `label` | `string` |  | ชื่อสำหรับ screen reader |
| `date` **(จำเป็น)** | `string` |  | วันใดก็ได้ในสัปดาห์ที่จะแสดง `YYYY-MM-DD` |
| `resources` | `Resource[]` |  | ใส่เพื่อให้ event ใช้สีของ resource ที่จอง (ไม่ใส่ = สีคำนวณจาก resourceId) |
| `weekStartsOn` | `0 \| 1` | `1` |  |
| `hiddenWeekdays` | `number[]` |  | วันในสัปดาห์ที่ซ่อน (0 = อาทิตย์ … 6 = เสาร์) เช่น `[0, 6]` แสดงจันทร์–ศุกร์ |
| `hourHeight` | `number` | `56` | ความสูงต่อชั่วโมง (px) |
| `minColumnWidth` | `number` | `116` |  |

### `ResourceDay`

ResourceDay: วันเดียว คอลัมน์ละทรัพยากร (ห้อง · หมอ · ช่าง · รถ) — เห็นว่าใครว่างช่วงไหน
พฤติกรรมเหมือน CalendarWeek: ลากย้าย (ข้ามทรัพยากรได้) · ปรับเวลา · ลากสร้าง · คีย์บอร์ด ←→ ย้ายทรัพยากร
สีของ event = `event.tone` หรือ `resource.tone`


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `events` **(จำเป็น)** | `SchedEvent[]` |  |  |
| `startHour` | `number` |  | ชั่วโมงแรก/สุดท้ายที่แสดง (ค่าตั้งต้น 7–21) |
| `endHour` | `number` |  |  |
| `step` | `number` |  | ช่วงนาทีที่ลาก/ปรับได้ (ค่าตั้งต้น 15) |
| `businessHours` | `false \| [number, number]` |  | เวลาทำการ [เริ่ม, จบ] — นอกช่วงเป็นพื้นลายจาง · false = ไม่แสดง |
| `onEventClick` | `((ev: SchedEvent) => void)` |  | กดที่ event (หรือ Enter ตอนโฟกัส) |
| `onEventChange` | `((ev: SchedEvent, next: EventChange) => void)` |  | มีค่า = ลากย้าย/ลากขอบปรับเวลา/คีย์บอร์ดได้ · ฝั่งที่ใช้ต้องอัปเดต events เอง (ไม่อัปเดต = เด้งกลับที่เดิม) |
| `onCreate` | `((slot: EventChange) => void)` |  | มีค่า = กด/ลากบนช่องว่างเพื่อสร้าง (กดเฉยๆ ได้ช่วง 1 ชั่วโมง) |
| `renderEvent` | `((ev: SchedEvent, info: { start: number; end: number; compact: boolean; }) => ReactNode)` |  | วาดเนื้อหาในกล่อง event เอง |
| `blocked` | `Blocked[]` |  | ช่วงที่สร้างไม่ได้ (ห้องปิด วันหยุด ลา) — วาดเป็นพื้นลายทแยง (+ `label`) กดหรือลากทับแล้วไม่เรียก `onCreate` ระวัง: ยังย้าย/ปรับ event เข้าช่วงนี้ได้ ตรวจใน `onEventChange` เอง |
| `blockPast` | `boolean \| "slot"` |  | ช่วงที่ผ่านไปแล้วเป็นช่วงปิด: true = ถึง "ตอนนี้" · 'slot' = ถึงต้นช่องปัจจุบัน (ช่องที่กำลังดำเนินอยู่ยังจองได้) |
| `dimPast` | `boolean` |  | true = event ที่จบไปแล้วจางลง |
| `nowColor` | `string` |  | สีของเส้น/ป้าย "ตอนนี้" (สี CSS ใดก็ได้) · ค่าตั้งต้นสี danger |
| `resourceAvatars` | `boolean` |  | ResourceDay/ResourceTimeline: false = หัวคอลัมน์ไม่มี Avatar (ใช้แถบสีของทรัพยากรแทน) — เหมาะกับห้อง รถ เครื่องมือ |
| `now` | `string` |  | เวลา "ตอนนี้" `YYYY-MM-DDTHH:mm` (เช่น เวลาจาก server / Asia/Bangkok) · ไม่ใส่ = นาฬิกาเครื่อง และเดินเองทุก 30 วินาที |
| `createDuration` | `number` |  | ความยาว (นาที) ของช่วงที่สร้างเมื่อกดเฉยๆ หรือกด Enter บนช่อง (ค่าตั้งต้น 60) |
| `freeLabels` | `boolean` |  | true = เขียน "ว่าง 11:00–14:00" ในช่วงว่างที่ยาวพอ (ไม่นับช่วงปิดและนอกเวลาทำการ) |
| `freeMin` | `number` |  | ช่วงว่างที่สั้นกว่านี้ (นาที) ไม่แสดงป้าย (ค่าตั้งต้น 60) |
| `renderFree` | `((r: { start: number; end: number; resourceId?: string \| undefined; ymd: string; }) => ReactNode)` |  | วาดเนื้อหาช่วงว่างเอง (ใช้แทนข้อความตั้งต้นของ `freeLabels`) |
| `renderHeader` | `((info: { resourceId?: string \| undefined; ymd: string; node: ReactNode; }) => ReactNode)` |  | ปรับหัวคอลัมน์: รับหัวตั้งต้น (`node`) คืนอันที่จะวาง — ใช้ติดป้ายวันหยุด/ห้องปิด หรือเปลี่ยนทั้งหัว |
| `height` | `string \| number` |  | ความสูงของกรอบ (เลื่อนในกรอบ) · ค่าตั้งต้น 640 |
| `className` | `string` |  |  |
| `label` | `string` |  | ชื่อสำหรับ screen reader |
| `date` **(จำเป็น)** | `string` |  |  |
| `resources` **(จำเป็น)** | `Resource[]` |  |  |
| `hourHeight` | `number` | `56` |  |
| `minColumnWidth` | `number` | `168` |  |

### `ResourceTimeline`

ResourceTimeline: แถวละทรัพยากร เวลาไหลแนวนอน — เหมาะกับทรัพยากรเยอะ/ช่วงเวลายาว (ห้องประชุมทั้งตึก · ตารางงานช่าง)
- คอลัมน์ทรัพยากรติดซ้าย มีแถบ "ใช้งาน x%" ของวันนั้น · หัวชั่วโมงติดบน · เส้น "ตอนนี้" แนวตั้ง
- แถวสูงขึ้นเองเมื่อ event ทับกัน (แบ่งเป็นชั้น) และขยับนุ่มๆ ตอนจำนวนชั้นเปลี่ยน
- ลากย้าย (ข้ามแถวได้) · ลากขอบขวาปรับเวลาจบ · ลากสร้าง · คีย์บอร์ด ←→ เวลา · Shift ปรับความยาว · ↑↓ ย้ายแถว


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `events` **(จำเป็น)** | `SchedEvent[]` |  |  |
| `startHour` | `number` |  | ชั่วโมงแรก/สุดท้ายที่แสดง (ค่าตั้งต้น 7–21) |
| `endHour` | `number` |  |  |
| `step` | `number` |  | ช่วงนาทีที่ลาก/ปรับได้ (ค่าตั้งต้น 15) |
| `businessHours` | `false \| [number, number]` |  | เวลาทำการ [เริ่ม, จบ] — นอกช่วงเป็นพื้นลายจาง · false = ไม่แสดง |
| `onEventClick` | `((ev: SchedEvent) => void)` |  | กดที่ event (หรือ Enter ตอนโฟกัส) |
| `onEventChange` | `((ev: SchedEvent, next: EventChange) => void)` |  | มีค่า = ลากย้าย/ลากขอบปรับเวลา/คีย์บอร์ดได้ · ฝั่งที่ใช้ต้องอัปเดต events เอง (ไม่อัปเดต = เด้งกลับที่เดิม) |
| `onCreate` | `((slot: EventChange) => void)` |  | มีค่า = กด/ลากบนช่องว่างเพื่อสร้าง (กดเฉยๆ ได้ช่วง 1 ชั่วโมง) |
| `renderEvent` | `((ev: SchedEvent, info: { start: number; end: number; compact: boolean; }) => ReactNode)` |  | วาดเนื้อหาในกล่อง event เอง |
| `blocked` | `Blocked[]` |  | ช่วงที่สร้างไม่ได้ (ห้องปิด วันหยุด ลา) — วาดเป็นพื้นลายทแยง (+ `label`) กดหรือลากทับแล้วไม่เรียก `onCreate` ระวัง: ยังย้าย/ปรับ event เข้าช่วงนี้ได้ ตรวจใน `onEventChange` เอง |
| `blockPast` | `boolean \| "slot"` |  | ช่วงที่ผ่านไปแล้วเป็นช่วงปิด: true = ถึง "ตอนนี้" · 'slot' = ถึงต้นช่องปัจจุบัน (ช่องที่กำลังดำเนินอยู่ยังจองได้) |
| `dimPast` | `boolean` |  | true = event ที่จบไปแล้วจางลง |
| `nowColor` | `string` |  | สีของเส้น/ป้าย "ตอนนี้" (สี CSS ใดก็ได้) · ค่าตั้งต้นสี danger |
| `resourceAvatars` | `boolean` |  | ResourceDay/ResourceTimeline: false = หัวคอลัมน์ไม่มี Avatar (ใช้แถบสีของทรัพยากรแทน) — เหมาะกับห้อง รถ เครื่องมือ |
| `now` | `string` |  | เวลา "ตอนนี้" `YYYY-MM-DDTHH:mm` (เช่น เวลาจาก server / Asia/Bangkok) · ไม่ใส่ = นาฬิกาเครื่อง และเดินเองทุก 30 วินาที |
| `createDuration` | `number` |  | ความยาว (นาที) ของช่วงที่สร้างเมื่อกดเฉยๆ หรือกด Enter บนช่อง (ค่าตั้งต้น 60) |
| `freeLabels` | `boolean` |  | true = เขียน "ว่าง 11:00–14:00" ในช่วงว่างที่ยาวพอ (ไม่นับช่วงปิดและนอกเวลาทำการ) |
| `freeMin` | `number` |  | ช่วงว่างที่สั้นกว่านี้ (นาที) ไม่แสดงป้าย (ค่าตั้งต้น 60) |
| `renderFree` | `((r: { start: number; end: number; resourceId?: string \| undefined; ymd: string; }) => ReactNode)` |  | วาดเนื้อหาช่วงว่างเอง (ใช้แทนข้อความตั้งต้นของ `freeLabels`) |
| `renderHeader` | `((info: { resourceId?: string \| undefined; ymd: string; node: ReactNode; }) => ReactNode)` |  | ปรับหัวคอลัมน์: รับหัวตั้งต้น (`node`) คืนอันที่จะวาง — ใช้ติดป้ายวันหยุด/ห้องปิด หรือเปลี่ยนทั้งหัว |
| `height` | `string \| number` | `'auto'` | ความสูงของกรอบ (เลื่อนในกรอบ) · ค่าตั้งต้น 640 |
| `className` | `string` |  |  |
| `label` | `string` |  | ชื่อสำหรับ screen reader |
| `date` **(จำเป็น)** | `string` |  |  |
| `resources` **(จำเป็น)** | `Resource[]` |  |  |
| `hourWidth` | `number` | `132` | ความกว้างต่อชั่วโมง (px) |
| `resourceWidth` | `string` | `'clamp(124px, 24vw, 240px)'` | ความกว้างคอลัมน์ทรัพยากร (CSS) |

### ฟังก์ชัน `weekTitle`

ชื่อช่วงสัปดาห์ เช่น "26 ต.ค. – 1 พ.ย. 2569"

```ts
weekTitle(date: string, lang: "th" | "en", weekStartsOn?: 0 | 1) => string
```

### ฟังก์ชัน `dayTitle`

ชื่อวัน เช่น "พฤ. 29 ต.ค. 2569"

```ts
dayTitle(date: string, lang: "th" | "en") => string
```

### `CalendarHeader`

แถบหัวของปฏิทิน: ชื่อช่วง (เปลี่ยนแล้วเลื่อนเข้าตามทิศ) · ปุ่ม ‹ วันนี้ › · ช่องขวาสำหรับตัวสลับมุมมอง
`direction` = ทิศล่าสุดที่กด (-1 ก่อนหน้า · 1 ถัดไป) ให้ชื่อเลื่อนเข้าถูกทาง


| prop | ชนิด | ค่าตั้งต้น | คำอธิบาย |
|---|---|---|---|
| `title` **(จำเป็น)** | `string` |  |  |
| `subtitle` | `ReactNode` |  |  |
| `onPrev` **(จำเป็น)** | `() => void` |  |  |
| `onNext` **(จำเป็น)** | `() => void` |  |  |
| `onToday` | `(() => void)` |  |  |
| `direction` | `1 \| -1` | `1` |  |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  |  |

### type `EventChange`

ค่าที่ส่งออกเมื่อย้าย/ย่อขยาย/สร้าง event — เวลาเป็น `YYYY-MM-DDTHH:mm`

```ts
type EventChange = { start: string; end: string; resourceId?: string };
```

