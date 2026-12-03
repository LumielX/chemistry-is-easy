import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 5 สารละลาย
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch05.md (เข้าถึง 2026-12-03) และ DECISIONS D-017
 * ค่าคงที่ Kb, Kf มาจากตาราง CK-12 16.13 ตารางเดียว (lib/chemistry-engine/data/solvents.ts) ชุดเดียวกับเครื่องจำลอง
 * ตัวเลขในโจทย์คำนวณจาก engine (check) · เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm4-05',
  grade: 'm4',
  number: 5,
  slug: 'solutions',
  title: 'สารละลาย',
  titleEn: 'Solutions',
  tagline: 'บอกความเข้มข้นได้หลายหน่วย เตรียมสารละลายให้ได้ความเข้มข้นตามต้องการ และรู้ว่าทำไมน้ำเกลือเดือดช้ากว่าน้ำ',
  strand: 'quantities',
  estimatedMinutes: 150,
  difficulty: 2,
  objectives: [
    'คำนวณความเข้มข้นของสารละลายในหน่วยร้อยละ ส่วนในล้านส่วน ส่วนในพันล้านส่วน โมลาริตี โมแลลิตี และเศษส่วนโมล',
    'อธิบายวิธีเตรียมสารละลายให้มีความเข้มข้นในหน่วยโมลาริตีและปริมาตรตามที่กำหนด ทั้งจากสารบริสุทธิ์และโดยการเจือจาง',
    'เปรียบเทียบจุดเดือดและจุดเยือกแข็งของสารละลายกับตัวทำละลายบริสุทธิ์ และคำนวณจุดเดือดและจุดเยือกแข็งของสารละลาย',
  ],
  prerequisites: ['m4-04'],
  learn: [
    {
      kind: 'lead',
      text: 'สารละลายเกิดจากการละลายตัวถูกละลายในตัวทำละลาย สารละลายชนิดเดียวกันอาจเข้มข้นหรือเจือจางต่างกัน นักเคมีจึงต้องบอก **ความเข้มข้น** เป็นตัวเลขที่มีหน่วย บทนี้จะดูหน่วยความเข้มข้นที่ใช้บ่อย วิธีเตรียมสารละลายให้ได้ความเข้มข้นที่ต้องการ และผลของตัวถูกละลายต่อจุดเดือดและจุดเยือกแข็ง',
    },

    { kind: 'heading', id: 'percent', text: 'ความเข้มข้นเป็นร้อยละ' },
    {
      kind: 'list',
      items: [
        '**ร้อยละโดยมวล (% w/w)** = มวลตัวถูกละลาย ÷ มวลสารละลาย × 100 คือมวลตัวถูกละลายเป็นกรัมในสารละลาย 100 g',
        '**ร้อยละโดยปริมาตร (% v/v)** = ปริมาตรตัวถูกละลาย ÷ ปริมาตรสารละลาย × 100 นิยมใช้เมื่อตัวถูกละลายและตัวทำละลายเป็นของเหลวทั้งคู่',
        '**ร้อยละโดยมวลต่อปริมาตร (% w/v)** = มวลตัวถูกละลาย (g) ÷ ปริมาตรสารละลาย (mL) × 100 คือมวลเป็นกรัมในสารละลาย 100 mL',
      ],
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'มวลของสารละลาย ไม่ใช่มวลของน้ำ',
      text: 'ตัวหารคือ **สารละลายทั้งหมด** (ตัวถูกละลายรวมกับตัวทำละลาย) เช่น NaCl 15 g ละลายในน้ำ 135 g ได้สารละลาย 150 g จึงเข้มข้นร้อยละ 15 ÷ 150 × 100 = 10 โดยมวล ไม่ใช่ 15 ÷ 135 × 100',
    },
    {
      kind: 'example',
      title: 'ร้อยละโดยปริมาตรของเอทานอล',
      problem: 'ผสมเอทานอล 30 mL กับน้ำจนได้สารละลาย 250 mL สารละลายนี้มีเอทานอลร้อยละเท่าใดโดยปริมาตร',
      steps: [{ label: 'ร้อยละโดยปริมาตร', latex: '\\frac{30}{250} \\times 100 = 12\\%\\ \\text{v/v}' }],
      answer: 'เอทานอลร้อยละ 12 โดยปริมาตร',
    },
    { kind: 'formulaRef', id: 'percent-units' },

    { kind: 'heading', id: 'ppm-ppb', text: 'ส่วนในล้านส่วนและส่วนในพันล้านส่วน' },
    {
      kind: 'text',
      text: 'สารที่มีปริมาณน้อยมาก เช่น สารเจือปนในน้ำดื่ม นิยมบอกเป็น **ส่วนในล้านส่วน (ppm)** หรือ **ส่วนในพันล้านส่วน (ppb)** ในบทนี้ ppm = มวลตัวถูกละลาย ÷ มวลสารละลาย × 10⁶ และ ppb = มวลตัวถูกละลาย ÷ มวลสารละลาย × 10⁹ ดังนั้น 1 ppm = 1000 ppb',
    },
    {
      kind: 'callout',
      variant: 'tip',
      title: 'ppm กับ mg/L',
      text: 'สารละลายในน้ำที่เจือจางมากมีความหนาแน่นประมาณ 1 g/mL สารละลาย 1 L จึงหนักประมาณ 1 kg ตัวถูกละลาย 1 mg ในสารละลาย 1 L จึงประมาณ 1 ppm เกณฑ์คุณภาพน้ำหลายแห่งจึงเขียนเป็น mg/L เช่น สำนักงานปกป้องสิ่งแวดล้อมของสหรัฐฯ ระบุว่า mg/L เทียบเท่า ppm',
    },
    {
      kind: 'example',
      title: 'ฟลูออไรด์ในน้ำ',
      problem: 'น้ำ 250 g มีฟลูออไรด์ละลายอยู่ 0.50 mg ความเข้มข้นของฟลูออไรด์เป็นกี่ ppm',
      steps: [
        { label: 'ทำหน่วยมวลให้เหมือนกัน', latex: '0.50\\ \\text{mg} = 0.00050\\ \\text{g}' },
        { label: 'ppm', latex: '\\frac{0.00050}{250} \\times 10^{6} = 2.0\\ \\text{ppm}' },
      ],
      answer: 'ฟลูออไรด์ 2.0 ppm (= 2000 ppb)',
    },

    { kind: 'heading', id: 'molarity', text: 'โมลาริตี' },
    {
      kind: 'definition',
      term: 'โมลาริตี (mol/dm³)',
      text: 'จำนวนโมลของตัวถูกละลายในสารละลาย 1 ลูกบาศก์เดซิเมตร คิดจากปริมาตรของ **สารละลาย** ไม่ใช่ปริมาตรของตัวทำละลาย 1 dm³ เท่ากับ 1 L หน่วยนี้จึงเขียนได้ทั้ง mol/dm³, mol/L และ M',
    },
    { kind: 'formulaRef', id: 'molarity' },
    {
      kind: 'example',
      title: 'โมลาริตีของสารละลาย NaCl',
      problem: 'ละลาย NaCl 5.85 g แล้วทำให้เป็นสารละลาย 250 mL หาความเข้มข้นเป็น mol/dm³',
      steps: [
        { label: 'จำนวนโมล', latex: 'n = \\frac{5.85}{58.44} = 0.100\\ \\text{mol}' },
        { label: 'ปริมาตรเป็น dm³', latex: '250\\ \\text{mL} = 0.250\\ \\text{dm}^3' },
        { label: 'โมลาริตี', latex: '\\frac{0.100}{0.250} = 0.400\\ \\text{mol/dm}^3' },
      ],
      answer: 'สารละลาย NaCl 0.400 mol/dm³',
    },

    { kind: 'heading', id: 'molality', text: 'โมแลลิตีและเศษส่วนโมล' },
    {
      kind: 'list',
      items: [
        '**โมแลลิตี (mol/kg)** = จำนวนโมลของตัวถูกละลาย ÷ มวลของ **ตัวทำละลาย** เป็นกิโลกรัม เพราะคิดจากมวล ค่าจึงไม่เปลี่ยนตามอุณหภูมิ',
        '**เศษส่วนโมล** ของสาร A = จำนวนโมลของ A ÷ จำนวนโมลของทุกสารในสารละลาย เศษส่วนโมลของทุกสารรวมกันได้ 1 และไม่มีหน่วย',
      ],
    },
    { kind: 'formulaRef', id: 'molality' },
    {
      kind: 'example',
      title: 'โมแลลิตีและเศษส่วนโมลของสารละลายกลูโคส',
      problem: 'ละลายกลูโคส (C₆H₁₂O₆) 9.0 g ในน้ำ 250 g หาโมแลลิตี และเศษส่วนโมลของกลูโคส',
      steps: [
        { label: 'จำนวนโมลของกลูโคส', latex: '\\frac{9.0}{180.156} = 0.0500\\ \\text{mol}' },
        { label: 'โมแลลิตี', latex: '\\frac{0.0500}{0.250} = 0.200\\ \\text{mol/kg}' },
        { label: 'จำนวนโมลของน้ำ', latex: '\\frac{250}{18.015} = 13.88\\ \\text{mol}' },
        { label: 'เศษส่วนโมลของกลูโคส', latex: '\\frac{0.0500}{0.0500 + 13.88} = 0.00359' },
      ],
      answer: 'โมแลลิตี 0.200 mol/kg · เศษส่วนโมลของกลูโคส 0.00359',
    },
    {
      kind: 'callout',
      variant: 'insight',
      title: 'เมื่อไรต้องรู้ความหนาแน่น',
      text: 'โมลาริตีและร้อยละโดยมวลต่อปริมาตรคิดจากปริมาตรของสารละลาย แต่ร้อยละโดยมวล ppm และโมแลลิตีคิดจากมวล การแปลงหน่วยที่ต้องเปลี่ยนปริมาตรของสารละลายเป็นมวลจึงต้องรู้ **ความหนาแน่นของสารละลาย** ด้วย ส่วนการแปลงระหว่างจำนวนโมลกับมวลต้องรู้มวลต่อโมล',
    },
    {
      kind: 'simulator',
      simulatorId: 'solution-prep',
      note: 'เลือก "แปลงหน่วยความเข้มข้น" แล้วลองแปลง mol/dm³ เป็น mol/kg เครื่องจะบอกว่ายังขาดค่าใด',
    },

    { kind: 'heading', id: 'preparing', text: 'การเตรียมสารละลายจากสารบริสุทธิ์' },
    {
      kind: 'text',
      text: 'การเตรียมสารละลายให้ได้โมลาริตีและปริมาตรที่แน่นอนใช้ **ขวดกำหนดปริมาตร** ซึ่งแต่ละใบวัดปริมาตรได้ค่าเดียวตามขีดบนคอขวด ก่อนเตรียมให้คำนวณมวลที่ต้องชั่งจากความเข้มข้นและปริมาตรที่ต้องการ',
    },
    { kind: 'formulaRef', id: 'mass-to-prepare' },
    {
      kind: 'steps',
      title: 'เตรียมสารละลายในขวดกำหนดปริมาตร',
      steps: [
        { title: 'ชั่ง', text: 'ชั่งตัวถูกละลายตามมวลที่คำนวณได้' },
        { title: 'ละลาย', text: 'ใส่ลงในขวดกำหนดปริมาตรที่มีน้ำกลั่นประมาณครึ่งขวด แล้วแกว่งจนละลายหมด' },
        { title: 'ปรับปริมาตร', text: 'ค่อย ๆ เติมน้ำกลั่นจนส่วนโค้งล่างของผิวของเหลวอยู่ที่ขีดบนคอขวด' },
        { title: 'ผสม', text: 'ปิดจุกแล้วกลับขวดไปมาหลายครั้งให้สารละลายเป็นเนื้อเดียวกัน' },
      ],
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'อย่าเติมตัวถูกละลายลงในน้ำ 1 L',
      text: 'ถ้าเติมตัวถูกละลายลงในน้ำที่ตวงไว้ 1 L ปริมาตรสุดท้ายจะมากกว่า 1 L เล็กน้อย เพราะตัวถูกละลายก็มีปริมาตร ความเข้มข้นจึงต่ำกว่าที่ต้องการ ต้องละลายก่อนแล้วจึงเติมน้ำจนได้ปริมาตรรวมตามขีด',
    },
    {
      kind: 'example',
      title: 'เตรียมสารละลาย NaCl 0.100 mol/dm³ 250 mL',
      problem: 'ต้องชั่ง NaCl กี่กรัมเพื่อเตรียมสารละลาย 0.100 mol/dm³ ปริมาตร 250 mL',
      steps: [
        { label: 'จำนวนโมลที่ต้องใช้', latex: '0.100 \\times 0.250 = 0.0250\\ \\text{mol}' },
        { label: 'มวล', latex: '0.0250 \\times 58.44 = 1.46\\ \\text{g}' },
      ],
      answer: 'ชั่ง NaCl 1.46 g ละลายแล้วปรับปริมาตรในขวดกำหนดปริมาตรขนาด 250 mL',
    },

    { kind: 'heading', id: 'dilution', text: 'การเจือจาง' },
    {
      kind: 'text',
      text: 'เมื่อเติมตัวทำละลายลงในสารละลาย ปริมาตรเพิ่มขึ้นแต่จำนวนโมลของตัวถูกละลายเท่าเดิม จึงได้ความสัมพันธ์ c₁V₁ = c₂V₂ โดย c₁, V₁ เป็นของสารละลายเข้มข้นที่นำมาใช้ และ c₂, V₂ เป็นของสารละลายหลังเจือจาง ปริมาตรทั้งสองข้างใช้หน่วยเดียวกันได้ เช่น mL ทั้งคู่ ในการเตรียมให้ได้ความเข้มข้นแน่นอน ใช้ปิเปตต์ถ่ายสารละลายเข้มข้นลงขวดกำหนดปริมาตร แล้วเติมตัวทำละลายจนถึงขีด',
    },
    { kind: 'formulaRef', id: 'dilution' },
    {
      kind: 'example',
      title: 'เจือจางให้ได้ 0.50 mol/dm³',
      problem: 'มีสารละลาย 2.0 mol/dm³ ต้องการสารละลาย 0.50 mol/dm³ ปริมาตร 250 mL ต้องใช้สารละลายเข้มข้นกี่มิลลิลิตร',
      steps: [
        { label: 'c₁V₁ = c₂V₂', latex: '2.0 \\times V_1 = 0.50 \\times 250' },
        { label: 'แก้หา V₁', latex: 'V_1 = \\frac{0.50 \\times 250}{2.0} = 62.5\\ \\text{mL}' },
      ],
      answer: 'ใช้ปิเปตต์ถ่ายสารละลายเข้มข้น 62.5 mL ลงขวดกำหนดปริมาตร 250 mL แล้วเติมน้ำจนถึงขีด',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'c₁V₁ = c₂V₂ ใช้กับโมแลลิตีไม่ได้',
      text: 'โมแลลิตีคิดต่อมวลของตัวทำละลาย ไม่ใช่ต่อปริมาตรของสารละลาย จึงใช้ความสัมพันธ์นี้ไม่ได้',
    },

    { kind: 'heading', id: 'colligative', text: 'จุดเดือดและจุดเยือกแข็งของสารละลาย' },
    {
      kind: 'text',
      text: 'เมื่อละลายตัวถูกละลายที่ไม่ระเหยลงในตัวทำละลาย ความดันไอของตัวทำละลายลดลง สารละลายจึงต้องได้รับความร้อนมากขึ้นจึงจะเดือด **จุดเดือดของสารละลายจึงสูงกว่าตัวทำละลายบริสุทธิ์** และ **จุดเยือกแข็งต่ำกว่าตัวทำละลายบริสุทธิ์** การเปลี่ยนแปลงนี้แปรผันตรงกับโมแลลิตี และขึ้นกับจำนวนอนุภาคของตัวถูกละลาย ไม่ขึ้นกับชนิดของตัวถูกละลาย สมบัติแบบนี้เรียกว่า **สมบัติคอลลิเกทีฟ**',
    },
    { kind: 'formulaRef', id: 'boiling-point-elevation' },
    { kind: 'formulaRef', id: 'freezing-point-depression' },
    {
      kind: 'table',
      caption: 'ค่าคงที่ของตัวทำละลายบางชนิด (CK-12) · Kb และ Kf มีหน่วย °C·kg/mol',
      headers: ['ตัวทำละลาย', 'จุดเยือกแข็ง (°C)', 'Kf ค่าคงที่ของการลดลงของจุดเยือกแข็ง', 'จุดเดือด (°C)', 'Kb ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด'],
      rows: [
        ['น้ำ', '0.00', '1.86', '100.00', '0.512'],
        ['กรดแอซีติก', '16.6', '3.90', '117.9', '3.07'],
        ['การบูร', '178.8', '39.7', '207.4', '5.61'],
        ['แนฟทาลีน', '80.2', '6.94', '217.7', '5.80'],
        ['ฟีนอล', '40.9', '7.40', '181.8', '3.60'],
      ],
    },
    {
      kind: 'callout',
      variant: 'insight',
      title: 'Kb สองความหมาย',
      text: 'ในบทนี้ Kb คือค่าคงที่ของการเพิ่มขึ้นของจุดเดือด ไม่ใช่ค่าคงที่การแตกตัวของเบสที่จะเรียนในบทกรด-เบส ซึ่งใช้ตัวอักษรเดียวกัน เว็บนี้จึงเขียนชื่อเต็มกำกับเสมอ และบางแหล่ง เช่น CK-12 เขียน Kf เป็นค่าลบ ในเว็บนี้ Kf เป็นค่าบวก และ ΔTf คือจำนวนองศาที่จุดเยือกแข็งลดลง',
    },
    {
      kind: 'example',
      title: 'จุดเดือดและจุดเยือกแข็งของสารละลายกลูโคส',
      problem: 'สารละลายกลูโคสในน้ำเข้มข้น 0.200 mol/kg มีจุดเดือดและจุดเยือกแข็งเท่าใด',
      steps: [
        { label: 'จุดเดือดเพิ่มขึ้น', latex: '\\Delta T_b = 0.512 \\times 0.200 = 0.102\\ ^{\\circ}\\text{C}' },
        { label: 'จุดเดือดของสารละลาย', latex: '100.00 + 0.102 = 100.10\\ ^{\\circ}\\text{C}' },
        { label: 'จุดเยือกแข็งลดลง', latex: '\\Delta T_f = 1.86 \\times 0.200 = 0.372\\ ^{\\circ}\\text{C}' },
        { label: 'จุดเยือกแข็งของสารละลาย', latex: '0.00 - 0.372 = -0.37\\ ^{\\circ}\\text{C}' },
      ],
      answer: 'จุดเดือด 100.10 °C · จุดเยือกแข็ง −0.37 °C',
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'สูตรนี้ใช้กับสารละลายเจือจาง',
      text: 'ΔTb = Kb × m และ ΔTf = Kf × m ใช้กับตัวถูกละลายที่ไม่ระเหยและไม่แตกตัวเป็นไอออน และให้ผลแม่นในสารละลายเจือจาง เมื่อเข้มข้นมากผลที่ได้จะคลาดจากค่าจริง แหล่งอ้างอิงไม่ได้กำหนดตัวเลขว่าเจือจางแค่ไหน เครื่องจำลองในบทนี้จึงเตือนเมื่อโมแลลิตีเกิน 1 mol/kg ซึ่งเป็นเกณฑ์ของเว็บนี้เอง',
    },
    {
      kind: 'simulator',
      simulatorId: 'colligative',
      note: 'เพิ่มมวลของตัวถูกละลายแล้วดูเทอร์โมมิเตอร์ทั้งสองข้าง เปลี่ยนตัวทำละลายเป็นการบูรเพื่อดูว่าตัวทำละลายที่มีค่าคงที่มากเปลี่ยนแปลงมากเพียงใด',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ตัวถูกละลายที่แตกตัวเป็นไอออน',
      text: 'สารประกอบไอออนิกแตกตัวในน้ำ จึงให้อนุภาคมากกว่าจำนวนหน่วยสูตร เช่น NaCl ให้ 2 ไอออน และ CaCl₂ ให้ 3 ไอออน ที่โมแลลิตีเท่ากัน จุดเดือดจึงเพิ่มขึ้นและจุดเยือกแข็งลดลงมากกว่าตัวถูกละลายที่ไม่แตกตัว เช่น กลูโคส ส่วนนี้ไม่ออกข้อสอบ และเครื่องจำลองจะไม่คำนวณให้',
    },
  ],

  formulas: [
    {
      id: 'percent-units',
      name: 'ร้อยละและส่วนในล้านส่วน',
      latex: '\\%\\,\\text{w/w} = \\frac{m_{\\text{ตัวถูกละลาย}}}{m_{\\text{สารละลาย}}} \\times 100 \\qquad \\text{ppm} = \\frac{m_{\\text{ตัวถูกละลาย}}}{m_{\\text{สารละลาย}}} \\times 10^{6}',
      variables: [
        { symbol: 'm', meaning: 'มวล (หน่วยเดียวกันทั้งเศษและส่วน)', unit: 'g' },
      ],
      note: '% v/v ใช้ปริมาตรทั้งเศษและส่วน · % w/v ใช้มวลตัวถูกละลาย (g) หารปริมาตรสารละลาย (mL) · ppb คูณ 10⁹',
    },
    {
      id: 'molarity',
      name: 'โมลาริตี',
      latex: 'c = \\frac{n}{V}',
      variables: [
        { symbol: 'c', meaning: 'ความเข้มข้น', unit: 'mol/dm³' },
        { symbol: 'n', meaning: 'จำนวนโมลของตัวถูกละลาย', unit: 'mol' },
        { symbol: 'V', meaning: 'ปริมาตรของสารละลาย', unit: 'dm³' },
      ],
    },
    {
      id: 'molality',
      name: 'โมแลลิตีและเศษส่วนโมล',
      latex: 'm = \\frac{n_{\\text{ตัวถูกละลาย}}}{\\text{มวลตัวทำละลาย (kg)}} \\qquad x_A = \\frac{n_A}{n_{\\text{ทั้งหมด}}}',
      variables: [
        { symbol: 'm', meaning: 'โมแลลิตี', unit: 'mol/kg' },
        { symbol: 'x_A', meaning: 'เศษส่วนโมลของสาร A', unit: '–' },
      ],
    },
    {
      id: 'mass-to-prepare',
      name: 'มวลที่ต้องชั่งเพื่อเตรียมสารละลาย',
      latex: '\\text{มวล} = c \\times V \\times M',
      variables: [
        { symbol: 'c', meaning: 'ความเข้มข้นที่ต้องการ', unit: 'mol/dm³' },
        { symbol: 'V', meaning: 'ปริมาตรที่ต้องการ', unit: 'dm³' },
        { symbol: 'M', meaning: 'มวลต่อโมลของตัวถูกละลาย', unit: 'g/mol' },
      ],
    },
    {
      id: 'dilution',
      name: 'การเจือจาง',
      latex: 'c_1 V_1 = c_2 V_2',
      variables: [
        { symbol: 'c_1, V_1', meaning: 'ความเข้มข้นและปริมาตรของสารละลายเข้มข้นที่นำมาใช้', unit: 'mol/dm³, mL' },
        { symbol: 'c_2, V_2', meaning: 'ความเข้มข้นและปริมาตรของสารละลายหลังเจือจาง', unit: 'mol/dm³, mL' },
      ],
      conditions: ['จำนวนโมลของตัวถูกละลายไม่เปลี่ยน', 'ใช้ไม่ได้กับโมแลลิตี'],
    },
    {
      id: 'boiling-point-elevation',
      name: 'จุดเดือดที่เพิ่มขึ้น',
      latex: '\\Delta T_b = K_b \\times m',
      variables: [
        { symbol: '\\Delta T_b', meaning: 'จุดเดือดที่เพิ่มขึ้นจากตัวทำละลายบริสุทธิ์', unit: '°C' },
        { symbol: 'K_b', meaning: 'ค่าคงที่ของการเพิ่มขึ้นของจุดเดือด (ไม่ใช่ค่าคงที่การแตกตัวของเบส)', unit: '°C·kg/mol' },
        { symbol: 'm', meaning: 'โมแลลิตี', unit: 'mol/kg' },
      ],
      conditions: ['ตัวถูกละลายไม่ระเหยและไม่แตกตัวเป็นไอออน', 'สารละลายเจือจาง'],
    },
    {
      id: 'freezing-point-depression',
      name: 'จุดเยือกแข็งที่ลดลง',
      latex: '\\Delta T_f = K_f \\times m',
      variables: [
        { symbol: '\\Delta T_f', meaning: 'จุดเยือกแข็งที่ลดลงจากตัวทำละลายบริสุทธิ์ (ค่าบวก)', unit: '°C' },
        { symbol: 'K_f', meaning: 'ค่าคงที่ของการลดลงของจุดเยือกแข็ง (ค่าบวก)', unit: '°C·kg/mol' },
        { symbol: 'm', meaning: 'โมแลลิตี', unit: 'mol/kg' },
      ],
      conditions: ['ตัวถูกละลายไม่ระเหยและไม่แตกตัวเป็นไอออน', 'สารละลายเจือจาง'],
    },
  ],

  simulators: ['solution-prep', 'colligative'],

  practice: [
    {
      id: 'p1',
      prompt: 'ละลายน้ำตาล 12.0 g ในน้ำ 88.0 g สารละลายนี้มีน้ำตาลร้อยละเท่าใดโดยมวล',
      hint: 'มวลสารละลาย = มวลน้ำตาล + มวลน้ำ',
      solution: [
        { label: 'มวลสารละลาย', latex: '12.0 + 88.0 = 100.0\\ \\text{g}' },
        { label: 'ร้อยละโดยมวล', latex: '\\frac{12.0}{100.0} \\times 100 = 12.0\\%' },
      ],
      answer: 'ร้อยละ 12.0 โดยมวล',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'ต้องชั่งกลูโคส (C₆H₁₂O₆) กี่กรัมเพื่อเตรียมสารละลาย 0.500 mol/dm³ ปริมาตร 100 mL',
      solution: [
        { label: 'จำนวนโมล', latex: '0.500 \\times 0.100 = 0.0500\\ \\text{mol}' },
        { label: 'มวลต่อโมลของกลูโคส', latex: '6(12.011) + 12(1.008) + 6(15.999) = 180.156\\ \\text{g/mol}' },
        { label: 'มวล', latex: '0.0500 \\times 180.156 = 9.01\\ \\text{g}' },
      ],
      answer: 'ชั่งกลูโคส 9.01 g แล้วปรับปริมาตรในขวดกำหนดปริมาตรขนาด 100 mL',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'ใช้สารละลาย 6.0 mol/dm³ ปริมาตร 25.0 mL เจือจางจนได้ 500 mL สารละลายใหม่เข้มข้นเท่าใด',
      solution: [{ label: 'c₂ = c₁V₁ ÷ V₂', latex: 'c_2 = \\frac{6.0 \\times 25.0}{500} = 0.30\\ \\text{mol/dm}^3' }],
      answer: '0.30 mol/dm³',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'ละลายเอทิลีนไกลคอล (C₂H₆O₂) 31.0 g ในน้ำ 500 g หาจุดเยือกแข็งของสารละลาย',
      solution: [
        { label: 'จำนวนโมล (M = 62.068 g/mol)', latex: '\\frac{31.0}{62.068} = 0.4994\\ \\text{mol}' },
        { label: 'โมแลลิตี', latex: '\\frac{0.4994}{0.500} = 0.999\\ \\text{mol/kg}' },
        { label: 'จุดเยือกแข็งลดลง', latex: '1.86 \\times 0.999 = 1.86\\ ^{\\circ}\\text{C}' },
      ],
      answer: 'จุดเยือกแข็ง −1.86 °C',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'ต้องชั่ง NaCl กี่กรัมเพื่อเตรียมสารละลาย 0.200 mol/dm³ ปริมาตร 500 mL',
      options: [
        { text: '5.84 g', correct: true, value: 5.844 },
        { text: '11.7 g', value: 11.688, whyWrong: 'ใช้ปริมาตร 1 dm³ ทั้งที่ต้องการเพียง 500 mL = 0.500 dm³' },
        { text: '0.100 g', value: 0.1, whyWrong: 'เป็นจำนวนโมล (0.100 mol) ยังไม่ได้คูณมวลต่อโมล' },
        { text: '5844 g', value: 5844, whyWrong: 'ใช้ปริมาตร 500 โดยไม่เปลี่ยน mL เป็น dm³' },
      ],
      check: { fn: 'massToPrepare', args: { conc: 0.2, volume: 0.5, formula: 'NaCl' } },
      explanation: 'จำนวนโมล = 0.200 × 0.500 = 0.100 mol มวล = 0.100 × 58.44 = 5.84 g',
      anchor: 'preparing',
      topic: 'การเตรียมสารละลาย',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'numerical',
      prompt: 'ต้องใช้สารละลาย 6.0 mol/dm³ กี่มิลลิลิตร เพื่อเจือจางให้ได้สารละลาย 1.5 mol/dm³ ปริมาตร 300 mL',
      answer: 75,
      unit: 'mL',
      tolerance: 0.01,
      check: { fn: 'dilution', args: { c1: 6, c2: 1.5, v2: 300 } },
      explanation: 'V₁ = c₂V₂ ÷ c₁ = 1.5 × 300 ÷ 6.0 = 75 mL',
      anchor: 'dilution',
      topic: 'การเจือจาง',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'numerical',
      prompt: 'ละลายกลูโคส (C₆H₁₂O₆) 9.0 g ในน้ำ 250 g สารละลายนี้มีโมแลลิตีเท่าใด',
      answer: 0.2,
      unit: 'mol/kg',
      tolerance: 0.01,
      check: { fn: 'molality', args: { mass: 9, formula: 'C6H12O6', solventMass: 250 } },
      explanation: 'กลูโคส 9.0 ÷ 180.156 = 0.0500 mol ในน้ำ 0.250 kg โมแลลิตี = 0.0500 ÷ 0.250 = 0.200 mol/kg',
      anchor: 'molality',
      topic: 'โมแลลิตี',
      difficulty: 2,
    },
    {
      id: 'q4',
      type: 'truefalse',
      prompt: 'โมลาริตีคิดจากจำนวนโมลของตัวถูกละลายต่อปริมาตรของตัวทำละลาย',
      correct: false,
      explanation: 'โมลาริตีคิดต่อปริมาตรของ **สารละลาย** ทั้งหมด ส่วนโมแลลิตีคิดต่อมวลของตัวทำละลาย',
      anchor: 'molarity',
      topic: 'โมลาริตี',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'mcq',
      prompt: 'สารละลาย NaCl 1.00 mol/dm³ มีความเข้มข้นกี่ % w/v',
      options: [
        { text: '5.84% w/v', correct: true, value: 5.844 },
        { text: '58.4% w/v', value: 58.44, whyWrong: '58.44 g อยู่ในสารละลาย 1000 mL ไม่ใช่ 100 mL' },
        { text: '0.584% w/v', value: 0.5844, whyWrong: 'หารด้วย 10000 แทน 1000 ใน 100 mL มี NaCl 5.844 g' },
        { text: '1.00% w/v', value: 1, whyWrong: 'mol/dm³ กับ % w/v เป็นคนละหน่วย ต้องเปลี่ยนโมลเป็นกรัมก่อน' },
      ],
      check: { fn: 'convertConcentration', args: { value: 1, from: 'mol/dm3', to: 'w/v', molarMass: 58.44 } },
      explanation: 'สารละลาย 1000 mL มี NaCl 1.00 mol = 58.44 g สารละลาย 100 mL จึงมี 5.844 g คือ 5.84% w/v',
      anchor: 'molarity',
      topic: 'การแปลงหน่วยความเข้มข้น',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'numerical',
      prompt: 'น้ำ 500 g มีตะกั่วละลายอยู่ 0.020 mg ความเข้มข้นของตะกั่วเป็นกี่ ppb',
      answer: 40,
      unit: 'ppb',
      tolerance: 0.01,
      explanation: 'ppb = มวลตัวถูกละลาย ÷ มวลสารละลาย × 10⁹ = 0.000020 g ÷ 500 g × 10⁹ = 40 ppb',
      anchor: 'ppm-ppb',
      topic: 'ppm และ ppb',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'multi',
      prompt: 'ถ้ารู้มวลต่อโมลของตัวถูกละลาย การแปลงจาก mol/dm³ เป็นหน่วยใดที่ต้องรู้ความหนาแน่นของสารละลายด้วย (เลือกได้หลายข้อ)',
      options: [
        { text: 'โมแลลิตี (mol/kg)', correct: true },
        { text: 'ร้อยละโดยมวล (% w/w)', correct: true },
        { text: 'ร้อยละโดยมวลต่อปริมาตร (% w/v)', whyWrong: 'ทั้ง mol/dm³ และ % w/v คิดต่อปริมาตรของสารละลาย จึงใช้มวลต่อโมลอย่างเดียวก็พอ' },
        { text: 'จำนวนโมลในสารละลาย 250 mL', whyWrong: 'คูณความเข้มข้นกับปริมาตรได้เลย ไม่ต้องรู้มวลของสารละลาย' },
      ],
      explanation: 'โมแลลิตีและร้อยละโดยมวลคิดจากมวล จึงต้องใช้ความหนาแน่นเปลี่ยนปริมาตรของสารละลายเป็นมวล',
      anchor: 'molality',
      topic: 'การแปลงหน่วยความเข้มข้น',
      difficulty: 3,
    },
    {
      id: 'q8',
      type: 'numerical',
      prompt: 'สารละลายของตัวถูกละลายที่ไม่ระเหยและไม่แตกตัวในน้ำ เข้มข้น 0.50 mol/kg มีจุดเดือดกี่องศาเซลเซียส (Kb ค่าคงที่ของการเพิ่มขึ้นของจุดเดือดของน้ำ = 0.512 °C·kg/mol)',
      answer: 100.256,
      unit: '°C',
      tolerance: 0.0001,
      check: { fn: 'solutionBoilingPoint', args: { solvent: 'water', molality: 0.5 } },
      explanation: 'ΔTb = 0.512 × 0.50 = 0.256 °C จุดเดือด = 100.00 + 0.256 = 100.256 °C',
      anchor: 'colligative',
      topic: 'จุดเดือดของสารละลาย',
      difficulty: 2,
    },
    {
      id: 'q9',
      type: 'problem',
      prompt: 'ละลายตัวถูกละลายที่ไม่แตกตัวลงในกรดแอซีติก จนได้สารละลายเข้มข้น 0.200 mol/kg (กรดแอซีติกแข็งตัวที่ 16.6 °C, Kf = 3.90 °C·kg/mol)',
      given: ['จุดเยือกแข็งของกรดแอซีติก 16.6 °C', 'Kf ค่าคงที่ของการลดลงของจุดเยือกแข็ง = 3.90 °C·kg/mol'],
      steps: [
        { prompt: 'จุดเยือกแข็งลดลงกี่องศาเซลเซียส', answer: 0.78, unit: '°C', tolerance: 0.001, check: { fn: 'freezingPointDepression', args: { solvent: 'acetic-acid', molality: 0.2 } } },
        { prompt: 'จุดเยือกแข็งของสารละลาย', answer: 15.82, unit: '°C', tolerance: 0.001, check: { fn: 'solutionFreezingPoint', args: { solvent: 'acetic-acid', molality: 0.2 } } },
      ],
      explanation: 'ΔTf = 3.90 × 0.200 = 0.78 °C จุดเยือกแข็งของสารละลาย = 16.6 − 0.78 = 15.82 °C',
      anchor: 'colligative',
      topic: 'จุดเยือกแข็งของสารละลาย',
      difficulty: 2,
    },
    {
      id: 'q10',
      type: 'truefalse',
      prompt: 'สารละลายของตัวถูกละลายที่ไม่ระเหยมีจุดเยือกแข็งต่ำกว่าตัวทำละลายบริสุทธิ์',
      correct: true,
      explanation: 'ตัวถูกละลายทำให้จุดเดือดสูงขึ้นและจุดเยือกแข็งต่ำลง โดยเปลี่ยนแปลงมากขึ้นตามโมแลลิตี',
      anchor: 'colligative',
      topic: 'จุดเยือกแข็งของสารละลาย',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'mcq',
      prompt: 'สารละลายกลูโคสในน้ำ 1.00 mol/kg มีเศษส่วนโมลของกลูโคสประมาณเท่าใด (น้ำ 18.015 g/mol)',
      options: [
        { text: '0.0177', correct: true, value: 0.0177 },
        { text: '0.0180', value: 0.018, whyWrong: 'หารจำนวนโมลกลูโคสด้วยจำนวนโมลของน้ำอย่างเดียว ต้องหารด้วยจำนวนโมลทั้งหมดในสารละลาย' },
        { text: '0.982', value: 0.982, whyWrong: 'เป็นเศษส่วนโมลของน้ำ ไม่ใช่ของกลูโคส' },
        { text: '1.00', value: 1, whyWrong: 'เศษส่วนโมลไม่ใช่โมแลลิตี ต้องเทียบกับจำนวนโมลทั้งหมด' },
      ],
      check: { fn: 'convertConcentration', args: { value: 1, from: 'mol/kg', to: 'x', solventMolarMass: 18.015 } },
      explanation: 'น้ำ 1000 g = 1000 ÷ 18.015 = 55.51 mol เศษส่วนโมลของกลูโคส = 1.00 ÷ (1.00 + 55.51) = 0.0177',
      anchor: 'molality',
      topic: 'เศษส่วนโมล',
      difficulty: 3,
    },
    {
      id: 'q12',
      type: 'conceptual',
      prompt: 'ถ้าต้องการสารละลาย NaCl 1.00 mol/dm³ ปริมาตร 1 L ทำไมจึงไม่ควรเติม NaCl 58.44 g ลงในน้ำที่ตวงไว้ 1 L',
      keywords: ['ปริมาตรสารละลาย', 'มากกว่า 1 L', 'ขวดกำหนดปริมาตร', 'เติมน้ำจนถึงขีด'],
      sampleAnswer:
        'โมลาริตีคิดต่อปริมาตรของสารละลาย ถ้าเติม NaCl ลงในน้ำ 1 L ปริมาตรสุดท้ายจะมากกว่า 1 L เล็กน้อย ความเข้มข้นจึงต่ำกว่า 1.00 mol/dm³ ควรละลาย NaCl ในน้ำส่วนหนึ่งในขวดกำหนดปริมาตรขนาด 1 L แล้วเติมน้ำจนถึงขีด',
      scored: false,
      explanation: 'ตัวหารของโมลาริตีคือปริมาตรของสารละลาย ไม่ใช่ปริมาตรของน้ำที่ใช้',
      anchor: 'preparing',
      topic: 'การเตรียมสารละลาย',
      difficulty: 2,
    },
  ],

  applications: [
    {
      title: 'สารกันน้ำแข็งในหม้อน้ำรถยนต์',
      text: 'การผสมเอทิลีนไกลคอลกับน้ำในหม้อน้ำทำให้จุดเยือกแข็งของน้ำหล่อเย็นต่ำลง น้ำจึงไม่แข็งตัวจนหม้อน้ำเสียหายในอากาศหนาว เช่น เอทิลีนไกลคอล 400 g ในน้ำ 500 g ทำให้จุดเยือกแข็งลดลงประมาณ 24 °C (สารละลายนี้เข้มข้นมาก ค่าที่คำนวณได้จึงเป็นค่าประมาณ)',
    },
    {
      title: 'เกลือโรยถนน',
      text: 'การโรยเกลือบนถนนที่มีน้ำแข็งเกาะช่วยลดจุดหลอมเหลวของน้ำแข็ง เกลือที่ใช้มากคือ NaCl, CaCl₂ และ MgCl₂ ซึ่ง NaCl ราคาถูกที่สุดแต่ได้ผลน้อยกว่าเพราะแตกตัวให้ 2 ไอออนแทนที่จะเป็น 3',
    },
    {
      title: 'น้ำเกลือทางการแพทย์และคุณภาพน้ำดื่ม',
      text: 'น้ำเกลือที่ใช้ทางการแพทย์ (normal saline) มี NaCl 0.90% w/v คือ 9.0 g ต่อลิตร ส่วนเกณฑ์น้ำดื่มบอกความเข้มข้นที่ต่ำมาก เช่น องค์การอนามัยโลกกำหนดค่าแนะนำของอาร์เซนิกไว้ที่ 10 µg/L ซึ่งในน้ำเจือจางประมาณ 10 ppb',
    },
  ],

  importance:
    'การทดลองเคมีเกือบทุกอย่างใช้สารละลาย ถ้าบอกและเตรียมความเข้มข้นได้ถูกต้อง ผลการทดลองจึงเชื่อถือได้ หน่วยความเข้มข้นยังใช้ในชีวิตจริง ตั้งแต่ฉลากยาและน้ำเกลือไปจนถึงเกณฑ์คุณภาพน้ำ และเป็นพื้นฐานของปริมาณสัมพันธ์ อัตราการเกิดปฏิกิริยา สมดุล และกรด-เบสในบทต่อไป',

  funFacts: [
    'เกลือแกงลดจุดเยือกแข็งของน้ำได้ถึงประมาณ −21 °C ถ้าอากาศหนาวกว่านั้นต้องใช้เกลือชนิดอื่น',
    'น้ำทะเลยังเป็นของเหลวที่อุณหภูมิต่ำกว่า 0 °C เพราะมีเกลือละลายอยู่ และไอศกรีมยังนุ่มที่อุณหภูมิต่ำกว่า 0 °C ด้วยเหตุผลเดียวกัน',
  ],

  furtherReading: [
    {
      title: 'Freezing Point Depression (CK-12, LibreTexts)',
      detail: 'จุดเยือกแข็งของสารละลาย ตารางค่าคงที่ และตัวอย่างสารกันน้ำแข็ง (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.13%3A_Freezing_Point_Depression',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.4 เล่ม 2', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 5 สารละลาย (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้ ม.4 ข้อ 9–11', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/41/', accessed: '2026-12-03', detail: 'หน้า flippingbook 41' },
    { kind: 'web', title: '16.7: Percent Solutions', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.07%3A_Percent_Solutions', accessed: '2026-12-03' },
    { kind: 'web', title: '16.8: Molarity', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.08%3A_Molarity', accessed: '2026-12-03' },
    { kind: 'web', title: '16.11: Molality', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.11%3A_Molality', accessed: '2026-12-03' },
    { kind: 'web', title: '11.3: Quantitative Units of Concentration', publisher: 'Nassau Community College, Principles of Chemistry, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Courses/Nassau_Community_College/Principles_of_Chemistry/11%3A_Solutions/11.03%3A_Quantitative_Units_of_Concentration', accessed: '2026-12-03', detail: 'นิยาม ppm และ ppb โดยมวล' },
    { kind: 'web', title: 'Units of Concentration', publisher: 'C. R. Figueroa, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_(Physical_and_Theoretical_Chemistry)/Physical_Properties_of_Matter/Solutions_and_Mixtures/Solution_Basics/Units_Of_Concentration', accessed: '2026-12-03', detail: 'ร้อยละโดยมวลต่อปริมาตร เศษส่วนโมล และ ppm ≈ mg/L' },
    { kind: 'web', title: 'NIST Guide to the SI, Chapter 5: Units Outside the SI', publisher: 'NIST (SP 811)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-5-units-outside-si', accessed: '2026-12-03', detail: '1 L = 1 dm³' },
    { kind: 'web', title: '16.9: Preparing Solutions', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.09%3A_Preparing_Solutions', accessed: '2026-12-03' },
    { kind: 'web', title: '16.10: Dilution', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.10%3A_Dilution', accessed: '2026-12-03' },
    { kind: 'web', title: '2.5: Preparing Solutions', publisher: 'D. Harvey, Analytical Chemistry 2.1, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_(Harvey)/02%3A_Basic_Tools_of_Analytical_Chemistry/2.05%3A_Preparing_Solutions', accessed: '2026-12-03', detail: 'การเจือจางด้วยปิเปตต์และขวดกำหนดปริมาตร และข้อจำกัดกับโมแลลิตี' },
    { kind: 'web', title: '16.12: The Lowering of Vapor Pressure', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.12%3A_The_Lowering_of_Vapor_Pressure', accessed: '2026-12-03' },
    { kind: 'web', title: '16.13: Freezing Point Depression', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.13%3A_Freezing_Point_Depression', accessed: '2026-12-03', detail: 'ตารางค่าคงที่ที่ใช้ทั้งบท' },
    { kind: 'web', title: '16.14: Boiling Point Elevation', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.14%3A_Boiling_Point_Elevation', accessed: '2026-12-03' },
    { kind: 'web', title: '16.15: Electrolytes and Colligative Properties', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/16%3A_Solutions/16.15%3A_Electrolytes_and_Colligative_Properties', accessed: '2026-12-03', detail: 'เสริม: ตัวถูกละลายที่แตกตัว' },
    { kind: 'web', title: 'Freezing-point depression', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Freezing-point_depression', accessed: '2026-12-03', detail: 'ใช้ได้กับสารละลายเจือจาง เกลือโรยถนน น้ำทะเล ไอศกรีม' },
    { kind: 'web', title: 'Boiling-point elevation', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Boiling-point_elevation', accessed: '2026-12-03', detail: 'ใช้ได้กับสารละลายเจือจาง' },
    { kind: 'web', title: 'Saline (medicine)', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Saline_(medicine)', accessed: '2026-12-03' },
    { kind: 'web', title: 'Arsenic (fact sheet)', publisher: 'World Health Organization', url: 'https://www.who.int/news-room/fact-sheets/detail/arsenic', accessed: '2026-12-03' },
    { kind: 'web', title: 'National Primary Drinking Water Regulations', publisher: 'U.S. Environmental Protection Agency', url: 'https://www.epa.gov/ground-water-and-drinking-water/national-primary-drinking-water-regulations', accessed: '2026-12-03', detail: 'mg/L เทียบเท่า ppm' },
  ],

  keywords: ['สารละลาย', 'ความเข้มข้น', 'ร้อยละโดยมวล', 'ร้อยละโดยปริมาตร', 'ppm', 'ppb', 'โมลาริตี', 'โมแลลิตี', 'เศษส่วนโมล', 'การเตรียมสารละลาย', 'ขวดกำหนดปริมาตร', 'การเจือจาง', 'จุดเดือด', 'จุดเยือกแข็ง', 'สมบัติคอลลิเกทีฟ'],
};
