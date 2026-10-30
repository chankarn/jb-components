import type { Metadata } from 'next';
import { SchedulerApp } from './SchedulerApp';

export const metadata: Metadata = { title: 'ตารางนัดหมาย · jb-components' };

export default function SchedulerPage() {
  return <SchedulerApp />;
}
