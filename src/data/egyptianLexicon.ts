export type LexiconPartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'title'
  | 'formula'
  | 'divine_name';

export type LexiconCategoryGroup =
  | 'royal_formulas'
  | 'titles_blessings'
  | 'deities'
  | 'toponyms'
  | 'lexicon_roots';

export type LexiconVerificationStatus =
  | 'Attested Lexicon Entry'
  | 'Attested Monumental Formula';

export interface EgyptianLexiconEntry {
  id: string;
  headword: string;
  gardinerSequence: string[];
  variants?: string[][];
  transliteration: string;
  meaningAr: string;
  meaningEn: string;
  partOfSpeech: LexiconPartOfSpeech;
  categoryGroup: LexiconCategoryGroup;
  grammarNoteAr: string;
  grammarNoteEn: string;
  epigraphicPurposeEn: string;
  epigraphicPurposeAr: string;
  period: 'Middle Egyptian';
  reference: string;
  dictionarySource: string;
  attestedUsageEn: string;
  attestedUsageAr: string;
  alternativeInterpretationsEn: string;
  alternativeInterpretationsAr: string;
  verificationStatus: LexiconVerificationStatus;
  verificationStatusAr: string;
  isVerifiedCompletePhrase: boolean;
  allowedDeterminatives: string[];
  touristContextEn: string;
  touristContextAr: string;
}

const FAULKNER_GARDINER_SOURCE =
  'Faulkner, Concise Dictionary of Middle Egyptian / Gardiner, Egyptian Grammar';

interface RawLexiconInput {
  id: string;
  headword?: string;
  gardinerSequence: string[];
  variants?: string[][];
  transliteration: string;
  meaningAr: string;
  meaningEn: string;
  partOfSpeech: LexiconPartOfSpeech;
  categoryGroup?: LexiconCategoryGroup;
  grammarNoteAr: string;
  grammarNoteEn: string;
  epigraphicPurposeEn?: string;
  epigraphicPurposeAr?: string;
  attestedUsageEn: string;
  attestedUsageAr: string;
  alternativeInterpretationsEn: string;
  alternativeInterpretationsAr: string;
  isVerifiedCompletePhrase: boolean;
  allowedDeterminatives: string[];
  touristContextEn: string;
  touristContextAr: string;
}

function inferCategoryGroup(raw: RawLexiconInput): LexiconCategoryGroup {
  if (raw.categoryGroup) return raw.categoryGroup;
  if (raw.id.startsWith('toponym-') || raw.id === 'noun-kmt') return 'toponyms';
  if (raw.partOfSpeech === 'divine_name') return 'deities';
  if (raw.partOfSpeech === 'formula') return 'royal_formulas';
  if (raw.partOfSpeech === 'title') return 'titles_blessings';
  return 'lexicon_roots';
}

function buildDistinctEpigraphicPurpose(raw: RawLexiconInput): { en: string; ar: string } {
  if (raw.epigraphicPurposeEn && raw.epigraphicPurposeAr) {
    return { en: raw.epigraphicPurposeEn, ar: raw.epigraphicPurposeAr };
  }
  const usagePrefixEn =
    raw.partOfSpeech === 'formula'
      ? 'Architectural & Ritual Function: '
      : raw.partOfSpeech === 'title'
      ? 'Royal Protocol & Monumental Role: '
      : raw.partOfSpeech === 'divine_name'
      ? 'Temple Cult & Iconographic Role: '
      : 'Monumental Inscription Context: ';
  const usagePrefixAr =
    raw.partOfSpeech === 'formula'
      ? 'الوظيفة المعمارية والطقسية للنقش: '
      : raw.partOfSpeech === 'title'
      ? 'البروتوكول الملكي والدور الأثري للقب: '
      : raw.partOfSpeech === 'divine_name'
      ? 'الوظيفة التعبدية والأيقونية في المعبد: '
      : 'السياق الأثري والنقشي للكلمة: ';

  return {
    en: `${usagePrefixEn}${raw.attestedUsageEn}`,
    ar: `${usagePrefixAr}${raw.attestedUsageAr}`,
  };
}

function defineLexiconEntry(raw: RawLexiconInput): EgyptianLexiconEntry {
  const isFormulaOrPhrase = raw.isVerifiedCompletePhrase;
  const epigraphic = buildDistinctEpigraphicPurpose(raw);
  return {
    id: raw.id,
    headword: raw.headword || raw.transliteration,
    gardinerSequence: raw.gardinerSequence,
    variants: raw.variants,
    transliteration: raw.transliteration,
    meaningAr: raw.meaningAr,
    meaningEn: raw.meaningEn,
    partOfSpeech: raw.partOfSpeech,
    categoryGroup: inferCategoryGroup(raw),
    grammarNoteAr: raw.grammarNoteAr,
    grammarNoteEn: raw.grammarNoteEn,
    epigraphicPurposeEn: epigraphic.en,
    epigraphicPurposeAr: epigraphic.ar,
    period: 'Middle Egyptian',
    reference: FAULKNER_GARDINER_SOURCE,
    dictionarySource: FAULKNER_GARDINER_SOURCE,
    attestedUsageEn: raw.attestedUsageEn,
    attestedUsageAr: raw.attestedUsageAr,
    alternativeInterpretationsEn: raw.alternativeInterpretationsEn,
    alternativeInterpretationsAr: raw.alternativeInterpretationsAr,
    verificationStatus: isFormulaOrPhrase
      ? 'Attested Monumental Formula'
      : 'Attested Lexicon Entry',
    verificationStatusAr: isFormulaOrPhrase
      ? 'صيغة أثرية موثقة'
      : 'مدخل معجمي موثق',
    isVerifiedCompletePhrase: raw.isVerifiedCompletePhrase,
    allowedDeterminatives: raw.allowedDeterminatives,
    touristContextEn: raw.touristContextEn,
    touristContextAr: raw.touristContextAr,
  };
}

export const EGYPTIAN_LEXICON: EgyptianLexiconEntry[] = [
  // Monumental Formulas & Verified Grammatical Clauses
  defineLexiconEntry({
    id: 'formula-htp-di-nswt',
    gardinerSequence: ['R4', 'X8', 'M23', 'X1'],
    variants: [
      ['M23', 'X1', 'R4', 'X8'],
      ['R4', 'X1', 'Q3', 'X8', 'M23'],
      ['M23', 'R4', 'X8'],
    ],
    transliteration: 'ḥtp-dỉ-nswt',
    meaningAr: 'قربان يقدّمه الملك (صيغة القرابين الجنائزية الملكية)',
    meaningEn: 'An offering which the King gives (royal funerary offering formula)',
    partOfSpeech: 'formula',
    grammarNoteAr:
      'صيغة افتتاحية قياسية في النقوش الجنائزية المصرية الوسطى تضم الاسم ḥtp والصيغة الفعلية dỉ والاسم المقدم nswt (بالتشريف التقديمي).',
    grammarNoteEn:
      'Standard Middle Egyptian funerary opening formula combining ḥtp ("offering"), passive/relative verb form dỉ ("given"), and nswt ("king") written first by honorific transposition.',
    attestedUsageEn: 'Opening line of Middle Kingdom and New Kingdom funerary stelae, false doors, and offering tables.',
    attestedUsageAr: 'السطر الافتتاحي للوحات الجنائزية والأبواب الوهمية وموائد القرابين في الدولة الوسطى والحديثة.',
    alternativeInterpretationsEn: 'Grammatically analyzed either as "An offering which the King gives" or "May the King be gracious and give...".',
    alternativeInterpretationsAr: 'يُقرأ نحوياً إما بصيغة "قربان يقدّمه الملك" أو كدعاء "ليتفضل الملك ويمنح...".',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'Invokes royal permission so funerary offerings reach the deceased in the afterlife.',
    touristContextAr: 'صيغة دعاء جنائزية تمنح البركة الملكية لوصول القرابين للمتوفى في العالم الآخر.',
  }),
  defineLexiconEntry({
    id: 'formula-ankh-wedja-seneb',
    gardinerSequence: ['S34', 'U28', 'S29'],
    variants: [['S34', 'N35', 'AA1', 'U28', 'S29']],
    transliteration: 'ꜥnḫ wḏꜣ snb',
    meaningAr: 'الحياة، الازدهار، الصحة',
    meaningEn: 'Life, Prosperity, Health',
    partOfSpeech: 'formula',
    grammarNoteAr:
      'ثلاثة أسماء أو صفات فعلية متلازمة تُختصر في الدعاء الملكي التقليدي للبركة والحماية.',
    grammarNoteEn:
      'Triadic royal blessing formula pairing three stative/nominal wishes: life (ꜥnḫ), soundness/prosperity (wḏꜣ), and health (snb).',
    attestedUsageEn: 'Appended directly after royal names, palace references (pr-ꜥꜣ), and official wishes in Middle Egyptian texts.',
    attestedUsageAr: 'يُضاف مباشرة بعد أسماء الملوك والقصر الملكي في النصوص والرسائل المصرية الوسطى.',
    alternativeInterpretationsEn: 'Read conventionally as an optative blessing ("May he live, be prosperous, be healthy") or three nouns.',
    alternativeInterpretationsAr: 'يُقرأ كدعاء بالبقاء والسلامة والعافية أو كثلاثة أسماء متلازمة للبركة الملكية.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'The classic ancient Egyptian royal blessing inscribed alongside kings and palaces.',
    touristContextAr: 'الدعاء الملكي المصري الأشهر الذي يرافق أسماء الفراعنة للتمني لهم بالحياة والازدهار والصحة.',
  }),
  defineLexiconEntry({
    id: 'formula-sdm-s-mdwt',
    gardinerSequence: ['F21', 'A1', 'S43', 'D46', 'X1'],
    transliteration: 'sḏm s mdw.t',
    meaningAr: 'يسمع الرجل الكلام',
    meaningEn: 'The man hears the speech',
    partOfSpeech: 'formula',
    grammarNoteAr:
      'جملة فعلية قياسية في المصرية الوسطى بترتيب (فعل sḏm + فاعل s مع المخصص A1 + مفعول به mdw.t).',
    grammarNoteEn:
      'Canonical Middle Egyptian VSO verbal clause: verb sḏm ("hears") + subject s ("man" with determinative A1) + feminine/abstract noun mdw.t ("speech").',
    attestedUsageEn: 'Classical Middle Egyptian verbal clause structure illustrating VSO word order.',
    attestedUsageAr: 'بنية جملة فعلية كلاسيكية في المصرية الوسطى توضح ترتيب الفعل ثم الفاعل ثم المفعول.',
    alternativeInterpretationsEn: 'Depending on narrative context, sḏm can denote past/aorist or habitual present tense.',
    alternativeInterpretationsAr: 'بحسب السياق السردي قد يفيد الفعل sḏm الزمن الحاضر الاعتيادي أو الماضي.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'An example of an intact Middle Egyptian sentence following verb-subject-object order.',
    touristContextAr: 'نموذج لجملة مصرية وسطى مكتملة تتبع الترتيب الكلاسيكي: فعل ثم فاعل ثم مفعول به.',
  }),
  defineLexiconEntry({
    id: 'formula-pri-zs-m-dwaw',
    gardinerSequence: ['O1', 'D54', 'Y3', 'A1', 'G1', 'G17', 'N14', 'N5'],
    transliteration: 'pr(j) zš m dwꜣw',
    meaningAr: 'يخرج الكاتب في الصباح',
    meaningEn: 'The scribe goes forth in the morning',
    partOfSpeech: 'formula',
    grammarNoteAr:
      'جملة فعلية تامة تتكوّن من الفعل pr(j) (O1 + المخصص الحركي D54) والفاعل zš (Y3 + المخصص A1) وشبه الجملة m dwꜣw.',
    grammarNoteEn:
      'Complete Middle Egyptian verbal sentence: motion verb pr(j) (O1 + determinative D54) + noun zš ("scribe", Y3 + A1) + prepositional adverbial phrase m dwꜣw.',
    attestedUsageEn: 'Demonstrates verbal syntax combining a motion verb, human agent with A1, and temporal adverbial phrase.',
    attestedUsageAr: 'توضّح تركيب الجملة الفعلية بين فعل الحركة والفاعل البشري وشبه الجملة الزمنية.',
    alternativeInterpretationsEn: 'Time-of-day noun dwꜣw ("morning/dawn") uses star N14 and sun disk N5 as time classifiers.',
    alternativeInterpretationsAr: 'كلمة dwꜣw ("الصباح/الفجر") توظف النجمة N14 وقرص الشمس N5 كمخصصات زمنية.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'Describes a royal scribe beginning daily temple or administrative duties at dawn.',
    touristContextAr: 'تصف خروج الكاتب المصري في الصباح الباكر لمباشرة أعماله الإدارية أو المعبدية.',
  }),
  defineLexiconEntry({
    id: 'title-nswt-bity',
    gardinerSequence: ['M23', 'X1', 'L2', 'X1'],
    variants: [['M23', 'L2']],
    transliteration: 'nswt-bỉty',
    meaningAr: 'ملك مصر العليا والسفلى (لقب السوت والبيتي)',
    meaningEn: 'King of Upper and Lower Egypt (Dual Sedge & Bee Throne Title)',
    partOfSpeech: 'title',
    grammarNoteAr:
      'لقب ملكي مركب يجمع نبات السعد لمصر العليا (nswt) والنحلة لمصر السفلى (bỉty) للدلالة على وحدة القطرين.',
    grammarNoteEn:
      'Compound royal titulary combining Upper Egypt ("He of the Sedge", nswt) and Lower Egypt ("He of the Bee", bỉty) to express dual kingship.',
    attestedUsageEn: 'Introduces the royal throne name (prenomen) inside or before a cartouche on temple walls and stelae.',
    attestedUsageAr: 'يسبق اسم التتويج الملكي داخل الخرطوش أو قبله على جدران المعابد والمسلات واللوحات.',
    alternativeInterpretationsEn: 'Literally "He of the Sedge and He of the Bee"; conventionally rendered "King of Upper and Lower Egypt".',
    alternativeInterpretationsAr: 'حرفياً "صاحب نبات السعد وصاحب النحلة"، ويُترجم اصطلاحياً "ملك مصر العليا والسفلى".',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'The dual throne title celebrating the unification of Upper and Lower Egypt under one Pharaoh.',
    touristContextAr: 'لقب التتويج الملكي الذي يرمز لوحدة صعيد مصر (السعد) ودلتاها (النحلة) تحت حكم ملك واحد.',
  }),
  defineLexiconEntry({
    id: 'title-nb-tawy',
    gardinerSequence: ['V30', 'N16', 'N16'],
    variants: [['V30', 'N16', 'Z1', 'N16', 'Z1']],
    transliteration: 'nb tꜣwy',
    meaningAr: 'رب الأرضين (سيد مصر العليا والسفلى)',
    meaningEn: 'Lord of the Two Lands',
    partOfSpeech: 'title',
    grammarNoteAr:
      'إضافة اسمية مباشرة بين nb ("سيد / رب") والمثنى tꜣwy ("الأرضان": مصر العليا والسفلى) بتكرار علامة الأرض N16.',
    grammarNoteEn:
      'Direct genitive construction combining noun nb ("lord") with dual noun tꜣwy ("Two Lands", indicated graphically by doubling N16).',
    attestedUsageEn: 'Standard royal epithet appearing immediately above or beside royal cartouches.',
    attestedUsageAr: 'لقب ملكي شائع يظهر فوق الخراطيش الملكية أو بجانبها في المعابد والمسلات.',
    alternativeInterpretationsEn: 'None — dual tꜣwy consistently denotes Upper and Lower Egypt.',
    alternativeInterpretationsAr: 'قراءة ثابتة تشير دائماً إلى ملكية الأرضين (مصر العليا ومصر السفلى).',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'Royal title affirming dominion over both Upper and Lower Egypt.',
    touristContextAr: 'لقب ملكي يؤكد سيادة الملك على الأرضين: مصر العليا ومصر السفلى.',
  }),
  defineLexiconEntry({
    id: 'title-ntr-nfr',
    gardinerSequence: ['R8', 'F35'],
    variants: [['R8', 'F35', 'I9', 'D21']],
    transliteration: 'nṯr nfr',
    meaningAr: 'الإله الطيب / الملك الكامل (الرب الصالح)',
    meaningEn: 'The Good God (royal epithet)',
    partOfSpeech: 'title',
    grammarNoteAr:
      'موصوف وصفة في المصرية الوسطى (الاسم nṯr متبوعاً بالصفة nfr)؛ لقب ملكي شائع يسبق اسم التتويج.',
    grammarNoteEn:
      'Noun-adjective phrase (nṯr "god" + attributive adjective nfr "good/perfect"), serving as a standard epithet of the living king.',
    attestedUsageEn: 'Commonly introduces living kings in Middle and New Kingdom temple reliefs.',
    attestedUsageAr: 'يسبق أسماء الملوك الأحياء في نقوش معابد الدولة الوسطى والحديثة.',
    alternativeInterpretationsEn: 'nfr may carry nuances of "good", "perfect", "youthful", or "beneficent".',
    alternativeInterpretationsAr: 'قد تحمل الصفة nfr دلالات "الطيب" أو "الكامل" أو "المبارك".',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'An epithet highlighting the living pharaoh as protector of cosmic order.',
    touristContextAr: 'لقب يصف الملك الحي باعتباره الحامي الصالح للنظام والرخاء.',
  }),
  defineLexiconEntry({
    id: 'title-sa-ra',
    gardinerSequence: ['G39', 'N5'],
    variants: [['G39', 'N5', 'Z1'], ['N5', 'G39']],
    transliteration: 'sꜣ-rꜥ',
    meaningAr: 'ابن رع (لقب الميلاد الملكي)',
    meaningEn: 'Son of Ra (royal birth-name title)',
    partOfSpeech: 'title',
    grammarNoteAr:
      'إضافة مباشرة تتألف من sꜣ ("ابن") واسم الشمس rꜥ ("رع")؛ وغالباً ما يُقدّم رمز الشمس N5 تشريفاً.',
    grammarNoteEn:
      'Direct genitive royal title joining sꜣ ("son", G39) and solar deity rꜥ ("Ra", N5); N5 may precede G39 by honorific transposition.',
    attestedUsageEn: 'Directly precedes the king’s personal birth name (nomen) cartouche.',
    attestedUsageAr: 'يسبق خرطوش اسم الميلاد الشخصي للملك في الألقاب الخمسة.',
    alternativeInterpretationsEn: 'None — fixed royal titulary title linking the king to solar deity Ra.',
    alternativeInterpretationsAr: 'قراءة ثابتة في الألقاب الملكية الخمسة تربط الملك بإله الشمس رع.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'Introduces the pharaoh’s personal birth name, declaring divine lineage from the sun god Ra.',
    touristContextAr: 'يسبق اسم الميلاد للفرعون ويؤكد انتسابه الروحي إلى إله الشمس رع.',
  }),
  defineLexiconEntry({
    id: 'title-pr-aa',
    gardinerSequence: ['O1', 'O29'],
    variants: [['O1', 'O29', 'D36'], ['O1', 'D36', 'O29']],
    transliteration: 'pr-ꜥꜣ',
    meaningAr: 'البيت العظيم (القصر الملكي / فرعون)',
    meaningEn: 'Great House (royal palace / Pharaoh)',
    partOfSpeech: 'title',
    grammarNoteAr:
      'الاسم الموصوف pr ("البيت") متبوعاً بالصفة ꜥꜣ ("العظيم")؛ أطلق أصلاً في المصرية الوسطى على القصر الملكي ثم على الملك.',
    grammarNoteEn:
      'Noun pr ("house") + adjective ꜥꜣ ("great", O29 with optional complement D36); denoted the royal palace before later referring to the monarch.',
    attestedUsageEn: 'Attested in Middle Egyptian administrative texts for the royal court/palace, later becoming the title "Pharaoh".',
    attestedUsageAr: 'ورد في نصوص المصرية الوسطى بمعنى القصر الملكي، ثم أصبح لقباً للملك ("فرعون").',
    alternativeInterpretationsEn: 'In Old/Middle Egyptian refers to the palace institution; from the mid-18th Dynasty onward refers directly to the king.',
    alternativeInterpretationsAr: 'يشير في الدولة الوسطى إلى القصر والبلاط، ومن الأسرة الثامنة عشرة فصاعداً إلى شخص الملك.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: ['A40', 'O1'],
    touristContextEn: 'Literally "Great House" — the ancient Egyptian term for the royal palace that gave us the word "Pharaoh".',
    touristContextAr: 'يعني حرفياً "البيت العظيم"، وهو الأصل المصري لكلمة "فرعون" التي كانت تشير إلى القصر الملكي.',
  }),
  defineLexiconEntry({
    id: 'formula-nfr-htp',
    gardinerSequence: ['F35', 'R4', 'X1', 'Q3'],
    transliteration: 'nfr ḥtp',
    meaningAr: 'جميل هو السلام / قربان طيب',
    meaningEn: 'Good is Peace / Beautiful Offering',
    partOfSpeech: 'formula',
    grammarNoteAr:
      'عبارة اسمية وصفية تجمع nfr ("جميل / طيب") وḥtp ("سلام / قربان") مع مكمّلاته الصوتية X1 و Q3.',
    grammarNoteEn:
      'Nominal/adjectival phrase combining nfr ("good/beautiful") with ḥtp ("peace/offering") spelled with phonetic complements t (X1) and p (Q3).',
    attestedUsageEn: 'Appears in offering wishes and personal names (Neferhotep) during the Middle Kingdom.',
    attestedUsageAr: 'يظهر في صيغ القرابين والرضا الإلهي وكذلك في أسماء الأعلام (نفر حتب).',
    alternativeInterpretationsEn: 'Can function as a clause ("Good is peace/satisfaction") or an epithet/personal name ("Neferhotep").',
    alternativeInterpretationsAr: 'يُقرأ كجملة تمنٍّ أو كاسم علم تاريخي شائع (نفر حتب).',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'Expresses harmony and auspicious offerings; also famous as the name of Middle Kingdom kings.',
    touristContextAr: 'عبارة تعبر عن القربان الطيب والرضا والسلام، وهي أيضاً اسم معروف لملوك الدولة الوسطى.',
  }),
  // Deities & Individual Attested Lexicon Words (complete phrase requires wider context)
  defineLexiconEntry({
    id: 'noun-kmt',
    gardinerSequence: ['I6', 'G17', 'X1', 'O49'],
    variants: [['I6', 'X1', 'O49'], ['I6', 'X1']],
    transliteration: 'kmt',
    meaningAr: 'كمت (مصر — الأرض السوداء الخصبة)',
    meaningEn: 'Kemet (Egypt — The Black Land)',
    partOfSpeech: 'noun',
    categoryGroup: 'toponyms',
    grammarNoteAr:
      'اسم مؤنث من الجذر km ("أسود / طمي خصب") بتاء التأنيث X1 ومخصص المدينة والبلاد O49.',
    grammarNoteEn:
      'Feminine collective noun from root km ("black") with feminine ending -t (X1) and silent town/land determinative O49.',
    epigraphicPurposeEn:
      'Used in royal annals, boundary stelae, and temple reliefs to distinguish the fertile black Nile floodplain from the surrounding red desert (dšrt).',
    epigraphicPurposeAr:
      'يُستخدم في الحوليات الملكية ولوحات الحدود ونقوش المعابد لتمييز أرض النيل السوداء الخصبة عن الصحراء الحمراء (دشرت).',
    attestedUsageEn: 'Standard ancient Egyptian endonym for the fertile Nile Valley.',
    attestedUsageAr: 'الاسم المصري القديم لوادي النيل والأرض السوداء الخصبة.',
    alternativeInterpretationsEn: 'In non-geographic contexts with hair/skin determinative, km denotes "black". With O49 it strictly denotes Egypt.',
    alternativeInterpretationsAr: 'مع مخصص المدينة O49 يدل حصراً على مصر، بينما قد يدل جذر km دون O49 على اللون الأسود.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['O49'],
    touristContextEn: '"The Black Land" — what ancient Egyptians called their homeland, referring to the rich dark Nile silt.',
    touristContextAr: '"الأرض السوداء" — الاسم الذي أطلقه المصريون القدماء على وطنهم نسبةً إلى طمي النيل الخصب.',
  }),
  defineLexiconEntry({
    id: 'deity-imn',
    gardinerSequence: ['M17', 'Y5', 'N35', 'A40'],
    variants: [['M17', 'Y5', 'N35'], ['M17', 'Y5', 'A40']],
    transliteration: 'ỉmn',
    meaningAr: 'آمون (الخفي / سيد طيبة)',
    meaningEn: 'Amun ("The Hidden One")',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'اسم إلهي يُكتب بالصوت M17 (ỉ) ثم العلامة الثنائية Y5 (mn) ومكمّلها الصوتي N35 (n)، وقد يلحق به المخصص الإلهي A40.',
    grammarNoteEn:
      'Divine name written with uniliteral M17 (ỉ), biliteral Y5 (mn) reinforced by phonetic complement N35 (n), and optional silent god determinative A40.',
    attestedUsageEn: 'Chief deity of Thebes (Karnak/Luxor) across Middle and New Kingdom monuments.',
    attestedUsageAr: 'اسم المعبود آمون، رب طيبة الرئيسي في معابد الكرنك والأقصر.',
    alternativeInterpretationsEn: 'Without A40, root ỉmn can also mean "hidden / conceal"; divine context confirms Amun.',
    alternativeInterpretationsAr: 'الجذر ỉmn يعني أيضاً "الخفي"، وفي السياق الديني والملكي يدل على المعبود آمون.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'G7'],
    touristContextEn: 'Amun, patron deity of Thebes and Karnak Temple, whose name means "The Hidden One".',
    touristContextAr: 'آمون، المعبود الرئيسي لطيبة ومعبد الكرنك، ويعني اسمه "الخفي".',
  }),
  defineLexiconEntry({
    id: 'deity-wsir',
    gardinerSequence: ['Q1', 'D4', 'A40'],
    variants: [['Q1', 'D4'], ['D4', 'Q1', 'A40']],
    transliteration: 'wsỉr',
    meaningAr: 'أوزيريس (رب العالم الآخر والبعث)',
    meaningEn: 'Osiris (Lord of the Afterlife)',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'اسم إلهي يجمع علامة العرش Q1 (ws/st) وعلامة العين D4 (ỉr) متبوعين بالمخصص الإلهي الصامت A40.',
    grammarNoteEn:
      'Divine name combining throne sign Q1 and eye sign D4 (jr) followed by silent divine determinative A40.',
    attestedUsageEn: 'Ubiquitous in Middle Egyptian funerary formulas and Abydos temple inscriptions.',
    attestedUsageAr: 'شائع في النصوص الجنائزية ونقوش معبد أبيدوس.',
    alternativeInterpretationsEn: 'None when Q1 + D4 appear together in religious/funerary writing.',
    alternativeInterpretationsAr: 'قراءة معجمية مستقرة في السياقات الدينية والجنائزية.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'G7'],
    touristContextEn: 'Osiris, ruler of the underworld and symbol of resurrection and eternal renewal.',
    touristContextAr: 'أوزيريس، رب العالم الآخر ورمز البعث والخلود في العقيدة المصرية القديمة.',
  }),
  defineLexiconEntry({
    id: 'deity-ast',
    gardinerSequence: ['Q1', 'X1', 'H6'],
    variants: [['Q1', 'X1', 'B1'], ['Q1', 'X1']],
    transliteration: 'ꜣst',
    meaningAr: 'إيزيس (المعبودة الأم وربة العرش)',
    meaningEn: 'Isis (Goddess of the Throne)',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'اسم مؤنث يُكتب بعلامة العرش Q1 متبوعة بتاء التأنيث X1، مع مخصص المؤنث B1.',
    grammarNoteEn:
      'Feminine divine name spelled with throne logogram Q1, feminine ending X1 (-t), and feminine determinative B1.',
    attestedUsageEn: 'Written on Philae, Abydos, and funerary shrines protecting the deceased.',
    attestedUsageAr: 'يرد في معابد فيلة وأبيدوس والنصوص الجنائزية الحامية.',
    alternativeInterpretationsEn: 'Q1 + X1 without B1 can also spell st ("seat / place / throne"); feminine context/B1 specifies Isis.',
    alternativeInterpretationsAr: 'قد تعني Q1 + X1 بدون مخصص "مقعد/مكان"، ومع مخصص الأنثى B1 أو السياق الديني تدل على إيزيس.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['B1'],
    touristContextEn: 'Isis, the revered goddess of motherhood, healing, and protection (whose throne symbol forms her name).',
    touristContextAr: 'إيزيس، ربة الأمومة والحماية والسحر، ويُكتب اسمها برمز العرش الذي تجسده.',
  }),
  defineLexiconEntry({
    id: 'deity-hr',
    gardinerSequence: ['G5', 'D2'],
    variants: [['G5', 'G7'], ['G5']],
    transliteration: 'ḥrw',
    meaningAr: 'حورس (معبود السماء والملكية)',
    meaningEn: 'Horus (Falcon Sky Deity & Kingship)',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'علامة كلمة/اسم إلهي (Logogram / Divine Name) تُمثَّل بصقر حورس G5 ويُقرأ ḥrw، وقد يلحقه المخصص المقدس G7 أو A40.',
    grammarNoteEn:
      'Logogram / Divine Name represented by the falcon G5 (ḥrw), optionally closed by sacred determinative G7 or A40.',
    attestedUsageEn: 'Appears in the Horus name of kings, Edfu inscriptions, and divine epithets across all periods.',
    attestedUsageAr: 'يظهر في اسم حورس الملكي ونقوش معبد إدفو والألقاب الدينية.',
    alternativeInterpretationsEn: 'G5 alone denotes the god Horus (ḥrw); when seated on a standard (G7) it functions as a divine determinative.',
    alternativeInterpretationsAr: 'علامة G5 منفردة تدل على الإله حورس (ḥrw)، أما G7 (على حامل) فتعمل كمخصص إلهي.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['G7', 'A40'],
    touristContextEn: 'Horus, the falcon sky god and divine protector of Egyptian kingship.',
    touristContextAr: 'حورس، إله السماء برأس الصقر وحامي الملكية المصرية المقدسة.',
  }),
  defineLexiconEntry({
    id: 'deity-dhwty',
    gardinerSequence: ['G26'],
    variants: [['G26', 'A40']],
    transliteration: 'ḏḥwty',
    meaningAr: 'تحوت (إله الحكمة والكتابة)',
    meaningEn: 'Thoth (Deity of Wisdom and Writing)',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'اسم إلهي يُكتب بالعلامة المعنوية لأبي منجل على حامل G26 مع أو بدون مخصص الإله A40.',
    grammarNoteEn:
      'Logographic divine name using the sacred ibis on a standard (G26), optionally closed by silent determinative A40.',
    attestedUsageEn: 'Frequently appears in scribal prayers and Hermopolis/temple wisdom texts.',
    attestedUsageAr: 'يرد في أدعية الكتبة ونصوص الحكمة والمعابد.',
    alternativeInterpretationsEn: 'None — G26 uniquely designates the deity Thoth.',
    alternativeInterpretationsAr: 'قراءة خاصة ومستقرة للمعبود تحوت.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'G7'],
    touristContextEn: 'Thoth, the ibis-headed deity of writing, calculation, and divine wisdom.',
    touristContextAr: 'تحوت، معبود الحكمة والكتابة والحساب في مصر القديمة.',
  }),
  defineLexiconEntry({
    id: 'deity-ra',
    gardinerSequence: ['N5', 'Z1', 'A40'],
    variants: [['N5', 'C2'], ['D21', 'D36', 'N5']],
    transliteration: 'rꜥ',
    meaningAr: 'رع (إله الشمس الخالق)',
    meaningEn: 'Ra (Solar Creator Deity)',
    partOfSpeech: 'divine_name',
    grammarNoteAr:
      'يُكتب بقرص الشمس N5 مع شرطة الإيديوجرام Z1 والمخصص الإلهي A40 أو C2، أو صوتياً بـ D21 + D36 + N5.',
    grammarNoteEn:
      'Solar deity written either logographically with N5 + Z1 + divine determinative (A40/C2) or phonetically with D21 (r) + D36 (ꜥ) + N5.',
    attestedUsageEn: 'Central solar deity in royal throne names and Heliopolitan liturgy.',
    attestedUsageAr: 'معبود الشمس المركزي في أسماء التتويج الملكية ونصوص هليوبوليس.',
    alternativeInterpretationsEn: 'N5 without divine determinative or stroke can also denote hrw ("day") or classify time words.',
    alternativeInterpretationsAr: 'قرص الشمس N5 وحده بدون مخصص قد يدل على "اليوم" (hrw) أو يُستخدم كمخصص للزمن.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'C2', 'G7'],
    touristContextEn: 'Ra, the supreme solar creator god revered as father of the pharaohs.',
    touristContextAr: 'رع، إله الشمس الخالق الذي ارتبط اسمه بأسماء ملوك مصر.',
  }),
  defineLexiconEntry({
    id: 'noun-maat',
    gardinerSequence: ['U2', 'D36', 'X1', 'H6'],
    variants: [['C10'], ['H6'], ['U2', 'D36', 'X1', 'C10']],
    transliteration: 'mꜣꜥt',
    meaningAr: 'ماعت (الحق والعدل والنظام الكوني)',
    meaningEn: 'Maat (Cosmic Truth, Justice, Order)',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'اسم مؤنث مجرد يُكتب بالصوت الثنائي mꜣ (U2) والساعد D36 (ꜥ) والتاء X1 وريشة الحقيقة H6 أو إلهة ماعت C10.',
    grammarNoteEn:
      'Abstract feminine noun spelled with biliteral mꜣ (U2), forearm ꜥ (D36), feminine ending t (X1), and ostrich feather ideogram/determinative H6 (or C10).',
    attestedUsageEn: 'Found in royal epithets ("Beloved of Maat"), wisdom texts, and judgment scenes.',
    attestedUsageAr: 'ترد في الألقاب الملكية ونصوص الحكمة ومشاهد المحاكمة الأخروية.',
    alternativeInterpretationsEn: 'H6 alone can also write šw (god Shu / feather) depending on spelling.',
    alternativeInterpretationsAr: 'الريشة H6 وحدها قد تكتب أيضاً اسم "شو" أو كلمة ريشة تبعاً للسياق.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1', 'B1'],
    touristContextEn: 'Maat embodies truth, balance, justice, and the sacred harmony of Egypt.',
    touristContextAr: 'ماعت، رمز الحق والعدل والتوازن الكوني في الفكر المصري القديم.',
  }),
  defineLexiconEntry({
    id: 'noun-ankh',
    gardinerSequence: ['S34', 'N35', 'AA1'],
    variants: [['S34', 'N35'], ['S34', 'AA1'], ['S34']],
    transliteration: 'ꜥnḫ',
    meaningAr: 'الحياة / يحيا',
    meaningEn: 'Life / To live',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'علامة ثلاثية الجذر S34 (ꜥnḫ)، وعندما يتبعها N35 (n) أو Aa1 (ḫ) يُعدّان مكمّلين صوتيين يؤكدان قراءة ꜥnḫ ولا يُترجمان منفردين.',
    grammarNoteEn:
      'Triliteral logogram/ideogram S34 (ꜥnḫ); when accompanied by trailing N35 (n) and/or Aa1 (ḫ), those signs serve as phonetic complements reinforcing ꜥnḫ rather than separate prepositions.',
    attestedUsageEn: 'Ubiquitous in royal blessings, divine hands offering life, and nominal/verbal uses meaning "life" or "to live".',
    attestedUsageAr: 'واسع الانتشار في الألقاب الملكية ومشاهد منح الحياة، بمعنى "الحياة" أو الفعل "يحيا".',
    alternativeInterpretationsEn: 'S34 can represent the noun "life" (ꜥnḫ), the verb "may he/she live", or the word "sandal-strap / mirror".',
    alternativeInterpretationsAr: 'قد يدل الرمز على الاسم "حياة" أو صيغة الدعاء الفعلية "ليحيَ"، أو الشيء المصوّر تاريخياً.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'The Ankh, Egypt’s iconic symbol of eternal life and divine breath.',
    touristContextAr: 'مفتاح الحياة (العنخ)، أشهر رمز مصري قديم يدل على الحياة والخلود.',
  }),
  defineLexiconEntry({
    id: 'adj-nfr',
    gardinerSequence: ['F35', 'I9', 'D21'],
    variants: [['F35', 'I9'], ['F35', 'D21'], ['F35']],
    transliteration: 'nfr',
    meaningAr: 'جميل / طيب / كامل',
    meaningEn: 'Good / Beautiful / Complete',
    partOfSpeech: 'adjective',
    grammarNoteAr:
      'صفة ثلاثية الجذر (F35 = nfr) تأتي كثيراً متبوعة بمكمّلها الصوتي الأفعى I9 (f) والفم D21 (r).',
    grammarNoteEn:
      'Triliteral adjective root nfr (F35), often reinforced by trailing phonetic complements I9 (f) and D21 (r).',
    attestedUsageEn: 'Core Egyptian adjective used in personal names, royal epithets, and architectural descriptions.',
    attestedUsageAr: 'صفة أساسية في الأسماء التاريخية والألقاب الملكية ووصف المعابد.',
    alternativeInterpretationsEn: 'Nuances include "good", "beautiful", "perfect", and "rejuvenated".',
    alternativeInterpretationsAr: 'تتنوع دلالاتها السياقية بين "الجميل" و"الطيب" و"الكامل".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'Represents beauty, goodness, and perfection (also part of Queen Nefertiti’s name).',
    touristContextAr: 'رمز الجمال والكمال والطيبة، وهو الجذر الموجود في اسم الملكة نفرتيتي.',
  }),
  defineLexiconEntry({
    id: 'noun-htp',
    gardinerSequence: ['R4', 'X1', 'Q3'],
    variants: [['R4', 'Q3'], ['R4']],
    transliteration: 'ḥtp',
    meaningAr: 'سلام / قربان / رضا',
    meaningEn: 'Peace / Offering / Satisfied',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'جذر ثلاثي R4 (ḥtp) غالباً ما يتبعه المكمّلان الصوتيان X1 (t) و Q3 (p).',
    grammarNoteEn:
      'Triliteral root ḥtp (R4), canonically accompanied by phonetic complements t (X1) and p (Q3).',
    attestedUsageEn: 'Central term in temple offerings, royal names (Amenhotep), and peace formulas.',
    attestedUsageAr: 'مصطلح محوري في قرابين المعابد والأسماء الملكية مثل أمنحتب.',
    alternativeInterpretationsEn: 'Can mean "peace/contentment", "offering", or verb "be pleased/rest".',
    alternativeInterpretationsAr: 'قد يعني "سلام/رضا" أو "قربان" أو الفعل "يرضى/يستقر".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'Signifies peace, satisfaction, and sacred temple offerings (seen in names like Imhotep and Amenhotep).',
    touristContextAr: 'يدل على السلام والرضا والقربان، وهو الجزء الموجود في أسماء مثل إمحوتب وأمنحتب.',
  }),
  defineLexiconEntry({
    id: 'verb-kheper',
    gardinerSequence: ['L1', 'D21'],
    variants: [['L1']],
    transliteration: 'ḫpr',
    meaningAr: 'يتحول / يتكوّن / يصبح',
    meaningEn: 'To come into being / Become / Manifest',
    partOfSpeech: 'verb',
    grammarNoteAr:
      'فعل واسم من الجذر الثلاثي L1 (ḫpr) قد يُدعم بمكمّله الصوتي D21 (r).',
    grammarNoteEn:
      'Triliteral verb/noun root ḫpr written with scarab beetle L1 and optional phonetic complement D21 (r).',
    attestedUsageEn: 'Frequent in royal throne names (e.g., Kheperkare) and solar creation hymns.',
    attestedUsageAr: 'شائع في أسماء التتويج الملكية ونصوص الخلق والشمس.',
    alternativeInterpretationsEn: 'Denotes the verb "come into being/exist" or the solar creator aspect Khepri.',
    alternativeInterpretationsAr: 'يدل على التحول والصيرورة أو المعبود الشمسي الصباحي خبري.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'The sacred scarab symbolizing creation, transformation, and cosmic rebirth.',
    touristContextAr: 'الجعران المقدس، رمز الخلق والتحول والتجدد الكوني.',
  }),
  defineLexiconEntry({
    id: 'verb-sdm',
    gardinerSequence: ['F21', 'G17'],
    variants: [['F21']],
    transliteration: 'sḏm',
    meaningAr: 'يسمع / ينصت',
    meaningEn: 'To hear / To listen',
    partOfSpeech: 'verb',
    grammarNoteAr:
      'فعل ثلاثي يُكتب بأذن الثور F21 (sḏm) مع أو بدون المكمّل الصوتي G17 (m).',
    grammarNoteEn:
      'Triliteral verb root sḏm ("hear") spelled with F21 and optional phonetic complement G17 (m).',
    attestedUsageEn: 'Commonly used in royal wisdom instructions ("Listen!") and temple votive stelae.',
    attestedUsageAr: 'كثير الاستخدام في نصوص الحكمة ("استمع") ولوحات النذور في المعابد.',
    alternativeInterpretationsEn: 'In judicial contexts can also signify "hear a legal case / judge".',
    alternativeInterpretationsAr: 'قد يعني في السياقات القضائية "سماع الدعوى أو الفصل فيها".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'Means "to hear" or "to listen" — often inscribed on devotional ear stelae asking gods to hear prayers.',
    touristContextAr: 'يعني "يسمع" أو "ينصت"، ويظهر في اللوحات النذرية المخصصة لاستجابة الآلهة للدعاء.',
  }),
  defineLexiconEntry({
    id: 'noun-zs',
    gardinerSequence: ['Y3', 'A1'],
    variants: [['Y3']],
    transliteration: 'zš',
    meaningAr: 'كاتب / كتابة',
    meaningEn: 'Scribe / Writing',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'أدوات الكاتب Y3 تدل على الكتابة والكاتب، وعند إلحاق المخصص الصامت A1 تحدّد معنى "الكاتب" كشخص.',
    grammarNoteEn:
      'Scribal kit Y3 represents zš ("writing/scribe"); attaching silent determinative A1 specifies the human agent ("scribe").',
    attestedUsageEn: 'Administrative titles ("Royal Scribe") and tomb/statue inscriptions across Egypt.',
    attestedUsageAr: 'ألقاب الإدارة المصرية القديمة ("الكاتب الملكي") ونقوش تماثيل الكتبة.',
    alternativeInterpretationsEn: 'Without A1, Y3 can denote the verb "write", the noun "writing", or a scribe.',
    alternativeInterpretationsAr: 'بدون مخصص الشخص A1 قد تعني "الكتابة" أو الفعل "يكتب".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A1', 'Y1'],
    touristContextEn: 'Refers to writing and the respected Egyptian scribes who kept records and sacred texts.',
    touristContextAr: 'يدل على الكتابة وفئة الكتبة الذين حفظوا سجلات الدولة والنصوص الدينية.',
  }),
  defineLexiconEntry({
    id: 'verb-pri',
    gardinerSequence: ['O1', 'D21', 'D54'],
    variants: [['O1', 'D54']],
    transliteration: 'pr(j)',
    meaningAr: 'يخرج / يصعد',
    meaningEn: 'To go forth / Come out',
    partOfSpeech: 'verb',
    grammarNoteAr:
      'الجذر pr (O1) مع المكمّل D21 (r) والمخصص الحركي الساقين D54 لتحديد فعل الخروج والحركة.',
    grammarNoteEn:
      'Motion verb pr(j) spelled with biliteral O1, optional complement D21 (r), and silent motion determinative D54.',
    attestedUsageEn: 'Central verb in funerary processions ("Going Forth by Day") and narrative texts.',
    attestedUsageAr: 'فعل محوري في نصوص الخروج بالنهار والسرد التاريخي.',
    alternativeInterpretationsEn: 'Contrast with noun pr ("house"), which drops motion determinative D54.',
    alternativeInterpretationsAr: 'يُميَّز عن الاسم pr ("بيت") بوجود مخصص الحركة الساقين D54.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['D54'],
    touristContextEn: 'Motion verb meaning "to go forth", famous from the title "Book of Going Forth by Day".',
    touristContextAr: 'فعل حركة يعني "يخرج"، وهو معروف في عنوان "كتاب الخروج بالنهار".',
  }),
  defineLexiconEntry({
    id: 'noun-pr',
    gardinerSequence: ['O1', 'Z1'],
    variants: [['O1']],
    transliteration: 'pr',
    meaningAr: 'بيت / معبد / ضيعة',
    meaningEn: 'House / Temple Estate',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'مخطط البيت O1 (بصيغة العلامة الواحدة مع الشرطة Z1 أو منفرداً) يدل على البيت أو المعبد.',
    grammarNoteEn:
      'Logogram O1 (frequently paired with ideogram stroke Z1) denoting a house, household, or temple estate.',
    attestedUsageEn: 'Used in estate names, temple domains ("House of Amun"), and family households.',
    attestedUsageAr: 'يُستخدم في أسماء المعابد ("بيت آمون") والمنازل والضياع.',
    alternativeInterpretationsEn: 'Can serve as phonetic biliteral pr inside longer words when paired with D54 or complements.',
    alternativeInterpretationsAr: 'قد يعمل كعلامة صوتية ثنائية pr ضمن كلمات أطول.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Z1'],
    touristContextEn: 'Architectural ground plan representing a house, estate, or temple sanctuary.',
    touristContextAr: 'مخطط معماري يدل على البيت أو الضيعة أو المعبد.',
  }),
  defineLexiconEntry({
    id: 'noun-mw',
    gardinerSequence: ['N35A'],
    transliteration: 'mw',
    meaningAr: 'ماء / سائل',
    meaningEn: 'Water / Liquid',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'اسم جمعي معنوي يُكتب بثلاث موجات ماء متوازية N35A (يُقرأ mw) بخلاف موجة الماء المفردة N35 (n).',
    grammarNoteEn:
      'Mass noun mw ("water"), written with triple stacked water ripples N35A — distinct from single ripple phonogram N35 (n).',
    attestedUsageEn: 'Used independently for water/liquids and as a semantic determinative for liquids.',
    attestedUsageAr: 'يُستخدم للدلالة على الماء والسوائل أو كمخصص للمشروبات والسوائل.',
    alternativeInterpretationsEn: 'Also functions as a determinative for liquid nouns when preceded by phonetic signs.',
    alternativeInterpretationsAr: 'قد يعمل أيضاً كمخصص دلالي في نهاية أسماء السوائل.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Z2'],
    touristContextEn: 'Triple water ripples symbolizing life-giving Nile water and purification libations.',
    touristContextAr: 'ثلاث موجات متوازية ترمز إلى الماء وتقديم قرابين التطهير.',
  }),
  defineLexiconEntry({
    id: 'title-hqa',
    gardinerSequence: ['S38', 'V28', 'Q3', 'G1'],
    variants: [['S38', 'A40'], ['S38']],
    transliteration: 'ḥqꜣ',
    meaningAr: 'حاكم / أمير',
    meaningEn: 'Ruler / Sovereign',
    partOfSpeech: 'title',
    grammarNoteAr:
      'لقب قيادي يُكتب بصولجان الحاكم S38 وقد يرافقه مخصص شخصي أو علامات صوتية.',
    grammarNoteEn:
      'Leadership title written with the crook scepter S38 (ḥqꜣ), meaning ruler or chief.',
    attestedUsageEn: 'Royal and nomarchic title appearing in cartouches (e.g., ḥqꜣ-ỉwnw-šmꜥ) and tomb inscriptions.',
    attestedUsageAr: 'لقب ملكي وإداري يظهر في الألقاب والأختام والمقابر.',
    alternativeInterpretationsEn: 'Can serve as noun "ruler" or verb "to rule / govern" depending on syntax.',
    alternativeInterpretationsAr: 'قد يأتي اسماً بمعنى "حاكم" أو فعلاً بمعنى "يحكم" حسب السياق.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A1', 'A40'],
    touristContextEn: 'The shepherd’s crook scepter symbolizing righteous leadership and royal authority.',
    touristContextAr: 'صولجان الراعي، رمز القيادة الحكيمة والسلطة الشرعية في مصر القديمة.',
  }),
  defineLexiconEntry({
    id: 'adj-wadj',
    gardinerSequence: ['M13'],
    transliteration: 'wꜣḏ',
    meaningAr: 'أخضر / مزدهر / نضر',
    meaningEn: 'Green / Flourishing / Fresh',
    partOfSpeech: 'adjective',
    grammarNoteAr:
      'صفة ثلاثية الجذر تُمثَّل بساق البردي M13 (wꜣḏ) وترمز للنماء والخصوبة.',
    grammarNoteEn:
      'Triliteral adjective wꜣḏ written with papyrus stem M13, symbolizing vitality and flourishing.',
    attestedUsageEn: 'Appears in amuletic wishes, Eye of Horus (Wedjat) references, and seasonal vitality terms.',
    attestedUsageAr: 'يظهر في التمائم وأسماء التجدد والنضارة والازدهار.',
    alternativeInterpretationsEn: 'Can denote green color, papyrus-amulet, or verb "to flourish".',
    alternativeInterpretationsAr: 'يدل على اللون الأخضر أو الازدهار والتجدد.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'The papyrus stem, ancient symbol of Lower Egypt, freshness, and flourishing life.',
    touristContextAr: 'ساق البردي، رمز الدلتا والاخضرار والتجدد المستمر.',
  }),
  defineLexiconEntry({
    id: 'noun-mdwt',
    gardinerSequence: ['S43', 'D46', 'X1'],
    transliteration: 'mdw.t',
    meaningAr: 'كلام / كلمة / قول',
    meaningEn: 'Speech / Word / Matter',
    partOfSpeech: 'noun',
    grammarNoteAr:
      'اسم مؤنث من الجذر mdw (عصا المشي S43) مع اليد D46 (d) وتاء التأنيث X1 (t).',
    grammarNoteEn:
      'Feminine noun derived from mdw (S43) with medial phonetic sign D46 (d) and feminine ending X1 (-t).',
    attestedUsageEn: 'Occurs in "mdw-nṯr" ("divine words / hieroglyphs") and literary/wisdom speeches.',
    attestedUsageAr: 'يرد في تعبير "مدو نتر" (كلام الإله / الهيروغليفية) ونصوص الأدب والحكمة.',
    alternativeInterpretationsEn: 'Singular mdw.t ("speech/matter") or plural mdw.wt ("words").',
    alternativeInterpretationsAr: 'قد يرد بصيغة المفرد ("كلام/أمر") أو الجمع ("أقوال").',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['Y1'],
    touristContextEn: 'Means "speech" or "words" — related to "medu netjer", the Egyptian name for hieroglyphs.',
    touristContextAr: 'يعني "كلام" أو "أقوال"، ومنه اشتُق مصطلح "مدو نتر" أي "كلمات الإله" (الهيروغليفية).',
  }),
  // Expanded Toponyms, Royal Formulas, Deities & Nouns
  defineLexiconEntry({
    id: 'toponym-ta-mry',
    gardinerSequence: ['N16', 'U6', 'D21', 'O49'],
    variants: [['N16', 'U6', 'O49'], ['N16', 'U6', 'D21']],
    transliteration: 'tꜣ-mry',
    meaningAr: 'تا-مري (الأرض المحبوبة — مصر)',
    meaningEn: 'Ta-Mery (The Beloved Land — Egypt)',
    partOfSpeech: 'noun',
    categoryGroup: 'toponyms',
    grammarNoteAr:
      'تركيب إضافي/وصفي من tꜣ ("الأرض" N16) والصفة/المفعول mr(y) ("محبوبة" U6 + D21) مع مخصص المدينة والأرض المأهولة O49.',
    grammarNoteEn:
      'Poetic geographic compound joining tꜣ ("land", N16) with passive participle mry ("beloved", U6 + D21) and town determinative O49.',
    epigraphicPurposeEn:
      'Poetic temple designation celebrating Egypt as the cherished homeland under divine protection.',
    epigraphicPurposeAr:
      'تسمية أدبية ومعبدية لمصر القديمة تحتفي بها بوصفها الأرض المحبوبة والمحمية برعاية الآلهة.',
    attestedUsageEn: 'Poetic name for Egypt in hymns, New Kingdom temple inscriptions, and royal decrees.',
    attestedUsageAr: 'اسم شعري لمصر يرد في التراتيل والنقوش المعبدية والمراسيم الملكية.',
    alternativeInterpretationsEn: 'Frequently translated either "Beloved Land" or "Land of the Hoe/Cultivated Land".',
    alternativeInterpretationsAr: 'يُترجم تقليدياً "الأرض المحبوبة" وأحياناً "أرض الفلاحة والمعول".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['O49', 'N16'],
    touristContextEn: 'An affectionate ancient Egyptian name for Egypt meaning "The Beloved Land."',
    touristContextAr: 'اسم وجداني جميل أطلقه المصريون القدماء على مصر ويعني "الأرض المحبوبة".',
  }),
  defineLexiconEntry({
    id: 'toponym-wast',
    gardinerSequence: ['R19', 'X1', 'O49'],
    variants: [['R19', 'O49'], ['S40', 'X1', 'O49']],
    transliteration: 'wꜣst',
    meaningAr: 'واست (طيبة — الأقصر)',
    meaningEn: 'Waset (Thebes / Modern Luxor)',
    partOfSpeech: 'noun',
    categoryGroup: 'toponyms',
    grammarNoteAr:
      'اسم مدينة مؤنث يُكتب بشارة صولجان واس مع الريشة R19 وتاء التأنيث X1 ومخصص المدينة O49.',
    grammarNoteEn:
      'Toponym written with the feathered Was-scepter emblem R19, feminine ending X1 (-t), and town determinative O49.',
    epigraphicPurposeEn:
      'Identifies Upper Egypt’s religious capital at Karnak and Luxor in royal dedications and priestly titles.',
    epigraphicPurposeAr:
      'يحدد العاصمة الدينية لمصر العليا (طيبة/الأقصر) في الإهداءات الملكية وألقاب كهنة آمون في الكرنك والأقصر.',
    attestedUsageEn: 'Official Egyptian name for Thebes (the fourth Upper Egyptian nome and capital of Amun).',
    attestedUsageAr: 'الاسم المصري الأصيل لمدينة طيبة (الأقصر)، عاصمة الإقليم الرابع بمصر العليا ومركز عبادة آمون.',
    alternativeInterpretationsEn: 'Greek writers later called it Thebes (Thebai), while R19 alone stands as the nome emblem.',
    alternativeInterpretationsAr: 'سماها الإغريق لاحقاً "طيبة"، بينما تدل R19 منفردة على شارة إقليم واست.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['O49'],
    touristContextEn: 'The ancient Egyptian name for Luxor (Thebes) — "City of the Scepter," religious heart of the New Kingdom.',
    touristContextAr: 'الاسم المصري القديم للأقصر (طيبة) — ويعني "مدينة الصولجان"، القلب الديني لمصر في الدولة الحديثة.',
  }),
  defineLexiconEntry({
    id: 'toponym-mn-nfr',
    gardinerSequence: ['Y5', 'N35', 'F35', 'O49'],
    variants: [['Y5', 'F35', 'O49'], ['Y5', 'N35', 'F35', 'D21', 'O49']],
    transliteration: 'mn-nfr',
    meaningAr: 'من-نفر (منف — عاصمة مصر القديمة)',
    meaningEn: 'Men-nefer (Memphis)',
    partOfSpeech: 'noun',
    categoryGroup: 'toponyms',
    grammarNoteAr:
      'اسم مركب من الجذر mn ("ثابت / باقٍ" Y5 + المكمّل N35) و nfr ("جميل" F35) مع مخصص المدينة O49.',
    grammarNoteEn:
      'Compound toponym combining mn ("enduring", Y5 + complement N35) and nfr ("beautiful", F35) with town determinative O49.',
    epigraphicPurposeEn:
      'Derived from Pepi I’s pyramid complex ("Enduring of Beauty") to designate the ancient capital Memphis on stelae and temple lists.',
    epigraphicPurposeAr:
      'اسم مشتق من هرم الملك بيبي الأول ("ثابت الجمال") ليصبح الاسم الرسمي للعاصمة منف في المسلات واللوحات.',
    attestedUsageEn: 'Primary Egyptian name for Memphis from the Middle Kingdom onward (from Pepi I’s pyramid name).',
    attestedUsageAr: 'الاسم المصري الشهير لعاصمة الدولة القديمة منف، والمشتق من اسم هرم الملك بيبي الأول.',
    alternativeInterpretationsEn: 'Greek "Memphis" and Arabic "Manf" descend directly from Egyptian mn-nfr.',
    alternativeInterpretationsAr: 'انبثق الاسم اليوناني "ممفيس" والعربي "منف" مباشرةً من النطق المصري من-نفر.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['O49'],
    touristContextEn: 'Memphis ("Enduring of Beauty"), Egypt’s ancient royal capital near Saqqara and Cairo.',
    touristContextAr: 'مدينة منف ("ثابتة الجمال")، عاصمة مصر الأولى ومقر ملوك الدولة القديمة قرب سقارة.',
  }),
  defineLexiconEntry({
    id: 'toponym-iwnw',
    gardinerSequence: ['O28', 'N35', 'W24', 'O49'],
    variants: [['O28', 'W24', 'O49'], ['O28', 'O49']],
    transliteration: 'ỉwnw',
    meaningAr: 'أونو (هليوبوليس — مدينة العمود)',
    meaningEn: 'Iunu (Heliopolis)',
    partOfSpeech: 'noun',
    categoryGroup: 'toponyms',
    grammarNoteAr:
      'اسم مدينة العمود المقدس ỉwnw يُكتب بعمود التعشيق O28 والمكمّل الصوتي N35 (n) وإناء nw (W24) ومخصص المدينة O49.',
    grammarNoteEn:
      'Toponym written with column O28 (ỉwn), phonetic sign N35, pot W24 (nw) as phonetic/syllabic marker, and determinative O49.',
    epigraphicPurposeEn:
      'Marks solar priesthood decrees and obelisk inscriptions connected with Ra-Atum’s sanctuary at Heliopolis.',
    epigraphicPurposeAr:
      'يظهر في نقوش المسلات ومراسيم كهنة الشمس المرتبطة بمعبد رع-آتوم في أون (هليوبوليس).',
    attestedUsageEn: 'Frequent in solar theology, obelisk shafts, and the royal title "ḥqꜣ-ỉwnw".',
    attestedUsageAr: 'يرد بكثرة على المسلات وفي لقب "حاكم أونو" ونصوص لاهوت الشمس.',
    alternativeInterpretationsEn: 'Known biblically as "On" and in Greek as "Heliopolis" (City of the Sun).',
    alternativeInterpretationsAr: 'عُرفت باسم "أون" قديماً وسماها الإغريق "هليوبوليس" أي مدينة الشمس.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['O49'],
    touristContextEn: 'Iunu ("City of the Pillars"), later called Heliopolis — the birthplace of Egypt’s sun creation myths.',
    touristContextAr: 'مدينة أون القديمة ("مدينة الأعمدة" / هليوبوليس)، موطن أسطورة الخلق وعبادة الشمس.',
  }),
  defineLexiconEntry({
    id: 'title-nb-khaw',
    gardinerSequence: ['V30', 'N28', 'D36', 'G43', 'Z2'],
    variants: [['V30', 'N28', 'Z2'], ['V30', 'N28']],
    transliteration: 'nb-ḫꜥw',
    meaningAr: 'رب التيجان / سيد الإشراقات الملكية',
    meaningEn: 'Lord of Appearances / Lord of Crowns',
    partOfSpeech: 'title',
    categoryGroup: 'titles_blessings',
    grammarNoteAr:
      'لقب ملكي يتكون من nb ("رب / سيد" V30) وجمع الاسم ḫꜥw ("إشراقات / تيجان التتويج" N28 + المكمّل D36 + الواو G43 + شرطات الجمع Z2).',
    grammarNoteEn:
      'Royal epithet combining nb ("lord of", V30) and plural noun ḫꜥw ("glorious appearances / crowns", N28 + D36 + G43 + plural strokes Z2).',
    epigraphicPurposeEn:
      'Typically precedes the Pharaoh’s nomen (birth name) cartouche as the counterpart to nb-tꜣwy ("Lord of the Two Lands").',
    epigraphicPurposeAr:
      'يسبق عادةً خرطوش اسم الميلاد الفرعوني بوصفه اللقب المكمّل للقب "سيد الأرضين" في المراسيم والمعابد.',
    attestedUsageEn: 'Standard royal titular epithet paired with nb-tꜣwy directly above or beside royal cartouches.',
    attestedUsageAr: 'لقب ملكي قياسي يرافق خرطوش الملك جنباً إلى جنب مع "سيد الأرضين".',
    alternativeInterpretationsEn: 'Rendered either "Lord of Crowns" or more literally "Lord of Glorious Appearances".',
    alternativeInterpretationsAr: 'يُترجم إما "رب التيجان" أو حرفياً "رب التجليات والإشراقات".',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: ['Z2'],
    touristContextEn: 'An iconic royal title engraved directly before pharaonic cartouches, meaning "Lord of Crowns."',
    touristContextAr: 'لقب فرعوني شهير يُنقش مباشرةً قبل الخرطوش الملكي ويعني "رب التيجان والإشراقات".',
  }),
  defineLexiconEntry({
    id: 'formula-di-ankh',
    gardinerSequence: ['X8', 'S34'],
    variants: [['X8', 'S34', 'N5']],
    transliteration: 'dỉ-ꜥnḫ',
    meaningAr: 'المُعطى الحياة (مُنح الحياة أبدياً)',
    meaningEn: 'Given Life (Endowed with Life)',
    partOfSpeech: 'formula',
    categoryGroup: 'royal_formulas',
    grammarNoteAr:
      'صيغة نعتية مبنية للمجهول أو تمنٍّ تتكون من الرغيف المخروطي X8 (dỉ، "مُعطى") وعلامة العنخ S34 (ꜥnḫ، "الحياة").',
    grammarNoteEn:
      'Passive participle formula combining conical loaf X8 (dỉ, "given") and triliteral/logogram S34 (ꜥnḫ, "life").',
    epigraphicPurposeEn:
      'Inscribed immediately after a Pharaoh’s cartouche on temple reliefs, statues, and scarabs as a blessing of vitality.',
    epigraphicPurposeAr:
      'يُنقش مباشرةً أسفل أو بعد خرطوش الملك على التماثيل وجدران المعابد كصيغة تمنٍّ بدوام الحياة.',
    attestedUsageEn: 'Appears beneath royal cartouches, commonly expanded to dỉ-ꜥnḫ mỉ-rꜥ ("given life like Ra").',
    attestedUsageAr: 'يظهر أسفل الخراطيش الملكية وغالباً ما يُتبع بعبارة "مثل رع أبدياً".',
    alternativeInterpretationsEn: 'Read as passive "given life" or active wish "may he give life".',
    alternativeInterpretationsAr: 'يُقرأ مبنياً للمجهول "المُعطى الحياة" أو بصيغة الدعاء.',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: [],
    touristContextEn: 'One of the shortest, most famous endings after a pharaoh’s cartouche: "Given Life."',
    touristContextAr: 'أشهر عبارة ختامية تلي خرطوش الملك وتُقرأ "مُعطى الحياة".',
  }),
  defineLexiconEntry({
    id: 'title-mry',
    gardinerSequence: ['U6', 'D21', 'M17'],
    variants: [['U6', 'M17'], ['U6', 'D21']],
    transliteration: 'mry',
    meaningAr: 'محبوب (فلان / المعبود)',
    meaningEn: 'Beloved of / Cherished by',
    partOfSpeech: 'title',
    categoryGroup: 'titles_blessings',
    grammarNoteAr:
      'اسم مفعول من الفعل mrỉ ("يحب") يُكتب بالفأس U6 (ثنائي الصوت mr) والفم D21 (r) وورقة القصب M17 (y).',
    grammarNoteEn:
      'Passive participle of verb mrỉ ("to love"), written with hoe U6 (mr), phonetic complement D21 (r), and reed leaf M17 (y).',
    epigraphicPurposeEn:
      'Links a king or official to a patron deity in royal epithets (e.g., mry-ỉmn "Beloved of Amun", mry-ptḥ "Beloved of Ptah").',
    epigraphicPurposeAr:
      'يربط اسم الملك أو الكاهن بالمعبود الراعي له داخل الألقاب الملكية والخرطوش مثل "محبوب آمون" أو "محبوب بتاح".',
    attestedUsageEn: 'Extremely common inside throne and personal royal cartouches across the Middle and New Kingdoms.',
    attestedUsageAr: 'عنصر أساسي في خراطيش الملوك (مثل رمسيس محبوب آمون / مرنبتاح).',
    alternativeInterpretationsEn: 'Feminine counterpart adds X1 (-t) to read mryt ("beloved daughter/queen of").',
    alternativeInterpretationsAr: 'تُضاف تاء التأنيث X1 في ألقاب الملكات لتُقرأ mryt ("محبوبة").',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A1', 'B1'],
    touristContextEn: 'Means "Beloved of" — found inside famous pharaohs’ names like Merenptah ("Beloved of Ptah").',
    touristContextAr: 'تعني "محبوب" وتظهر داخل أسماء أشهر الفراعنة مثل مرنبتاح ("محبوب بتاح") ومحبوب آمون.',
  }),
  defineLexiconEntry({
    id: 'deity-nbthwt',
    gardinerSequence: ['O9'],
    variants: [['O9', 'G7'], ['V30', 'X1', 'O1', 'X1']],
    transliteration: 'nbt-ḥwt',
    meaningAr: 'نفتيس (سيدة البيت المقدس)',
    meaningEn: 'Nephthys (Lady of the Temple Enclosure)',
    partOfSpeech: 'divine_name',
    categoryGroup: 'deities',
    grammarNoteAr:
      'اسم المعبودة نفتيس nbt-ḥwt ("سيدة المعبد") يُمثّل بالعلامة المركبة O9 (السلة V30 فوق القصر/المعبد O6).',
    grammarNoteEn:
      'Logogram O9 uniting wicker basket nb (V30) with temple enclosure ḥwt (O6) to write the goddess name Nephthys (nbt-ḥwt).',
    epigraphicPurposeEn:
      'Protects the foot or head of royal sarcophagi and canopic shrines alongside her sister Isis (ꜣst).',
    epigraphicPurposeAr:
      'تظهر على التوابيت الملكية وصناديق الأحشاء بوصفها المعبودة الحامية المتلازمة مع أختها إيزيس لحماية المتوفى.',
    attestedUsageEn: 'Inscribed on coffins, canopic chests, and Osirian sanctuary reliefs as protector of the dead.',
    attestedUsageAr: 'تُنقش على التوابيت ومقاصير الأواني الكانوبية ومشاهد أوزيريس كإلهة حامية.',
    alternativeInterpretationsEn: 'Literally "Mistress of the Mansion/Temple Enclosure".',
    alternativeInterpretationsAr: 'حرفياً "سيدة القصر / سيدة المعبد المقدس".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['G7', 'B1'],
    touristContextEn: 'Nephthys, protective goddess of funerary rites and sister of Isis and Osiris.',
    touristContextAr: 'المعبودة نفتيس، حامية طقوس العالم الآخر وأخت إيزيس وأوزيريس.',
  }),
  defineLexiconEntry({
    id: 'deity-pth',
    gardinerSequence: ['Q3', 'X1', 'V28', 'A40'],
    variants: [['Q3', 'X1', 'V28']],
    transliteration: 'ptḥ',
    meaningAr: 'بتاح (معبود منف والخلق والحرف)',
    meaningEn: 'Ptah (Creator Deity of Memphis)',
    partOfSpeech: 'divine_name',
    categoryGroup: 'deities',
    grammarNoteAr:
      'اسم المعبود بتاح يُكتب بثلاثة أحادية الصوت قياسية: Q3 (p) + X1 (t) + V28 (ḥ) وغالباً يُختتم بمخصص الإله A40.',
    grammarNoteEn:
      'Phonetic spelling of creator god Ptah using uniliterals Q3 (p), X1 (t), and V28 (ḥ), optionally followed by deity determinative A40.',
    epigraphicPurposeEn:
      'Featured across Memphis sanctuary stelae, craftsman dedications at Deir el-Medina, and Ramesside royal titulary.',
    epigraphicPurposeAr:
      'يرد في معابد منف ولوحات الحرفيين بدير المدينة وفي الألقاب الملكية الرامسية بوصفه راعي الفنون والخلق.',
    attestedUsageEn: 'Memphis state god inscriptions, artisan prayers, and royal name compounds such as Siptah or Merenptah.',
    attestedUsageAr: 'معبود منف الرئيس، وراعي النحاتين والحرفيين وأسماء الملوك مثل مرنبتاح.',
    alternativeInterpretationsEn: 'Often paired with title nb-mꜣꜥt ("Lord of Maat/Truth").',
    alternativeInterpretationsAr: 'غالباً ما يقترن بلقب "سيد ماعت (الحق والنظام)".',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'G7'],
    touristContextEn: 'Ptah of Memphis — the cosmic architect and patron deity of sculptors, builders, and craftsmen.',
    touristContextAr: 'الإله بتاح رب منف — المهندس الكوني وراعي النحاتين والبنائين والحرفيين.',
  }),
  defineLexiconEntry({
    id: 'deity-inpw',
    gardinerSequence: ['C6'],
    variants: [['E15'], ['M17', 'N35', 'Q3', 'G43', 'E15']],
    transliteration: 'ỉnpw',
    meaningAr: 'أنوبيس (رب التحنيط وحارس الجبانة)',
    meaningEn: 'Anubis (Deity of Embalming & the Necropolis)',
    partOfSpeech: 'divine_name',
    categoryGroup: 'deities',
    grammarNoteAr:
      'اسم أنوبيس (ỉnpw) يُكتب إما بعلامة الكلمة التصويرية C6 / E15 (ابن آوى الرابض) أو تهجئة صوتية متبوعة بـ E15.',
    grammarNoteEn:
      'Written either logographically with Anubis/jackal signs C6 or E15, or spelled phonetically M17-N35-Q3-G43 with determinative E15.',
    epigraphicPurposeEn:
      'Opens protective offering formulas and tomb-threshold prayers guiding the deceased safely through embalming and judgment.',
    epigraphicPurposeAr:
      'يستهل صلوات الحماية الجنائزية ومداخل المقابر لضمان التحنيط الآمن وعبور الميزان في العالم الآخر.',
    attestedUsageEn: 'Central deity invoked in the second slot of ḥtp-dỉ-nswt offering formulas on tombs and stelae.',
    attestedUsageAr: 'أحد أبرز المعبودات المستدعاة في صيغة "حتب دي نسوت" الجنائزية على أبواب المقابر.',
    alternativeInterpretationsEn: 'Commonly accompanied by epithet tp(y)-ḏw.f ("Who is upon his mountain").',
    alternativeInterpretationsAr: 'يُقرن غالباً بلقبه الشهير "الذي فوق جبله" أي حارس الجبانة.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['E15', 'A40', 'G7'],
    touristContextEn: 'Anubis, the jackal-headed guardian of tombs, embalming shrines, and the weighing of the heart.',
    touristContextAr: 'أنوبيس، حارس الجبانة وإله التحنيط وميزان القلب في العالم الآخر.',
  }),
  defineLexiconEntry({
    id: 'deity-hwthr',
    gardinerSequence: ['O10'],
    variants: [['O10', 'G7'], ['O1', 'G5']],
    transliteration: 'ḥwt-ḥr',
    meaningAr: 'حتحور (بيت حورس — إلهة الموسيقى والفرح والحب)',
    meaningEn: 'Hathor (House of Horus — Goddess of Joy, Music & Love)',
    partOfSpeech: 'divine_name',
    categoryGroup: 'deities',
    grammarNoteAr:
      'اسم مركب يعني حرفياً "بيت حورس" ḥwt-ḥr ويُدمج خطياً بوضع الصقر G5 داخل مخطط البيت/المعبد O10.',
    grammarNoteEn:
      'Compound logogram O10 placing the Horus falcon inside the rectangular enclosure ḥwt ("House of Horus").',
    epigraphicPurposeEn:
      'Anchors temple pillars at Dendera, Deir el-Bahari shrines, and sistrum cult inscriptions celebrating joy and royal protection.',
    epigraphicPurposeAr:
      'يزين أعمدة معبد دندرة ومقاصير الدير البحري ونقوش الصلاصل الطقسية الاحتفالية المكرسة للفرح والحماية.',
    attestedUsageEn: 'Dendera temple sanctuary, Queen Hatshepsut’s shrine, and turquoise mining stelae at Serabit el-Khadim.',
    attestedUsageAr: 'معبد دندرة ومقصورة حتشبسوت ولوحات الفيروز بسرابيط الخادم في سيناء.',
    alternativeInterpretationsEn: 'Greek tradition equated Hathor with Aphrodite; Egyptian texts call her Lady of Turquoise and Dendera.',
    alternativeInterpretationsAr: 'تُلقب في النصوص المصرية بسيدة دندرة وسيدة الفيروز.',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['G7', 'B1'],
    touristContextEn: 'Hathor, meaning "Mansion of Horus," goddess of music, beauty, motherhood, and Dendera Temple.',
    touristContextAr: 'المعبودة حتحور وتعني "بيت حورس"، ربة الموسيقى والجمال والفرح ومعبدها الأشهر في دندرة.',
  }),
  defineLexiconEntry({
    id: 'formula-dd-mdw',
    gardinerSequence: ['I10', 'D46', 'S43'],
    variants: [['I10', 'S43'], ['I10', 'D46', 'S43', 'Z2']],
    transliteration: 'ḏd-mdw',
    meaningAr: 'تلاوة / كلمات منقوشة يتلوها (المعبود)',
    meaningEn: 'Words Spoken (by) / Ritual Recitation',
    partOfSpeech: 'formula',
    categoryGroup: 'royal_formulas',
    grammarNoteAr:
      'صيغة افتتاحية تتكون من الفعل ḏd ("يقول" I10 + المكمّل الصوتي D46) والاسم mdw ("كلام" S43).',
    grammarNoteEn:
      'Standard heading combining verb ḏd ("speak", I10 + complement D46) and noun mdw ("words", S43).',
    epigraphicPurposeEn:
      'Marks the start of spoken speeches carved beside gods and goddesses on temple reliefs, tomb scenes, and Pyramid Texts.',
    epigraphicPurposeAr:
      'يُفتتح به خطاب المعبودات على جدران المعابد والمقابر ليبيّن بداية القول المقدس الموجَّه إلى الملك.',
    attestedUsageEn: 'Appears directly above deities speaking to the pharaoh: "ḏd-mdw ỉn [Deity]..." ("Words spoken by...").',
    attestedUsageAr: 'يتصدر أعمدة الكتابة فوق صور الآلهة المتحدثين للملك في النقوش الجدارية.',
    alternativeInterpretationsEn: 'Conventionally translated "Recitation" or "Words spoken by...".',
    alternativeInterpretationsAr: 'يُترجم اصطلاحياً "كلمات تُتلى" أو "حديث يلقيه...".',
    isVerifiedCompletePhrase: true,
    allowedDeterminatives: ['Z2', 'Y1'],
    touristContextEn: 'Think of this as ancient Egypt’s "speech bubble" marker — placed right before a god’s words to a king.',
    touristContextAr: 'بمثابة علامة بداية الخطاب المقدس في النقوش، وتُنقش قبل كلمات المعبود الموجهة للملك.',
  }),
  defineLexiconEntry({
    id: 'noun-ntr',
    gardinerSequence: ['R8'],
    variants: [['R8', 'A40'], ['R8', 'Z1']],
    transliteration: 'nṯr',
    meaningAr: 'إله / معبود / مقدس',
    meaningEn: 'God / Deity / Divine Being',
    partOfSpeech: 'noun',
    categoryGroup: 'lexicon_roots',
    grammarNoteAr:
      'الاسم الثلاثي الجذر nṯr ("إله") ويُكتب براية المعبد المقدسة R8 (ثلاثي الصوت/رمز معنوي) وقد يتبعه A40 أو شرطته.',
    grammarNoteEn:
      'Core triliteral noun nṯr written with the sacred temple banner/cloth on pole R8, optionally reinforced by A40 or stroke Z1.',
    epigraphicPurposeEn:
      'Ubiquitous foundational term across temple lintels, priestly titles (ḥm-nṯr "servant of the god"), and mdw-nṯr ("hieroglyphs").',
    epigraphicPurposeAr:
      'أحد أكثر الرموز قداسةً وانتشاراً في أعتاب المعابد وألقاب الكهنة ("حم-نتر") وعبارة "مدو نتر" (الكتابة المقدسة).',
    attestedUsageEn: 'Used in "mdw-nṯr" ("divine words / hieroglyphs"), "nṯr nfr" ("the good god / Pharaoh"), and temple dedications.',
    attestedUsageAr: 'يرد في "مدو نتر" (كلام الإله) وفي "نتر نفر" (الإله الطيب) وفي إهداءات المعابد.',
    alternativeInterpretationsEn: 'With plural strokes Z2 (nṯrw), it reads "the gods". With feminine X1 (nṯrt), "goddess".',
    alternativeInterpretationsAr: 'بإضافة شرطات الجمع Z2 يصبح "الآلهة" (نترو)، ومع تاء التأنيث X1 "إلهة" (نترت).',
    isVerifiedCompletePhrase: false,
    allowedDeterminatives: ['A40', 'G7', 'Z1'],
    touristContextEn: 'The sacred temple flag representing "God" or "divine" — carved everywhere on temple walls and priesthoods.',
    touristContextAr: 'راية المعبد المقدسة التي تعني "إله" أو "مقدس"، وهي من أكثر العلامات حضوراً على واجهات المعابد.',
  }),
];
