import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 6 ปริมาณสัมพันธ์
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch06.md (เข้าถึง 2026-12-04) และ DECISIONS D-018
 * ตัวเลขในตัวอย่างและโจทย์คำนวณจาก engine (มวลอะตอม CIAAW 2024) และคำตอบที่คำนวณได้ตรวจด้วย check
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm4-06',
  grade: 'm4',
  number: 6,
  slug: 'stoichiometry',
  title: 'ปริมาณสัมพันธ์',
  titleEn: 'Stoichiometry',
  tagline: 'สมการเคมีที่ดุลแล้วเป็นเหมือนสูตรอาหาร บอกได้ว่าต้องใช้สารเท่าไร ได้ผลิตภัณฑ์เท่าไร และสารใดหมดก่อน',
  strand: 'quantities',
  estimatedMinutes: 180,
  difficulty: 2,
  objectives: [
    'แปลความหมายสัญลักษณ์ในสมการเคมี เขียนและดุลสมการเคมีของปฏิกิริยาเคมีบางชนิด',
    'คำนวณปริมาณของสารในปฏิกิริยาเคมีที่เกี่ยวข้องกับมวล ความเข้มข้นของสารละลาย และปริมาตรแก๊ส',
    'คำนวณปริมาณของสารในปฏิกิริยาเคมีหลายขั้นตอนด้วยสมการเคมีรวม',
    'ระบุสารกำหนดปริมาณ คำนวณผลได้ทางทฤษฎี และคำนวณผลได้ร้อยละของผลิตภัณฑ์',
  ],
  prerequisites: ['m4-04', 'm4-05'],
  learn: [
    {
      kind: 'lead',
      text: 'ในปฏิกิริยาเคมี อะตอมจัดเรียงตัวใหม่เป็นสารใหม่ แต่จำนวนและชนิดของอะตอมไม่เปลี่ยน สมการเคมีที่ดุลแล้วจึงบอกอัตราส่วนโดยโมลของสารทุกตัวในปฏิกิริยา บทนี้ใช้อัตราส่วนนี้คำนวณมวล ความเข้มข้น และปริมาตรแก๊สของสารในปฏิกิริยา หาสารที่หมดก่อน และเทียบผลิตภัณฑ์ที่ได้จริงกับที่ควรได้',
    },

    { kind: 'heading', id: 'equations', text: 'สมการเคมีและสัญลักษณ์' },
    {
      kind: 'text',
      text: 'สมการเคมีเขียนสูตรของสารตั้งต้นไว้ทางซ้ายของลูกศร และผลิตภัณฑ์ไว้ทางขวา สารหลายชนิดในข้างเดียวกันคั่นด้วยเครื่องหมาย + ตัวเลขหน้าสูตรเรียกว่า **สัมประสิทธิ์** และอาจบอกสถานะของสารไว้ในวงเล็บหลังสูตร',
    },
    {
      kind: 'table',
      caption: 'สัญลักษณ์ในสมการเคมี',
      headers: ['สัญลักษณ์', 'ความหมาย'],
      rows: [
        ['(s)', 'ของแข็ง'],
        ['(l)', 'ของเหลว'],
        ['(g)', 'แก๊ส'],
        ['(aq)', 'ละลายในน้ำ'],
        ['→', 'ให้ผลิตภัณฑ์'],
        ['⇌', 'ปฏิกิริยาผันกลับได้'],
        ['Δ เหนือลูกศร', 'ให้ความร้อน'],
        ['สูตรสารเหนือลูกศร เช่น Pt', 'ตัวเร่งปฏิกิริยา'],
      ],
    },
    {
      kind: 'equation',
      id: 'propane-combustion',
      caption: 'การเผาไหม้ของโพรเพนในเตาย่าง',
      equation: {
        kind: 'chemical',
        reactants: [{ formula: 'C3H8', state: 'g' }, { formula: 'O2', coef: 5, state: 'g' }],
        products: [{ formula: 'CO2', coef: 3, state: 'g' }, { formula: 'H2O', coef: 4, state: 'g' }],
        arrow: 'forward',
      },
    },

    { kind: 'heading', id: 'balancing', text: 'การดุลสมการเคมี' },
    {
      kind: 'text',
      text: 'ในปฏิกิริยาเคมีทั่วไป สสารไม่ถูกสร้างขึ้นหรือหายไป (กฎทรงมวล) สมการที่ดุลแล้วจึงมีจำนวนอะตอมของแต่ละธาตุทั้งสองข้างเท่ากัน การดุลทำได้โดยเติมสัมประสิทธิ์หน้าสาร **ห้ามเปลี่ยนตัวเลขห้อยในสูตร** เพราะจะกลายเป็นสารอื่น',
    },
    {
      kind: 'steps',
      title: 'ดุลสมการโดยการตรวจพินิจ',
      steps: [
        { title: 'เขียนสูตร', text: 'เขียนสูตรที่ถูกต้องของสารตั้งต้นและผลิตภัณฑ์ทุกตัว เป็นสมการโครงร่าง' },
        { title: 'นับอะตอม', text: 'นับอะตอมของแต่ละธาตุทั้งสองข้าง ไอออนกลุ่มที่ไม่เปลี่ยนแปลงนับเป็นหนึ่งหน่วยได้' },
        { title: 'ดุลทีละธาตุ', text: 'เติมสัมประสิทธิ์ทีละธาตุ เริ่มจากธาตุที่อยู่ในสารเพียงตัวเดียวในแต่ละข้าง ไม่ต้องเขียนสัมประสิทธิ์ 1' },
        { title: 'ตรวจ', text: 'นับอะตอมทุกธาตุอีกครั้งว่าทั้งสองข้างเท่ากัน' },
        { title: 'ทำให้น้อยที่สุด', text: 'ถ้าสัมประสิทธิ์ทุกตัวหารด้วยจำนวนเดียวกันได้ ให้หารจนเป็นจำนวนเต็มที่น้อยที่สุด' },
      ],
    },
    {
      kind: 'example',
      title: 'ดุลสมการการเผาไหม้ของโพรเพน',
      problem: 'ดุลสมการ C₃H₈ + O₂ → CO₂ + H₂O',
      steps: [
        { label: 'C อยู่ใน C₃H₈ และ CO₂ เท่านั้น: ซ้ายมี 3 จึงใส่ 3 หน้า CO₂', latex: '\\text{C}_3\\text{H}_8 + \\text{O}_2 \\rightarrow 3\\text{CO}_2 + \\text{H}_2\\text{O}' },
        { label: 'H: ซ้ายมี 8 จึงใส่ 4 หน้า H₂O', latex: '\\text{C}_3\\text{H}_8 + \\text{O}_2 \\rightarrow 3\\text{CO}_2 + 4\\text{H}_2\\text{O}' },
        { label: 'O: ขวามี 3(2) + 4(1) = 10 จึงใส่ 5 หน้า O₂', latex: '\\text{C}_3\\text{H}_8 + 5\\text{O}_2 \\rightarrow 3\\text{CO}_2 + 4\\text{H}_2\\text{O}' },
      ],
      answer: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O (C 3 = 3, H 8 = 8, O 10 = 10)',
    },
    {
      kind: 'simulator',
      simulatorId: 'equation-balancer',
      note: 'ดุลเองในกระดาษก่อน แล้วพิมพ์สมการเพื่อตรวจคำตอบ ตารางจะนับอะตอมทีละธาตุให้',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'เครื่องดุลสมการทำงานอย่างไร',
      text: 'ให้สัมประสิทธิ์ของสารแต่ละตัวเป็นตัวแปร แล้วเขียนสมการหนึ่งสมการต่อหนึ่งธาตุว่าจำนวนอะตอมทั้งสองข้างเท่ากัน (ถ้ามีไอออนเพิ่มสมการของประจุอีกหนึ่งสมการ) จากนั้นแก้ระบบสมการเชิงเส้นนี้ ถ้ามีคำตอบเพียงแบบเดียว (ไม่นับการคูณทั้งชุด) จะได้สัมประสิทธิ์ที่ดุลแล้ว ถ้ามีคำตอบหลายแบบที่ไม่ขึ้นต่อกัน สมการนั้นเป็นปฏิกิริยามากกว่าหนึ่งปฏิกิริยาเขียนรวมกัน และคณิตศาสตร์เลือกไม่ได้ว่าปฏิกิริยาจริงเป็นแบบใด เช่น H₂ + O₂ → H₂O₂ + H₂O ซึ่งเป็นตัวอย่างที่เว็บนี้ยกขึ้นเอง ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'สมการไอออนต้องดุลประจุด้วย',
      text: 'สมการที่มีไอออน นอกจากจำนวนอะตอมแล้ว ประจุรวมทั้งสองข้างต้องเท่ากันด้วย เช่น Zn + Cu²⁺ → Zn²⁺ + Cu มีประจุ +2 ทั้งสองข้าง เครื่องดุลสมการรองรับสมการไอออน ส่วนนี้ไม่ออกข้อสอบในบทนี้',
    },

    { kind: 'heading', id: 'mole-ratio', text: 'อัตราส่วนโดยโมล' },
    {
      kind: 'text',
      text: 'สัมประสิทธิ์ในสมการที่ดุลแล้วอ่านได้ทั้งเป็นจำนวนโมเลกุลและเป็นจำนวนโมล เช่น N₂ + 3H₂ → 2NH₃ หมายถึง N₂ 1 mol ทำปฏิกิริยากับ H₂ 3 mol ได้ NH₃ 2 mol อัตราส่วนนี้เรียกว่า **อัตราส่วนโดยโมล** ใช้แปลงจำนวนโมลของสารหนึ่งเป็นของอีกสารหนึ่ง ในปฏิกิริยา มวลรวมและจำนวนอะตอมคงเดิม แต่จำนวนโมเลกุลไม่จำเป็นต้องเท่าเดิม',
    },
    {
      kind: 'equation',
      id: 'haber',
      caption: 'การสังเคราะห์แอมโมเนีย: N₂ 1 mol : H₂ 3 mol : NH₃ 2 mol',
      equation: { kind: 'chemical', reactants: [{ formula: 'N2', state: 'g' }, { formula: 'H2', coef: 3, state: 'g' }], products: [{ formula: 'NH3', coef: 2, state: 'g' }], arrow: 'equilibrium' },
    },
    { kind: 'formulaRef', id: 'mole-ratio' },

    { kind: 'heading', id: 'mass-calculations', text: 'การคำนวณเกี่ยวกับมวล' },
    {
      kind: 'steps',
      title: 'จากมวลของสาร A ไปเป็นมวลของสาร B',
      steps: [
        { title: 'มวลเป็นโมล', text: 'หารมวลของ A ด้วยมวลต่อโมลของ A' },
        { title: 'ใช้อัตราส่วนโดยโมล', text: 'คูณด้วยอัตราส่วนสัมประสิทธิ์ B ÷ A จากสมการที่ดุลแล้ว' },
        { title: 'โมลเป็นมวล', text: 'คูณจำนวนโมลของ B ด้วยมวลต่อโมลของ B' },
      ],
    },
    {
      kind: 'example',
      title: 'CO₂ จากการเผาโพรเพน',
      problem: 'เผาโพรเพน 22.0 g ในออกซิเจนที่มากเกินพอ จะได้ CO₂ กี่กรัม',
      steps: [
        { label: 'โมลของโพรเพน (M = 44.097 g/mol)', latex: '\\frac{22.0}{44.097} = 0.4989\\ \\text{mol}' },
        { label: 'อัตราส่วน CO₂ : C₃H₈ = 3 : 1', latex: '0.4989 \\times 3 = 1.497\\ \\text{mol}' },
        { label: 'มวลของ CO₂ (M = 44.009 g/mol)', latex: '1.497 \\times 44.009 = 65.9\\ \\text{g}' },
      ],
      answer: 'ได้ CO₂ 65.9 g',
    },

    { kind: 'heading', id: 'gas-and-solution', text: 'การคำนวณเกี่ยวกับปริมาตรแก๊สและความเข้มข้น' },
    {
      kind: 'list',
      items: [
        '**แก๊สที่ STP:** แก๊ส 1 mol มีปริมาตร 22.4 dm³ ที่ 0 °C และ 1 atm (บทที่ 4) จึงแปลงจำนวนโมลของแก๊สเป็นปริมาตรได้ ใช้ได้เฉพาะเมื่อปฏิกิริยาอยู่ที่ STP',
        '**แก๊สกับแก๊ส:** ที่อุณหภูมิและความดันเดียวกัน แก๊สปริมาตรเท่ากันมีจำนวนอนุภาคเท่ากัน สัมประสิทธิ์จึงเป็นอัตราส่วนโดยปริมาตรของแก๊สด้วย แต่ปริมาตรรวมไม่จำเป็นต้องคงเดิม',
        '**สารละลาย:** จำนวนโมล = ความเข้มข้น (mol/dm³) × ปริมาตร (dm³) แล้วใช้อัตราส่วนโดยโมลตามปกติ',
      ],
    },
    {
      kind: 'example',
      title: 'แก๊สออกซิเจนจาก H₂O₂',
      problem: 'H₂O₂ 6.80 g สลายตัวตามสมการ 2H₂O₂ → 2H₂O + O₂ ได้แก๊สออกซิเจนกี่ลูกบาศก์เดซิเมตรที่ STP',
      steps: [
        { label: 'โมลของ H₂O₂ (M = 34.014 g/mol)', latex: '\\frac{6.80}{34.014} = 0.1999\\ \\text{mol}' },
        { label: 'อัตราส่วน O₂ : H₂O₂ = 1 : 2', latex: '0.1999 \\div 2 = 0.09996\\ \\text{mol}' },
        { label: 'ปริมาตรที่ STP', latex: '0.09996 \\times 22.4 = 2.24\\ \\text{dm}^3' },
      ],
      answer: 'ได้แก๊สออกซิเจน 2.24 dm³ ที่ STP',
    },
    {
      kind: 'example',
      title: 'ปริมาตรสารละลายที่ทำปฏิกิริยาพอดีกัน',
      problem: 'ต้องใช้สารละลาย NaOH 0.100 mol/dm³ กี่มิลลิลิตร จึงทำปฏิกิริยาพอดีกับสารละลาย HCl 0.200 mol/dm³ ปริมาตร 25.0 mL (NaOH + HCl → NaCl + H₂O)',
      steps: [
        { label: 'โมลของ HCl', latex: '0.200 \\times 0.0250 = 0.00500\\ \\text{mol}' },
        { label: 'อัตราส่วน NaOH : HCl = 1 : 1', latex: '0.00500\\ \\text{mol NaOH}' },
        { label: 'ปริมาตรของ NaOH', latex: '\\frac{0.00500}{0.100} = 0.0500\\ \\text{dm}^3 = 50.0\\ \\text{mL}' },
      ],
      answer: 'ใช้สารละลาย NaOH 50.0 mL',
    },

    { kind: 'heading', id: 'multi-step', text: 'ปฏิกิริยาหลายขั้นตอน' },
    {
      kind: 'text',
      text: 'บางกระบวนการเกิดหลายขั้นต่อกัน ผลิตภัณฑ์ของขั้นหนึ่งเป็นสารตั้งต้นของขั้นถัดไป ความสัมพันธ์ระหว่างสารตั้งต้นแรกกับผลิตภัณฑ์สุดท้ายหาได้จากสัมประสิทธิ์ของ **สมการเคมีรวม** ตัวอย่างคือกระบวนการออสต์วาลด์ที่เปลี่ยนแอมโมเนียเป็นกรดไนตริกสามขั้น',
    },
    {
      kind: 'equation',
      id: 'ostwald-1',
      caption: 'ขั้นที่ 1 (ตัวเร่งปฏิกิริยา Pt–Rh)',
      equation: { kind: 'chemical', reactants: [{ formula: 'NH3', coef: 4 }, { formula: 'O2', coef: 5 }], products: [{ formula: 'NO', coef: 4 }, { formula: 'H2O', coef: 6 }], arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'ostwald-2',
      caption: 'ขั้นที่ 2',
      equation: { kind: 'chemical', reactants: [{ formula: 'NO', coef: 2 }, { formula: 'O2' }], products: [{ formula: 'NO2', coef: 2 }], arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'ostwald-3',
      caption: 'ขั้นที่ 3 (NO ที่เกิดขึ้นนำกลับไปใช้ใหม่)',
      equation: { kind: 'chemical', reactants: [{ formula: 'NO2', coef: 3 }, { formula: 'H2O' }], products: [{ formula: 'HNO3', coef: 2 }, { formula: 'NO' }], arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'ostwald-overall',
      caption: 'สมการรวม: NH₃ 1 mol ให้ HNO₃ 1 mol',
      equation: { kind: 'chemical', reactants: [{ formula: 'NH3' }, { formula: 'O2', coef: 2 }], products: [{ formula: 'HNO3' }, { formula: 'H2O' }], arrow: 'forward' },
    },

    { kind: 'heading', id: 'limiting', text: 'สารกำหนดปริมาณ' },
    {
      kind: 'text',
      text: 'เมื่อสารตั้งต้นไม่ได้มีในอัตราส่วนพอดีกับสมการ สารที่หมดก่อนเรียกว่า **สารกำหนดปริมาณ** เพราะเป็นตัวกำหนดว่าจะได้ผลิตภัณฑ์มากที่สุดเท่าใด ปฏิกิริยาหยุดเมื่อสารนี้หมด ส่วนสารตั้งต้นอื่นมีมากเกินพอและเหลืออยู่ เหมือนการทำแพนเค้กที่มีแป้งมากแต่มีไข่น้อย จำนวนไข่จะกำหนดว่าทำได้กี่ชุด',
    },
    {
      kind: 'steps',
      title: 'หาสารกำหนดปริมาณ',
      steps: [
        { title: 'เปลี่ยนเป็นโมล', text: 'เปลี่ยนปริมาณของสารตั้งต้นทุกตัวเป็นจำนวนโมล (เทียบกันด้วยโมล ไม่ใช่กรัม)' },
        { title: 'ดูว่าต้องใช้เท่าไร', text: 'ใช้อัตราส่วนโดยโมลหาว่าสารหนึ่งต้องใช้อีกสารหนึ่งกี่โมลจึงจะหมดพอดี' },
        { title: 'เทียบกับที่มี', text: 'สารที่มีไม่พอคือสารกำหนดปริมาณ' },
        { title: 'คำนวณต่อ', text: 'คำนวณผลิตภัณฑ์จากสารกำหนดปริมาณ และหาสารที่เหลือ = ที่มี − ที่ใช้ไป' },
      ],
    },
    {
      kind: 'example',
      title: 'สังเคราะห์แอมโมเนียจาก N₂ 28.0 g และ H₂ 9.0 g',
      problem: 'ผสม N₂ 28.0 g กับ H₂ 9.0 g (N₂ + 3H₂ → 2NH₃) สารใดเป็นสารกำหนดปริมาณ ได้ NH₃ กี่กรัม และสารใดเหลือเท่าไร',
      steps: [
        { label: 'โมลของสารตั้งต้น', latex: '\\text{N}_2: \\frac{28.0}{28.014} = 0.9995 \\qquad \\text{H}_2: \\frac{9.0}{2.016} = 4.464' },
        { label: 'N₂ 0.9995 mol ต้องใช้ H₂', latex: '0.9995 \\times 3 = 2.999\\ \\text{mol} < 4.464' },
        { label: 'H₂ มีเกินพอ N₂ จึงเป็นสารกำหนดปริมาณ NH₃ ที่ได้', latex: '0.9995 \\times 2 = 1.999\\ \\text{mol} \\times 17.031 = 34.0\\ \\text{g}' },
        { label: 'H₂ ที่เหลือ', latex: '4.464 - 2.999 = 1.466\\ \\text{mol} \\times 2.016 = 2.96\\ \\text{g}' },
      ],
      answer: 'N₂ เป็นสารกำหนดปริมาณ ได้ NH₃ 34.0 g และ H₂ เหลือ 2.96 g',
    },
    {
      kind: 'simulator',
      simulatorId: 'limiting-reagent',
      note: 'ใส่ปริมาณของสารตั้งต้นเป็นกรัม โมล ปริมาตรแก๊ส หรือสารละลาย แล้วดูภาพอนุภาคก่อนและหลังปฏิกิริยา',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'สารที่มีมวลน้อยกว่าไม่จำเป็นต้องหมดก่อน',
      text: 'ในตัวอย่างข้างบน H₂ มีมวลน้อยกว่า N₂ มากแต่ยังเหลือ เพราะการเทียบต้องใช้จำนวนโมลและอัตราส่วนในสมการ ไม่ใช่มวล',
    },

    { kind: 'heading', id: 'percent-yield', text: 'ผลได้ทางทฤษฎีและผลได้ร้อยละ' },
    {
      kind: 'list',
      items: [
        '**ผลได้ทางทฤษฎี** คือปริมาณผลิตภัณฑ์มากที่สุดที่คำนวณได้จากสารกำหนดปริมาณ',
        '**ผลได้จริง** คือปริมาณที่ได้จากการทดลองจริง',
        '**ผลได้ร้อยละ** = ผลได้จริง ÷ ผลได้ทางทฤษฎี × 100',
      ],
    },
    { kind: 'formulaRef', id: 'percent-yield' },
    {
      kind: 'text',
      text: 'ผลได้จริงมักน้อยกว่าผลได้ทางทฤษฎี เช่น สารหกหรือสูญหายระหว่างทดลอง ปฏิกิริยาไม่เกิดสมบูรณ์ หรือมีปฏิกิริยาข้างเคียงที่ให้สารอื่น ถ้าชั่งได้เกินร้อยละ 100 แปลว่าผลิตภัณฑ์อาจไม่บริสุทธิ์ (มีสารอื่นปน) ยังเปียกตัวทำละลาย เช่น น้ำ หรือชั่งผิด ไม่ใช่ว่าได้ผลิตภัณฑ์มากกว่าที่เป็นไปได้',
    },
    {
      kind: 'equation',
      id: 'esterification',
      caption: 'กรดแอซีติกกับเอทานอลให้เอทิลแอซีเตตและน้ำ',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C2H4O2', display: 'CH3COOH' }, { formula: 'C2H6O', display: 'C2H5OH' }],
        products: [{ formula: 'C4H8O2', display: 'CH3COOC2H5' }, { formula: 'H2O', display: 'H2O' }],
        arrow: 'equilibrium',
      },
    },
    {
      kind: 'example',
      title: 'ผลได้ร้อยละของเอทิลแอซีเตต',
      problem: 'ใช้กรดแอซีติก 120 g (2.0 mol) กับเอทานอล 230 g (5.0 mol) ได้เอทิลแอซีเตต 132 g ผลได้ร้อยละเท่าใด',
      steps: [
        { label: 'อัตราส่วน 1 : 1 กรดแอซีติกมีน้อยกว่า จึงเป็นสารกำหนดปริมาณ', latex: '2.0\\ \\text{mol} \\rightarrow 2.0\\ \\text{mol เอทิลแอซีเตต}' },
        { label: 'ผลได้ทางทฤษฎี (M = 88.106 g/mol)', latex: '2.0 \\times 88.106 = 176\\ \\text{g}' },
        { label: 'ผลได้ร้อยละ', latex: '\\frac{132}{176} \\times 100 = 75\\%' },
      ],
      answer: 'ผลได้ร้อยละประมาณ 75',
    },
  ],

  formulas: [
    {
      id: 'mole-ratio',
      name: 'อัตราส่วนโดยโมล',
      latex: 'n_B = n_A \\times \\frac{b}{a}',
      variables: [
        { symbol: 'n_A, n_B', meaning: 'จำนวนโมลของสาร A และ B', unit: 'mol' },
        { symbol: 'a, b', meaning: 'สัมประสิทธิ์ของ A และ B ในสมการที่ดุลแล้ว', unit: '–' },
      ],
      conditions: ['ใช้สมการที่ดุลแล้วเท่านั้น'],
    },
    {
      id: 'percent-yield',
      name: 'ผลได้ร้อยละ',
      latex: '\\text{ผลได้ร้อยละ} = \\frac{\\text{ผลได้จริง}}{\\text{ผลได้ทางทฤษฎี}} \\times 100',
      variables: [
        { symbol: '\\text{ผลได้จริง}', meaning: 'ปริมาณผลิตภัณฑ์ที่ได้จากการทดลอง', unit: 'g หรือ mol' },
        { symbol: '\\text{ผลได้ทางทฤษฎี}', meaning: 'ปริมาณมากที่สุดที่คำนวณได้จากสารกำหนดปริมาณ (หน่วยเดียวกับผลได้จริง)', unit: 'g หรือ mol' },
      ],
    },
  ],

  simulators: ['equation-balancer', 'limiting-reagent'],

  practice: [
    {
      id: 'p1',
      prompt: 'ดุลสมการ Al + O₂ → Al₂O₃',
      hint: 'เริ่มจาก O ซึ่งมี 2 ทางซ้ายและ 3 ทางขวา',
      solution: [
        { label: 'O: ทำให้เป็น 6 ทั้งสองข้าง', latex: '\\text{Al} + 3\\text{O}_2 \\rightarrow 2\\text{Al}_2\\text{O}_3' },
        { label: 'Al: ขวามี 4 จึงใส่ 4 หน้า Al', latex: '4\\text{Al} + 3\\text{O}_2 \\rightarrow 2\\text{Al}_2\\text{O}_3' },
      ],
      answer: '4Al + 3O₂ → 2Al₂O₃',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'สลายตัว KClO₃ 24.5 g ตามสมการ 2KClO₃ → 2KCl + 3O₂ จะได้ O₂ กี่กรัม',
      solution: [
        { label: 'โมลของ KClO₃ (M = 122.545 g/mol)', latex: '\\frac{24.5}{122.545} = 0.1999\\ \\text{mol}' },
        { label: 'อัตราส่วน O₂ : KClO₃ = 3 : 2', latex: '0.1999 \\times \\frac{3}{2} = 0.2999\\ \\text{mol}' },
        { label: 'มวลของ O₂', latex: '0.2999 \\times 31.998 = 9.60\\ \\text{g}' },
      ],
      answer: 'ได้ O₂ 9.60 g',
      difficulty: 2,
    },
    {
      id: 'p3',
      prompt: 'ผสม Fe₂O₃ 160 g กับ CO 56 g (Fe₂O₃ + 3CO → 2Fe + 3CO₂) สารใดเป็นสารกำหนดปริมาณ และได้เหล็กกี่กรัม',
      solution: [
        { label: 'โมลของสารตั้งต้น', latex: '\\text{Fe}_2\\text{O}_3: \\frac{160}{159.687} = 1.002 \\qquad \\text{CO}: \\frac{56}{28.010} = 1.999' },
        { label: 'Fe₂O₃ 1.002 mol ต้องใช้ CO 3.006 mol แต่มีเพียง 1.999 mol', latex: '\\text{CO เป็นสารกำหนดปริมาณ}' },
        { label: 'เหล็กที่ได้', latex: '1.999 \\times \\frac{2}{3} = 1.333\\ \\text{mol} \\times 55.845 = 74.4\\ \\text{g}' },
      ],
      answer: 'CO เป็นสารกำหนดปริมาณ ได้เหล็ก 74.4 g',
      difficulty: 3,
    },
    {
      id: 'p4',
      prompt: 'กระบวนการออสต์วาลด์ใช้แอมโมเนีย 34.0 g ถ้าทุกขั้นเกิดสมบูรณ์จะได้กรดไนตริก (HNO₃) กี่กรัม',
      hint: 'ใช้สมการรวม NH₃ + 2O₂ → HNO₃ + H₂O',
      solution: [
        { label: 'โมลของ NH₃ (M = 17.031 g/mol)', latex: '\\frac{34.0}{17.031} = 1.996\\ \\text{mol}' },
        { label: 'อัตราส่วน HNO₃ : NH₃ = 1 : 1 มวลของ HNO₃ (M = 63.012 g/mol)', latex: '1.996 \\times 63.012 = 126\\ \\text{g}' },
      ],
      answer: 'ได้ HNO₃ 126 g (ผลได้ทางทฤษฎี)',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'เมื่อดุลสมการ C₃H₈ + O₂ → CO₂ + H₂O ด้วยจำนวนเต็มที่น้อยที่สุด สัมประสิทธิ์ของ O₂ เป็นเท่าใด',
      options: [
        { text: '5', correct: true, value: 5 },
        { text: '3', value: 3, whyWrong: 'เป็นสัมประสิทธิ์ของ CO₂ ต้องนับ O ทางขวา: 3(2) + 4(1) = 10 อะตอม' },
        { text: '4', value: 4, whyWrong: 'เป็นสัมประสิทธิ์ของ H₂O' },
        { text: '10', value: 10, whyWrong: 'O ทางขวามี 10 อะตอม แต่ O₂ หนึ่งโมเลกุลมี 2 อะตอม จึงใช้ 5 โมเลกุล' },
      ],
      check: { fn: 'balanceCoefficient', args: { equation: 'C3H8 + O2 -> CO2 + H2O', index: 1 } },
      explanation: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O: O ทางขวา = 6 + 4 = 10 อะตอม จึงต้องใช้ O₂ 5 โมเลกุล',
      anchor: 'balancing',
      topic: 'การดุลสมการ',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'truefalse',
      prompt: 'ดุลสมการ H₂ + O₂ → H₂O ได้โดยเปลี่ยน H₂O เป็น H₂O₂',
      correct: false,
      explanation: 'ห้ามเปลี่ยนตัวเลขห้อยในสูตร เพราะ H₂O₂ เป็นคนละสารกับ H₂O ต้องเติมสัมประสิทธิ์: 2H₂ + O₂ → 2H₂O',
      anchor: 'balancing',
      topic: 'การดุลสมการ',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'multi',
      prompt: 'ในปฏิกิริยาเคมีที่ดุลแล้ว ปริมาณใดเท่ากันทั้งก่อนและหลังปฏิกิริยาเสมอ (เลือกได้หลายข้อ)',
      options: [
        { text: 'จำนวนอะตอมของแต่ละธาตุ', correct: true },
        { text: 'มวลรวม', correct: true },
        { text: 'จำนวนโมเลกุลทั้งหมด', whyWrong: 'เช่น N₂ + 3H₂ → 2NH₃ มี 4 โมเลกุลทางซ้ายแต่ 2 โมเลกุลทางขวา' },
        { text: 'ปริมาตรรวมของแก๊ส', whyWrong: 'ปริมาตรแก๊สเป็นไปตามจำนวนโมลของแก๊ส ซึ่งไม่จำเป็นต้องเท่ากันทั้งสองข้าง' },
      ],
      explanation: 'อะตอมจัดเรียงตัวใหม่โดยไม่เกิดหรือหายไป จำนวนอะตอมและมวลรวมจึงคงเดิม แต่จำนวนโมเลกุลและปริมาตรแก๊สอาจเปลี่ยน',
      anchor: 'mole-ratio',
      topic: 'ความหมายของสมการเคมี',
      difficulty: 2,
    },
    {
      id: 'q4',
      type: 'numerical',
      prompt: 'เผาโพรเพน (C₃H₈) 11.0 g ในออกซิเจนที่มากเกินพอ จะได้ CO₂ กี่กรัม',
      answer: 32.9,
      unit: 'g',
      tolerance: 0.01,
      check: { fn: 'theoreticalYieldMass', args: { equation: 'C3H8 + O2 -> CO2 + H2O', masses: '11.0,1000', product: 0 } },
      explanation: 'โพรเพน 11.0 ÷ 44.097 = 0.2494 mol ได้ CO₂ 3 เท่า = 0.7484 mol × 44.009 = 32.9 g',
      anchor: 'mass-calculations',
      topic: 'การคำนวณเกี่ยวกับมวล',
      difficulty: 2,
    },
    {
      id: 'q5',
      type: 'numerical',
      prompt: 'H₂O₂ 3.40 g สลายตัวตามสมการ 2H₂O₂ → 2H₂O + O₂ ได้แก๊ส O₂ กี่ลูกบาศก์เดซิเมตรที่ STP',
      answer: 1.12,
      unit: 'dm³',
      tolerance: 0.01,
      explanation: 'H₂O₂ 3.40 ÷ 34.014 = 0.09996 mol ได้ O₂ ครึ่งหนึ่ง = 0.04998 mol × 22.4 = 1.12 dm³',
      anchor: 'gas-and-solution',
      topic: 'การคำนวณเกี่ยวกับปริมาตรแก๊ส',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'numerical',
      prompt: 'ต้องใช้สารละลาย NaOH 0.250 mol/dm³ กี่มิลลิลิตร จึงทำปฏิกิริยาพอดีกับสารละลาย HCl 0.100 mol/dm³ ปริมาตร 50.0 mL (NaOH + HCl → NaCl + H₂O)',
      answer: 20,
      unit: 'mL',
      tolerance: 0.01,
      explanation: 'HCl 0.100 × 0.0500 = 0.00500 mol ใช้ NaOH เท่ากัน ปริมาตร = 0.00500 ÷ 0.250 = 0.0200 dm³ = 20.0 mL',
      anchor: 'gas-and-solution',
      topic: 'การคำนวณเกี่ยวกับความเข้มข้น',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'mcq',
      prompt: 'ผสม Fe₂O₃ 160 g กับ CO 56 g (Fe₂O₃ + 3CO → 2Fe + 3CO₂) สารใดเป็นสารกำหนดปริมาณ',
      options: [
        { text: 'CO', correct: true, value: 1 },
        { text: 'Fe₂O₃', value: 0, whyWrong: 'Fe₂O₃ 1.00 mol ต้องใช้ CO 3.00 mol แต่มี CO เพียง 2.00 mol Fe₂O₃ จึงเหลือ' },
        { text: 'ทั้งสองหมดพร้อมกัน', value: -1, whyWrong: 'จะหมดพร้อมกันได้ต้องมีอัตราส่วนโมล 1 : 3 พอดี แต่ที่นี่เป็น 1 : 2' },
      ],
      check: { fn: 'limitingReagentIndex', args: { equation: 'Fe2O3 + CO -> Fe + CO2', masses: '160,56' } },
      explanation: 'Fe₂O₃ 160 ÷ 159.687 = 1.00 mol ส่วน CO 56 ÷ 28.010 = 2.00 mol CO ต้องการ 3 เท่าของ Fe₂O₃ แต่มีไม่ถึง CO จึงหมดก่อน',
      anchor: 'limiting',
      topic: 'สารกำหนดปริมาณ',
      difficulty: 2,
    },
    {
      id: 'q8',
      type: 'problem',
      prompt: 'ผสม N₂ 14.0 g กับ H₂ 6.0 g (N₂ + 3H₂ → 2NH₃)',
      given: ['N 14.007', 'H 1.008'],
      steps: [
        { prompt: 'จำนวนโมลของ N₂', answer: 0.4998, unit: 'mol', tolerance: 0.01, check: { fn: 'molesFromMass', args: { mass: 14, formula: 'N2' } } },
        { prompt: 'มวลของ NH₃ ที่ได้มากที่สุด (ผลได้ทางทฤษฎี)', answer: 17.0, unit: 'g', tolerance: 0.01, check: { fn: 'theoreticalYieldMass', args: { equation: 'N2 + H2 -> NH3', masses: '14.0,6.0', product: 0 } } },
      ],
      explanation: 'N₂ 0.4998 mol ต้องการ H₂ 1.499 mol แต่มี H₂ 6.0 ÷ 2.016 = 2.98 mol N₂ จึงเป็นสารกำหนดปริมาณ ได้ NH₃ 0.9995 mol × 17.031 = 17.0 g',
      anchor: 'limiting',
      topic: 'สารกำหนดปริมาณ',
      difficulty: 3,
    },
    {
      id: 'q9',
      type: 'numerical',
      prompt: 'ปฏิกิริยาหนึ่งมีผลได้ทางทฤษฎี 74.4 g แต่ทดลองได้จริง 59.5 g ผลได้ร้อยละเท่าใด',
      answer: 80,
      unit: '%',
      tolerance: 0.01,
      check: { fn: 'percentYield', args: { actual: 59.5, theoretical: 74.4 } },
      explanation: 'ผลได้ร้อยละ = 59.5 ÷ 74.4 × 100 = 80.0%',
      anchor: 'percent-yield',
      topic: 'ผลได้ร้อยละ',
      difficulty: 1,
    },
    {
      id: 'q10',
      type: 'truefalse',
      prompt: 'ถ้าคำนวณผลได้ร้อยละได้มากกว่า 100 แปลว่าการทดลองครั้งนั้นได้ผลิตภัณฑ์มากเป็นพิเศษ',
      correct: false,
      explanation: 'ผลได้ทางทฤษฎีคือปริมาณมากที่สุดที่เป็นไปได้ ถ้าชั่งได้เกิน แปลว่าผลิตภัณฑ์อาจไม่บริสุทธิ์ ยังไม่แห้ง หรือชั่งผิด',
      anchor: 'percent-yield',
      topic: 'ผลได้ร้อยละ',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'mcq',
      prompt: 'กระบวนการออสต์วาลด์มีสมการรวม NH₃ + 2O₂ → HNO₃ + H₂O ถ้าใช้ NH₃ 2.0 mol และทุกขั้นเกิดสมบูรณ์ จะได้ HNO₃ กี่โมล',
      options: [
        { text: '2.0 mol', correct: true },
        { text: '4.0 mol', whyWrong: 'สมการรวมมีอัตราส่วน NH₃ : HNO₃ = 1 : 1 ไม่ใช่ 1 : 2' },
        { text: '1.0 mol', whyWrong: 'ใช้อัตราส่วนผิด NH₃ 1 mol ให้ HNO₃ 1 mol' },
        { text: '0.67 mol', whyWrong: 'ใช้สัมประสิทธิ์ของขั้นที่ 3 (3NO₂ → 2HNO₃) แทนสมการรวม' },
      ],
      explanation: 'ปฏิกิริยาหลายขั้นใช้สัมประสิทธิ์ของสมการรวม NH₃ : HNO₃ = 1 : 1 จึงได้ HNO₃ 2.0 mol',
      anchor: 'multi-step',
      topic: 'ปฏิกิริยาหลายขั้นตอน',
      difficulty: 2,
    },
    {
      id: 'q12',
      type: 'conceptual',
      prompt: 'บอกเหตุผลอย่างน้อยสองข้อที่ทำให้ผลได้จริงจากการทดลองน้อยกว่าผลได้ทางทฤษฎี',
      keywords: ['สูญหาย', 'ไม่สมบูรณ์', 'ปฏิกิริยาข้างเคียง'],
      sampleAnswer: 'สารบางส่วนหกหรือสูญหายระหว่างการทดลองและการแยกผลิตภัณฑ์ ปฏิกิริยาเกิดไม่สมบูรณ์ และอาจมีปฏิกิริยาข้างเคียงที่เปลี่ยนสารตั้งต้นบางส่วนไปเป็นสารอื่น',
      scored: false,
      explanation: 'ผลได้ทางทฤษฎีคิดว่าสารกำหนดปริมาณเปลี่ยนเป็นผลิตภัณฑ์ทั้งหมดและไม่มีการสูญหาย ซึ่งในการทดลองจริงแทบไม่เกิดขึ้น',
      anchor: 'percent-yield',
      topic: 'ผลได้ร้อยละ',
      difficulty: 1,
    },
  ],

  applications: [
    {
      title: 'เชื้อเพลิง',
      text: 'เตาย่างใช้โพรเพนและตะเกียงแอลกอฮอล์ใช้เอทานอล การเผาไหม้ที่สมบูรณ์ของสารประกอบไฮโดรคาร์บอนให้ CO₂ และไอน้ำ สมการที่ดุลแล้วบอกได้ว่าเชื้อเพลิงแต่ละกรัมต้องใช้ออกซิเจนเท่าไรและให้ CO₂ เท่าไร',
    },
    {
      title: 'ถุงลมนิรภัย',
      text: 'ถุงลมนิรภัยแบบเดิมใช้โซเดียมเอไซด์ (NaN₃) ซึ่งสลายตัวให้แก๊สไนโตรเจน 2NaN₃ → 2Na + 3N₂ จากนั้นโซเดียมทำปฏิกิริยากับ KNO₃ ให้แก๊สไนโตรเจนเพิ่ม และขั้นสุดท้ายเปลี่ยนออกไซด์ที่ว่องไวให้เป็นซิลิเกตที่ค่อนข้างเฉื่อย เป็นตัวอย่างของปฏิกิริยาหลายขั้นตอนที่ใช้ทุกวัน',
    },
    {
      title: 'อุตสาหกรรมและยา',
      text: 'ในกระบวนการฮาเบอร์ แก๊สที่ผ่านตัวเร่งปฏิกิริยาแต่ละรอบเปลี่ยนเป็นแอมโมเนียได้ประมาณร้อยละ 15 แก๊สที่ยังไม่ทำปฏิกิริยาจึงถูกนำกลับมาผ่านใหม่ ส่วนการผลิตยามักมีหลายขั้นตอน ขั้นที่ผลได้ต่ำทำให้สิ้นเปลืองสารตั้งต้นและค่าใช้จ่าย ผลได้ร้อยละจึงสำคัญมาก',
    },
  ],

  importance:
    'ปริมาณสัมพันธ์คือคณิตศาสตร์ของปฏิกิริยาเคมี ใช้ตั้งแต่การเตรียมสารในห้องปฏิบัติการ การคำนวณเชื้อเพลิง ไปจนถึงการออกแบบโรงงานให้ใช้สารตั้งต้นคุ้มค่าที่สุด และเป็นพื้นฐานของบทแก๊ส อัตราการเกิดปฏิกิริยา สมดุล กรด-เบส และเคมีไฟฟ้า',

  funFacts: [
    'ในปี 2018 ทั่วโลกผลิตแอมโมเนียด้วยกระบวนการฮาเบอร์ประมาณ 230 ล้านตัน',
    'ถุงลมนิรภัยแบบเดิมเกิดปฏิกิริยาสามขั้น ขั้นสุดท้ายเปลี่ยนออกไซด์ที่ว่องไวให้เป็นซิลิเกตที่ค่อนข้างเฉื่อย',
  ],

  furtherReading: [
    {
      title: 'Determining the Limiting Reactant (CK-12, LibreTexts)',
      detail: 'ตัวอย่างการหาสารกำหนดปริมาณและสารที่เหลือ (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.08%3A_Determining_the_Limiting_Reactant',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.4 เล่ม 2', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 6 ปริมาณสัมพันธ์ (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) สาระที่ 2 ผลการเรียนรู้ ม.4 ข้อ 1–7', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/34/', accessed: '2026-12-04', detail: 'หน้า flippingbook 34–35' },
    { kind: 'web', title: '11.2: Chemical Equations', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/11%3A_Chemical_Reactions/11.02%3A_Chemical_Equations', accessed: '2026-12-04' },
    { kind: 'web', title: '11.3: Balancing Equations', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/11%3A_Chemical_Reactions/11.03%3A_Balancing_Equations', accessed: '2026-12-04' },
    { kind: 'web', title: '11.6: Combustion Reactions', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/11%3A_Chemical_Reactions/11.06%3A_Combustion_Reactions', accessed: '2026-12-04' },
    { kind: 'web', title: 'Chemical equation', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Chemical_equation', accessed: '2026-12-04', detail: 'เสริม: การดุลด้วยระบบสมการเชิงเส้นและการดุลประจุ' },
    { kind: 'web', title: 'Think Linear Algebra, Chapter 6: Null Space', publisher: 'A. B. Downey (CC BY-NC-SA 4.0)', url: 'https://allendowney.github.io/ThinkLinearAlgebra/nullspace.html', accessed: '2026-12-04', detail: 'เสริม: สมการที่ดุลได้หลายแบบ' },
    { kind: 'web', title: 'Balancing a Chemical Reaction', publisher: 'scipython.com', url: 'https://scipython.com/chem/articles/balancing-a-chemical-reaction/', accessed: '2026-12-04', detail: 'เสริม: กรณีดุลไม่ได้และดุลได้หลายแบบ' },
    { kind: 'web', title: '12.1: Everyday Stoichiometry', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.01%3A_Everyday_Stoichiometry', accessed: '2026-12-04' },
    { kind: 'web', title: '12.2: Mole Ratios', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.02%3A_Mole_Ratios', accessed: '2026-12-04' },
    { kind: 'web', title: '12.4: Mass-Mass Stoichiometry', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.04%3A_Mass-Mass_Stoichiometry', accessed: '2026-12-04' },
    { kind: 'web', title: '12.5: Volume-Volume Stoichiometry', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.05%3A_Volume-Volume_Stoichiometry', accessed: '2026-12-04' },
    { kind: 'web', title: '12.6: Mass-Volume Stoichiometry', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.06%3A_Mass-Volume_Stoichiometry', accessed: '2026-12-04' },
    { kind: 'web', title: '13.8: Solution Stoichiometry', publisher: 'H. Agnew, SCC: CHEM 300 Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Courses/Sacramento_City_College/SCC%3A_CHEM_300_-_Beginning_Chemistry/SCC%3A_CHEM_300_-_Beginning_Chemistry_(Alviar-Agnew)/13%3A_Solutions/13.08%3A_Solution_Stoichiometry', accessed: '2026-12-04' },
    { kind: 'web', title: '12.7: Limiting Reactant', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.07%3A_Limiting_Reactant', accessed: '2026-12-04' },
    { kind: 'web', title: '12.8: Determining the Limiting Reactant', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.08%3A_Determining_the_Limiting_Reactant', accessed: '2026-12-04' },
    { kind: 'web', title: '12.9: Theoretical Yield and Percent Yield', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/12%3A_Stoichiometry/12.09%3A_Theoretical_Yield_and_Percent_Yield', accessed: '2026-12-04' },
    { kind: 'web', title: '4.5: Other Practical Matters in Reactions', publisher: 'Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Under_Construction/Purgatory/Dependency_Depot/Unit_II%3A_Chemical_Reactions/4%3A_Chemical_Reactions/4.5%3A_Other_Practical_Matters_in_Reactions', accessed: '2026-12-04', detail: 'ผลได้เกินร้อยละ 100 เพราะผลิตภัณฑ์ยังเปียกหรือชั่งผิด' },
    { kind: 'web', title: 'Yield (chemistry)', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Yield_(chemistry)', accessed: '2026-12-04', detail: 'ตัวอย่างเอสเทอริฟิเคชันผลได้ร้อยละ 75' },
    { kind: 'web', title: 'Ostwald process', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Ostwald_process', accessed: '2026-12-04', detail: 'สมการสามขั้นและสมการรวม' },
    { kind: 'web', title: 'Haber process', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Haber_process', accessed: '2026-12-04', detail: 'การเปลี่ยนรอบละประมาณร้อยละ 15 และปริมาณการผลิตปี 2018' },
    { kind: 'web', title: 'Airbag', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Airbag', accessed: '2026-12-04', detail: 'ปฏิกิริยาของโซเดียมเอไซด์สามขั้น' },
  ],

  keywords: ['ปริมาณสัมพันธ์', 'สมการเคมี', 'ดุลสมการ', 'สัมประสิทธิ์', 'อัตราส่วนโดยโมล', 'กฎทรงมวล', 'สารกำหนดปริมาณ', 'ผลได้ทางทฤษฎี', 'ผลได้ร้อยละ', 'ปฏิกิริยาหลายขั้นตอน', 'STP'],
};
