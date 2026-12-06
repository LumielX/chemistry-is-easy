import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 13 พอลิเมอร์
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch13.md (เข้าถึง 2026-12-06) และ DECISIONS D-028
 * ศัพท์ตามคู่มือ สสวท. วงเล็บศัพท์บัญญัติครั้งแรก · นับโมเลกุลเล็กต่อหน่วยซ้ำ ไม่คิดหมู่ปลายสาย
 * รหัสพลาสติก 1–7 และมวลโมเลกุลของสายเป็นเสริม ไม่ออกข้อสอบ
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm6-13',
  grade: 'm6',
  number: 13,
  slug: 'polymers',
  title: 'พอลิเมอร์',
  titleEn: 'Polymers',
  tagline: 'โมเลกุลเล็กต่อกันเป็นสายยาวได้อย่างไร และโครงสร้างของสายทำให้พลาสติกกับยางมีสมบัติต่างกันอย่างไร',
  strand: 'organic',
  estimatedMinutes: 200,
  difficulty: 3,
  objectives: [
    'ระบุประเภทของปฏิกิริยาการเกิดพอลิเมอร์จากโครงสร้างของมอนอเมอร์หรือพอลิเมอร์',
    'อธิบายความสัมพันธ์ระหว่างโครงสร้างกับสมบัติของพอลิเมอร์ รวมทั้งการนำไปใช้ประโยชน์',
    'ทดสอบและระบุประเภทของพลาสติกและผลิตภัณฑ์ยาง รวมทั้งการนำไปใช้ประโยชน์',
    'อธิบายผลของการปรับเปลี่ยนโครงสร้างและการสังเคราะห์พอลิเมอร์ที่มีต่อสมบัติของพอลิเมอร์',
    'สืบค้นและนำเสนอผลกระทบจากการใช้และการกำจัดผลิตภัณฑ์พอลิเมอร์ และแนวทางแก้ไข',
  ],
  prerequisites: ['m6-12'],
  learn: [
    {
      kind: 'lead',
      text: 'ถุงพลาสติก ขวดน้ำ เส้นใยเสื้อผ้า ยางรถยนต์ แป้งในข้าว และโปรตีนในร่างกาย ล้วนเป็นพอลิเมอร์ คือโมเลกุลขนาดใหญ่ที่เกิดจากโมเลกุลเล็กจำนวนมากต่อกันเป็นสายยาว บทนี้ดูว่ามอนอเมอร์ต่อกันได้กี่แบบ โครงสร้างของสายทำให้สมบัติต่างกันอย่างไร และเราจะจัดการขยะพอลิเมอร์อย่างไร',
    },

    { kind: 'heading', id: 'polymers', text: 'พอลิเมอร์และมอนอเมอร์' },
    {
      kind: 'definition',
      term: 'พอลิเมอร์',
      text: 'สารโมเลกุลใหญ่ที่เกิดจากหน่วยย่อยที่เรียกว่ามอนอเมอร์จำนวนมากต่อกันด้วยพันธะโคเวเลนต์ ส่วนที่ซ้ำกันไปตลอดสายเรียกว่าหน่วยซ้ำ',
    },
    {
      kind: 'list',
      items: [
        '**พอลิเมอร์ธรรมชาติ:** แป้งและเซลลูโลส (หน่วยซ้ำ C₆H₁₀O₅ มาจากกลูโคส) โปรตีน (มาจากกรดอะมิโน) และยางธรรมชาติ',
        '**พอลิเมอร์สังเคราะห์:** พลาสติก เช่น PE, PVC, PET และเส้นใย เช่น ไนลอน',
        'สายพอลิเอทีนหนึ่งสายเกิดจากเอทีนประมาณ 2,000 ถึง 20,000 โมเลกุล (Chemguide) และสายโปรตีนมีกรดอะมิโน 50 ถึง 2,000 หน่วย',
      ],
    },

    { kind: 'heading', id: 'addition', text: 'ปฏิกิริยาแบบเติม' },
    {
      kind: 'text',
      text: 'ปฏิกิริยาแบบเติม (ศัพท์บัญญัติ: การเกิดพอลิเมอร์แบบเติม) เกิดกับมอนอเมอร์ที่มีพันธะคู่ C=C พันธะหนึ่งในพันธะคู่แตกออกแล้วไปต่อกับมอนอเมอร์ตัวถัดไป ไม่มีโมเลกุลใดหลุดออก หน่วยซ้ำจึงมีอะตอมชนิดและจำนวนเท่ากับมอนอเมอร์',
    },
    {
      kind: 'equation',
      id: 'polyethene',
      caption: 'เอทีนต่อกันเป็นพอลิเอทีน (PE)',
      equation: { kind: 'polymer', monomers: [{ formula: 'C2H4', display: 'CH2=CH2' }], repeatUnit: { formula: 'C2H4', display: 'CH2-CH2' }, arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'pvc',
      caption: 'chloroethene (ไวนิลคลอไรด์) ต่อกันเป็น PVC',
      equation: { kind: 'polymer', monomers: [{ formula: 'C2H3Cl', display: 'CH2=CHCl' }], repeatUnit: { formula: 'C2H3Cl', display: 'CH2-CHCl' }, arrow: 'forward' },
    },
    {
      kind: 'table',
      caption: 'พอลิเมอร์แบบเติมที่พบบ่อย',
      headers: ['พอลิเมอร์', 'มอนอเมอร์', 'การใช้งาน'],
      rows: [
        ['PE (LDPE, HDPE)', 'CH₂=CH₂ ethene', 'ถุง แผ่นฟิล์ม ขวดนม ท่อ'],
        ['PP', 'CH₂=CHCH₃ propene', 'ลัง เชือก'],
        ['PVC', 'CH₂=CHCl chloroethene', 'รางน้ำ กรอบหน้าต่าง ฉนวนหุ้มสายไฟ พื้น'],
        ['PS (พอลิสไตรีน)', 'CH₂=CHC₆H₅ styrene', 'บรรจุภัณฑ์ ภาชนะ ช้อนส้อม (ทั้งแบบแข็งและแบบโฟม)'],
        ['PTFE', 'CF₂=CF₂ tetrafluoroethene', 'ผิวเคลือบกันติด ตลับลูกปืน (ทนสารเคมี แรงเสียดทานต่ำ)'],
      ],
    },

    { kind: 'heading', id: 'condensation', text: 'ปฏิกิริยาแบบควบแน่น' },
    {
      kind: 'text',
      text: 'ปฏิกิริยาแบบควบแน่น (ศัพท์บัญญัติ: การเกิดพอลิเมอร์แบบควบแน่น) เกิดกับมอนอเมอร์ที่มีหมู่ฟังก์ชันที่ปลายทั้งสองข้าง เมื่อหมู่ของโมเลกุลหนึ่งทำปฏิกิริยากับหมู่ของอีกโมเลกุลหนึ่งจะมีโมเลกุลเล็ก เช่น น้ำ หลุดออกทุกครั้งที่เกิดพันธะใหม่ ปฏิกิริยาเหล่านี้เป็นปฏิกิริยาเดียวกับการเกิดเอไมด์และเอสเทอร์ในบทที่ 12',
    },
    {
      kind: 'list',
      items: [
        '**พอลิเอไมด์:** กรดที่มี –COOH สองหมู่ + เอมีนที่มี –NH₂ สองหมู่ ได้พันธะเอไมด์ –CO–NH– เช่น ไนลอน-6,6 และ Kevlar',
        '**พอลิเอสเตอร์:** กรดที่มี –COOH สองหมู่ + แอลกอฮอล์ที่มี –OH สองหมู่ ได้พันธะเอสเทอร์ –CO–O– เช่น PET',
        '**ใช้แอซิดคลอไรด์แทนกรด:** ถ้าใช้ –COCl แทน –COOH โมเลกุลที่หลุดออกเป็น HCl แทนน้ำ',
        '**โปรตีน:** กรดอะมิโนมีทั้ง –NH₂ และ –COOH ในโมเลกุลเดียว จึงต่อกันเองด้วยพันธะเพปไทด์ และเสียน้ำทุกครั้งที่ต่อ',
        '**แป้งและเซลลูโลส:** เกิดจากกลูโคสหลายโมเลกุลต่อกันแบบควบแน่นและเสียน้ำ หน่วยซ้ำ C₆H₁₀O₅ จึงน้อยกว่ากลูโคส (C₆H₁₂O₆) อยู่ H₂O หนึ่งโมเลกุล',
      ],
    },
    {
      kind: 'equation',
      id: 'nylon-66',
      caption: 'ไนลอน-6,6 จากกรดเฮกเซนไดโออิกและเฮกเซน-1,6-ไดแอมีน (นับต่อหน่วยซ้ำ)',
      equation: {
        kind: 'polymer',
        monomers: [
          { formula: 'C6H10O4', display: 'HOOC(CH2)4COOH' },
          { formula: 'C6H16N2', display: 'H2N(CH2)6NH2' },
        ],
        repeatUnit: { formula: 'C12H22N2O2', display: 'CO(CH2)4CO-NH(CH2)6NH' },
        byproduct: { formula: 'H2O', coef: 2 },
        arrow: 'forward',
      },
    },
    {
      kind: 'equation',
      id: 'pet',
      caption: 'PET จาก benzene-1,4-dicarboxylic acid และ ethane-1,2-diol (นับต่อหน่วยซ้ำ)',
      equation: {
        kind: 'polymer',
        monomers: [
          { formula: 'C8H6O4', display: 'HOOCC6H4COOH' },
          { formula: 'C2H6O2', display: 'HOCH2CH2OH' },
        ],
        repeatUnit: { formula: 'C10H8O4', display: 'COC6H4CO-OCH2CH2O' },
        byproduct: { formula: 'H2O', coef: 2 },
        arrow: 'forward',
      },
    },
    {
      kind: 'callout',
      variant: 'insight',
      title: 'ข้อตกลงในการนับโมเลกุลเล็ก',
      text: 'บทนี้นับต่อหน่วยซ้ำและไม่คิดหมู่ปลายสาย หน่วยซ้ำของไนลอน-6,6 มีมอนอเมอร์สองชนิดและมีพันธะเอไมด์ใหม่ 2 พันธะ จึงเสียน้ำ 2 โมเลกุลต่อหน่วยซ้ำ หรือ 2n โมเลกุลต่อ n หน่วยซ้ำ ถ้ามอนอเมอร์ชนิดเดียวมีทั้งสองหมู่ เช่น กรดอะมิโน จะเสีย 1 โมเลกุลต่อหน่วยซ้ำ',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'สายจริงมีหมู่ปลาย',
      text: 'สายจริงมีปลายสองข้างที่ยังเป็นหมู่ –COOH หรือ –NH₂ อยู่ ถ้านับละเอียดถึงปลายสาย มอนอเมอร์อย่างละ n โมเลกุลจะเสียน้ำ (2n − 1) โมเลกุล (Wikipedia "Nylon 66") เมื่อ n มีค่าหลายพัน ผลต่างนี้น้อยมาก ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'simulator',
      simulatorId: 'polymerization',
      note: 'เลือกมอนอเมอร์หนึ่งหรือสองชนิด แล้วดูว่าต่อกันแบบใด หน่วยซ้ำเป็นอย่างไร และมีโมเลกุลเล็กหลุดออกกี่โมเลกุล',
    },

    { kind: 'heading', id: 'structure', text: 'โครงสร้างและสมบัติ' },
    {
      kind: 'text',
      text: 'สายพอลิเมอร์อาจเป็นแบบเส้น แบบกิ่ง (ศัพท์บัญญัติ: พอลิเมอร์โซ่กิ่ง) หรือแบบร่างแห (พอลิเมอร์ร่างแห) ขึ้นกับมอนอเมอร์และภาวะของปฏิกิริยา โครงสร้างกำหนดจุดหลอมเหลว ความหนาแน่น ความเปราะ ความเหนียว และความยืดหยุ่น',
    },
    {
      kind: 'compare',
      title: 'LDPE กับ HDPE (มอนอเมอร์เดียวกัน)',
      left: { title: 'LDPE (พอลิเอทีนความหนาแน่นต่ำ)', items: ['ผลิตที่ประมาณ 200 °C ความดันประมาณ 2,000 atm', 'มีกิ่งมาก สายเรียงชิดกันไม่ได้ แรงระหว่างสายอ่อน', 'ความหนาแน่นประมาณ 0.92 g/cm³', 'แข็งแรงน้อยกว่า ใช้ทำถุงและแผ่นฟิล์ม'] },
      right: { title: 'HDPE (พอลิเอทีนความหนาแน่นสูง)', items: ['ผลิตที่ประมาณ 60 °C ความดันไม่กี่ atm ใช้ตัวเร่งปฏิกิริยา', 'มีกิ่งน้อยมาก สายเรียงชิดกัน', 'ความหนาแน่นประมาณ 0.95 g/cm³', 'แข็งแรงกว่า ใช้ทำขวดนม กะละมัง ท่อ'] },
    },
    {
      kind: 'table',
      caption: 'พอลิเมอร์เทอร์มอพลาสติกกับพอลิเมอร์เทอร์มอเซต',
      headers: ['', 'พอลิเมอร์เทอร์มอพลาสติก', 'พอลิเมอร์เทอร์มอเซต (ศัพท์บัญญัติ: พอลิเมอร์ประเภทเทอร์มอเซต)'],
      rows: [
        ['โครงสร้าง', 'แบบเส้นหรือแบบกิ่ง สายยึดกันด้วยแรงระหว่างโมเลกุล', 'แบบร่างแห สายเชื่อมกันด้วยพันธะโคเวเลนต์'],
        ['เมื่อได้รับความร้อน', 'อ่อนตัว และขึ้นรูปใหม่ได้หลายครั้ง', 'ไม่อ่อนตัว ขึ้นรูปใหม่ไม่ได้ ถ้าร้อนมากจะสลายตัวหรือไหม้'],
        ['ตัวอย่าง', 'PE, PP, PVC, PS, PET', 'ผลิตภัณฑ์ยางที่ผ่านวัลคาไนเซชัน'],
      ],
    },

    { kind: 'heading', id: 'modification', text: 'การปรับปรุงสมบัติของพอลิเมอร์' },
    {
      kind: 'definition',
      term: 'วัลคาไนเซชัน',
      text: 'การให้ความร้อนยางกับกำมะถัน กำมะถันสร้างพันธะเชื่อมระหว่างสายยาง (พันธะเชื่อมขวาง) ยางจึงแข็งแรงและทนทานขึ้น และกลายเป็นพอลิเมอร์เทอร์มอเซต ยางที่ได้เรียกตามศัพท์บัญญัติว่ายางสุก',
    },
    {
      kind: 'text',
      text: 'ยางธรรมชาติเป็นพอลิไอโซพรีนแบบ cis-1,4 หน่วยซ้ำตรงกับไอโซพรีน (2-methylbuta-1,3-diene, C₅H₈) ซึ่งยังมีพันธะคู่อยู่ในสาย กำมะถันจะเชื่อมสายที่ตำแหน่งข้างพันธะคู่เหล่านี้ ยางที่ยังไม่ผ่านวัลคาไนเซชันเป็นเทอร์มอพลาสติก แต่เมื่อผ่านวัลคาไนเซชันแล้วจะเป็นเทอร์มอเซต',
    },
    {
      kind: 'definition',
      term: 'โคพอลิเมอร์ (ศัพท์บัญญัติ: พอลิเมอร์ร่วม)',
      text: 'พอลิเมอร์ที่เกิดจากมอนอเมอร์มากกว่าหนึ่งชนิด การเลือกชนิดและสัดส่วนของมอนอเมอร์ทำให้ได้สมบัติตามต้องการ เช่น ยาง SBR จากสไตรีนกับบิวทา-1,3-ไดอีน ซึ่งใช้ทำยางรถยนต์ประมาณครึ่งหนึ่ง ยิ่งมีสไตรีนมาก ยางยิ่งแข็ง',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ชนิดของโคพอลิเมอร์',
      text: 'ถ้าใช้มอนอเมอร์ A และ B: แบบสลับ (–A–B–A–B–) แบบสุ่ม แบบกลุ่ม (สาย A ยาวต่อกับสาย B ยาว) และแบบต่อกิ่ง (สายหลักเป็น A มีกิ่งเป็น B) ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'definition',
      term: 'พอลิเมอร์นำไฟฟ้า',
      text: 'พอลิเมอร์ที่มีพันธะเดี่ยวสลับพันธะคู่ตลอดสาย และผ่านการเจือสาร (doping) คือดึงอิเล็กตรอนออกหรือเติมอิเล็กตรอนเข้าไป เช่น พอลิแอซีทิลีนที่ทำปฏิกิริยากับไอระเหยของไอโอดีน นำไฟฟ้าได้ใกล้เคียงโลหะ',
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'รางวัลโนเบลสาขาเคมี ปี 2000',
      text: 'Alan J. Heeger, Alan G. MacDiarmid และ Hideki Shirakawa ได้รับรางวัลจากการค้นพบและพัฒนาพอลิเมอร์นำไฟฟ้า งานนี้นำไปสู่ฟิล์มกันไฟฟ้าสถิต หน้าต่างอัจฉริยะ LED และเซลล์สุริยะ',
    },

    { kind: 'heading', id: 'testing', text: 'การทดสอบและระบุประเภทพลาสติก' },
    {
      kind: 'text',
      text: 'พลาสติกต่างชนิดมีความหนาแน่นต่างกัน จึงแยกได้ด้วยการลอยหรือจมในของเหลวที่มีความหนาแน่นต่าง ๆ เช่น น้ำ น้ำเกลือ และสารละลายแอลกอฮอล์ PE มีความหนาแน่นประมาณ 0.92–0.95 g/cm³ จึงลอยน้ำ ส่วน PET (1.38 g/cm³) และ PVC (1.4 g/cm³) จมน้ำ การทดสอบการเปลี่ยนแปลงเมื่อได้รับความร้อนบอกได้ว่าเป็นเทอร์มอพลาสติกหรือเทอร์มอเซต',
    },
    {
      kind: 'table',
      caption: 'รหัสพลาสติก (เสริม ไม่ออกข้อสอบ)',
      headers: ['รหัส', 'ชื่อย่อ', 'พอลิเมอร์', 'ตัวอย่าง'],
      rows: [
        ['1', 'PET', 'polyethylene terephthalate', 'ขวดน้ำอัดลม ขวดน้ำมันพืช'],
        ['2', 'HDPE', 'high-density polyethylene', 'ขวดนม ขวดน้ำยาซักผ้า'],
        ['3', 'PVC', 'polyvinyl chloride', 'แผงบรรจุยา ฟิล์มหด'],
        ['4', 'LDPE', 'low-density polyethylene', 'ถุงผักและขนมปัง ขวดบีบ'],
        ['5', 'PP', 'polypropylene', 'หลอด ถ้วยโยเกิร์ต กล่องอาหาร'],
        ['6', 'PS', 'polystyrene', 'โฟมกันกระแทก ถ้วย ถาดใส่เนื้อ'],
        ['7', 'อื่น ๆ', 'พลาสติกอื่นหรือหลายชนิดผสม', 'ภาชนะอาหารบางชนิด'],
      ],
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'มีรหัสไม่ได้แปลว่ารีไซเคิลได้',
      text: 'รหัสบอกเพียงว่าผลิตภัณฑ์ทำจากพลาสติกชนิดใด ไม่ได้รับรองว่าจะนำไปรีไซเคิลได้',
    },

    { kind: 'heading', id: 'experiments', text: 'การทดลอง' },
    {
      kind: 'steps',
      title: 'ดึงเส้นไนลอนจากรอยต่อของของเหลว (ครูสาธิต)',
      steps: [
        { title: 'เตรียม', text: 'ละลาย 1,6-diaminohexane 2.2 g ในน้ำ 50 cm³ และ decanedioyl dichloride 1.5 g ในไซโคลเฮกเซน 50 cm³' },
        { title: 'เท', text: 'เทสารละลายในน้ำ 5 cm³ ลงบีกเกอร์ แล้วค่อย ๆ เทสารละลายในไซโคลเฮกเซน 5 cm³ ให้ลอยเป็นชั้นด้านบน จะเกิดฟิล์มสีเทาที่รอยต่อ' },
        { title: 'ดึง', text: 'ใช้ปากคีบดึงฟิล์มขึ้นอย่างสม่ำเสมอ ได้เส้นไนลอน (ชนิด 6,10) ที่ยาวต่อเนื่อง' },
      ],
    },
    {
      kind: 'safety',
      hazards: ['GHS05', 'GHS02', 'GHS07'],
      title: 'การดึงเส้นไนลอน',
      text: 'ไดแอมีนเป็นอันตรายและกัดกร่อน แอซิดคลอไรด์ทำให้ผิวหนังไหม้และตาเสียหายรุนแรง ไซโคลเฮกเซนไวไฟมาก ทำในห้องที่อากาศถ่ายเท ห่างจากเปลวไฟ สวมแว่นตานิรภัยและถุงมือ เพราะเส้นไนลอนยังเปื้อนมอนอเมอร์ ห้ามเทชั้นไซโคลเฮกเซนลงท่อ ให้เก็บในขวดของเสียไฮโดรคาร์บอน',
    },
    {
      kind: 'list',
      items: [
        '**สไลม์ (การเชื่อมขวาง):** ผสมสารละลายพอลิไวนิลแอลกอฮอล์ 4% กับสารละลายบอแรกซ์ 4% บอเรตเชื่อมสายพอลิเมอร์เข้าด้วยกันแบบหลวม ๆ ยิ่งใส่บอแรกซ์มาก การเชื่อมขวางยิ่งมาก สวมแว่นตานิรภัยเพราะบอแรกซ์ระคายเคืองตา ล้างมือหลังทำ และทิ้งในถังขยะ ไม่เทลงท่อ',
        '**แยกพลาสติกด้วยการลอยและจม:** ตัดพลาสติกชิ้นเล็ก ๆ จากรหัสต่าง ๆ ใส่ลงในน้ำ น้ำเกลือ และสารละลายแอลกอฮอล์ แล้วบันทึกว่าชิ้นใดลอยหรือจม สวมแว่นตานิรภัย',
      ],
    },

    { kind: 'heading', id: 'waste', text: 'ขยะพอลิเมอร์และแนวทางแก้ไข' },
    {
      kind: 'list',
      items: [
        'ปี 2019 โลกมีขยะพลาสติก 353 ล้านตัน รีไซเคิลได้เพียง 9% เผา 19% ฝังกลบ 50% และอีก 22% หลุดออกจากระบบจัดการ เช่น ทิ้งหรือเผากลางแจ้ง (OECD)',
        'ขยะพลาสติกเกือบสองในสามมาจากผลิตภัณฑ์ที่ใช้ไม่ถึง 5 ปี เช่น บรรจุภัณฑ์ (40%)',
        '**ไมโครพลาสติก:** พอลิเมอร์สังเคราะห์ที่มีขนาดเล็กกว่า 5 mm เกิดจากเม็ดพลาสติก เส้นใยสังเคราะห์ เส้นจราจร และการสึกของยางล้อ',
        'ทุกปีมีขยะพลาสติก 19–23 ล้านตันถูกทิ้งลงแหล่งน้ำ (UNEP)',
      ],
    },
    {
      kind: 'compare',
      title: 'วิธีจัดการขยะพลาสติก',
      left: { title: 'รีไซเคิลเชิงกล', items: ['หลอมแล้วขึ้นรูปใหม่ ต้องคัดแยกตามชนิดพลาสติกและสี', 'ใช้ได้กับเทอร์มอพลาสติก สายพอลิเมอร์เสื่อมลงทุกรอบ', 'ส่วนใหญ่กลายเป็นของคุณภาพต่ำลง เช่น ขวด PET เป็นเส้นใยผ้า'] },
      right: { title: 'รีไซเคิลเชิงเคมีและอื่น ๆ', items: ['แยกพอลิเมอร์กลับเป็นสารตั้งต้น ใช้พลังงานและต้นทุนสูงกว่า', 'เผาเพื่อนำพลังงานกลับมาใช้', 'เทอร์มอเซตบดเป็นเศษแล้วอัดเป็นวัสดุผสม'] },
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'PLA พลาสติกจากพืช',
      text: 'PLA เป็นพอลิเอสเตอร์เทอร์มอพลาสติกที่ผลิตจากกรดแล็กติก (2-hydroxypropanoic acid) ซึ่งได้จากวัตถุดิบหมุนเวียน กรดแล็กติกมีทั้ง –OH และ –COOH จึงต่อกันเองแบบควบแน่นและเสียน้ำ PLA ย่อยสลายทางชีวภาพได้หรือคงทนได้ ขึ้นกับวิธีผลิต ส่วนนี้ไม่ออกข้อสอบ',
    },
  ],

  formulas: [
    {
      id: 'byproduct-count',
      name: 'จำนวนโมเลกุลเล็กที่หลุดออกในปฏิกิริยาแบบควบแน่น',
      latex: '\\text{มอนอเมอร์สองชนิด: } 2n \\qquad \\text{มอนอเมอร์ชนิดเดียวที่มีสองหมู่: } n',
      variables: [{ symbol: 'n', meaning: 'จำนวนหน่วยซ้ำในสาย', unit: '(ไม่มีหน่วย)' }],
      conditions: ['นับต่อหน่วยซ้ำโดยไม่คิดหมู่ปลายสาย', 'ปฏิกิริยาแบบเติมไม่มีโมเลกุลเล็กหลุดออก'],
    },
    {
      id: 'chain-mass',
      name: 'มวลโมเลกุลของสายพอลิเมอร์ (เสริม)',
      latex: 'M \\approx n \\times M_{\\text{หน่วยซ้ำ}}',
      variables: [
        { symbol: 'n', meaning: 'จำนวนหน่วยซ้ำ', unit: '(ไม่มีหน่วย)' },
        { symbol: 'M_{\\text{หน่วยซ้ำ}}', meaning: 'มวลโมเลกุลของหน่วยซ้ำ', unit: 'g/mol' },
      ],
      conditions: ['ไม่คิดหมู่ปลายสาย', 'แบบเติม: มวลของหน่วยซ้ำเท่ากับมวลของมอนอเมอร์', 'ส่วนนี้ไม่ออกข้อสอบ'],
    },
  ],

  simulators: ['polymerization'],

  practice: [
    {
      id: 'p1',
      prompt: 'มอนอเมอร์ CH₂=CHCH₃ ต่อกันเป็นพอลิเมอร์แบบใด และหน่วยซ้ำเป็นอย่างไร',
      solution: [
        { label: 'ดูหมู่ฟังก์ชัน', detail: 'มีพันธะคู่ C=C จึงเป็นปฏิกิริยาแบบเติม ไม่มีโมเลกุลใดหลุดออก' },
        { label: 'หน่วยซ้ำ', detail: 'พันธะคู่เปิดออกเป็นพันธะเดี่ยว ได้ –CH₂–CH(CH₃)– สูตร C₃H₆ เท่ากับมอนอเมอร์' },
      ],
      answer: 'แบบเติม ได้พอลิโพรพีน (PP) หน่วยซ้ำ –CH₂–CH(CH₃)–',
      difficulty: 1,
    },
    {
      id: 'p2',
      prompt: 'PET 1 สายมี 500 หน่วยซ้ำ เกิดจาก benzene-1,4-dicarboxylic acid กับ ethane-1,2-diol มีน้ำหลุดออกกี่โมเลกุล (นับต่อหน่วยซ้ำ)',
      solution: [
        { label: 'ต่อหน่วยซ้ำ', detail: 'หน่วยซ้ำมีมอนอเมอร์สองชนิดและพันธะเอสเทอร์ใหม่ 2 พันธะ จึงเสียน้ำ 2 โมเลกุล' },
        { label: 'ทั้งสาย', latex: '2n = 2 \\times 500 = 1000' },
      ],
      answer: '1,000 โมเลกุล',
      difficulty: 2,
    },
    {
      id: 'p3',
      prompt: 'เพราะเหตุใดถุงพลาสติก PE จึงนำมาหลอมขึ้นรูปใหม่ได้ แต่ยางรถยนต์หลอมขึ้นรูปใหม่ไม่ได้',
      solution: [
        { label: 'PE', detail: 'เป็นแบบเส้นหรือแบบกิ่ง สายยึดกันด้วยแรงระหว่างโมเลกุล เมื่อร้อนจะอ่อนตัว (เทอร์มอพลาสติก)' },
        { label: 'ยางรถยนต์', detail: 'ผ่านวัลคาไนเซชัน มีกำมะถันเชื่อมระหว่างสายเป็นร่างแหด้วยพันธะโคเวเลนต์ เมื่อร้อนไม่อ่อนตัว (เทอร์มอเซต)' },
      ],
      answer: 'PE เป็นเทอร์มอพลาสติก ส่วนยางรถยนต์เป็นเทอร์มอเซตที่มีพันธะเชื่อมขวาง',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'ถ้าใช้เฮกเซนไดออยล์ไดคลอไรด์ (ClOC(CH₂)₄COCl) แทนกรดเฮกเซนไดโออิกในการทำไนลอน-6,6 จะเปลี่ยนอะไรบ้าง',
      solution: [{ label: 'หมู่ที่ทำปฏิกิริยา', detail: '–COCl ทำปฏิกิริยากับ –NH₂ ได้พันธะเอไมด์เหมือนเดิม แต่โมเลกุลที่หลุดออกเป็น HCl แทนน้ำ' }],
      answer: 'หน่วยซ้ำเหมือนเดิม (C₁₂H₂₂N₂O₂) แต่เสีย HCl แทน H₂O',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'มอนอเมอร์ใดต่อกันด้วยปฏิกิริยาแบบเติม',
      options: [
        { text: 'CH₂=CHCl', correct: true },
        { text: 'HOOC(CH₂)₄COOH', whyWrong: 'ไม่มีพันธะคู่ C=C มีหมู่ –COOH สองหมู่ จึงต่อแบบควบแน่นกับไดแอมีนหรือไดออล' },
        { text: 'H₂NCH₂COOH', whyWrong: 'กรดอะมิโนต่อกันเองแบบควบแน่นและเสียน้ำ' },
        { text: 'HOCH₂CH₂OH', whyWrong: 'ไม่มีพันธะคู่ C=C มีหมู่ –OH สองหมู่ ใช้ทำพอลิเอสเตอร์แบบควบแน่น' },
      ],
      explanation: 'มอนอเมอร์ที่มีพันธะคู่ C=C ต่อกันแบบเติม CH₂=CHCl ได้ PVC',
      anchor: 'addition',
      topic: 'ประเภทของปฏิกิริยา',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'mcq',
      prompt: 'ไนลอน-6,6 เกิดจากปฏิกิริยาแบบใด และมีสารใดหลุดออกเมื่อใช้กรดเฮกเซนไดโออิก',
      options: [
        { text: 'แบบควบแน่น เสียน้ำ', correct: true },
        { text: 'แบบเติม ไม่มีสารหลุดออก', whyWrong: 'มอนอเมอร์ทั้งสองไม่มีพันธะคู่ C=C ให้เปิดออก' },
        { text: 'แบบควบแน่น เสีย HCl', whyWrong: 'เสีย HCl เมื่อใช้แอซิดคลอไรด์ (–COCl) แทนกรด' },
        { text: 'แบบเติม เสียน้ำ', whyWrong: 'ปฏิกิริยาแบบเติมไม่มีโมเลกุลใดหลุดออก' },
      ],
      explanation: '–COOH ทำปฏิกิริยากับ –NH₂ ได้พันธะเอไมด์และเสียน้ำทุกครั้งที่ต่อ จึงเป็นปฏิกิริยาแบบควบแน่น',
      anchor: 'condensation',
      topic: 'ประเภทของปฏิกิริยา',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'numerical',
      prompt: 'ไนลอน-6,6 สายหนึ่งมี 50 หน่วยซ้ำ เกิดจากกรดเฮกเซนไดโออิกกับเฮกเซน-1,6-ไดแอมีน ถ้านับต่อหน่วยซ้ำโดยไม่คิดหมู่ปลาย มีน้ำหลุดออกกี่โมเลกุล',
      answer: 100,
      unit: 'โมเลกุล',
      tolerance: 0.001,
      check: { fn: 'byproductCount', args: { monomers: 'hexanedioic-acid+hexane-1,6-diamine', n: 50 } },
      explanation: 'หน่วยซ้ำหนึ่งมีพันธะเอไมด์ใหม่ 2 พันธะ เสียน้ำ 2 โมเลกุล ทั้งสายจึงเสีย 2 × 50 = 100 โมเลกุล',
      anchor: 'condensation',
      topic: 'ปฏิกิริยาแบบควบแน่น',
      difficulty: 2,
    },
    {
      id: 'q4',
      type: 'truefalse',
      prompt: 'พอลิเมอร์เทอร์มอเซตนำมาหลอมแล้วขึ้นรูปใหม่ได้หลายครั้ง',
      correct: false,
      explanation: 'เทอร์มอเซตมีโครงสร้างแบบร่างแหที่สายเชื่อมกันด้วยพันธะโคเวเลนต์ เมื่อร้อนจึงไม่อ่อนตัวและขึ้นรูปใหม่ไม่ได้ ที่ขึ้นรูปใหม่ได้คือเทอร์มอพลาสติก',
      anchor: 'structure',
      topic: 'เทอร์มอพลาสติกและเทอร์มอเซต',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'multi',
      prompt: 'ข้อใดถูกต้องเกี่ยวกับวัลคาไนเซชัน (เลือกได้หลายข้อ ต้องเลือกให้ครบ)',
      options: [
        { text: 'ให้ความร้อนยางกับกำมะถัน', correct: true },
        { text: 'เกิดพันธะเชื่อมระหว่างสายยาง', correct: true },
        { text: 'ยางที่ได้แข็งแรงและทนทานขึ้น', correct: true },
        { text: 'ยางที่ได้เป็นเทอร์มอพลาสติกที่หลอมใหม่ได้', whyWrong: 'การเชื่อมขวางทำให้ยางเป็นเทอร์มอเซต' },
        { text: 'ทำให้สายยางขาดเป็นมอนอเมอร์', whyWrong: 'วัลคาไนเซชันเชื่อมสายเข้าด้วยกัน ไม่ได้ทำให้สายขาด' },
      ],
      explanation: 'กำมะถันเชื่อมสายยางเข้าด้วยกันเป็นร่างแห ยางจึงแข็งแรง ทนทาน และกลายเป็นเทอร์มอเซต',
      anchor: 'modification',
      topic: 'วัลคาไนเซชัน',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'mcq',
      prompt: 'LDPE มีความหนาแน่นต่ำกว่า HDPE เพราะเหตุใด',
      options: [
        { text: 'LDPE มีกิ่งมาก สายจึงเรียงชิดกันไม่ได้', correct: true },
        { text: 'LDPE ทำจากมอนอเมอร์คนละชนิดกับ HDPE', whyWrong: 'ทั้งสองทำจากเอทีน ต่างกันที่การแตกกิ่ง' },
        { text: 'LDPE มีพันธะเชื่อมขวางระหว่างสาย', whyWrong: 'LDPE เป็นเทอร์มอพลาสติก ไม่มีพันธะเชื่อมขวาง' },
        { text: 'LDPE มีอะตอมคลอรีนในสาย', whyWrong: 'PE มีเฉพาะ C และ H' },
      ],
      explanation: 'กิ่งที่มากทำให้สายเรียงชิดกันไม่ได้ ความหนาแน่นจึงต่ำ (ประมาณ 0.92 เทียบกับ 0.95 g/cm³) และแรงระหว่างสายอ่อนกว่า',
      anchor: 'structure',
      topic: 'โครงสร้างและสมบัติ',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'mcq',
      prompt: 'พอลิเมอร์นำไฟฟ้าต้องมีลักษณะใด',
      options: [
        { text: 'มีพันธะเดี่ยวสลับพันธะคู่ตลอดสาย และผ่านการเจือสาร', correct: true },
        { text: 'มีพันธะเดี่ยวทั้งหมด และมีโลหะอยู่ในสาย', whyWrong: 'ต้องมีพันธะเดี่ยวสลับพันธะคู่ และไม่จำเป็นต้องมีโลหะในสาย' },
        { text: 'มีโครงสร้างแบบร่างแห', whyWrong: 'การนำไฟฟ้าไม่ได้มาจากการเชื่อมขวาง' },
        { text: 'เกิดจากปฏิกิริยาแบบควบแน่นเท่านั้น', whyWrong: 'พอลิแอซีทิลีนเกิดจากการต่อแอซีทิลีนแบบเติม' },
      ],
      explanation: 'ตามข้อมูลรางวัลโนเบลปี 2000 พอลิเมอร์ต้องมีพันธะเดี่ยวสลับพันธะคู่ (คอนจูเกต) และต้องดึงอิเล็กตรอนออกหรือเติมอิเล็กตรอนเข้าไป (การเจือสาร)',
      anchor: 'modification',
      topic: 'พอลิเมอร์นำไฟฟ้า',
      difficulty: 2,
    },
    {
      id: 'q8',
      type: 'mcq',
      prompt: 'โคพอลิเมอร์คืออะไร',
      options: [
        { text: 'พอลิเมอร์ที่เกิดจากมอนอเมอร์มากกว่าหนึ่งชนิด', correct: true },
        { text: 'พอลิเมอร์ที่เกิดจากมอนอเมอร์ชนิดเดียว', whyWrong: 'นั่นคือพอลิเมอร์ที่มีมอนอเมอร์ชนิดเดียว (ศัพท์บัญญัติ: พอลิเมอร์เอกพันธุ์)' },
        { text: 'พอลิเมอร์ที่มีกำมะถันเชื่อมระหว่างสาย', whyWrong: 'นั่นคือยางที่ผ่านวัลคาไนเซชัน' },
        { text: 'พอลิเมอร์ที่นำไฟฟ้าได้', whyWrong: 'พอลิเมอร์นำไฟฟ้าต้องมีพันธะเดี่ยวสลับพันธะคู่และผ่านการเจือสาร' },
      ],
      explanation: 'โคพอลิเมอร์ (พอลิเมอร์ร่วม) เกิดจากมอนอเมอร์มากกว่าหนึ่งชนิด เช่น SBR จากสไตรีนกับบิวทา-1,3-ไดอีน',
      anchor: 'modification',
      topic: 'โคพอลิเมอร์',
      difficulty: 1,
    },
    {
      id: 'q9',
      type: 'truefalse',
      prompt: 'แป้งและเซลลูโลสเป็นพอลิเมอร์ธรรมชาติที่เกิดจากกลูโคสต่อกันแบบควบแน่น',
      correct: true,
      explanation: 'กลูโคสหลายโมเลกุลต่อกันและเสียน้ำ หน่วยซ้ำ C₆H₁₀O₅ จึงน้อยกว่ากลูโคส C₆H₁₂O₆ อยู่ H₂O หนึ่งโมเลกุล',
      anchor: 'condensation',
      topic: 'พอลิเมอร์ธรรมชาติ',
      difficulty: 1,
    },
    {
      id: 'q10',
      type: 'conceptual',
      prompt: 'ทำไมการรีไซเคิลเชิงกลจึงใช้ได้กับขวด PET แต่ใช้กับยางรถยนต์ไม่ได้',
      keywords: ['เทอร์มอพลาสติก', 'เทอร์มอเซต', 'หลอม', 'เชื่อมขวาง'],
      scored: false,
      sampleAnswer: 'การรีไซเคิลเชิงกลต้องหลอมพลาสติกแล้วขึ้นรูปใหม่ PET เป็นเทอร์มอพลาสติกซึ่งอ่อนตัวเมื่อร้อน แต่ยางรถยนต์ผ่านวัลคาไนเซชันจึงมีพันธะเชื่อมขวางเป็นร่างแห (เทอร์มอเซต) เมื่อร้อนไม่อ่อนตัว ทำได้เพียงบดเป็นเศษแล้วอัดเป็นวัสดุผสม',
      explanation: 'การรีไซเคิลเชิงกลต้องหลอม จึงใช้ได้กับเทอร์มอพลาสติกเท่านั้น',
      anchor: 'waste',
      topic: 'การจัดการขยะพอลิเมอร์',
      difficulty: 2,
    },
  ],

  applications: [
    {
      title: 'ยางรถยนต์',
      text: 'ยางรถยนต์ทำจากยางธรรมชาติและยาง SBR ที่ผ่านวัลคาไนเซชัน ยางรถยนต์ประมาณครึ่งหนึ่งทำจาก SBR ชนิดต่าง ๆ',
    },
    {
      title: 'เส้นใยและวัสดุแข็งแรง',
      text: 'ไนลอนใช้ทำเสื้อผ้า พรม เชือก และเฟือง ส่วน Kevlar แข็งแรงกว่าเหล็กกล้าประมาณห้าเท่าเมื่อเทียบน้ำหนักเท่ากัน จึงใช้ทำเสื้อเกราะกันกระสุน',
    },
    {
      title: 'กระทะเคลือบกันติด',
      text: 'PTFE ทนสารเคมีมาก มีแรงเสียดทานต่ำ และหลอมเหลวที่ 327 °C จึงใช้เคลือบเครื่องครัวกันติดและตลับลูกปืน',
    },
    {
      title: 'ขวดและเส้นใยพอลิเอสเตอร์',
      text: 'PET ใช้ทำขวดเครื่องดื่ม และใช้ทำเส้นใยพอลิเอสเตอร์ ขวด PET เป็นตัวอย่างเดียวในอุตสาหกรรมที่รีไซเคิลกลับเป็นขวดได้สำเร็จ',
    },
  ],

  importance:
    'พอลิเมอร์อยู่ในเกือบทุกสิ่งที่เราใช้ ตั้งแต่บรรจุภัณฑ์ เสื้อผ้า ยางรถยนต์ จนถึงอาหารและร่างกายของเราเอง การเข้าใจว่ามอนอเมอร์ต่อกันอย่างไรและโครงสร้างกำหนดสมบัติอย่างไร ทำให้เลือกใช้วัสดุได้เหมาะสม ออกแบบวัสดุใหม่ได้ และเข้าใจว่าทำไมขยะพลาสติกบางชนิดจึงรีไซเคิลได้ยาก ซึ่งเป็นปัญหาสิ่งแวดล้อมสำคัญของโลกในปัจจุบัน',

  funFacts: [
    'ปี 1839 Charles Goodyear ทำส่วนผสมของยางกับกำมะถันหกลงบนเตาร้อน แล้วพบว่ายางยังคงตัวแข็งแรงอยู่ นำไปสู่วัลคาไนเซชัน แต่ Thomas Hancock จดสิทธิบัตรในอังกฤษก่อน Goodyear ราวแปดสัปดาห์',
    'Stephanie Kwolek ผู้คิดค้น Kevlar เป็นผู้พัฒนาการสาธิตดึงเส้นไนลอนจากรอยต่อของของเหลว',
    'PTFE ถูกคิดค้นโดยบริษัท DuPont ในปี 1938',
  ],

  furtherReading: [
    {
      title: 'Polymers (Chemguide)',
      detail: 'การเกิดพอลิเมอร์แบบเติม พอลิเอไมด์ และพอลิเอสเตอร์ (ภาษาอังกฤษ)',
      url: 'https://www.chemguide.co.uk/organicprops/alkenes/polymerisation.html',
    },
    {
      title: 'The Nobel Prize in Chemistry 2000: Popular information',
      detail: 'พอลิเมอร์นำไฟฟ้าและการเจือสาร (ภาษาอังกฤษ)',
      url: 'https://www.nobelprize.org/prizes/chemistry/2000/popular-information/',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.6 เล่ม 5', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 13 พอลิเมอร์ (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้เรื่องพอลิเมอร์ ข้อ ๑๑–๑๕', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/33/', accessed: '2026-12-06', detail: 'หน้า flippingbook 33–34: แบบเติมและแบบควบแน่น โครงสร้าง เทอร์มอพลาสติกและเทอร์มอเซต วัลคาไนเซชัน โคพอลิเมอร์ พอลิเมอร์นำไฟฟ้า' },
    { kind: 'web', title: 'PubChem PUG REST: MolecularFormula และ MolecularWeight ของมอนอเมอร์', publisher: 'National Center for Biotechnology Information (NCBI)', url: 'https://pubchem.ncbi.nlm.nih.gov/', accessed: '2026-12-06', detail: 'สูตรมอนอเมอร์ในเครื่องจำลอง (CID อยู่ในเทสต์)' },
    { kind: 'web', title: 'The polymerisation of alkenes', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alkenes/polymerisation.html', accessed: '2026-12-06', detail: 'แบบเติม LDPE และ HDPE PP PVC PTFE และจำนวนเอทีนต่อสาย' },
    { kind: 'web', title: 'Polyamides – nylon and Kevlar', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/amides/polyamides.html', accessed: '2026-12-06', detail: 'แบบควบแน่น แอซิดคลอไรด์เสีย HCl การใช้งานไนลอนและ Kevlar' },
    { kind: 'web', title: 'Polyesters – Terylene and PET', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/esters/polyesters.html', accessed: '2026-12-06', detail: 'PET จากกรดไดคาร์บอกซิลิกกับไดออล' },
    { kind: 'web', title: 'The structure of proteins', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/aminoacids/proteinstruct.html', accessed: '2026-12-06', detail: 'กรดอะมิโนต่อกันเสียน้ำ และ 50–2,000 หน่วยต่อสาย' },
    { kind: 'web', title: 'Dehydration reaction', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Dehydration_reaction', accessed: '2026-12-06', detail: 'แป้งและเซลลูโลสเกิดจากกลูโคสแบบควบแน่นที่เสียน้ำ (D-028)' },
    { kind: 'web', title: 'Starch และ Cellulose', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Cellulose', accessed: '2026-12-06', detail: 'สูตร (C₆H₁₀O₅)n' },
    { kind: 'web', title: 'Nylon 66', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Nylon_66', accessed: '2026-12-06', detail: 'เสริม: (2n − 1) H₂O เมื่อคิดหมู่ปลาย' },
    { kind: 'web', title: 'Natural rubber', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Natural_rubber', accessed: '2026-12-06', detail: 'cis-1,4-พอลิไอโซพรีน เทอร์มอพลาสติกก่อนวัลคาไนเซชัน' },
    { kind: 'web', title: 'Vulcanization', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Vulcanization', accessed: '2026-12-06', detail: 'กำมะถันเชื่อมขวาง Goodyear และ Hancock' },
    { kind: 'web', title: 'Thermoplastic และ Thermosetting polymer', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Thermosetting_polymer', accessed: '2026-12-06', detail: 'สมบัติเมื่อได้รับความร้อน' },
    { kind: 'web', title: 'Copolymer และ Styrene-butadiene', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Copolymer', accessed: '2026-12-06', detail: 'นิยาม ชนิด และ SBR ในยางรถยนต์' },
    { kind: 'web', title: 'The Nobel Prize in Chemistry 2000 (summary, press release, popular information)', publisher: 'Nobel Prize Outreach', url: 'https://www.nobelprize.org/prizes/chemistry/2000/press-release/', accessed: '2026-12-06', detail: 'ผู้ได้รับรางวัล เงื่อนไขการนำไฟฟ้า ไอโอดีน และการใช้งาน' },
    { kind: 'web', title: 'Polytetrafluoroethylene, Polyvinyl chloride, Polyethylene terephthalate', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Polytetrafluoroethylene', accessed: '2026-12-06', detail: 'ความหนาแน่น PVC และ PET และ PTFE ปี 1938' },
    { kind: 'web', title: 'Plastic Resin Codes', publisher: 'National Institutes of Health, Office of Research Facilities', url: 'https://orf.od.nih.gov/EnvironmentalProtection/WasteDisposal/Pages/PlasticResinCodes.aspx', accessed: '2026-12-06', detail: 'รหัส 1–7 และตัวอย่างผลิตภัณฑ์' },
    { kind: 'web', title: 'Recycling codes', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Recycling_codes', accessed: '2026-12-06', detail: 'รหัสไม่ได้แปลว่ารีไซเคิลได้' },
    { kind: 'web', title: 'Plastic pollution is growing relentlessly as waste management and recycling fall short, says OECD', publisher: 'OECD', url: 'https://www.oecd.org/en/about/news/press-releases/2022/02/plastic-pollution-is-growing-relentlessly-as-waste-management-and-recycling-fall-short.html', accessed: '2026-12-06', detail: 'ปี 2019: 353 ล้านตัน 9% 19% 50% 22% และไมโครพลาสติก' },
    { kind: 'web', title: 'A pollution-free planet: Plastic waste', publisher: 'UNEP', url: 'https://www.unep.org/interactives/beat-pollution/#plastic', accessed: '2026-12-06', detail: '19–23 ล้านตันต่อปีลงแหล่งน้ำ' },
    { kind: 'web', title: 'Plastic recycling', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Plastic_recycling', accessed: '2026-12-06', detail: 'รีไซเคิลเชิงกลและเชิงเคมี และขวด PET' },
    { kind: 'web', title: 'Polylactic acid', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Polylactic_acid', accessed: '2026-12-06', detail: 'เสริม: PLA' },
    { kind: 'web', title: 'Making nylon: the "nylon rope trick"', publisher: 'Royal Society of Chemistry, RSC Education', url: 'https://edu.rsc.org/experiments/making-nylon-the-nylon-rope-trick/755.article', accessed: '2026-12-06', detail: 'ปริมาณสาร อันตราย และการกำจัด' },
    { kind: 'web', title: 'Nylon rope trick', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Nylon_rope_trick', accessed: '2026-12-06', detail: 'Stephanie Kwolek' },
    { kind: 'web', title: 'Polyvinyl Alcohol Slime', publisher: 'Leonard Gelfand Center, Carnegie Mellon University', url: 'https://www.cmu.edu/gelfand/k12-educational-resources/polymers/polymer-architecture/polyvinyl-alcohol-slime.html', accessed: '2026-12-06', detail: 'สารละลาย 4% ความปลอดภัย และการทิ้ง' },
    { kind: 'web', title: 'Identifying unknown polymers using density measurements', publisher: 'University of Akron, School of Polymer Science and Polymer Engineering', url: 'https://www.uakron.edu/polymer/agpa-k12outreach/lesson-plans/identifying-unknown-polymers-using-density-measurements', accessed: '2026-12-06', detail: 'การทดสอบลอยและจม' },
  ],

  keywords: ['พอลิเมอร์', 'มอนอเมอร์', 'หน่วยซ้ำ', 'ปฏิกิริยาแบบเติม', 'ปฏิกิริยาแบบควบแน่น', 'ไนลอน', 'PET', 'PE', 'PVC', 'พลาสติก', 'ยาง', 'เทอร์มอพลาสติก', 'เทอร์มอเซต', 'วัลคาไนเซชัน', 'โคพอลิเมอร์', 'พอลิเมอร์นำไฟฟ้า', 'รีไซเคิล', 'ไมโครพลาสติก', 'ขยะพลาสติก'],
};
