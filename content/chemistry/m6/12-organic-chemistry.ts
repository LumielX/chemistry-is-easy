import type { Chapter } from '@/lib/content/types';

/**
 * บทที่ 12 เคมีอินทรีย์
 * ข้อเท็จจริงทุกข้อตรวจกับแหล่งใน docs/research/ch12.md (เข้าถึง 2026-12-05) และ DECISIONS D-027
 * ชื่อ IUPAC ตามระบบ (ชื่อที่ PubChem ใช้เป็นเสริม) · เลขตำแหน่งตาม IUPAC 2013 · ไม่มีคำอ่านไทยของชื่อ
 * จุดเดือดจาก PubChem แหล่งย่อย ICSC แหล่งเดียว · ไอโซเมอร์เรขาคณิตเป็นเสริม · อะโรมาติกสอนในเนื้อหาเท่านั้น
 * เนื้อหาเขียนใหม่ทั้งหมด ใช้หลักสูตร สสวท. เป็นกรอบหัวข้อเท่านั้น
 */
export const chapter: Chapter = {
  id: 'm6-12',
  grade: 'm6',
  number: 12,
  slug: 'organic-chemistry',
  title: 'เคมีอินทรีย์',
  titleEn: 'Organic Chemistry',
  tagline: 'สารประกอบของคาร์บอนมีมากมายได้อย่างไร จัดประเภทและเรียกชื่ออย่างไร และหมู่ฟังก์ชันกำหนดสมบัติและปฏิกิริยาอย่างไร',
  strand: 'organic',
  estimatedMinutes: 240,
  difficulty: 3,
  objectives: [
    'สืบค้นและยกตัวอย่างสารประกอบอินทรีย์ในชีวิตประจำวันที่มีพันธะเดี่ยว พันธะคู่ หรือพันธะสาม',
    'เขียนสูตรโครงสร้างลิวอิส สูตรโครงสร้างแบบย่อ และสูตรโครงสร้างแบบเส้น',
    'ระบุประเภทของสารประกอบอินทรีย์จากหมู่ฟังก์ชัน',
    'เขียนโครงสร้างและเรียกชื่อสารประกอบอินทรีย์ที่มีหมู่ฟังก์ชันไม่เกิน 1 หมู่ตามระบบ IUPAC',
    'เขียนไอโซเมอร์โครงสร้างของสารประกอบอินทรีย์ประเภทต่าง ๆ',
    'เปรียบเทียบจุดเดือดและการละลายในน้ำของสารที่มีหมู่ฟังก์ชัน ขนาด หรือโครงสร้างต่างกัน',
    'ระบุประเภทของไฮโดรคาร์บอนจากปฏิกิริยาการเผาไหม้ ปฏิกิริยากับโบรมีน และปฏิกิริยากับโพแทสเซียมเปอร์แมงกาเนต',
    'เขียนสมการและอธิบายปฏิกิริยาเอสเทอริฟิเคชัน การสังเคราะห์เอไมด์ ไฮโดรลิซิส และสะปอนนิฟิเคชัน',
    'ทดสอบปฏิกิริยาเอสเทอริฟิเคชัน ไฮโดรลิซิส และสะปอนนิฟิเคชัน',
    'สืบค้นและนำเสนอการใช้สารประกอบอินทรีย์ในชีวิตประจำวันและอุตสาหกรรม',
  ],
  prerequisites: ['m4-03', 'm4-04'],
  learn: [
    {
      kind: 'lead',
      text: 'แก๊สหุงต้ม แอลกอฮอล์ล้างแผล น้ำส้มสายชู และกลิ่นผลไม้ ล้วนเป็นสารประกอบของคาร์บอน คาร์บอนสร้างพันธะโคเวเลนต์กับคาร์บอนด้วยกันได้ทั้งพันธะเดี่ยว พันธะคู่ และพันธะสาม และต่อกับธาตุอื่นได้อีก สารอินทรีย์จึงมีโครงสร้างหลากหลายมาก บทนี้เริ่มจากการเขียนโครงสร้าง แล้วจัดกลุ่มสารด้วยหมู่ฟังก์ชัน ซึ่งเป็นกุญแจของทั้งชื่อ สมบัติ และปฏิกิริยา',
    },

    { kind: 'heading', id: 'structures', text: 'การเขียนสูตรโครงสร้าง' },
    {
      kind: 'text',
      text: 'สารอินทรีย์ชนิดเดียวกันเขียนได้หลายแบบ สูตรโมเลกุลบอกแค่จำนวนอะตอม ส่วนสูตรโครงสร้างบอกว่าอะตอมใดต่อกับอะตอมใด',
    },
    {
      kind: 'table',
      caption: 'สูตรแบบต่าง ๆ ของบิวแทน-2-ออล (butan-2-ol)',
      headers: ['แบบ', 'ลักษณะ', 'ตัวอย่าง'],
      rows: [
        ['สูตรโมเลกุล', 'จำนวนอะตอมแต่ละธาตุ', 'C₄H₁₀O'],
        ['สูตรโครงสร้างลิวอิส', 'แสดงทุกพันธะ และเขียนอิเล็กตรอนคู่โดดเดี่ยวของ O ด้วย', 'เขียนทุกพันธะ C–C, C–H, C–O และ O–H'],
        ['สูตรโครงสร้างแบบย่อ', 'เขียนอะตอมเรียงตามโซ่ ไม่เขียนพันธะเดี่ยว หมู่ที่แตกออกใส่วงเล็บ', 'CH₃CH(OH)CH₂CH₃'],
        ['สูตรโครงสร้างแบบเส้น', 'ปลายเส้นและมุมแต่ละมุมคือคาร์บอน ไม่เขียน H ที่ต่อกับคาร์บอน เขียนอะตอมอื่นและ H ของอะตอมนั้น', 'เส้นซิกแซก 4 จุด มี OH ที่จุดที่ 2'],
      ],
    },
    {
      kind: 'callout',
      variant: 'tip',
      title: 'นับไฮโดรเจนในสูตรแบบเส้น',
      text: 'คาร์บอนมี 4 พันธะเสมอ ถ้าจุดหนึ่งมีเส้นออกไป 2 เส้น คาร์บอนนั้นมี H 2 อะตอม ถ้ามีเส้น 3 เส้นมี H 1 อะตอม พันธะคู่นับเป็น 2 เส้น',
    },

    { kind: 'heading', id: 'functional-groups', text: 'หมู่ฟังก์ชันและประเภทของสารอินทรีย์' },
    {
      kind: 'definition',
      term: 'หมู่ฟังก์ชัน',
      text: 'อะตอมหรือกลุ่มอะตอมในโมเลกุลที่ทำให้สารแสดงสมบัติเฉพาะตัว สารที่มีหมู่ฟังก์ชันเดียวกันจึงมีสมบัติคล้ายกันและจัดเป็นประเภทเดียวกัน',
    },
    {
      kind: 'table',
      caption: 'ประเภทของสารอินทรีย์ตามหมู่ฟังก์ชัน',
      headers: ['ประเภท', 'หมู่ฟังก์ชัน', 'ปลายชื่อ IUPAC', 'ตัวอย่าง'],
      rows: [
        ['แอลเคน', 'C–C พันธะเดี่ยวทั้งหมด', '-ane', 'CH₃CH₂CH₃ propane'],
        ['แอลคีน', 'C=C', '-ene', 'CH₂=CH₂ ethene'],
        ['แอลไคน์', 'C≡C', '-yne', 'CH≡CH ethyne'],
        ['อะโรมาติกไฮโดรคาร์บอน', 'วงเบนซีน', '(ไม่เรียกชื่อในบทนี้)', 'C₆H₆ benzene'],
        ['แอลกอฮอล์', '–OH', '-ol', 'CH₃CH₂OH ethanol'],
        ['อีเทอร์', '–O– ระหว่างคาร์บอน', 'alkoxy- + alkane', 'CH₃OCH₃ methoxymethane'],
        ['แอลดีไฮด์', '–CHO ที่ปลายโซ่', '-al', 'CH₃CHO ethanal'],
        ['คีโตน', 'C=O กลางโซ่', '-one', 'CH₃COCH₃ propan-2-one'],
        ['กรดคาร์บอกซิลิก', '–COOH', '-oic acid', 'CH₃COOH ethanoic acid'],
        ['เอสเทอร์', '–COO–', 'alkyl …-oate', 'CH₃COOCH₂CH₃ ethyl ethanoate'],
        ['เอมีน', '–NH₂', '-amine', 'CH₃NH₂ methanamine'],
        ['เอไมด์', '–CONH₂', '-amide', 'CH₃CONH₂ ethanamide'],
      ],
    },

    { kind: 'heading', id: 'naming', text: 'การเรียกชื่อตามระบบ IUPAC' },
    {
      kind: 'text',
      text: 'ชื่อ IUPAC มี 3 ส่วน: หมู่แทนที่ที่อยู่ข้างหน้า (เช่น methyl, chloro) ราก (stem) ที่บอกจำนวนคาร์บอนในโซ่หลัก และปลายชื่อที่บอกประเภท ตัวเลขบอกตำแหน่งวางไว้หน้าส่วนที่ตัวเลขนั้นกำกับ เช่น but-2-ene ไม่ใช่ 2-butene',
    },
    {
      kind: 'table',
      caption: 'รากชื่อตามจำนวนคาร์บอนในโซ่หลัก',
      headers: ['C', 'ราก', 'แอลเคน', 'C', 'ราก', 'แอลเคน'],
      rows: [
        ['1', 'meth-', 'methane', '6', 'hex-', 'hexane'],
        ['2', 'eth-', 'ethane', '7', 'hept-', 'heptane'],
        ['3', 'prop-', 'propane', '8', 'oct-', 'octane'],
        ['4', 'but-', 'butane', '9', 'non-', 'nonane'],
        ['5', 'pent-', 'pentane', '10', 'dec-', 'decane'],
      ],
    },
    {
      kind: 'steps',
      title: 'ขั้นตอนการเรียกชื่อ',
      steps: [
        { title: 'เลือกโซ่หลัก', text: 'โซ่คาร์บอนที่ยาวที่สุดที่มีคาร์บอนของหมู่ฟังก์ชันหลัก ถ้ายาวเท่ากันให้เลือกโซ่ที่มีพันธะคู่หรือพันธะสาม แล้วจึงเลือกโซ่ที่มีหมู่แทนที่มากกว่า' },
        { title: 'นับเลขคาร์บอน', text: 'นับจากปลายที่ทำให้หมู่ฟังก์ชันหลักได้ตำแหน่งต่ำสุด ถ้าเท่ากันให้พันธะคู่หรือสามได้ตำแหน่งต่ำสุด แล้วจึงให้หมู่แทนที่ได้ตำแหน่งต่ำสุด' },
        { title: 'เขียนหมู่แทนที่', text: 'บอกตำแหน่งทุกหมู่ หมู่ที่ซ้ำใช้ di-, tri-, tetra- (2,2-dimethyl) แล้วเรียงชื่อหมู่ตามตัวอักษรโดยไม่นับ di-, tri-' },
        { title: 'ประกอบชื่อ', text: 'หมู่แทนที่ + ราก + ปลายชื่อ คั่นตัวเลขกับตัวเลขด้วยจุลภาค และคั่นตัวเลขกับคำด้วยขีด' },
      ],
    },
    {
      kind: 'example',
      title: 'เรียกชื่อแอลเคนที่มีกิ่ง',
      problem: 'จงเรียกชื่อ CH₃CH(CH₃)CH(CH₂CH₃)CH₂CH₃',
      steps: [
        { label: 'โซ่หลัก', detail: 'โซ่ที่ยาวที่สุดมี 5 คาร์บอน (ผ่านหมู่เอทิล) จึงเป็น pentane' },
        { label: 'นับเลข', detail: 'นับจากปลายซ้ายได้หมู่แทนที่ที่ 2 และ 3 ซึ่งต่ำกว่าการนับจากปลายขวา (3 และ 4)' },
        { label: 'เรียงตามตัวอักษร', detail: 'ethyl มาก่อน methyl' },
      ],
      answer: '3-ethyl-2-methylpentane (PubChem CID 11863)',
    },
    {
      kind: 'example',
      title: 'เรียกชื่อสารที่มีหมู่ฟังก์ชัน',
      problem: 'จงเรียกชื่อ CH₃CH(CH₃)CH₂OH และ CH₃COCH(CH₃)CH₃',
      steps: [
        { label: 'แอลกอฮอล์', detail: 'โซ่หลัก 3 คาร์บอนที่มี C ของ OH นับจากปลายที่ OH อยู่ OH ได้ตำแหน่ง 1 และเมทิลได้ตำแหน่ง 2' },
        { label: 'คีโตน', detail: 'โซ่หลัก 4 คาร์บอน นับให้ C=O ได้ตำแหน่ง 2 เมทิลจึงอยู่ที่ 3' },
      ],
      answer: '2-methylpropan-1-ol (CID 6560) และ 3-methylbutan-2-one (CID 11251)',
    },
    {
      kind: 'list',
      items: [
        '**แอลดีไฮด์ กรดคาร์บอกซิลิก เอไมด์ และเอสเทอร์:** คาร์บอนของหมู่ฟังก์ชันเป็นคาร์บอนที่ 1 เสมอ จึงไม่ต้องใส่ตัวเลข เช่น propanal, butanoic acid',
        '**เอสเทอร์:** เรียกส่วนแอลคิลที่ต่อกับ O ก่อน แล้วตามด้วยส่วนของกรดที่ลงท้ายด้วย -oate เช่น CH₃COOCH₂CH₃ คือ ethyl ethanoate',
        '**อีเทอร์:** ด้านที่ยาวกว่าเป็นโซ่หลัก ด้านที่สั้นกว่าเป็นหมู่แอลคอกซี เช่น CH₃OCH₂CH₂CH₃ คือ 1-methoxypropane',
        '**แฮโลเจน:** เป็นหมู่แทนที่ข้างหน้าชื่อ (fluoro, chloro, bromo, iodo) เช่น CH₂Cl₂ คือ dichloromethane',
        '**ละตัวเลขเมื่อไม่มีทางกำกวม:** ethanol, chloromethane, propene แต่คีโตนยังคงตัวเลข เช่น propan-2-one',
      ],
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ชื่อคงเดิม (retained names)',
      text: 'IUPAC ฉบับปี 2013 และฐานข้อมูล PubChem ใช้ชื่อเดิมกับสารบางชนิด เช่น acetic acid (ethanoic acid), formaldehyde (methanal), acetylene (ethyne), ethyl acetate (ethyl ethanoate) และ acetamide (ethanamide) บทนี้ใช้ชื่อตามระบบเป็นหลัก ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'simulator',
      simulatorId: 'iupac-namer',
      note: 'สร้างโครงสร้างด้วยตัวควบคุม แล้วดูว่าระบบเลือกโซ่หลักและนับเลขอย่างไร ลองต่อเอทิลที่คาร์บอนตำแหน่งที่ 2 ของบิวเทนดูว่าชื่อเปลี่ยนไปอย่างไร',
    },

    { kind: 'heading', id: 'isomers', text: 'ไอโซเมอร์โครงสร้าง' },
    {
      kind: 'definition',
      term: 'ไอโซเมอร์',
      text: 'สารที่มีสูตรโมเลกุลเหมือนกันแต่มีสมบัติต่างกัน ปรากฏการณ์นี้เรียกว่าไอโซเมอริซึม ไอโซเมอร์ที่มีสูตรโครงสร้างต่างกันเรียกว่าไอโซเมอร์โครงสร้าง',
    },
    {
      kind: 'list',
      items: [
        '**โครงสร้างโซ่ต่างกัน:** C₄H₁₀ มี butane และ 2-methylpropane',
        '**ตำแหน่งหมู่ต่างกัน:** C₃H₈O มี propan-1-ol และ propan-2-ol',
        '**หมู่ฟังก์ชันต่างกัน:** C₃H₆O มี propanal และ propan-2-one · C₃H₆O₂ มี propanoic acid และ methyl ethanoate · C₂H₆O มี ethanol และ methoxymethane',
      ],
    },
    {
      kind: 'table',
      caption: 'จำนวนไอโซเมอร์โครงสร้างของแอลเคน (Wikipedia "Alkane")',
      headers: ['สูตรโมเลกุล', 'C₄H₁₀', 'C₅H₁₂', 'C₆H₁₄', 'C₇H₁₆'],
      rows: [['จำนวนไอโซเมอร์', '2', '3', '5', '9']],
    },
    {
      kind: 'callout',
      variant: 'mistake',
      title: 'หมุนโมเลกุลไม่ได้ไอโซเมอร์ใหม่',
      text: 'โมเลกุลหมุนรอบพันธะเดี่ยวได้ การวาดโซ่ให้หักงอต่างไปจึงไม่ได้สารใหม่ ให้ตรวจโดยเรียกชื่อ ถ้าได้ชื่อเดียวกันก็เป็นสารเดียวกัน เช่น CH₃CH₂CH₂OH กับ HOCH₂CH₂CH₃ คือ propan-1-ol ทั้งคู่',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'ไอโซเมอร์เรขาคณิต (ซิส-ทรานส์)',
      text: 'พันธะคู่ C=C หมุนไม่ได้ ถ้าคาร์บอนแต่ละอะตอมของพันธะคู่มีหมู่ที่ต่างกัน 2 หมู่ จะจัดหมู่ได้ 2 แบบ เช่น but-2-ene มีแบบซิส (CH₃ อยู่ด้านเดียวกัน จุดเดือด 4 °C) และแบบทรานส์ (CH₃ อยู่คนละด้าน จุดเดือด 1 °C) แต่ but-1-ene ไม่มี เพราะคาร์บอนปลายพันธะคู่มี H 2 อะตอม (Chemguide) ส่วนนี้ไม่ออกข้อสอบ',
    },

    { kind: 'heading', id: 'properties', text: 'จุดเดือดและการละลายในน้ำ' },
    {
      kind: 'text',
      text: 'จุดเดือดขึ้นกับแรงยึดเหนี่ยวระหว่างโมเลกุล โมเลกุลใหญ่ขึ้นมีแรงลอนดอนมากขึ้น หมู่ที่มีขั้วเพิ่มแรงดึงดูดระหว่างขั้ว และหมู่ O–H หรือ N–H ทำให้เกิดพันธะไฮโดรเจนระหว่างโมเลกุล ซึ่งทำให้จุดเดือดสูงขึ้นมาก',
    },
    {
      kind: 'table',
      caption: 'จุดเดือดที่ความดัน 1 atm (PubChem แหล่งย่อย ICSC)',
      headers: ['สาร', 'ประเภท', 'จุดเดือด (°C)'],
      rows: [
        ['propane', 'แอลเคน', '−42'],
        ['propan-1-amine', 'เอมีน', '48'],
        ['propanal', 'แอลดีไฮด์', '49'],
        ['propan-2-one', 'คีโตน', '56'],
        ['propan-1-ol', 'แอลกอฮอล์', '97'],
        ['propanoic acid', 'กรดคาร์บอกซิลิก', '141'],
        ['ethoxyethane', 'อีเทอร์ (C₄)', '35'],
        ['butan-1-ol', 'แอลกอฮอล์ (C₄)', '117'],
        ['ethyl ethanoate', 'เอสเทอร์ (C₄)', '77'],
        ['butanoic acid', 'กรดคาร์บอกซิลิก (C₄)', '164'],
        ['ethanamide', 'เอไมด์ (C₂)', '222'],
      ],
    },
    {
      kind: 'list',
      items: [
        '**ขนาดโมเลกุล:** แอลเคนโซ่ตรงจุดเดือดสูงขึ้นตามจำนวนคาร์บอน methane −161, ethane −89, propane −42, butane −0.5, pentane 36, hexane 69 °C',
        '**โครงสร้างโซ่:** โซ่ตรงเดือดสูงกว่าโซ่กิ่งเพราะผิวสัมผัสกันมากกว่า pentane 36, 2-methylbutane 28, 2,2-dimethylpropane 9.5 °C (ทั้งสามคือ C₅H₁₂)',
        '**หมู่ฟังก์ชัน:** แอลดีไฮด์และคีโตนมีขั้วแต่ไม่มี O–H จึงไม่เกิดพันธะไฮโดรเจนระหว่างโมเลกุลกันเอง จุดเดือดอยู่ระหว่างแอลเคนกับแอลกอฮอล์ กรดคาร์บอกซิลิกจับคู่กันด้วยพันธะไฮโดรเจนจึงเดือดสูงกว่าแอลกอฮอล์ เอสเทอร์ไม่มี O–H จึงเดือดต่ำกว่ากรดที่มีคาร์บอนเท่ากัน',
        '**เอไมด์:** มี N–H 2 พันธะและ O ที่รับพันธะไฮโดรเจนได้ เอไมด์ส่วนใหญ่เป็นของแข็งที่อุณหภูมิห้อง (ethanamide หลอมเหลวที่ 82 °C) ยกเว้น methanamide ที่เป็นของเหลว',
      ],
    },
    {
      kind: 'text',
      text: 'สารละลายได้ดีในตัวทำละลายที่มีขั้วใกล้เคียงกัน แอลเคนไม่มีขั้วจึงไม่ละลายน้ำ แอลกอฮอล์ แอลดีไฮด์ คีโตน กรด และเอมีนโมเลกุลเล็กละลายน้ำได้ดีเพราะเกิดพันธะไฮโดรเจนกับน้ำได้ แต่เมื่อโซ่คาร์บอนยาวขึ้น ส่วนที่ไม่มีขั้วมากขึ้นทำให้ละลายน้ำได้น้อยลง เช่น แอลกอฮอล์ละลายน้ำได้ลดลงอย่างเห็นได้ชัดตั้งแต่ประมาณ 4 คาร์บอน และเอสเทอร์ละลายน้ำได้ลดลงจาก ethyl methanoate 10.5 เป็น ethyl ethanoate 8.7 และ ethyl propanoate 1.7 กรัมต่อน้ำ 100 กรัม (Chemguide)',
    },

    { kind: 'heading', id: 'hydrocarbons', text: 'ปฏิกิริยาของไฮโดรคาร์บอน' },
    {
      kind: 'text',
      text: 'ไฮโดรคาร์บอนทุกประเภทเผาไหม้ได้ ถ้าออกซิเจนเพียงพอได้ CO₂ และน้ำ ถ้าออกซิเจนไม่พอได้ CO หรือเขม่า (C)',
    },
    {
      kind: 'equation',
      id: 'methane-combustion',
      caption: 'มีเทนเผาไหม้สมบูรณ์ (ΔH = −891 kJ/mol เมื่อน้ำเป็นของเหลว)',
      equation: { kind: 'organic', reactants: [{ formula: 'CH4', state: 'g' }, { formula: 'O2', coef: 2, state: 'g' }], products: [{ formula: 'CO2', state: 'g' }, { formula: 'H2O', coef: 2, state: 'l' }], arrow: 'forward' },
    },
    {
      kind: 'equation',
      id: 'methane-incomplete',
      caption: 'มีเทนเผาไหม้ไม่สมบูรณ์ ได้แก๊สคาร์บอนมอนอกไซด์',
      equation: { kind: 'organic', reactants: [{ formula: 'CH4', coef: 2, state: 'g' }, { formula: 'O2', coef: 3, state: 'g' }], products: [{ formula: 'CO', coef: 2, state: 'g' }, { formula: 'H2O', coef: 4, state: 'l' }], arrow: 'forward' },
    },
    {
      kind: 'text',
      text: '**ปฏิกิริยากับโบรมีน:** แอลคีนและแอลไคน์เกิดปฏิกิริยาการเติม (addition) กับโบรมีนที่อุณหภูมิห้อง น้ำโบรมีนสีส้มน้ำตาลจึงจางจนไม่มีสี แอลคีนทำปฏิกิริยากับ Br₂ ในอัตราส่วน 1 : 1 และแอลไคน์ 1 : 2 ส่วนแอลเคนไม่เกิดปฏิกิริยาในที่มืด ต้องมีแสงอัลตราไวโอเลตหรือแสงแดด จึงเกิดปฏิกิริยาการแทนที่ (substitution)',
    },
    {
      kind: 'equation',
      id: 'ethene-bromine',
      caption: 'เอทีนกับโบรมีน ได้ 1,2-dibromoethane',
      equation: { kind: 'organic', reactants: [{ formula: 'C2H4', state: 'g' }, { formula: 'Br2', state: 'l' }], products: [{ formula: 'C2H4Br2', display: 'CH2BrCH2Br', state: 'l' }], arrow: 'forward' },
    },
    {
      kind: 'text',
      text: '**ปฏิกิริยากับ KMnO₄:** สารละลาย KMnO₄ เจือจางเย็นออกซิไดส์แอลคีนเป็นไดออล เช่น เอทีนได้ ethane-1,2-diol ในสารละลายกรดสีม่วงจางหายไป ในสารละลายเบสอ่อนได้ตะกอนสีน้ำตาลเข้มของ MnO₂ สารอื่นหลายชนิดก็ถูก KMnO₄ ออกซิไดส์ได้ การทดสอบนี้จึงบอกได้เพียงว่าอาจมีพันธะคู่ การทดสอบด้วยโบรมีนให้ผลชัดเจนกว่า',
    },
    {
      kind: 'compare',
      title: 'แยกแอลเคนกับแอลคีน',
      left: { title: 'แอลเคน (เช่น hexane)', items: ['ในที่มืด ไม่เกิดปฏิกิริยากับโบรมีน', 'เมื่อมีแสงอัลตราไวโอเลตหรือแสงแดด เกิดปฏิกิริยาการแทนที่'] },
      right: { title: 'แอลคีน (เช่น hex-1-ene)', items: ['เกิดปฏิกิริยาการเติมกับโบรมีนที่อุณหภูมิห้อง สีของน้ำโบรมีนจางหาย', 'สีม่วงของ KMnO₄ ในกรดจางหาย'] },
    },
    {
      kind: 'safety',
      hazards: ['GHS03'],
      title: 'โพแทสเซียมเปอร์แมงกาเนต',
      text: 'KMnO₄ เป็นตัวออกซิไดส์แรง เก็บให้ห่างจากสารที่ติดไฟได้ และทำให้ผิวหนังกับเสื้อผ้าเป็นคราบสีน้ำตาล ควรสวมถุงมือและแว่นตานิรภัย',
    },

    { kind: 'heading', id: 'aromatic', text: 'อะโรมาติกไฮโดรคาร์บอน' },
    {
      kind: 'text',
      text: 'เบนซีน (C₆H₆) เป็นวงคาร์บอน 6 อะตอม แต่ละอะตอมมี H 1 อะตอม Kekulé เสนอให้เขียนพันธะเดี่ยวสลับพันธะคู่ แต่ข้อมูลจริงขัดกับรูปนี้ พันธะ C–C ทุกพันธะในเบนซีนยาว 0.139 nm ซึ่งอยู่ระหว่างพันธะเดี่ยว (0.154 nm) กับพันธะคู่ (0.134 nm) และเบนซีนไม่ค่อยเกิดปฏิกิริยาการเติมแบบแอลคีน มักเกิดปฏิกิริยาการแทนที่แทน',
    },
    {
      kind: 'text',
      text: 'คำอธิบายปัจจุบันคืออิเล็กตรอน 6 ตัวไม่ได้อยู่ประจำพันธะใดพันธะหนึ่ง แต่กระจายอยู่ทั่ววงทั้งด้านบนและด้านล่าง (delocalised) จึงเขียนเบนซีนเป็นรูปหกเหลี่ยมที่มีวงกลมอยู่ข้างใน การเติมสารเข้าไปจะทำลายการกระจายตัวนี้ เบนซีนจึงไม่ชอบเกิดปฏิกิริยาการเติม',
    },
    {
      kind: 'callout',
      variant: 'supplement',
      title: 'เบนซีนเสถียรกว่าที่คาด',
      text: 'การเติมไฮโดรเจนให้ cyclohexene คายพลังงาน 120 kJ/mol ถ้าเบนซีนมีพันธะคู่ 3 พันธะแบบ Kekulé ควรคายประมาณ 360 kJ/mol แต่วัดได้จริง 208 kJ/mol เบนซีนจึงเสถียรกว่าที่คาดประมาณ 150 kJ/mol (Chemguide) ส่วนนี้ไม่ออกข้อสอบ',
    },
    {
      kind: 'safety',
      hazards: ['GHS02', 'GHS08'],
      title: 'เบนซีน',
      text: 'เบนซีนเป็นของเหลวติดไฟง่ายและเป็นสารก่อมะเร็ง (มะเร็งเม็ดเลือดขาว) จึงไม่ใช้ในการทดลองของโรงเรียน',
    },

    { kind: 'heading', id: 'esters-amides', text: 'เอสเทอร์และเอไมด์' },
    {
      kind: 'definition',
      term: 'เอสเทอริฟิเคชัน',
      text: 'ปฏิกิริยาระหว่างกรดคาร์บอกซิลิกกับแอลกอฮอล์ ได้เอสเทอร์และน้ำ เกิดช้าและผันกลับได้ จึงใช้กรดซัลฟิวริกเข้มข้นเป็นตัวเร่งปฏิกิริยา',
    },
    {
      kind: 'equation',
      id: 'esterification',
      caption: 'กรดเอทาโนอิกกับเอทานอล ได้เอทิลเอทาโนเอตและน้ำ',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C2H4O2', display: 'CH3COOH' }, { formula: 'C2H6O', display: 'CH3CH2OH' }],
        products: [{ formula: 'C4H8O2', display: 'CH3COOCH2CH3' }, { formula: 'H2O' }],
        arrow: 'equilibrium',
      },
    },
    {
      kind: 'text',
      text: 'ชื่อของเอสเทอร์มาจากสารตั้งต้น ส่วนแอลคิลมาจากแอลกอฮอล์ และส่วน -oate มาจากกรด เอสเทอร์โมเลกุลเล็กมีกลิ่นคล้ายตัวทำละลายหรือกาว ส่วนเอสเทอร์ที่ใหญ่กว่ามีกลิ่นผลไม้',
    },
    {
      kind: 'definition',
      term: 'การสังเคราะห์เอไมด์',
      text: 'กรดคาร์บอกซิลิกทำปฏิกิริยากับเอมีนได้เอไมด์และน้ำ ในทางปฏิบัติกรดกับเอมีนจะเกิดเกลือแอมโมเนียมคาร์บอกซิเลตก่อน ต้องให้ความร้อนสูงเพื่อไล่น้ำออกจึงได้เอไมด์',
    },
    {
      kind: 'equation',
      id: 'acetamide',
      caption: 'แอมโมเนียมเอทาโนเอตเมื่อได้รับความร้อน ได้เอทานาไมด์',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C2H7NO2', display: 'CH3COONH4' }],
        products: [{ formula: 'C2H5NO', display: 'CH3CONH2' }, { formula: 'H2O' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'definition',
      term: 'ไฮโดรลิซิส',
      text: 'ปฏิกิริยาที่น้ำทำให้โมเลกุลแตกออก เอสเทอร์ถูกไฮโดรไลส์ได้กรดคาร์บอกซิลิกกับแอลกอฮอล์ และเอไมด์ถูกไฮโดรไลส์ได้กรดคาร์บอกซิลิกกับแอมโมเนียหรือเอมีน ต้องให้ความร้อนร่วมกับกรดหรือเบส',
    },
    {
      kind: 'equation',
      id: 'ester-hydrolysis-acid',
      caption: 'ไฮโดรลิซิสของเอสเทอร์ในกรด (ผันกลับได้)',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C4H8O2', display: 'CH3COOCH2CH3' }, { formula: 'H2O' }],
        products: [{ formula: 'C2H4O2', display: 'CH3COOH' }, { formula: 'C2H6O', display: 'CH3CH2OH' }],
        arrow: 'equilibrium',
      },
    },
    {
      kind: 'equation',
      id: 'ester-hydrolysis-base',
      caption: 'ไฮโดรลิซิสของเอสเทอร์ในเบส ได้เกลือของกรดและแอลกอฮอล์ (เกิดไปทางเดียว)',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C4H8O2', display: 'CH3COOCH2CH3' }, { formula: 'NaOH' }],
        products: [{ formula: 'C2H3NaO2', display: 'CH3COONa' }, { formula: 'C2H6O', display: 'CH3CH2OH' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'equation',
      id: 'amide-hydrolysis-acid',
      caption: 'ไฮโดรลิซิสของเอทานาไมด์เมื่อต้มกับกรดไฮโดรคลอริกเจือจาง',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C2H5NO', display: 'CH3CONH2' }, { formula: 'H2O' }, { formula: 'HCl' }],
        products: [{ formula: 'C2H4O2', display: 'CH3COOH' }, { formula: 'NH4Cl' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'equation',
      id: 'amide-hydrolysis-base',
      caption: 'ไฮโดรลิซิสของเอทานาไมด์เมื่อต้มกับ NaOH ได้แก๊สแอมโมเนีย',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C2H5NO', display: 'CH3CONH2' }, { formula: 'NaOH' }],
        products: [{ formula: 'C2H3NaO2', display: 'CH3COONa' }, { formula: 'NH3', state: 'g' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'definition',
      term: 'สะปอนนิฟิเคชัน',
      text: 'ไฮโดรลิซิสของเอสเทอร์ในเบสแอลคาไล เมื่อต้มไขมันหรือน้ำมัน (เอสเทอร์ของกลีเซอรอลกับกรดไขมันโซ่ยาว) กับ NaOH จะได้เกลือโซเดียมของกรดไขมัน คือสบู่ และกลีเซอรอล (propane-1,2,3-triol)',
    },
    {
      kind: 'equation',
      id: 'saponification',
      caption: 'ไขมันสเตียรินกับ NaOH ได้กลีเซอรอลและโซเดียมสเตียเรต (สบู่)',
      equation: {
        kind: 'organic',
        reactants: [{ formula: 'C57H110O6', display: 'C3H5(OOC(CH2)16CH3)3' }, { formula: 'NaOH', coef: 3 }],
        products: [{ formula: 'C3H8O3', display: 'C3H5(OH)3' }, { formula: 'C18H35NaO2', coef: 3, display: 'CH3(CH2)16COONa' }],
        arrow: 'forward',
      },
    },
    {
      kind: 'callout',
      variant: 'fact',
      title: 'สบู่ก้อนกับสบู่เหลว',
      text: 'ใช้ NaOH ได้สบู่ที่แข็ง ใช้ KOH ได้สบู่ที่อ่อนนุ่ม',
    },

    { kind: 'heading', id: 'experiments', text: 'การทดลอง' },
    {
      kind: 'steps',
      title: 'ทดสอบเอสเทอริฟิเคชัน (ทำโดยครูควบคุม)',
      steps: [
        { title: 'ผสม', text: 'ใส่กรดเอทาโนอิกและเอทานอลปริมาณเล็กน้อยในหลอดทดลอง แล้วหยดกรดซัลฟิวริกเข้มข้นไม่กี่หยด' },
        { title: 'อุ่น', text: 'แช่หลอดในบีกเกอร์น้ำร้อนไม่กี่นาที' },
        { title: 'สังเกต', text: 'เทลงในน้ำในบีกเกอร์ เอสเทอร์ลอยเป็นชั้นบาง ๆ ด้านบน แล้วสังเกตกลิ่นโดยใช้มือโบกไอเข้าหาจมูก' },
      ],
    },
    {
      kind: 'list',
      items: [
        '**ไฮโดรลิซิส:** ต้มเอสเทอร์กับกรดเจือจางได้กรดและแอลกอฮอล์กลับคืน ต้มเอไมด์กับสารละลาย NaOH ได้แก๊สแอมโมเนีย (เกลือแอมโมเนียมให้แอมโมเนียได้แม้ไม่ต้มให้ร้อน แต่เอไมด์ต้องต้ม)',
        '**สะปอนนิฟิเคชัน:** ต้มน้ำมันพืชกับสารละลาย NaOH เข้มข้น ได้สบู่และกลีเซอรอล',
      ],
    },
    {
      kind: 'callout',
      variant: 'warning',
      title: 'ความปลอดภัย',
      text: 'การทดลองเหล่านี้ใช้กรดเข้มข้นและเบส อ่านสัญลักษณ์ GHS บนฉลากทุกขวดก่อนใช้ตามบทที่ 1 สวมแว่นตานิรภัยและถุงมือ และอุ่นด้วยอ่างน้ำร้อนตามวิธีที่ใช้ในโรงเรียน',
    },

    { kind: 'heading', id: 'uses', text: 'สารอินทรีย์ในชีวิตประจำวัน' },
    {
      kind: 'list',
      items: [
        '**แก๊สธรรมชาติ:** มีเทนประมาณ 87% โดยปริมาตร ใช้หุงต้ม ทำน้ำร้อน และเป็นเชื้อเพลิงรถยนต์ มีเทนเป็นแก๊สเรือนกระจกที่สำคัญ',
        '**แก๊สหุงต้ม (LPG):** ส่วนใหญ่เป็นโพรเพนและบิวเทน มีการเติมสารที่มีกลิ่นเพื่อให้รู้เมื่อแก๊สรั่ว',
        '**เอทานอล:** เครื่องดื่ม แอลกอฮอล์ฆ่าเชื้อ (70% ได้ผลดีกว่าเอทานอลบริสุทธิ์) ตัวทำละลาย และผสมในน้ำมันเชื้อเพลิง ผลิตได้จากการหมักน้ำตาลด้วยยีสต์',
        '**น้ำส้มสายชู:** มีกรดเอทาโนอิกโดยทั่วไป 4–18% โดยปริมาตร น้ำส้มสายชูกลั่นมี 5–8%',
        '**เอสเทอร์:** ให้กลิ่นผลไม้ในอาหาร ใช้เป็นตัวทำละลายในน้ำยาล้างเล็บและกาว ไขมันและน้ำมันก็เป็นเอสเทอร์',
        '**เอไมด์:** โปรตีนต่อกันด้วยพันธะเอไมด์ (พันธะเพปไทด์) ไนลอนและเคฟลาร์เป็นพอลิเอไมด์ และยาหลายชนิด เช่น พาราเซตามอล มีหมู่เอไมด์',
      ],
    },
  ],

  formulas: [
    {
      id: 'alkane-general',
      name: 'สูตรทั่วไปของไฮโดรคาร์บอนโซ่เปิด',
      latex: '\\text{แอลเคน } \\mathrm{C}_n\\mathrm{H}_{2n+2} \\quad \\text{แอลคีน } \\mathrm{C}_n\\mathrm{H}_{2n} \\quad \\text{แอลไคน์ } \\mathrm{C}_n\\mathrm{H}_{2n-2}',
      variables: [{ symbol: 'n', meaning: 'จำนวนอะตอมคาร์บอนในโมเลกุล', unit: '(ไม่มีหน่วย)' }],
      conditions: ['ใช้กับโซ่เปิดที่ไม่มีวง', 'แอลคีนมีพันธะคู่ 1 พันธะ และแอลไคน์มีพันธะสาม 1 พันธะ'],
    },
  ],

  simulators: ['iupac-namer'],

  practice: [
    {
      id: 'p1',
      prompt: 'จงเรียกชื่อ CH₃C(CH₃)₂CH₂CH(CH₃)CH₃ ตามระบบ IUPAC',
      solution: [
        { label: 'โซ่หลัก', detail: 'โซ่ที่ยาวที่สุดมี 5 คาร์บอน (pentane) มีเมทิล 3 หมู่' },
        { label: 'นับเลข', detail: 'นับจากซ้ายได้ 2,2,4 นับจากขวาได้ 2,4,4 ชุดแรกต่ำกว่าที่ตำแหน่งแรกที่ต่างกัน' },
      ],
      answer: '2,2,4-trimethylpentane (CID 10907)',
      difficulty: 2,
    },
    {
      id: 'p2',
      prompt: 'จงเขียนไอโซเมอร์โครงสร้างทั้งหมดของ C₄H₁₀O ที่เป็นแอลกอฮอล์ พร้อมชื่อ',
      solution: [
        { label: 'โซ่ตรง 4 C', detail: 'CH₃CH₂CH₂CH₂OH butan-1-ol และ CH₃CH(OH)CH₂CH₃ butan-2-ol' },
        { label: 'โซ่กิ่ง 3 C', detail: '(CH₃)₂CHCH₂OH 2-methylpropan-1-ol และ (CH₃)₃COH 2-methylpropan-2-ol' },
      ],
      answer: 'มี 4 แบบ: butan-1-ol, butan-2-ol, 2-methylpropan-1-ol, 2-methylpropan-2-ol',
      difficulty: 2,
    },
    {
      id: 'p3',
      prompt: 'จงเขียนสมการเอสเทอริฟิเคชันระหว่างกรดเอทาโนอิกกับเมทานอล และเรียกชื่อเอสเทอร์ที่ได้',
      solution: [
        { label: 'สมการ', detail: 'CH₃COOH + CH₃OH ⇌ CH₃COOCH₃ + H₂O (ใช้ H₂SO₄ เข้มข้นเป็นตัวเร่ง)' },
        { label: 'ชื่อ', detail: 'ส่วนแอลคิลมาจากเมทานอล (methyl) ส่วนกรดมาจากกรดเอทาโนอิก (ethanoate)' },
      ],
      answer: 'methyl ethanoate (CID 6584, C₃H₆O₂)',
      difficulty: 2,
    },
    {
      id: 'p4',
      prompt: 'เรียงจุดเดือดของ propanal, propan-1-ol และ propanoic acid จากต่ำไปสูง พร้อมเหตุผล',
      solution: [{ label: 'แรงระหว่างโมเลกุล', detail: 'propanal มีขั้วแต่ไม่มี O–H · propan-1-ol เกิดพันธะไฮโดรเจน · propanoic acid จับคู่กันเป็นคู่ (dimer) ด้วยพันธะไฮโดรเจน' }],
      answer: 'propanal (49 °C) < propan-1-ol (97 °C) < propanoic acid (141 °C)',
      difficulty: 2,
    },
  ],

  quiz: [
    {
      id: 'q1',
      type: 'mcq',
      prompt: 'ชื่อ IUPAC ของ CH₃CH(CH₃)CH₂CH₃ คือข้อใด',
      options: [
        { text: '2-methylbutane', correct: true },
        { text: '3-methylbutane', whyWrong: 'ต้องนับจากปลายที่ทำให้หมู่แทนที่ได้ตำแหน่งต่ำสุด จึงได้ 2 ไม่ใช่ 3' },
        { text: '2-methylpropane', whyWrong: 'โซ่หลักยาวที่สุดมี 4 คาร์บอน ไม่ใช่ 3' },
        { text: 'pentane', whyWrong: 'pentane เป็นโซ่ตรง 5 คาร์บอน แต่สารนี้มีกิ่ง' },
      ],
      explanation: 'โซ่หลัก 4 คาร์บอน (butane) มีเมทิลที่คาร์บอนตำแหน่งที่ 2 เมื่อนับจากปลายที่ใกล้กิ่ง (PubChem CID 6556)',
      anchor: 'naming',
      topic: 'การเรียกชื่อแอลเคน',
      difficulty: 1,
    },
    {
      id: 'q2',
      type: 'mcq',
      prompt: 'ชื่อ IUPAC ของ CH₃CH=CHCH₂CH₃ คือข้อใด',
      options: [
        { text: 'pent-2-ene', correct: true },
        { text: 'pent-3-ene', whyWrong: 'นับจากปลายที่ทำให้พันธะคู่ได้ตำแหน่งต่ำสุด จึงได้ 2' },
        { text: '2-pentene', whyWrong: 'IUPAC ปัจจุบันวางตัวเลขไว้หน้าส่วนที่ตัวเลขกำกับ คือ pent-2-ene' },
        { text: 'pent-2-yne', whyWrong: '-yne ใช้กับพันธะสาม สารนี้มีพันธะคู่' },
      ],
      explanation: 'โซ่ 5 คาร์บอน พันธะคู่อยู่ระหว่าง C2 กับ C3 เมื่อนับจากซ้าย จึงเป็น pent-2-ene (CID 12585)',
      anchor: 'naming',
      topic: 'การเรียกชื่อแอลคีน',
      difficulty: 1,
    },
    {
      id: 'q3',
      type: 'mcq',
      prompt: 'สาร CH₃CH₂COOCH₃ จัดเป็นสารประเภทใด และมีชื่อ IUPAC ว่าอะไร',
      options: [
        { text: 'เอสเทอร์ methyl propanoate', correct: true },
        { text: 'เอสเทอร์ propyl methanoate', whyWrong: 'ส่วน CH₃ ต่อกับ O จึงเป็น methyl ส่วน CH₃CH₂CO– มาจากกรดโพรพาโนอิก' },
        { text: 'กรดคาร์บอกซิลิก butanoic acid', whyWrong: 'กรดคาร์บอกซิลิกมี –COOH แต่สารนี้ไม่มี H ที่ต่อกับ O' },
        { text: 'คีโตน butan-2-one', whyWrong: 'คีโตนมี O อะตอมเดียว สารนี้มี –COO–' },
      ],
      explanation: 'หมู่ –COO– เป็นเอสเทอร์ ส่วนแอลคิลที่ต่อกับ O คือเมทิล และส่วนกรดมี 3 คาร์บอนคือ propanoate',
      anchor: 'functional-groups',
      topic: 'หมู่ฟังก์ชัน',
      difficulty: 2,
    },
    {
      id: 'q4',
      type: 'numerical',
      prompt: 'C₅H₁₂ มีไอโซเมอร์โครงสร้างกี่แบบ',
      answer: 3,
      unit: '(ไม่มีหน่วย)',
      tolerance: 0.001,
      explanation: 'pentane, 2-methylbutane และ 2,2-dimethylpropane',
      anchor: 'isomers',
      topic: 'ไอโซเมอร์โครงสร้าง',
      difficulty: 1,
    },
    {
      id: 'q5',
      type: 'multi',
      prompt: 'คู่ใดเป็นไอโซเมอร์โครงสร้างกัน (เลือกได้หลายข้อ ต้องเลือกให้ครบ)',
      options: [
        { text: 'propanal กับ propan-2-one', correct: true },
        { text: 'ethanol กับ methoxymethane', correct: true },
        { text: 'propanoic acid กับ methyl ethanoate', correct: true },
        { text: 'propane กับ propene', whyWrong: 'propane คือ C₃H₈ แต่ propene คือ C₃H₆ สูตรโมเลกุลไม่เท่ากัน' },
        { text: 'ethanol กับ ethanoic acid', whyWrong: 'ethanol คือ C₂H₆O แต่ ethanoic acid คือ C₂H₄O₂' },
      ],
      explanation: 'ไอโซเมอร์ต้องมีสูตรโมเลกุลเดียวกัน: C₃H₆O, C₂H₆O และ C₃H₆O₂ ตามลำดับ',
      anchor: 'isomers',
      topic: 'ไอโซเมอร์โครงสร้าง',
      difficulty: 2,
    },
    {
      id: 'q6',
      type: 'mcq',
      prompt: 'สารใดมีจุดเดือดสูงที่สุด',
      options: [
        { text: 'propanoic acid', correct: true },
        { text: 'propan-1-ol', whyWrong: 'แอลกอฮอล์เกิดพันธะไฮโดรเจน แต่กรดจับคู่กันเป็นคู่ด้วยพันธะไฮโดรเจน จึงเดือดสูงกว่า (141 กับ 97 °C)' },
        { text: 'propan-2-one', whyWrong: 'คีโตนไม่มี O–H จึงไม่เกิดพันธะไฮโดรเจนระหว่างโมเลกุลกันเอง (56 °C)' },
        { text: 'propane', whyWrong: 'แอลเคนไม่มีขั้ว มีเพียงแรงลอนดอน (−42 °C)' },
      ],
      explanation: 'จุดเดือดจาก PubChem (ICSC): propane −42, propan-2-one 56, propan-1-ol 97, propanoic acid 141 °C',
      anchor: 'properties',
      topic: 'จุดเดือด',
      difficulty: 2,
    },
    {
      id: 'q7',
      type: 'truefalse',
      prompt: 'pentane, 2-methylbutane และ 2,2-dimethylpropane มีสูตรโมเลกุลเท่ากัน จึงมีจุดเดือดเท่ากัน',
      correct: false,
      explanation: 'โซ่ตรงมีผิวสัมผัสระหว่างโมเลกุลมากกว่าโซ่กิ่ง จึงเดือดสูงกว่า: 36, 28 และ 9.5 °C ตามลำดับ',
      anchor: 'properties',
      topic: 'จุดเดือด',
      difficulty: 1,
    },
    {
      id: 'q8',
      type: 'mcq',
      prompt: 'สารใดเกิดปฏิกิริยาการเติมกับโบรมีนที่อุณหภูมิห้อง ทำให้สีของน้ำโบรมีนจางหาย',
      options: [
        { text: 'hex-1-ene', correct: true },
        { text: 'hexane', whyWrong: 'แอลเคนไม่ทำปฏิกิริยากับโบรมีนในที่มืด และเมื่อมีแสงจะเกิดการแทนที่ ไม่ใช่การเติม' },
        { text: 'ethanol', whyWrong: 'แอลกอฮอล์ไม่มีพันธะคู่ C=C ให้โบรมีนเติม' },
        { text: 'propane', whyWrong: 'โพรเพนเป็นแอลเคน ไม่มีพันธะคู่ C=C' },
      ],
      explanation: 'แอลคีนมีพันธะคู่ C=C โบรมีนเติมเข้าที่พันธะคู่ได้ที่อุณหภูมิห้อง สีของน้ำโบรมีนจึงจางหาย ส่วนแอลเคนต้องมีแสงและเกิดการแทนที่',
      anchor: 'hydrocarbons',
      topic: 'ปฏิกิริยากับโบรมีน',
      difficulty: 1,
    },
    {
      id: 'q9',
      type: 'numerical',
      prompt: 'เอสเทอร์ที่เกิดจากกรดเอทาโนอิกกับเอทานอลมีมวลโมเลกุลเท่าใด',
      answer: 88.11,
      unit: 'g/mol',
      tolerance: 0.05,
      check: { fn: 'organicMolarMass', args: { structure: 'C2 COO-2' } },
      explanation: 'ได้ ethyl ethanoate CH₃COOCH₂CH₃ สูตรโมเลกุล C₄H₈O₂ มวลโมเลกุล 4(12.011) + 8(1.008) + 2(15.999) = 88.11 g/mol',
      anchor: 'esters-amides',
      topic: 'เอสเทอริฟิเคชัน',
      difficulty: 2,
    },
    {
      id: 'q10',
      type: 'mcq',
      prompt: 'เมื่อต้มเอทิลเอทาโนเอตกับสารละลาย NaOH จะได้ผลิตภัณฑ์ใด',
      options: [
        { text: 'โซเดียมเอทาโนเอตและเอทานอล', correct: true },
        { text: 'กรดเอทาโนอิกและเอทานอล', whyWrong: 'ในเบสกรดที่เกิดขึ้นจะทำปฏิกิริยากับ NaOH ต่อเป็นเกลือ ได้กรดอิสระเมื่อต้มกับกรด' },
        { text: 'เอทานาไมด์และน้ำ', whyWrong: 'เอไมด์เกิดจากกรดกับเอมีน ไม่ได้เกิดจากเอสเทอร์กับ NaOH' },
        { text: 'สบู่และกลีเซอรอล', whyWrong: 'ได้สบู่และกลีเซอรอลเมื่อใช้ไขมันหรือน้ำมัน เอทิลเอทาโนเอตไม่ใช่ไขมัน' },
      ],
      explanation: 'ไฮโดรลิซิสในเบส: CH₃COOCH₂CH₃ + NaOH → CH₃COONa + CH₃CH₂OH และเกิดไปทางเดียว',
      anchor: 'esters-amides',
      topic: 'ไฮโดรลิซิส',
      difficulty: 2,
    },
    {
      id: 'q11',
      type: 'truefalse',
      prompt: 'สะปอนนิฟิเคชันคือไฮโดรลิซิสของเอสเทอร์ในเบส เมื่อใช้ไขมันจะได้สบู่และกลีเซอรอล',
      correct: true,
      explanation: 'ไขมันเป็นเอสเทอร์ของกลีเซอรอล เมื่อต้มกับ NaOH ได้เกลือโซเดียมของกรดไขมัน (สบู่) และกลีเซอรอล',
      anchor: 'esters-amides',
      topic: 'สะปอนนิฟิเคชัน',
      difficulty: 1,
    },
    {
      id: 'q12',
      type: 'conceptual',
      prompt: 'ทำไมเอทานอลละลายน้ำได้ทุกอัตราส่วน แต่เฮกเซนไม่ละลายน้ำ',
      keywords: ['พันธะไฮโดรเจน', 'มีขั้ว', 'ไม่มีขั้ว'],
      scored: false,
      sampleAnswer: 'เอทานอลมีหมู่ –OH ซึ่งเกิดพันธะไฮโดรเจนกับน้ำได้ และโซ่คาร์บอนสั้น ส่วนเฮกเซนไม่มีขั้วและเกิดพันธะไฮโดรเจนกับน้ำไม่ได้ สารจะละลายได้ดีในตัวทำละลายที่มีขั้วใกล้เคียงกัน',
      explanation: 'สารละลายได้ดีในตัวทำละลายที่มีขั้วใกล้เคียงกัน แอลกอฮอล์โมเลกุลเล็กเกิดพันธะไฮโดรเจนกับน้ำได้',
      anchor: 'properties',
      topic: 'การละลายในน้ำ',
      difficulty: 2,
    },
  ],

  applications: [
    {
      title: 'เชื้อเพลิง',
      text: 'แก๊สธรรมชาติมีมีเทนเป็นส่วนใหญ่ แก๊สหุงต้มเป็นโพรเพนและบิวเทน ส่วนเอทานอลผสมในน้ำมันเชื้อเพลิงได้ เช่น บราซิลผสมเอทานอลในน้ำมันเบนซินอย่างน้อย 25% และสหรัฐอเมริกามีน้ำมัน E10 และ E85',
    },
    {
      title: 'กลิ่นและตัวทำละลาย',
      text: 'เอสเทอร์ให้กลิ่นผลไม้ เช่น isoamyl acetate ให้กลิ่นกล้วย เอทิลเอทาโนเอตใช้เป็นตัวทำละลายในน้ำยาล้างเล็บ กาว และการสกัดคาเฟอีนออกจากกาแฟและชา',
    },
    {
      title: 'สบู่',
      text: 'สบู่ผลิตจากไขมันหรือน้ำมันกับเบสด้วยสะปอนนิฟิเคชัน ใช้ NaOH ได้สบู่แข็ง ใช้ KOH ได้สบู่อ่อน',
    },
    {
      title: 'วัตถุดิบในอุตสาหกรรม',
      text: 'เบนซีนครึ่งหนึ่งขึ้นไปใช้ผลิตเอทิลเบนซีนเพื่อทำสไตรีนและพอลิสไตรีน อีกส่วนใช้ผลิตฟีนอลกับแอซีโทน และไซโคลเฮกเซนสำหรับทำไนลอน',
    },
  ],

  importance:
    'สารอินทรีย์อยู่รอบตัวเราตั้งแต่เชื้อเพลิง อาหาร ยา จนถึงพลาสติกและเส้นใย การรู้จักหมู่ฟังก์ชันทำให้ทำนายได้ว่าสารจะละลายน้ำหรือไม่ เดือดที่อุณหภูมิเท่าใด และเกิดปฏิกิริยาอะไร ส่วนการเรียกชื่อตามระบบ IUPAC ทำให้นักเคมีทั่วโลกสื่อสารโครงสร้างของสารได้ตรงกัน ความรู้นี้ยังเป็นพื้นฐานของบทพอลิเมอร์ที่จะเรียนต่อไป',

  funFacts: [
    'แอลเคน 10 คาร์บอน (C₁₀H₂₂) มีไอโซเมอร์โครงสร้างถึง 75 แบบ',
    'แอลกอฮอล์ฆ่าเชื้อที่มีเอทานอล 70% ฆ่าเชื้อได้ดีกว่าเอทานอลบริสุทธิ์',
    'น้ำส้มสายชูเกิดจากยีสต์เปลี่ยนน้ำตาลเป็นเอทานอล แล้วแบคทีเรียกรดแอซีติกออกซิไดส์เอทานอลเป็นกรดเอทาโนอิก',
  ],

  furtherReading: [
    {
      title: 'Naming organic compounds (Chemguide)',
      detail: 'ไอโซเมอร์โครงสร้าง ไอโซเมอร์เรขาคณิต และสมบัติของสารแต่ละประเภท (ภาษาอังกฤษ)',
      url: 'https://www.chemguide.co.uk/basicorg/isomerism/structural.html',
    },
    {
      title: 'PubChem',
      detail: 'ค้นชื่อ IUPAC สูตรโมเลกุล และสมบัติของสาร (ภาษาอังกฤษ)',
      url: 'https://pubchem.ncbi.nlm.nih.gov/',
    },
  ],

  sources: [
    { kind: 'book', title: 'หนังสือเรียนรายวิชาเพิ่มเติมวิทยาศาสตร์และเทคโนโลยี เคมี ม.6 เล่ม 5', publisher: 'สถาบันส่งเสริมการสอนวิทยาศาสตร์และเทคโนโลยี (สสวท.)', chapterRef: 'บทที่ 12 เคมีอินทรีย์ (ใช้เป็นกรอบหัวข้อ)' },
    { kind: 'web', title: 'คู่มือการใช้หลักสูตรรายวิชาเพิ่มเติมวิทยาศาสตร์ วิชาเคมี (ฉบับปรับปรุง พ.ศ. 2560) ผลการเรียนรู้เรื่องเคมีอินทรีย์ ข้อ ๑–๑๐', publisher: 'สสวท.', url: 'https://www.scimath.org/e-books/8417/flippingbook/32/', accessed: '2026-12-05', detail: 'หน้า flippingbook 31–33: ประเภทตามหมู่ฟังก์ชัน การเรียกชื่อ ไอโซเมอร์โครงสร้าง และปฏิกิริยาที่ต้องเรียน' },
    { kind: 'web', title: 'Nomenclature of Organic Chemistry: IUPAC Recommendations and Preferred Names 2013 (P-1, P-3, P-4, P-6)', publisher: 'IUPAC (web version, ed. G. P. Moss)', url: 'https://iupac.qmul.ac.uk/BlueBook/', accessed: '2026-12-05', detail: 'ตำแหน่งตัวเลข การละตัวเลข การนับเลข การเรียงตัวอักษร โซ่หลัก และชื่อคงเดิม' },
    { kind: 'web', title: 'PubChem PUG REST: IUPACName และ MolecularFormula ของสาร 89 ชนิด', publisher: 'National Center for Biotechnology Information (NCBI)', url: 'https://pubchem.ncbi.nlm.nih.gov/', accessed: '2026-12-05', detail: 'ชื่อและสูตรโมเลกุลที่ใช้ตรวจตัวเรียกชื่อ (CID อยู่ในเทสต์)' },
    { kind: 'web', title: 'PubChem PUG View: Boiling Point (ILO-WHO International Chemical Safety Cards)', publisher: 'National Center for Biotechnology Information (NCBI)', url: 'https://pubchem.ncbi.nlm.nih.gov/', accessed: '2026-12-05', detail: 'ตารางจุดเดือดของบทนี้' },
    { kind: 'web', title: 'Structural isomerism', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/basicorg/isomerism/structural.html', accessed: '2026-12-05', detail: 'ไอโซเมอร์โซ่ ตำแหน่ง และหมู่ฟังก์ชัน' },
    { kind: 'web', title: 'Geometric (cis/trans) isomerism', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/basicorg/isomerism/geometric.html', accessed: '2026-12-05', detail: 'เสริม: เงื่อนไขและจุดเดือดของ but-2-ene' },
    { kind: 'web', title: 'Alkane', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Alkane', accessed: '2026-12-05', detail: 'จำนวนไอโซเมอร์ การละลายน้ำ และการเผาไหม้ไม่สมบูรณ์' },
    { kind: 'web', title: 'Introducing alcohols, aldehydes and ketones, carboxylic acids, amines, amides, esters', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alcohols/background.html', accessed: '2026-12-05', detail: 'แนวโน้มจุดเดือดและการละลายในน้ำ และการละลายของเอสเทอร์ (หน้า background ของแต่ละประเภท)' },
    { kind: 'web', title: 'Halogenation of alkenes', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alkenes/halogenation.html', accessed: '2026-12-05', detail: 'เอทีนกับโบรมีนและสีที่จางหาย' },
    { kind: 'web', title: 'Oxidation of alkenes with potassium manganate(VII)', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alkenes/kmno4.html', accessed: '2026-12-05', detail: 'สีของ KMnO₄ ในกรดและเบส และข้อจำกัดของการทดสอบ' },
    { kind: 'web', title: 'Halogenation of alkanes', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alkanes/halogenation.html', accessed: '2026-12-05', detail: 'ไม่เกิดในที่มืด ต้องมีแสงอัลตราไวโอเลต' },
    { kind: 'web', title: 'Bromine test', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Bromine_test', accessed: '2026-12-05', detail: 'แอลคีน 1 : 1 และแอลไคน์ 1 : 2' },
    { kind: 'web', title: 'Potassium permanganate', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Potassium_permanganate', accessed: '2026-12-05', detail: 'ตัวออกซิไดส์แรงและคราบ MnO₂' },
    { kind: 'web', title: 'The Kekulé structure for benzene และ The bonding in benzene', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/basicorg/bonding/benzene1.html', accessed: '2026-12-05', detail: 'ความยาวพันธะ พลังงานการเติมไฮโดรเจน และอิเล็กตรอนที่กระจายทั่ววง' },
    { kind: 'web', title: 'Benzene', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Benzene', accessed: '2026-12-05', detail: 'ติดไฟง่าย สารก่อมะเร็ง และการใช้ในอุตสาหกรรม' },
    { kind: 'web', title: 'Esterification', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/alcohols/esterification.html', accessed: '2026-12-05', detail: 'ตัวเร่ง H₂SO₄ เข้มข้น และการทดลองในโรงเรียน' },
    { kind: 'web', title: 'Hydrolysing esters', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/esters/hydrolysis.html', accessed: '2026-12-05', detail: 'ในกรดผันกลับได้ ในเบสเกิดทางเดียว ไขมันกับ NaOH ได้สบู่และกลีเซอรอล' },
    { kind: 'web', title: 'Hydrolysis of amides', publisher: 'J. Clark, Chemguide', url: 'https://www.chemguide.co.uk/organicprops/amides/hydrolysis.html', accessed: '2026-12-05', detail: 'ต้มกับ HCl ได้กรดและ NH₄Cl ต้มกับ NaOH ได้แอมโมเนีย' },
    { kind: 'web', title: 'Ethyl acetate', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ethyl_acetate', accessed: '2026-12-05', detail: 'สมการการเกิด และไฮโดรลิซิสด้วย NaOH การใช้งาน' },
    { kind: 'web', title: 'Amide และ Acetamide', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Amide', accessed: '2026-12-05', detail: 'กรดกับเอมีนเกิดเกลือก่อน แอมโมเนียมเอทาโนเอตได้เอทานาไมด์ และการใช้งาน' },
    { kind: 'web', title: 'Saponification', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Saponification', accessed: '2026-12-05', detail: 'สมการสเตียริน และสบู่แข็งกับสบู่อ่อน' },
    { kind: 'web', title: 'Methane', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Methane', accessed: '2026-12-05', detail: 'สมการการเผาไหม้ −891 kJ/mol และแก๊สธรรมชาติ 87%' },
    { kind: 'web', title: 'Liquefied petroleum gas', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Liquefied_petroleum_gas', accessed: '2026-12-05', detail: 'องค์ประกอบและสารให้กลิ่น' },
    { kind: 'web', title: 'Ethanol', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ethanol', accessed: '2026-12-05', detail: 'การใช้งาน 70% และเชื้อเพลิง' },
    { kind: 'web', title: 'Vinegar', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Vinegar', accessed: '2026-12-05', detail: 'กรดเอทาโนอิก 4–18% และการผลิต' },
    { kind: 'web', title: 'Ester', publisher: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ester', accessed: '2026-12-05', detail: 'กลิ่นผลไม้และการใช้งาน' },
  ],

  keywords: ['เคมีอินทรีย์', 'สารประกอบอินทรีย์', 'หมู่ฟังก์ชัน', 'IUPAC', 'การเรียกชื่อ', 'ไอโซเมอร์', 'ไอโซเมอร์โครงสร้าง', 'แอลเคน', 'แอลคีน', 'แอลไคน์', 'เบนซีน', 'แอลกอฮอล์', 'อีเทอร์', 'แอลดีไฮด์', 'คีโตน', 'กรดคาร์บอกซิลิก', 'เอสเทอร์', 'เอมีน', 'เอไมด์', 'เอสเทอริฟิเคชัน', 'ไฮโดรลิซิส', 'สะปอนนิฟิเคชัน', 'สบู่', 'จุดเดือด'],
};
