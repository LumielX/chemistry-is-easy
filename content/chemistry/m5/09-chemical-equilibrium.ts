import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 9 สมดุลเคมี
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch09.md (เข้าถึง 2026-12-05) และ DECISIONS D-023
 * ค่า K ของสารจริงมาจาก Saylor บทที่ 15 และ Chemguide ระบบละหนึ่งแหล่ง · K = °C + 273 (D-021) · K ไม่มีหน่วย
 * Q เป็นเสริม · ไม่สอน Kp, van 't Hoff หรือแก๊สเฉื่อย
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm5-09',
  grade: 'm5',
  number: 9,
  slug: 'chemical-equilibrium',
  title: 'สมดุลเคมี',
  titleEn: 'Chemical Equilibrium',
  tagline: 'ปฏิกิริยาที่เกิดได้ทั้งไปและกลับ ค่าคงที่สมดุลบอกอะไร และระบบตอบสนองอย่างไรเมื่อถูกรบกวน',
  strand: 'reactions',
  estimatedMinutes: 170,
  difficulty: 3,
  objectives: [
    'ทดสอบและอธิบายความหมายของปฏิกิริยาผันกลับได้และภาวะสมดุล',
    'อธิบายการเปลี่ยนแปลงความเข้มข้นของสาร อัตราการเกิดปฏิกิริยาไปข้างหน้า และอัตราการเกิดปฏิกิริยาย้อนกลับ ตั้งแต่เริ่มปฏิกิริยาจนถึงภาวะสมดุล',
    'คำนวณค่าคงที่สมดุลของปฏิกิริยา',
    'คำนวณความเข้มข้นของสารที่ภาวะสมดุล',
    'คำนวณค่าคงที่สมดุลหรือความเข้มข้นของปฏิกิริยาหลายขั้นตอน',
    'ระบุปัจจัยที่มีผลต่อภาวะสมดุลและค่าคงที่สมดุล และคาดคะเนการเปลี่ยนแปลงเมื่อภาวะสมดุลถูกรบกวนโดยใช้หลักของเลอชาเตอลิเอ',
    'ยกตัวอย่างและอธิบายสมดุลเคมีในสิ่งมีชีวิต ปรากฏการณ์ในธรรมชาติ และกระบวนการในอุตสาหกรรม',
  ],
  prerequisites: ['m4-06', 'm5-07', 'm5-08'],
  learn: [
    {
      kind: 'lead',
      text: 'ปฏิกิริยาหลายอย่างไม่ได้เกิดจนสารตั้งต้นหมด แต่หยุดอยู่ที่ส่วนผสมที่มีทั้งสารตั้งต้นและผลิตภัณฑ์ ทั้งที่ปฏิกิริยายังเกิดอยู่ตลอดเวลา บทนี้ดูว่าภาวะนี้คืออะไร จะบอกด้วยตัวเลขได้อย่างไร และเราเปลี่ยนส่วนผสมนี้ได้อย่างไร ซึ่งเป็นหัวใจของการผลิตสารในอุตสาหกรรม',
    },

    { kind: 'heading', id: 'reversible', text: 'ปฏิกิริยาผันกลับได้และภาวะสมดุล' },
    {
      kind: 'text',
      text: '**ปฏิกิริยาผันกลับได้** เกิดได้ทั้งไปข้างหน้าและย้อนกลับพร้อมกัน เขียนด้วยลูกศรสองทาง ⇌ เช่น สารละลายโคบอลต์คลอไรด์สีชมพูเปลี่ยนเป็นสีน้ำเงินเมื่อเติมกรดไฮโดรคลอริก และกลับเป็นสีชมพูเมื่อเติมน้ำ',
    },
    {
      kind: 'text',
      text: 'ในปฏิกิริยา H₂ + I₂ ⇌ 2HI ตอนเริ่มมีแต่ H₂ กับ I₂ จึงมีแต่ปฏิกิริยาไปข้างหน้า เมื่อสารตั้งต้นถูกใช้ไป อัตราไปข้างหน้าลดลง ส่วน HI ที่เกิดขึ้นทำให้อัตราย้อนกลับเพิ่มขึ้น จนในที่สุดอัตราทั้งสองเท่ากัน ความเข้มข้นของทุกสารจึงคงที่',
    },
    {
      kind: 'definition',
      term: 'สมดุลพลวัต',
      text: 'ภาวะที่อัตราการเกิดปฏิกิริยาไปข้างหน้าเท่ากับอัตราการเกิดปฏิกิริยาย้อนกลับ ปฏิกิริยาทั้งสองยังเกิดอยู่ แต่ความเข้มข้นของทุกสารคงที่',
    },
    {
      kind: 'list',
      items: [
        'เกิดในระบบปิดเท่านั้น (สารเข้าหรือออกจากระบบไม่ได้)',
        'ปฏิกิริยาไปข้างหน้าและย้อนกลับยังเกิดอยู่ทั้งคู่ด้วยอัตราเท่ากัน',
        'ความเข้มข้นของสารคงที่ แต่ไม่จำเป็นต้องเท่ากัน',
      ],
    },
    {
      kind: 'equation',
      id: 'n2o4-no2',
      caption: 'N₂O₄ ไม่มีสี และ NO₂ สีน้ำตาลแดง',
      equation: { kind: 'chemical', reactants: [{ formula: 'N2O4', state: 'g' }], products: [{ formula: 'NO2', coef: 2, state: 'g' }], arrow: 'equilibrium' },
    },
    {
      kind: 'text',
      text: 'ไม่ว่าจะเริ่มจากสารตั้งต้นหรือผลิตภัณฑ์ ระบบจะไปถึงสมดุลเดียวกันถ้ามีอะตอมรวมเท่ากัน เช่น ที่ 25 °C เริ่มจาก N₂O₄ 0.0500 mol/dm³ หรือเริ่มจาก NO₂ 0.1000 mol/dm³ ได้ส่วนผสมที่สมดุลเหมือนกัน บนกราฟความเข้มข้นกับเวลา เส้นของสารตั้งต้นลดลงและเส้นของผลิตภัณฑ์เพิ่มขึ้นจนแบนราบ ส่วนกราฟอัตรา เส้นอัตราไปข้างหน้าเริ่มสูงแล้วลดลง เส้นอัตราย้อนกลับเริ่มที่ศูนย์แล้วเพิ่มขึ้น จนมาพบกันที่สมดุล',
    },
    {
      kind: 'table',
      caption: 'ความเข้มข้นของ N₂O₄ และ NO₂ ที่ 25 °C (mol/dm³) จากการทดลอง 5 ครั้ง',
      headers: ['ครั้งที่', '[N₂O₄] เริ่มต้น', '[NO₂] เริ่มต้น', '[N₂O₄] ที่สมดุล', '[NO₂] ที่สมดุล', '[NO₂]² ÷ [N₂O₄]'],
      rows: [
        ['1', '0.0500', '0.0000', '0.0417', '0.0165', '6.54 × 10⁻³'],
        ['2', '0.0000', '0.1000', '0.0417', '0.0165', '6.54 × 10⁻³'],
        ['3', '0.0750', '0.0000', '0.0647', '0.0206', '6.56 × 10⁻³'],
        ['4', '0.0000', '0.0750', '0.0304', '0.0141', '6.54 × 10⁻³'],
        ['5', '0.0250', '0.0750', '0.0532', '0.0186', '6.50 × 10⁻³'],
      ],
    },
    {
      kind: 'callout',
      variant: 'insight',
      title: 'สังเกตคอลัมน์สุดท้าย',
      text: 'ความเข้มข้นที่สมดุลต่างกันไปตามสารเริ่มต้น แต่ค่า [NO₂]² ÷ [N₂O₄] เกือบเท่ากันทุกครั้ง (6.53 ± 0.03 × 10⁻³) ค่านี้คือค่าคงที่สมดุลที่ 25 °C',
    },

    { kind: 'heading', id: 'constant', text: 'ค่าคงที่สมดุล (K)' },
    { kind: 'formulaRef', id: 'equilibrium-constant' },
    {
      kind: 'list',
      items: [
        'K ได้จากการทดลอง และคงที่ที่อุณหภูมิหนึ่ง ไม่ขึ้นกับความเข้มข้นเริ่มต้น จึงต้องบอกอุณหภูมิทุกครั้ง',
        'ไม่ใส่ของแข็งและของเหลวบริสุทธิ์ในนิพจน์ เพราะความเข้มข้นของมันไม่เปลี่ยน เช่น 2HgO(s) ⇌ 2Hg(l) + O₂(g) มี K = [O₂]',
        'เว็บนี้เขียน K โดยไม่มีหน่วย และใช้ความเข้มข้นในหน่วย mol/dm³',
      ],
    },
    {
      kind: 'table',
      caption: 'ขนาดของ K บอกอะไร',
      headers: ['ค่า K', 'ส่วนผสมที่สมดุล'],
      rows: [
        ['มากกว่า 10³', 'เป็นผลิตภัณฑ์เกือบทั้งหมด'],
        ['ระหว่าง 10⁻³ ถึง 10³', 'มีทั้งสารตั้งต้นและผลิตภัณฑ์ในปริมาณที่มีนัยสำคัญ'],
        ['น้อยกว่า 10⁻³', 'เป็นสารตั้งต้นเกือบทั้งหมด'],
      ],
    },
    {
      kind: 'table',
      caption: 'ตัวอย่างค่า K ที่อุณหภูมิต่าง ๆ',
      headers: ['ปฏิกิริยา', 'อุณหภูมิ (K)', 'K'],
      rows: [
        ['H₂ + Cl₂ ⇌ 2HCl', '300', '1.6 × 10³³'],
        ['3H₂ + N₂ ⇌ 2NH₃', '300', '2.7 × 10⁸'],
        ['H₂ + D₂ ⇌ 2HD', '100', '1.92'],
        ['I₂ ⇌ 2I', '800', '4.6 × 10⁻⁷'],
        ['F₂ ⇌ 2F', '500', '7.4 × 10⁻¹³'],
      ],
    },
    {
      kind: 'example',
      title: 'คำนวณ K จากความเข้มข้นที่สมดุล',
      problem: 'จากการทดลองครั้งที่ 3 ในตารางด้านบน ที่สมดุล [N₂O₄] = 0.0647 mol/dm³ และ [NO₂] = 0.0206 mol/dm³ จงหา K ที่ 25 °C',
      steps: [
        { label: 'นิพจน์', latex: 'K = \\frac{[\\text{NO}_2]^2}{[\\text{N}_2\\text{O}_4]}' },
        { label: 'แทนค่า', latex: 'K = \\frac{(0.0206)^2}{0.0647} = 6.56 \\times 10^{-3}' },
      ],
      answer: 'K = 6.56 × 10⁻³ ที่ 25 °C',
    },

    { kind: 'heading', id: 'ice', text: 'การคำนวณความเข้มข้นที่สมดุล (ตาราง ICE)' },
    {
      kind: 'steps',
      title: 'ใช้ตาราง ICE',
      steps: [
        { title: 'I (เริ่มต้น)', text: 'เขียนความเข้มข้นเริ่มต้นของทุกสารที่อยู่ในนิพจน์ K' },
        { title: 'C (เปลี่ยนแปลง)', text: 'ให้ x เป็นตัวแปร สารแต่ละตัวเปลี่ยนไปตามสัมประสิทธิ์ สารตั้งต้นลดลง ผลิตภัณฑ์เพิ่มขึ้น (ถ้าปฏิกิริยาเกิดย้อนกลับ x จะติดลบ)' },
        { title: 'E (สมดุล)', text: 'ความเข้มข้นที่สมดุล = I + C' },
        { title: 'แทนค่าและแก้สมการ', text: 'แทนค่า E ลงในนิพจน์ K แล้วแก้หา x เลือกเฉพาะค่า x ที่ทำให้ความเข้มข้นทุกตัวไม่ติดลบ' },
      ],
    },
    {
      kind: 'example',
      title: 'H₂ + I₂ ⇌ 2HI ที่ 700 K (K = 54)',
      problem: 'เริ่มด้วย H₂ และ I₂ อย่างละ 1.00 mol/dm³ ไม่มี HI จงหาความเข้มข้นที่สมดุล',
      steps: [
        { label: 'ตาราง ICE', detail: '[H₂] และ [I₂]: I = 1.00, C = −x, E = 1.00 − x · [HI]: I = 0, C = +2x, E = 2x' },
        { label: 'แทนค่า', latex: '54 = \\frac{(2x)^2}{(1.00 - x)^2}' },
        { label: 'ถอดรากที่สองทั้งสองข้าง', latex: '\\sqrt{54} = 7.35 = \\frac{2x}{1.00 - x} \\Rightarrow x = 0.786' },
        { label: 'ที่สมดุล', latex: '[\\text{HI}] = 2x = 1.57,\\quad [\\text{H}_2] = [\\text{I}_2] = 1.00 - x = 0.214\\ \\text{mol/dm}^3' },
      ],
      answer: '[HI] = 1.57 mol/dm³ และ [H₂] = [I₂] = 0.214 mol/dm³',
    },
    {
      kind: 'simulator',
      simulatorId: 'ice-table',
      note: 'เลือก N₂O₄ ⇌ 2NO₂ แล้วเทียบความเข้มข้นที่ได้กับการทดลองครั้งที่ 1 ในตาราง หรือลองพิมพ์สมการและค่า K เอง',
    },

    { kind: 'heading', id: 'multistep', text: 'ค่าคงที่สมดุลของปฏิกิริยาหลายขั้นตอน' },
    {
      kind: 'table',
      caption: 'การเปลี่ยนสมการกับการเปลี่ยนค่า K',
      headers: ['สิ่งที่ทำกับสมการ', 'K ใหม่'],
      rows: [
        ['กลับสมการ', '1 ÷ K'],
        ['คูณสมการด้วย n', 'Kⁿ'],
        ['รวมสมการหลายขั้น', 'ผลคูณของ K ทุกขั้น'],
      ],
    },
    {
      kind: 'example',
      title: 'รวมสองขั้น',
      problem: 'N₂ + O₂ ⇌ 2NO มี K₁ = 2.0 × 10⁻²⁵ และ 2NO + O₂ ⇌ 2NO₂ มี K₂ = 6.4 × 10⁹ (ที่อุณหภูมิเดียวกัน) จงหา K ของ N₂ + 2O₂ ⇌ 2NO₂',
      steps: [
        { label: 'รวมสมการ', detail: 'บวกสมการสองขั้น 2NO ตัดกันได้ N₂ + 2O₂ ⇌ 2NO₂' },
        { label: 'คูณค่า K', latex: 'K = K_1 \\times K_2 = (2.0 \\times 10^{-25})(6.4 \\times 10^{9}) = 1.3 \\times 10^{-15}' },
      ],
      answer: 'K = 1.3 × 10⁻¹⁵',
    },
    {
      kind: 'example',
      title: 'กลับสมการและคูณด้วย ½',
      problem: '2SO₂ + O₂ ⇌ 2SO₃ มี K = 7.9 × 10⁴ ที่ 527 °C จงหา K ของ SO₃ ⇌ SO₂ + ½O₂ ที่อุณหภูมิเดียวกัน',
      steps: [
        { label: 'กลับสมการ', latex: '\\frac{1}{7.9 \\times 10^{4}} = 1.27 \\times 10^{-5}' },
        { label: 'คูณสมการด้วย ½ (ยกกำลัง ½)', latex: '(1.27 \\times 10^{-5})^{1/2} = 3.6 \\times 10^{-3}' },
      ],
      answer: 'K = 3.6 × 10⁻³',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'K คูณกัน ไม่ใช่บวกกัน',
      text: 'เมื่อรวมสมการ ค่า ΔH บวกกัน (กฎของเฮสส์) แต่ค่า K คูณกัน',
    },

    { kind: 'heading', id: 'le-chatelier', text: 'หลักของเลอชาเตอลิเอ' },
    {
      kind: 'text',
      text: 'เมื่อระบบที่อยู่ในภาวะสมดุลถูกรบกวน ระบบจะปรับตัวไปในทางที่ลดผลของสิ่งที่มารบกวน จนเข้าสู่ภาวะสมดุลใหม่ หลักนี้ตั้งชื่อตาม Henri Le Chatelier (1850–1936) ถ้าระบบปรับตัวไปทางผลิตภัณฑ์ เรียกว่าสมดุลเลื่อนไปทางขวา ถ้าไปทางสารตั้งต้น เรียกว่าเลื่อนไปทางซ้าย',
    },
    {
      kind: 'table',
      caption: 'ปัจจัยที่มีผลต่อภาวะสมดุล',
      headers: ['เปลี่ยนอะไร', 'สมดุลเลื่อนอย่างไร', 'K เปลี่ยนไหม'],
      rows: [
        ['เติมสารตั้งต้น หรือดึงผลิตภัณฑ์ออก', 'ไปทางขวา', 'ไม่เปลี่ยน'],
        ['เติมผลิตภัณฑ์ หรือดึงสารตั้งต้นออก', 'ไปทางซ้าย', 'ไม่เปลี่ยน'],
        ['เพิ่มความดันโดยลดปริมาตร (แก๊ส)', 'ไปทางที่มีจำนวนโมลแก๊สน้อยกว่า ถ้าเท่ากันไม่เลื่อน', 'ไม่เปลี่ยน'],
        ['เพิ่มอุณหภูมิ', 'ไปทางที่ดูดความร้อน', 'เปลี่ยน'],
        ['ใส่ตัวเร่งปฏิกิริยา', 'ไม่เลื่อน แต่ถึงสมดุลเร็วขึ้น', 'ไม่เปลี่ยน'],
      ],
    },
    {
      kind: 'text',
      text: 'เช่น H₂ + Cl₂ ⇌ 2HCl มีแก๊ส 2 โมลทั้งสองข้าง การเปลี่ยนความดันจึงไม่ทำให้สมดุลเลื่อน ส่วน N₂ + 3H₂ ⇌ 2NH₃ มีแก๊ส 4 โมลทางซ้ายและ 2 โมลทางขวา การเพิ่มความดันจึงทำให้ได้ NH₃ มากขึ้น',
    },
    {
      kind: 'text',
      text: '**อุณหภูมิเป็นปัจจัยเดียวที่เปลี่ยนค่า K** ปฏิกิริยาคายความร้อนมีค่า K ลดลงเมื่ออุณหภูมิสูงขึ้น ส่วนปฏิกิริยาดูดความร้อนมีค่า K เพิ่มขึ้น เช่น การสังเคราะห์แอมโมเนียคายความร้อน (ΔH = −91.8 kJ/mol) ค่า K จึงลดลงมากเมื่ออุณหภูมิสูงขึ้น',
    },
    {
      kind: 'table',
      caption: 'K ของ N₂ + 3H₂ ⇌ 2NH₃ ที่อุณหภูมิต่าง ๆ',
      headers: ['อุณหภูมิ (K)', '298', '400', '450', '500', '550', '600'],
      rows: [['K', '3.3 × 10⁸', '3.9 × 10⁴', '2.6 × 10³', '1.7 × 10²', '2.6 × 10¹', '4.1']],
    },
    {
      kind: 'text',
      text: 'ตัวเร่งปฏิกิริยาเร่งทั้งปฏิกิริยาไปข้างหน้าและย้อนกลับเท่า ๆ กัน จึงไม่เปลี่ยนตำแหน่งของสมดุลและไม่เปลี่ยน K เพียงทำให้ถึงสมดุลเร็วขึ้น',
    },
    {
      kind: 'simulator',
      simulatorId: 'le-chatelier',
      note: 'ค่า K ของระบบจริงมาจากแหล่งอ้างอิง ลองเปลี่ยนภาวะทีละอย่าง แล้วดูทิศที่สมดุลเลื่อนและความเข้มข้นใหม่',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ผลหารปฏิกิริยา (Q)',
      text: 'Q เขียนเหมือนนิพจน์ K แต่ใช้ความเข้มข้น ณ เวลาใดก็ได้ ถ้า Q < K ปฏิกิริยาจะเกิดไปทางขวาจนถึงสมดุล ถ้า Q > K จะเกิดไปทางซ้าย และถ้า Q = K ระบบอยู่ในภาวะสมดุลแล้ว เช่น เติม N₂O₄ ลงในระบบที่สมดุล ตัวหารของ Q เพิ่มขึ้น Q จึงน้อยกว่า K และสมดุลเลื่อนไปทางขวา ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'list',
      items: [
        '**เหล็ก(III) กับไทโอไซยาเนต (นักเรียนทดลองได้):** ไอออนเชิงซ้อนที่เกิดมีสีแดงเข้ม เติมสารละลาย Fe(NO₃)₃ หรือ KSCN สมดุลเลื่อนไปทางที่เกิดไอออนเชิงซ้อน สีจึงเข้มขึ้น ส่วนการเติมฟอสเฟตซึ่งดึง Fe³⁺ ออกทำให้สีจางลง',
        '**โคบอลต์คลอไรด์ (ครูสาธิต):** สีชมพูเปลี่ยนเป็นน้ำเงินเมื่อเติมกรดไฮโดรคลอริกเข้มข้นหรือแช่น้ำร้อน และกลับเป็นสีชมพูเมื่อเติมน้ำหรือแช่น้ำเย็นจัด เพราะปฏิกิริยาที่ให้สีน้ำเงินดูดความร้อน',
        '**NO₂ กับ N₂O₄ ในกระบอกฉีดยา (ครูสาธิตในตู้ดูดควัน):** แช่น้ำร้อนสีน้ำตาลเข้มขึ้น แช่น้ำเย็นสีจางลง เพราะปฏิกิริยา N₂O₄ ⇌ 2NO₂ ดูดความร้อน (ΔH = +58 kJ/mol) ส่วนการกดกระบอกฉีดยาทำให้สีเข้มขึ้นทันทีแล้วจางลงภายในไม่กี่วินาที',
      ],
    },
    {
      kind: 'equation',
      id: 'iron-thiocyanate',
      caption: 'สมดุลของเหล็ก(III) กับไทโอไซยาเนต',
      equation: { kind: 'chemical', reactants: [{ formula: 'Fe^3+', state: 'aq' }, { formula: 'SCN^-', state: 'aq' }], products: [{ formula: 'FeSCN^2+', state: 'aq' }], arrow: 'equilibrium' },
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ความปลอดภัย',
      text: 'โคบอลต์คลอไรด์เป็นพิษ อาจก่อมะเร็งเมื่อสูดดม และอาจทำลายความสามารถในการมีบุตร ห้ามให้สารละลายแห้งติดพื้นผิว NO₂ และ N₂O₄ เป็นพิษมาก ต้องทำในตู้ดูดควัน และผู้ที่มีปัญหาระบบหายใจไม่ควรสูดดม KSCN เป็นอันตรายเมื่อสัมผัส ต้องสวมแว่นตานิรภัย เสื้อกาวน์ และถุงมือ',
    },

    { kind: 'heading', id: 'applications-eq', text: 'สมดุลในสิ่งมีชีวิต ธรรมชาติ และอุตสาหกรรม' },
    {
      kind: 'text',
      text: '**ฮีโมโกลบินกับแก๊สคาร์บอนมอนอกไซด์:** ฮีโมโกลบินในเซลล์เม็ดเลือดแดงจับออกซิเจนแบบผันกลับได้ แต่คาร์บอนมอนอกไซด์จับได้แน่นกว่ามากและขวางไม่ให้จับออกซิเจน ผู้ป่วยจึงได้รับออกซิเจนบริสุทธิ์ ออกซิเจนที่มากเกินทำให้สมดุลเลื่อนไปทางที่ฮีโมโกลบินจับออกซิเจนและปล่อย CO ออก เวลาที่ CO ในเลือดลดลงครึ่งหนึ่งประมาณ 320 นาทีเมื่อหายใจอากาศปกติ แต่ประมาณ 80 นาทีเมื่อหายใจออกซิเจน 100%',
    },
    {
      kind: 'text',
      text: '**แก๊สคาร์บอนไดออกไซด์ในเลือด:** CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺ ช่วยรักษา pH ของเลือดไว้ที่ประมาณ 7.4 เมื่อปอดปล่อย CO₂ ออก สมดุลเลื่อนไปทางซ้าย',
    },
    {
      kind: 'text',
      text: '**ทะเลและหินปูน:** CO₂ ที่ละลายในน้ำทะเลเพิ่ม H⁺ ซึ่งเปลี่ยนคาร์บอเนตไอออนเป็นไฮโดรเจนคาร์บอเนตไอออน คาร์บอเนตจึงลดลง ปะการังและหอยสร้างเปลือกหินปูนได้น้อยลง pH ผิวน้ำทะเลลดจากประมาณ 8.17 ในปี 1850 เป็น 8.08 ในปี 2021 ส่วนในถ้ำ น้ำฝนที่มี CO₂ ละลายหินปูนได้ เมื่อหยดน้ำเสีย CO₂ ให้อากาศในถ้ำ ปฏิกิริยาเกิดย้อนกลับและตกตะกอนเป็นหินงอกหินย้อย',
    },
    {
      kind: 'equation',
      id: 'haber-equilibrium',
      caption: 'กระบวนการฮาเบอร์ (ΔH = −91.8 kJ/mol)',
      equation: { kind: 'chemical', reactants: [{ formula: 'N2', state: 'g' }, { formula: 'H2', coef: 3, state: 'g' }], products: [{ formula: 'NH3', coef: 2, state: 'g' }], arrow: 'equilibrium' },
    },
    {
      kind: 'text',
      text: '**กระบวนการฮาเบอร์:** ปฏิกิริยาคายความร้อนและแก๊สลดจาก 4 โมลเป็น 2 โมล อุณหภูมิต่ำและความดันสูงจึงให้ NH₃ มาก แต่อุณหภูมิต่ำทำให้ปฏิกิริยาช้าเกินไป โรงงานจึงใช้ 400–450 °C ซึ่งเป็นค่าประนีประนอมระหว่างอัตรากับปริมาณผลิตภัณฑ์ ใช้ความดันประมาณ 200 atm (สูงกว่านี้ค่าอุปกรณ์และพลังงานแพงเกินไป) และใช้เหล็กเป็นตัวเร่งให้ถึงสมดุลเร็ว แต่ละรอบเปลี่ยนเป็น NH₃ ได้ประมาณ 15% จากนั้นทำให้เย็นจน NH₃ เป็นของเหลวแยกออกไป แล้วนำ N₂ และ H₂ ที่เหลือกลับมาใช้ใหม่ จนได้ผลรวมประมาณ 98%',
    },
    {
      kind: 'text',
      text: '**กระบวนการคอนแทกต์:** 2SO₂ + O₂ ⇌ 2SO₃ คายความร้อน ใช้ 400–450 °C และวาเนเดียม(V) ออกไซด์ (V₂O₅) เป็นตัวเร่ง ใช้ความดันใกล้ความดันบรรยากาศ เพราะเปลี่ยนเป็น SO₃ ได้ประมาณ 99.5% อยู่แล้ว การเพิ่มความดันจึงไม่คุ้มค่าใช้จ่าย',
    },
  ],

  formulas: [
    {
      id: 'equilibrium-constant',
      name: 'ค่าคงที่สมดุล',
      latex: 'a\\text{A} + b\\text{B} \\rightleftharpoons c\\text{C} + d\\text{D} \\qquad K = \\frac{[\\text{C}]^c[\\text{D}]^d}{[\\text{A}]^a[\\text{B}]^b}',
      variables: [
        { symbol: '[\\text{X}]', meaning: 'ความเข้มข้นของสาร X ที่ภาวะสมดุล', unit: 'mol/dm³' },
        { symbol: 'a, b, c, d', meaning: 'เลขสัมประสิทธิ์ในสมการที่ดุลแล้ว', unit: '–' },
        { symbol: 'K', meaning: 'ค่าคงที่สมดุล', unit: '– (ไม่ใส่หน่วย)' },
      ],
      conditions: ['ไม่ใส่ของแข็งและของเหลวบริสุทธิ์', 'คงที่ที่อุณหภูมิหนึ่ง ต้องบอกอุณหภูมิทุกครั้ง'],
    },
    {
      id: 'multistep-k',
      name: 'ค่าคงที่สมดุลของปฏิกิริยาหลายขั้นตอน',
      latex: 'K_{\\text{รวม}} = K_1 \\times K_2 \\times \\cdots \\qquad K_{\\text{กลับ}} = \\frac{1}{K} \\qquad K_{\\times n} = K^n',
      variables: [
        { symbol: 'K_1, K_2', meaning: 'ค่าคงที่สมดุลของแต่ละขั้น', unit: '–' },
        { symbol: 'n', meaning: 'ตัวเลขที่คูณสมการ', unit: '–' },
      ],
      conditions: ['ทุกขั้นต้องอยู่ที่อุณหภูมิเดียวกัน'],
    },
  ],

  simulators: ['le-chatelier', 'ice-table'],

  practice: [
    {
      id: 'p1',
      prompt: 'จากการทดลองครั้งที่ 4 ในตาราง ที่สมดุล [N₂O₄] = 0.0304 mol/dm³ และ [NO₂] = 0.0141 mol/dm³ จงหา K ที่ 25 °C',
      solution: [{ label: 'แทนค่า', latex: 'K = \\frac{(0.0141)^2}{0.0304} = 6.54 \\times 10^{-3}' }],
      answer: 'K = 6.54 × 10⁻³',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'ปฏิกิริยาสมมุติ A(g) + B(g) ⇌ 2C(g) มี K = 49 เริ่มด้วย A และ B อย่างละ 1.00 mol/dm³ จงหาความเข้มข้นของ C ที่สมดุล',
      solution: [
        { label: 'ตาราง ICE', detail: '[A] = [B] = 1.00 − x และ [C] = 2x' },
        { label: 'ถอดรากที่สอง', latex: '\\sqrt{49} = 7 = \\frac{2x}{1.00 - x} \\Rightarrow x = \\frac{7}{9} = 0.778' },
        { label: '[C]', latex: '2x = 1.56\\ \\text{mol/dm}^3' },
      ],
      answer: '[C] = 1.56 mol/dm³',
      difficulty: 2,
    },
    {
      id: 'p3',
      prompt: 'N₂ + 3H₂ ⇌ 2NH₃ มี K = 0.118 ที่ 745 K จงหา K ของ 2NH₃ ⇌ N₂ + 3H₂ และของ ½N₂ + 3/2H₂ ⇌ NH₃ ที่อุณหภูมิเดียวกัน',
      solution: [
        { label: 'กลับสมการ', latex: '\\frac{1}{0.118} = 8.47' },
        { label: 'คูณสมการด้วย ½', latex: '(0.118)^{1/2} = 0.344' },
      ],
      answer: '8.47 และ 0.344',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'ในโรงงานผลิตแอมโมเนีย ทำไมการทำให้ NH₃ เป็นของเหลวแล้วแยกออกไปจึงช่วยให้ได้แอมโมเนียมากขึ้น',
      solution: [{ label: 'หลักของเลอชาเตอลิเอ', detail: 'เมื่อดึง NH₃ ซึ่งเป็นผลิตภัณฑ์ออก ระบบจะปรับตัวโดยสร้าง NH₃ ขึ้นมาทดแทน สมดุลจึงเลื่อนไปทางขวา N₂ และ H₂ ที่เหลือถูกเปลี่ยนเป็น NH₃ ได้อีก' }],
      answer: 'การดึงผลิตภัณฑ์ออกทำให้สมดุลเลื่อนไปทางขวา',
      difficulty: 1,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'numerical',
      prompt: 'ที่ 25 °C ส่วนผสมของ N₂O₄ ⇌ 2NO₂ ที่สมดุลมี [N₂O₄] = 0.0532 mol/dm³ และ [NO₂] = 0.0186 mol/dm³ ค่า K เป็นเท่าใด (ตอบเป็นจำนวน × 10⁻³ เช่น 0.00650)',
      answer: 0.0065,
      unit: '(K ไม่มีหน่วย)',
      tolerance: 0.01,
      check: { fn: 'equilibriumConstant', args: { equation: 'N2O4(g) <=> 2NO2(g)', conc: 'N2O4=0.0532,NO2=0.0186' } },
      explanation: 'K = [NO₂]² ÷ [N₂O₄] = (0.0186)² ÷ 0.0532 = 6.50 × 10⁻³',
      anchor: 'constant',
      topic: 'การคำนวณ K',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'mcq',
      prompt: 'นิพจน์ค่าคงที่สมดุลของ 2HgO(s) ⇌ 2Hg(l) + O₂(g) คือข้อใด',
      options: [
        { text: 'K = [O₂]', correct: true },
        { text: 'K = [Hg]²[O₂] ÷ [HgO]²', whyWrong: 'ไม่ใส่ของแข็งและของเหลวบริสุทธิ์ในนิพจน์ HgO เป็นของแข็งและ Hg เป็นของเหลว' },
        { text: 'K = [Hg]²[O₂]', whyWrong: 'Hg เป็นของเหลวบริสุทธิ์ จึงไม่ใส่ในนิพจน์' },
        { text: 'K = 1 ÷ [O₂]', whyWrong: 'O₂ เป็นผลิตภัณฑ์ จึงอยู่ในตัวเศษ ไม่ใช่ตัวส่วน' },
      ],
      explanation: 'ของแข็งและของเหลวบริสุทธิ์มีความเข้มข้นคงที่ จึงเหลือแต่แก๊ส O₂ ได้ K = [O₂]',
      anchor: 'constant',
      topic: 'นิพจน์ K',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'numerical',
      prompt: 'H₂ + I₂ ⇌ 2HI มี K = 54 ที่ 700 K เริ่มด้วย H₂ และ I₂ อย่างละ 0.500 mol/dm³ ที่สมดุล [HI] เป็นกี่ mol/dm³',
      answer: 0.786,
      unit: 'mol/dm³',
      tolerance: 0.01,
      check: { fn: 'equilibriumConcentration', args: { equation: 'H2(g) + I2(g) <=> 2HI(g)', K: 54, initial: 'H2=0.5,I2=0.5', species: 'HI' } },
      explanation: '√54 = 7.35 = 2x ÷ (0.500 − x) ได้ x = 0.393 [HI] = 2x = 0.786 mol/dm³',
      anchor: 'ice',
      topic: 'ความเข้มข้นที่สมดุล',
      difficulty: 2,
    },
    {
      id: 'q4',
      type: 'mcq',
      prompt: '2H₂ + O₂ ⇌ 2H₂O(g) มี K = 2.4 × 10⁴⁷ ที่ 500 K ค่า K ของ 2H₂O(g) ⇌ 2H₂ + O₂ ที่อุณหภูมิเดียวกันเป็นเท่าใด',
      options: [
        { text: '4.2 × 10⁻⁴⁸', correct: true, value: 4.2e-48 },
        { text: '2.4 × 10⁴⁷', value: 2.4e47, whyWrong: 'เมื่อกลับสมการ K เปลี่ยนเป็น 1 ÷ K ไม่ใช่ค่าเดิม' },
        { text: '−2.4 × 10⁴⁷', value: -2.4e47, whyWrong: 'K เป็นค่าบวกเสมอ การกลับสมการใช้ส่วนกลับ ไม่ใช่การเปลี่ยนเครื่องหมาย' },
        { text: '4.9 × 10²³', value: 4.9e23, whyWrong: 'เป็นรากที่สองของ K ซึ่งใช้เมื่อคูณสมการด้วย ½ ไม่ใช่เมื่อกลับสมการ' },
      ],
      check: { fn: 'combineK', args: { steps: '2.4e47:1:1' } },
      explanation: 'กลับสมการ K ใหม่ = 1 ÷ (2.4 × 10⁴⁷) = 4.2 × 10⁻⁴⁸',
      anchor: 'multistep',
      topic: 'K ของปฏิกิริยาหลายขั้นตอน',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'truefalse',
      prompt: 'การใส่ตัวเร่งปฏิกิริยาทำให้สมดุลเลื่อนไปทางผลิตภัณฑ์',
      correct: false,
      explanation: 'ตัวเร่งเร่งทั้งปฏิกิริยาไปข้างหน้าและย้อนกลับเท่า ๆ กัน จึงไม่เปลี่ยนตำแหน่งของสมดุลและ K เพียงทำให้ถึงสมดุลเร็วขึ้น',
      anchor: 'le-chatelier',
      topic: 'ตัวเร่งปฏิกิริยา',
      difficulty: 1,
    },
    {
      id: 'q6',
      type: 'multi',
      prompt: 'สำหรับ N₂(g) + 3H₂(g) ⇌ 2NH₃(g) ซึ่งคายความร้อน การเปลี่ยนแปลงใดทำให้สมดุลเลื่อนไปทางขวา (เลือกได้หลายข้อ ต้องเลือกให้ครบ)',
      options: [
        { text: 'เติม N₂', correct: true },
        { text: 'ดึง NH₃ ออก', correct: true },
        { text: 'ลดปริมาตรของภาชนะ', correct: true },
        { text: 'เพิ่มอุณหภูมิ', whyWrong: 'ปฏิกิริยาไปข้างหน้าคายความร้อน การเพิ่มอุณหภูมิทำให้สมดุลเลื่อนไปทางซ้ายและ K ลดลง' },
        { text: 'ใส่ตัวเร่งปฏิกิริยา', whyWrong: 'ตัวเร่งไม่ทำให้สมดุลเลื่อน เพียงทำให้ถึงสมดุลเร็วขึ้น' },
      ],
      explanation: 'เติมสารตั้งต้นหรือดึงผลิตภัณฑ์ออกทำให้เลื่อนไปทางขวา ลดปริมาตรทำให้เลื่อนไปทางที่มีแก๊สน้อยกว่า (2 โมล) ส่วนการเพิ่มอุณหภูมิทำให้เลื่อนไปทางดูดความร้อนซึ่งคือทางซ้าย',
      anchor: 'le-chatelier',
      topic: 'หลักของเลอชาเตอลิเอ',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'truefalse',
      prompt: 'การเติมสารตั้งต้นลงในระบบที่สมดุลทำให้ค่า K เพิ่มขึ้น',
      correct: false,
      explanation: 'การเปลี่ยนความเข้มข้นทำให้สมดุลเลื่อน แต่ K เท่าเดิม มีเพียงอุณหภูมิที่เปลี่ยนค่า K',
      anchor: 'le-chatelier',
      topic: 'ค่าคงที่สมดุล',
      difficulty: 1,
    },
    {
      id: 'q8',
      type: 'mcq',
      prompt: 'ลดปริมาตรของภาชนะที่บรรจุ H₂(g) + I₂(g) ⇌ 2HI(g) ที่สมดุลลงครึ่งหนึ่ง สมดุลจะเป็นอย่างไร',
      options: [
        { text: 'ไม่เลื่อน', correct: true },
        { text: 'เลื่อนไปทางขวา', whyWrong: 'ทั้งสองข้างมีแก๊ส 2 โมลเท่ากัน ไม่มีข้างใดที่มีแก๊สน้อยกว่า' },
        { text: 'เลื่อนไปทางซ้าย', whyWrong: 'ทั้งสองข้างมีแก๊ส 2 โมลเท่ากัน ไม่มีข้างใดที่มีแก๊สน้อยกว่า' },
        { text: 'K เพิ่มเป็น 2 เท่า', whyWrong: 'การเปลี่ยนปริมาตรไม่เปลี่ยน K มีเพียงอุณหภูมิที่เปลี่ยน K' },
      ],
      explanation: 'จำนวนโมลแก๊สทั้งสองข้างเท่ากัน (1 + 1 = 2) การเปลี่ยนความดันจึงไม่ทำให้สมดุลเลื่อน',
      anchor: 'le-chatelier',
      topic: 'ความดัน',
      difficulty: 2,
    },
    {
      id: 'q9',
      type: 'problem',
      prompt: 'N₂O₄ ⇌ 2NO₂ มี K = 6.53 × 10⁻³ ที่ 25 °C เริ่มด้วย N₂O₄ 0.0500 mol/dm³ ไม่มี NO₂',
      given: ['ตาราง ICE: [N₂O₄] = 0.0500 − x และ [NO₂] = 2x'],
      steps: [
        { prompt: '[NO₂] ที่สมดุล', answer: 0.0165, unit: 'mol/dm³', tolerance: 0.02, check: { fn: 'equilibriumConcentration', args: { equation: 'N2O4(g) <=> 2NO2(g)', K: 0.00653, initial: 'N2O4=0.05', species: 'NO2' } } },
        { prompt: '[N₂O₄] ที่สมดุล', answer: 0.0417, unit: 'mol/dm³', tolerance: 0.02, check: { fn: 'equilibriumConcentration', args: { equation: 'N2O4(g) <=> 2NO2(g)', K: 0.00653, initial: 'N2O4=0.05', species: 'N2O4' } } },
      ],
      explanation: '6.53 × 10⁻³ = (2x)² ÷ (0.0500 − x) แก้สมการกำลังสองได้ x = 0.00826 จึงได้ [NO₂] = 0.0165 และ [N₂O₄] = 0.0417 mol/dm³ ตรงกับการทดลองครั้งที่ 1',
      anchor: 'ice',
      topic: 'ความเข้มข้นที่สมดุล',
      difficulty: 3,
    },
    {
      id: 'q10',
      type: 'mcq',
      prompt: 'ปฏิกิริยา 3H₂ + N₂ ⇌ 2NH₃ มี K = 2.7 × 10⁸ ที่ 300 K ส่วนผสมที่สมดุลเป็นอย่างไร',
      options: [
        { text: 'เป็นผลิตภัณฑ์เกือบทั้งหมด', correct: true },
        { text: 'เป็นสารตั้งต้นเกือบทั้งหมด', whyWrong: 'K มากกว่า 10³ มาก แปลว่าตัวเศษ (ผลิตภัณฑ์) มากกว่าตัวส่วนมาก' },
        { text: 'มีสารตั้งต้นและผลิตภัณฑ์พอ ๆ กัน', whyWrong: 'กรณีนี้ K ต้องอยู่ระหว่าง 10⁻³ ถึง 10³' },
        { text: 'บอกไม่ได้จากค่า K', whyWrong: 'ขนาดของ K บอกได้ว่าส่วนผสมที่สมดุลเอียงไปทางใด' },
      ],
      explanation: 'K มากกว่า 10³ ส่วนผสมที่สมดุลจึงเป็นผลิตภัณฑ์เกือบทั้งหมด (แต่ที่ 300 K ปฏิกิริยาช้ามาก จึงต้องใช้อุณหภูมิสูงและตัวเร่งในอุตสาหกรรม)',
      anchor: 'constant',
      topic: 'ขนาดของ K',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'truefalse',
      prompt: 'เมื่อถึงภาวะสมดุล ปฏิกิริยาไปข้างหน้าและย้อนกลับหยุดเกิด',
      correct: false,
      explanation: 'สมดุลเคมีเป็นสมดุลพลวัต ปฏิกิริยาทั้งสองยังเกิดอยู่ด้วยอัตราเท่ากัน ความเข้มข้นจึงคงที่',
      anchor: 'reversible',
      topic: 'สมดุลพลวัต',
      difficulty: 1,
    },
    {
      id: 'q12',
      type: 'conceptual',
      prompt: 'การสังเคราะห์แอมโมเนียให้ผลิตภัณฑ์มากที่อุณหภูมิต่ำ แต่ทำไมโรงงานจึงใช้อุณหภูมิ 400–450 °C',
      keywords: ['คายความร้อน', 'อุณหภูมิต่ำช้าเกินไป', 'ประนีประนอม', 'อัตรา', 'ตัวเร่ง'],
      sampleAnswer: 'ปฏิกิริยาคายความร้อน อุณหภูมิต่ำจึงทำให้สมดุลเลื่อนไปทาง NH₃ แต่ที่อุณหภูมิต่ำปฏิกิริยาช้าเกินไป 400–450 °C จึงเป็นค่าประนีประนอมระหว่างปริมาณผลิตภัณฑ์กับอัตรา และใช้เหล็กเป็นตัวเร่งให้ถึงสมดุลเร็วขึ้น',
      scored: false,
      explanation: 'อุณหภูมิมีผลทั้งต่อตำแหน่งของสมดุลและต่ออัตรา (บทที่ 8)',
      anchor: 'applications-eq',
      topic: 'การประยุกต์ใช้',
      difficulty: 2,
    },
  ],

  applications: [
    {
      title: 'กระบวนการฮาเบอร์',
      text: 'ผลิตแอมโมเนียจาก N₂ และ H₂ ที่ 400–450 °C ความดันประมาณ 200 atm และใช้เหล็กเป็นตัวเร่ง แต่ละรอบได้ NH₃ ประมาณ 15% แต่แยก NH₃ ออกแล้วนำแก๊สที่เหลือกลับมาใช้ จนได้ผลรวมประมาณ 98%',
    },
    {
      title: 'กระบวนการคอนแทกต์',
      text: 'ขั้นสำคัญในการผลิตกรดซัลฟิวริกคือ 2SO₂ + O₂ ⇌ 2SO₃ ใช้ 400–450 °C และ V₂O₅ เป็นตัวเร่ง ได้ SO₃ ประมาณ 99.5% ที่ความดันใกล้ความดันบรรยากาศ',
    },
    {
      title: 'การรักษาผู้ได้รับแก๊สคาร์บอนมอนอกไซด์',
      text: 'ให้ผู้ป่วยหายใจออกซิเจนบริสุทธิ์ ออกซิเจนที่มากเกินทำให้สมดุลเลื่อนไปทางที่ฮีโมโกลบินจับออกซิเจนและปล่อย CO ออก ทำให้เวลาที่ CO ลดลงครึ่งหนึ่งสั้นลงจากประมาณ 320 นาทีเหลือประมาณ 80 นาที',
    },
    {
      title: 'หินงอกหินย้อยและทะเล',
      text: 'หินงอกหินย้อยเกิดเมื่อหยดน้ำที่ละลายหินปูนเสีย CO₂ ให้อากาศในถ้ำ และโตเฉลี่ยเพียงประมาณ 0.13 mm ต่อปี ส่วนในทะเล CO₂ ที่เพิ่มขึ้นทำให้คาร์บอเนตไอออนลดลง ปะการังสร้างหินปูนได้น้อยลง',
    },
  ],

  importance:
    'สมดุลเคมีบอกว่าปฏิกิริยาจะให้ผลิตภัณฑ์ได้มากที่สุดเท่าใด และหลักของเลอชาเตอลิเอบอกวิธีเปลี่ยนภาวะเพื่อให้ได้ผลิตภัณฑ์มากขึ้น ความรู้นี้ใช้ทั้งในการผลิตปุ๋ยและกรดในโรงงาน การรักษาผู้ป่วย และการเข้าใจผลของ CO₂ ต่อทะเล ค่าคงที่สมดุลยังเป็นพื้นฐานของเรื่องกรด-เบสในบทถัดไป',

  funFacts: [
    'ค่า K ของปฏิกิริยาต่าง ๆ ต่างกันได้ประมาณ 60 อันดับของสิบ ตั้งแต่ปฏิกิริยาที่แทบไม่เกิดจนถึงปฏิกิริยาที่เกิดเกือบสมบูรณ์',
    'Henri Le Chatelier ผู้ที่หลักนี้ตั้งชื่อตาม มีชีวิตอยู่ในช่วงปี 1850–1936',
    'หินย้อยโตเฉลี่ยเพียงประมาณ 0.13 mm ต่อปี และเร็วที่สุดประมาณ 3 mm ต่อปี',
  ],

  furtherReading: [
    {
      title: 'Equilibrium (CK-12, LibreTexts)',
      detail: 'ปฏิกิริยาผันกลับได้ ค่าคงที่สมดุล และหลักของเลอชาเตอลิเอ (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium',
    },
    {
      title: 'Le Chatelier’s principle (Chemguide)',
      detail: 'ผลของความเข้มข้น ความดัน อุณหภูมิ และตัวเร่งต่อสมดุล (ภาษาอังกฤษ)',
      url: 'https://www.chemguide.co.uk/physical/equilibria/lechatelier.html',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.5 เล่ม 3', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 9 สมดุลเคมี (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้เรื่องสมดุลเคมี ข้อ 7–13', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/36/', accessed: '2026-12-05', detail: 'หน้า flippingbook 36: สมดุลพลวัต K ของปฏิกิริยาหลายขั้นตอน และอุณหภูมิเปลี่ยน K' },
    { kind: 'web', title: '19.1: Reversible Reaction', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium/19.01%3A_Reversible_Reaction', accessed: '2026-12-05' },
    { kind: 'web', title: '19.2: Chemical Equilibrium', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium/19.02%3A_Chemical_Equilibrium', accessed: '2026-12-05', detail: 'เงื่อนไขของสมดุล' },
    { kind: 'web', title: '19.3: Equilibrium Constant', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium/19.03%3A_Equilibrium_Constant', accessed: '2026-12-05', detail: 'ใช้เฉพาะข้อความ: ฮีโมโกลบินกับ CO และการรักษาด้วยออกซิเจน' },
    { kind: 'web', title: '19.4: Calculations with Equilibrium Constants', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium/19.04%3A_Calculations_with_Equilibrium_Constants', accessed: '2026-12-05', detail: 'ไม่ใส่ของแข็งและของเหลว 2HgO ⇌ 2Hg + O₂' },
    { kind: 'web', title: '19.5–19.8: Le Chatelier\u2019s Principle; Effect of Concentration, Temperature, Pressure', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/19%3A_Equilibrium/19.05%3A_Le_Chatelier%27s_Principle', accessed: '2026-12-05', detail: 'Le Chatelier 1850–1936 และ H₂ + Cl₂ ⇌ 2HCl' },
    { kind: 'web', title: '15.1 The Concept of Chemical Equilibrium', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s19-01-the-concept-of-chemical-equili.html', accessed: '2026-12-05', detail: 'กราฟความเข้มข้นและอัตรากับเวลา สีของ N₂O₄ และ NO₂' },
    { kind: 'web', title: '15.2 The Equilibrium Constant', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s19-02-the-equilibrium-constant.html', accessed: '2026-12-05', detail: 'ตาราง 15.1 และ 15.2 ขนาดของ K การกลับ คูณ และรวมสมการ' },
    { kind: 'web', title: '15.5 Factors That Affect Equilibrium', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s19-05-factors-that-affect-equilibriu.html', accessed: '2026-12-05', detail: 'ตาราง 15.3 K ของแอมโมเนียที่ 298–600 K, ΔH −91.8 และ +58 kJ/mol' },
    { kind: 'web', title: 'Changing conditions and equilibrium constants', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/equilibria/change.html', accessed: '2026-12-05', detail: 'H₂ + I₂ ⇌ 2HI: 160 ที่ 500 K, 54 ที่ 700 K และอุณหภูมิเป็นปัจจัยเดียวที่เปลี่ยน K' },
    { kind: 'web', title: 'Le Chatelier\u2019s principle', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/equilibria/lechatelier.html', accessed: '2026-12-05', detail: 'ตัวเร่งไม่เปลี่ยนตำแหน่งของสมดุล' },
    { kind: 'web', title: 'The Haber Process', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/equilibria/haber.html', accessed: '2026-12-05', detail: '400–450 °C ประมาณ 200 atm เหล็ก 15% และ 98%' },
    { kind: 'web', title: 'The Contact Process', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/equilibria/contact.html', accessed: '2026-12-05', detail: '400–450 °C ความดันใกล้บรรยากาศ 99.5%' },
    { kind: 'web', title: 'Contact process', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Contact_process', accessed: '2026-12-05', detail: 'ตัวเร่ง V₂O₅' },
    { kind: 'web', title: 'The equilibrium between two coloured cobalt species', publisher: 'Nuffield Foundation and Royal Society of Chemistry', url: 'https://edu.rsc.org/experiments/the-equilibrium-between-two-coloured-cobalt-species/1.article', accessed: '2026-12-05', detail: 'สีชมพูกับน้ำเงิน ดูดความร้อน และข้อควรระวัง' },
    { kind: 'web', title: 'The effect of pressure and temperature on equilibrium (article 1739)', publisher: 'Nuffield Foundation and Royal Society of Chemistry', url: 'https://edu.rsc.org/experiments/a-microscale-oxidation-of-alcohols/1739.article', accessed: '2026-12-05', detail: 'NO₂/N₂O₄ ในกระบอกฉีดยา ΔH +58 kJ/mol และข้อควรระวัง (หน้านี้แสดงที่ URL ชื่อไม่ตรงกับเนื้อหา)' },
    { kind: 'web', title: 'Equilibrium Iron thiocyanate (UCDemos)', publisher: 'University of California, Davis, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Courses/University_of_California_Davis/UCDemos/EquilibriumIron_thiocyanate', accessed: '2026-12-05', detail: 'เติม Fe(NO₃)₃ หรือ KSCN และฟอสเฟต' },
    { kind: 'web', title: 'Iron', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/inorganic/transition/iron.html', accessed: '2026-12-05', detail: 'ไอออนเชิงซ้อนสีแดงเข้ม' },
    { kind: 'web', title: 'Carbon monoxide poisoning', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Carbon_monoxide_poisoning', accessed: '2026-12-05', detail: 'ครึ่งชีวิตของ CO 320 และ 80 นาที' },
    { kind: 'web', title: 'Bicarbonate buffer system', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Bicarbonate_buffer_system', accessed: '2026-12-05', detail: 'pH ประมาณ 7.4 และปอดปล่อย CO₂' },
    { kind: 'web', title: 'Ocean acidification', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ocean_acidification', accessed: '2026-12-05', detail: 'pH 8.17 (1850) และ 8.08 (2021)' },
    { kind: 'web', title: 'Stalactite', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Stalactite', accessed: '2026-12-05', detail: '0.13 mm และ 3 mm ต่อปี' },
  ],

  keywords: ['สมดุลเคมี', 'ปฏิกิริยาผันกลับได้', 'สมดุลพลวัต', 'ค่าคงที่สมดุล', 'ตาราง ICE', 'ปฏิกิริยาหลายขั้นตอน', 'หลักของเลอชาเตอลิเอ', 'เลอชาเตอลิเย', 'กระบวนการฮาเบอร์', 'กระบวนการคอนแทกต์', 'ฮีโมโกลบิน'],
};
