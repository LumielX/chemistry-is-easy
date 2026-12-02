'use client';
/* Temporary (Task 8 design check) — removed with the real home page in Task 12. */
import { useState } from 'react';
import { Slider } from '@/components/ui/Slider';
import { Tabs } from '@/components/ui/Tabs';

export function UiPreview() {
  const [v, setV] = useState(25);
  return (
    <Tabs
      label="ตัวอย่างแท็บ"
      items={[
        { id: 'a', label: 'ปรับค่า', content: <Slider label="ปริมาตร" value={v} min={0} max={50} step={0.1} unit="cm³" onChange={setV} /> },
        { id: 'b', label: 'แท็บที่สอง', content: <p>เนื้อหาแท็บที่สอง</p> },
      ]}
    />
  );
}
