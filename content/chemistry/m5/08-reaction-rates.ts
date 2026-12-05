import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 8 อัตราการเกิดปฏิกิริยาเคมี
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch08.md (เข้าถึง 2026-12-05) และ DECISIONS D-022
 * ตัวเลขในการคำนวณทุกข้อเป็นของสารสมมุติ (D-008) · ข้อมูล 2A → B มาจาก lib/chemistry-engine/data/rate-datasets.ts
 * ไม่สอนกฎอัตรา อันดับปฏิกิริยา หรือกราฟแมกซ์เวลล์-โบลทซ์มันน์ (D-007)
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm5-08',
  grade: 'm5',
  number: 8,
  slug: 'reaction-rates',
  title: 'อัตราการเกิดปฏิกิริยาเคมี',
  titleEn: 'Rates of Chemical Reactions',
  tagline: 'ปฏิกิริยาเกิดเร็วหรือช้าแค่ไหน วัดอย่างไร และทำไมความเข้มข้น อุณหภูมิ พื้นที่ผิว และตัวเร่งจึงเปลี่ยนอัตราได้',
  strand: 'reactions',
  estimatedMinutes: 150,
  difficulty: 2,
  objectives: [
    'ทดลองและเขียนกราฟการเพิ่มขึ้นหรือลดลงของสารที่วัดได้ในปฏิกิริยา',
    'คำนวณอัตราการเกิดปฏิกิริยาเคมี และเขียนกราฟของสารที่ไม่ได้วัดในปฏิกิริยา',
    'เขียนแผนภาพและอธิบายผลของทิศทางการชนของอนุภาคและพลังงานต่ออัตราการเกิดปฏิกิริยา',
    'ทดลองและอธิบายผลของความเข้มข้น พื้นที่ผิวของสารตั้งต้น อุณหภูมิ และตัวเร่งปฏิกิริยาต่ออัตราการเกิดปฏิกิริยา',
    'เปรียบเทียบอัตราการเกิดปฏิกิริยาเมื่อความเข้มข้น พื้นที่ผิว อุณหภูมิ หรือตัวเร่งปฏิกิริยาเปลี่ยนไป',
    'ยกตัวอย่างและอธิบายปัจจัยที่มีผลต่ออัตราการเกิดปฏิกิริยาในชีวิตประจำวันหรือในอุตสาหกรรม',
  ],
  prerequisites: ['m4-03', 'm4-06', 'm5-07'],
  learn: [
    {
      kind: 'lead',
      text: 'ปฏิกิริยาบางอย่างเกิดในเสี้ยววินาที เช่น การเผาไหม้ของเซลลูโลสในกองไฟ บางอย่างใช้เวลาเป็นปี เช่น การเกิดสนิมของเหล็ก บทนี้ดูว่าจะบอกความเร็วของปฏิกิริยาเป็นตัวเลขได้อย่างไร ปฏิกิริยาเกิดขึ้นได้อย่างไรในระดับอนุภาค และทำไมเราจึงเร่งหรือชะลอปฏิกิริยาได้',
    },

    { kind: 'heading', id: 'rate', text: 'อัตราการเกิดปฏิกิริยาคืออะไร' },
    {
      kind: 'text',
      text: 'ระหว่างที่ปฏิกิริยาดำเนินไป สารตั้งต้นลดลงและผลิตภัณฑ์เพิ่มขึ้น **อัตราการลดลงของสารตั้งต้น** หรือ **อัตราการเพิ่มขึ้นของผลิตภัณฑ์** คือปริมาณที่เปลี่ยนไปต่อหนึ่งหน่วยเวลา ถ้าวัดเป็นความเข้มข้นจะมีหน่วยเป็น mol/(dm³·s) อัตราเป็นค่าบวกเสมอ จึงคิดจากขนาดของการเปลี่ยนแปลงโดยไม่สนใจเครื่องหมาย',
    },
    {
      kind: 'definition',
      term: 'อัตราการเกิดปฏิกิริยาเคมี',
      text: 'อัตราการลดลงของสารตั้งต้นหรืออัตราการเพิ่มขึ้นของผลิตภัณฑ์ หารด้วยเลขสัมประสิทธิ์ของสารนั้นในสมการเคมีที่ดุลแล้ว จึงได้ค่าเดียวกันไม่ว่าจะคิดจากสารตัวใด',
    },
    { kind: 'formulaRef', id: 'rate-of-reaction' },
    {
      kind: 'text',
      text: 'เช่น ปฏิกิริยาสมมุติ 2A → B สาร A ลดลงเร็วเป็น 2 เท่าของที่ B เพิ่มขึ้น เพราะใช้ A 2 อนุภาคได้ B 1 อนุภาค ถ้าไม่หารด้วยสัมประสิทธิ์ อัตราที่คิดจาก A กับจาก B จะไม่เท่ากัน',
    },
    {
      kind: 'list',
      items: [
        '**วัดความเข้มข้น** ของสารตั้งต้นหรือผลิตภัณฑ์ที่เวลาต่าง ๆ หน่วย mol/(dm³·s)',
        '**วัดปริมาตรแก๊ส** ที่เกิดขึ้น หน่วย cm³/s',
        '**วัดมวลที่หายไป** เมื่อแก๊สหนีออกจากภาชนะ หน่วย g/s',
        '**จับเวลา** จนเกิดสิ่งที่สังเกตได้ เช่น ตะกอนขุ่นจนมองไม่เห็นเครื่องหมายใต้ขวด ใช้เปรียบเทียบอัตราระหว่างการทดลอง',
      ],
    },
    {
      kind: 'example',
      title: 'อัตราเฉลี่ยของปฏิกิริยาสมมุติ 2A → B',
      problem: 'ความเข้มข้นของสารสมมุติ A ลดจาก 0.500 mol/dm³ ที่เวลา 0 s เป็น 0.179 mol/dm³ ที่เวลา 20 s จงหาอัตราการลดลงของ A และอัตราการเกิดปฏิกิริยาในช่วงนี้',
      steps: [
        { label: 'อัตราการลดลงของ A', latex: '\\frac{|0.179 - 0.500|}{20 - 0} = \\frac{0.321}{20} = 0.0161\\ \\text{mol/(dm}^3\\text{·s)}' },
        { label: 'หารด้วยสัมประสิทธิ์ของ A (2)', latex: '\\frac{0.0161}{2} = 8.03 \\times 10^{-3}\\ \\text{mol/(dm}^3\\text{·s)}' },
      ],
      answer: 'อัตราการลดลงของ A = 0.0161 mol/(dm³·s) และอัตราการเกิดปฏิกิริยา = 8.03 × 10⁻³ mol/(dm³·s)',
    },

    { kind: 'heading', id: 'average-instant', text: 'อัตราเฉลี่ยและอัตรา ณ เวลาหนึ่ง' },
    {
      kind: 'text',
      text: 'อัตราที่คิดจากช่วงเวลาหนึ่งเป็น **อัตราเฉลี่ย** เหมือนความเร็วเฉลี่ยของการเดินทาง บนกราฟความเข้มข้นกับเวลา อัตราเฉลี่ยคือความชันของเส้นตรงที่ลากผ่านสองจุดบนเส้นโค้ง ส่วน **อัตรา ณ เวลาหนึ่ง** คือความชันของ **เส้นสัมผัส** เส้นโค้งที่เวลานั้น (ไม่คิดเครื่องหมาย แล้วหารด้วยสัมประสิทธิ์) อัตราที่เวลา 0 เรียกว่าอัตราเริ่มต้น',
    },
    {
      kind: 'text',
      text: 'กราฟของสารตั้งต้นส่วนใหญ่ชันมากตอนเริ่มแล้วค่อย ๆ ลาดลง แปลว่าปฏิกิริยาเกิดเร็วตอนแรกและช้าลงเมื่อสารตั้งต้นเหลือน้อย',
    },
    {
      kind: 'simulator',
      simulatorId: 'rate-graph',
      note: 'ใช้ข้อมูลสมมุติของ 2A → B ลองหาอัตราเฉลี่ยจาก A และจาก B ในช่วงเวลาเดียวกัน แล้วเลื่อนเส้นสัมผัสไปตามกราฟ',
    },
    {
      kind: 'example',
      title: 'อัตรา ณ เวลา 10 s จากเส้นสัมผัส',
      problem: 'ข้อมูลของสารสมมุติ A ในปฏิกิริยา 2A → B: ที่ 5 s [A] = 0.387 mol/dm³ และที่ 15 s [A] = 0.232 mol/dm³ ถ้าประมาณความชันของเส้นสัมผัสที่ 10 s จากสองจุดนี้ อัตราการเกิดปฏิกิริยา ณ เวลา 10 s เป็นเท่าใด',
      steps: [
        { label: 'ความชัน', latex: '\\frac{0.232 - 0.387}{15 - 5} = -0.0155\\ \\text{mol/(dm}^3\\text{·s)}' },
        { label: 'ไม่คิดเครื่องหมาย แล้วหารด้วย 2', latex: '\\frac{0.0155}{2} = 7.75 \\times 10^{-3}\\ \\text{mol/(dm}^3\\text{·s)}' },
      ],
      answer: 'ประมาณ 7.75 × 10⁻³ mol/(dm³·s) ซึ่งเร็วกว่าอัตราเฉลี่ยช่วง 0–20 s เล็กน้อย เพราะช่วงต้นปฏิกิริยาเร็วกว่า',
    },

    { kind: 'heading', id: 'unmeasured', text: 'เขียนกราฟของสารที่ไม่ได้วัด' },
    {
      kind: 'text',
      text: 'ถ้าวัดสารได้เพียงตัวเดียว ก็หาสารตัวอื่นได้จากอัตราส่วนโดยโมลในสมการ (บทที่ 6) เช่น 2A → B ถ้าเริ่มด้วย A 0.500 mol/dm³ และไม่มี B เมื่อ A ลดลงไป x mol/dm³ จะได้ B เพิ่มขึ้น x ÷ 2 mol/dm³',
    },
    {
      kind: 'table',
      caption: 'ข้อมูลสมมุติของ 2A → B: วัด A แล้วคำนวณ B',
      headers: ['เวลา (s)', '[A] ที่วัด (mol/dm³)', 'A ที่ลดลง', '[B] = A ที่ลดลง ÷ 2'],
      rows: [
        ['0', '0.500', '0', '0'],
        ['10', '0.299', '0.201', '0.1005'],
        ['20', '0.179', '0.321', '0.1605'],
        ['30', '0.107', '0.393', '0.1965'],
      ],
    },
    {
      kind: 'callout',
      variant: 'tip',
      title: 'อ่านกราฟให้ออก',
      text: 'เส้นของสารตั้งต้นลดลง เส้นของผลิตภัณฑ์เพิ่มขึ้น และทั้งสองเส้นแบนราบลงเมื่อปฏิกิริยาช้าลง ความชันของเส้น B เป็นครึ่งหนึ่งของความชันของเส้น A (ไม่คิดเครื่องหมาย) ที่ทุกเวลา',
    },

    { kind: 'heading', id: 'collision', text: 'การชนกันของอนุภาคและพลังงานก่อกัมมันต์' },
    {
      kind: 'text',
      text: 'อนุภาคของสารตั้งต้นต้องชนกันจึงจะเกิดปฏิกิริยาได้ แต่ไม่ใช่ทุกการชนที่ทำให้เกิดผลิตภัณฑ์ การชนที่ทำให้เกิดปฏิกิริยาต้องมีครบ 2 ข้อ',
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        '**ทิศทางเหมาะสม:** อนุภาคต้องหันส่วนที่ทำปฏิกิริยาเข้าหากัน เช่น เอทีน (C₂H₄) กับ HCl จะเกิดปฏิกิริยาเมื่อด้าน H ของ HCl ชนเข้าที่พันธะคู่ C=C ถ้าชนด้าน Cl จะกระเด็นออกจากกันโดยไม่เปลี่ยนแปลง',
        '**พลังงานพอ:** พลังงานของการชนต้องอย่างน้อยเท่ากับ **พลังงานก่อกัมมันต์ (Ea)** ซึ่งเป็นพลังงานต่ำสุดที่ใช้สลายพันธะเดิมเพื่อเริ่มสร้างพันธะใหม่ ถ้าพลังงานน้อยกว่า Ea อนุภาคจะกระเด็นออกจากกัน',
      ],
    },
    {
      kind: 'text',
      text: 'ปฏิกิริยาที่มี Ea ต่ำมักเกิดเร็ว ส่วนปฏิกิริยาที่มี Ea สูงมักเกิดช้า บางปฏิกิริยาเกิดได้เองที่อุณหภูมิห้อง เช่น โซเดียมกับน้ำ บางปฏิกิริยาต้องให้พลังงานก่อน เช่น ดอกไม้ไฟต้องใช้ความร้อนจากชนวนจึงจะเกิดปฏิกิริยา',
    },
    {
      kind: 'simulator',
      simulatorId: 'collision-model',
      note: 'แบบจำลองของสารสมมุติ ดูว่าการชนแบบไหนทำให้เกิด C แล้วเปลี่ยนปัจจัยทีละอย่างเพื่อเทียบจำนวน C ที่เกิดใน 30 วินาที',
    },

    { kind: 'heading', id: 'energy-diagram', text: 'แผนภาพพลังงาน' },
    {
      kind: 'text',
      text: 'แผนภาพพลังงานแสดงพลังงานของระบบตลอดการเกิดปฏิกิริยา เริ่มที่ระดับของสารตั้งต้น ขึ้นไปถึงยอด แล้วลงมาที่ระดับของผลิตภัณฑ์ **ความสูงจากสารตั้งต้นถึงยอดคือ Ea** และ **ผลต่างระหว่างผลิตภัณฑ์กับสารตั้งต้นคือ ΔH** (บทที่ 3)',
    },
    {
      kind: 'compare',
      title: 'แผนภาพพลังงานของปฏิกิริยาคายความร้อนและดูดความร้อน',
      left: { title: 'ปฏิกิริยาคายความร้อน', items: ['ผลิตภัณฑ์อยู่ต่ำกว่าสารตั้งต้น', 'ΔH ติดลบ', 'ยังต้องผ่านยอด Ea ก่อนจึงจะเกิดปฏิกิริยา'] },
      right: { title: 'ปฏิกิริยาดูดความร้อน', items: ['ผลิตภัณฑ์อยู่สูงกว่าสารตั้งต้น', 'ΔH เป็นบวก', 'ยอดอยู่สูงกว่าผลิตภัณฑ์ Ea จึงมากกว่า ΔH'] },
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'สารเชิงซ้อนกัมมันต์',
      text: 'ที่ยอดของแผนภาพ อะตอมจัดตัวเป็นโครงสร้างที่ไม่เสถียร พันธะเดิมยังสลายไม่หมดและพันธะใหม่ยังสร้างไม่เสร็จ เรียกว่า **สารเชิงซ้อนกัมมันต์** (activated complex หรือ transition state) มีอายุประมาณ 10⁻¹³ s และแยกออกมาไม่ได้ อาจกลับไปเป็นสารตั้งต้นหรือไปเป็นผลิตภัณฑ์ก็ได้ ส่วนนี้ไม่ออกข้อสอบ',
    },

    { kind: 'heading', id: 'factors', text: 'ปัจจัยที่มีผลต่ออัตราการเกิดปฏิกิริยา' },
    {
      kind: 'table',
      caption: 'ปัจจัย 4 อย่างตามผลการเรียนรู้ และคำอธิบายด้วยการชนของอนุภาค',
      headers: ['ปัจจัย', 'ผล', 'เหตุผลระดับอนุภาค'],
      rows: [
        ['ความเข้มข้น (ความดันสำหรับแก๊ส)', 'เข้มข้นขึ้น อัตราเพิ่ม', 'อนุภาคในที่เดียวกันมากขึ้น ชนกันบ่อยขึ้น'],
        ['พื้นที่ผิวของสารตั้งต้นที่เป็นของแข็ง', 'ชิ้นเล็กหรือผง อัตราเพิ่ม', 'มีพื้นผิวให้อนุภาคอื่นชนมากขึ้น (ชนได้เฉพาะอนุภาคที่ผิว)'],
        ['อุณหภูมิ', 'สูงขึ้น อัตราเพิ่ม', 'อนุภาคเร็วขึ้น ชนบ่อยขึ้น และที่สำคัญกว่าคือมีการชนที่พลังงานถึง Ea มากขึ้น'],
        ['ตัวเร่งปฏิกิริยา', 'อัตราเพิ่ม', 'ให้เส้นทางใหม่ที่มี Ea ต่ำกว่า การชนที่พลังงานถึง Ea จึงมากขึ้น'],
      ],
    },
    {
      kind: 'text',
      text: 'เรื่องอุณหภูมิ ถ้าดูเพียงการชนที่บ่อยขึ้น จะอธิบายผลได้น้อยมาก เมื่ออุณหภูมิเพิ่มจาก 293 K เป็น 303 K อนุภาคชนกันบ่อยขึ้นเพียงประมาณ 1.7% แต่จำนวนการชนที่มีพลังงานถึง Ea เพิ่มขึ้นมากกว่านั้นมาก ปัจจัยด้านพลังงานจึงเป็นเหตุผลหลัก',
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'กฎคร่าว ๆ "ทุก 10 °C อัตราเพิ่มเป็น 2 เท่า"',
      text: 'บางตำราบอกว่าเมื่ออุณหภูมิเพิ่ม 10 °C อัตราจะเพิ่มประมาณ 2 เท่า ข้อนี้เป็นเพียงค่าประมาณคร่าว ๆ สำหรับหลายปฏิกิริยาที่เกิดใกล้อุณหภูมิห้อง ไม่ใช่ทุกปฏิกิริยา และบางปฏิกิริยาที่เร็วมากอยู่แล้ว เช่น การตกตะกอนหรือการสะเทิน แทบไม่เห็นความต่าง จึงไม่ใช้กฎนี้ในการคำนวณ',
    },
    {
      kind: 'text',
      text: '**ตัวเร่งปฏิกิริยา** ทำให้ปฏิกิริยาเกิดเร็วขึ้นโดยให้เส้นทางใหม่ที่มี Ea ต่ำกว่า เมื่อปฏิกิริยาสิ้นสุด ตัวเร่งไม่ถูกใช้หมด มีมวลเท่าเดิมและนำกลับมาใช้ได้อีก ตัวเร่งไม่เปลี่ยน ΔH ของปฏิกิริยา เช่น สารละลายไฮโดรเจนเปอร์ออกไซด์ 3% เก็บบนชั้นได้หลายปี แต่ถ้าใส่แมงกานีสไดออกไซด์ (MnO₂) เล็กน้อยจะสลายหมดในไม่กี่นาที เอนไซม์ในสิ่งมีชีวิตก็เป็นตัวเร่งปฏิกิริยา',
    },
    {
      kind: 'equation',
      id: 'peroxide-decomposition',
      caption: 'การสลายตัวของไฮโดรเจนเปอร์ออกไซด์ (MnO₂ เป็นตัวเร่ง)',
      equation: { kind: 'chemical', reactants: [{ formula: 'H2O2', coef: 2, state: 'aq' }], products: [{ formula: 'H2O', coef: 2, state: 'l' }, { formula: 'O2', state: 'g' }], arrow: 'forward' },
    },
    {
      kind: 'text',
      text: '**ตัวหน่วงปฏิกิริยา** ทำตรงข้ามกับตัวเร่ง คือทำให้ปฏิกิริยาช้าลงหรือหยุด เช่น ในไฮโดรเจนเปอร์ออกไซด์ที่ขายตามร้านยา มีการเติมอะเซทานิไลด์เพื่อชะลอการสลายตัว นอกจากนี้ **ชนิดของสาร** ก็มีผล เช่น โซเดียมทำปฏิกิริยากับน้ำทันที ส่วนแคลเซียมทำปฏิกิริยากับน้ำช้ากว่ามาก',
    },

    { kind: 'heading', id: 'experiments', text: 'การทดลองวัดอัตราการเกิดปฏิกิริยา' },
    {
      kind: 'steps',
      title: 'แมกนีเซียมกับกรดไฮโดรคลอริก: วัดปริมาตรแก๊ส',
      steps: [
        { title: 'เตรียม', text: 'ใส่กรดไฮโดรคลอริกในขวดรูปกรวย ต่อท่อไปยังกระบอกตวงที่คว่ำในน้ำเพื่อเก็บแก๊ส' },
        { title: 'เริ่ม', text: 'ใส่ริบบิ้นแมกนีเซียม ปิดจุกยาง แล้วเริ่มจับเวลา' },
        { title: 'บันทึก', text: 'อ่านปริมาตรแก๊สไฮโดรเจนทุก 10 วินาทีจนไม่มีแก๊สเกิดเพิ่ม' },
        { title: 'เขียนกราฟ', text: 'เขียนกราฟปริมาตรแก๊สกับเวลา ความชันตอนแรกมากที่สุด แล้วลดลงเมื่อแมกนีเซียมถูกใช้ไป' },
      ],
    },
    {
      kind: 'equation',
      id: 'magnesium-acid',
      caption: 'แมกนีเซียมกับกรดไฮโดรคลอริก',
      equation: { kind: 'chemical', reactants: [{ formula: 'Mg', state: 's' }, { formula: 'HCl', coef: 2, state: 'aq' }], products: [{ formula: 'MgCl2', state: 'aq' }, { formula: 'H2', state: 'g' }], arrow: 'forward' },
    },
    {
      kind: 'safety',
      hazards: ['GHS02'],
      title: 'แก๊สไฮโดรเจน',
      text: 'แก๊สไฮโดรเจนติดไฟง่ายมาก ห้ามมีเปลวไฟใกล้ชุดทดลอง สวมแว่นตานิรภัยเพราะฟองแก๊สอาจทำให้กรดกระเด็น และใช้จุกยาง',
    },
    {
      kind: 'list',
      items: [
        '**โซเดียมไทโอซัลเฟตกับกรดไฮโดรคลอริก:** เกิดกำมะถันเป็นตะกอนขุ่น จับเวลาจนมองไม่เห็นเครื่องหมายกากบาทใต้ขวด ทำซ้ำที่ความเข้มข้นหรืออุณหภูมิต่าง ๆ แล้วเทียบด้วยค่า 1 ÷ เวลา ซึ่งใช้เปรียบเทียบเท่านั้น ไม่ใช่อัตราจริง',
        '**หินอ่อนกับกรด:** ชั่งมวลที่หายไปเมื่อแก๊สคาร์บอนไดออกไซด์หนีออกไป หินอ่อนก้อนเล็กให้กราฟชันกว่าก้อนใหญ่ในช่วงแรก',
        '**ไฮโดรเจนเปอร์ออกไซด์กับตัวเร่ง:** เทียบ MnO₂ ตับ และมันฝรั่ง ดูความเร็วของฟองและทดสอบแก๊สออกซิเจนด้วยก้านธูปที่ติดไฟเป็นถ่านแดง ตับหรือมันฝรั่งที่ต้มแล้วแทบไม่มีผล เพราะเอนไซม์ถูกทำลาย',
      ],
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ความปลอดภัยในการทดลองอื่น',
      text: 'ปฏิกิริยาไทโอซัลเฟตกับกรดให้แก๊สซัลเฟอร์ไดออกไซด์ซึ่งเป็นพิษ ต้องทำในที่อากาศถ่ายเทดีและเทของเสียทิ้งทันที ไฮโดรเจนเปอร์ออกไซด์เข้มข้นกัดกร่อน และต้องสวมแว่นตานิรภัยทุกการทดลอง',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'เปรียบเทียบให้ยุติธรรม',
      text: 'เปลี่ยนปัจจัยทีละอย่าง ส่วนอย่างอื่นต้องเท่าเดิม เช่น ถ้าทดสอบพื้นที่ผิว ต้องใช้หินอ่อนมวลเท่ากัน กรดความเข้มข้นและอุณหภูมิเท่ากัน',
    },
  ],

  simulators: ['collision-model', 'rate-graph'],

  formulas: [
    {
      id: 'rate-of-reaction',
      name: 'อัตราการเกิดปฏิกิริยา',
      latex: '\\text{อัตรา} = \\frac{1}{a} \\cdot \\frac{|\\Delta [\\text{A}]|}{\\Delta t}',
      variables: [
        { symbol: 'a', meaning: 'เลขสัมประสิทธิ์ของสาร A ในสมการที่ดุลแล้ว', unit: '–' },
        { symbol: '\\Delta [\\text{A}]', meaning: 'ความเข้มข้นที่เปลี่ยนไปของสาร A (สารตั้งต้นหรือผลิตภัณฑ์)', unit: 'mol/dm³' },
        { symbol: '\\Delta t', meaning: 'ช่วงเวลา', unit: 's' },
      ],
      conditions: ['ไม่คิดเครื่องหมาย อัตราเป็นค่าบวกเสมอ', 'ถ้าไม่หารด้วย a จะได้อัตราการลดลงหรือเพิ่มขึ้นของสาร A', 'อัตรา ณ เวลาหนึ่งใช้ความชันของเส้นสัมผัสแทน |Δ[A]| ÷ Δt'],
    },
  ],

  practice: [
    {
      id: 'p1',
      prompt: 'ปฏิกิริยาสมมุติ X → 2Y ความเข้มข้นของ X ลดจาก 0.80 mol/dm³ เป็น 0.50 mol/dm³ ใน 30 s จงหาอัตราการลดลงของ X อัตราการเพิ่มขึ้นของ Y และอัตราการเกิดปฏิกิริยา',
      solution: [
        { label: 'อัตราการลดลงของ X', latex: '\\frac{0.80 - 0.50}{30} = 0.010\\ \\text{mol/(dm}^3\\text{·s)}' },
        { label: 'Y เกิดเป็น 2 เท่าของ X ที่ใช้', latex: '2 \\times 0.010 = 0.020\\ \\text{mol/(dm}^3\\text{·s)}' },
        { label: 'อัตราการเกิดปฏิกิริยา', latex: '\\frac{0.010}{1} = \\frac{0.020}{2} = 0.010\\ \\text{mol/(dm}^3\\text{·s)}' },
      ],
      answer: 'X ลดลง 0.010, Y เพิ่มขึ้น 0.020 และอัตราการเกิดปฏิกิริยา 0.010 mol/(dm³·s)',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'ปฏิกิริยาสมมุติที่ให้แก๊ส เก็บแก๊สได้ 48 cm³ ใน 60 s แรก และได้เพิ่มอีก 12 cm³ ในช่วง 60–120 s อัตราเฉลี่ยของการเกิดแก๊สในแต่ละช่วงเป็นเท่าใด และบอกอะไรเกี่ยวกับปฏิกิริยา',
      solution: [
        { label: 'ช่วง 0–60 s', latex: '\\frac{48}{60} = 0.80\\ \\text{cm}^3\\text{/s}' },
        { label: 'ช่วง 60–120 s', latex: '\\frac{12}{60} = 0.20\\ \\text{cm}^3\\text{/s}' },
      ],
      answer: '0.80 cm³/s และ 0.20 cm³/s ปฏิกิริยาช้าลงเมื่อเวลาผ่านไปเพราะสารตั้งต้นเหลือน้อยลง',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'ปฏิกิริยาสมมุติ A → B เส้นสัมผัสกราฟ [A] ที่เวลา 40 s ผ่านจุด (0 s, 0.90 mol/dm³) และ (80 s, 0.10 mol/dm³) อัตราการเกิดปฏิกิริยา ณ เวลา 40 s เป็นเท่าใด',
      solution: [
        { label: 'ความชันของเส้นสัมผัส', latex: '\\frac{0.10 - 0.90}{80 - 0} = -0.010\\ \\text{mol/(dm}^3\\text{·s)}' },
        { label: 'ไม่คิดเครื่องหมาย สัมประสิทธิ์เป็น 1', latex: '0.010\\ \\text{mol/(dm}^3\\text{·s)}' },
      ],
      answer: '0.010 mol/(dm³·s)',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'อธิบายด้วยการชนของอนุภาคว่า ทำไมแมงกานีสไดออกไซด์ (MnO₂) แบบผงจึงเร่งการสลายตัวของไฮโดรเจนเปอร์ออกไซด์ได้เร็วกว่าแบบเม็ดที่มีมวลเท่ากัน',
      solution: [{ label: 'พื้นที่ผิว', detail: 'โมเลกุลของ H₂O₂ ทำปฏิกิริยาได้เมื่อชนกับผิวของ MnO₂ เท่านั้น ผงมีพื้นที่ผิวรวมมากกว่าเม็ดมาก จึงมีการชนต่อวินาทีมากกว่า และมีการชนที่ทำให้เกิดปฏิกิริยามากกว่า' }],
      answer: 'ผงมีพื้นที่ผิวมากกว่า โมเลกุลของ H₂O₂ จึงชนกับผิวของ MnO₂ ได้บ่อยกว่า',
      difficulty: 1,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'ปฏิกิริยาสมมุติ A → B ความเข้มข้นของ A ลดจาก 0.60 mol/dm³ เป็น 0.36 mol/dm³ ใน 40 s อัตราการเกิดปฏิกิริยาเฉลี่ยเป็นเท่าใด',
      options: [
        { text: '0.0060 mol/(dm³·s)', correct: true, value: 0.006 },
        { text: '0.0090 mol/(dm³·s)', value: 0.009, whyWrong: 'ใช้ความเข้มข้นตอนท้าย 0.36 ÷ 40 ต้องใช้ความเข้มข้นที่เปลี่ยนไป 0.60 − 0.36 = 0.24' },
        { text: '0.024 mol/(dm³·s)', value: 0.024, whyWrong: 'หารด้วย 10 แทนที่จะหารด้วยเวลา 40 s' },
        { text: '0.0150 mol/(dm³·s)', value: 0.015, whyWrong: 'ใช้ความเข้มข้นเริ่มต้น 0.60 ÷ 40 ต้องใช้ความเข้มข้นที่เปลี่ยนไป' },
      ],
      check: { fn: 'averageRate', args: { c1: 0.6, c2: 0.36, t1: 0, t2: 40 } },
      explanation: 'อัตรา = |0.36 − 0.60| ÷ 40 = 0.24 ÷ 40 = 0.0060 mol/(dm³·s) สัมประสิทธิ์ของ A เป็น 1',
      anchor: 'rate',
      topic: 'การคำนวณอัตรา',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'numerical',
      prompt: 'ปฏิกิริยาสมมุติ 2A → B ความเข้มข้นของ A ลดจาก 0.50 mol/dm³ เป็น 0.30 mol/dm³ ใน 20 s อัตราการเกิดปฏิกิริยาเป็นกี่ mol/(dm³·s)',
      answer: 0.005,
      unit: 'mol/(dm³·s)',
      tolerance: 0.01,
      check: { fn: 'averageRate', args: { c1: 0.5, c2: 0.3, t1: 0, t2: 20, coefficient: 2 } },
      explanation: 'อัตราการลดลงของ A = 0.20 ÷ 20 = 0.010 mol/(dm³·s) หารด้วยสัมประสิทธิ์ 2 ได้อัตราการเกิดปฏิกิริยา 0.0050 mol/(dm³·s)',
      anchor: 'rate',
      topic: 'การคำนวณอัตรา',
      difficulty: 2,
    },
    {
      id: 'q3',
      type: 'truefalse',
      prompt: 'ตัวเร่งปฏิกิริยาทำให้ ΔH ของปฏิกิริยาลดลง',
      correct: false,
      explanation: 'ตัวเร่งลด Ea โดยให้เส้นทางใหม่ แต่ระดับพลังงานของสารตั้งต้นและผลิตภัณฑ์เท่าเดิม ΔH จึงไม่เปลี่ยน',
      anchor: 'factors',
      topic: 'ตัวเร่งปฏิกิริยา',
      difficulty: 1,
    },
    {
      id: 'q4',
      type: 'multi',
      prompt: 'การชนแบบใดจึงทำให้เกิดปฏิกิริยา (เลือกได้หลายข้อ ต้องเลือกให้ครบ)',
      options: [
        { text: 'อนุภาคชนกันในทิศทางที่เหมาะสม', correct: true },
        { text: 'พลังงานของการชนอย่างน้อยเท่ากับพลังงานก่อกัมมันต์', correct: true },
        { text: 'ทุกการชนของสารตั้งต้น', whyWrong: 'การชนส่วนใหญ่ไม่ทำให้เกิดปฏิกิริยา เพราะทิศทางไม่เหมาะสมหรือพลังงานไม่ถึง Ea' },
        { text: 'การชนที่มีพลังงานเท่ากับ ΔH', whyWrong: 'พลังงานที่ต้องถึงคือ Ea ไม่ใช่ ΔH ซึ่งเป็นผลต่างของพลังงานระหว่างผลิตภัณฑ์กับสารตั้งต้น' },
      ],
      explanation: 'การชนที่ทำให้เกิดปฏิกิริยาต้องมีทั้งทิศทางที่เหมาะสมและพลังงานอย่างน้อยเท่ากับ Ea',
      anchor: 'collision',
      topic: 'การชนของอนุภาค',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'mcq',
      prompt: 'หินอ่อนมวลเท่ากันใส่ในกรดที่เข้มข้นเท่ากันและอุณหภูมิเท่ากัน แบบผงเกิดฟองแก๊สเร็วกว่าแบบก้อน เพราะเหตุใด',
      options: [
        { text: 'ผงมีพื้นที่ผิวมากกว่า อนุภาคของกรดชนได้บ่อยกว่า', correct: true },
        { text: 'ผงมี Ea ต่ำกว่าก้อน', whyWrong: 'สารชนิดเดียวกันมี Ea เท่ากัน ที่ต่างคือจำนวนอนุภาคที่ผิวให้ชนได้' },
        { text: 'ผงทำให้กรดเข้มข้นขึ้น', whyWrong: 'กรดยังมีความเข้มข้นเท่าเดิม ตัวแปรที่ต่างคือพื้นที่ผิว' },
        { text: 'ผงทำให้อุณหภูมิของกรดสูงขึ้นก่อนเกิดปฏิกิริยา', whyWrong: 'โจทย์กำหนดอุณหภูมิเท่ากัน ตัวแปรที่ต่างคือพื้นที่ผิว' },
      ],
      explanation: 'ปฏิกิริยาเกิดที่ผิวของแข็ง ผงมีพื้นที่ผิวรวมมากกว่าก้อนที่มวลเท่ากัน จึงมีการชนต่อวินาทีมากกว่า',
      anchor: 'factors',
      topic: 'พื้นที่ผิว',
      difficulty: 1,
    },
    {
      id: 'q6',
      type: 'problem',
      prompt: 'ปฏิกิริยาสมมุติ 2A → B ใน 25 s ความเข้มข้นของ A ลดลง 0.30 mol/dm³',
      steps: [
        { prompt: 'อัตราการลดลงของ A', answer: 0.012, unit: 'mol/(dm³·s)', tolerance: 0.01, check: { fn: 'averageRate', args: { c1: 0.3, c2: 0, t1: 0, t2: 25 } } },
        { prompt: 'อัตราการเกิดปฏิกิริยา', answer: 0.006, unit: 'mol/(dm³·s)', tolerance: 0.01, check: { fn: 'averageRate', args: { c1: 0.3, c2: 0, t1: 0, t2: 25, coefficient: 2 } } },
        { prompt: 'อัตราการเพิ่มขึ้นของ B', answer: 0.006, unit: 'mol/(dm³·s)', tolerance: 0.01 },
      ],
      explanation: 'A ลดลง 0.30 ÷ 25 = 0.012 mol/(dm³·s) หารด้วย 2 ได้อัตราการเกิดปฏิกิริยา 0.0060 และ B มีสัมประสิทธิ์ 1 จึงเพิ่มขึ้น 0.0060 mol/(dm³·s)',
      anchor: 'unmeasured',
      topic: 'การคำนวณอัตรา',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'mcq',
      prompt: 'ในแผนภาพพลังงานของปฏิกิริยาหนึ่ง ผลิตภัณฑ์อยู่ต่ำกว่าสารตั้งต้น ข้อใดถูก',
      options: [
        { text: 'เป็นปฏิกิริยาคายความร้อน ΔH ติดลบ', correct: true },
        { text: 'เป็นปฏิกิริยาดูดความร้อน ΔH เป็นบวก', whyWrong: 'ปฏิกิริยาดูดความร้อนมีผลิตภัณฑ์อยู่สูงกว่าสารตั้งต้น' },
        { text: 'ปฏิกิริยาไม่มีพลังงานก่อกัมมันต์', whyWrong: 'ปฏิกิริยาคายความร้อนยังต้องผ่านยอด Ea ก่อน' },
        { text: 'Ea เท่ากับ ΔH', whyWrong: 'Ea วัดจากสารตั้งต้นถึงยอด ส่วน ΔH วัดจากสารตั้งต้นถึงผลิตภัณฑ์ เป็นคนละค่า' },
      ],
      explanation: 'ผลิตภัณฑ์มีพลังงานต่ำกว่าสารตั้งต้น ระบบจึงคายพลังงานออกมา ΔH ติดลบ',
      anchor: 'energy-diagram',
      topic: 'แผนภาพพลังงาน',
      difficulty: 1,
    },
    {
      id: 'q8',
      type: 'numerical',
      prompt: 'ปฏิกิริยาสมมุติ A → B เส้นสัมผัสกราฟ [A] ที่เวลาหนึ่งผ่านจุด (0 s, 0.80 mol/dm³) และ (50 s, 0.30 mol/dm³) อัตราการเกิดปฏิกิริยา ณ เวลานั้นเป็นกี่ mol/(dm³·s)',
      answer: 0.01,
      unit: 'mol/(dm³·s)',
      tolerance: 0.01,
      check: { fn: 'averageRate', args: { c1: 0.8, c2: 0.3, t1: 0, t2: 50 } },
      explanation: 'ความชันของเส้นสัมผัส = (0.30 − 0.80) ÷ 50 = −0.010 ไม่คิดเครื่องหมายได้ 0.010 mol/(dm³·s)',
      anchor: 'average-instant',
      topic: 'อัตรา ณ เวลาหนึ่ง',
      difficulty: 2,
    },
    {
      id: 'q9',
      type: 'truefalse',
      prompt: 'อุณหภูมิที่สูงขึ้นทำให้อัตราเพิ่มขึ้น โดยเหตุผลหลักคือมีการชนที่พลังงานถึง Ea มากขึ้น ไม่ใช่แค่ชนกันบ่อยขึ้น',
      correct: true,
      explanation: 'อนุภาคชนกันบ่อยขึ้นเพียงเล็กน้อยเมื่ออุณหภูมิเพิ่ม แต่สัดส่วนของการชนที่มีพลังงานถึง Ea เพิ่มขึ้นมาก',
      anchor: 'factors',
      topic: 'อุณหภูมิ',
      difficulty: 2,
    },
    {
      id: 'q10',
      type: 'truefalse',
      prompt: 'ตัวหน่วงปฏิกิริยาทำให้ปฏิกิริยาเกิดช้าลง',
      correct: true,
      explanation: 'ตัวหน่วงทำตรงข้ามกับตัวเร่ง เช่น อะเซทานิไลด์ที่เติมในไฮโดรเจนเปอร์ออกไซด์เพื่อชะลอการสลายตัว',
      anchor: 'factors',
      topic: 'ตัวหน่วงปฏิกิริยา',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'conceptual',
      prompt: 'ทำไมอาหารที่เก็บในตู้เย็นจึงเสียช้ากว่าอาหารที่วางไว้ที่อุณหภูมิห้อง',
      keywords: ['อุณหภูมิต่ำ', 'อัตราช้าลง', 'แบคทีเรีย', 'พลังงานถึง Ea น้อยลง'],
      sampleAnswer: 'การเน่าเสียเกิดจากปฏิกิริยาเคมีและการเติบโตของแบคทีเรีย ที่อุณหภูมิต่ำ อนุภาคเคลื่อนที่ช้าลง การชนที่มีพลังงานถึง Ea น้อยลง ปฏิกิริยาจึงช้าลงและแบคทีเรียเพิ่มจำนวนช้าลง แต่ไม่หยุด',
      scored: false,
      explanation: 'อุณหภูมิต่ำทำให้อัตราการเกิดปฏิกิริยาลดลง ตู้เย็นชะลอแต่ไม่หยุดการเติบโตของแบคทีเรีย',
      anchor: 'factors',
      topic: 'การประยุกต์ใช้',
      difficulty: 1,
    },
  ],

  applications: [
    {
      title: 'ตู้เย็นชะลอการเน่าเสียของอาหาร',
      text: 'ที่อุณหภูมิห้อง แบคทีเรียที่เป็นอันตรายเพิ่มจำนวนเป็น 2 เท่าได้ในทุก 20 นาที องค์การอาหารและยาของสหรัฐอเมริกาแนะนำให้ตั้งตู้เย็นไว้ไม่เกิน 40 °F (ประมาณ 4 °C) และช่องแช่แข็งที่ 0 °F (ประมาณ −18 °C) ความเย็นชะลอการเติบโตของแบคทีเรียแต่ไม่ได้หยุด',
    },
    {
      title: 'การระเบิดของฝุ่น',
      text: 'ผงละเอียดมีพื้นที่ผิวมากจึงเผาไหม้ได้เร็วมาก เช่น วัตถุทรงกลมมวล 1 kg มีพื้นที่ผิวประมาณ 0.048 m² แต่ถ้าบดเป็นอนุภาคขนาด 50 ไมโครเมตร จะมีพื้นที่ผิวรวมประมาณ 120 m² ฝุ่นแป้ง น้ำตาล ถ่านหิน และขี้เลื่อยที่ฟุ้งในอากาศในที่ปิดจึงระเบิดได้ถ้ามีแหล่งจุดติดไฟ เคยเกิดการระเบิดของฝุ่นในไซโลเก็บเมล็ดพืชและในเหมืองถ่านหิน',
    },
    {
      title: 'เครื่องฟอกไอเสียรถยนต์',
      text: 'เครื่องฟอกไอเสียใช้โลหะแพลทินัม แพลเลเดียม และโรเดียมเป็นตัวเร่ง เคลือบบาง ๆ บนเซรามิกรูปรังผึ้งเพื่อให้มีพื้นที่ผิวมาก เพราะไอเสียผ่านไปเร็วมาก ตัวเร่งช่วยเปลี่ยนคาร์บอนมอนอกไซด์ ไนโตรเจนออกไซด์ และไฮโดรคาร์บอนที่เผาไหม้ไม่หมดให้เป็นสารที่อันตรายน้อยลง และทำงานได้ดีเมื่อร้อนถึงประมาณ 400 °C',
    },
    {
      title: 'การสังเคราะห์แอมโมเนียและผงซักฟอก',
      text: 'กระบวนการฮาเบอร์ใช้เหล็กเป็นตัวเร่งและใช้อุณหภูมิ 400–450 °C ซึ่งเป็นการประนีประนอม อุณหภูมิต่ำกว่านี้ปฏิกิริยาช้าเกินไป (บทที่ 9 จะอธิบายว่าทำไมไม่ใช้อุณหภูมิสูงกว่านี้) ส่วนผงซักฟอกหลายชนิดใส่เอนไซม์ เช่น โปรตีเอสย่อยคราบโปรตีนจากนม เลือด และไข่ ไลเปสย่อยคราบไขมัน และอะไมเลสย่อยคราบแป้ง',
    },
  ],

  importance:
    'การควบคุมอัตราการเกิดปฏิกิริยาอยู่รอบตัว ตั้งแต่การเก็บอาหารในตู้เย็น การฉีดน้ำมันเชื้อเพลิงเป็นละอองเล็ก ๆ ในเครื่องยนต์เพื่อให้เผาไหม้เร็ว จนถึงโรงงานที่ใช้ตัวเร่งเพื่อผลิตสารได้เร็วและประหยัดพลังงาน ความรู้เรื่องการชนของอนุภาคและพลังงานก่อกัมมันต์ยังเป็นพื้นฐานของเรื่องสมดุลเคมีในบทถัดไป',

  funFacts: [
    'สารเชิงซ้อนกัมมันต์ที่ยอดของแผนภาพพลังงานมีอายุเพียงประมาณ 10⁻¹³ วินาที',
    'เอนไซม์คาทาเลสเร่งการสลายตัวของไฮโดรเจนเปอร์ออกไซด์ได้ดีกว่าไอโอไดด์ไอออนประมาณ 3 พันล้านเท่า',
    'ไฮโดรเจนเปอร์ออกไซด์ 3% เก็บบนชั้นได้หลายปี แต่ถ้าใส่ MnO₂ เพียงเล็กน้อยจะสลายหมดในไม่กี่นาที',
  ],

  furtherReading: [
    {
      title: 'Kinetics (CK-12, LibreTexts)',
      detail: 'อัตราการเกิดปฏิกิริยา ทฤษฎีการชน แผนภาพพลังงาน และตัวเร่ง (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics',
    },
    {
      title: 'Rates of reaction (Chemguide)',
      detail: 'ผลของแต่ละปัจจัยพร้อมข้อยกเว้น (ภาษาอังกฤษ)',
      url: 'https://www.chemguide.co.uk/physical/basicratesmenu.html',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.5 เล่ม 3', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 8 อัตราการเกิดปฏิกิริยาเคมี (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้เรื่องอัตราการเกิดปฏิกิริยาเคมี ข้อ 1–6', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/35/', accessed: '2026-12-05', detail: 'หน้า flippingbook 35: หารด้วยเลขสัมประสิทธิ์ ตัวหน่วง และชนิดของสาร' },
    { kind: 'web', title: '18.1: Chemical Reaction Rate', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.01%3A_Chemical_Reaction_Rate', accessed: '2026-12-05' },
    { kind: 'web', title: '3.1: Day 18 - Reaction Rate', publisher: 'J. Moore, J. Zhou, E. Garand, Interactive Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Interactive_Chemistry_(Moore_Zhou_and_Garand)/03%3A_Unit_Three/3.01%3A_Day_18-_Reaction_Rate', accessed: '2026-12-05', detail: 'อัตราเฉลี่ย เส้นสัมผัส และการหารด้วยสัมประสิทธิ์' },
    { kind: 'web', title: 'Reaction rate', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Reaction_rate', accessed: '2026-12-05', detail: 'นิยามที่หารด้วยเลขสัมประสิทธิ์ การเกิดสนิมกับการเผาไหม้ของเซลลูโลส' },
    { kind: 'web', title: '18.2: Collision Theory', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.02%3A_Collision_Theory', accessed: '2026-12-05' },
    { kind: 'web', title: '18.3: Activation Energy', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.03%3A_Activation_Energy', accessed: '2026-12-05', detail: 'ดอกไม้ไฟ และโซเดียมกับแคลเซียมในน้ำ' },
    { kind: 'web', title: '18.4: Potential Energy Diagrams', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.04%3A_Potential_Energy_Diagrams', accessed: '2026-12-05' },
    { kind: 'web', title: '18.5: Activated Complex', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.05%3A_Activated_Complex', accessed: '2026-12-05', detail: 'เสริม: อายุประมาณ 10⁻¹³ s' },
    { kind: 'web', title: '18.6: Factors Affecting Reaction Rate', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.06%3A_Factors_Affecting_Reaction_Rate', accessed: '2026-12-05' },
    { kind: 'web', title: '18.7: Catalysts', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/18%3A_Kinetics/18.07%3A_Catalysts', accessed: '2026-12-05', detail: 'ΔH ไม่เปลี่ยน และ H₂O₂ 3% กับ MnO₂' },
    { kind: 'web', title: 'The collision theory', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/basicrates/introduction.html', accessed: '2026-12-05', detail: 'ตัวอย่างทิศทางการชนของเอทีนกับ HCl' },
    { kind: 'web', title: 'Energy profiles for simple reactions', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/basicrates/energyprofiles.html', accessed: '2026-12-05' },
    { kind: 'web', title: 'The effect of catalysts on reaction rates', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/basicrates/catalyst.html', accessed: '2026-12-05' },
    { kind: 'web', title: 'The effect of temperature on reaction rates', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/basicrates/temperature.html', accessed: '2026-12-05', detail: 'การชนเพิ่มประมาณ 1.7% จาก 293 K เป็น 303 K และข้อจำกัดของกฎ 10 °C' },
    { kind: 'web', title: 'The effect of surface area on reaction rates', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/basicrates/surfacearea.html', accessed: '2026-12-05', detail: 'เครื่องฟอกไอเสียเคลือบบนเซรามิกรูปรังผึ้ง' },
    { kind: 'web', title: 'Rates of reaction 14–16: the effect of concentration', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/14to16/rates/concentration.html', accessed: '2026-12-05', detail: '1 ÷ เวลาใช้เปรียบเทียบเท่านั้น' },
    { kind: 'web', title: 'Rates of reaction 14–16: the effect of surface area', publisher: 'J. Clark, Chemguide', url: 'https://chemguide.co.uk/14to16/rates/surface.html', accessed: '2026-12-05', detail: 'หินอ่อนก้อนเล็กกับก้อนใหญ่ วัดมวลที่หายไป' },
    { kind: 'web', title: 'Reaction inhibitor', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Reaction_inhibitor', accessed: '2026-12-05', detail: 'อะเซทานิไลด์ในไฮโดรเจนเปอร์ออกไซด์' },
    { kind: 'web', title: '14.1 Factors That Affect Reaction Rates', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s18-01-factors-that-affect-reaction-r.html', accessed: '2026-12-05', detail: 'คาทาเลสกับไอโอไดด์ และการระเบิดของฝุ่น' },
    { kind: 'web', title: 'The rate of reaction of magnesium with hydrochloric acid', publisher: 'Royal Society of Chemistry, Education', url: 'https://edu.rsc.org/experiments/the-rate-of-reaction-of-magnesium-with-hydrochloric-acid/1916.article', accessed: '2026-12-05', detail: 'วิธีทดลองและความปลอดภัย' },
    { kind: 'web', title: 'The effect of concentration on reaction rate', publisher: 'Royal Society of Chemistry, Education', url: 'https://edu.rsc.org/experiments/the-effect-of-concentration-on-reaction-rate/743.article', accessed: '2026-12-05', detail: 'ไทโอซัลเฟตกับกรด และแก๊สซัลเฟอร์ไดออกไซด์' },
    { kind: 'web', title: 'Hydrogen peroxide decomposition using different catalysts', publisher: 'Royal Society of Chemistry, Education', url: 'https://edu.rsc.org/experiments/hydrogen-peroxide-decomposition-using-different-catalysts/831.article', accessed: '2026-12-05', detail: 'MnO₂ ตับ มันฝรั่ง และผลของการต้ม' },
    { kind: 'web', title: 'Refrigerator Thermometers - Cold Facts about Food Safety', publisher: 'U.S. Food and Drug Administration', url: 'https://www.fda.gov/food/buy-store-serve-safe-food/refrigerator-thermometers-cold-facts-about-food-safety', accessed: '2026-12-05', detail: '40 °F, 0 °F และแบคทีเรียเพิ่มเป็น 2 เท่าทุก 20 นาที' },
    { kind: 'web', title: 'Dust explosion', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Dust_explosion', accessed: '2026-12-05', detail: 'พื้นที่ผิว 0.048 m² และ 120 m²' },
    { kind: 'web', title: 'Catalytic converter', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Catalytic_converter', accessed: '2026-12-05', detail: 'Pt Pd Rh และประมาณ 400 °C' },
    { kind: 'web', title: 'The Haber Process', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/equilibria/haber.html', accessed: '2026-12-05', detail: 'ตัวเร่งเหล็กและ 400–450 °C' },
    { kind: 'web', title: 'Laundry detergent', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Laundry_detergent', accessed: '2026-12-05', detail: 'โปรตีเอส ไลเปส และอะไมเลส' },
  ],

  keywords: ['อัตราการเกิดปฏิกิริยา', 'อัตราเฉลี่ย', 'เส้นสัมผัส', 'การชน', 'พลังงานก่อกัมมันต์', 'แผนภาพพลังงาน', 'ความเข้มข้น', 'พื้นที่ผิว', 'อุณหภูมิ', 'ตัวเร่งปฏิกิริยา', 'ตัวหน่วงปฏิกิริยา', 'เอนไซม์'],
};
