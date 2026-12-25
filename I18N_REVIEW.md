# EN / HA i18n — native-speaker review sheet

Branch: `arena/69991641-amratmodelcollege` (follow-up to the merged EN/HA toggle) · Date: 2026-12-23 · Status: **Hausa drafts below still need native-speaker verification**

> 2026-12-23 terminology fix: all Hausa Apply labels now read **Neman Shiga** (navbar, hero CTA, drawer, home, course cards, apply modal).
>
> **Fee term to unify (next sprint):** the home card uses `Kuɗin aikace` (`home.madobiBullet3`) while Programs uses `KUƊIN NEMAN SHIGA` (`programs.feeLabel`). Pick one Hausa fee term with the native-speaker reviewer and update both keys.
>
> **Support glossary (2026-12-23):** `Tallafi` replaced by **Taimako** in footer support labels (`footer.directSupport` → `Taimakon Kai Tsaye`, `footer.whatsappSupport` → `Taimakon WhatsApp`). Campus labels audited for consistency: `footer.collegeLabel`=`Kwaleji`, `footer.schoolLabel`=`Makaranta`, `footer.contactTitle`=`TUNTUƁA`, `footer.locations` uses `Harabobin` (matching `nav.campuses`), singular campus contexts use `Harabar` — no changes needed.

## Provenance (read first)

- No translation API and no verified Hausa glossary exists in this repo or
  environment (repo searched; no glossary/API found, no external translation
  service was used). **Nothing in `src/i18n.js` is machine-translated or
  verified.**
- Hausa values are first-draft wording written for simple, everyday UI
  language, plus the exact core phrases supplied in the project brief.
- **Every Hausa draft below needs review by a native Hausa speaker
  (Kano/Northern Nigeria) before official/production use**, especially
  anything touching admissions, fees, or student records.
- Confidence key: **Provided** = wording given in the project brief ·
  **Draft–Med** = everyday vocabulary, likely correct in context ·
  **Draft–Low** = word choice/order uncertain, expect correction ·
  **Kept EN** = intentionally left English (see policy) — do not translate
  without a verified glossary/legal review.

## Policy applied

Kept identical in EN and HA: proper nouns & acronyms (`AMCOHSAT`, `Madobi`,
`Zuwo`, `Kiru`, `CHEW & J-CHEW`, `WAEC/NECO`, `RC. 8157490`, ₦5,000,
emails, phone numbers), official programme/course titles and credentials
in `src/data.js`, class/session/subject **stored values**, legacy/college
printable admission slips and the report sheet, and the legal applicant
statement. The shared Amrat Model College Kano school form and the dedicated
SSS/Islamiyya forms localize their field and official-use labels (listed below),
while proper nouns, stored values, addresses, phone numbers and fees remain
unchanged. Hausa display
descriptions, durations, modes and entry text in `src/data.js` are drafts for
native-speaker review.
Language switching changes display labels only — stored form values
(course ids, mode values, gender, class names, enquiry topics) never change.

Course data contains 12 official course groups and 14 selectable track
options. Existing option ids remain stable; old full course titles are
aliases for compatibility with previously stored records, not replacement
form values.

## Core phrases provided in the brief

| Key | English source | Hausa draft | Status / confidence |
|---|---|---|---|
| `nav.programs` | Programs | Shirye-shirye | Provided in brief — verify in context |
| `common.back` | ← Back | ← Koma Baya | Provided in brief |
| `contact.title` | Campuses & Contact | Harabobi & Tuntuɓe Mu | Provided (`Tuntuɓe Mu`); `Harabobi` = Draft–Low |
| `nav.mottoShort` / `nav.motto` | Health is Wealth | Lafiya ita ce Arziki | Provided in brief |
| `nav.apply` / `nav.applyForAdmission` | Apply / Apply for Admission | Neman Shiga / Neman Shiga | Stakeholder terminology fix 2026-12-23 (short Apply corrected to match, 2026-12-23) — confirm in context |

## Navbar, drawer, footer, common UI

| Key | English source | Hausa draft | Status / confidence |
|---|---|---|---|
| `nav.home` | Home | Gida | Draft–Med |
| `nav.campuses` | Campuses | Harabobi | Draft–Low (campus wording) |
| `nav.checkResult` | Check Result | Duba Sakamako | Draft–Med |
| `lang.label` | Language | Harshe | Draft–Med |
| `footer.directSupport` | Direct Support | Taimakon Kai Tsaye | User-confirmed 2026-12-23 (glossary: **Taimako** = support/help) |
| `footer.whatsappSupport` | WhatsApp Support | Taimakon WhatsApp | User-confirmed 2026-12-23 (was `Tallafin WhatsApp`; glossary unified to **Taimako**) |
| `footer.contactTitle` | CONTACT | TUNTUƁA | Draft–Med (from `Tuntuɓe Mu`) |
| `footer.collegeLabel` / `footer.schoolLabel` | College / School | Kwaleji / Makaranta | Draft–Med |
| `footer.programmesTitle` | OUR PROGRAMMES | SHIRYE-SHIRYENMU | Draft–Med |
| `footer.onlineAdmission` | Online Admission | Neman Shiga Ta Intanet | Draft–Low |
| `footer.copyrightTail` | …All rights reserved. | …Duk haƙƙoƙi sun kasance. | Draft–Low (legal wording) |
| `drawer.contactNumbers` | Contact Numbers | Lambobin Tuntuɓa | Draft–Med |
| `programs.title` (footer link) | Programs & Courses | Shirye-shirye & Darussa | Draft–Low (`Darussa`)

## Stats strip, home, Programs & Courses page

| Key | English source | Hausa draft | Status / confidence |
|---|---|---|---|
| `stats.s1Title` | Accredited Health Programmes | Shirye-shiryen Lafiya Masu Izini | Draft–Low (accreditation term) |
| `stats.s1Sub` | 12 courses · 14 track options | Shirye-shirye 12 · Zaɓuɓɓuka 14 | Draft–Low |
| `stats.s2Title` / `stats.s2Sub` | Full & Part-Time / Mon–Fri · Fri–Sun study options | Cikakken Lokaci & Bangare / Litinin–Juma’a · Juma’a–Lahadi… | Draft–Low (weekday names Draft–Med) |
| `stats.s3Sub` | Plus Islamiyya section | Tare da sashen Islamiyya | Draft–Med |
| `stats.s4Sub` | Fully registered institution | Cikakkiyar cibiya mai rijista | Draft–Low |
| `programs.sub`, `home.*` body copy | Programme/admission sentences | Corresponding Hausa sentences in `src/i18n.js` | Draft–Low — review whole sentences |
| `programs.entryTitle` | Entry Requirements | Abubuwan Da Ake Buƙata Don Shiga | Draft–Low (admin term) |
| `programs.entry1–3` | Credit/pass requirements (WAEC/NECO kept) | Frame translated, credits kept EN | Draft–Low |
| `programs.modesTitle` / `programs.feeLabel` | Study Modes & Fees / APPLICATION FEE (NON-REFUNDABLE) | Hanyoyin Karatu & Kuɗaɗen Karatu / KUƊIN NEMAN SHIGA (BA A MAYARWA) | Draft–Low (fee/refund admin wording — verify carefully) |
| `courses.duration` / `courses.studyMode` / `courses.entryRequirement` | Duration / Study Mode / Entry Requirement | Tsawon Lokaci / Hanyar Karatu / Sharɗin Shiga | Draft–Med / Draft–Low / Draft–Low |
| `courses.selectApply` | Select & Apply → | Zaɓa & Neman Shiga → | Draft–Med (terminology updated 2026-12-23) |

## Hero slides (all 8 — badge + title + text)

Images, positions, dots, and the 3.8s timer are unchanged (`src/slides.js`);
only wording below is keyed by slide id in `src/i18n.js` (`hero.<id>.*`).

| Slide | English source (summary) | Hausa draft (summary) | Status / confidence |
|---|---|---|---|
| `welcome` | Welcome to AMCOHSAT Kano / motto line | Marhaba zuwa AMCOHSAT Kano / …ma’aikatan lafiya… Takenmu: “Lafiya ita ce Arziki.” | Draft–Med (motto Provided) |
| `diploma` | Health Sciences Labs & Programmes + 12 courses / 14 track options | Badge/title **Kept EN**; HA frame uses `Shirye-shirye 12` and `Zaɓuɓɓuka 14` | Kept EN (clinical terms) + Draft–Low frame |
| `nursery-primary` | Nursery & Primary Classes… | Ajujuwa na Nursery & Primary… | Draft–Low |
| `secondary` | Secondary School (JSS & SSS)… | Makarantar Secondary (JSS & SSS)… | Draft–Low |
| `islamiyya` | Islamiyya Studies… Qur’an, Hadith… | Karatu na Islamiyya… (subject names kept) | Draft–Low |
| `madobi` | Madobi College Campus… | Harabar Kwalejin Madobi… | Draft–Low |
| `zuwo-kiru` | Zuwo–Kiru School Campus… | Harabar Makarantar Zuwo–Kiru… | Draft–Low |
| `clinical` | Clinical & Community Training… | Badge/title **Kept EN**; text frame with “marasa lafiya / dakin gwaji” | Kept EN (clinical) + Draft–Low frame |

HA hero copy length is within +12% of EN per slide; longest HA token is
16 characters — no layout space was reserved differently (see Checks).

## Admission Wizard labels (`wizard.*`, `review.*`)

| Key(s) | English source | Hausa draft | Status / confidence |
|---|---|---|---|
| `wizard.step2`, `wizard.sectionA` | Applicant Details / Section A — Applicant Personal Details | Bayanan Mai Nema / Sashi A — Bayanan Kan Mai Nema | Draft–Med / Draft–Low |
| `wizard.step1Diploma` / `wizard.step1School` | Program & Session / Class & Session | Shiri & Zama / Aji & Zama | Draft–Low (session wording) |
| `wizard.fullName`, `common.phoneNumber` | Full Name * / Phone Number * | Cikakken Suna * / Lambar Waya * | Draft–Med |
| `wizard.gender` + `genderMale/Female` | Gender * / Male / Female | Jinsi * / Namiji / Mace | Draft–Med (values stay `Male`/`Female`) |
| `wizard.dob`, `wizard.pob`, `wizard.state` | Date of Birth / Place of Birth / State | Ranar Haihuwa / Wurin Haihuwa / Jiha | Draft–Med |
| `wizard.nationality` | Nationality | Asalin Ƙasa | Draft–Low |
| `wizard.address` | Residential Address | Adireshin Gida | Draft–Med |
| `wizard.occupation` / `wizard.relationship` | Occupation / Relationship | Sana’a / Dangantaka | Draft–Med / Draft–Low |
| `wizard.passportLabel`, `photoUpload`, `photoRemove` | Passport Photograph / Tap to upload photo / Remove photo | Hoton Fasfo / Danna don loda hoto / Cire hoto | Draft–Med / Draft–Low / Draft–Med |
| `wizard.stepOf` / `wizard.continue` / `wizard.submit` | Step {n} of 5 / Continue → / Submit Application ✓ | Mataki {n} cikin 5 / Ci Gaba → / Aika Aikace ✓ | Draft–Med |
| `wizard.feesPayment`, `wizard.feeNonRefundable` | Fees & Payment / (non-refundable) | Kuɗaɗe & Biya / (ba a mayar da shi) | Draft–Low (fee wording — verify) |
| `wizard.mode*Title/Sub` | Full Time / Part Time / Full School Day / Islamiyya Classes (+ weekday subs) | Cikakken Lokaci / Bangaren Lokaci / Cikakkiyar Ranar Makaranta / Ajujuwa na Islamiyya | Draft–Low (display only; stored mode values stay EN) |
| `wizard.certTitle*`, `certSub*`, `schoolCol*` | Certificate/subject/attendance headings | Bayanan Shaida Da Maki / Darussan… / SUNAN MAKARANTAR DA AKA HALARTA… | Draft–Low (certificate wording) |
| `wizard.signatureLabel`, `wizard.date`, `wizard.agree` | Signature (type full name) / Date / agreement checkbox | Sa Hannun Mai Nema… / Kwanan Wata / Na karanta, kuma na yarda… | Draft–Low — **consent wording: verify before relying on it** |
| `review.*` | Review-screen labels (category, applicant, campus, phone…) | Rukunin Shiga, Mai Nema, Haraba, Waya… | Draft–Low |

Remaining `wizard.*` / `contact.*` / `results.*` / `home.*` / `toast.*`
keys in `src/i18n.js` follow the same rule: **any HA value not marked
“Provided” above is Draft and needs native-speaker verification.** Keys
are grouped by prefix in the dictionary so a reviewer can work through
`src/i18n.js` top-to-bottom; EN and HA key sets are identical.

## Shared Amrat Model College Kano school form (2026-12-25)

These are first-draft Hausa labels for the new school-only panel and its
printable/PDF counterpart. They are **not native-speaker verified**. Proper
names, the official address/phone numbers, class values, session values and
`₦1000` remain unchanged in both languages.

| Key(s) | Hausa draft(s) | Status / confidence |
|---|---|---|
| `school.panelTitle` / `school.panelSubtitle` / `school.changeCategory` | Neman Shiga na Makaranta / Pre-Nursery, Nursery, Primary & JSS / Canza Rukuni | Draft–Med |
| `school.pageSubtitle` | Fom ɗin neman shiga don Pre-Nursery, Nursery, Primary da JSS — Amrat Model College Kano, Zuwo Town, Kiru L.G.A, Jihar Kano · Kuɗi ₦1000 | Draft–Low (long official sentence) |
| `school.section` / `school.formNo` / `school.admissionForm` / `school.fee` / `school.passport` | SASHA / Lambar Fom: / FOM ɗIN NEMAN SHIGA / Kuɗi / HOTON FASFO | Draft–Med |
| `school.studentInfo` / `school.parentInfo` / `school.admissionInfo` | BAYANAN DALIBI / BAYANAN UBA / MAJI KULA / BAYANAN NEMAN SHIGA | Draft–Low (guardian wording) |
| `school.name` / `school.address` / `school.dob` / `school.gender` | SUNA / ADIRESHI / RANAR HAIHUWA / JINSI | Draft–Med |
| `school.phoneNo` / `school.occupation` | LAMBAR WAYA / SANA'A | Draft–Med |
| `school.previousSchool` / `school.classToBeAdmitted` / `school.session` | MAKARANTAR DA AKA HALARTA / AJI DA AKA SHIGA / ZAMAN | Draft–Low |
| `school.officialUse` | DON AIKAN OFISIN KAWAI | Draft–Low |
| `school.admitted` / `school.notAdmitted` / `school.classAdmitted` | AN SHIGA / BA AN SHIGA / AJI DA AKA SHIGA | Draft–Low (official-use wording) |
| `school.checkedBy` / `school.sign` / `school.date` | WANDA YA DUBA / SA HANNU / Kwanan Wata | Draft–Med |
| `school.printPdf` / `school.viewAdmin` | Buga / Adana PDF / Duba a Ofishin Gudanarwa | Draft–Med |
| `school.successNote` | Buga wannan fom ku kawo hoton fasfo na baya-bayan nan zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Kuɗi: ₦1000. | Draft–Low |
| `school.fixErrors` / `school.requiredError` | Da fadir abubuwan da suka faru: / Da fadir du kan abubuwan da ake buƙata. | Draft–Med |
| `school.invalidPhone` / `school.invalidDob` | Shigar lambar waya daidai. / Ranar haihuwa ba ta kamata ta kasance gaba. | Draft–Med |
| `school.photoAttached` / `school.photoError` / `school.legacyNote` | An haɗa hoton fasfo. / Hoton da aka zaɓa ba a iya karantawa ba. / Zaɓen SSS zai buɗe fom ɗin aikace na yanzu. | Draft–Med / Draft–Low |

Related admission-copy updates: `home.step1Text` → “Zaɓi rukuni ku kammala
fom ɗin neman shiga ta intanet.”; `adm.sideNote` → “Fom ɗin neman shiga ta
intanet”; `applyModal.sub` → “Zaɓi rukuni don buɗe fom ɗin neman shiga tare da
an riga an zaɓe shi.”; `applyModal.nurseryDesc` → “Pre-Nursery, Nursery 1 &
Nursery 2 · Harabar Zuwo, Kiru”; `applyModal.islamiyyaDesc` keeps the official
Qur'an/Hadith/Huruff/Hisnul Muslim names unchanged. These remain drafts for the
same review.

### Apply selector section headings (2026-12-25)

| Key | Hausa draft | Status / confidence |
|---|---|---|
| `applyModal.sectionASchool` | Sashi A — Ilimin Makaranta: Pre-Nursery, Nursery, Primary & Secondary | Draft–Med |
| `applyModal.sectionBCollege` | Sashi B — Kwaleji & Kimiyyar Lafiya | Draft–Med |

### Dedicated SSS and Islamiyya admission forms (2026-12-25)

These labels belong to the new `src/sss-admission.js` and
`src/islamiyya-admission.js` panels and their separate printable templates.
They are first drafts and need native-speaker review. Stored class/stage,
mode, gender, session and subject values do not change with the language;
SSS display labels are `SSS1`–`SSS3` while stored values remain `SSS 1`–`SSS 3`.

| Key(s) | Hausa draft(s) | Status / confidence |
|---|---|---|
| `dedicated.feeOffice` / `dedicated.email` / `dedicated.schedule` | Tabbatar a Ofishin Makaranta / EMAIL / JADAWALI | Draft–Med |
| `sss.panelTitle` / `sss.panelSubtitle` | Neman Shiga na Sakafi / SSS 1–3 · Harabar Zuwo, Kiru | Draft–Med |
| `sss.pageSubtitle` | Fom ɗin neman shiga don Makarantar Sakafi (SSS 1–3) — Amrat Model College Kano, Zuwo Town, Kiru L.G.A, Jihar Kano | Draft–Low (long official sentence) |
| `sss.documentHeader` / `sss.levels` | MAKARANTAR SAKAFI (SSS 1–3) / SSS1 · SSS2 · SSS3 · Harabar Zuwo, Kiru | Draft–Med |
| `sss.classLabel` / `sss.scheduleLabel` / `sss.modeLabel` | AJI DA AKA SHIGA (SSS) / JADAWALI / Cikakkiyar Ranar Makaranta (Litinin – Juma’a) | Draft–Med / Draft–Low |
| `sss.successNote` | Buga wannan fom ku kawo hoton fasfo na baya-bayan nan zuwa ofishin makaranta a Zuwo, Kiru L.G.A. Ana tabbatar da kuɗaɗe a ofishin makaranta. | Draft–Low |
| `islamiyya.panelTitle` / `islamiyya.panelSubtitle` | Neman Shiga na Islamiyya / Qur'an · Hadith · Huruff · Hisnul Muslim | Draft–Med (subject names kept) |
| `islamiyya.pageSubtitle` | Fom ɗin neman shiga don Sashen Islamiyya — Amrat Model College Kano, Zuwo Town, Kiru L.G.A, Jihar Kano | Draft–Low (long official sentence) |
| `islamiyya.documentHeader` / `islamiyya.levels` | SASHEN ISLAMIYYA / Qur'an · Hadith · Huruff · Hisnul Muslim | Draft–Med (subject names kept) |
| `islamiyya.stageLabel` / `islamiyya.scheduleLabel` / `islamiyya.modeLabel` | MATAKI / AJI DA AKA SHIGA / JADAWALI / Ajujuwa na Islamiyya (Qur'an & Islamic Studies) | Draft–Low |
| `islamiyya.subjectsTitle` / `islamiyya.subjectsHint` | SHIRYE-SHIRYEN / DARUSSAN ISLAMIYYA / Qur'an · Hadith · Huruff · Hisnul Muslim — maki ba lallai ba ne | Draft–Low |
| `islamiyya.successNote` / `islamiyya.stageAdmitted` | Buga wannan fom ku kawo hoton fasfo… / MATAKI DA AKA SHIGA | Draft–Low |

## Intentionally kept in English (both languages)

| String group | Reason |
|---|---|
| `AMCOHSAT`, institution/college/school proper names, `Madobi`, `Zuwo`, `Kiru`, addresses, emails, phones, `RC. 8157490`, `₦5,000` | Proper nouns / contact details |
| Course titles, tags and credentials (`src/data.js` COURSES) | Official academic names/credentials — kept English; HA display copy is reviewed separately |
| `CHEW & J-CHEW`, `MLT`, `WAEC/NECO`, grades (`A1`…`F9`), `C.A./Exam` marks | Credentials / exam terminology |
| Class names (`Nursery 1`…`SSS 3`), session years, WAEC subject names, stored mode/gender/topic values | Stored data values — changing them would corrupt records/comparisons |
| Category names in selects/picker titles (`Nursery`, `Primary`, `Secondary`, `Islamiyya`, `Health Sciences`) and Islamiyya subject names | Proper section/subject names |
| Legacy/college printable admission slip (`slipHTML`) and report sheet (`reportHTML`) | Official documents — remain English until an officially approved Hausa version exists; the new shared school form labels are localized separately below |
| Legal applicant statement (`DIPLOMA_STATEMENT` / `SCHOOL_STATEMENT`) | Legal wording — do not guess-translate |
| Wizard validation messages, `SITTING n`, `Session`, `Email`, `Guardian`, `O-Level`, `Course of Choice`, `Study Mode` labels | Admin/legal terms pending verified glossary |
| Admin view chrome, photo `alt` texts, hero Prev/Next aria-labels | Internal staff UI / accessibility text kept EN |

## Checks performed (2026-12-23, this branch)

- `npm run build` passes (Vite/Rollup).
- Key parity: EN and HA dictionaries have identical key sets; every
  `data-i18n*` key in `index.html` and every `t()` key in JS resolves in both
  languages.
- EN fidelity: with language = EN, every static element's text/placeholder
  is byte-for-byte the pre-i18n English (verified against original markup).
- Functional (real Vite bundle executed in a DOM): EN↔HA switch updates the
  active hero slide in place, stats strip, course cards, drawer/footer
  labels, route `<title>`, wizard labels/modes/fees, results class options;
  typed wizard name and selected course (`pharmacy`) survive toggles;
  gender/topic/class stored values unchanged; school-category switch then
  HA works; legal statement stays EN; **0 runtime errors**.
- Persistence: choice stored in `localStorage` (`amcohsat_lang_v1`),
  restored on reload, both pill instances synced (`aria-pressed`).
- Layout preserved: split hero, 8 slides @ 3.8s, sticky white navbar, `≡`
  drawer, `← Back` buttons, stats strip, footer icons, colours and routes
  untouched. Toggle is `min-height: 36px`, active state `#000B5C` + white
  text, shown in the navbar ≥md and at the top of the drawer (all sizes).
- 2026-12-23 refinement: all Hausa Apply labels read `Neman Shiga`; the
  `EN | HA` pill is now visible in the mobile navbar (<md, compact 34px)
  synced with the drawer pill; compact `AMCOHSAT / Kano` lockup below `sm`
  (full lockup from `sm`, desktop links from `lg`) so the 375px header fits
  in Hausa without truncating the brand. Re-verified: build passes, EN/Ha
  key parity holds, EN markup fidelity clean, 28/28 functional assertions
  pass with 0 runtime errors.
- **Limitation:** no headless Chromium was available in the sandbox
  (missing system libraries), so pixel screenshots / `scrollWidth`
  overflow measurement at 375px & 1280px could not be executed here. HA
  strings were length-audited against EN (hero +0–12%, longest token 16
  chars) and all containers wrap normally — please do a final visual
  pass at 375px and 1280px on the preview before merging.

## Dedicated admission verification (2026-12-25)

- `npm run build` passes with Vite 5.4.21; EN/HA dictionary key parity holds.
- Chromium verified SSS 1–3 and Islamiyya routing, display-versus-stored SSS
  values, legacy `SSS1` draft compatibility, draft restore after reload, and
  school-to-SSS transition data carry.
- Dedicated success, admin slip viewing, print/PDF output and A4 PDF generation
  passed for both sections; each generated PDF has one page.
- 360px EN/HA layout checks found no horizontal overflow. External HTTPS
  requests were stubbed; application console/page error lists were empty.
- The shared `src/school-admission.js` and `src/data.js` hashes remained
  unchanged. A repeated College template fixture remained byte-identical to
  its pre-change output.

## Before merging to `main`

1. Native Hausa speaker (Kano) reviews every Draft row above, especially
   fees, entry requirements, the agreement checkbox, and hero sentences.
2. Confirm `Haraba/Harabobi` (campus), `Rukuni` (category), `Zama/Zango`
   (session/term), and `Shaida` (certificate) are the institution's
   preferred terms — or replace them in `src/i18n.js` only.
3. Visual check at 375px (drawer pill, hero, stats) and 1280px (navbar pill).
