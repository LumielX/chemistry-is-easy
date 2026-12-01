# Element data: primary sources (research notes)

All pages below were opened and read on **2026-12-01**. Tables were taken from the live pages by machine (HTML/CSV parsed, not typed in by hand). Nothing here was filled in from memory. Where a page does not show a value, this file says so.

## Summary

**Ready to use**

- **Atomic weights (Q1).** The CIAAW *Abridged Standard Atomic Weights 2024* table lists all 118 elements, and is reproduced in full below. It is based on "Atomic Weights 2021", plus the 2024 revisions for Gd, Lu and Zr. Elements with no standard atomic weight show "—". The CIAAW radioactive-elements page gives mass numbers of the most stable isotopes for those elements (also reproduced).
- **CODATA constants (Q3).** NIST pages show the **2022 CODATA** values. All six requested constants are **exact**. R and F are shown with a trailing "..." because they are exact products of defined constants.
- **Thai element names (Q4), Z = 1–111.** The Office of the Royal Society (สำนักงานราชบัณฑิตยสภา, ORST) publishes an open-data CSV of Thai names. Its stated source is the ประกาศสำนักนายกรัฐมนตรี เรื่อง ศัพท์บัญญัติชื่อธาตุ (Royal Gazette, 25 Sep 2550 / 2007). The full table is below.
- **PubChem (Q2).** The fields, units and per-field original sources are documented below. The bulk endpoint itself cites no sources. Sources were traced through PubChem's per-element PUG View records.
- **Radii (Q5).** Candidate sources are identified below: Cordero 2008 covalent radii (via PubChem or LibreTexts), the Shannon 1976 ionic radii (Imperial College database) and WebElements metallic radii (CN 12).

**Missing, or needs the owner's decision**

1. **Conventional atomic weights (H 1.008, C 12.011, etc.) are NOT on any ciaaw.org page I opened.** The abridged table gives H as **1.0080 ± 0.0002**, not 1.008. The conventional values appear in the IUPAC "Standard atomic weights of the elements 2021" report (Pure Appl. Chem.), which I did not open (it is a PDF). **Decision:** use the abridged values as shown, or have someone open that report and add the conventional values with a citation.
2. **Thai names for Z = 112–118 (Cn, Nh, Fl, Mc, Lv, Ts, Og) were not found in any ORST/royin source I could open.** The only page I found that lists them is a personal page by a lecturer at a Thai university (RMUTP), which *claims* to follow ORST terminology. It is not authoritative. Its names are listed separately below and marked unverified.
3. **The Thai sources disagree with each other** for Dy, Md and Hs. The ORST "dictionary 2542" web page differs from the ORST CSV / 2007 Gazette. There are also alternate names in parentheses for Al, W and Pa. **Decision:** which source wins? My suggestion is the 2007 Gazette (CSV), because it is the newer, formal announcement.
4. **Do not use PubChem's bulk `AtomicWeight` for teaching values.** It mixes precisions and sources. 5 values fall *outside* the CIAAW abridged uncertainty: Fe 55.84, Cu 63.55, Br 79.90, Ru 101.1 and Sm 150.4. Li is given as 7.0, against CIAAW 6.94 ± 0.06. Radioactive elements get an isotope mass (e.g. Tc 96.90636) instead of "—".
5. **PubChem `AtomicRadius` is the van der Waals radius** (from LANL), not the covalent radius. For a periodic-trend chart, the owner must choose which radius to teach.

---

## Q1. IUPAC CIAAW standard atomic weights

**Pages opened**

- Abridged table: https://www.ciaaw.org/abridged-atomic-weights.htm (accessed 2026-12-01)
- Full standard atomic weights: https://www.ciaaw.org/atomic-weights.htm (accessed 2026-12-01)
- Radioactive elements: https://www.ciaaw.org/radioactive-elements.htm (accessed 2026-12-01)
- Element pages checked for "conventional" values: https://www.ciaaw.org/hydrogen.htm, https://www.ciaaw.org/carbon.htm, https://www.ciaaw.org/oxygen.htm, https://www.ciaaw.org/chlorine.htm (accessed 2026-12-01). These pages show only the interval, e.g. "Ar(H) = [1.007 84, 1.008 11] since 2009". They do not give a conventional value.
- Also checked, with no conventional values found: https://www.ciaaw.org/info.htm, https://www.ciaaw.org/news.htm, https://www.ciaaw.org/publications.htm
- IUPAC periodic table page: https://iupac.org/what-we-do/periodic-table-of-elements/ (accessed 2026-12-01). The page says its latest table is "dated 4 May 2022" and uses abridged values from the 2021 table. That means it **predates** the CIAAW 2024 Gd/Lu/Zr revisions. No numeric values are in the page text; the table is an image or PDF.

**Edition, as stated on the page:** "Abridged Standard Atomic Weights 2024". The page also says the values are based on the "Atomic Weights 2021" report, and that the standard atomic weights of gadolinium, lutetium and zirconium were revised by CIAAW in 2024 and are included.

**Rounding statement (paraphrased from the page):** abridged values are quoted to five significant figures, unless isotopic variability in normal materials or measurement limits prevent that. The page also says that in 2013 the Commission recommended abridging standard atomic weights to five digits.

**Footnote codes (paraphrased from the page)**

- **g:** geological materials are known with an isotopic composition outside normal limits.
- **m:** commercially available material may have a modified isotopic composition.
- **r:** the range of isotopic composition in normal terrestrial material prevents a more precise value.

**Elements with no standard atomic weight.** The page shows "—" for Tc, Pm, Po, At, Rn, Fr, Ra, Ac, and for Np through Og. Th, Pa and U do have values. The radioactive-elements page says these elements have no standard atomic weight, but that many periodic tables print the mass number of the most stable isotope in square brackets. It lists those isotopes from NUBASE2020 (Kondev et al., Chinese Physics C 45, 030001, 2021). That table follows the main one.

**Conventional values:** not found on ciaaw.org. See item 1 of the Summary. The "Standard (full)" column below shows the interval or value from atomic-weights.htm for comparison.

| Z | Symbol | Name (CIAAW) | Abridged standard atomic weight (2024) | Notes | Standard (full) atomic weight (2024) |
|---|---|---|---|---|---|
| 1 | H | hydrogen | 1.0080 ± 0.0002 | m | [1.007 84, 1.008 11] |
| 2 | He | helium | 4.0026 ± 0.0001 | g r | 4.002 602(2) |
| 3 | Li | lithium | 6.94 ± 0.06 | m | [6.938, 6.997] |
| 4 | Be | beryllium | 9.0122 ± 0.0001 |  | 9.012 1831(5) |
| 5 | B | boron | 10.81 ± 0.02 | m | [10.806, 10.821] |
| 6 | C | carbon | 12.011 ± 0.002 |  | [12.0096, 12.0116] |
| 7 | N | nitrogen | 14.007 ± 0.001 | m | [14.006 43, 14.007 28] |
| 8 | O | oxygen | 15.999 ± 0.001 | m | [15.999 03, 15.999 77] |
| 9 | F | fluorine | 18.998 ± 0.001 |  | 18.998 403 162(5) |
| 10 | Ne | neon | 20.180 ± 0.001 | g m | 20.1797(6) |
| 11 | Na | sodium | 22.990 ± 0.001 |  | 22.989 769 28(2) |
| 12 | Mg | magnesium | 24.305 ± 0.002 |  | [24.304, 24.307] |
| 13 | Al | aluminium | 26.982 ± 0.001 |  | 26.981 5384(3) |
| 14 | Si | silicon | 28.085 ± 0.001 |  | [28.084, 28.086] |
| 15 | P | phosphorus | 30.974 ± 0.001 |  | 30.973 761 998(5) |
| 16 | S | sulfur | 32.06 ± 0.02 |  | [32.059, 32.076] |
| 17 | Cl | chlorine | 35.45 ± 0.01 | m | [35.446, 35.457] |
| 18 | Ar | argon | 39.95 ± 0.16 |  | [39.792, 39.963] |
| 19 | K | potassium | 39.098 ± 0.001 |  | 39.0983(1) |
| 20 | Ca | calcium | 40.078 ± 0.004 | g | 40.078(4) |
| 21 | Sc | scandium | 44.956 ± 0.001 |  | 44.955 907(4) |
| 22 | Ti | titanium | 47.867 ± 0.001 |  | 47.867(1) |
| 23 | V | vanadium | 50.942 ± 0.001 |  | 50.9415(1) |
| 24 | Cr | chromium | 51.996 ± 0.001 |  | 51.9961(6) |
| 25 | Mn | manganese | 54.938 ± 0.001 |  | 54.938 043(2) |
| 26 | Fe | iron | 55.845 ± 0.002 |  | 55.845(2) |
| 27 | Co | cobalt | 58.933 ± 0.001 |  | 58.933 194(3) |
| 28 | Ni | nickel | 58.693 ± 0.001 | r | 58.6934(4) |
| 29 | Cu | copper | 63.546 ± 0.003 | r | 63.546(3) |
| 30 | Zn | zinc | 65.38 ± 0.02 | r | 65.38(2) |
| 31 | Ga | gallium | 69.723 ± 0.001 |  | 69.723(1) |
| 32 | Ge | germanium | 72.630 ± 0.008 |  | 72.630(8) |
| 33 | As | arsenic | 74.922 ± 0.001 |  | 74.921 595(6) |
| 34 | Se | selenium | 78.971 ± 0.008 | r | 78.971(8) |
| 35 | Br | bromine | 79.904 ± 0.003 |  | [79.901, 79.907] |
| 36 | Kr | krypton | 83.798 ± 0.002 | g m | 83.798(2) |
| 37 | Rb | rubidium | 85.468 ± 0.001 | g | 85.4678(3) |
| 38 | Sr | strontium | 87.62 ± 0.01 | g r | 87.62(1) |
| 39 | Y | yttrium | 88.906 ± 0.001 |  | 88.905 838(2) |
| 40 | Zr | zirconium | 91.222 ± 0.003 | g | 91.222(3) |
| 41 | Nb | niobium | 92.906 ± 0.001 |  | 92.906 37(1) |
| 42 | Mo | molybdenum | 95.95 ± 0.01 | g | 95.95(1) |
| 43 | Tc | technetium | — |  | — |
| 44 | Ru | ruthenium | 101.07 ± 0.02 | g | 101.07(2) |
| 45 | Rh | rhodium | 102.91 ± 0.01 |  | 102.905 49(2) |
| 46 | Pd | palladium | 106.42 ± 0.01 | g | 106.42(1) |
| 47 | Ag | silver | 107.87 ± 0.01 | g | 107.8682(2) |
| 48 | Cd | cadmium | 112.41 ± 0.01 | g | 112.414(4) |
| 49 | In | indium | 114.82 ± 0.01 |  | 114.818(1) |
| 50 | Sn | tin | 118.71 ± 0.01 | g | 118.710(7) |
| 51 | Sb | antimony | 121.76 ± 0.01 | g | 121.760(1) |
| 52 | Te | tellurium | 127.60 ± 0.03 | g | 127.60(3) |
| 53 | I | iodine | 126.90 ± 0.01 |  | 126.904 47(3) |
| 54 | Xe | xenon | 131.29 ± 0.01 | g m | 131.293(6) |
| 55 | Cs | caesium | 132.91 ± 0.01 |  | 132.905 451 96(6) |
| 56 | Ba | barium | 137.33 ± 0.01 |  | 137.327(7) |
| 57 | La | lanthanum | 138.91 ± 0.01 | g | 138.905 47(7) |
| 58 | Ce | cerium | 140.12 ± 0.01 | g | 140.116(1) |
| 59 | Pr | praseodymium | 140.91 ± 0.01 |  | 140.907 66(1) |
| 60 | Nd | neodymium | 144.24 ± 0.01 | g | 144.242(3) |
| 61 | Pm | promethium | — |  | — |
| 62 | Sm | samarium | 150.36 ± 0.02 | g | 150.36(2) |
| 63 | Eu | europium | 151.96 ± 0.01 | g | 151.964(1) |
| 64 | Gd | gadolinium | 157.25 ± 0.01 | g | 157.249(2) |
| 65 | Tb | terbium | 158.93 ± 0.01 |  | 158.925 354(7) |
| 66 | Dy | dysprosium | 162.50 ± 0.01 | g | 162.500(1) |
| 67 | Ho | holmium | 164.93 ± 0.01 |  | 164.930 329(5) |
| 68 | Er | erbium | 167.26 ± 0.01 | g | 167.259(3) |
| 69 | Tm | thulium | 168.93 ± 0.01 |  | 168.934 219(5) |
| 70 | Yb | ytterbium | 173.05 ± 0.02 | g | 173.045(10) |
| 71 | Lu | lutetium | 174.97 ± 0.01 | g | 174.966 69(5) |
| 72 | Hf | hafnium | 178.49 ± 0.01 |  | 178.486(6) |
| 73 | Ta | tantalum | 180.95 ± 0.01 |  | 180.947 88(2) |
| 74 | W | tungsten | 183.84 ± 0.01 |  | 183.84(1) |
| 75 | Re | rhenium | 186.21 ± 0.01 |  | 186.207(1) |
| 76 | Os | osmium | 190.23 ± 0.03 | g | 190.23(3) |
| 77 | Ir | iridium | 192.22 ± 0.01 |  | 192.217(2) |
| 78 | Pt | platinum | 195.08 ± 0.02 |  | 195.084(9) |
| 79 | Au | gold | 196.97 ± 0.01 |  | 196.966 570(4) |
| 80 | Hg | mercury | 200.59 ± 0.01 |  | 200.592(3) |
| 81 | Tl | thallium | 204.38 ± 0.01 |  | [204.382, 204.385] |
| 82 | Pb | lead | 207.2 ± 1.1 |  | [206.14, 207.94] |
| 83 | Bi | bismuth | 208.98 ± 0.01 |  | 208.980 40(1) |
| 84 | Po | polonium | — |  | — |
| 85 | At | astatine | — |  | — |
| 86 | Rn | radon | — |  | — |
| 87 | Fr | francium | — |  | — |
| 88 | Ra | radium | — |  | — |
| 89 | Ac | actinium | — |  | — |
| 90 | Th | thorium | 232.04 ± 0.01 | g | 232.0377(4) |
| 91 | Pa | protactinium | 231.04 ± 0.01 |  | 231.035 88(1) |
| 92 | U | uranium | 238.03 ± 0.01 | g m | 238.028 91(3) |
| 93 | Np | neptunium | — |  | — |
| 94 | Pu | plutonium | — |  | — |
| 95 | Am | americium | — |  | — |
| 96 | Cm | curium | — |  | — |
| 97 | Bk | berkelium | — |  | — |
| 98 | Cf | californium | — |  | — |
| 99 | Es | einsteinium | — |  | — |
| 100 | Fm | fermium | — |  | — |
| 101 | Md | mendelevium | — |  | — |
| 102 | No | nobelium | — |  | — |
| 103 | Lr | lawrencium | — |  | — |
| 104 | Rf | rutherfordium | — |  | — |
| 105 | Db | dubnium | — |  | — |
| 106 | Sg | seaborgium | — |  | — |
| 107 | Bh | bohrium | — |  | — |
| 108 | Hs | hassium | — |  | — |
| 109 | Mt | meitnerium | — |  | — |
| 110 | Ds | darmstadtium | — |  | — |
| 111 | Rg | roentgenium | — |  | — |
| 112 | Cn | copernicium | — |  | — |
| 113 | Nh | nihonium | — |  | — |
| 114 | Fl | flerovium | — |  | — |
| 115 | Mc | moscovium | — |  | — |
| 116 | Lv | livermorium | — |  | — |
| 117 | Ts | tennessine | — |  | — |
| 118 | Og | oganesson | — |  | — |

**Most stable known isotopes of radioactive elements** (from https://www.ciaaw.org/radioactive-elements.htm; half-life uncertainties are in the last digits, as shown on the page). Where the page lists two or more isotopes for one element, they are all given.

| Z | Symbol | Element | Mass number | Half-life |
|---|---|---|---|---|
| 43 | Tc | technetium | 97 | 4.21(16) Ma |
|  |  |  | 98 | 4.2(3) Ma |
| 61 | Pm | promethium | 145 | 17.7(4) a |
| 84 | Po | polonium | 209 | 124(3) a |
| 85 | At | astatine | 210 | 8.1(4) h |
| 86 | Rn | radon | 222 | 3.8215(2) d |
| 87 | Fr | francium | 223 | 22.00(7) min |
| 88 | Ra | radium | 226 | 1600(7) a |
| 89 | Ac | actinium | 227 | 21.772(3) a |
| 93 | Np | neptunium | 237 | 2144(7) ka |
| 94 | Pu | plutonium | 244 | 81.3(3) Ma |
| 95 | Am | americium | 243 | 7.350(9) ka |
| 96 | Cm | curium | 247 | 15.6(5) Ma |
| 97 | Bk | berkelium | 247 | 1.38(25) ka |
| 98 | Cf | californium | 251 | 898(44) a |
| 99 | Es | einsteinium | 252 | 471.7(1.9) d |
| 100 | Fm | fermium | 257 | 100.5(2) d |
| 101 | Md | mendelevium | 258 | 51.6(3) d |
| 102 | No | nobelium | 259 | 58(5) min |
| 103 | Lr | lawrencium | 262 | approx. 4 h |
|  |  |  | 266 | 22(14) h |
| 104 | Rf | rutherfordium | 267 | 2.5(1.5) h |
| 105 | Db | dubnium | 268 | 29(3) h |
| 106 | Sg | seaborgium | 269 | 5(2) min |
|  |  |  | 271 | 2.2(1.1) min |
| 107 | Bh | bohrium | 270 | 3.8(3.0) min |
|  |  |  | 274 | 57(27) s |
| 108 | Hs | hassium | 269 | 15(7) s |
|  |  |  | 270 | 9(4) s |
| 109 | Mt | meitnerium | 277 | 9(6) s |
|  |  |  | 278 | 6(3) s |
| 110 | Ds | darmstadtium | 281 | 14(3) s |
| 111 | Rg | roentgenium | 282 | 130(50) s |
| 112 | Cn | copernicium | 285 | 30(8) s |
| 113 | Nh | nihonium | 285 | 4.6(1.1) s |
|  |  |  | 286 | 12(5) s |
| 114 | Fl | flerovium | 289 | 2.1(6) s |
|  |  |  | 290 | 80(60) s |
| 115 | Mc | moscovium | 288 | 177(20) ms |
|  |  |  | 289 | 410(150) ms |
|  |  |  | 290 | 840(360) ms |
| 116 | Lv | livermorium | 291 | 26(12) ms |
|  |  |  | 292 | 16(6) ms |
|  |  |  | 293 | 70(30) ms |
| 117 | Ts | tennessine | 294 | 70(30) ms |
| 118 | Og | oganesson | 294 | 0.7(3) ms |

---

## Q2. PubChem Periodic Table

**Pages opened**

- https://pubchem.ncbi.nlm.nih.gov/periodic-table/ (accessed 2026-12-01; rendered in a browser, because the page is built with JavaScript)
- Bulk data, PUG REST: https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV (accessed 2026-12-01; 118 rows). JSON should be available at `/rest/pug/periodictable/JSON`, but I did not check that.
- Per-element records with provenance, PUG View: https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/6/JSON (C), and likewise `/element/3/` (Li), `/element/11/` (Na) and `/element/17/` (Cl) (accessed 2026-12-01). The human-readable version is https://pubchem.ncbi.nlm.nih.gov/element/6.
- Tried with no useful result: https://pubchem.ncbi.nlm.nih.gov/docs/periodic-table redirects to `/ptable/`. https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest is rendered with JavaScript; in its raw HTML I found no description of the `periodictable` endpoint.

**Key statement on the periodic-table page (paraphrased):** for details about where each property value comes from, use the individual element summary pages. The bulk table/CSV itself carries **no per-field citation**. The sources below come from matching CSV values against the per-element records for C, Li, Na and Cl. This is an inference from 4 elements, not a statement from PubChem.

**CSV columns:** AtomicNumber, Symbol, Name, AtomicWeight, CPKHexColor, ElectronConfiguration, Electronegativity, AtomicRadius, IonizationEnergy, ElectronAffinity, OxidationStates, StandardState, MeltingPoint, BoilingPoint, Density, GroupBlock, YearDiscovered.

| CSV field | Units / scale (as labelled on the periodic-table page) | Original source (from PUG View per-element records) |
|---|---|---|
| AtomicWeight | "Atomic Weight, u" | Unclear. The element record lists 4 values (CIAAW interval, Jefferson Lab, LANL, NIST). The CSV value does not always match any of them: Li is 7.0 in the CSV, while the record has 6.94 (LANL), 6.941 (JLab) and [6.938, 6.997] (CIAAW, NIST). Radioactive elements get an isotope mass (Tc 96.90636). |
| Electronegativity | "Electronegativity (Pauling Scale)" | "PubChem Elements", citing A.L. Allred, J. Inorg. Nucl. Chem. 1961, 17, 215 (DOI 10.1016/0022-1902(61)80142-5). The record also has Allen-scale values (L.C. Allen, JACS 1989, plus Mann/Meek/Allen 2000), which are not in the CSV. Blank for He, Ne, etc. |
| AtomicRadius | "Atomic Radius (van der Waals), pm" | Los Alamos National Laboratory (LANL) periodic table, labelled "(Van der Waals)". C 170, Li 182, Na 227 and Cl 175 match the CSV. The record *also* has "Empirical" radii (J.C. Slater, J. Chem. Phys. 1964, 41, 3199) and **"Covalent" radii (Cordero et al., Dalton Trans. 2008, 2832)**, which are **not** in the CSV. |
| IonizationEnergy | "Ionization Energy, eV" (**eV, not kJ/mol**; first ionization energy) | Jefferson Lab (education.jlab.org) values, rounded to 3 decimals (C 11.260, Li 5.392, Na 5.139, Cl 12.968). The record also has more precise NIST values (e.g. C 11.2602880 ± 0.0000011 eV, from NIST ASD / Haris & Kramida 2017). |
| ElectronAffinity | "Electron Affinity, eV" | "PubChem Elements", citing R.T. Myers, J. Chem. Educ. 1990, 67, 307 (C 1.263, Li 0.618, Cl 3.617). A second set comes from R.J. Zollweg, J. Chem. Phys. 1969. Blank for N, Be, He, Ne, etc. |
| StandardState | "Standard State" | Not traced. The record's "Physical Description" (Solid/Gas) is from Jefferson Lab. |
| GroupBlock | "Chemical Group / Family" | Not traced. Values such as "Alkali metal" do not appear in the 4 records I read. |
| MeltingPoint, BoilingPoint | "K" | Jefferson Lab (C: 3823 K and 4098 K, which match the CSV). |
| Density | "g/cm³" | Jefferson Lab (C 2.2670, which matches). |
| ElectronConfiguration | — | LANL in the record (the CSV formatting differs slightly). |
| OxidationStates | — | Jefferson Lab (C "+4, +2, -4", which matches). |
| YearDiscovered | — | Not traced. |

**Licensing notes seen in the records:** PubChem Elements data falls under NLM copyright (https://www.nlm.nih.gov/copyright.html). IUPAC/CIAAW contributions are CC BY-NC-ND 4.0. Jefferson Lab, LANL and NIST each link their own terms.

**Comparison of PubChem `AtomicWeight` with the CIAAW abridged table (machine comparison, 2026-12-01).** Five values fall outside the CIAAW abridged uncertainty: Fe 55.84 (CIAAW 55.845 ± 0.002), Cu 63.55 (63.546 ± 0.003), Br 79.90 (79.904 ± 0.003), Ru 101.1 (101.07 ± 0.02) and Sm 150.4 (150.36 ± 0.02). Another 49 are within the uncertainty but printed with different digits. Use CIAAW for atomic weights.

---

## Q3. NIST CODATA fundamental physical constants

**Adjustment shown:** each value page says "Source: 2022 CODATA". The index page https://physics.nist.gov/cuu/Constants/index.html (accessed 2026-12-01) says "CODATA Internationally recommended 2022 values" and "Last Update to Data Content: May 2024". It also says the 2026 adjustment is the next scheduled one, and that data for it must appear in a publication or preprint before 31 December 2026. **The 2026 values may be published soon. Re-check before launch.**

| Constant | Value, as shown | Unit | Uncertainty | URL (accessed 2026-12-01) |
|---|---|---|---|---|
| Avogadro constant, N_A | 6.022 140 76 × 10^23 | mol^-1 | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?na |
| Molar gas constant, R | 8.314 462 618... | J mol^-1 K^-1 | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?r |
| Faraday constant, F | 96 485.332 12... | C mol^-1 | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?f |
| Elementary charge, e | 1.602 176 634 × 10^-19 | C | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?e |
| Planck constant, h | 6.626 070 15 × 10^-34 | J Hz^-1 | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?h |
| Speed of light in vacuum, c | 299 792 458 | m s^-1 | (exact) | https://physics.nist.gov/cgi-bin/cuu/Value?c |

All six are marked "(exact)" for both standard uncertainty and relative standard uncertainty. The "..." on R and F is NIST's notation: the value is exact, because it is a product of defined constants, but its decimal expansion does not end. NIST gives h in J Hz^-1, which is numerically the same as J s.

---

## Q4. Thai element names

**Authoritative, openly readable sources found**

1. **ORST open-data CSV** "ชื่อธาตุ", on the Government Data Catalog: https://gdcatalog.go.th/dataset/gdpublish-orst-0501 (accessed 2026-12-01). The publisher is สำนักงานราชบัณฑิตยสภา (กองวิทยาศาสตร์). It says it comes from consideration by the คณะกรรมการบัญญัติศัพท์วิทยาศาสตร์. The licence is "Open Data Common", and the dataset was last updated 3 April 2566.
   CSV: https://orst.gdcatalog.go.th/dataset/7c814c3d-c50f-4b8f-aca7-e5182ba3ae83/resource/76156510-c9d4-4aee-8c29-8fac02075ddc/download/orst_0501.csv (read 2026-12-01).
   Its `source` column, for every row: ประกาศสำนักนายกรัฐมนตรี เรื่อง ศัพท์บัญญัติชื่อธาตุ (ประกาศในราชกิจจานุเบกษา วันที่ 25 กันยายน 2550). It has **111 rows, Z = 1–111**.
   The dataset page links the Royal Gazette document https://ratchakitcha.soc.go.th/documents/225982.pdf as further information. **I did not open this PDF.**
2. **ORST web page** "ชื่อธาตุพร้อมความหมายจากพจนานุกรม ๒๕๔๒" (element names with meanings, from the Royal Institute Dictionary BE 2542): https://www.orst.go.th/iwfm_modal.asp?i=6529482MTG5813223326234222622&m=n (accessed 2026-12-01). The same table is at http://legacy.orst.go.th/?page_id=637. It covers **Z = 1–109**. Entries 106–109 are marked "(ยังไม่ได้เพิ่มเติมในพจนานุกรมฯ)", meaning not yet added to the dictionary.

**Not found:** IPST (สสวท.) periodic table pages. My searches for ipst/scimath Thai element tables returned no IPST page, and I did not find a ratchakitcha/royin announcement for 112–118.
Searches tried: "ราชบัณฑิตยสภา ชื่อธาตุ ภาษาไทย ตารางธาตุ ประกาศ", "ราชบัณฑิตยสภา ชื่อธาตุใหม่ นิโฮเนียม …", "สสวท. ตารางธาตุ ชื่อธาตุภาษาไทย …", "ศัพท์บัญญัติชื่อธาตุ copernicium nihonium ราชบัณฑิตยสภา ประกาศ ราชกิจจานุเบกษา".

**Data-quality notes on the CSV**

- กำมะถัน (S) and ทองคำ (Au) are stored as NIKHAHIT + SARA AA (U+0E4D U+0E32) instead of SARA AM (U+0E33). They look the same but will not string-match. In the table below they are **normalized to U+0E33**, which is the only change made.
- The `element_roman` column has typos: "Califormium" for Cf and "Halfnium" for Hf. It also uses "Sulphur" and "Protoactinium (protactinium)". The Thai names are not affected.
- Some rows give an alternate name in parentheses: Al อะลูมิเนียม (อะลูมินัม), W ทังสเตน (วุลแฟรม), Pa โพรโทแอกทิเนียม (โพรแทกทิเนียม).

**Main table** (Thai name from the ORST CSV / 2007 Gazette. The last column shows the ORST dictionary-2542 page only where it differs.)

| Z | Symbol | English (CSV, as given) | Thai name (ORST CSV / Gazette 2550) | ORST dictionary-2542 page, if different |
|---|---|---|---|---|
| 1 | H | Hydrogen | ไฮโดรเจน |  |
| 2 | He | Helium | ฮีเลียม |  |
| 3 | Li | Lithium | ลิเทียม |  |
| 4 | Be | Beryllium | เบริลเลียม |  |
| 5 | B | Boron | โบรอน |  |
| 6 | C | Carbon | คาร์บอน |  |
| 7 | N | Nitrogen | ไนโตรเจน |  |
| 8 | O | Oxygen | ออกซิเจน |  |
| 9 | F | Fluorine | ฟลูออรีน |  |
| 10 | Ne | Neon | นีออน |  |
| 11 | Na | Sodium | โซเดียม |  |
| 12 | Mg | Magnesium | แมกนีเซียม |  |
| 13 | Al | Aluminium (Aluminum) | อะลูมิเนียม (อะลูมินัม) | อะลูมิเนียม |
| 14 | Si | Silicon | ซิลิคอน |  |
| 15 | P | Phosphorus | ฟอสฟอรัส |  |
| 16 | S | Sulphur | กำมะถัน (normalized) |  |
| 17 | Cl | Chlorine | คลอรีน |  |
| 18 | Ar | Argon | อาร์กอน |  |
| 19 | K | Potassium | โพแทสเซียม |  |
| 20 | Ca | Calcium | แคลเซียม |  |
| 21 | Sc | Scandium | สแกนเดียม |  |
| 22 | Ti | Titanium | ไทเทเนียม |  |
| 23 | V | Vanadium | วาเนเดียม |  |
| 24 | Cr | Chromium | โครเมียม |  |
| 25 | Mn | Manganese | แมงกานีส |  |
| 26 | Fe | Iron | เหล็ก |  |
| 27 | Co | Cobalt | โคบอลต์ |  |
| 28 | Ni | Nickel | นิกเกิล |  |
| 29 | Cu | Copper | ทองแดง |  |
| 30 | Zn | Zinc | สังกะสี |  |
| 31 | Ga | Gallium | แกลเลียม |  |
| 32 | Ge | Germanium | เจอร์เมเนียม |  |
| 33 | As | Arsenic | สารหนู |  |
| 34 | Se | Selenium | ซีลีเนียม |  |
| 35 | Br | Bromine | โบรมีน |  |
| 36 | Kr | Krypton | คริปทอน |  |
| 37 | Rb | Rubidium | รูบิเดียม |  |
| 38 | Sr | Strontium | สตรอนเชียม |  |
| 39 | Y | Yttrium | อิตเทรียม |  |
| 40 | Zr | Zirconium | เซอร์โคเนียม |  |
| 41 | Nb | Niobium | ไนโอเบียม |  |
| 42 | Mo | Molybdenum | โมลิบดีนัม |  |
| 43 | Tc | Technetium | เทคนีเชียม |  |
| 44 | Ru | Ruthenium | รูทีเนียม |  |
| 45 | Rh | Rhodium | โรเดียม |  |
| 46 | Pd | Palladium | แพลเลเดียม |  |
| 47 | Ag | Silver | เงิน |  |
| 48 | Cd | Cadmium | แคดเมียม |  |
| 49 | In | Indium | อินเดียม |  |
| 50 | Sn | Tin | ดีบุก |  |
| 51 | Sb | Antimony | พลวง |  |
| 52 | Te | Tellurium | เทลลูเรียม |  |
| 53 | I | Iodine | ไอโอดีน |  |
| 54 | Xe | Xenon | ซีนอน |  |
| 55 | Cs | Caesium (Cesium) | ซีเซียม |  |
| 56 | Ba | Barium | แบเรียม |  |
| 57 | La | Lanthanum | แลนทานัม |  |
| 58 | Ce | Cerium | ซีเรียม |  |
| 59 | Pr | Praseodymium | เพรซีโอดิเมียม |  |
| 60 | Nd | Neodymium | นีโอดิเมียม |  |
| 61 | Pm | Promethium | โพรมีเทียม |  |
| 62 | Sm | Samarium | ซาแมเรียม |  |
| 63 | Eu | Europium | ยูโรเพียม |  |
| 64 | Gd | Gadolinium | แกโดลิเนียม |  |
| 65 | Tb | Terbium | เทอร์เบียม |  |
| 66 | Dy | Dysprosium | ดีสโพรเซียม | ดิสโพรเซียม |
| 67 | Ho | Holmium | โฮลเมียม |  |
| 68 | Er | Erbium | เออร์เบียม |  |
| 69 | Tm | Thulium | ทูเลียม |  |
| 70 | Yb | Ytterbium | อิตเทอร์เบียม |  |
| 71 | Lu | Lutetium | ลูทีเชียม |  |
| 72 | Hf | Halfnium | แฮฟเนียม |  |
| 73 | Ta | Tantalum | แทนทาลัม |  |
| 74 | W | Tungsten (Wolfram) | ทังสเตน (วุลแฟรม) | ทังสเตน |
| 75 | Re | Rhenium | รีเนียม |  |
| 76 | Os | Osmium | ออสเมียม |  |
| 77 | Ir | Iridium | อิริเดียม |  |
| 78 | Pt | Platinum | แพลทินัม |  |
| 79 | Au | Gold | ทองคำ (normalized) |  |
| 80 | Hg | Mercury | ปรอท |  |
| 81 | Tl | Thallium | แทลเลียม |  |
| 82 | Pb | Lead | ตะกั่ว |  |
| 83 | Bi | Bismuth | บิสมัท |  |
| 84 | Po | Polonium | พอโลเนียม |  |
| 85 | At | Astatine | แอสทาทีน |  |
| 86 | Rn | Radon | เรดอน |  |
| 87 | Fr | Francium | แฟรนเซียม |  |
| 88 | Ra | Radium | เรเดียม |  |
| 89 | Ac | Actinium | แอกทิเนียม |  |
| 90 | Th | Thorium | ทอเรียม |  |
| 91 | Pa | Protoactinium (protactinium) | โพรโทแอกทิเนียม (โพรแทกทิเนียม) | โพรโทแอกทิเนียม |
| 92 | U | Uranium | ยูเรเนียม |  |
| 93 | Np | Neptunium | เนปทูเนียม |  |
| 94 | Pu | Plutonium | พลูโทเนียม |  |
| 95 | Am | Americium | อะเมริเซียม |  |
| 96 | Cm | Curium | คูเรียม |  |
| 97 | Bk | Berkelium | เบอร์คีเลียม |  |
| 98 | Cf | Califormium | แคลิฟอร์เนียม |  |
| 99 | Es | Einsteinium | ไอน์สไตเนียม |  |
| 100 | Fm | Fermium | เฟอร์เมียม |  |
| 101 | Md | Mendelevium | เมนเดเลเวียม | เมนเดลีเวียม |
| 102 | No | Nobelium | โนเบเลียม |  |
| 103 | Lr | Lawrencium | ลอว์เรนเซียม |  |
| 104 | Rf | Rutherfordium | รัทเทอร์ฟอร์เดียม |  |
| 105 | Db | Dubnium | ดุบเนียม |  |
| 106 | Sg | Seaborgium | ซีบอร์เกียม |  |
| 107 | Bh | Bohrium | โบห์เรียม |  |
| 108 | Hs | Hassium | ฮัสเซียม | ฮาสเซียม |
| 109 | Mt | Meitnerium | ไมต์เนเรียม |  |
| 110 | Ds | Darmstadtium | ดาร์มสตัดเทียม | not on page |
| 111 | Rg | Roentgenium | เรินต์เกเนียม | not on page |

**Z = 112–118: UNVERIFIED, from a non-authoritative page.** These come from https://sci.rmutp.ac.th/woravith/?page_id=2102 (accessed 2026-12-01), a personal page of a lecturer at Rajamangala University of Technology Phra Nakhon. The page says its Thai names follow ศัพท์บัญญัติ สำนักงานราชบัณฑิตยสภา, but cites no specific announcement. Do not publish these as official until an ORST source is found.

| Z | Symbol | English | Thai (unverified) |
|---|---|---|---|
| 112 | Cn | Copernicium | โคเปอร์นิเซียม |
| 113 | Nh | Nihonium | นิโฮเนียม |
| 114 | Fl | Flerovium | ฟลีโรเวียม |
| 115 | Mc | Moscovium | มอสโคเวียม |
| 116 | Lv | Livermorium | ลิเวอร์มอเรียม |
| 117 | Ts | Tennessine | เทนเนสซีน |
| 118 | Og | Oganesson | โอกาเนสซอน |

---

## Q5. Covalent, metallic and ionic radii: candidate sources

Values are not copied here.

| Need | Candidate URL (accessed 2026-12-01) | What it tabulates | Stated original source | Notes |
|---|---|---|---|---|
| Covalent radii | PubChem PUG View per element, e.g. https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/element/6/JSON, under "Atomic Radius" → "Covalent Atomic Radius" | Single-bond covalent radius in pm with uncertainty. C is given per hybridization: "76(1)[sp3], 73(2)[sp2], 69(1)[sp]". | B. Cordero et al., "Covalent radii revisited", Dalton Trans. 2008, 2832–2838, DOI 10.1039/b801115j | Machine-readable. NLM copyright page applies. The same record also has "Empirical" radii from J.C. Slater, J. Chem. Phys. 1964, 41, 3199, a possible "atomic radius" for trends. |
| Covalent radii | https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Atomic_and_Molecular_Properties/A3%3A_Covalent_Radii | Z 1–118. Columns: Single bonds [1], Single bonds [2], Double [2], Triple [2]. Many cells are "-". **Units are not stated on the page; the values look like pm.** | [1] Cordero et al. 2008 (as above). [2] P. Pyykkö & M. Atsumi, Chem. Eur. J. 2009, 15, 12770, DOI 10.1002/chem.200901472 | CC BY-NC-SA 4.0. It still shows the old placeholder "Uuo" for element 118. Spot check: C 76/75/67/60 and Cl 102/99/95/93. The Cordero C (76) and Cl (102) values match PubChem. |
| Ionic radii (Shannon) | http://abulafia.mt.ic.ac.uk/shannon/ (index); per element http://abulafia.mt.ic.ac.uk/shannon/radius.php?Element=Na | For each ion: charge, coordination number (IV, VI, VIII…), spin state, **crystal radius** and **ionic radius**. Units are Å (the page has no units label; e.g. Na+ in VI coordination is 1.16 crystal and 1.02 ionic). | R.D. Shannon, "Revised Effective Ionic Radii and Systematic Studies of Interatomic Distances in Halides and Chalcogenides", Acta Cryst. A32, 751–767 (1976) | Imperial College (Atomistic Simulation Group) site, served over plain http. It has a no-responsibility disclaimer and no licence statement. **The owner must choose a coordination number (usually VI) and crystal vs ionic radius.** |
| Ionic radii (secondary) | https://chem.libretexts.org/Courses/Ursinus_College/CHEM322%3A_Inorganic_Chemistry/01%3A_Atomic_Structure/1.04%3A_Periodic_Properties_of_the_Elements/1.4.04%3A_Covalent_and_Ionic_Radii | Figure/table of atomic and ionic radii (Å) for periods 1–4. "cn6" marks coordination 6; hs/ls mark spin. The data is in images. | Cordero 2008; Shannon 1976 (DOI 10.1107/S0567739476001551); Wikipedia | Page CC BY-SA 4.0, but the figures are credited "CC-NC-BY-SA". Secondary source, so lower priority. |
| Metallic radii | https://winter.group.shef.ac.uk/webelements/periodicity/metallic_radius/ | Metal–metal distance for 12-coordinate metals near ambient temperature, in pm. The values are shown in graphics/links, not as text. | G.W.C. Kaye & T.H. Laby, *Tables of physical and chemical constants*, 15th ed., 1993; W.W. Porterfield, *Inorganic chemistry, a unified approach*, 1984 | "All rights reserved" (WebElements, M.J. Winter). Cite it and do not bulk-copy. **I found no openly licensed metallic-radius table.** |

LibreTexts' Reference Tables index (https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Atomic_and_Molecular_Properties) has tables A1–A9, which include covalent radii, electronegativity, ionization energies and electron affinities. It has **no** metallic-radius or ionic-radius table.
