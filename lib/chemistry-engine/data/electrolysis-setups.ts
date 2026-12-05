import type { DataSource } from './source';

/**
 * Electrolysis set-ups for the electrolysis simulator (PLAN §7.1 #26). The
 * products at each electrode come from one opened page per set-up
 * (docs/research/ch11.md T7); nothing here is predicted from E° alone
 * (D-025). Faraday's laws are not used.
 */
export interface ElectrolysisSetup {
  id: string;
  labelTh: string;
  kind: 'decomposition' | 'plating' | 'refining';
  electrolyteTh: string;
  anodeTh: string;
  cathodeTh: string;
  /** Half-equations as plain text, as on the source page. */
  anodeReaction: string;
  cathodeReaction: string;
  anodeProductTh: string;
  cathodeProductTh: string;
  /** Ions that move to each electrode (drawn in the picture). */
  toCathode: string[];
  toAnode: string[];
  whyTh: string;
  supplementTh?: string;
  source: DataSource;
}

const chemguide = (title: string, url: string): DataSource => ({ title, publisher: 'J. Clark, Chemguide', url, accessed: '2026-12-05', fields: ['products'] });
const SOLUTIONS1 = chemguide('Electrolysis of solutions (inert electrodes)', 'https://www.chemguide.co.uk/14to16/electrolysis/solutions1.html');
const SOLUTIONS2 = chemguide('Electrolysis using copper electrodes', 'https://www.chemguide.co.uk/14to16/electrolysis/solutions2.html');

export const ELECTROLYSIS_SETUPS: readonly ElectrolysisSetup[] = [
  {
    id: 'molten-nacl',
    labelTh: 'NaCl หลอมเหลว',
    kind: 'decomposition',
    electrolyteTh: 'NaCl หลอมเหลว (ไม่มีน้ำ)',
    anodeTh: 'ขั้วเฉื่อย',
    cathodeTh: 'ขั้วเฉื่อย',
    anodeReaction: '2Cl⁻ → Cl₂ + 2e⁻',
    cathodeReaction: 'Na⁺ + e⁻ → Na',
    anodeProductTh: 'แก๊สคลอรีน',
    cathodeProductTh: 'โลหะโซเดียม (ของเหลว)',
    toCathode: ['Na⁺'],
    toAnode: ['Cl⁻'],
    whyTh: 'ไม่มีน้ำ จึงมีเพียง Na⁺ ให้รับอิเล็กตรอนที่แคโทดและ Cl⁻ ให้เสียอิเล็กตรอนที่แอโนด ในอุตสาหกรรมเติม CaCl₂ เพื่อให้ทำงานที่ประมาณ 600 °C แทนจุดหลอมเหลวของ NaCl 801 °C',
    source: { title: '19.7 Electrolysis', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s23-07-electrolysis.html', accessed: '2026-12-05', fields: ['products'] },
  },
  {
    id: 'brine-concentrated',
    labelTh: 'สารละลาย NaCl เข้มข้น',
    kind: 'decomposition',
    electrolyteTh: 'สารละลาย NaCl เข้มข้น',
    anodeTh: 'ขั้วเฉื่อย',
    cathodeTh: 'ขั้วเฉื่อย',
    anodeReaction: '2Cl⁻ → Cl₂ + 2e⁻',
    cathodeReaction: '2H⁺ + 2e⁻ → H₂',
    anodeProductTh: 'แก๊สคลอรีน',
    cathodeProductTh: 'แก๊สไฮโดรเจน (ไม่ได้โซเดียม)',
    toCathode: ['Na⁺', 'H⁺'],
    toAnode: ['Cl⁻', 'OH⁻'],
    whyTh: 'ที่แคโทด โซเดียมว่องไวกว่าไฮโดรเจน จึงได้ H₂ แทน Na ที่แอโนด OH⁻ ให้อิเล็กตรอนได้ง่ายกว่า แต่ Cl⁻ มีจำนวนมากกว่ามากในสารละลายเข้มข้น จึงได้ Cl₂',
    supplementTh: 'เสริม: อีกคำอธิบายหนึ่งคือการเกิด O₂ ต้องใช้ศักย์เกิน (overpotential) มากกว่าการเกิด Cl₂',
    source: SOLUTIONS1,
  },
  {
    id: 'brine-dilute',
    labelTh: 'สารละลาย NaCl เจือจางมาก',
    kind: 'decomposition',
    electrolyteTh: 'สารละลาย NaCl เจือจางมาก',
    anodeTh: 'ขั้วเฉื่อย',
    cathodeTh: 'ขั้วเฉื่อย',
    anodeReaction: '4OH⁻ → O₂ + 2H₂O + 4e⁻',
    cathodeReaction: '2H⁺ + 2e⁻ → H₂',
    anodeProductTh: 'แก๊สออกซิเจน',
    cathodeProductTh: 'แก๊สไฮโดรเจน',
    toCathode: ['Na⁺', 'H⁺'],
    toAnode: ['Cl⁻', 'OH⁻'],
    whyTh: 'เมื่อ Cl⁻ มีน้อยมาก OH⁻ ซึ่งให้อิเล็กตรอนได้ง่ายกว่าจะถูกออกซิไดส์เป็น O₂ ความเข้มข้นระหว่างกลางได้ Cl₂ ปนกับ O₂',
    source: SOLUTIONS1,
  },
  {
    id: 'water',
    labelTh: 'น้ำ (เติมกรดซัลฟิวริกเจือจาง)',
    kind: 'decomposition',
    electrolyteTh: 'กรดซัลฟิวริกเจือจาง',
    anodeTh: 'ขั้วเฉื่อย',
    cathodeTh: 'ขั้วเฉื่อย',
    anodeReaction: '4OH⁻ → O₂ + 2H₂O + 4e⁻',
    cathodeReaction: '2H⁺ + 2e⁻ → H₂',
    anodeProductTh: 'แก๊สออกซิเจน',
    cathodeProductTh: 'แก๊สไฮโดรเจน (ปริมาตร 2 เท่าของออกซิเจน)',
    toCathode: ['H⁺'],
    toAnode: ['SO₄²⁻', 'OH⁻'],
    whyTh: 'ไอออนซัลเฟตไม่ถูกออกซิไดส์ จึงได้ O₂ จาก OH⁻ (หรือน้ำ) ที่แอโนด และ H₂ ที่แคโทด ได้ H₂ เป็นปริมาตร 2 เท่าของ O₂',
    source: SOLUTIONS1,
  },
  {
    id: 'cuso4-inert',
    labelTh: 'สารละลาย CuSO₄ (ขั้วเฉื่อย)',
    kind: 'decomposition',
    electrolyteTh: 'สารละลาย CuSO₄',
    anodeTh: 'ขั้วเฉื่อย',
    cathodeTh: 'ขั้วเฉื่อย',
    anodeReaction: '4OH⁻ → O₂ + 2H₂O + 4e⁻',
    cathodeReaction: 'Cu²⁺ + 2e⁻ → Cu',
    anodeProductTh: 'แก๊สออกซิเจน',
    cathodeProductTh: 'ทองแดงเกาะที่ขั้ว',
    toCathode: ['Cu²⁺', 'H⁺'],
    toAnode: ['SO₄²⁻', 'OH⁻'],
    whyTh: 'ทองแดงอยู่ต่ำกว่าไฮโดรเจนในอนุกรมความว่องไว จึงได้ Cu ที่แคโทด ส่วนซัลเฟตไม่ถูกออกซิไดส์ จึงได้ O₂ สีน้ำเงินของสารละลายจางลงเพราะ Cu²⁺ ลดลง',
    source: SOLUTIONS1,
  },
  {
    id: 'cuso4-copper',
    labelTh: 'สารละลาย CuSO₄ (ขั้วทองแดง)',
    kind: 'decomposition',
    electrolyteTh: 'สารละลาย CuSO₄',
    anodeTh: 'ทองแดง',
    cathodeTh: 'ทองแดง',
    anodeReaction: 'Cu → Cu²⁺ + 2e⁻',
    cathodeReaction: 'Cu²⁺ + 2e⁻ → Cu',
    anodeProductTh: 'ขั้วทองแดงกร่อนไป',
    cathodeProductTh: 'ทองแดงเกาะเพิ่ม',
    toCathode: ['Cu²⁺'],
    toAnode: ['SO₄²⁻', 'OH⁻'],
    whyTh: 'ทองแดงที่แอโนดเสียอิเล็กตรอนได้ง่ายกว่า SO₄²⁻ และ OH⁻ จึงละลายเป็น Cu²⁺ มวลที่แอโนดหายไปเท่ากับมวลที่แคโทดได้เพิ่ม สารละลายจึงไม่เปลี่ยน',
    source: SOLUTIONS2,
  },
  {
    id: 'silver-plating',
    labelTh: 'ชุบเงิน',
    kind: 'plating',
    electrolyteTh: 'สารละลาย AgNO₃',
    anodeTh: 'โลหะเงินบริสุทธิ์',
    cathodeTh: 'ชิ้นงานที่จะชุบ',
    anodeReaction: 'Ag → Ag⁺ + e⁻',
    cathodeReaction: 'Ag⁺ + e⁻ → Ag',
    anodeProductTh: 'เงินละลายเป็น Ag⁺',
    cathodeProductTh: 'เงินเคลือบบนชิ้นงาน',
    toCathode: ['Ag⁺'],
    toAnode: ['NO₃⁻'],
    whyTh: 'ชิ้นงานต้องเป็นแคโทด เพราะไอออนโลหะรับอิเล็กตรอนแล้วเกาะที่แคโทด แอโนดเป็นโลหะที่ใช้ชุบซึ่งละลายลงไปแทนส่วนที่เกาะ ความเข้มข้นของสารละลายจึงคงที่',
    source: SOLUTIONS2,
  },
  {
    id: 'copper-refining',
    labelTh: 'ทำทองแดงให้บริสุทธิ์',
    kind: 'refining',
    electrolyteTh: 'สารละลาย CuSO₄',
    anodeTh: 'ทองแดงไม่บริสุทธิ์',
    cathodeTh: 'แผ่นทองแดงบริสุทธิ์',
    anodeReaction: 'Cu → Cu²⁺ + 2e⁻',
    cathodeReaction: 'Cu²⁺ + 2e⁻ → Cu',
    anodeProductTh: 'ทองแดงละลาย โลหะที่ว่องไวน้อยกว่าตกเป็นตะกอนใต้แอโนด',
    cathodeProductTh: 'ทองแดงบริสุทธิ์',
    toCathode: ['Cu²⁺'],
    toAnode: ['SO₄²⁻'],
    whyTh: 'ทองแดงย้ายจากแอโนดไปแคโทด โลหะที่ว่องไวกว่า เช่น สังกะสี ละลายแต่ไม่เกาะที่แคโทด ส่วนโลหะที่ว่องไวน้อยกว่า เช่น เงินและทองคำ ตกเป็นตะกอนใต้แอโนด (anode sludge) ซึ่งนำไปแยกโลหะมีค่าได้',
    source: chemguide('The extraction of copper', 'https://www.chemguide.co.uk/inorganic/extraction/copper.html'),
  },
];
