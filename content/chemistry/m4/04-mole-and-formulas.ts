import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 4 โมลและสูตรเคมี
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch04.md (เข้าถึง 2026-12-03) และ DECISIONS D-016
 * มวลอะตอมมาจาก CIAAW 2024 และข้อมูลไอโซโทปมาจาก NIST ผ่าน lib/chemistry-engine/data ชุดเดียวกับเครื่องจำลอง
 * ตัวเลขทุกตัวในโจทย์คำนวณจาก engine (check) · เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm4-04',
  grade: 'm4',
  number: 4,
  slug: 'mole-and-formulas',
  title: 'โมลและสูตรเคมี',
  titleEn: 'The Mole and Chemical Formulas',
  tagline: 'นับอนุภาคที่เล็กเกินกว่าจะนับทีละตัวด้วยการชั่ง แล้วใช้ผลชั่งหาสูตรของสาร',
  strand: 'quantities',
  estimatedMinutes: 150,
  difficulty: 2,
  objectives: [
    'บอกความหมายของมวลอะตอม และคำนวณมวลอะตอมเฉลี่ยของธาตุ มวลโมเลกุล และมวลสูตร',
    'อธิบายและคำนวณปริมาณใดปริมาณหนึ่งจากความสัมพันธ์ของโมล จำนวนอนุภาค มวล และปริมาตรของแก๊สที่ STP',
    'คำนวณอัตราส่วนโดยมวลและร้อยละโดยมวลของธาตุในสารประกอบตามกฎสัดส่วนคงที่',
    'คำนวณสูตรอย่างง่าย (สูตรเอมพิริคัล) และสูตรโมเลกุลของสาร',
  ],
  prerequisites: ['m4-02'],
  learn: [
    {
      kind: 'lead',
      text: 'อะตอมและโมเลกุลเล็กมากจนนับทีละตัวไม่ได้ นักเคมีจึงนับเป็นกลุ่มใหญ่ที่เรียกว่า **โมล** เหมือนที่เรานับไข่เป็นโหล บทนี้จะเชื่อมมวลที่ชั่งได้ จำนวนอนุภาค และปริมาตรของแก๊สเข้าด้วยกันผ่านโมล แล้วใช้ความสัมพันธ์นี้หาสูตรของสารจากผลการวิเคราะห์',
    },

    { kind: 'heading', id: 'atomic-mass', text: 'มวลอะตอม มวลโมเลกุล และมวลสูตร' },
    {
      kind: 'text',
      text: 'มวลของอะตอมหนึ่งอะตอมน้อยมาก จึงนิยมบอกเป็น **มวลอะตอมสัมพัทธ์** คือมวลเฉลี่ยต่ออะตอมของธาตุเมื่อเทียบกับ 1/12 ของมวลอะตอมคาร์บอน-12 ซึ่งเป็นตัวเลขเปรียบเทียบที่ไม่มีหน่วย มวล 1/12 ของอะตอมคาร์บอน-12 นี้เรียกว่า **หน่วยมวลอะตอม** (u หรือดาลตัน Da) ดังนั้นคาร์บอน-12 มีมวลอะตอม 12 พอดี',
    },
    {
      kind: 'list',
      items: [
        '**มวลโมเลกุล** ของสารโคเวเลนต์ = ผลรวมของมวลอะตอมของทุกอะตอมในโมเลกุล เช่น H₂O มีมวลโมเลกุล 2(1.008) + 15.999 = 18.015',
        '**มวลสูตร** ใช้กับสารประกอบไอออนิกซึ่งไม่ได้อยู่เป็นโมเลกุล คิดจากสูตรเคมีแบบเดียวกัน เช่น NaCl มีมวลสูตร 22.99 + 35.45 = 58.44',
        'มวลอะตอมในบทนี้ใช้ค่ามาตรฐานของ IUPAC (CIAAW 2024) ซึ่งเป็นค่าเดียวกับตารางธาตุของเว็บนี้',
      ],
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: '1 u หนักเท่าไร',
      text: 'BIPM ให้ค่า 1 Da = 1.660 539 068 92 × 10⁻²⁷ kg (ค่า CODATA 2022) คือประมาณ 1.66 × 10⁻²⁷ kg ตัวเลขนี้แสดงว่าทำไมการนับอะตอมทีละตัวจึงเป็นไปไม่ได้',
    },

    { kind: 'heading', id: 'average-atomic-mass', text: 'มวลอะตอมเฉลี่ยจากไอโซโทป' },
    {
      kind: 'text',
      text: 'ธาตุส่วนใหญ่มีหลายไอโซโทปซึ่งมีมวลต่างกัน มวลอะตอมในตารางธาตุจึงเป็น **มวลอะตอมเฉลี่ย** ของไอโซโทปทั้งหมด โดยถ่วงด้วยปริมาณที่พบในธรรมชาติ (ร้อยละโดยจำนวนอะตอม) ไอโซโทปที่มีมากจะมีผลต่อค่าเฉลี่ยมาก',
    },
    { kind: 'formulaRef', id: 'average-atomic-mass' },
    {
      kind: 'example',
      title: 'มวลอะตอมเฉลี่ยของคลอรีน',
      problem: 'คลอรีนในธรรมชาติมี Cl-35 (มวล 34.969) ร้อยละ 75.76 และ Cl-37 (มวล 36.966) ร้อยละ 24.24 หามวลอะตอมเฉลี่ย',
      given: ['ข้อมูลไอโซโทปจาก NIST'],
      steps: [
        { label: 'คูณมวลของแต่ละไอโซโทปด้วยร้อยละ', latex: '34.969 \\times 75.76 = 2649.3 \\qquad 36.966 \\times 24.24 = 896.06' },
        { label: 'รวมแล้วหารด้วย 100', latex: '\\frac{2649.3 + 896.06}{100} = 35.45' },
      ],
      answer: 'มวลอะตอมเฉลี่ยของคลอรีน ≈ 35.45',
      insight: 'ค่าที่ได้ใกล้ 35 มากกว่า 37 เพราะ Cl-35 มีมากกว่าสามเท่า และใกล้เคียงกับมวลอะตอมในตารางธาตุ มวลอะตอมในตารางธาตุขึ้นกับแหล่งที่มาของตัวอย่างธาตุ (บางธาตุ IUPAC จึงให้เป็นช่วง) ค่าที่คำนวณจากข้อมูลไอโซโทปชุดหนึ่งจึงอาจต่างจากค่าในตารางเล็กน้อยในหลักท้าย',
    },

    { kind: 'heading', id: 'mole', text: 'โมลและเลขอาโวกาโดร' },
    {
      kind: 'definition',
      term: 'โมล (mol)',
      text: 'ปริมาณสารที่มีจำนวนอนุภาคเท่ากับเลขอาโวกาโดร คือ 6.02 × 10²³ อนุภาค อนุภาคอาจเป็นอะตอม โมเลกุล ไอออน หรือหน่วยสูตร จึงต้องบอกเสมอว่านับอะไร เช่น H₂O 1 mol มี 6.02 × 10²³ โมเลกุล แต่มีอะตอม H 2 × 6.02 × 10²³ อะตอม',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'นิยามโมลในระบบ SI',
      text: 'ตั้งแต่วันที่ 20 พฤษภาคม 2019 ระบบ SI กำหนดให้ 1 mol มีอนุภาค 6.022 140 76 × 10²³ อนุภาคพอดี (ไม่ใช่ค่าที่วัด) ก่อนหน้านั้นนิยามโมลจากจำนวนอะตอมในคาร์บอน-12 มวล 0.012 kg ในหลักสูตรและในเว็บนี้ใช้ 6.02 × 10²³',
    },
    { kind: 'formulaRef', id: 'mole-particles' },

    { kind: 'heading', id: 'molar-mass', text: 'มวลต่อโมล' },
    {
      kind: 'text',
      text: '**มวลต่อโมล** (M) คือมวลของสาร 1 โมล มีหน่วย g/mol และมีตัวเลขเท่ากับมวลอะตอม มวลโมเลกุล หรือมวลสูตรของสารนั้น เช่น H₂O มีมวลโมเลกุล 18.015 จึงมีมวลต่อโมล 18.015 g/mol แปลว่าน้ำ 18.015 g มี 6.02 × 10²³ โมเลกุล',
    },
    { kind: 'formulaRef', id: 'mole-mass' },
    {
      kind: 'example',
      title: 'จากมวลไปเป็นโมลและจำนวนโมเลกุล',
      problem: 'แก๊สคาร์บอนไดออกไซด์ 88.0 g มีกี่โมล และมีกี่โมเลกุล',
      steps: [
        { label: 'มวลต่อโมลของ CO₂', latex: '12.011 + 2(15.999) = 44.009\\ \\text{g/mol}' },
        { label: 'จำนวนโมล', latex: 'n = \\frac{88.0}{44.009} = 2.00\\ \\text{mol}' },
        { label: 'จำนวนโมเลกุล', latex: 'N = 2.00 \\times 6.02 \\times 10^{23} = 1.20 \\times 10^{24}' },
      ],
      answer: 'CO₂ 88.0 g = 2.00 mol = 1.20 × 10²⁴ โมเลกุล',
    },

    { kind: 'heading', id: 'gas-volume', text: 'ปริมาตรของแก๊สที่ STP' },
    {
      kind: 'text',
      text: 'ที่อุณหภูมิและความดันเดียวกัน แก๊สทุกชนิดที่มีปริมาตรเท่ากันจะมีจำนวนอนุภาคเท่ากัน (สมมติฐานของอาโวกาโดร) ดังนั้นแก๊ส 1 โมลไม่ว่าชนิดใดจึงมีปริมาตรเท่ากัน ที่ **STP** (0 °C และ 1 atm) แก๊ส 1 โมลมีปริมาตร **22.4 dm³**',
    },
    { kind: 'formulaRef', id: 'mole-gas' },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ใช้ 22.4 dm³ กับแก๊สเท่านั้น',
      text: 'น้ำเดือดที่ 100 °C จึงไม่ได้เป็นแก๊สที่ 0 °C และ 1 atm น้ำ 1 mol จึงไม่ได้มีปริมาตร 22.4 dm³ ต้องดูก่อนว่าสารเป็นแก๊สที่ภาวะนั้นหรือไม่ เช่น CO₂, CH₄, NH₃, O₂ และ N₂ เป็นแก๊ส แต่ NO₂ ซึ่งเดือดที่ประมาณ 21 °C เป็นของเหลวที่ 0 °C',
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'STP มีมากกว่าหนึ่งแบบ',
      text: 'ค่า 22.4 dm³ คือปริมาตรของแก๊สอุดมคติ 1 โมลที่ 0 °C และ 1 atm (101.325 kPa) ซึ่งเป็น STP แบบเดิม ตั้งแต่ปี 1982 IUPAC ใช้ความดันมาตรฐาน 1 bar (100 kPa) ที่ 0 °C และ 1 bar แก๊สอุดมคติ 1 โมลมีปริมาตรประมาณ 22.7 dm³ ค่าละเอียดจาก NIST คือ 22.414 และ 22.711 dm³ ตามลำดับ หลักสูตรนี้ใช้ 22.4 dm³ ที่ STP ดังนั้นเมื่อเห็นค่าปริมาตรต่อโมล ควรดูเสมอว่าใช้ภาวะใด',
    },

    { kind: 'heading', id: 'mole-bridge', text: 'โมลเป็นสะพานเชื่อมทุกปริมาณ' },
    {
      kind: 'text',
      text: 'มวล จำนวนอนุภาค และปริมาตรแก๊สไม่ได้แปลงหากันโดยตรง แต่แปลงผ่านโมลเสมอ: มวล ÷ M ได้โมล · โมล × 6.02 × 10²³ ได้จำนวนอนุภาค · โมล × 22.4 ได้ปริมาตรแก๊สที่ STP ถ้าจะไปทางกลับให้ใช้การคูณและหารสลับกัน',
    },
    {
      kind: 'simulator',
      simulatorId: 'mole-calculator',
      note: 'พิมพ์สูตรของสาร เลือกปริมาณที่รู้ แล้วดูว่าปริมาณอื่นเปลี่ยนตามอย่างไร ลองพิมพ์ H2O แล้วดูว่าช่องปริมาตรแก๊สใช้ไม่ได้ และเปิดโหมดไอโซโทปเพื่อคำนวณมวลอะตอมเฉลี่ย',
    },
    {
      kind: 'example',
      title: 'จากปริมาตรแก๊สไปเป็นมวล',
      problem: 'แก๊สออกซิเจน 11.2 dm³ ที่ STP มีมวลกี่กรัม',
      steps: [
        { label: 'จำนวนโมล', latex: 'n = \\frac{11.2}{22.4} = 0.500\\ \\text{mol}' },
        { label: 'มวลต่อโมลของ O₂', latex: '2(15.999) = 31.998\\ \\text{g/mol}' },
        { label: 'มวล', latex: 'm = 0.500 \\times 31.998 = 16.0\\ \\text{g}' },
      ],
      answer: 'O₂ 11.2 dm³ ที่ STP มีมวล 16.0 g',
    },

    { kind: 'heading', id: 'definite-proportions', text: 'กฎสัดส่วนคงที่' },
    {
      kind: 'text',
      text: '**กฎสัดส่วนคงที่** กล่าวว่า สารประกอบชนิดหนึ่งประกอบด้วยธาตุชนิดเดียวกันในอัตราส่วนโดยมวลคงที่เสมอ ไม่ว่าจะได้มาจากแหล่งใดหรือเตรียมด้วยวิธีใด Joseph Louis Proust เสนอกฎนี้ในปี 1794 จากการศึกษาออกไซด์ของเหล็ก',
    },
    {
      kind: 'list',
      items: [
        'น้ำบริสุทธิ์ทุกตัวอย่างมีไฮโดรเจนร้อยละ 11.19 และออกซิเจนร้อยละ 88.81 โดยมวล อัตราส่วนมวล H : O จึงประมาณ 1 : 8',
        'การทดลองกับคอปเปอร์(II) ออกไซด์สองวิธี วิธีหนึ่งรีดิวซ์ CuO ด้วยแก๊สไฮโดรเจนแล้วชั่งทองแดงที่เหลือ อีกวิธีหนึ่งเปลี่ยนทองแดงเป็น CuO แล้วชั่ง ได้ออกซิเจนร้อยละ 20.15 และ 20.12 ซึ่งใกล้เคียงกันมาก',
        'กฎนี้ทำให้คำนวณอัตราส่วนโดยมวลได้จากสูตร: มวลของธาตุ = จำนวนอะตอม × มวลอะตอม เช่นใน H₂O มวล H : O = 2(1.008) : 15.999 = 2.016 : 15.999',
      ],
    },

    { kind: 'heading', id: 'percent-composition', text: 'ร้อยละโดยมวล' },
    {
      kind: 'text',
      text: '**ร้อยละโดยมวล** ของธาตุในสารประกอบคือมวลของธาตุนั้นใน 1 โมลของสาร หารด้วยมวลต่อโมลของสาร คูณ 100 ถ้าได้ผลการวิเคราะห์เป็นมวลจริง ก็ใช้มวลของธาตุหารด้วยมวลของสารทั้งหมดได้เช่นกัน',
    },
    { kind: 'formulaRef', id: 'percent-by-mass' },
    {
      kind: 'example',
      title: 'ร้อยละโดยมวลของไนโตรเจนใน NH₄NO₃',
      problem: 'หาร้อยละโดยมวลของไนโตรเจนในแอมโมเนียมไนเทรต (NH₄NO₃)',
      steps: [
        { label: 'มวลต่อโมลของ NH₄NO₃', latex: '2(14.007) + 4(1.008) + 3(15.999) = 80.043\\ \\text{g/mol}' },
        { label: 'มวลของ N ใน 1 mol (มี N 2 อะตอม)', latex: '2(14.007) = 28.014\\ \\text{g}' },
        { label: 'ร้อยละโดยมวล', latex: '\\frac{28.014}{80.043} \\times 100 = 35.00\\%' },
      ],
      answer: 'NH₄NO₃ มีไนโตรเจนร้อยละ 35.00 โดยมวล',
    },

    { kind: 'heading', id: 'empirical-formula', text: 'สูตรอย่างง่าย (สูตรเอมพิริคัล)' },
    {
      kind: 'text',
      text: '**สูตรอย่างง่าย** หรือ **สูตรเอมพิริคัล** บอกอัตราส่วนอย่างต่ำที่เป็นจำนวนเต็มของจำนวนอะตอมแต่ละธาตุในสาร หาได้จากร้อยละโดยมวลหรือมวลของธาตุองค์ประกอบ และมวลอะตอม',
    },
    {
      kind: 'steps',
      title: 'วิธีหาสูตรอย่างง่าย',
      steps: [
        { title: 'เปลี่ยนเป็นกรัม', text: 'ถ้าโจทย์ให้ร้อยละ ให้คิดจากสาร 100 g ร้อยละของแต่ละธาตุจึงกลายเป็นมวลเป็นกรัม' },
        { title: 'เปลี่ยนเป็นโมล', text: 'หารมวลของแต่ละธาตุด้วยมวลอะตอมของธาตุนั้น' },
        { title: 'หารด้วยค่าน้อยที่สุด', text: 'หารจำนวนโมลทุกตัวด้วยจำนวนโมลที่น้อยที่สุด' },
        { title: 'ทำให้เป็นจำนวนเต็ม', text: 'ถ้าได้จำนวนเต็มหรือใกล้มาก ใช้เป็นตัวเลขห้อยได้เลย ถ้ายังไม่เป็นจำนวนเต็ม ให้คูณทุกตัวด้วยจำนวนเต็มที่น้อยที่สุดที่ทำให้ทุกตัวเป็นจำนวนเต็ม' },
      ],
    },
    {
      kind: 'table',
      caption: 'อัตราส่วนที่พบบ่อยและตัวคูณ',
      headers: ['อัตราส่วนที่ได้', 'คูณด้วย', 'ผล'],
      rows: [
        ['1 : 1.5', '2', '2 : 3'],
        ['1 : 1.33', '3', '3 : 4'],
        ['1 : 1.25', '4', '4 : 5'],
      ],
    },
    {
      kind: 'example',
      title: 'สูตรอย่างง่ายของเหล็กออกไซด์',
      problem: 'เหล็กออกไซด์ชนิดหนึ่งมีเหล็กร้อยละ 69.9 และออกซิเจนร้อยละ 30.1 โดยมวล หาสูตรอย่างง่าย',
      steps: [
        { label: 'จำนวนโมลในสาร 100 g', latex: '\\text{Fe}: \\frac{69.9}{55.845} = 1.252 \\qquad \\text{O}: \\frac{30.1}{15.999} = 1.881' },
        { label: 'หารด้วยค่าน้อยที่สุด (1.252)', latex: '\\text{Fe} : \\text{O} = 1 : 1.50' },
        { label: 'คูณด้วย 2', latex: '\\text{Fe} : \\text{O} = 2 : 3' },
      ],
      answer: 'สูตรอย่างง่ายคือ Fe₂O₃',
    },
    {
      kind: 'simulator',
      simulatorId: 'empirical-formula',
      note: 'เลือกสารตัวอย่างแล้วดูตารางขั้นตอน หรือพิมพ์ข้อมูลเอง เครื่องนี้ถือว่าค่าที่ห่างจากจำนวนเต็มไม่เกิน 0.1 เป็นจำนวนเต็ม และลองคูณด้วย 2, 3 และ 4 ซึ่งเป็นกฎของเครื่องมือนี้เอง ข้อมูลจากการทดลองจริงอาจต้องใช้วิจารณญาณเพิ่ม',
    },

    { kind: 'heading', id: 'molecular-formula', text: 'สูตรโมเลกุล' },
    {
      kind: 'text',
      text: '**สูตรโมเลกุล** บอกจำนวนอะตอมจริงของแต่ละธาตุในหนึ่งโมเลกุล และเป็นจำนวนเต็มเท่าของสูตรอย่างง่ายเสมอ ถ้ารู้มวลโมเลกุล ให้หารด้วยมวลของสูตรอย่างง่ายเพื่อหาว่าเป็นกี่เท่า สารต่างชนิดกันอาจมีสูตรอย่างง่ายเดียวกันได้ เช่น กรดแอซีติก (C₂H₄O₂) และกลูโคส (C₆H₁₂O₆) ต่างก็มีสูตรอย่างง่าย CH₂O',
    },
    { kind: 'formulaRef', id: 'molecular-formula' },
    {
      kind: 'example',
      title: 'สูตรโมเลกุลของบิวเทน',
      problem: 'สารไฮโดรคาร์บอนชนิดหนึ่งมีคาร์บอนร้อยละ 82.7 และไฮโดรเจนร้อยละ 17.3 โดยมวล มีมวลโมเลกุล 58.12 หาสูตรอย่างง่ายและสูตรโมเลกุล',
      steps: [
        { label: 'จำนวนโมลในสาร 100 g', latex: '\\text{C}: \\frac{82.7}{12.011} = 6.885 \\qquad \\text{H}: \\frac{17.3}{1.008} = 17.16' },
        { label: 'หารด้วย 6.885 แล้วคูณ 2', latex: '\\text{C} : \\text{H} = 1 : 2.49 \\approx 2 : 5' },
        { label: 'มวลของสูตรอย่างง่าย C₂H₅', latex: '2(12.011) + 5(1.008) = 29.062' },
        { label: 'หาจำนวนเท่า', latex: 'n = \\frac{58.12}{29.062} = 2.00' },
      ],
      answer: 'สูตรอย่างง่าย C₂H₅ สูตรโมเลกุล C₄H₁₀ (บิวเทน)',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'อย่าปัดเร็วเกินไป',
      text: 'อัตราส่วน 1 : 1.5 ปัดเป็น 1 : 2 ไม่ได้ เพราะห่างจากจำนวนเต็มมาก ต้องคูณทั้งสองตัวด้วย 2 ได้ 2 : 3 และควรเก็บทศนิยมระหว่างคำนวณไว้หลายตำแหน่ง ปัดเฉพาะขั้นสุดท้าย',
    },
  ],

  formulas: [
    {
      id: 'mole-mass',
      name: 'จำนวนโมลจากมวล',
      latex: 'n = \\frac{m}{M}',
      variables: [
        { symbol: 'n', meaning: 'จำนวนโมล', unit: 'mol' },
        { symbol: 'm', meaning: 'มวลของสาร', unit: 'g' },
        { symbol: 'M', meaning: 'มวลต่อโมล (ตัวเลขเท่ากับมวลอะตอม มวลโมเลกุล หรือมวลสูตร)', unit: 'g/mol' },
      ],
    },
    {
      id: 'mole-particles',
      name: 'จำนวนอนุภาคจากจำนวนโมล',
      latex: 'N = n \\times 6.02 \\times 10^{23}',
      variables: [
        { symbol: 'N', meaning: 'จำนวนอนุภาค (อะตอม โมเลกุล ไอออน หรือหน่วยสูตร)', unit: 'อนุภาค' },
        { symbol: 'n', meaning: 'จำนวนโมล', unit: 'mol' },
      ],
      note: '6.02 × 10²³ คือเลขอาโวกาโดรตามหลักสูตร',
    },
    {
      id: 'mole-gas',
      name: 'ปริมาตรแก๊สที่ STP',
      latex: 'V = n \\times 22.4',
      variables: [
        { symbol: 'V', meaning: 'ปริมาตรของแก๊สที่ STP', unit: 'dm³' },
        { symbol: 'n', meaning: 'จำนวนโมลของแก๊ส', unit: 'mol' },
      ],
      conditions: ['ใช้เฉพาะสารที่เป็นแก๊สที่ 0 °C และ 1 atm', 'เป็นค่าของแก๊สอุดมคติ'],
    },
    {
      id: 'average-atomic-mass',
      name: 'มวลอะตอมเฉลี่ย',
      latex: '\\bar{A} = \\frac{\\sum (A_i \\times p_i)}{100}',
      variables: [
        { symbol: '\\bar{A}', meaning: 'มวลอะตอมเฉลี่ยของธาตุ', unit: '–' },
        { symbol: 'A_i', meaning: 'มวลอะตอมของไอโซโทปที่ i', unit: '–' },
        { symbol: 'p_i', meaning: 'ร้อยละของไอโซโทปที่ i ในธรรมชาติ (รวมทุกไอโซโทปได้ 100)', unit: '%' },
      ],
    },
    {
      id: 'percent-by-mass',
      name: 'ร้อยละโดยมวลของธาตุในสารประกอบ',
      latex: '\\%\\,\\text{ของธาตุ} = \\frac{a \\times A}{M} \\times 100',
      variables: [
        { symbol: 'a', meaning: 'จำนวนอะตอมของธาตุนั้นในสูตร', unit: '–' },
        { symbol: 'A', meaning: 'มวลอะตอมของธาตุ', unit: 'g/mol' },
        { symbol: 'M', meaning: 'มวลต่อโมลของสารประกอบ', unit: 'g/mol' },
      ],
    },
    {
      id: 'molecular-formula',
      name: 'สูตรโมเลกุลจากสูตรอย่างง่าย',
      latex: '\\text{สูตรโมเลกุล} = (\\text{สูตรอย่างง่าย})_n \\qquad n = \\frac{\\text{มวลโมเลกุล}}{\\text{มวลของสูตรอย่างง่าย}}',
      variables: [{ symbol: 'n', meaning: 'จำนวนเต็มที่คูณตัวเลขห้อยทุกตัวในสูตรอย่างง่าย', unit: '–' }],
    },
  ],

  simulators: ['mole-calculator', 'empirical-formula'],

  practice: [
    {
      id: 'p1',
      prompt: 'โบรอนในธรรมชาติมี B-10 (มวล 10.013) ร้อยละ 19.9 และ B-11 (มวล 11.009) ร้อยละ 80.1 หามวลอะตอมเฉลี่ยของโบรอน',
      hint: 'คูณมวลกับร้อยละของแต่ละไอโซโทป รวมกัน แล้วหาร 100',
      solution: [
        { label: 'ผลคูณของแต่ละไอโซโทป', latex: '10.013 \\times 19.9 = 199.26 \\qquad 11.009 \\times 80.1 = 881.82' },
        { label: 'รวมแล้วหาร 100', latex: '\\frac{199.26 + 881.82}{100} = 10.81' },
      ],
      answer: 'มวลอะตอมเฉลี่ยของโบรอน ≈ 10.81',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'แก๊สคาร์บอนไดออกไซด์ 22.0 g มีกี่โมล กี่โมเลกุล และมีปริมาตรเท่าใดที่ STP',
      solution: [
        { label: 'จำนวนโมล', latex: 'n = \\frac{22.0}{44.009} = 0.500\\ \\text{mol}' },
        { label: 'จำนวนโมเลกุล', latex: '0.500 \\times 6.02 \\times 10^{23} = 3.01 \\times 10^{23}' },
        { label: 'ปริมาตรที่ STP (CO₂ เป็นแก๊สที่ 0 °C)', latex: '0.500 \\times 22.4 = 11.2\\ \\text{dm}^3' },
      ],
      answer: '0.500 mol · 3.01 × 10²³ โมเลกุล · 11.2 dm³',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'หาร้อยละโดยมวลของเหล็กใน Fe₂O₃',
      solution: [
        { label: 'มวลต่อโมลของ Fe₂O₃', latex: '2(55.845) + 3(15.999) = 159.687\\ \\text{g/mol}' },
        { label: 'ร้อยละโดยมวลของ Fe', latex: '\\frac{111.69}{159.687} \\times 100 = 69.94\\%' },
      ],
      answer: 'เหล็กร้อยละ 69.94 โดยมวล',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'วิตามินซีมีคาร์บอนร้อยละ 40.92 ไฮโดรเจนร้อยละ 4.58 และออกซิเจนร้อยละ 54.50 โดยมวล มีมวลโมเลกุล 176.12 หาสูตรอย่างง่ายและสูตรโมเลกุล',
      hint: 'อัตราส่วนที่ได้มีค่า 1.33 ซึ่งต้องคูณด้วย 3',
      solution: [
        { label: 'จำนวนโมลในสาร 100 g', latex: '\\text{C}: \\frac{40.92}{12.011} = 3.407 \\quad \\text{H}: \\frac{4.58}{1.008} = 4.544 \\quad \\text{O}: \\frac{54.50}{15.999} = 3.406' },
        { label: 'หารด้วย 3.406', latex: '\\text{C} : \\text{H} : \\text{O} = 1 : 1.33 : 1' },
        { label: 'คูณด้วย 3', latex: '3 : 4 : 3 \\Rightarrow \\text{C}_3\\text{H}_4\\text{O}_3' },
        { label: 'มวลของ C₃H₄O₃ และจำนวนเท่า', latex: '88.062 \\qquad n = \\frac{176.12}{88.062} = 2.00' },
      ],
      answer: 'สูตรอย่างง่าย C₃H₄O₃ สูตรโมเลกุล C₆H₈O₆',
      difficulty: 3,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'แก๊สคาร์บอนไดออกไซด์ (CO₂) 88 g มีกี่โมล',
      options: [
        { text: '2.0 mol', correct: true, value: 2 },
        { text: '0.50 mol', value: 0.5, whyWrong: 'เป็นผลของ 44 ÷ 88 ซึ่งหารกลับด้าน จำนวนโมล = มวล ÷ มวลต่อโมล' },
        { text: '3872 mol', value: 3872, whyWrong: 'เป็นผลของ 88 × 44 ต้องหาร ไม่ใช่คูณ' },
        { text: '88 mol', value: 88, whyWrong: 'มวลเป็นกรัมไม่ได้เท่ากับจำนวนโมล ต้องหารด้วยมวลต่อโมลก่อน' },
      ],
      check: { fn: 'molesFromMass', args: { mass: 88, formula: 'CO2' } },
      explanation: 'มวลต่อโมลของ CO₂ = 12.011 + 2(15.999) = 44.009 g/mol จำนวนโมล = 88 ÷ 44.009 = 2.0 mol',
      anchor: 'molar-mass',
      topic: 'โมลกับมวล',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'numerical',
      prompt: 'น้ำ 0.25 mol มีกี่โมเลกุล (ตอบในรูป เช่น 1.5e23 หรือ 1.5 × 10^23)',
      answer: 1.505e23,
      unit: 'โมเลกุล',
      tolerance: 0.01,
      check: { fn: 'particlesFromMoles', args: { mol: 0.25 } },
      explanation: 'จำนวนโมเลกุล = 0.25 × 6.02 × 10²³ = 1.505 × 10²³ โมเลกุล',
      anchor: 'mole',
      topic: 'โมลกับจำนวนอนุภาค',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'numerical',
      prompt: 'แก๊สมีเทน (CH₄) 0.50 mol มีปริมาตรกี่ลูกบาศก์เดซิเมตรที่ STP',
      answer: 11.2,
      unit: 'dm³',
      tolerance: 0.01,
      check: { fn: 'gasVolumeAtSTP', args: { mol: 0.5 } },
      explanation: 'CH₄ เป็นแก๊สที่ 0 °C และ 1 atm จึงใช้ 22.4 dm³/mol ได้: 0.50 × 22.4 = 11.2 dm³',
      anchor: 'gas-volume',
      topic: 'ปริมาตรแก๊สที่ STP',
      difficulty: 1,
    },
    {
      id: 'q4',
      type: 'truefalse',
      prompt: 'น้ำ 1 mol มีปริมาตร 22.4 dm³ ที่ STP',
      correct: false,
      explanation: 'ค่า 22.4 dm³/mol ใช้กับแก๊สเท่านั้น น้ำเดือดที่ 100 °C จึงไม่ได้เป็นแก๊สที่ 0 °C และ 1 atm ใช้ 22.4 dm³/mol กับน้ำไม่ได้',
      anchor: 'gas-volume',
      topic: 'ปริมาตรแก๊สที่ STP',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'numerical',
      prompt: 'คลอรีนในธรรมชาติมี Cl-35 (มวล 34.969) ร้อยละ 75.76 และ Cl-37 (มวล 36.966) ร้อยละ 24.24 มวลอะตอมเฉลี่ยของคลอรีนเป็นเท่าใด',
      answer: 35.45,
      unit: '–',
      tolerance: 0.001,
      check: { fn: 'averageAtomicMass', args: { isotopes: '34.969:75.76,36.966:24.24' } },
      explanation: '(34.969 × 75.76 + 36.966 × 24.24) ÷ 100 = 35.45',
      anchor: 'average-atomic-mass',
      topic: 'มวลอะตอมเฉลี่ย',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'mcq',
      prompt: 'แอมโมเนียมไนเทรต (NH₄NO₃) มีไนโตรเจนร้อยละเท่าใดโดยมวล',
      options: [
        { text: '35.0%', correct: true, value: 35 },
        { text: '17.5%', value: 17.5, whyWrong: 'นับไนโตรเจนเพียงอะตอมเดียว แต่ในสูตรมี N 2 อะตอม (ใน NH₄⁺ และ NO₃⁻)' },
        { text: '82.2%', value: 82.24, whyWrong: 'เป็นร้อยละของไนโตรเจนใน NH₃ ไม่ใช่ NH₄NO₃' },
        { text: '28.0%', value: 28, whyWrong: 'เป็นมวลของไนโตรเจน 2 อะตอม (28.014 g) ยังไม่ได้หารด้วยมวลต่อโมลของสาร' },
      ],
      check: { fn: 'percentByMass', args: { formula: 'NH4NO3', element: 'N' } },
      explanation: 'มวลของ N = 2(14.007) = 28.014 g ในสาร 80.043 g ร้อยละ = 28.014 ÷ 80.043 × 100 = 35.0%',
      anchor: 'percent-composition',
      topic: 'ร้อยละโดยมวล',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'numerical',
      prompt: 'น้ำ 36.03 g มีไฮโดรเจนกี่กรัม (น้ำมีไฮโดรเจนร้อยละ 11.19 โดยมวล)',
      answer: 4.03,
      unit: 'g',
      tolerance: 0.01,
      explanation: 'ตามกฎสัดส่วนคงที่ น้ำทุกตัวอย่างมีไฮโดรเจนร้อยละ 11.19 มวลไฮโดรเจน = 36.03 × 11.19 ÷ 100 = 4.03 g',
      anchor: 'definite-proportions',
      topic: 'กฎสัดส่วนคงที่',
      difficulty: 2,
    },
    {
      id: 'q8',
      type: 'truefalse',
      prompt: 'คาร์บอนไดออกไซด์ที่ได้จากการเผาถ่านและจากการเผาหินปูนมีอัตราส่วนมวลของคาร์บอนต่อออกซิเจนเท่ากัน',
      correct: true,
      explanation: 'ตามกฎสัดส่วนคงที่ สารประกอบชนิดเดียวกันมีอัตราส่วนโดยมวลของธาตุองค์ประกอบคงที่เสมอ ไม่ว่าจะได้มาจากแหล่งใด',
      anchor: 'definite-proportions',
      topic: 'กฎสัดส่วนคงที่',
      difficulty: 1,
    },
    {
      id: 'q9',
      type: 'mcq',
      prompt: 'สูตรอย่างง่ายของกลูโคส (C₆H₁₂O₆) คือข้อใด',
      options: [
        { text: 'CH₂O', correct: true },
        { text: 'C₆H₁₂O₆', whyWrong: 'เป็นสูตรโมเลกุล ตัวเลขห้อยยังหารด้วย 6 ได้ทุกตัว' },
        { text: 'C₃H₆O₃', whyWrong: 'ยังไม่ใช่อัตราส่วนอย่างต่ำ หารด้วย 3 ได้อีก' },
        { text: 'CHO', whyWrong: 'อัตราส่วน C : H : O ในกลูโคสคือ 1 : 2 : 1 ไม่ใช่ 1 : 1 : 1' },
      ],
      explanation: 'C₆H₁₂O₆ หารตัวเลขห้อยทุกตัวด้วย 6 ได้ CH₂O ซึ่งเป็นอัตราส่วนอย่างต่ำ',
      anchor: 'empirical-formula',
      topic: 'สูตรอย่างง่าย',
      difficulty: 1,
    },
    {
      id: 'q10',
      type: 'multi',
      prompt: 'สารใดมีสูตรอย่างง่ายเป็น CH₂O (เลือกได้หลายข้อ)',
      options: [
        { text: 'C₂H₄O₂', correct: true },
        { text: 'C₆H₁₂O₆', correct: true },
        { text: 'CH₄O', whyWrong: 'อัตราส่วน C : H : O = 1 : 4 : 1 ไม่ใช่ 1 : 2 : 1' },
        { text: 'C₂H₆O', whyWrong: 'อัตราส่วน C : H : O = 2 : 6 : 1 ไม่ใช่ 1 : 2 : 1' },
      ],
      explanation: 'C₂H₄O₂ หารด้วย 2 และ C₆H₁₂O₆ หารด้วย 6 ได้ CH₂O ทั้งคู่ สารต่างชนิดกันจึงมีสูตรอย่างง่ายเดียวกันได้',
      anchor: 'molecular-formula',
      topic: 'สูตรอย่างง่ายและสูตรโมเลกุล',
      difficulty: 2,
    },
    {
      id: 'q11',
      type: 'problem',
      prompt: 'สารชนิดหนึ่งมีสูตรอย่างง่าย CH₂O และมีมวลโมเลกุล 180.16 หาสูตรโมเลกุล',
      given: ['C 12.011', 'H 1.008', 'O 15.999'],
      steps: [
        { prompt: 'มวลของสูตรอย่างง่าย CH₂O', answer: 30.026, unit: 'g/mol', tolerance: 0.001, check: { fn: 'molarMass', args: { formula: 'CH2O' } } },
        { prompt: 'จำนวนเท่า n', answer: 6, unit: 'เท่า', tolerance: 0.001, check: { fn: 'molecularFormulaN', args: { empirical: 'CH2O', molarMass: 180.16 } } },
      ],
      explanation: 'มวลของ CH₂O = 12.011 + 2(1.008) + 15.999 = 30.026 n = 180.16 ÷ 30.026 = 6 สูตรโมเลกุลคือ C₆H₁₂O₆',
      anchor: 'molecular-formula',
      topic: 'สูตรโมเลกุล',
      difficulty: 2,
    },
    {
      id: 'q12',
      type: 'numerical',
      prompt: 'แก๊สออกซิเจน (O₂) 0.50 mol มีมวลกี่กรัม',
      answer: 16.0,
      unit: 'g',
      tolerance: 0.01,
      check: { fn: 'massFromMoles', args: { mol: 0.5, formula: 'O2' } },
      explanation: 'มวลต่อโมลของ O₂ = 2(15.999) = 31.998 g/mol มวล = 0.50 × 31.998 = 16.0 g',
      anchor: 'molar-mass',
      topic: 'โมลกับมวล',
      difficulty: 1,
    },
    {
      id: 'q13',
      type: 'conceptual',
      prompt: 'อธิบายว่าทำไมนักเคมีจึงนับสารเป็นโมล แทนที่จะนับจำนวนอะตอมหรือโมเลกุลโดยตรง',
      keywords: ['อนุภาคเล็กมาก', 'จำนวนมหาศาล', 'ชั่งมวล', 'มวลต่อโมล'],
      sampleAnswer:
        'อะตอมและโมเลกุลเล็กมาก สารปริมาณเล็กน้อยก็มีอนุภาคจำนวนมหาศาล เช่น น้ำหนึ่งหยดมีโมเลกุลราว 10²² โมเลกุล จึงนับทีละตัวไม่ได้ โมลรวมอนุภาคเป็นกลุ่มละ 6.02 × 10²³ และสาร 1 โมลมีมวลเป็นกรัมเท่ากับมวลอะตอมหรือมวลโมเลกุล จึงหาจำนวนอนุภาคได้จากการชั่งมวล',
      scored: false,
      explanation: 'โมลเชื่อมสิ่งที่วัดได้ในห้องปฏิบัติการ (มวล) กับจำนวนอนุภาคที่มองไม่เห็น',
      anchor: 'mole',
      topic: 'ความหมายของโมล',
      difficulty: 1,
    },
  ],

  applications: [
    {
      title: 'ฉลากปุ๋ย',
      text: 'ตัวเลขสามตัวบนกระสอบปุ๋ย เช่น 18-51-20 คือร้อยละโดยมวลของไนโตรเจน (คิดเป็นธาตุ N) ฟอสฟอรัส (คิดเป็น P₂O₅) และโพแทสเซียม (คิดเป็น K₂O) ตามลำดับ การเปรียบเทียบปุ๋ยจึงต้องใช้ร้อยละโดยมวล เช่น แอมโมเนียมีไนโตรเจนร้อยละ 82.24 สูงกว่าแอมโมเนียมไนเทรตซึ่งมีร้อยละ 35.00',
    },
    {
      title: 'ชั่งแทนการนับ',
      text: 'ในห้องปฏิบัติการเราชั่งสารแทนการนับอนุภาค เมื่อรู้มวลต่อโมลก็รู้จำนวนอนุภาค จึงผสมสารให้มีจำนวนอนุภาคตามอัตราส่วนที่ต้องการได้ ซึ่งเป็นพื้นฐานของการเตรียมสารละลายในบทที่ 5 และการคำนวณปริมาณสารในปฏิกิริยาในบทที่ 6',
    },
    {
      title: 'หาสูตรของสารใหม่',
      text: 'เมื่อสังเคราะห์หรือสกัดสารชนิดใหม่ได้ นักเคมีวิเคราะห์ว่ามีธาตุใดอยู่ร้อยละเท่าใดโดยมวล แล้วใช้วิธีในบทนี้หาสูตรอย่างง่าย และใช้มวลโมเลกุลที่วัดได้หาสูตรโมเลกุล เช่น สูตรของวิตามินซี C₆H₈O₆',
    },
  ],

  importance:
    'โมลเป็นภาษากลางของการคำนวณในเคมี ทุกบทต่อจากนี้ ทั้งความเข้มข้นของสารละลาย ปริมาณสารสัมพันธ์ แก๊ส อัตราการเกิดปฏิกิริยา และสมดุล ล้วนคิดเป็นโมล ถ้าแปลงมวล จำนวนอนุภาค และปริมาตรแก๊สผ่านโมลได้คล่อง บทที่เหลือจะง่ายขึ้นมาก',

  funFacts: [
    'น้ำหนึ่งหยดมีโมเลกุลราว 10²² โมเลกุล ถ้านับวินาทีละ 10 โมเลกุลจะต้องใช้เวลานานกว่า 30 ล้านล้านปีกว่าจะนับหมด',
    'ตั้งแต่ปี 2019 เลขอาโวกาโดรเป็นค่าที่กำหนดไว้แน่นอนในระบบ SI คือ 6.022 140 76 × 10²³ ไม่ได้มาจากการวัดอีกต่อไป',
  ],

  furtherReading: [
    {
      title: 'Determining Empirical Formulas (CK-12, LibreTexts)',
      detail: 'ขั้นตอนหาสูตรอย่างง่ายพร้อมตัวอย่างเพิ่มเติม (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.12%3A_Determining_Empirical_Formulas',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.4 เล่ม 2', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 4 โมลและสูตรเคมี (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้ ม.4 ข้อ 5–8', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/40/', accessed: '2026-12-03', detail: 'หน้า flippingbook 40–41' },
    { kind: 'web', title: 'The International System of Units (SI), 9th edition, v4.01', publisher: 'Bureau International des Poids et Mesures (BIPM), CC BY 4.0', url: 'https://www.bipm.org/documents/20126/41483022/SI-Brochure-9-EN.pdf', accessed: '2026-12-03', detail: 'นิยามโมล เลขอาโวกาโดร และดาลตัน' },
    { kind: 'web', title: 'NIST Guide to the SI, Chapter 8', publisher: 'NIST (SP 811)', url: 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-8', accessed: '2026-12-03', detail: 'มวลอะตอมสัมพัทธ์และมวลต่อโมล' },
    { kind: 'web', title: 'Abridged Standard Atomic Weights 2024', publisher: 'IUPAC Commission on Isotopic Abundances and Atomic Weights (CIAAW)', url: 'https://www.ciaaw.org/abridged-atomic-weights.htm', accessed: '2026-12-01', detail: 'มวลอะตอมที่ใช้ทั้งบท' },
    { kind: 'web', title: 'Atomic Weights and Isotopic Compositions (B, C, Ne, Mg, Cl, Cu)', publisher: 'NIST Physical Measurement Laboratory', url: 'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl?ele=Cl', accessed: '2026-12-03', detail: 'มวลและปริมาณของไอโซโทป' },
    { kind: 'web', title: 'CODATA 2022: molar volume of ideal gas (273.15 K, 101.325 kPa)', publisher: 'NIST', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?mvolstd', accessed: '2026-12-03' },
    { kind: 'web', title: 'CODATA 2022: molar volume of ideal gas (273.15 K, 100 kPa)', publisher: 'NIST', url: 'https://physics.nist.gov/cgi-bin/cuu/Value?mvol', accessed: '2026-12-03' },
    { kind: 'web', title: 'Standard temperature and pressure', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Standard_temperature_and_pressure', accessed: '2026-12-03', detail: 'IUPAC เปลี่ยนความดันมาตรฐานเป็น 1 bar ในปี 1982' },
    { kind: 'web', title: '10.6: Avogadro\'s Hypothesis and Molar Volume', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.06%3A_Avogadro%27s_Hypothesis_and_Molar_Volume', accessed: '2026-12-03' },
    { kind: 'web', title: 'PubChem compound records, Boiling Point (HSDB): CO₂, CH₄, NH₃, HCl, CO, SO₂, C₂H₆, C₃H₈, NO₂, H₂S', publisher: 'NCBI PubChem', url: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound/3032552/JSON?heading=Boiling+Point', accessed: '2026-12-03', detail: 'สารใดเป็นแก๊สที่ 0 °C และ 1 atm (ลิงก์คือ NO₂)' },
    { kind: 'web', title: 'Diatomic molecule', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Diatomic_molecule', accessed: '2026-12-03' },
    { kind: 'web', title: '10.1: Avogadro\'s Number', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.01%3A_Avogadro%27s_Number', accessed: '2026-12-03' },
    { kind: 'web', title: '10.3: Molar Mass', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.03%3A_Molar_Mass', accessed: '2026-12-03' },
    { kind: 'web', title: '4.4: Law of Definite Proportions', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/04%3A_Atomic_Structure/4.04%3A_Law_of_Definite_Proportions', accessed: '2026-12-03' },
    { kind: 'web', title: 'Proust\'s Law of Constant Proportion', publisher: 'B. Shrestha, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_(Physical_and_Theoretical_Chemistry)/Atomic_Theory/Dalton%27s_Atomic_Theory/Proust%27s_Law_of_Constant_Proportion', accessed: '2026-12-03', detail: 'Proust 1794 และการทดลองกับคอปเปอร์ออกไซด์' },
    { kind: 'web', title: '10.10: Percent Composition', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.10%3A_Percent_Composition', accessed: '2026-12-03' },
    { kind: 'web', title: '10.12: Determining Empirical Formulas', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.12%3A_Determining_Empirical_Formulas', accessed: '2026-12-03' },
    { kind: 'web', title: '10.13: Determining Molecular Formulas', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/10%3A_The_Mole/10.13%3A_Determining_Molecular_Formulas', accessed: '2026-12-03', detail: 'สารที่มีสูตรอย่างง่าย CH₂O' },
    { kind: 'web', title: '3.5: Empirical Formulas from Analysis', publisher: 'M. Blaber, Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_Chemistry_-_The_Central_Science_(Brown_et_al.)/03%3A_Stoichiometry-_Chemical_Formulas_and_Equations/3.05%3A_Empirical_Formulas_from_Analysis', accessed: '2026-12-03', detail: 'วิตามินซีและการคูณอัตราส่วน 1.33 และ 1.25' },
    { kind: 'web', title: '2.12.02: Environment: Fertilizers, Formulas and Ecological Stoichiometry', publisher: 'Vitz, Moore, Shorb et al., ChemPRIME, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/ChemPRIME_(Moore_et_al.)/02%3A_Atoms_Molecules_and_Chemical_Reactions/2.12%3A_Formulas_and_Composition/2.12.02%3A_Environment-_Fertilizers_Formulas_and_Ecological_Stoichiometry', accessed: '2026-12-03', detail: 'ฉลากปุ๋ยและร้อยละของไนโตรเจน' },
  ],

  keywords: ['โมล', 'เลขอาโวกาโดร', 'มวลอะตอม', 'มวลอะตอมเฉลี่ย', 'ไอโซโทป', 'มวลโมเลกุล', 'มวลสูตร', 'มวลต่อโมล', 'STP', 'ปริมาตรแก๊ส', 'กฎสัดส่วนคงที่', 'ร้อยละโดยมวล', 'สูตรอย่างง่าย', 'สูตรเอมพิริคัล', 'สูตรโมเลกุล'],
};
