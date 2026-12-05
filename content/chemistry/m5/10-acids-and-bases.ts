import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 10 กรด-เบส
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch10.md (เข้าถึง 2026-12-05) และ DECISIONS D-024
 * Ka/Kb จาก Saylor ภาคผนวก C และ D · อินดิเคเตอร์จาก Wikipedia "pH indicator" · Kw = 1.0 × 10⁻¹⁴ ที่ 25 °C
 * pOH เป็นเนื้อหาหลักแบบสั้น · Ka × Kb = Kw และจุดครึ่งสมมูลเป็นเสริม · ไม่มีโจทย์คำนวณ pH ของเกลือ · ไม่สอนสมการเฮนเดอร์สัน-แฮสเซลบาลค์
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm5-10',
  grade: 'm5',
  number: 10,
  slug: 'acids-and-bases',
  title: 'กรด-เบส',
  titleEn: 'Acids and Bases',
  tagline: 'กรดและเบสคืออะไรตามแต่ละทฤษฎี วัดความเป็นกรดด้วย pH อย่างไร และการไทเทรตกับบัฟเฟอร์ทำงานอย่างไร',
  strand: 'reactions',
  estimatedMinutes: 220,
  difficulty: 3,
  objectives: [
    'ระบุและอธิบายว่าสารเป็นกรดหรือเบสโดยใช้ทฤษฎีอาร์เรเนียส เบรินสเตด-ลาวรี และลิวอิส',
    'ระบุคู่กรด-เบสของกรดและเบสตามทฤษฎีเบรินสเตด-ลาวรี',
    'คำนวณและเปรียบเทียบความสามารถในการแตกตัวหรือความแรงของกรดและเบส',
    'คำนวณ pH ของสารละลาย และความเข้มข้นของ H₃O⁺ หรือ OH⁻',
    'เขียนสมการแสดงปฏิกิริยาสะเทินและระบุความเป็นกรด-เบสของสารละลายหลังการสะเทิน',
    'เขียนสมการแสดงปฏิกิริยาไฮโดรลิซิสของเกลือและระบุความเป็นกรด-เบสของสารละลายเกลือ',
    'ทดลองและอธิบายการไทเทรตกรด-เบส และเลือกใช้อินดิเคเตอร์ที่เหมาะสม',
    'คำนวณปริมาณสารหรือความเข้มข้นของสารละลายจากการไทเทรต',
    'อธิบายสมบัติ องค์ประกอบ และประโยชน์ของสารละลายบัฟเฟอร์',
    'สืบค้นและนำเสนอการใช้ประโยชน์ของปฏิกิริยากรด-เบสในชีวิตประจำวันและการแก้ปัญหา',
  ],
  prerequisites: ['m4-05', 'm5-09'],
  learn: [
    {
      kind: 'lead',
      text: 'น้ำมะนาว น้ำส้มสายชู และกรดในกระเพาะอาหารเป็นกรด ส่วนน้ำยาล้างท่อและสบู่เป็นเบส บทนี้ดูว่าอะไรทำให้สารเป็นกรดหรือเบส บอกความเป็นกรดด้วยตัวเลข pH ได้อย่างไร และใช้ความรู้นี้หาความเข้มข้นด้วยการไทเทรตและรักษา pH ด้วยบัฟเฟอร์',
    },

    { kind: 'heading', id: 'properties', text: 'สมบัติของกรดและเบส' },
    {
      kind: 'compare',
      title: 'สมบัติทั่วไป',
      left: { title: 'กรด', items: ['รสเปรี้ยว นำไฟฟ้าได้', 'เปลี่ยนลิตมัสสีน้ำเงินเป็นสีแดง', 'ทำปฏิกิริยากับโลหะบางชนิดให้แก๊สไฮโดรเจน', 'เช่น กรดซิตริกในผลไม้ตระกูลส้ม กรดแอซีติกในน้ำส้มสายชู HCl ในกระเพาะอาหาร'] },
      right: { title: 'เบส', items: ['รสขม ลื่นมือ นำไฟฟ้าได้', 'เปลี่ยนลิตมัสสีแดงเป็นสีน้ำเงิน ฟีนอล์ฟทาลีนเป็นสีชมพู', 'เช่น แอมโมเนียในน้ำยาทำความสะอาด NaOH ในน้ำยาล้างท่อ Mg(OH)₂ ในยาลดกรด'] },
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ห้ามชิมหรือจับ',
      text: 'รสและความลื่นเป็นสมบัติที่รู้กัน แต่ห้ามทดสอบด้วยการชิมหรือจับในห้องปฏิบัติการ NaOH ทำให้ผิวไหม้รุนแรง',
    },

    { kind: 'heading', id: 'theories', text: 'ทฤษฎีกรด-เบส' },
    {
      kind: 'table',
      caption: 'ทฤษฎีกรด-เบส 3 ทฤษฎี',
      headers: ['ทฤษฎี', 'กรด', 'เบส'],
      rows: [
        ['อาร์เรเนียส', 'สารที่ละลายน้ำแล้วให้ H⁺ (H₃O⁺)', 'สารที่ละลายน้ำแล้วให้ OH⁻'],
        ['เบรินสเตด-ลาวรี', 'สารที่ให้โปรตอน (H⁺)', 'สารที่รับโปรตอน'],
        ['ลิวอิส', 'สารที่รับคู่อิเล็กตรอน', 'สารที่ให้คู่อิเล็กตรอน'],
      ],
    },
    {
      kind: 'text',
      text: 'ทฤษฎีอาร์เรเนียสใช้ได้เฉพาะในน้ำ และอธิบายไม่ได้ว่าทำไมแก๊ส NH₃ ทำปฏิกิริยากับแก๊ส HCl ได้ NH₄Cl ทั้งที่ไม่มีน้ำและไม่มี OH⁻ ทฤษฎีเบรินสเตด-ลาวรีอธิบายได้ว่า HCl ให้โปรตอนแก่ NH₃ ส่วนทฤษฎีลิวอิสกว้างที่สุด เช่น NH₃ ให้คู่อิเล็กตรอนแก่ BF₃ ได้ NH₃BF₃ ซึ่ง BF₃ เป็นกรดตามทฤษฎีลิวอิสแต่ไม่ใช่ตามทฤษฎีเบรินสเตด-ลาวรี',
    },
    {
      kind: 'equation',
      id: 'hcl-water',
      caption: 'HCl ให้โปรตอนแก่น้ำ เกิดไฮโดรเนียมไอออน',
      equation: { kind: 'chemical', reactants: [{ formula: 'HCl', state: 'aq' }, { formula: 'H2O', state: 'l' }], products: [{ formula: 'H3O^+', state: 'aq' }, { formula: 'Cl^-', state: 'aq' }], arrow: 'forward' },
    },

    { kind: 'heading', id: 'conjugate', text: 'คู่กรด-เบส' },
    {
      kind: 'definition',
      term: 'คู่กรด-เบส',
      text: 'กรดกับเบสที่ต่างกันเพียงโปรตอนเดียว เมื่อกรดให้โปรตอนไปจะเหลือเป็นเบสคู่ (คอนจูเกตเบส) และเมื่อเบสรับโปรตอนมาจะเป็นกรดคู่ (คอนจูเกตแอซิด) ปฏิกิริยากรด-เบสทุกปฏิกิริยามีคู่กรด-เบส 2 คู่',
    },
    {
      kind: 'equation',
      id: 'ammonia-water',
      caption: 'คู่กรด-เบส: NH₄⁺/NH₃ และ H₂O/OH⁻',
      equation: { kind: 'chemical', reactants: [{ formula: 'NH3', state: 'aq' }, { formula: 'H2O', state: 'l' }], products: [{ formula: 'NH4^+', state: 'aq' }, { formula: 'OH^-', state: 'aq' }], arrow: 'equilibrium' },
    },
    {
      kind: 'equation',
      id: 'hydrogensulfate-water',
      caption: 'คู่กรด-เบส: HSO₄⁻/SO₄²⁻ และ H₃O⁺/H₂O',
      equation: { kind: 'chemical', reactants: [{ formula: 'HSO4^-', state: 'aq' }, { formula: 'H2O', state: 'l' }], products: [{ formula: 'H3O^+', state: 'aq' }, { formula: 'SO4^2-', state: 'aq' }], arrow: 'equilibrium' },
    },
    {
      kind: 'text',
      text: 'น้ำเป็นเบสเมื่ออยู่กับ HSO₄⁻ แต่เป็นกรดเมื่ออยู่กับ NH₃ สารที่ให้และรับโปรตอนได้แบบนี้เรียกว่า **แอมฟิโพรติก**',
    },

    { kind: 'heading', id: 'strength', text: 'กรดแก่ กรดอ่อน และร้อยละการแตกตัว' },
    {
      kind: 'text',
      text: '**กรดแก่** แตกตัวในน้ำเกือบ 100% ส่วน **กรดอ่อน** แตกตัวเพียงบางส่วน (มักไม่ถึง 10%) และเกิดเป็นสมดุล เช่น กรดแอซีติก 0.10 mol/dm³ แตกตัวเพียงประมาณ 1.3% ความแรงไม่ใช่ความเข้มข้น: กรดอ่อนอาจเข้มข้นมาก และกรดแก่อาจเจือจางมาก',
    },
    {
      kind: 'table',
      caption: 'กรดแก่และเบสแก่ที่พบบ่อย',
      headers: ['กรดแก่', 'เบสแก่'],
      rows: [['HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄', 'LiOH, NaOH, KOH, RbOH, CsOH, Ca(OH)₂, Sr(OH)₂, Ba(OH)₂']],
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'H₂SO₄ แก่เฉพาะขั้นแรก',
      text: 'H₂SO₄ ให้โปรตอนตัวแรกหมด แต่ HSO₄⁻ ที่เหลือเป็นกรดอ่อน (Ka = 1.0 × 10⁻²)',
    },
    { kind: 'formulaRef', id: 'percent-ionization' },
    {
      kind: 'text',
      text: 'กรดอ่อน HA มีค่าคงที่การแตกตัว Ka = [H₃O⁺][A⁻] ÷ [HA] และเบสอ่อน B มี Kb = [BH⁺][OH⁻] ÷ [B] ค่ายิ่งมาก กรดหรือเบสยิ่งแรง ร้อยละการแตกตัวของกรดอ่อนเพิ่มขึ้นเมื่อเจือจาง เช่น กรดเบนโซอิก 0.0500 mol/dm³ แตกตัว 3.6% แต่ที่ 0.00500 mol/dm³ แตกตัว 11%',
    },
    {
      kind: 'table',
      caption: 'Ka และ Kb ที่ 25 °C (บางส่วน ดูทั้งหมดที่หน้าข้อมูล)',
      headers: ['สาร', 'Ka หรือ Kb'],
      rows: [
        ['กรดฟอร์มิก HCOOH', 'Ka = 1.8 × 10⁻⁴'],
        ['กรดแอซีติก CH₃COOH', 'Ka = 1.75 × 10⁻⁵'],
        ['กรดไฮโดรไซยานิก HCN', 'Ka = 6.2 × 10⁻¹⁰'],
        ['เมทิลเอมีน CH₃NH₂', 'Kb = 4.6 × 10⁻⁴'],
        ['แอมโมเนีย NH₃', 'Kb = 1.8 × 10⁻⁵'],
        ['ไพริดีน C₅H₅N', 'Kb = 1.7 × 10⁻⁹'],
      ],
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'Ka × Kb = Kw',
      text: 'สำหรับคู่กรด-เบสหนึ่งคู่ Ka ของกรด × Kb ของเบสคู่ = Kw = 1.0 × 10⁻¹⁴ ที่ 25 °C กรดยิ่งแรง เบสคู่ยิ่งอ่อน ส่วนนี้ไม่ออกข้อสอบ',
    },

    { kind: 'heading', id: 'water-ph', text: 'การแตกตัวของน้ำ pH และ pOH' },
    {
      kind: 'text',
      text: 'น้ำแตกตัวได้เล็กน้อย H₂O + H₂O ⇌ H₃O⁺ + OH⁻ ผลคูณ [H₃O⁺][OH⁻] เรียกว่า Kw มีค่า **1.0 × 10⁻¹⁴ ที่ 25 °C** น้ำบริสุทธิ์จึงมี [H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ mol/dm³',
    },
    { kind: 'formulaRef', id: 'ph' },
    {
      kind: 'list',
      items: [
        'pH = 7 เป็นกลาง · pH < 7 เป็นกรด · pH > 7 เป็นเบส (ที่ 25 °C)',
        'จำนวนตำแหน่งทศนิยมของ pH เท่ากับจำนวนเลขนัยสำคัญของความเข้มข้น เช่น [H₃O⁺] = 1.0 × 10⁻⁷ ได้ pH 7.00',
        'ตัวอย่าง pH: น้ำมะนาวประมาณ 2 น้ำบริสุทธิ์ 7 สบู่ประมาณ 10',
      ],
    },
    {
      kind: 'example',
      title: 'pH ของกรดแก่และเบสแก่',
      problem: 'จงหา pH ของ HCl 0.010 mol/dm³ และ NaOH 0.010 mol/dm³ ที่ 25 °C',
      steps: [
        { label: 'HCl แตกตัวหมด', latex: '[\\text{H}_3\\text{O}^+] = 0.010 \\Rightarrow \\text{pH} = -\\log(0.010) = 2.00' },
        { label: 'NaOH แตกตัวหมด', latex: '[\\text{OH}^-] = 0.010 \\Rightarrow \\text{pOH} = 2.00 \\Rightarrow \\text{pH} = 14.00 - 2.00 = 12.00' },
      ],
      answer: 'HCl: pH 2.00 · NaOH: pH 12.00',
    },
    {
      kind: 'example',
      title: 'pH ของกรดอ่อน',
      problem: 'จงหา pH และร้อยละการแตกตัวของกรดแอซีติก 0.10 mol/dm³ (Ka = 1.75 × 10⁻⁵)',
      steps: [
        { label: 'สมดุล', detail: 'ให้ x = [H₃O⁺] = [CH₃COO⁻] และ [CH₃COOH] = 0.10 − x ≈ 0.10 เพราะแตกตัวน้อย' },
        { label: 'หา x', latex: 'x = \\sqrt{K_a C} = \\sqrt{1.75 \\times 10^{-5} \\times 0.10} = 1.32 \\times 10^{-3}' },
        { label: 'pH', latex: '\\text{pH} = -\\log(1.32 \\times 10^{-3}) = 2.88' },
        { label: 'ร้อยละการแตกตัว', latex: '\\frac{1.32 \\times 10^{-3}}{0.10} \\times 100 = 1.3\\%' },
      ],
      answer: 'pH 2.88 แตกตัว 1.3% (ไม่เกิน 5% การประมาณ 0.10 − x ≈ 0.10 จึงใช้ได้)',
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'กรดเจือจางมากไม่ได้ pH เกิน 7',
      text: 'HCl 1.0 × 10⁻⁸ mol/dm³ ถ้าคิดแบบปกติจะได้ pH 8 ซึ่งเป็นไปไม่ได้สำหรับกรด เพราะน้ำเองก็ให้ H₃O⁺ 1.0 × 10⁻⁷ mol/dm³ เมื่อคิดรวมการแตกตัวของน้ำจะได้ pH 6.98 การประมาณว่า "แตกตัวน้อยจนตัด x ได้" ใช้ได้เมื่อ x ไม่เกินประมาณ 5% ของความเข้มข้น',
    },
    {
      kind: 'simulator',
      simulatorId: 'ph-indicator',
      note: 'เลือกกรดหรือเบสแล้วเลื่อนความเข้มข้น ดู pH ร้อยละการแตกตัว และสีของอินดิเคเตอร์ ลองลด HCl ลงถึง 10⁻⁸ mol/dm³',
    },

    { kind: 'heading', id: 'neutralization', text: 'ปฏิกิริยาสะเทินและไฮโดรลิซิสของเกลือ' },
    {
      kind: 'text',
      text: 'กรดทำปฏิกิริยากับเบสได้เกลือและน้ำ เกลือประกอบด้วยไอออนบวกจากเบสและไอออนลบจากกรด สมการไอออนสุทธิของกรดแก่กับเบสแก่คือ H⁺ + OH⁻ → H₂O',
    },
    {
      kind: 'equation',
      id: 'neutralization-hcl-naoh',
      caption: 'ปฏิกิริยาสะเทินของกรดแก่กับเบสแก่',
      equation: { kind: 'chemical', reactants: [{ formula: 'HCl', state: 'aq' }, { formula: 'NaOH', state: 'aq' }], products: [{ formula: 'NaCl', state: 'aq' }, { formula: 'H2O', state: 'l' }], arrow: 'forward' },
    },
    {
      kind: 'table',
      caption: 'ความเป็นกรด-เบสของสารละลายเกลือ',
      headers: ['เกลือของ', 'ตัวอย่าง', 'สารละลาย', 'เหตุผล'],
      rows: [
        ['กรดแก่ + เบสแก่', 'NaCl, KNO₃', 'เป็นกลาง', 'ไอออนทั้งสองไม่ทำปฏิกิริยากับน้ำ'],
        ['กรดแก่ + เบสอ่อน', 'NH₄Cl', 'เป็นกรด', 'NH₄⁺ ให้โปรตอนแก่น้ำ'],
        ['กรดอ่อน + เบสแก่', 'NaF, CH₃COONa', 'เป็นเบส', 'F⁻ หรือ CH₃COO⁻ รับโปรตอนจากน้ำ'],
      ],
    },
    {
      kind: 'equation',
      id: 'ammonium-hydrolysis',
      caption: 'ไฮโดรลิซิสของ NH₄⁺: สารละลายเป็นกรด',
      equation: { kind: 'chemical', reactants: [{ formula: 'NH4^+', state: 'aq' }, { formula: 'H2O', state: 'l' }], products: [{ formula: 'H3O^+', state: 'aq' }, { formula: 'NH3', state: 'aq' }], arrow: 'equilibrium' },
    },
    {
      kind: 'equation',
      id: 'fluoride-hydrolysis',
      caption: 'ไฮโดรลิซิสของ F⁻: สารละลายเป็นเบส',
      equation: { kind: 'chemical', reactants: [{ formula: 'F^-', state: 'aq' }, { formula: 'H2O', state: 'l' }], products: [{ formula: 'HF', state: 'aq' }, { formula: 'OH^-', state: 'aq' }], arrow: 'equilibrium' },
    },

    { kind: 'heading', id: 'titration', text: 'การไทเทรตกรด-เบส' },
    {
      kind: 'steps',
      title: 'ขั้นตอนการไทเทรต',
      steps: [
        { title: 'เตรียม', text: 'ใส่สารละลายที่ไม่ทราบความเข้มข้นปริมาตรที่ทราบค่าในขวดรูปกรวย หยดอินดิเคเตอร์ และใส่สารละลายมาตรฐาน (ทราบความเข้มข้น) ในบิวเรตต์' },
        { title: 'ไทเทรต', text: 'เปิดบิวเรตต์ให้สารละลายไหลลงในขวดพร้อมแกว่งขวดตลอดเวลา' },
        { title: 'หยุด', text: 'หยุดเมื่ออินดิเคเตอร์เริ่มเปลี่ยนสี (จุดยุติ) แล้วอ่านปริมาตรที่ใช้' },
        { title: 'คำนวณ', text: 'ใช้อัตราส่วนโดยโมลในสมการหาความเข้มข้นที่ไม่ทราบ' },
      ],
    },
    {
      kind: 'definition',
      term: 'จุดสมมูลและจุดยุติ',
      text: 'จุดสมมูลคือจุดที่กรดและเบสทำปฏิกิริยากันพอดีตามสมการ ส่วนจุดยุติคือจุดที่อินดิเคเตอร์เปลี่ยนสี ซึ่งควรอยู่ใกล้จุดสมมูลที่สุด จุดสมมูลไม่จำเป็นต้องเป็นกลาง (pH 7)',
    },
    { kind: 'formulaRef', id: 'titration' },
    {
      kind: 'example',
      title: 'หาความเข้มข้นจากการไทเทรต',
      problem: 'HCl 25.0 cm³ ไทเทรตกับ NaOH 0.100 mol/dm³ ถึงจุดยุติใช้ NaOH 20.0 cm³ จงหาความเข้มข้นของ HCl',
      steps: [
        { label: 'โมลของ NaOH', latex: '0.100 \\times \\frac{20.0}{1000} = 2.00 \\times 10^{-3}\\ \\text{mol}' },
        { label: 'HCl : NaOH = 1 : 1', latex: 'C_{\\text{HCl}} = \\frac{2.00 \\times 10^{-3}}{25.0 / 1000} = 0.0800\\ \\text{mol/dm}^3' },
      ],
      answer: 'HCl 0.0800 mol/dm³',
    },
    {
      kind: 'table',
      caption: 'pH ที่จุดสมมูลและอินดิเคเตอร์ที่เหมาะสม',
      headers: ['การไทเทรต', 'pH ที่จุดสมมูล', 'อินดิเคเตอร์'],
      rows: [
        ['กรดแก่ + เบสแก่', '7', 'ใช้ได้ทั้งฟีนอล์ฟทาลีนและเมทิลออเรนจ์ เพราะกราฟชันมากรอบจุดสมมูล'],
        ['กรดอ่อน + เบสแก่', 'มากกว่า 7', 'ฟีนอล์ฟทาลีน (เมทิลออเรนจ์ใช้ไม่ได้)'],
        ['กรดแก่ + เบสอ่อน', 'น้อยกว่า 7', 'เมทิลออเรนจ์ (ฟีนอล์ฟทาลีนใช้ไม่ได้)'],
      ],
    },
    {
      kind: 'simulator',
      simulatorId: 'titration',
      note: 'ลองไทเทรตทั้งสามแบบ แล้วเลือกอินดิเคเตอร์ต่าง ๆ ดูว่าจุดยุติห่างจากจุดสมมูลเท่าใด',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'จุดครึ่งสมมูล',
      text: 'ในการไทเทรตกรดอ่อนด้วยเบสแก่ เมื่อเติมเบสไปครึ่งหนึ่งของปริมาตรที่จุดสมมูล pH จะเท่ากับ pKa ของกรดนั้น (pKa = −log Ka) ส่วนนี้ไม่ออกข้อสอบ',
    },

    { kind: 'heading', id: 'indicators', text: 'อินดิเคเตอร์และการวัด pH' },
    {
      kind: 'text',
      text: 'อินดิเคเตอร์เป็นกรดอ่อนหรือเบสอ่อนที่รูปกรดและรูปเบสมีสีต่างกัน HIn ⇌ H⁺ + In⁻ ในกรดสมดุลเลื่อนไปทางซ้าย เห็นสีของ HIn ในเบสเลื่อนไปทางขวา เห็นสีของ In⁻ สีจะเปลี่ยนในช่วง pH ประมาณ 1 หน่วยรอบ pKa ของอินดิเคเตอร์',
    },
    {
      kind: 'table',
      caption: 'ช่วง pH ที่เปลี่ยนสีของอินดิเคเตอร์',
      headers: ['อินดิเคเตอร์', 'ช่วง pH', 'สีในกรด', 'สีในเบส'],
      rows: [
        ['เมทิลออเรนจ์', '3.1–4.4', 'แดง', 'เหลือง'],
        ['บรอมอครีซอลกรีน', '3.8–5.4', 'เหลือง', 'น้ำเงิน'],
        ['เมทิลเรด', '4.4–6.2', 'แดง', 'เหลือง'],
        ['ลิตมัส', '4.5–8.3', 'แดง', 'น้ำเงิน'],
        ['บรอมอไทมอลบลู', '6.0–7.6', 'เหลือง', 'น้ำเงิน'],
        ['ฟีนอล์ฟทาลีน', '8.3–10.0', 'ไม่มีสี', 'ชมพูม่วง'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**อินดิเคเตอร์ยูนิเวอร์ซัล** เป็นอินดิเคเตอร์ผสม เปลี่ยนสีได้หลายสีตาม pH: 3 หรือต่ำกว่าสีแดง · 4–6 สีส้มหรือเหลือง · 7 สีเขียว · 8–10 สีน้ำเงิน · 11 ขึ้นไปสีครามหรือม่วง ใช้ทำกระดาษวัด pH ซึ่งอ่านค่าได้เร็วแต่โดยประมาณ',
        '**เครื่องวัด pH** วัดความต่างศักย์ระหว่างขั้วไฟฟ้าแก้วกับขั้วไฟฟ้าอ้างอิง ต้องปรับเทียบด้วยบัฟเฟอร์อย่างน้อย 2 ค่า เช่น pH 4.00 และ 10.00 และเก็บหัววัดให้ชุ่มอยู่เสมอ',
      ],
    },

    { kind: 'heading', id: 'buffer', text: 'สารละลายบัฟเฟอร์' },
    {
      kind: 'definition',
      term: 'สารละลายบัฟเฟอร์',
      text: 'สารละลายที่รักษา pH ไว้ได้เกือบคงที่เมื่อเติมกรดหรือเบสเล็กน้อย ประกอบด้วยกรดอ่อนกับเกลือของกรดอ่อนนั้น (เช่น CH₃COOH กับ CH₃COONa) หรือเบสอ่อนกับเกลือของเบสอ่อนนั้น (เช่น NH₃ กับ NH₄Cl)',
    },
    {
      kind: 'list',
      items: [
        'เติมกรด: ส่วนที่เป็นเบสรับไว้ CH₃COO⁻ + H⁺ → CH₃COOH',
        'เติมเบส: ส่วนที่เป็นกรดรับไว้ CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O',
        'pH ไม่คงที่พอดี เพราะสัดส่วนของกรดกับเกลือเปลี่ยนไปเล็กน้อย',
      ],
    },
    {
      kind: 'compare',
      title: 'เติม HCl ลงในน้ำกับบัฟเฟอร์',
      left: { title: 'น้ำบริสุทธิ์ 1.0 dm³', items: ['เติม HCl 0.10 mol/dm³ เพียง 1.0 cm³', 'pH เปลี่ยนจาก 7.0 เป็น 4.0'] },
      right: { title: 'บัฟเฟอร์ CH₃COOH 0.50 + CH₃COONa 0.50 mol/dm³', items: ['เติม HCl 1.0 mol/dm³ ถึง 10.0 cm³', 'pH เปลี่ยนจาก 4.74 เป็น 4.73'] },
    },
    {
      kind: 'text',
      text: 'บัฟเฟอร์รับกรดหรือเบสได้จำกัด เรียกว่า **ความจุบัฟเฟอร์** เมื่อโมลของ H⁺ หรือ OH⁻ ที่เติมมากกว่าโมลของส่วนประกอบที่รับไว้ บัฟเฟอร์ "แตก" และ pH เปลี่ยนมาก บัฟเฟอร์ที่เข้มข้นกว่ามีความจุมากกว่า',
    },
    {
      kind: 'simulator',
      simulatorId: 'buffer',
      note: 'เติมกรดหรือเบสทีละน้อยลงในบัฟเฟอร์เทียบกับน้ำ ตัวเลข pH ในเครื่องนี้เป็นส่วนเสริม',
    },
    {
      kind: 'text',
      text: '**บัฟเฟอร์ในเลือด** CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺ รักษา pH ของเลือดไว้ประมาณ 7.4 ถ้าต่ำกว่า 7.35 หรือสูงกว่า 7.45 ถือว่าผิดปกติ ปอดช่วยปรับโดยการหายใจออก CO₂ และไตช่วยขับ H⁺',
    },
  ],

  formulas: [
    {
      id: 'ph',
      name: 'pH และ pOH',
      latex: '\\text{pH} = -\\log[\\text{H}_3\\text{O}^+] \\qquad \\text{pOH} = -\\log[\\text{OH}^-] \\qquad \\text{pH} + \\text{pOH} = 14',
      variables: [
        { symbol: '[\\text{H}_3\\text{O}^+]', meaning: 'ความเข้มข้นของไฮโดรเนียมไอออน', unit: 'mol/dm³' },
        { symbol: '[\\text{OH}^-]', meaning: 'ความเข้มข้นของไฮดรอกไซด์ไอออน', unit: 'mol/dm³' },
      ],
      conditions: ['pH + pOH = 14 และ [H₃O⁺][OH⁻] = Kw = 1.0 × 10⁻¹⁴ ที่ 25 °C'],
    },
    {
      id: 'percent-ionization',
      name: 'ร้อยละการแตกตัว',
      latex: '\\text{ร้อยละการแตกตัว} = \\frac{\\text{ความเข้มข้นที่แตกตัว}}{\\text{ความเข้มข้นเริ่มต้น}} \\times 100',
      variables: [
        { symbol: '\\text{ความเข้มข้นที่แตกตัว}', meaning: '[H₃O⁺] สำหรับกรดอ่อน หรือ [OH⁻] สำหรับเบสอ่อน', unit: 'mol/dm³' },
        { symbol: '\\text{ความเข้มข้นเริ่มต้น}', meaning: 'ความเข้มข้นของกรดหรือเบสก่อนแตกตัว', unit: 'mol/dm³' },
      ],
      conditions: ['คู่มือ สสวท. เรียก "ปริมาณการแตกตัวเป็นร้อยละ"'],
    },
    {
      id: 'titration',
      name: 'การคำนวณจากการไทเทรต (อัตราส่วน 1 : 1)',
      latex: 'C_{\\text{A}} V_{\\text{A}} = C_{\\text{B}} V_{\\text{B}}',
      variables: [
        { symbol: 'C', meaning: 'ความเข้มข้นของกรด (A) หรือเบส (B)', unit: 'mol/dm³' },
        { symbol: 'V', meaning: 'ปริมาตรที่ใช้', unit: 'cm³ (หน่วยเดียวกันทั้งสองข้าง)' },
      ],
      conditions: ['กรดและเบสทำปฏิกิริยากันโมลต่อโมล ถ้าไม่ใช่ ให้ใช้อัตราส่วนโดยโมลในสมการ'],
    },
  ],

  simulators: ['ph-indicator', 'titration', 'buffer'],

  practice: [
    {
      id: 'p1',
      prompt: 'จงหา pH ของ HNO₃ 0.0010 mol/dm³',
      solution: [{ label: 'กรดแก่แตกตัวหมด', latex: '\\text{pH} = -\\log(0.0010) = 3.00' }],
      answer: 'pH 3.00',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'จงหา pOH และ pH ของ KOH 0.0050 mol/dm³',
      solution: [
        { label: 'pOH', latex: '-\\log(0.0050) = 2.30' },
        { label: 'pH', latex: '14.00 - 2.30 = 11.70' },
      ],
      answer: 'pOH 2.30 · pH 11.70',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'กรดฟอร์มิก 0.150 mol/dm³ (Ka = 1.8 × 10⁻⁴) มี pH และร้อยละการแตกตัวเท่าใด',
      solution: [
        { label: '[H₃O⁺]', latex: '\\sqrt{1.8 \\times 10^{-4} \\times 0.150} = 5.2 \\times 10^{-3}' },
        { label: 'pH', latex: '-\\log(5.2 \\times 10^{-3}) = 2.28' },
        { label: 'ร้อยละการแตกตัว', latex: '\\frac{5.2 \\times 10^{-3}}{0.150} \\times 100 = 3.5\\%' },
      ],
      answer: 'pH 2.28 แตกตัว 3.5%',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'H₂SO₄ 20.0 cm³ ทำปฏิกิริยาพอดีกับ NaOH 0.100 mol/dm³ 25.0 cm³ (H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O) จงหาความเข้มข้นของ H₂SO₄',
      solution: [
        { label: 'โมลของ NaOH', latex: '0.100 \\times 0.0250 = 2.50 \\times 10^{-3}\\ \\text{mol}' },
        { label: 'H₂SO₄ : NaOH = 1 : 2', latex: '\\frac{2.50 \\times 10^{-3}}{2} = 1.25 \\times 10^{-3}\\ \\text{mol}' },
        { label: 'ความเข้มข้น', latex: '\\frac{1.25 \\times 10^{-3}}{0.0200} = 0.0625\\ \\text{mol/dm}^3' },
      ],
      answer: 'H₂SO₄ 0.0625 mol/dm³',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'numerical',
      prompt: 'จงหา pH ของ HCl 0.0050 mol/dm³',
      answer: 2.3,
      unit: '(pH ไม่มีหน่วย)',
      tolerance: 0.01,
      check: { fn: 'pH', args: { kind: 'strong-acid', c: 0.005 } },
      explanation: 'HCl เป็นกรดแก่ [H₃O⁺] = 0.0050 mol/dm³ pH = −log(0.0050) = 2.30',
      anchor: 'water-ph',
      topic: 'pH ของกรดแก่',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'numerical',
      prompt: 'จงหา pH ของ NaOH 0.020 mol/dm³ ที่ 25 °C',
      answer: 12.3,
      unit: '(pH ไม่มีหน่วย)',
      tolerance: 0.01,
      check: { fn: 'pH', args: { kind: 'strong-base', c: 0.02 } },
      explanation: 'pOH = −log(0.020) = 1.70 จึงได้ pH = 14.00 − 1.70 = 12.30',
      anchor: 'water-ph',
      topic: 'pH ของเบสแก่',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'mcq',
      prompt: 'เบสคู่ (คอนจูเกตเบส) ของ HNO₂ คือข้อใด',
      options: [
        { text: 'NO₂⁻', correct: true },
        { text: 'H₂NO₂⁺', whyWrong: 'เป็นกรดคู่ของ HNO₂ (เกิดเมื่อ HNO₂ รับโปรตอน) ไม่ใช่เบสคู่' },
        { text: 'OH⁻', whyWrong: 'OH⁻ เป็นเบสคู่ของน้ำ ไม่ใช่ของ HNO₂' },
        { text: 'NO₂', whyWrong: 'เบสคู่ต้องต่างจากกรดเพียงโปรตอนเดียว จึงต้องมีประจุ −1' },
      ],
      explanation: 'เมื่อ HNO₂ ให้โปรตอนไปจะเหลือ NO₂⁻ คู่กรด-เบสคือ HNO₂/NO₂⁻',
      anchor: 'conjugate',
      topic: 'คู่กรด-เบส',
      difficulty: 1,
    },
    {
      id: 'q4',
      type: 'multi',
      prompt: 'ข้อใดเป็นกรดแก่ (เลือกได้หลายข้อ ต้องเลือกให้ครบ)',
      options: [
        { text: 'HCl', correct: true },
        { text: 'HNO₃', correct: true },
        { text: 'H₂SO₄', correct: true },
        { text: 'CH₃COOH', whyWrong: 'กรดแอซีติกเป็นกรดอ่อน แตกตัวเพียงประมาณ 1.3% ที่ 0.10 mol/dm³' },
        { text: 'HF', whyWrong: 'HF เป็นกรดอ่อน (Ka = 6.3 × 10⁻⁴) แตกตัวไม่หมด' },
      ],
      explanation: 'กรดแก่ที่พบบ่อยคือ HCl, HBr, HI, HNO₃, H₂SO₄ และ HClO₄',
      anchor: 'strength',
      topic: 'กรดแก่และกรดอ่อน',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'truefalse',
      prompt: 'HCl 1.0 × 10⁻⁸ mol/dm³ มี pH 8',
      correct: false,
      explanation: 'น้ำให้ H₃O⁺ 1.0 × 10⁻⁷ mol/dm³ อยู่แล้ว เมื่อคิดรวมจะได้ pH 6.98 สารละลายกรดไม่มี pH มากกว่า 7',
      anchor: 'water-ph',
      topic: 'pH ของกรดเจือจางมาก',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'numerical',
      prompt: 'กรดแอซีติก 0.10 mol/dm³ (Ka = 1.75 × 10⁻⁵) แตกตัวกี่เปอร์เซ็นต์',
      answer: 1.31,
      unit: '%',
      tolerance: 0.03,
      check: { fn: 'percentIonization', args: { kind: 'weak-acid', c: 0.1, K: 1.75e-5 } },
      explanation: '[H₃O⁺] = √(1.75 × 10⁻⁵ × 0.10) = 1.32 × 10⁻³ ร้อยละการแตกตัว = 1.32 × 10⁻³ ÷ 0.10 × 100 ≈ 1.3%',
      anchor: 'strength',
      topic: 'ร้อยละการแตกตัว',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'mcq',
      prompt: 'สารละลาย NH₄Cl เป็นอย่างไร',
      options: [
        { text: 'เป็นกรด', correct: true },
        { text: 'เป็นเบส', whyWrong: 'Cl⁻ มาจากกรดแก่จึงไม่รับโปรตอน ส่วน NH₄⁺ ให้โปรตอนแก่น้ำ' },
        { text: 'เป็นกลาง', whyWrong: 'เป็นกลางเฉพาะเกลือของกรดแก่กับเบสแก่ NH₄Cl มาจากเบสอ่อน NH₃' },
        { text: 'บอกไม่ได้', whyWrong: 'บอกได้จากชนิดของกรดและเบสที่ให้เกลือนั้น' },
      ],
      explanation: 'NH₄Cl เป็นเกลือของกรดแก่ (HCl) กับเบสอ่อน (NH₃) NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃ สารละลายจึงเป็นกรด',
      anchor: 'neutralization',
      topic: 'ไฮโดรลิซิสของเกลือ',
      difficulty: 1,
    },
    {
      id: 'q8',
      type: 'problem',
      prompt: 'HCl 25.0 cm³ ไทเทรตกับ NaOH 0.100 mol/dm³ ถึงจุดยุติใช้ NaOH 18.5 cm³',
      steps: [
        { prompt: 'โมลของ NaOH ที่ใช้ (ตอบเป็น mmol)', answer: 1.85, unit: 'mmol', tolerance: 0.01 },
        { prompt: 'ความเข้มข้นของ HCl', answer: 0.074, unit: 'mol/dm³', tolerance: 0.01, check: { fn: 'unknownConcentration', args: { ct: 0.1, vt: 18.5, va: 25 } } },
      ],
      explanation: 'NaOH = 0.100 × 18.5 = 1.85 mmol HCl : NaOH = 1 : 1 จึงได้ HCl = 1.85 ÷ 25.0 = 0.0740 mol/dm³',
      anchor: 'titration',
      topic: 'การคำนวณจากการไทเทรต',
      difficulty: 2,
    },
    {
      id: 'q9',
      type: 'mcq',
      prompt: 'การไทเทรตกรดแอซีติกด้วย NaOH ควรใช้อินดิเคเตอร์ใด',
      options: [
        { text: 'ฟีนอล์ฟทาลีน (8.3–10.0)', correct: true },
        { text: 'เมทิลออเรนจ์ (3.1–4.4)', whyWrong: 'จุดสมมูลของกรดอ่อนกับเบสแก่มี pH มากกว่า 7 เมทิลออเรนจ์เปลี่ยนสีเร็วเกินไปตั้งแต่ก่อนถึงจุดสมมูล' },
        { text: 'เมทิลเรด (4.4–6.2)', whyWrong: 'ช่วงเปลี่ยนสีต่ำกว่า pH ที่จุดสมมูลมาก จึงเปลี่ยนสีก่อนถึงจุดสมมูล' },
        { text: 'ใช้ได้ทุกชนิด', whyWrong: 'ใช้ได้เกือบทุกชนิดเฉพาะกรดแก่กับเบสแก่ ซึ่งกราฟชันมากรอบจุดสมมูล' },
      ],
      explanation: 'จุดสมมูลของกรดอ่อนกับเบสแก่เป็นเบส (pH มากกว่า 7) ฟีนอล์ฟทาลีนเปลี่ยนสีในช่วงนั้นจึงเหมาะสม',
      anchor: 'titration',
      topic: 'การเลือกอินดิเคเตอร์',
      difficulty: 2,
    },
    {
      id: 'q10',
      type: 'truefalse',
      prompt: 'บัฟเฟอร์รักษา pH ได้ไม่ว่าจะเติมกรดมากเท่าใดก็ตาม',
      correct: false,
      explanation: 'บัฟเฟอร์มีความจุจำกัด เมื่อเติมกรดมากกว่าส่วนที่เป็นเบสในบัฟเฟอร์ บัฟเฟอร์จะแตกและ pH เปลี่ยนมาก',
      anchor: 'buffer',
      topic: 'บัฟเฟอร์',
      difficulty: 1,
    },
    {
      id: 'q11',
      type: 'mcq',
      prompt: 'ในปฏิกิริยา NH₃ + BF₃ → NH₃BF₃ สารใดเป็นกรดตามทฤษฎีลิวอิส',
      options: [
        { text: 'BF₃', correct: true },
        { text: 'NH₃', whyWrong: 'NH₃ ให้คู่อิเล็กตรอนจึงเป็นเบสตามทฤษฎีลิวอิส' },
        { text: 'NH₃BF₃', whyWrong: 'เป็นผลิตภัณฑ์ที่เกิดจากกรดและเบสลิวอิสรวมกัน' },
        { text: 'ไม่มีกรด เพราะไม่มี H⁺', whyWrong: 'ทฤษฎีลิวอิสไม่ต้องมี H⁺ กรดคือสารที่รับคู่อิเล็กตรอน' },
      ],
      explanation: 'BF₃ รับคู่อิเล็กตรอนจาก N ของ NH₃ จึงเป็นกรดลิวอิส',
      anchor: 'theories',
      topic: 'ทฤษฎีลิวอิส',
      difficulty: 2,
    },
    {
      id: 'q12',
      type: 'mcq',
      prompt: 'pH ที่จุดสมมูลของการไทเทรตเบสอ่อน (NH₃) ด้วยกรดแก่ (HCl) เป็นอย่างไร',
      options: [
        { text: 'น้อยกว่า 7', correct: true },
        { text: 'เท่ากับ 7', whyWrong: 'เท่ากับ 7 เฉพาะกรดแก่กับเบสแก่ ที่จุดสมมูลนี้มี NH₄⁺ ซึ่งเป็นกรด' },
        { text: 'มากกว่า 7', whyWrong: 'มากกว่า 7 คือกรณีกรดอ่อนกับเบสแก่' },
        { text: 'เท่ากับ pKb', whyWrong: 'ไม่ใช่ค่า pH ที่จุดสมมูล' },
      ],
      explanation: 'ที่จุดสมมูลมี NH₄Cl ซึ่งเป็นเกลือของกรดแก่กับเบสอ่อน สารละลายจึงเป็นกรด',
      anchor: 'titration',
      topic: 'จุดสมมูล',
      difficulty: 2,
    },
    {
      id: 'q13',
      type: 'conceptual',
      prompt: 'ทำไมยาลดกรดที่มี Mg(OH)₂ หรือ CaCO₃ จึงช่วยบรรเทาอาการกรดในกระเพาะอาหาร',
      keywords: ['เบส', 'สะเทิน', 'HCl', 'เกลือ', 'น้ำ'],
      sampleAnswer: 'กระเพาะอาหารมีกรดไฮโดรคลอริก ยาลดกรดมีสารที่เป็นเบส เช่น Mg(OH)₂ หรือ CaCO₃ ซึ่งทำปฏิกิริยาสะเทินกับกรด ได้เกลือคลอไรด์และน้ำ (CaCO₃ ให้ CO₂ ด้วย) กรดจึงลดลง',
      scored: false,
      explanation: 'ยาลดกรดใช้ปฏิกิริยาสะเทินของกรดกับเบส',
      anchor: 'neutralization',
      topic: 'การประยุกต์ใช้',
      difficulty: 1,
    },
  ],

  applications: [
    {
      title: 'ยาลดกรด',
      text: 'กรดในกระเพาะอาหารเป็น HCl ประมาณ 0.1 mol/dm³ ยาลดกรดมีเกลือหรือไฮดรอกไซด์ที่เป็นเบส เช่น แมกนีเซียมไฮดรอกไซด์ อะลูมิเนียมไฮดรอกไซด์ แคลเซียมคาร์บอเนต และโซเดียมไบคาร์บอเนต ซึ่งสะเทินกรดได้เกลือคลอไรด์ น้ำ และบางชนิดให้ CO₂',
    },
    {
      title: 'pH ของดิน',
      text: 'พืชส่วนใหญ่เติบโตได้ดีในดินที่มี pH ประมาณ 5.5–7.5 ดินที่เป็นกรดแก้ได้ด้วยปูนสำหรับการเกษตร (หินปูนหรือชอล์ก) ส่วนดินที่เป็นด่างแก้ได้ด้วยกำมะถันซึ่งถูกออกซิไดซ์เป็นกรดซัลฟิวริกในดิน',
    },
    {
      title: 'ฝนกรด',
      text: 'SO₂ และ NOₓ จากโรงไฟฟ้าถ่านหิน โรงงาน และยานพาหนะ ทำปฏิกิริยาในอากาศเป็นกรดซัลฟิวริกและกรดไนตริก ฝนที่มี pH ต่ำกว่า 5 เรียกว่าฝนกรด ไข่ปลาส่วนใหญ่ฟักไม่ได้เมื่อ pH ต่ำกว่า 5 และฝนกรดกัดกร่อนหินปูนและหินอ่อน',
    },
    {
      title: 'บัฟเฟอร์ในร่างกาย',
      text: 'เลือดใช้ระบบ CO₂/HCO₃⁻ รักษา pH ไว้ประมาณ 7.4 ถ้าต่ำกว่า 7.35 หรือสูงกว่า 7.45 ถือว่าผิดปกติ ปอดและไตช่วยปรับให้กลับสู่ปกติ',
    },
  ],

  importance:
    'กรดและเบสอยู่ในอาหาร ยา น้ำยาทำความสะอาด และร่างกายของเรา การวัดและควบคุม pH สำคัญต่อการเกษตร การแพทย์ และการผลิตในอุตสาหกรรม การไทเทรตเป็นวิธีพื้นฐานในการหาความเข้มข้นในห้องปฏิบัติการ และความรู้เรื่องกรด-เบสยังเป็นพื้นฐานของเคมีไฟฟ้าในบทถัดไป',

  funFacts: [
    'pH ติดลบได้ เช่น HI 5.78 mol/dm³ มี pH −0.762',
    'Kw เปลี่ยนตามอุณหภูมิ ที่ 37 °C น้ำบริสุทธิ์ที่เป็นกลางมี pH 6.73 ไม่ใช่ 7',
    'นมแมกนีเซีย (Mg(OH)₂) ละลายน้ำได้เพียงประมาณ 0.0084 g/L ที่ 25 °C',
  ],

  furtherReading: [
    {
      title: 'Acids and Bases (CK-12, LibreTexts)',
      detail: 'ทฤษฎีกรด-เบส pH การไทเทรต และบัฟเฟอร์ (ภาษาอังกฤษ)',
      url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases',
    },
    {
      title: 'Acid-base indicators (Chemguide)',
      detail: 'อินดิเคเตอร์ทำงานอย่างไรและเลือกใช้อย่างไร (ภาษาอังกฤษ)',
      url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/indicators.html',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.5 เล่ม 4', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 10 กรด-เบส (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้เรื่องกรด-เบส ข้อ 14–23', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/37/', accessed: '2026-12-05', detail: 'หน้า flippingbook 36–38: สามทฤษฎี Kw 1.0 × 10⁻¹⁴ จุดสมมูล จุดยุติ และบัฟเฟอร์เชิงคุณภาพ' },
    { kind: 'web', title: '21.1–21.2: Properties of Acids; Properties of Bases', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.01%3A_Properties_of_Acids', accessed: '2026-12-05' },
    { kind: 'web', title: '21.4: Arrhenius Bases', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.04%3A_Arrhenius_Bases', accessed: '2026-12-05', detail: 'Mg(OH)₂ 0.0084 g/L และ NaOH ทำให้ผิวไหม้' },
    { kind: 'web', title: '21.6–21.7: Brønsted-Lowry Acid-Base Reactions; Lewis Acids and Bases', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.07%3A_Lewis_Acids_and_Bases', accessed: '2026-12-05', detail: 'ตารางสามทฤษฎี คู่กรด-เบส และ NH₃ + BF₃' },
    { kind: 'web', title: 'Theories of acids and bases', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/theories.html', accessed: '2026-12-05', detail: 'ข้อจำกัดของทฤษฎีอาร์เรเนียส และแอมฟิโพรติก' },
    { kind: 'web', title: '21.8–21.12: Ion-Product of Water; pH; pOH; Strong and Weak Acids', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.09%3A_The_pH_Scale', accessed: '2026-12-05', detail: 'Kw 1.0 × 10⁻¹⁴ ที่ 25 °C ตัวอย่าง pH และกรดแอซีติก 1.3%' },
    { kind: 'web', title: '4.6 Acid–Base Reactions (Table 4.3)', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s08-06-acid-base-reactions.html', accessed: '2026-12-05', detail: 'กรดแก่ 6 ตัว เบสแก่ 8 ตัว และกรดในกระเพาะประมาณ 0.1 M' },
    { kind: 'web', title: '16.1 The Autoionization of Water', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s20-01-the-autoionization-of-water.html', accessed: '2026-12-05', detail: 'pH ที่ 37 °C และ pH ติดลบ' },
    { kind: 'web', title: '16.2 A Qualitative Description of Acid–Base Equilibriums', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s20-02-a-qualitative-description-of-a.html', accessed: '2026-12-05', detail: 'เสริม: Ka × Kb = Kw' },
    { kind: 'web', title: '16.4 Quantitative Aspects of Acid–Base Equilibriums', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s20-04-quantitative-aspects-of-acid-b.html', accessed: '2026-12-05', detail: 'ร้อยละการแตกตัว กฎ 5% กรดฟอร์มิกและกรดเบนโซอิก' },
    { kind: 'web', title: 'Appendix C: Dissociation Constants and pKa Values for Acids at 25°C', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s31-appendix-c-dissociation-consta.html', accessed: '2026-12-05', detail: 'ค่า Ka (ข้อมูลจาก CRC Handbook)' },
    { kind: 'web', title: 'Appendix D: Dissociation Constants and pKb Values for Bases at 25°C', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s32-appendix-d-dissociation-consta.html', accessed: '2026-12-05', detail: 'ค่า Kb (ข้อมูลจาก CRC Handbook)' },
    { kind: 'web', title: 'pH of an Extremely Dilute Acid', publisher: 'aqion', url: 'https://www.aqion.de/sd/182?page=4', accessed: '2026-12-05', detail: 'HCl 10⁻⁸ M ได้ pH 6.98' },
    { kind: 'web', title: '21.16 and 21.21: Neutralization; Hydrolysis of Salts', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.21%3A_Hydrolysis_of_Salts_-_Equations', accessed: '2026-12-05', detail: 'เกลือ 3 แบบ NH₄⁺ และ F⁻' },
    { kind: 'web', title: '21.17–21.19: Titration Experiment; Calculations; Curves', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.17%3A_Titration_Experiment', accessed: '2026-12-05', detail: 'จุดสมมูล จุดยุติ และ pH ที่จุดสมมูล' },
    { kind: 'web', title: 'pH (titration) curves', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/phcurves.html', accessed: '2026-12-05', detail: 'จุดสมมูลไม่จำเป็นต้องเป็นกลาง' },
    { kind: 'web', title: 'Acid-base indicators', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/indicators.html', accessed: '2026-12-05', detail: 'การเลือกอินดิเคเตอร์และช่วงประมาณ 1 หน่วยรอบ pKind' },
    { kind: 'web', title: '16.5 Acid–Base Titrations', publisher: 'General Chemistry: Principles, Patterns, and Applications (Saylor Academy, CC BY-NC-SA 3.0)', url: 'https://saylordotorg.github.io/text_general-chemistry-principles-patterns-and-applications-v1.0/s20-05-acid-base-titrations.html', accessed: '2026-12-05', detail: 'เสริม: จุดครึ่งสมมูล pH = pKa' },
    { kind: 'web', title: 'pH indicator', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/PH_indicator', accessed: '2026-12-05', detail: 'ช่วง pH และสีของอินดิเคเตอร์ 6 ชนิด' },
    { kind: 'web', title: 'Universal indicator', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Universal_indicator', accessed: '2026-12-05', detail: 'สีตาม pH' },
    { kind: 'web', title: 'pH meter', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/PH_meter', accessed: '2026-12-05', detail: 'ปรับเทียบด้วยบัฟเฟอร์ pH 4.00 และ 10.00' },
    { kind: 'web', title: '21.23: Buffers', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/21%3A_Acids_and_Bases/21.23%3A_Buffers', accessed: '2026-12-05', detail: 'น้ำ 7.0 → 4.0 บัฟเฟอร์ 4.74 → 4.73 และความจุบัฟเฟอร์' },
    { kind: 'web', title: 'Buffer solutions', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/buffers.html', accessed: '2026-12-05', detail: 'pH ไม่คงที่พอดี' },
    { kind: 'web', title: 'Bicarbonate buffer system', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Bicarbonate_buffer_system', accessed: '2026-12-05', detail: 'pH เลือด 7.35–7.45' },
    { kind: 'web', title: 'Antacid', publisher: 'Wikipedia (CC BY-SA 4.0)', url: 'https://en.wikipedia.org/wiki/Antacid', accessed: '2026-12-05' },
    { kind: 'web', title: 'Soil pH', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Soil_pH', accessed: '2026-12-05', detail: 'พืชส่วนใหญ่ 5.5–7.5 ปูนและกำมะถัน' },
    { kind: 'web', title: 'Acid rain', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Acid_rain', accessed: '2026-12-05', detail: 'pH ต่ำกว่า 5 และไข่ปลา' },
  ],

  keywords: ['กรด', 'เบส', 'อาร์เรเนียส', 'เบรินสเตด-ลาวรี', 'ลิวอิส', 'คู่กรด-เบส', 'pH', 'pOH', 'Kw', 'Ka', 'Kb', 'ร้อยละการแตกตัว', 'ปริมาณการแตกตัวเป็นร้อยละ', 'ไฮโดรลิซิส', 'การไทเทรต', 'จุดสมมูล', 'จุดยุติ', 'อินดิเคเตอร์', 'บัฟเฟอร์'],
};
