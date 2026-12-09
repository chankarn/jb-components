'use client';

import * as React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarHeart, Clock3, Flower2, Gift, HeartHandshake, Leaf, PackageCheck, Sprout, Truck } from 'lucide-react';
import { CtaBand, FeatureBento, ScrollVideoHero, SiteFooter, SiteNav, StatsBand, Steps, Testimonials } from '@/components/blocks';

// ปุ่มแบบลิงก์ (ห้ามซ้อน <button> ใน <a>)
const BTN = 'inline-flex h-12 items-center justify-center gap-2 rounded-pill px-6 text-sm font-semibold transition focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white/70';

// คลิป CC0 จาก MDN (ดอกไม้บาน 5 วินาที) — โปรเจกต์จริงให้ใช้วิดีโอของตัวเองใน public/ (ดู docs/guide/components/blocks.md)
const VIDEO = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

const REVIEWS = [
  { quote: 'สั่งตอนเช้า ได้รับก่อนเที่ยง ดอกสดมาก แม่ชอบมากค่ะ', name: 'คุณปาริชาติ ม.', role: 'ลูกค้าประจำ', rating: 5 },
  { quote: 'ส่งรูปช่อจริงให้ดูก่อนออกจากร้าน อุ่นใจมาก ไม่ต้องลุ้น', name: 'คุณธีรวัฒน์ ส.', role: 'สั่งวันครบรอบ', rating: 5 },
  { quote: 'สมัครรับดอกไม้ทุกสัปดาห์ไว้แต่งออฟฟิศ บรรยากาศดีขึ้นเยอะ', name: 'คุณวิไล ก.', role: 'ผู้จัดการสำนักงาน', rating: 5 },
  { quote: 'จัดช่อตามโทนสีที่ขอได้เป๊ะ การ์ดเขียนลายมือสวยมาก', name: 'คุณกานต์ ร.', role: 'สั่งของขวัญวันเกิด', rating: 4 },
  { quote: 'ดอกอยู่ได้เกินสัปดาห์ แถมมีวิธีดูแลแนบมาให้ด้วย', name: 'คุณมุก พ.', role: 'ลูกค้าใหม่', rating: 5 },
  { quote: 'ทีมงานช่วยแนะนำดอกที่เหมาะกับงานแสดงความยินดี ตอบไวมาก', name: 'คุณภาณุ ว.', role: 'สั่งให้ลูกค้าองค์กร', rating: 5 },
];

export function VideoLandingPage() {
  const order = <Link href="#flowers" className={`${BTN} bg-white text-[#05070d] hover:-translate-y-0.5`}>เลือกช่อดอกไม้ <ArrowRight size={16} /></Link>;

  return (
    <div className="min-h-dvh overflow-x-clip bg-paper">
      <SiteNav
        onDark
        brand={{ name: 'Bloom Studio', mark: <Flower2 size={16} />, href: '#' }}
        links={[{ href: '#flowers', label: 'บริการ' }, { href: '#how', label: 'สั่งยังไง' }, { href: '#reviews', label: 'รีวิว' }]}
        actions={<Link href="#flowers" className="inline-flex h-10 items-center justify-center gap-1.5 rounded-pill bg-brand-600 px-4 text-sm font-semibold text-brand-on transition hover:-translate-y-0.5 hover:bg-brand-700">สั่งดอกไม้ <ArrowRight size={14} /></Link>}
      />

      <main>
        <ScrollVideoHero
          src={VIDEO}
          eyebrow="Bloom Studio · ร้านดอกไม้"
          title={['ทุกความรู้สึก', 'ผลิบานได้']}
          highlight="ผลิบาน"
          description="ช่อดอกไม้สดจัดวันต่อวัน ส่งถึงมือคนสำคัญภายใน 3 ชั่วโมงทั่วกรุงเทพฯ"
          actions={<>{order}<Link href="#how" className={`${BTN} bg-white/10 text-white ring-1 ring-white/40 backdrop-blur-sm hover:bg-white/20`}>สั่งยังไง</Link></>}
          scrollHint="เลื่อนเพื่อให้ดอกไม้บาน"
          credit="วิดีโอ: CC0 · MDN Web Docs"
        />

        <StatsBand stats={[
          { value: 3, suffix: ' ชม.', label: 'ส่งถึงมือในกรุงเทพฯ' },
          { value: 25000, suffix: '+', label: 'ช่อที่ส่งไปแล้ว' },
          { value: 4.9, decimals: 1, label: 'คะแนนรีวิวเฉลี่ย' },
          { value: 7, suffix: ' วัน', label: 'รับประกันความสด' },
        ]} />

        <FeatureBento
          id="flowers" eyebrow="บริการ" title="ดอกไม้สำหรับทุกโอกาส" highlight="ทุกโอกาส"
          description="จัดใหม่ทุกเช้าจากดอกไม้ที่คัดเองจากสวน"
          features={[
            { icon: <Gift size={20} />, title: 'ช่อของขวัญ', description: 'วันเกิด ครบรอบ ขอบคุณ เลือกโทนสีและขนาดได้ พร้อมการ์ดเขียนลายมือ', wide: true },
            { icon: <CalendarHeart size={20} />, title: 'สมัครรายสัปดาห์', description: 'ดอกไม้สดส่งถึงบ้านหรือออฟฟิศทุกสัปดาห์ หยุดหรือเลื่อนได้ตลอด' },
            { icon: <HeartHandshake size={20} />, title: 'งานองค์กรและพิธี', description: 'แสดงความยินดี เปิดร้าน งานพิธี จัดส่งพร้อมใบกำกับภาษี' },
            { icon: <Leaf size={20} />, title: 'ดอกไม้ตามฤดูกาล', description: 'คัดดอกที่สวยที่สุดของแต่ละช่วงปี สดกว่า อยู่ได้นานกว่า', wide: true },
            { icon: <Truck size={20} />, title: 'ส่งด่วน 3 ชั่วโมง', description: 'สั่งก่อน 15:00 น. ถึงมือภายในวันเดียวกันทั่วกรุงเทพฯ และปริมณฑล' },
          ]}
        />

        <Steps
          id="how" eyebrow="สั่งยังไง" title="ส่งความรู้สึกได้ใน 3 ขั้น" highlight="3 ขั้น"
          steps={[
            { icon: <Sprout size={22} />, title: 'เลือกช่อ', description: 'เลือกแบบที่ชอบ หรือบอกงบและโทนสี ให้ฟลอริสต์จัดให้' },
            { icon: <Clock3 size={22} />, title: 'เลือกเวลาส่ง', description: 'ระบุวันเวลาและเขียนข้อความลงการ์ด' },
            { icon: <PackageCheck size={22} />, title: 'ดูรูปก่อนส่ง', description: 'ส่งรูปช่อจริงให้ดูก่อนออกจากร้าน และแจ้งเมื่อถึงมือผู้รับ' },
          ]}
        />

        <Testimonials id="reviews" eyebrow="รีวิว" title="ความรู้สึกที่ส่งถึงแล้ว" highlight="ส่งถึงแล้ว" items={REVIEWS} />

        <CtaBand
          title="มีใครที่อยากให้ยิ้มวันนี้ไหม?"
          description="สั่งก่อน 15:00 น. ส่งถึงภายในวันนี้"
          actions={<Link href="#flowers" className={`${BTN} bg-white text-brand-700 hover:-translate-y-0.5`}>เลือกช่อดอกไม้ <ArrowRight size={16} /></Link>}
          points={['ดูรูปก่อนส่งทุกช่อ', 'รับประกันความสด 7 วัน', 'การ์ดเขียนลายมือฟรี']}
        />
      </main>

      <SiteFooter
        brand={{ name: 'Bloom Studio', mark: <Flower2 size={16} /> }}
        description="ร้านดอกไม้ตัวอย่างสำหรับบล็อก ScrollVideoHero ของ jb-components"
        columns={[
          { title: 'บริการ', links: [{ label: 'ช่อของขวัญ', href: '#flowers' }, { label: 'สมัครรายสัปดาห์', href: '#flowers' }, { label: 'งานองค์กร', href: '#flowers' }] },
          { title: 'ช่วยเหลือ', links: [{ label: 'สั่งยังไง', href: '#how' }, { label: 'รีวิว', href: '#reviews' }, { label: 'ติดต่อเรา', href: '#' }] },
          { title: 'ตัวอย่างอื่น', links: [{ label: 'Gallery คอมโพเนนต์', href: '/' }, { label: 'Landing แบบปกติ', href: '/landing' }] },
        ]}
        legal="© 2026 Bloom Studio (ตัวอย่าง) · สร้างจาก jb-components"
      />
    </div>
  );
}
