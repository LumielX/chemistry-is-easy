import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 3 พันธะเคมี
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch03.md (เข้าถึง 2026-12-03) และ DECISIONS D-015
 * พลังงานพันธะ ความยาวพันธะ ค่าวัฏจักรบอร์น-ฮาเบอร์ และรูปร่างโมเลกุลมาจาก lib/chemistry-engine/data ชุดเดียวกับเครื่องจำลอง
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm4-03',
  grade: 'm4',
  number: 3,
  slug: 'chemical-bonding',
  title: 'พันธะเคมี',
  titleEn: 'Chemical Bonding',
  tagline: 'อะตอมยึดกันได้อย่างไร ทำไมเกลือแกงแข็งแต่เปราะ น้ำเดือดที่ 100 °C และเพชรแข็งมาก',
  strand: 'structure',
  estimatedMinutes: 150,
  difficulty: 2,
  objectives: [
    'อธิบายการเกิดไอออนและพันธะไอออนิกด้วยสัญลักษณ์แบบจุดของลิวอิส เขียนสูตรและเรียกชื่อสารประกอบไอออนิก',
    'คำนวณพลังงานการเกิดสารประกอบไอออนิกจากวัฏจักรบอร์น-ฮาเบอร์',
    'เขียนสมการไอออนิกและสมการไอออนิกสุทธิ',
    'เขียนโครงสร้างลิวอิสของพันธะเดี่ยว คู่ และสาม เรียกชื่อสารโคเวเลนต์ และคำนวณพลังงานของปฏิกิริยาจากพลังงานพันธะ',
    'คาดคะเนรูปร่างโมเลกุลด้วยทฤษฎี VSEPR ระบุสภาพขั้ว และระบุชนิดของแรงระหว่างโมเลกุล',
    'อธิบายสมบัติของสารโคเวเลนต์โครงร่างตาข่าย พันธะโลหะ และเปรียบเทียบสมบัติของสารทั้งสามประเภท',
  ],
  learn: [
    {
      kind: 'lead',
      text: 'สารรอบตัวเกือบทุกชนิดเกิดจากอะตอมที่ยึดกันด้วย **พันธะเคมี** ซึ่งเกี่ยวข้องกับเวเลนซ์อิเล็กตรอน บทนี้จะดูพันธะ 3 แบบ คือ พันธะไอออนิก พันธะโคเวเลนต์ และพันธะโลหะ แล้วใช้รูปร่างของโมเลกุลอธิบายว่าทำไมสารแต่ละชนิดจึงมีจุดเดือดและการละลายต่างกัน',
    },

    { kind: 'heading', id: 'lewis-octet', text: 'สัญลักษณ์แบบจุดของลิวอิสและกฎออกเตต' },
    {
      kind: 'list',
      items: [
        '**เวเลนซ์อิเล็กตรอน** คืออิเล็กตรอนในระดับพลังงานหลักสูงสุดที่มีอิเล็กตรอน ธาตุหมู่ 1 มี 1 ตัว หมู่ 2 มี 2 ตัว ส่วนหมู่ 13–18 มีเท่ากับเลขหมู่ลบ 10 เช่น คาร์บอน (หมู่ 14) มี 4 ตัว และคลอรีน (หมู่ 17) มี 7 ตัว',
        '**สัญลักษณ์แบบจุดของลิวอิส** คือสัญลักษณ์ธาตุที่มีจุดแทนเวเลนซ์อิเล็กตรอน วางจุดรอบสัญลักษณ์ 4 ด้าน ด้านละ 1 จุดก่อนแล้วจึงจับคู่ ด้านละไม่เกิน 2 จุด',
        '**กฎออกเตต:** อะตอมมีแนวโน้มเกิดสารประกอบในแบบที่ทำให้มีเวเลนซ์อิเล็กตรอน 8 ตัว ด้วยการให้ รับ หรือใช้อิเล็กตรอนร่วมกัน ไฮโดรเจนต้องการเพียง 2 ตัว กฎนี้ใช้กับธาตุหมู่หลัก และเป็นหลักโดยทั่วไปที่ไม่เป็นจริงทุกกรณี',
      ],
    },

    { kind: 'heading', id: 'ionic-bonds', text: 'พันธะไอออนิก สูตร และชื่อ' },
    {
      kind: 'text',
      text: 'ไอออนเกิดเมื่ออิเล็กตรอนย้ายจากอะตอมหนึ่งไปอีกอะตอมหนึ่ง โลหะมักเสียอิเล็กตรอนเป็นไอออนบวก ส่วนอโลหะมักรับอิเล็กตรอนเป็นไอออนลบ **พันธะไอออนิก** คือแรงดึงดูดทางไฟฟ้าระหว่างไอออนบวกกับไอออนลบ ประจุยิ่งมากและไอออนยิ่งเล็ก พันธะยิ่งแข็งแรง สารประกอบไอออนิกไม่ได้อยู่เป็นโมเลกุล แต่เป็นผลึกที่ไอออนเรียงต่อเนื่องกันในสามมิติ',
    },
    {
      kind: 'list',
      items: [
        '**สูตร:** ประจุบวกรวมต้องเท่ากับประจุลบรวม เขียนไอออนบวกก่อน และใช้อัตราส่วนอย่างต่ำ เช่น Ca²⁺ กับ Cl⁻ ได้ CaCl₂ และ Al³⁺ กับ O²⁻ ได้ Al₂O₃ ไอออนกลุ่มที่ต้องใช้มากกว่าหนึ่งให้ใส่วงเล็บ เช่น Ca(NO₃)₂',
        '**ชื่อ:** เรียกชื่อไอออนบวกแล้วตามด้วยไอออนลบ ไอออนลบอะตอมเดียวลงท้ายด้วย -ide เช่น chloride และ oxide **ไม่ใช้คำบอกจำนวน** เช่น MgCl₂ คือ magnesium chloride',
        '**โลหะที่มีได้หลายประจุ** เช่น Fe ต้องบอกเลขออกซิเดชันด้วยเลขโรมันในวงเล็บ เช่น FeS คือ iron(II) sulfide และ Fe₂S₃ คือ iron(III) sulfide',
      ],
    },
    {
      kind: 'table',
      caption: 'ไอออนกลุ่มที่พบบ่อย',
      headers: ['ชื่อ', 'สูตรและประจุ'],
      rows: [
        ['ammonium', 'NH₄⁺'],
        ['hydroxide', 'OH⁻'],
        ['nitrate', 'NO₃⁻'],
        ['carbonate', 'CO₃²⁻'],
        ['hydrogen carbonate', 'HCO₃⁻'],
        ['sulfate', 'SO₄²⁻'],
        ['phosphate', 'PO₄³⁻'],
        ['acetate', 'CH₃COO⁻'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**สมบัติของสารประกอบไอออนิก:** เป็นของแข็งที่แข็งแต่เปราะ เพราะเมื่อชั้นของไอออนเลื่อนไป ไอออนประจุเหมือนกันจะมาอยู่ใกล้กันแล้วผลักกันจนแตก มีจุดหลอมเหลวสูง เช่น NaCl หลอมเหลวที่ประมาณ 800 °C',
        '**การนำไฟฟ้า:** ของแข็งไม่นำไฟฟ้าเพราะไอออนอยู่กับที่ แต่เมื่อหลอมเหลวหรือละลายน้ำจะนำไฟฟ้าได้เพราะไอออนเคลื่อนที่ได้',
      ],
    },

    { kind: 'heading', id: 'born-haber', text: 'พลังงานกับการเกิดสารประกอบไอออนิก' },
    {
      kind: 'text',
      text: 'การเกิด NaCl จากธาตุเกิดหลายขั้น บางขั้นดูดพลังงาน บางขั้นคายพลังงาน พลังงานรวมเท่ากับผลรวมของทุกขั้น ซึ่งเขียนเป็น **วัฏจักรบอร์น-ฮาเบอร์** ได้ **พลังงานแลตทิซ** คือพลังงานที่ใช้แยกผลึก 1 โมลออกเป็นไอออนในสถานะแก๊ส มีค่าเป็นบวก ส่วนขั้นที่ไอออนในสถานะแก๊สรวมเป็นผลึกจึงคายพลังงานเท่ากันแต่เป็นค่าลบ',
    },
    {
      kind: 'table',
      caption: 'วัฏจักรบอร์น-ฮาเบอร์ของ NaCl (kJ/mol)',
      headers: ['ขั้น', 'กระบวนการ', 'พลังงาน'],
      rows: [
        ['1 การระเหิดของโซเดียม', 'Na(s) → Na(g)', '+108'],
        ['2 การแตกพันธะของคลอรีนครึ่งโมล', '½Cl₂(g) → Cl(g)', '+122 (244 ÷ 2)'],
        ['3 พลังงานไอออไนเซชันของโซเดียม', 'Na(g) → Na⁺(g) + e⁻', '+496'],
        ['4 คลอรีนรับอิเล็กตรอน', 'Cl(g) + e⁻ → Cl⁻(g)', '−349'],
        ['5 ไอออนรวมเป็นผลึก (ลบของพลังงานแลตทิซ)', 'Na⁺(g) + Cl⁻(g) → NaCl(s)', '−788'],
        ['รวม = การเกิด NaCl จากธาตุ', 'Na(s) + ½Cl₂(g) → NaCl(s)', '−411'],
      ],
    },
    {
      kind: 'callout',
      variant: 'tip',
      title: 'ทำไม Cl–Cl เป็น 244 ไม่ใช่ 242',
      text: 'วัฏจักรนี้ใช้ค่าทุกขั้นจากหน้าเดียวกัน ซึ่งให้พลังงานพันธะของ Cl₂ เป็น 244 kJ/mol ส่วนตารางพลังงานพันธะเฉลี่ยของบทนี้ใช้ 242 kJ/mol ทั้งสองค่ามาจากคนละแหล่ง เว็บนี้ไม่ผสมค่าจากหลายแหล่งในตารางเดียว',
    },
    { kind: 'formulaRef', id: 'born-haber' },
    {
      kind: 'example',
      title: 'หาพลังงานแลตทิซของ NaCl',
      problem: 'ใช้ค่าในตารางวัฏจักรบอร์น-ฮาเบอร์ หาพลังงานแลตทิซของ NaCl',
      steps: [
        { label: 'รวมขั้น 1–4', latex: '108 + 122 + 496 + (-349) = 377\\ \\text{kJ/mol}' },
        { label: 'พลังงานการเกิด NaCl = ผลรวมขั้น 1–4 + ขั้น 5', latex: '-411 = 377 + (-U)' },
        { label: 'แก้หา U', latex: 'U = 377 + 411 = 788\\ \\text{kJ/mol}' },
      ],
      answer: 'พลังงานแลตทิซของ NaCl = 788 kJ/mol',
    },

    { kind: 'heading', id: 'ionic-equations', text: 'สมการไอออนิกและสมการไอออนิกสุทธิ' },
    {
      kind: 'text',
      text: '**สมการไอออนิก** เขียนสารประกอบไอออนิกที่ละลายน้ำเป็นไอออนแยกกัน ส่วน **สมการไอออนิกสุทธิ** เขียนเฉพาะไอออนที่ทำปฏิกิริยาและผลิตภัณฑ์ที่เกิดขึ้น ตัดไอออนที่ไม่เปลี่ยนแปลงออก ในบทนี้โจทย์จะบอกสถานะ (s) และ (aq) ไว้ให้เสมอ ตัวอย่างด้านล่างคือการผสมสารละลาย MgSO₄ กับ Ba(NO₃)₂ แล้วได้ตะกอน BaSO₄ เขียนได้ทั้งสามแบบ',
    },
    {
      kind: 'equation',
      id: 'mgso4-full',
      caption: 'สมการเคมี',
      equation: {
        kind: 'chemical',
        reactants: [{ formula: 'MgSO4', state: 'aq' }, { formula: 'Ba(NO3)2', state: 'aq' }],
        products: [{ formula: 'Mg(NO3)2', state: 'aq' }, { formula: 'BaSO4', state: 's' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'equation',
      id: 'mgso4-ionic',
      caption: 'สมการไอออนิก: Mg²⁺ และ NO₃⁻ อยู่ทั้งสองข้างโดยไม่เปลี่ยนแปลง',
      equation: {
        kind: 'chemical',
        reactants: [
          { formula: 'Mg^2+', state: 'aq' },
          { formula: 'SO4^2-', state: 'aq' },
          { formula: 'Ba^2+', state: 'aq' },
          { formula: 'NO3^-', coef: 2, state: 'aq' },
        ],
        products: [{ formula: 'Mg^2+', state: 'aq' }, { formula: 'NO3^-', coef: 2, state: 'aq' }, { formula: 'BaSO4', state: 's' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'equation',
      id: 'baso4-net',
      caption: 'สมการไอออนิกสุทธิ',
      equation: { kind: 'chemical', reactants: [{ formula: 'Ba^2+', state: 'aq' }, { formula: 'SO4^2-', state: 'aq' }], products: [{ formula: 'BaSO4', state: 's' }], arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'agcl-net',
      caption: 'ผสมสารละลาย NaCl กับ AgNO₃ ได้ตะกอน AgCl',
      equation: { kind: 'chemical', reactants: [{ formula: 'Ag^+', state: 'aq' }, { formula: 'Cl^-', state: 'aq' }], products: [{ formula: 'AgCl', state: 's' }], arrow: 'forward' },
    },

    { kind: 'heading', id: 'covalent-bonds', text: 'พันธะโคเวเลนต์และโครงสร้างลิวอิส' },
    {
      kind: 'text',
      text: '**พันธะโคเวเลนต์** เกิดจากอะตอมใช้เวเลนซ์อิเล็กตรอนร่วมกัน มักเกิดระหว่างอโลหะ ใช้อิเล็กตรอนร่วมกัน 1, 2 หรือ 3 คู่เป็น **พันธะเดี่ยว พันธะคู่ และพันธะสาม** อิเล็กตรอนคู่ที่ไม่ได้ใช้สร้างพันธะเรียกว่า **คู่โดดเดี่ยว**',
    },
    {
      kind: 'steps',
      title: 'วิธีเขียนโครงสร้างลิวอิส',
      steps: [
        { title: 'วางโครง', text: 'อะตอมที่มีอิเล็กโทรเนกาติวิตีต่ำกว่ามักเป็นอะตอมกลาง ส่วน H และแฮโลเจนมักอยู่ปลาย' },
        { title: 'นับอิเล็กตรอน', text: 'รวมเวเลนซ์อิเล็กตรอนของทุกอะตอม ถ้าเป็นไอออนลบให้บวกเพิ่ม ไอออนบวกให้ลบออก' },
        { title: 'สร้างพันธะเดี่ยว', text: 'ใส่อิเล็กตรอน 1 คู่ระหว่างอะตอมที่ต่อกัน' },
        { title: 'เติมอะตอมปลาย', text: 'เติมคู่โดดเดี่ยวให้อะตอมปลายครบออกเตต (H ครบที่ 2)' },
        { title: 'จัดการที่เหลือ', text: 'อิเล็กตรอนที่เหลือใส่ที่อะตอมกลาง ถ้าอะตอมกลางยังไม่ครบออกเตต ให้เปลี่ยนคู่โดดเดี่ยวของอะตอมปลายเป็นพันธะคู่หรือพันธะสาม' },
      ],
    },
    {
      kind: 'simulator',
      simulatorId: 'lewis-builder',
      note: 'เริ่มจากโครงพันธะเดี่ยว แล้วเติมคู่โดดเดี่ยวและเพิ่มอันดับพันธะจนใช้อิเล็กตรอนครบ เครื่องจะบอกว่าอะตอมไหนยังขาดหรือเกิน',
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ข้อยกเว้นของกฎออกเตต',
      text: 'บางสารอะตอมกลางมีอิเล็กตรอนน้อยกว่า 8 เช่น BeCl₂ (Be มี 4) และ BF₃ (B มี 6) บางสารมีมากกว่า 8 เช่น PCl₅ (P มี 10) และ SF₆ (S มี 12) ซึ่งเกิดได้กับอะตอมกลางตั้งแต่คาบ 3 ลงไป และบางสารมีเวเลนซ์อิเล็กตรอนเป็นจำนวนคี่ เช่น NO (11 ตัว) จึงไม่มีโครงสร้างที่ทุกอะตอมครบออกเตต',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ประจุฟอร์มัล',
      text: 'ประจุฟอร์มัล = เวเลนซ์อิเล็กตรอนของอะตอม − (อิเล็กตรอนคู่โดดเดี่ยว + ครึ่งหนึ่งของอิเล็กตรอนในพันธะ) ไม่ใช่ประจุจริง ผลรวมของทุกอะตอมเท่ากับประจุของสปีชีส์ และโครงสร้างที่ประจุฟอร์มัลใกล้ศูนย์มักเสถียรกว่า เช่น ใน NH₄⁺ ไนโตรเจนมีประจุฟอร์มัล +1',
    },
    {
      kind: 'list',
      items: [
        '**การเรียกชื่อสารโคเวเลนต์ของธาตุสองชนิด:** เรียกธาตุแรก แล้วธาตุที่สองลงท้าย -ide ใช้คำบอกจำนวน mono-, di-, tri-, tetra-, penta-, hexa-, hepta-, octa-, nona-, deca- แต่ไม่ใช้ mono- กับธาตุแรก เช่น CO คือ carbon monoxide, CCl₄ คือ carbon tetrachloride และ P₂O₅ คือ diphosphorus pentoxide',
        'สารบางชนิดใช้ชื่อสามัญ เช่น H₂O คือ water, NH₃ คือ ammonia และ CH₄ คือ methane',
      ],
    },

    { kind: 'heading', id: 'bond-energy', text: 'ความยาวพันธะ พลังงานพันธะ และเรโซแนนซ์' },
    {
      kind: 'text',
      text: '**พลังงานพันธะ** คือพลังงานที่ใช้สลายพันธะในสถานะแก๊ส ค่าในตารางเป็นค่าเฉลี่ยจากหลายสาร สำหรับอะตอมคู่เดียวกัน **พันธะยิ่งมีอันดับสูง ยิ่งสั้นและยิ่งแข็งแรง**',
    },
    {
      kind: 'table',
      caption: 'ความยาวพันธะและพลังงานพันธะเฉลี่ยของคาร์บอน (ตาราง Moore, Zhou & Garand)',
      headers: ['พันธะ', 'ความยาว (pm)', 'พลังงาน (kJ/mol)'],
      rows: [
        ['C–C', '154', '346'],
        ['C=C', '134', '598'],
        ['C≡C', '121', '813'],
      ],
    },
    { kind: 'formulaRef', id: 'bond-enthalpy' },
    {
      kind: 'example',
      title: 'พลังงานของปฏิกิริยาจากพลังงานพันธะ',
      problem: 'ประมาณ ΔH ของ H₂(g) + Cl₂(g) → 2HCl(g) จากพลังงานพันธะ (H–H 436, Cl–Cl 242, H–Cl 431 kJ/mol)',
      steps: [
        { label: 'พลังงานที่ใช้สลายพันธะ', latex: '436 + 242 = 678\\ \\text{kJ}' },
        { label: 'พลังงานที่คายเมื่อเกิดพันธะ H–Cl 2 พันธะ', latex: '2 \\times 431 = 862\\ \\text{kJ}' },
        { label: 'ΔH', latex: '678 - 862 = -184\\ \\text{kJ}' },
      ],
      answer: 'ΔH ≈ −184 kJ/mol ปฏิกิริยาคายพลังงาน',
      insight: 'ผลเป็นค่าประมาณ เพราะพลังงานพันธะในตารางเป็นค่าเฉลี่ย',
    },
    {
      kind: 'simulator',
      simulatorId: 'bond-energy',
      note: 'เลือกปฏิกิริยาแล้วดูพันธะที่สลายและเกิดใหม่ พร้อมแผนภาพพลังงาน',
    },
    {
      kind: 'definition',
      term: 'เรโซแนนซ์',
      text: 'บางสารต้องใช้โครงสร้างลิวอิสมากกว่าหนึ่งแบบอธิบาย เรียกว่า **โครงสร้างเรโซแนนซ์** โครงสร้างจริงเป็นค่าเฉลี่ยของทุกแบบ ไม่ได้สลับไปมา เช่น พันธะ O–O ทั้งสองใน O₃ ยาว 127.2 pm เท่ากัน อยู่ระหว่างพันธะเดี่ยว (148 pm) กับพันธะคู่ใน O₂ (120.7 pm) และ NO₃⁻ กับ CO₃²⁻ มีโครงสร้างเรโซแนนซ์ 3 แบบ',
    },

    { kind: 'heading', id: 'molecular-shape', text: 'รูปร่างโมเลกุล (VSEPR)' },
    {
      kind: 'text',
      text: 'ทฤษฎี VSEPR บอกว่าคู่อิเล็กตรอนรอบอะตอมกลางผลักกันให้อยู่ห่างกันมากที่สุด นับ **กลุ่มอิเล็กตรอน** รอบอะตอมกลาง (พันธะคู่หรือพันธะสามนับเป็น 1 กลุ่ม) แล้วดูว่ามีคู่โดดเดี่ยวกี่คู่ คู่โดดเดี่ยวใช้พื้นที่มากกว่าและบีบมุมพันธะให้เล็กลง',
    },
    {
      kind: 'table',
      caption: 'กลุ่มอิเล็กตรอน คู่โดดเดี่ยว และรูปร่าง',
      headers: ['กลุ่มอิเล็กตรอน', 'คู่โดดเดี่ยว', 'รูปร่าง', 'ตัวอย่าง'],
      rows: [
        ['2', '0', 'เส้นตรง (180°)', 'CO₂, BeCl₂'],
        ['3', '0', 'สามเหลี่ยมแบนราบ (120°)', 'BF₃, CO₃²⁻'],
        ['3', '1', 'มุมงอ', 'SO₂, O₃'],
        ['4', '0', 'ทรงสี่หน้า (109.5°)', 'CH₄, CCl₄'],
        ['4', '1', 'พีระมิดฐานสามเหลี่ยม', 'NH₃, PCl₃'],
        ['4', '2', 'มุมงอ', 'H₂O (104.5°), H₂S'],
        ['5', '0', 'พีระมิดคู่ฐานสามเหลี่ยม (90° และ 120°)', 'PCl₅'],
        ['5', '1', 'ทรงกระดานหก', 'SF₄'],
        ['5', '2', 'รูปตัวที', 'ClF₃'],
        ['5', '3', 'เส้นตรง', 'XeF₂'],
        ['6', '0', 'ทรงแปดหน้า (90°)', 'SF₆'],
        ['6', '1', 'พีระมิดฐานสี่เหลี่ยม', 'BrF₅'],
        ['6', '2', 'สี่เหลี่ยมแบนราบ', 'XeF₄'],
      ],
    },
    {
      kind: 'simulator',
      simulatorId: 'vsepr-shapes',
      note: 'เลือกโมเลกุลแล้วดูรูปร่างแบบสามมิติที่วาดด้วยลิ่มและเส้นประ จำนวนกลุ่มอิเล็กตรอน คู่โดดเดี่ยว มุมพันธะ และสภาพขั้ว',
    },

    { kind: 'heading', id: 'polarity', text: 'สภาพขั้ว' },
    {
      kind: 'list',
      items: [
        '**อิเล็กโทรเนกาติวิตี** คือความสามารถของอะตอมในสารประกอบในการดึงอิเล็กตรอนเข้าหาตัว ถ้าสองอะตอมดึงเท่ากัน (เช่น Cl₂) จะเป็นพันธะโคเวเลนต์ไม่มีขั้ว ถ้าดึงไม่เท่ากัน (เช่น HCl) จะเป็นพันธะโคเวเลนต์มีขั้ว',
        '**สภาพขั้วของโมเลกุล** เป็นผลรวมแบบเวกเตอร์ของขั้วพันธะ จึงขึ้นกับรูปร่าง CO₂ เป็นเส้นตรง ขั้วของพันธะ C=O สองพันธะชี้ตรงข้ามกันจึงหักล้างกัน โมเลกุลไม่มีขั้ว ส่วน H₂O เป็นมุมงอ ขั้วพันธะไม่หักล้างกัน โมเลกุลมีขั้ว',
        'CCl₄ เป็นทรงสี่หน้าที่สมมาตร ไม่มีขั้ว แต่ถ้าเปลี่ยน Cl หนึ่งอะตอมเป็น H ได้ CHCl₃ ซึ่งมีขั้ว เพราะอะตอมรอบ ๆ ไม่เหมือนกัน ขั้วจึงหักล้างกันไม่หมด',
      ],
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'เกณฑ์ผลต่างอิเล็กโทรเนกาติวิตี',
      text: 'บางตำราใช้ผลต่างอิเล็กโทรเนกาติวิตี (ΔEN) แบ่งชนิดพันธะ แต่แต่ละแหล่งใช้เกณฑ์ต่างกัน เช่น Ball ให้ 0.4–1.9 เป็นพันธะมีขั้วชัดเจน และมากกว่า 1.9 น่าจะเป็นไอออนิก ส่วน CK-12 ให้ตั้งแต่ 1.7 เป็นไอออนิกเป็นส่วนใหญ่ หลักสูตรไม่ได้กำหนดเกณฑ์ไว้',
    },

    { kind: 'heading', id: 'intermolecular', text: 'แรงระหว่างโมเลกุล' },
    {
      kind: 'list',
      items: [
        '**แรงแผ่กระจายลอนดอน** เกิดได้กับทุกโมเลกุลรวมทั้งโมเลกุลไม่มีขั้ว แรงขึ้นเมื่อโมเลกุลมีอิเล็กตรอนมากขึ้นและมีขนาดและพื้นที่ผิวมากขึ้น',
        '**แรงระหว่างขั้ว** เกิดระหว่างโมเลกุลมีขั้ว ถ้าปัจจัยอื่นใกล้เคียงกัน แรงระหว่างขั้วมักแรงกว่าแรงแผ่กระจายลอนดอน',
        '**พันธะไฮโดรเจน** เป็นแรงระหว่างขั้วที่แรงเป็นพิเศษ เกิดเมื่อ H ต่อกับอะตอม N, O หรือ F แล้วถูกดึงดูดกับคู่โดดเดี่ยวของโมเลกุลข้างเคียง',
        'แรงระหว่างโมเลกุลอ่อนกว่าพันธะโคเวเลนต์มาก การทำให้น้ำเดือดจึงไม่ได้สลายพันธะ O–H',
      ],
    },
    {
      kind: 'table',
      caption: 'แฮโลเจน: อิเล็กตรอนมากขึ้น แรงแผ่กระจายลอนดอนมากขึ้น จุดเดือดสูงขึ้น',
      headers: ['สาร', 'จำนวนอิเล็กตรอน', 'จุดเดือด (°C)', 'สถานะที่อุณหภูมิห้อง'],
      rows: [
        ['F₂', '18', '−188', 'แก๊ส'],
        ['Cl₂', '34', '−34', 'แก๊ส'],
        ['Br₂', '70', '59', 'ของเหลว'],
        ['I₂', '106', '184', 'ของแข็ง'],
      ],
    },
    {
      kind: 'callout',
      variant: 'insight',
      text: 'น้ำ (H₂O) เดือดที่ 100 °C แต่ H₂S เดือดที่ −60 °C เพราะโมเลกุลของน้ำมีพันธะไฮโดรเจน ทำนองเดียวกัน เอทานอลเดือดที่ 78.5 °C ส่วนเมทอกซีมีเทนซึ่งมีสูตรโมเลกุลเดียวกันเดือดที่ −24.8 °C',
    },
    {
      kind: 'text',
      text: '**การละลาย:** สารที่มีพันธะไฮโดรเจนหรือแรงระหว่างขั้วมักละลายน้ำได้ ส่วนสารที่มีแต่แรงแผ่กระจายลอนดอนมักไม่ละลายน้ำ เป็นไปตามหลักทั่วไปว่าสารที่มีแรงระหว่างโมเลกุลชนิดเดียวกันมักละลายกันได้ สารโคเวเลนต์ส่วนใหญ่มีจุดหลอมเหลวและจุดเดือดต่ำกว่าสารประกอบไอออนิก',
    },

    { kind: 'heading', id: 'network-metallic', text: 'สารโคเวเลนต์โครงร่างตาข่ายและพันธะโลหะ' },
    {
      kind: 'compare',
      title: 'เพชรกับแกรไฟต์ (คาร์บอนทั้งคู่)',
      left: { title: 'เพชร', items: ['คาร์บอนแต่ละอะตอมสร้างพันธะเดี่ยวกับคาร์บอนอีก 4 อะตอมเป็นโครงสร้างสามมิติ', 'แข็งมาก เพราะต้องสลายพันธะโคเวเลนต์ในทุกทิศ', 'ไม่นำไฟฟ้า', 'จุดหลอมเหลวสูงมาก'] },
      right: { title: 'แกรไฟต์', items: ['คาร์บอนแต่ละอะตอมต่อกับอีก 3 อะตอมเป็นชั้น ชั้นยึดกันด้วยแรงแผ่กระจายลอนดอน', 'อ่อนและลื่น ชั้นเลื่อนผ่านกันได้ ใช้ทำไส้ดินสอ', 'นำไฟฟ้าได้ เพราะมีอิเล็กตรอนที่เคลื่อนที่ได้ในแต่ละชั้น', 'จุดหลอมเหลวสูงใกล้เคียงเพชร'] },
    },
    {
      kind: 'text',
      text: 'สารโคเวเลนต์โครงร่างตาข่ายมีพันธะโคเวเลนต์ต่อเนื่องกันทั้งก้อน การหลอมเหลวต้องสลายพันธะโคเวเลนต์ จึงต้องใช้อุณหภูมิสูงมาก อีกตัวอย่างคือซิลิคอนไดออกไซด์ (SiO₂) ซึ่งแข็ง ไม่นำไฟฟ้า และหลอมเหลวที่ประมาณ 1700 °C',
    },
    {
      kind: 'text',
      text: '**พันธะโลหะ** เกิดจากเวเลนซ์อิเล็กตรอนของอะตอมโลหะเคลื่อนที่ได้อย่างอิสระทั่วทั้งก้อนโลหะ และดึงดูดกับไอออนบวกในทุกทิศ อิเล็กตรอนที่เคลื่อนที่ได้ทำให้โลหะนำไฟฟ้าและความร้อนได้ดี และเมื่อถูกแรงกระทำ อิเล็กตรอนแทรกอยู่ระหว่างไอออนบวกไม่ให้ผลักกัน โลหะจึงตีเป็นแผ่นหรือดึงเป็นเส้นได้ ไม่แตกแบบสารประกอบไอออนิก',
    },
    {
      kind: 'table',
      caption: 'เปรียบเทียบสมบัติของสาร 3 ประเภท',
      headers: ['สมบัติ', 'สารประกอบไอออนิก', 'สารโคเวเลนต์ (โมเลกุล)', 'โลหะ'],
      rows: [
        ['จุดหลอมเหลวและจุดเดือด', 'สูง', 'ส่วนใหญ่ต่ำกว่า', 'ส่วนใหญ่สูง'],
        ['การละลายน้ำ', 'ส่วนใหญ่ละลายน้ำได้ดี', 'ส่วนใหญ่ไม่ละลายน้ำ', '—'],
        ['การนำไฟฟ้า', 'นำเมื่อหลอมเหลวหรือละลายน้ำ', 'ขึ้นกับชนิด เช่น แกรไฟต์นำ เพชรไม่นำ', 'นำได้ดี'],
        ['เมื่อถูกแรงกระทำ', 'แตกเป็นชิ้น', '—', 'ตีเป็นแผ่นหรือดึงเป็นเส้นได้'],
      ],
    },
  ],

  formulas: [
    {
      id: 'bond-enthalpy',
      name: 'พลังงานของปฏิกิริยาจากพลังงานพันธะ',
      latex: '\\Delta H \\approx \\sum E_{\\text{พันธะที่สลาย}} - \\sum E_{\\text{พันธะที่เกิด}}',
      variables: [
        { symbol: '\\Delta H', meaning: 'พลังงานของปฏิกิริยา ค่าลบคือคายพลังงาน', unit: 'kJ/mol' },
        { symbol: 'E', meaning: 'พลังงานพันธะเฉลี่ยของแต่ละพันธะ คูณด้วยจำนวนพันธะ', unit: 'kJ/mol' },
      ],
      conditions: ['ใช้กับสารในสถานะแก๊ส', 'ผลเป็นค่าประมาณเพราะพลังงานพันธะเป็นค่าเฉลี่ย'],
    },
    {
      id: 'born-haber',
      name: 'วัฏจักรบอร์น-ฮาเบอร์ของ NaCl',
      latex: '\\Delta H_f = \\Delta H_{\\text{ระเหิด}} + \\tfrac{1}{2}D + IE + EA - U',
      variables: [
        { symbol: '\\Delta H_f', meaning: 'พลังงานการเกิดสารประกอบจากธาตุ', unit: 'kJ/mol' },
        { symbol: '\\Delta H_{\\text{ระเหิด}}', meaning: 'พลังงานการระเหิดของโลหะ', unit: 'kJ/mol' },
        { symbol: 'D', meaning: 'พลังงานพันธะของ Cl₂ (ใช้ครึ่งหนึ่งเพราะต้องการ Cl 1 อะตอม)', unit: 'kJ/mol' },
        { symbol: 'IE', meaning: 'พลังงานไอออไนเซชันของโลหะ', unit: 'kJ/mol' },
        { symbol: 'EA', meaning: 'พลังงานเมื่ออะโลหะรับอิเล็กตรอน (ค่าลบคือคายพลังงาน)', unit: 'kJ/mol' },
        { symbol: 'U', meaning: 'พลังงานแลตทิซ (ค่าบวก)', unit: 'kJ/mol' },
      ],
    },
  ],

  simulators: ['lewis-builder', 'bond-energy', 'vsepr-shapes'],

  practice: [
    {
      id: 'p1',
      prompt: 'เขียนสูตรและชื่อสารประกอบไอออนิกที่เกิดจาก Al³⁺ กับ O²⁻ และจาก Fe³⁺ กับ S²⁻',
      hint: 'ประจุบวกรวมต้องเท่ากับประจุลบรวม',
      solution: [
        { label: 'Al³⁺ 2 ไอออน (+6) กับ O²⁻ 3 ไอออน (−6) ได้ Al₂O₃ ชื่อ aluminum oxide' },
        { label: 'Fe³⁺ 2 ไอออน (+6) กับ S²⁻ 3 ไอออน (−6) ได้ Fe₂S₃ เหล็กมีได้หลายประจุ จึงชื่อ iron(III) sulfide' },
      ],
      answer: 'Al₂O₃ aluminum oxide · Fe₂S₃ iron(III) sulfide',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'นับเวเลนซ์อิเล็กตรอนทั้งหมดของ NH₃ แล้วเขียนโครงสร้างลิวอิส',
      solution: [
        { label: 'N มี 5 และ H มีตัวละ 1', latex: '5 + 3(1) = 8' },
        { label: 'สร้างพันธะเดี่ยว N–H 3 พันธะ ใช้ 6 ตัว' },
        { label: 'เหลือ 2 ตัวเป็นคู่โดดเดี่ยวบน N ทำให้ N ครบ 8 และ H แต่ละตัวมี 2' },
      ],
      answer: 'อิเล็กตรอน 8 ตัว: พันธะ N–H 3 พันธะ และคู่โดดเดี่ยว 1 คู่บน N',
      difficulty: 1,
    },
    {
      id: 'p3',
      prompt: 'ประมาณ ΔH ของ N₂(g) + 3H₂(g) → 2NH₃(g) จากพลังงานพันธะ (N≡N 946, H–H 436, N–H 391 kJ/mol)',
      solution: [
        { label: 'สลายพันธะ N≡N 1 พันธะ และ H–H 3 พันธะ', latex: '946 + 3(436) = 2254\\ \\text{kJ}' },
        { label: 'เกิดพันธะ N–H 6 พันธะ (NH₃ 2 โมเลกุล)', latex: '6(391) = 2346\\ \\text{kJ}' },
        { label: 'ΔH', latex: '2254 - 2346 = -92\\ \\text{kJ}' },
      ],
      answer: 'ΔH ≈ −92 kJ/mol คายพลังงาน',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'บอกรูปร่างและสภาพขั้วของ CCl₄ และ CHCl₃',
      solution: [
        { label: 'ทั้งสองมีกลุ่มอิเล็กตรอน 4 กลุ่ม ไม่มีคู่โดดเดี่ยว จึงเป็นทรงสี่หน้า' },
        { label: 'CCl₄ มีอะตอมรอบ ๆ เหมือนกันทั้งหมด ขั้วพันธะหักล้างกัน ไม่มีขั้ว' },
        { label: 'CHCl₃ มี H หนึ่งอะตอมต่างจาก Cl ขั้วพันธะหักล้างกันไม่หมด จึงมีขั้ว' },
      ],
      answer: 'ทั้งคู่เป็นทรงสี่หน้า · CCl₄ ไม่มีขั้ว · CHCl₃ มีขั้ว',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'สารประกอบที่เกิดจาก Al³⁺ กับ O²⁻ มีสูตรใด',
      options: [
        { text: 'Al₂O₃', correct: true },
        { text: 'AlO', whyWrong: 'ประจุรวมเป็น +3 − 2 = +1 ไม่เป็นศูนย์' },
        { text: 'Al₃O₂', whyWrong: 'ประจุรวมเป็น +9 − 4 = +5 ไม่เป็นศูนย์' },
        { text: 'AlO₃', whyWrong: 'ประจุรวมเป็น +3 − 6 = −3 ไม่เป็นศูนย์' },
      ],
      explanation: 'ต้องให้ประจุบวกรวมเท่ากับประจุลบรวม: Al³⁺ 2 ไอออนได้ +6 และ O²⁻ 3 ไอออนได้ −6 จึงเป็น Al₂O₃',
      anchor: 'ionic-bonds',
      topic: 'สูตรสารประกอบไอออนิก',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'mcq',
      prompt: 'FeS มีชื่อตามระบบว่าอะไร',
      options: [
        { text: 'iron(II) sulfide', correct: true },
        { text: 'iron(III) sulfide', whyWrong: 'S²⁻ มีประจุ −2 ใน FeS เหล็กจึงมีประจุ +2 ไม่ใช่ +3' },
        { text: 'iron sulfide', whyWrong: 'เหล็กมีได้หลายประจุ ต้องบอกเลขออกซิเดชันด้วย' },
        { text: 'iron monosulfide', whyWrong: 'สารประกอบไอออนิกไม่ใช้คำบอกจำนวน' },
      ],
      explanation: 'S²⁻ มีประจุ −2 ใน FeS เหล็กจึงเป็น Fe²⁺ และเพราะเหล็กมีได้หลายประจุ ต้องเขียนเลขโรมัน (II)',
      anchor: 'ionic-bonds',
      topic: 'การเรียกชื่อสารประกอบไอออนิก',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'truefalse',
      prompt: 'สารประกอบไอออนิกในสถานะของแข็งนำไฟฟ้าได้',
      correct: false,
      explanation: 'ในของแข็ง ไอออนอยู่กับที่จึงไม่นำไฟฟ้า แต่เมื่อหลอมเหลวหรือละลายน้ำ ไอออนเคลื่อนที่ได้จึงนำไฟฟ้า',
      anchor: 'ionic-bonds',
      topic: 'สมบัติของสารประกอบไอออนิก',
      difficulty: 1,
    },
    {
      id: 'q4',
      type: 'numerical',
      prompt: 'ใช้วัฏจักรบอร์น-ฮาเบอร์หาพลังงานแลตทิซของ NaCl เมื่อ การระเหิดของ Na = 108, ครึ่งหนึ่งของพลังงานพันธะ Cl₂ = 122, IE ของ Na = 496, EA ของ Cl = −349 และพลังงานการเกิด NaCl = −411 kJ/mol',
      answer: 788,
      unit: 'kJ/mol',
      tolerance: 0.001,
      check: { fn: 'bornHaberLatticeEnergy', args: { sublimation: 108, halfDissociation: 122, ionization: 496, electronAffinity: -349, formation: -411 } },
      explanation: 'U = (108 + 122 + 496 − 349) − (−411) = 377 + 411 = 788 kJ/mol',
      anchor: 'born-haber',
      topic: 'วัฏจักรบอร์น-ฮาเบอร์',
      difficulty: 2,
    },
    {
      id: 'q5',
      type: 'mcq',
      prompt: 'ผสมสารละลาย NaCl(aq) กับ AgNO₃(aq) แล้วได้ตะกอน AgCl(s) สมการไอออนิกสุทธิคือข้อใด',
      options: [
        { text: 'Ag⁺(aq) + Cl⁻(aq) → AgCl(s)', correct: true },
        { text: 'Na⁺(aq) + NO₃⁻(aq) → NaNO₃(aq)', whyWrong: 'Na⁺ และ NO₃⁻ ไม่ได้เปลี่ยนแปลง จึงถูกตัดออกจากสมการไอออนิกสุทธิ' },
        { text: 'NaCl(aq) + AgNO₃(aq) → AgCl(s) + NaNO₃(aq)', whyWrong: 'เป็นสมการเคมีทั้งสมการ ไม่ได้แยกเป็นไอออนและไม่ได้ตัดไอออนที่ไม่เปลี่ยนแปลง' },
        { text: 'Ag(s) + Cl₂(g) → AgCl(s)', whyWrong: 'ในสารละลายมี Ag⁺ และ Cl⁻ ไม่ใช่โลหะเงินกับแก๊สคลอรีน' },
      ],
      explanation: 'เฉพาะ Ag⁺ กับ Cl⁻ ที่รวมเป็นตะกอน AgCl ส่วน Na⁺ และ NO₃⁻ อยู่ในสารละลายเหมือนเดิม',
      anchor: 'ionic-equations',
      topic: 'สมการไอออนิกสุทธิ',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'numerical',
      prompt: 'ไอออน CO₃²⁻ มีเวเลนซ์อิเล็กตรอนทั้งหมดกี่ตัว',
      answer: 24,
      unit: 'ตัว',
      tolerance: 0.001,
      check: { fn: 'valenceElectrons', args: { formula: 'CO3^2-' } },
      explanation: 'C มี 4 และ O มีตัวละ 6 รวม 4 + 18 = 22 ประจุ −2 แปลว่ามีอิเล็กตรอนเพิ่ม 2 ตัว จึงเป็น 24',
      anchor: 'covalent-bonds',
      topic: 'โครงสร้างลิวอิส',
      difficulty: 1,
    },
    {
      id: 'q7',
      type: 'problem',
      prompt: 'ประมาณพลังงานของปฏิกิริยา 2H₂(g) + O₂(g) → 2H₂O(g) จากพลังงานพันธะ (H–H 436, O=O 498, O–H 467 kJ/mol)',
      given: ['H–H 436 kJ/mol', 'O=O 498 kJ/mol', 'O–H 467 kJ/mol'],
      steps: [
        { prompt: 'พลังงานที่ใช้สลายพันธะทั้งหมด', answer: 1370, unit: 'kJ', tolerance: 0.001, check: { fn: 'bondEnthalpy', args: { broken: 'H-H:2,O=O:1', formed: '' } } },
        { prompt: 'ΔH ของปฏิกิริยา', answer: -498, unit: 'kJ', tolerance: 0.001, check: { fn: 'bondEnthalpy', args: { broken: 'H-H:2,O=O:1', formed: 'O-H:4' } } },
      ],
      explanation: 'สลาย H–H 2 พันธะและ O=O 1 พันธะ: 2(436) + 498 = 1370 kJ เกิด O–H 4 พันธะ: 4(467) = 1868 kJ ΔH ≈ 1370 − 1868 = −498 kJ',
      anchor: 'bond-energy',
      topic: 'พลังงานพันธะ',
      difficulty: 2,
    },
    {
      id: 'q8',
      type: 'truefalse',
      prompt: 'พันธะสาม C≡C ยาวกว่าพันธะเดี่ยว C–C',
      correct: false,
      explanation: 'อันดับพันธะยิ่งสูง พันธะยิ่งสั้นและแข็งแรง C≡C ยาว 121 pm ส่วน C–C ยาว 154 pm',
      anchor: 'bond-energy',
      topic: 'ความยาวพันธะ',
      difficulty: 1,
    },
    {
      id: 'q9',
      type: 'mcq',
      prompt: 'โมเลกุล NH₃ มีรูปร่างแบบใด',
      options: [
        { text: 'พีระมิดฐานสามเหลี่ยม', correct: true },
        { text: 'สามเหลี่ยมแบนราบ', whyWrong: 'N มีคู่โดดเดี่ยว 1 คู่ กลุ่มอิเล็กตรอนจึงมี 4 กลุ่ม ไม่ใช่ 3' },
        { text: 'ทรงสี่หน้า', whyWrong: 'การจัดกลุ่มอิเล็กตรอนเป็นทรงสี่หน้า แต่รูปร่างโมเลกุลดูเฉพาะตำแหน่งอะตอม ซึ่งมี 3 อะตอมรอบ N' },
        { text: 'มุมงอ', whyWrong: 'มุมงอเกิดเมื่อมีอะตอมรอบอะตอมกลาง 2 อะตอม เช่น H₂O' },
      ],
      explanation: 'N มีพันธะ 3 พันธะและคู่โดดเดี่ยว 1 คู่ รวม 4 กลุ่ม จึงเป็นพีระมิดฐานสามเหลี่ยม มุมพันธะประมาณ 107°',
      anchor: 'molecular-shape',
      topic: 'รูปร่างโมเลกุล',
      difficulty: 1,
    },
    {
      id: 'q10',
      type: 'multi',
      prompt: 'โมเลกุลใดไม่มีขั้ว (เลือกได้หลายข้อ)',
      options: [
        { text: 'CO₂', correct: true },
        { text: 'CCl₄', correct: true },
        { text: 'BF₃', correct: true },
        { text: 'H₂O', whyWrong: 'เป็นมุมงอ ขั้วของพันธะ O–H ไม่หักล้างกัน' },
        { text: 'NH₃', whyWrong: 'เป็นพีระมิดฐานสามเหลี่ยม ขั้วของพันธะไม่หักล้างกัน' },
      ],
      explanation: 'CO₂ (เส้นตรง) CCl₄ (ทรงสี่หน้า) และ BF₃ (สามเหลี่ยมแบนราบ) มีรูปร่างสมมาตรและอะตอมรอบ ๆ เหมือนกัน ขั้วของพันธะจึงหักล้างกันหมด',
      anchor: 'polarity',
      topic: 'สภาพขั้วของโมเลกุล',
      difficulty: 2,
    },
    {
      id: 'q11',
      type: 'mcq',
      prompt: 'สารใดมีพันธะไฮโดรเจนระหว่างโมเลกุล',
      options: [
        { text: 'H₂O', correct: true },
        { text: 'CH₄', whyWrong: 'H ต่อกับ C ไม่ใช่ N, O หรือ F' },
        { text: 'CO₂', whyWrong: 'ไม่มี H ในโมเลกุล' },
        { text: 'Cl₂', whyWrong: 'ไม่มี H ในโมเลกุล และเป็นโมเลกุลไม่มีขั้ว' },
      ],
      explanation: 'พันธะไฮโดรเจนเกิดเมื่อ H ต่อกับ N, O หรือ F ใน H₂O อะตอม H ต่อกับ O จึงเกิดพันธะไฮโดรเจนกับโมเลกุลข้างเคียงได้',
      anchor: 'intermolecular',
      topic: 'แรงระหว่างโมเลกุล',
      difficulty: 1,
    },
    {
      id: 'q12',
      type: 'conceptual',
      prompt: 'เพชรและแกรไฟต์เป็นคาร์บอนเหมือนกัน อธิบายว่าทำไมแกรไฟต์นำไฟฟ้าได้แต่เพชรนำไฟฟ้าไม่ได้',
      keywords: ['พันธะ 4 พันธะ', 'อิเล็กตรอนเคลื่อนที่ได้', 'ชั้น'],
      sampleAnswer:
        'ในเพชร คาร์บอนแต่ละอะตอมใช้เวเลนซ์อิเล็กตรอนทั้ง 4 ตัวสร้างพันธะกับคาร์บอนอีก 4 อะตอม อิเล็กตรอนจึงอยู่ประจำในพันธะ เคลื่อนที่ไม่ได้ ส่วนในแกรไฟต์ คาร์บอนแต่ละอะตอมสร้างพันธะกับอีก 3 อะตอมเป็นชั้น อิเล็กตรอนที่เหลือเคลื่อนที่ได้ไปตามชั้น จึงนำไฟฟ้าได้',
      scored: false,
      explanation: 'การนำไฟฟ้าต้องมีอนุภาคที่มีประจุซึ่งเคลื่อนที่ได้ แกรไฟต์มีอิเล็กตรอนที่เคลื่อนที่ได้ในแต่ละชั้น',
      anchor: 'network-metallic',
      topic: 'สารโคเวเลนต์โครงร่างตาข่าย',
      difficulty: 2,
    },
  ],

  applications: [
    { title: 'ดินสอและสารหล่อลื่น', text: 'ชั้นของแกรไฟต์เลื่อนผ่านกันได้ จึงใช้ทำไส้ดินสอและใช้เป็นสารหล่อลื่นแบบแห้ง' },
    { title: 'น้ำแข็งลอยน้ำ', text: 'พันธะไฮโดรเจนทำให้น้ำแข็งมีความหนาแน่นน้อยกว่าน้ำ น้ำแข็งจึงลอย และพันธะไฮโดรเจนยังกำหนดรูปร่างของโปรตีนและกรดนิวคลีอิกด้วย' },
    { title: 'โลหะในชีวิตประจำวัน', text: 'โลหะตีเป็นแผ่น รีด และดึงเป็นเส้นลวดได้ และนำไฟฟ้าได้ดี จึงใช้ทำสายไฟและภาชนะ' },
  ],

  importance:
    'ชนิดของพันธะและแรงระหว่างโมเลกุลอธิบายสมบัติของสารเกือบทั้งหมด ตั้งแต่จุดเดือด การละลาย ไปจนถึงการนำไฟฟ้า และเป็นพื้นฐานของการคำนวณพลังงานของปฏิกิริยา สารละลาย และเคมีอินทรีย์ในบทต่อ ๆ ไป',

  funFacts: [
    'SF₆ ใช้เป็นฉนวนไฟฟ้า และใช้อัดในลูกเทนนิส',
    'แรงแผ่กระจายลอนดอนตั้งชื่อตาม Fritz London ซึ่งอธิบายแรงนี้ในปี 1930',
    'NaCl หลอมเหลวที่ประมาณ 800 °C เพราะต้องเอาชนะแรงดึงดูดระหว่างไอออนจำนวนมากพร้อมกัน',
  ],

  furtherReading: [
    { title: 'Molecular Shapes (CK-12, LibreTexts)', detail: 'ตารางรูปร่างโมเลกุลตามทฤษฎี VSEPR (ภาษาอังกฤษ)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.14%3A_Molecular_Shapes-_No_Lone_Pairs_on_Central_Atoms' },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.4 เล่ม 1', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 3 พันธะเคมี (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้ ม.4 ข้อ 9–21', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/27/', accessed: '2026-12-03', detail: 'หน้า flippingbook 27–31' },
    { kind: 'web', title: '8.1: Electron Dot Diagrams', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/08%3A_Ionic_and_Metallic_Bonding/8.01%3A_Electron_Dot_Diagrams', accessed: '2026-12-03' },
    { kind: 'web', title: '8.2: Octet Rule', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/08%3A_Ionic_and_Metallic_Bonding/8.02%3A_Octet_Rule', accessed: '2026-12-03' },
    { kind: 'web', title: '9.2: Lewis Electron Dot Diagrams', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/09%3A_Chemical_Bonds/9.02%3A_Lewis_Electron_Dot_Diagrams', accessed: '2026-12-03' },
    { kind: 'web', title: '8.6: Exceptions to the Octet Rule', publisher: 'Averill, General Chemistry: Principles, Patterns and Applications, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Book%3A_General_Chemistry%3A_Principles_Patterns_and_Applications_(Averill)/08%3A_Ionic_versus_Covalent_Bonding/8.06%3A_Exceptions_to_the_Octet_Rule', accessed: '2026-12-03' },
    { kind: 'web', title: '3.5: Ions and Ionic Compounds', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/03%3A_Atoms_Molecules_and_Ions/3.05%3A_Ions_and_Ionic_Compounds', accessed: '2026-12-03', detail: 'สูตร การเรียกชื่อ และไอออนกลุ่ม' },
    { kind: 'web', title: '9.3: Electron Transfer - Ionic Bonds', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/09%3A_Chemical_Bonds/9.03%3A_Electron_Transfer_-_Ionic_Bonds', accessed: '2026-12-03' },
    { kind: 'web', title: '8.9: Physical Properties of Ionic Compounds', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/08%3A_Ionic_and_Metallic_Bonding/8.09%3A_Physical_Properties_of_Ionic_Compounds', accessed: '2026-12-03' },
    { kind: 'web', title: '7.7.1: Lattice Energy (Born–Haber cycle for NaCl)', publisher: 'S. Contakes, Inorganic Chemistry, Chemistry LibreTexts (CC BY 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Inorganic_Chemistry/Inorganic_Chemistry_(LibreTexts)/07%3A_The_Crystalline_Solid_State/7.07%3A_Thermodynamics_of_Ionic_Crystal_Formation/7.7.01%3A_Lattice_Energy', accessed: '2026-12-03' },
    { kind: 'web', title: '4.4: Ionic Equations - A Closer Look', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/04%3A_Chemical_Reactions_and_Equations/4.04%3A_Ionic_Equations_-_A_Closer_Look', accessed: '2026-12-03' },
    { kind: 'web', title: '8.5: Drawing Lewis Structures', publisher: 'Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_Chemistry_-_The_Central_Science_(Brown_et_al.)/08%3A_Basic_Concepts_of_Chemical_Bonding/8.05%3A_Drawing_Lewis_Structures', accessed: '2026-12-03', detail: 'ขั้นตอนเขียนโครงสร้างลิวอิสและประจุฟอร์มัล' },
    { kind: 'web', title: '8.6: Resonance Structures', publisher: 'Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_Chemistry_-_The_Central_Science_(Brown_et_al.)/08%3A_Basic_Concepts_of_Chemical_Bonding/8.06%3A_Resonance_Structures', accessed: '2026-12-03' },
    { kind: 'web', title: '3.3: Molecules and Chemical Nomenclature', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/03%3A_Atoms_Molecules_and_Ions/3.03%3A_Molecules_and_Chemical_Nomenclature', accessed: '2026-12-03', detail: 'การเรียกชื่อสารโคเวเลนต์' },
    { kind: 'web', title: '8.8: Properties of Covalent Bonds', publisher: 'Averill, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Book%3A_General_Chemistry%3A_Principles_Patterns_and_Applications_(Averill)/08%3A_Ionic_versus_Covalent_Bonding/8.08%3A_Properties_of_Covalent_Bonds', accessed: '2026-12-03', detail: 'นิยามพลังงานพันธะและความสัมพันธ์ระหว่างอันดับ ความยาว และพลังงานพันธะ' },
    { kind: 'web', title: '6.8: Bond Enthalpy and Length', publisher: 'J. Moore, J. Zhou & E. Garand, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Under_Construction/Wisconsin_Chemistry_(Moore_Zhou_and_Garand)/06%3A_Appendix/6.08%3A_Bond_Enthalpy_and_Length', accessed: '2026-12-03', detail: 'ตารางพลังงานพันธะและความยาวพันธะที่ใช้ทั้งบท' },
    { kind: 'web', title: '9.14: Molecular Shapes - No Lone Pairs on Central Atoms', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.14%3A_Molecular_Shapes-_No_Lone_Pairs_on_Central_Atoms', accessed: '2026-12-03' },
    { kind: 'web', title: '9.15: Molecular Shapes - Lone Pair(s) on Central Atom', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.15%3A_Molecular_Shapes_-_Lone_Pair(s)_on_Central_Atom', accessed: '2026-12-03' },
    { kind: 'web', title: '9.2: VSEPR - Molecular Geometry', publisher: 'Averill, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Book%3A_General_Chemistry%3A_Principles_Patterns_and_Applications_(Averill)/09%3A_Molecular_Geometry_and_Covalent_Bonding_Models/9.02%3A_VSEPR_-_Molecular_Geometry', accessed: '2026-12-03' },
    { kind: 'web', title: '9.7: Molecular Shapes', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/09%3A_Chemical_Bonds/9.07%3A_Molecular_Shapes', accessed: '2026-12-03' },
    { kind: 'web', title: '8.4: Bond Polarity and Electronegativity', publisher: 'Brown et al. (map), Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Map%3A_Chemistry_-_The_Central_Science_(Brown_et_al.)/08%3A_Basic_Concepts_of_Chemical_Bonding/8.04%3A_Bond_Polarity_and_Electronegativity', accessed: '2026-12-03' },
    { kind: 'web', title: '9.5: Other Aspects of Covalent Bonds', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/09%3A_Chemical_Bonds/9.05%3A_Other_Aspects_of_Covalent_Bonds', accessed: '2026-12-03', detail: 'เกณฑ์ ΔEN ของ Ball (เสริม)' },
    { kind: 'web', title: '9.16: Bond Polarity', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.16%3A_Bond_Polarity', accessed: '2026-12-03', detail: 'เกณฑ์ ΔEN ของ CK-12 (เสริม)' },
    { kind: 'web', title: '6.2: Molecular Polarity', publisher: 'South Puget Sound CC Chem 121, Chemistry LibreTexts (CC BY-NC-SA 4.0)', url: 'https://chem.libretexts.org/Courses/South_Puget_Sound_Community_College/Chem_121%3A_Introduction_to_Chemistry/06%3A_Chapter_5B_-_Intermolecular_Forces_and_Molecular_Models/6.02%3A_Molecular_Polarity', accessed: '2026-12-03' },
    { kind: 'web', title: '11.2: Intermolecular forces', publisher: 'Averill, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/General_Chemistry/Book%3A_General_Chemistry%3A_Principles_Patterns_and_Applications_(Averill)/11%3A_Fluids/11.02%3A_Intermolecular_forces', accessed: '2026-12-03' },
    { kind: 'web', title: '9.18: Van der Waals Forces', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.18%3A_Van_der_Waals_Forces', accessed: '2026-12-03', detail: 'จุดเดือดของแฮโลเจน' },
    { kind: 'web', title: '9.19: Hydrogen Bonding', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.19%3A_Hydrogen_Bonding', accessed: '2026-12-03' },
    { kind: 'web', title: '9.20: Physical Properties and Intermolecular Forces', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/09%3A_Covalent_Bonding/9.20%3A_Physical_Properties_and_Intermolecular_Forces', accessed: '2026-12-03' },
    { kind: 'web', title: '10.2: Intermolecular Forces', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/10%3A_Solids_and_Liquids/10.02%3A_Intermolecular_Forces', accessed: '2026-12-03', detail: 'จุดเดือดของ H₂O และ H₂S' },
    { kind: 'web', title: '11.2: Definitions (like dissolves like)', publisher: 'D. W. Ball, Beginning Chemistry, Chemistry LibreTexts (CC BY-NC-SA 3.0)', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Beginning_Chemistry_(Ball)/11%3A_Solutions/11.02%3A_Definitions', accessed: '2026-12-03' },
    { kind: 'web', title: 'Hydrogen Bonding', publisher: 'J. Clark, Chemistry LibreTexts (CC BY-NC 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_(Physical_and_Theoretical_Chemistry)/Physical_Properties_of_Matter/Atomic_and_Molecular_Properties/Intermolecular_Forces/Hydrogen_Bonding/Hydrogen_Bonding', accessed: '2026-12-03', detail: 'จุดเดือดของเอทานอลกับเมทอกซีมีเทน' },
    { kind: 'web', title: 'Covalent Network Solids', publisher: 'J. Clark, Chemistry LibreTexts (CC BY-NC 4.0)', url: 'https://chem.libretexts.org/Bookshelves/Inorganic_Chemistry/Supplemental_Modules_and_Websites_(Inorganic_Chemistry)/Crystal_Lattices/Lattice_Basics/Covalent_Network_Solids', accessed: '2026-12-03', detail: 'เพชร แกรไฟต์ และ SiO₂' },
    { kind: 'web', title: '8.10: Metallic Bonding', publisher: 'CK-12, Introductory Chemistry, Chemistry LibreTexts', url: 'https://chem.libretexts.org/Bookshelves/Introductory_Chemistry/Introductory_Chemistry_(CK-12)/08%3A_Ionic_and_Metallic_Bonding/8.10%3A_Metallic_Bonding', accessed: '2026-12-03' },
  ],

  keywords: ['พันธะเคมี', 'พันธะไอออนิก', 'พันธะโคเวเลนต์', 'พันธะโลหะ', 'โครงสร้างลิวอิส', 'กฎออกเตต', 'บอร์น-ฮาเบอร์', 'พลังงานพันธะ', 'VSEPR', 'รูปร่างโมเลกุล', 'สภาพขั้ว', 'พันธะไฮโดรเจน', 'แรงแผ่กระจายลอนดอน', 'เรโซแนนซ์'],
};
