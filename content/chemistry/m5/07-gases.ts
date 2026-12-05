import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 7 แก๊สและสมบัติของแก๊ส
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch07.md (เข้าถึง 2026-12-04) และ DECISIONS D-020
 * K = °C + 273 (D-021) และ R = 0.08206 dm³·atm/(mol·K) ตาม D-020 · ตัวเลขในโจทย์คำนวณจาก engine (check)
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm5-07',
  grade: 'm5',
  number: 7,
  slug: 'gases',
  title: 'แก๊สและสมบัติของแก๊ส',
  titleEn: 'Gases',
  tagline: 'ความดัน ปริมาตร อุณหภูมิ และจำนวนโมลของแก๊สเกี่ยวข้องกันอย่างไร และทำไมแก๊สเบาจึงแพร่เร็วกว่า',
  strand: 'reactions',
  estimatedMinutes: 160,
  difficulty: 2,
  objectives: [
    'อธิบายและคำนวณปริมาตร ความดัน หรืออุณหภูมิของแก๊สตามกฎของบอยล์ กฎของชาร์ล และกฎของเกย์-ลูสแซก',
    'คำนวณปริมาตร ความดัน หรืออุณหภูมิของแก๊สตามกฎรวมแก๊ส',
    'คำนวณปริมาตร ความดัน อุณหภูมิ จำนวนโมล หรือมวลของแก๊สตามกฎของอาโวกาโดรและกฎแก๊สอุดมคติ',
    'คำนวณความดันย่อยหรือจำนวนโมลของแก๊สในแก๊สผสมด้วยกฎความดันย่อยของดอลตัน',
    'อธิบายการแพร่ของแก๊สด้วยทฤษฎีจลน์ของแก๊ส และคำนวณเปรียบเทียบอัตราการแพร่ด้วยกฎของเกรแฮม',
    'สืบค้นและนำเสนอการใช้ประโยชน์ของสมบัติของแก๊สในชีวิตประจำวันและอุตสาหกรรม',
  ],
  prerequisites: ['m4-04', 'm4-06'],
  learn: [
    {
      kind: 'lead',
      text: 'แก๊สต่างจากของแข็งและของเหลวตรงที่บีบอัดได้ง่าย เพราะอนุภาคอยู่ห่างกันมาก สมบัติของแก๊สบอกได้ด้วยตัวแปร 4 ตัว คือ ความดัน (P) ปริมาตร (V) อุณหภูมิ (T) และจำนวนโมล (n) บทนี้ดูว่าตัวแปรเหล่านี้สัมพันธ์กันอย่างไร แล้วใช้ทฤษฎีจลน์ของแก๊สอธิบายว่าทำไมจึงเป็นเช่นนั้น',
    },

    { kind: 'heading', id: 'pressure', text: 'ความดันและหน่วย' },
    {
      kind: 'text',
      text: 'หน่วย SI ของความดันคือพาสคัล (Pa) ซึ่งเป็นความดันที่เล็กมาก จึงนิยมใช้กิโลพาสคัล (kPa) บรรยากาศ (atm) และมิลลิเมตรปรอท (mmHg) ความดันบรรยากาศมาตรฐานคือ 1 atm',
    },
    {
      kind: 'table',
      caption: 'ความสัมพันธ์ของหน่วยความดัน',
      headers: ['หน่วย', 'เท่ากับ'],
      rows: [
        ['1 atm', '760 mmHg = 101.325 kPa = 101 325 Pa'],
        ['1 kPa', '1000 Pa'],
        ['1 torr', 'ถือเท่ากับ 1 mmHg ในระดับนี้'],
      ],
    },
    {
      kind: 'example',
      title: 'แปลงหน่วยความดัน',
      problem: 'ความดัน 380 mmHg เท่ากับกี่ atm และกี่ kPa',
      steps: [
        { label: 'เป็น atm', latex: '\\frac{380}{760} = 0.500\\ \\text{atm}' },
        { label: 'เป็น kPa', latex: '0.500 \\times 101.325 = 50.7\\ \\text{kPa}' },
      ],
      answer: '0.500 atm = 50.7 kPa',
    },

    { kind: 'heading', id: 'kinetic-theory', text: 'ทฤษฎีจลน์ของแก๊ส' },
    {
      kind: 'list',
      ordered: true,
      items: [
        'แก๊สประกอบด้วยอนุภาคเล็กมากจำนวนมหาศาลที่อยู่ห่างกันมากเมื่อเทียบกับขนาด ปริมาตรส่วนใหญ่จึงเป็นที่ว่าง และถือว่าปริมาตรของอนุภาคเองน้อยจนไม่ต้องคิด',
        'อนุภาคเคลื่อนที่ตลอดเวลาอย่างรวดเร็วและไม่เป็นระเบียบ เป็นเส้นตรงจนกว่าจะชนอนุภาคอื่นหรือผนัง',
        'การชนเป็นแบบยืดหยุ่น พลังงานจลน์ส่งต่อกันได้ แต่พลังงานจลน์รวมไม่เปลี่ยน',
        'อนุภาคไม่มีแรงดึงดูดหรือแรงผลักต่อกัน',
        'พลังงานจลน์เฉลี่ยขึ้นกับอุณหภูมิ อุณหภูมิในหน่วยเคลวินแปรผันตรงกับพลังงานจลน์เฉลี่ย อุณหภูมิสูงขึ้น อนุภาคเคลื่อนที่เร็วขึ้นโดยเฉลี่ย',
      ],
    },
    {
      kind: 'text',
      text: 'แก๊สที่เป็นไปตามข้อตกลงทุกข้อพอดีเรียกว่า **แก๊สอุดมคติ** แก๊สจริงมีพฤติกรรมใกล้เคียงแก๊สอุดมคติในสภาวะทั่วไป อุณหภูมิในกฎของแก๊สทุกกฎต้องใช้หน่วย **เคลวิน**: K = °C + 273 (ค่าแน่นอนคือ 273.15 เว็บนี้ใช้ 273 ในการคำนวณทุกบท)',
    },
    {
      kind: 'simulator',
      simulatorId: 'gas-laws',
      note: 'อนุภาคในภาชนะเคลื่อนที่ตามทฤษฎีจลน์ ลองเพิ่มอุณหภูมิแล้วดูว่าอนุภาคเร็วขึ้น หรือเพิ่มความดันแล้วดูว่าปริมาตรลดลง',
    },

    { kind: 'heading', id: 'gas-laws', text: 'กฎของบอยล์ ชาร์ล และเกย์-ลูสแซก' },
    {
      kind: 'table',
      caption: 'กฎของแก๊สเมื่อจำนวนโมลคงที่',
      headers: ['กฎ', 'สิ่งที่คงที่', 'ความสัมพันธ์', 'สมการ'],
      rows: [
        ['บอยล์', 'n และ T', 'ปริมาตรแปรผกผันกับความดัน', 'P₁V₁ = P₂V₂'],
        ['ชาร์ล', 'n และ P', 'ปริมาตรแปรผันตรงกับอุณหภูมิ (K)', 'V₁/T₁ = V₂/T₂'],
        ['เกย์-ลูสแซก', 'n และ V', 'ความดันแปรผันตรงกับอุณหภูมิ (K)', 'P₁/T₁ = P₂/T₂'],
      ],
    },
    {
      kind: 'example',
      title: 'กฎของบอยล์',
      problem: 'แก๊ส 2.00 dm³ ที่ 1.00 atm ถูกอัดที่อุณหภูมิคงที่จนเหลือ 0.500 dm³ ความดันใหม่เป็นเท่าใด',
      steps: [{ label: 'P₁V₁ = P₂V₂', latex: 'P_2 = \\frac{1.00 \\times 2.00}{0.500} = 4.00\\ \\text{atm}' }],
      answer: '4.00 atm (ปริมาตรลดเหลือ 1/4 ความดันจึงเพิ่ม 4 เท่า)',
    },
    {
      kind: 'example',
      title: 'กฎของชาร์ล',
      problem: 'แก๊ส 3.00 dm³ ที่ 27 °C ถูกทำให้ร้อนเป็น 127 °C ที่ความดันคงที่ ปริมาตรใหม่เป็นเท่าใด',
      steps: [
        { label: 'เปลี่ยนเป็นเคลวิน', latex: 'T_1 = 27 + 273 = 300\\ \\text{K} \\qquad T_2 = 127 + 273 = 400\\ \\text{K}' },
        { label: 'V₁/T₁ = V₂/T₂', latex: 'V_2 = 3.00 \\times \\frac{400}{300} = 4.00\\ \\text{dm}^3' },
      ],
      answer: '4.00 dm³',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'ใช้องศาเซลเซียสตรง ๆ ไม่ได้',
      text: 'ถ้าใช้ 27 °C กับ 127 °C จะได้ปริมาตรเพิ่มเกือบ 5 เท่า ซึ่งผิด ความสัมพันธ์แบบแปรผันตรงใช้ได้กับอุณหภูมิสัมบูรณ์ (เคลวิน) เท่านั้น',
    },

    { kind: 'heading', id: 'combined-avogadro', text: 'กฎรวมแก๊สและกฎของอาโวกาโดร' },
    {
      kind: 'list',
      items: [
        '**กฎรวมแก๊ส:** เมื่อจำนวนโมลคงที่ P₁V₁/T₁ = P₂V₂/T₂ ใช้เมื่อความดัน ปริมาตร และอุณหภูมิเปลี่ยนพร้อมกัน',
        '**กฎของอาโวกาโดร:** ที่อุณหภูมิและความดันคงที่ ปริมาตรแปรผันตรงกับจำนวนโมล V₁/n₁ = V₂/n₂ ถ้าเติมแก๊สลงในภาชนะแข็งที่ขยายตัวไม่ได้ ความดันจะเพิ่มแทน',
      ],
    },
    { kind: 'formulaRef', id: 'combined-gas-law' },
    {
      kind: 'example',
      title: 'กฎรวมแก๊ส',
      problem: 'แก๊ส 5.00 dm³ ที่ 1.20 atm และ 300 K ถูกเปลี่ยนเป็น 2.00 atm และ 400 K ปริมาตรใหม่เป็นเท่าใด',
      steps: [{ label: 'P₁V₁/T₁ = P₂V₂/T₂', latex: 'V_2 = 5.00 \\times \\frac{1.20}{2.00} \\times \\frac{400}{300} = 4.00\\ \\text{dm}^3' }],
      answer: '4.00 dm³',
    },

    { kind: 'heading', id: 'ideal-gas', text: 'กฎแก๊สอุดมคติ' },
    {
      kind: 'text',
      text: 'เมื่อรวมกฎทั้งหมดเข้าด้วยกันจะได้ **PV = nRT** โดย R คือค่าคงที่ของแก๊ส ค่าของ R ขึ้นกับหน่วยของความดันและปริมาตรที่ใช้',
    },
    { kind: 'formulaRef', id: 'ideal-gas-law' },
    {
      kind: 'table',
      caption: 'ค่า R ในหน่วยต่าง ๆ',
      headers: ['ค่า R', 'ใช้เมื่อความดันเป็น'],
      rows: [
        ['0.08206 dm³·atm/(mol·K)', 'atm'],
        ['8.314 J/(mol·K) = 8.314 dm³·kPa/(mol·K)', 'kPa'],
        ['62.36 dm³·mmHg/(mol·K)', 'mmHg'],
      ],
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'ค่าละเอียดของ R',
      text: 'ตั้งแต่ปี 2019 ค่า R ในระบบ SI เป็นค่าแน่นอน 8.314 462 618... J/(mol·K) ค่าในตารางเป็นค่าที่ปัดเป็นเลขนัยสำคัญ 4 ตัว',
    },
    {
      kind: 'example',
      title: 'ปริมาตรจาก PV = nRT',
      problem: 'แก๊ส 0.250 mol ที่ 27 °C และ 2.00 atm มีปริมาตรเท่าใด',
      steps: [
        { label: 'อุณหภูมิ', latex: 'T = 27 + 273 = 300\\ \\text{K}' },
        { label: 'V = nRT/P', latex: 'V = \\frac{0.250 \\times 0.08206 \\times 300}{2.00} = 3.08\\ \\text{dm}^3' },
      ],
      answer: '3.08 dm³',
    },

    { kind: 'heading', id: 'partial-pressure', text: 'กฎความดันย่อยของดอลตัน' },
    {
      kind: 'text',
      text: 'ความดันรวมของแก๊สผสมเท่ากับผลรวมของความดันย่อยของแก๊สแต่ละชนิด P_รวม = P₁ + P₂ + … และความดันย่อยของแก๊สแต่ละชนิดเท่ากับเศษส่วนโมลของแก๊สนั้นคูณความดันรวม เช่น อากาศที่ 1.00 atm มีไนโตรเจนประมาณร้อยละ 78 จึงมีความดันย่อยของไนโตรเจนประมาณ 0.78 atm',
    },
    { kind: 'formulaRef', id: 'dalton' },
    {
      kind: 'example',
      title: 'ความดันย่อยในแก๊สผสม',
      problem: 'แก๊สผสมมีไนโตรเจน 2.00 mol และออกซิเจน 0.500 mol ความดันรวม 5.00 atm หาความดันย่อยของออกซิเจน',
      steps: [
        { label: 'เศษส่วนโมลของ O₂', latex: '\\frac{0.500}{2.00 + 0.500} = 0.200' },
        { label: 'ความดันย่อย', latex: '0.200 \\times 5.00 = 1.00\\ \\text{atm}' },
      ],
      answer: 'ความดันย่อยของออกซิเจน 1.00 atm (ของไนโตรเจน 4.00 atm)',
    },

    { kind: 'heading', id: 'diffusion', text: 'การแพร่และกฎของเกรแฮม' },
    {
      kind: 'text',
      text: '**การแพร่** คือการที่อนุภาคเคลื่อนที่จากบริเวณที่มีความเข้มข้นสูงไปยังบริเวณที่มีความเข้มข้นต่ำจนผสมกันทั่ว ตามทฤษฎีจลน์ ที่อุณหภูมิเดียวกันแก๊สทุกชนิดมีพลังงานจลน์เฉลี่ยเท่ากัน แก๊สที่มีมวลน้อยจึงต้องเคลื่อนที่เร็วกว่า **กฎของเกรแฮม** บอกว่าอัตราการแพร่ของแก๊สแปรผกผันกับรากที่สองของมวลต่อโมล',
    },
    { kind: 'formulaRef', id: 'graham' },
    {
      kind: 'example',
      title: 'NH₃ กับ HCl ในหลอดแก้ว',
      problem: 'วางสำลีชุบแอมโมเนียเข้มข้นที่ปลายหนึ่งของหลอดแก้ว และสำลีชุบกรดไฮโดรคลอริกเข้มข้นที่อีกปลาย แก๊ส NH₃ (17.03 g/mol) กับ HCl (36.46 g/mol) แพร่เข้าหากันแล้วเกิดวงแหวนสีขาวของ NH₄Cl ที่จุดพบกัน กฎของเกรแฮมทำนายว่าวงแหวนอยู่ตรงไหนในหลอดยาว 100 cm',
      steps: [
        { label: 'อัตราส่วนอัตราการแพร่', latex: '\\frac{r_{\\text{NH}_3}}{r_{\\text{HCl}}} = \\sqrt{\\frac{36.46}{17.03}} = 1.46' },
        { label: 'ระยะที่แต่ละแก๊สแพร่ไปแปรผันตามอัตรา', latex: '100 \\times \\frac{1.46}{1.46 + 1} = 59.4\\ \\text{cm จากปลาย NH}_3' },
      ],
      answer: 'กฎของเกรแฮมทำนายว่าวงแหวนอยู่ห่างปลาย NH₃ ประมาณ 59.4 cm คือใกล้ปลาย HCl',
      insight: 'ในการทดลองจริงวงแหวนเกิดใกล้ปลาย HCl ทุกครั้ง แต่ไม่จำเป็นต้องอยู่ตรงตำแหน่งที่คำนวณ เพราะแก๊สต้องแพร่ผ่านอากาศในหลอด กฎของเกรแฮมใช้กับการแพร่ผ่านแก๊สอื่นได้เพียงโดยประมาณ การทดลองนี้จึงใช้ดูเชิงคุณภาพว่าแก๊สใดแพร่เร็วกว่า',
    },
    {
      kind: 'safety',
      hazards: ['GHS05'],
      title: 'การทดลอง NH₃ กับ HCl',
      text: 'แอมโมเนียและกรดไฮโดรคลอริกเข้มข้นกัดกร่อน ต้องสวมแว่นตานิรภัยและถุงมือ และทำในตู้ดูดควัน เปิดขวดแอมโมเนียอย่างระมัดระวังเพราะในวันที่อากาศร้อนอาจมีความดันสะสมในขวด',
    },
    {
      kind: 'simulator',
      simulatorId: 'graham-diffusion',
      note: 'เลือกคู่แก๊สหรือพิมพ์สูตรเอง แล้วเลื่อนเวลาเพื่อดูว่าแก๊สทั้งสองพบกันที่ใด',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'การแพร่ผ่านรูเล็ก (effusion)',
      text: 'effusion คือการที่แก๊สในภาชนะหลุดออกทางรูเล็กมาก กฎของเกรแฮมใช้กับ effusion ได้แม่นที่สุด เพราะแก๊สออกไปทีละชนิดโดยไม่ต้องชนกับแก๊สอื่น ส่วนการแพร่ผ่านอากาศหรือแก๊สอื่นนั้นกฎนี้ใช้ได้เพียงโดยประมาณ ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'แก๊สจริง',
      text: 'แก๊สจริงเบี่ยงเบนจากกฎแก๊สอุดมคติมากที่สุดเมื่อความดันสูง (อนุภาคถูกอัดชิดกันจนปริมาตรของอนุภาคเองมีผล) และอุณหภูมิต่ำ (อนุภาคช้าลงจนแรงดึงดูดระหว่างอนุภาคมีผล และอาจกลายเป็นของเหลว) แก๊สจริงมีพฤติกรรมใกล้แก๊สอุดมคติที่สุดเมื่ออุณหภูมิสูงและความดันต่ำ ส่วนนี้ไม่ออกข้อสอบ',
    },
  ],

  formulas: [
    {
      id: 'combined-gas-law',
      name: 'กฎรวมแก๊ส',
      latex: '\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}',
      variables: [
        { symbol: 'P', meaning: 'ความดัน', unit: 'atm, mmHg หรือ kPa (ใช้หน่วยเดียวกันทั้งสองข้าง)' },
        { symbol: 'V', meaning: 'ปริมาตร', unit: 'dm³ หรือ mL (หน่วยเดียวกันทั้งสองข้าง)' },
        { symbol: 'T', meaning: 'อุณหภูมิ', unit: 'K' },
      ],
      conditions: ['จำนวนโมลของแก๊สคงที่', 'ถ้า T คงที่ได้กฎของบอยล์ ถ้า P คงที่ได้กฎของชาร์ล ถ้า V คงที่ได้กฎของเกย์-ลูสแซก'],
    },
    {
      id: 'ideal-gas-law',
      name: 'กฎแก๊สอุดมคติ',
      latex: 'PV = nRT',
      variables: [
        { symbol: 'P', meaning: 'ความดัน', unit: 'atm' },
        { symbol: 'V', meaning: 'ปริมาตร', unit: 'dm³' },
        { symbol: 'n', meaning: 'จำนวนโมล', unit: 'mol' },
        { symbol: 'R', meaning: 'ค่าคงที่ของแก๊ส 0.08206 dm³·atm/(mol·K)', unit: 'dm³·atm/(mol·K)' },
        { symbol: 'T', meaning: 'อุณหภูมิ', unit: 'K' },
      ],
    },
    {
      id: 'dalton',
      name: 'กฎความดันย่อยของดอลตัน',
      latex: 'P_{\\text{รวม}} = P_1 + P_2 + \\cdots \\qquad P_A = x_A \\times P_{\\text{รวม}}',
      variables: [
        { symbol: 'P_A', meaning: 'ความดันย่อยของแก๊ส A', unit: 'atm' },
        { symbol: 'x_A', meaning: 'เศษส่วนโมลของแก๊ส A', unit: '–' },
      ],
    },
    {
      id: 'graham',
      name: 'กฎของเกรแฮม',
      latex: '\\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}',
      variables: [
        { symbol: 'r', meaning: 'อัตราการแพร่ของแก๊ส', unit: '–' },
        { symbol: 'M', meaning: 'มวลต่อโมลของแก๊ส', unit: 'g/mol' },
      ],
      conditions: ['อุณหภูมิเดียวกัน'],
    },
  ],

  simulators: ['gas-laws', 'graham-diffusion'],

  practice: [
    {
      id: 'p1',
      prompt: 'ถังแก๊สปิดสนิทมีความดัน 2.00 atm ที่ 27 °C ถ้าถังร้อนขึ้นเป็น 177 °C ความดันจะเป็นเท่าใด',
      hint: 'ปริมาตรถังคงที่ ใช้กฎของเกย์-ลูสแซก และเปลี่ยนเป็นเคลวินก่อน',
      solution: [
        { label: 'อุณหภูมิ', latex: 'T_1 = 300\\ \\text{K} \\qquad T_2 = 450\\ \\text{K}' },
        { label: 'P₁/T₁ = P₂/T₂', latex: 'P_2 = 2.00 \\times \\frac{450}{300} = 3.00\\ \\text{atm}' },
      ],
      answer: '3.00 atm จึงอันตรายที่จะเผาหรือทำให้กระป๋องสเปรย์ร้อน',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'แก๊ส 0.500 mol อยู่ในภาชนะ 12.0 dm³ ถ้าเติมแก๊สจนเป็น 1.50 mol ที่อุณหภูมิและความดันเดิม ปริมาตรจะเป็นเท่าใด',
      solution: [{ label: 'V₁/n₁ = V₂/n₂', latex: 'V_2 = 12.0 \\times \\frac{1.50}{0.500} = 36.0\\ \\text{dm}^3' }],
      answer: '36.0 dm³',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'แก๊สชนิดหนึ่ง 1.60 g มีปริมาตร 1.12 dm³ ที่ 273 K และ 1.00 atm หามวลต่อโมลของแก๊สนี้',
      solution: [
        { label: 'n = PV/RT', latex: 'n = \\frac{1.00 \\times 1.12}{0.08206 \\times 273} = 0.0500\\ \\text{mol}' },
        { label: 'มวลต่อโมล', latex: '\\frac{1.60}{0.0500} = 32.0\\ \\text{g/mol}' },
      ],
      answer: '32.0 g/mol',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'แก๊สไฮโดรเจน (H₂) แพร่เร็วกว่าแก๊สออกซิเจน (O₂) กี่เท่าที่อุณหภูมิเดียวกัน',
      solution: [{ label: 'กฎของเกรแฮม', latex: '\\frac{r_{\\text{H}_2}}{r_{\\text{O}_2}} = \\sqrt{\\frac{31.998}{2.016}} = 3.98 \\approx 4' }],
      answer: 'ประมาณ 4 เท่า',
      difficulty: 1,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'แก๊ส 4.00 dm³ ที่ 1.00 atm ถูกอัดที่อุณหภูมิคงที่จนความดันเป็น 2.00 atm ปริมาตรใหม่เป็นเท่าใด',
      options: [
        { text: '2.00 dm³', correct: true, value: 2 },
        { text: '8.00 dm³', value: 8, whyWrong: 'ความดันเพิ่ม ปริมาตรต้องลด ไม่ใช่เพิ่ม (กฎของบอยล์เป็นการแปรผกผัน)' },
        { text: '4.00 dm³', value: 4, whyWrong: 'ปริมาตรเปลี่ยนเมื่อความดันเปลี่ยน ที่อุณหภูมิคงที่ P × V คงที่' },
        { text: '0.500 dm³', value: 0.5, whyWrong: 'หารผิดทาง V₂ = P₁V₁ ÷ P₂ = 1.00 × 4.00 ÷ 2.00' },
      ],
      check: { fn: 'combinedGas', args: { P1: 1, V1: 4, n1: 1, T1: 300, P2: 2, n2: 1, T2: 300, unknown: 'V' } },
      explanation: 'อุณหภูมิคงที่ใช้กฎของบอยล์ P₁V₁ = P₂V₂: V₂ = 1.00 × 4.00 ÷ 2.00 = 2.00 dm³',
      anchor: 'gas-laws',
      topic: 'กฎของบอยล์',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'numerical',
      prompt: 'แก๊ส 2.50 dm³ ที่ 25 °C ถูกทำให้ร้อนเป็น 100 °C ที่ความดันคงที่ ปริมาตรใหม่เป็นกี่ลูกบาศก์เดซิเมตร',
      answer: 3.13,
      unit: 'dm³',
      tolerance: 0.01,
      check: { fn: 'combinedGas', args: { P1: 1, V1: 2.5, n1: 1, T1: 298, P2: 1, n2: 1, T2: 373, unknown: 'V' } },
      explanation: 'T₁ = 25 + 273 = 298 K และ T₂ = 100 + 273 = 373 K ตามกฎของชาร์ล V₂ = 2.50 × 373 ÷ 298 = 3.13 dm³',
      anchor: 'gas-laws',
      topic: 'กฎของชาร์ล',
      difficulty: 2,
    },
    {
      id: 'q3',
      type: 'truefalse',
      prompt: 'ใช้กฎของชาร์ลกับอุณหภูมิในหน่วยองศาเซลเซียสได้โดยตรง',
      correct: false,
      explanation: 'ปริมาตรแปรผันตรงกับอุณหภูมิสัมบูรณ์ ต้องเปลี่ยนเป็นเคลวินก่อน K = °C + 273',
      anchor: 'gas-laws',
      topic: 'กฎของชาร์ล',
      difficulty: 1,
    },
    {
      id: 'q4',
      type: 'numerical',
      prompt: 'แก๊สในภาชนะ 10.0 dm³ มีความดัน 2.00 atm ที่ 300 K มีแก๊สกี่โมล (R = 0.08206 dm³·atm/(mol·K))',
      answer: 0.812,
      unit: 'mol',
      tolerance: 0.01,
      check: { fn: 'idealGas', args: { P: 2, V: 10, T: 300, unknown: 'n' } },
      explanation: 'n = PV ÷ RT = 2.00 × 10.0 ÷ (0.08206 × 300) = 0.812 mol',
      anchor: 'ideal-gas',
      topic: 'กฎแก๊สอุดมคติ',
      difficulty: 2,
    },
    {
      id: 'q5',
      type: 'problem',
      prompt: 'แก๊ส 5.00 dm³ ที่ 1.20 atm และ 27 °C ถูกเปลี่ยนเป็น 2.00 atm และ 127 °C',
      given: ['K = °C + 273'],
      steps: [
        { prompt: 'อุณหภูมิเริ่มต้นในหน่วยเคลวิน', answer: 300, unit: 'K', tolerance: 0.001 },
        { prompt: 'ปริมาตรใหม่', answer: 4, unit: 'dm³', tolerance: 0.01, check: { fn: 'combinedGas', args: { P1: 1.2, V1: 5, n1: 1, T1: 300, P2: 2, n2: 1, T2: 400, unknown: 'V' } } },
      ],
      explanation: 'T₁ = 300 K และ T₂ = 400 K ตามกฎรวมแก๊ส V₂ = 5.00 × (1.20 ÷ 2.00) × (400 ÷ 300) = 4.00 dm³',
      anchor: 'combined-avogadro',
      topic: 'กฎรวมแก๊ส',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'numerical',
      prompt: 'แก๊สผสมมีแก๊ส A 1.0 mol และแก๊ส B 2.0 mol ความดันรวม 3.00 atm ความดันย่อยของแก๊ส A เป็นเท่าใด',
      answer: 1,
      unit: 'atm',
      tolerance: 0.01,
      check: { fn: 'partialPressure', args: { total: 3, moles: '1,2', index: 0 } },
      explanation: 'เศษส่วนโมลของ A = 1.0 ÷ 3.0 ความดันย่อย = (1/3) × 3.00 = 1.00 atm',
      anchor: 'partial-pressure',
      topic: 'ความดันย่อย',
      difficulty: 1,
    },
    {
      id: 'q7',
      type: 'mcq',
      prompt: 'ที่อุณหภูมิเดียวกัน แก๊ส H₂ (2.016 g/mol) แพร่เร็วกว่าแก๊ส O₂ (31.998 g/mol) ประมาณกี่เท่า',
      options: [
        { text: '4 เท่า', correct: true, value: 4 },
        { text: '16 เท่า', value: 16, whyWrong: 'เป็นอัตราส่วนของมวล ต้องถอดรากที่สองก่อน' },
        { text: '0.25 เท่า', value: 0.25, whyWrong: 'กลับด้าน แก๊สที่เบากว่าแพร่เร็วกว่า' },
        { text: '8 เท่า', value: 8, whyWrong: 'ไม่ใช่รากที่สองของอัตราส่วนมวล √(31.998 ÷ 2.016) ≈ 4' },
      ],
      check: { fn: 'grahamRatio', args: { m1: 2.016, m2: 31.998 } },
      explanation: 'อัตราการแพร่ของ H₂ ÷ O₂ = √(31.998 ÷ 2.016) = 3.98 ≈ 4 เท่า',
      anchor: 'diffusion',
      topic: 'กฎของเกรแฮม',
      difficulty: 1,
    },
    {
      id: 'q8',
      type: 'multi',
      prompt: 'ข้อใดเป็นข้อตกลงของทฤษฎีจลน์ของแก๊ส (เลือกได้หลายข้อ)',
      options: [
        { text: 'อนุภาคอยู่ห่างกันมากเมื่อเทียบกับขนาดของอนุภาค', correct: true },
        { text: 'การชนของอนุภาคเป็นแบบยืดหยุ่น', correct: true },
        { text: 'พลังงานจลน์เฉลี่ยแปรผันตรงกับอุณหภูมิในหน่วยเคลวิน', correct: true },
        { text: 'อนุภาคมีแรงดึงดูดกันมาก', whyWrong: 'ทฤษฎีจลน์ถือว่าอนุภาคไม่มีแรงดึงดูดหรือแรงผลักต่อกัน' },
        { text: 'อนุภาคหยุดนิ่งเมื่ออุณหภูมิเป็น 0 °C', whyWrong: 'อนุภาคยังเคลื่อนที่ที่ 0 °C (273 K) พลังงานจลน์เฉลี่ยขึ้นกับอุณหภูมิในหน่วยเคลวิน' },
      ],
      explanation: 'ข้อตกลงของทฤษฎีจลน์: อนุภาคเล็กและอยู่ห่างกัน เคลื่อนที่ไม่เป็นระเบียบ ชนแบบยืดหยุ่น ไม่มีแรงระหว่างกัน และพลังงานจลน์เฉลี่ยแปรผันตรงกับอุณหภูมิเคลวิน',
      anchor: 'kinetic-theory',
      topic: 'ทฤษฎีจลน์ของแก๊ส',
      difficulty: 2,
    },
    {
      id: 'q9',
      type: 'numerical',
      prompt: 'ความดัน 380 mmHg เท่ากับกี่กิโลพาสคัล (1 atm = 760 mmHg = 101.325 kPa)',
      answer: 50.7,
      unit: 'kPa',
      tolerance: 0.01,
      explanation: '380 ÷ 760 = 0.500 atm × 101.325 = 50.7 kPa',
      anchor: 'pressure',
      topic: 'หน่วยความดัน',
      difficulty: 1,
    },
    {
      id: 'q10',
      type: 'truefalse',
      prompt: 'ในการทดลองให้ NH₃ กับ HCl แพร่เข้าหากันในหลอดแก้ว วงแหวนสีขาวเกิดใกล้ปลายที่ใส่ HCl',
      correct: true,
      explanation: 'NH₃ มีมวลต่อโมลน้อยกว่า HCl จึงแพร่เร็วกว่าและไปได้ไกลกว่า จุดที่พบกันจึงอยู่ใกล้ปลาย HCl',
      anchor: 'diffusion',
      topic: 'กฎของเกรแฮม',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'conceptual',
      prompt: 'ทำไมความดันลมยางรถยนต์จึงลดลงในวันที่อากาศหนาว และควรวัดลมยางตอนยางเย็นหรือตอนยางร้อน',
      keywords: ['อุณหภูมิลด', 'ความดันลด', 'ปริมาตรเกือบคงที่', 'ยางเย็น'],
      sampleAnswer: 'ยางมีปริมาตรเกือบคงที่ เมื่ออุณหภูมิลดลง ความดันจึงลดลงตามกฎของเกย์-ลูสแซก (ความดันแปรผันตรงกับอุณหภูมิเคลวินเมื่อปริมาตรคงที่) และตามทฤษฎีจลน์ อนุภาคเคลื่อนที่ช้าลงเมื่ออุณหภูมิต่ำลง ควรวัดตอนยางเย็นก่อนขับรถ เพราะค่าความดันที่แนะนำเป็นค่าตอนยางเย็น',
      scored: false,
      explanation: 'ที่ปริมาตรคงที่ ความดันแปรผันตรงกับอุณหภูมิเคลวิน',
      anchor: 'gas-laws',
      topic: 'การประยุกต์ใช้',
      difficulty: 2,
    },
  ],

  applications: [
    {
      title: 'ถังอากาศสำหรับดำน้ำและความดันย่อย',
      text: 'ถังดำน้ำมักอัดอากาศไว้ที่ 200–300 atm ที่ระดับน้ำทะเล ความดันย่อยของออกซิเจนในอากาศประมาณ 0.21 bar เมื่อดำลึกขึ้นความดันรวมเพิ่ม ความดันย่อยของออกซิเจนจึงเพิ่มตามกฎของดอลตัน การดำน้ำแบบสันทนาการแนะนำให้ความดันย่อยของออกซิเจนไม่เกิน 1.4 bar เพราะออกซิเจนที่ความดันย่อยสูงเป็นพิษ',
    },
    {
      title: 'บอลลูนลมร้อน',
      text: 'เมื่ออากาศร้อนขึ้นจะขยายตัว ความหนาแน่นจึงลดลง เช่น อากาศแห้งที่ 20 °C มีความหนาแน่น 1.2041 kg/m³ แต่ที่ 99 °C เหลือ 0.9486 kg/m³ อากาศร้อนในบอลลูนจึงเบากว่าอากาศรอบข้างและทำให้บอลลูนลอยขึ้น',
    },
    {
      title: 'ลมยางและกระป๋องสเปรย์',
      text: 'ความดันลมยางลดลงเมื่ออากาศเย็นลง จึงควรวัดลมยางตอนยางเย็นก่อนขับรถ ส่วนกระป๋องสเปรย์มีปริมาตรคงที่ ถ้าโดนความร้อนความดันจะเพิ่มขึ้นจนกระป๋องอาจระเบิด จึงห้ามเผาหรือทิ้งไว้ในที่ร้อน',
    },
  ],

  importance:
    'แก๊สอยู่รอบตัวเราตั้งแต่อากาศที่หายใจ ลมยาง จนถึงถังแก๊สหุงต้ม กฎของแก๊สช่วยคำนวณปริมาณแก๊สในปฏิกิริยาเคมีและในอุตสาหกรรม ทำให้ใช้และเก็บแก๊สได้อย่างปลอดภัย และทฤษฎีจลน์ยังเป็นพื้นฐานของการอธิบายอัตราการเกิดปฏิกิริยาในบทถัดไป',

  funFacts: [
    'ที่อุณหภูมิห้องและความดัน 1 atm โมเลกุลของแก๊สอยู่ห่างกันโดยเฉลี่ยประมาณ 10 เท่าของขนาดโมเลกุล แก๊สจึงบีบอัดได้ง่าย',
    'ฮีเลียมกลายเป็นของเหลวที่ 4 K และในห้องปฏิบัติการเคยทำอุณหภูมิได้ต่ำถึงประมาณ 1 × 10⁻¹⁰ K แต่ยังไม่มีใครทำให้ถึงศูนย์สัมบูรณ์ได้',
    'Thomas Graham เสนอกฎการแพร่ของแก๊สในปี 1848',
  ],

  furtherReading: [
    {
      title: 'The Behavior of Gases (CK-12, LibreTexts)',
      detail: 'กฎของแก๊สแต่ละกฎพร้อมตัวอย่างการคำนวณ (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.5 เล่ม 3', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 7 แก๊สและสมบัติของแก๊ส (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้ ม.5 ข้อ 1–6', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/31/', accessed: '2026-12-04', detail: 'หน้า flippingbook 31' },
    { kind: 'web', title: 'NIST Guide to the SI, Appendix B.9 (conversion factors)', publisher: 'NIST (SP 811)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9', accessed: '2026-12-04', detail: '1 atm = 101 325 Pa และ K = °C + 273.15' },
    { kind: 'web', title: '13.4: Pressure Units and Conversions', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/13%3A_States_of_Matter/13.04%3A_Pressure_Units_and_Conversions', accessed: '2026-12-04' },
    { kind: 'web', title: 'CODATA 2022: molar gas constant', publisher: 'NIST', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?r', accessed: '2026-12-04' },
    { kind: 'web', title: '13.1: Kinetic Molecular Theory', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/13%3A_States_of_Matter/13.01%3A_Kinetic_Molecular_Theory', accessed: '2026-12-04' },
    { kind: 'web', title: '13.5: Average Kinetic Energy and Temperature', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/13%3A_States_of_Matter/13.05%3A_Average_Kinetic_Energy_and_Temperature', accessed: '2026-12-04' },
    { kind: 'web', title: '14.1: Compressibility', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.01%3A_Compressibility', accessed: '2026-12-04' },
    { kind: 'web', title: "14.3: Boyle's Law", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.03%3A_Boyle%27s_Law', accessed: '2026-12-04' },
    { kind: 'web', title: "14.4: Charles's Law", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.04%3A_Charles%27s_Law', accessed: '2026-12-04' },
    { kind: 'web', title: "14.5: Gay-Lussac's Law", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.05%3A_Gay-Lussac%27s_Law', accessed: '2026-12-04' },
    { kind: 'web', title: '14.6: Combined Gas Law', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.06%3A_Combined_Gas_Law', accessed: '2026-12-04' },
    { kind: 'web', title: "14.7: Avogadro's Law", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.07%3A_Avogadro%27s_Law', accessed: '2026-12-04' },
    { kind: 'web', title: '14.8: Ideal Gas Law', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.08%3A_Ideal_Gas_Law', accessed: '2026-12-04', detail: 'ค่า R 8.314, 0.08206 และ 62.36' },
    { kind: 'web', title: '14.11: Real and Ideal Gases', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.11%3A_Real_and_Ideal_Gases', accessed: '2026-12-04', detail: 'เสริม: แก๊สจริง' },
    { kind: 'web', title: '14.12: Mole Fraction', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.12%3A_Mole_Fraction', accessed: '2026-12-04' },
    { kind: 'web', title: "14.14: Dalton's Law of Partial Pressures", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.14%3A_Dalton%27s_Law_of_Partial_Pressures', accessed: '2026-12-04' },
    { kind: 'web', title: "14.15: Diffusion and Effusion and Graham's Law", publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/14%3A_The_Behavior_of_Gases/14.15%3A_Diffusion_and_Effusion_and_Graham%27s_Law', accessed: '2026-12-04' },
    { kind: 'web', title: "Graham's law", publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Graham%27s_law', accessed: '2026-12-04', detail: 'แม่นที่สุดกับ effusion และปี 1848' },
    { kind: 'web', title: 'Demonstrating the diffusion of ammonia and hydrogen chloride', publisher: 'D. Fleming, Education in Chemistry, Royal Society of Chemistry (2021)', url: 'https://edu.rsc.org/exhibition-chemistry/demonstrating-the-diffusion-of-ammonia-and-hydrogen-chloride/4013696.article', accessed: '2026-12-04', detail: 'วงแหวนไม่จำเป็นต้องอยู่ตรงจุดที่ทำนาย และข้อควรระวัง' },
    { kind: 'web', title: 'Oxygen toxicity', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Oxygen_toxicity', accessed: '2026-12-04', detail: 'ความดันย่อยของออกซิเจน 0.21 bar และขีดจำกัด 1.4 bar' },
    { kind: 'web', title: 'Hot air balloon', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Hot_air_balloon', accessed: '2026-12-04', detail: 'ความหนาแน่นของอากาศที่ 20 °C และ 99 °C' },
    { kind: 'web', title: 'Tire pressure', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Tire_pressure', accessed: '2026-12-04', detail: 'วัดลมยางตอนยางเย็น' },
  ],

  keywords: ['แก๊ส', 'ความดัน', 'กฎของบอยล์', 'กฎของชาร์ล', 'กฎของเกย์-ลูสแซก', 'กฎรวมแก๊ส', 'กฎของอาโวกาโดร', 'กฎแก๊สอุดมคติ', 'PV = nRT', 'ความดันย่อย', 'ดอลตัน', 'ทฤษฎีจลน์ของแก๊ส', 'การแพร่', 'กฎของเกรแฮม', 'เคลวิน'],
};
