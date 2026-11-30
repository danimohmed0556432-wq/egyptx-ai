export type GardinerSignRole = 'phonogram' | 'ideogram' | 'determinative';
export type GardinerSignCategory =
  | 'uniliteral'
  | 'biliteral'
  | 'triliteral'
  | 'ideogram'
  | 'logogram'
  | 'determinative';

export type GardinerCategoryCode =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z'
  | 'Aa';

export interface GardinerCategoryMeta {
  code: GardinerCategoryCode;
  labelEn: string;
  labelAr: string;
}

export const GARDINER_CATEGORIES: GardinerCategoryMeta[] = [
  { code: 'A', labelEn: 'Man and His Occupations', labelAr: 'الرجل وأعماله' },
  { code: 'B', labelEn: 'Woman and Her Occupations', labelAr: 'المرأة وأعمالها' },
  { code: 'C', labelEn: 'Anthropomorphic Deities', labelAr: 'المعبودات بهيئة بشرية' },
  { code: 'D', labelEn: 'Parts of the Human Body', labelAr: 'أجزاء جسم الإنسان' },
  { code: 'E', labelEn: 'Mammals', labelAr: 'الثدييات' },
  { code: 'F', labelEn: 'Parts of Mammals', labelAr: 'أجزاء الثدييات' },
  { code: 'G', labelEn: 'Birds', labelAr: 'الطيور' },
  { code: 'H', labelEn: 'Parts of Birds', labelAr: 'أجزاء الطيور' },
  { code: 'I', labelEn: 'Amphibians & Reptiles', labelAr: 'الزواحف والبرمائيات' },
  { code: 'K', labelEn: 'Fish & Parts of Fish', labelAr: 'الأسماك وأجزاؤها' },
  { code: 'L', labelEn: 'Invertebrates & Lesser Animals', labelAr: 'اللافقاريات والحشرات' },
  { code: 'M', labelEn: 'Trees & Plants', labelAr: 'الأشجار والنباتات' },
  { code: 'N', labelEn: 'Sky, Earth & Water', labelAr: 'السماء والأرض والماء' },
  { code: 'O', labelEn: 'Buildings & Architecture', labelAr: 'المباني والعمارة' },
  { code: 'P', labelEn: 'Ships & Parts of Ships', labelAr: 'السفن وأجزاؤها' },
  { code: 'Q', labelEn: 'Domestic & Funerary Furniture', labelAr: 'الأثاث المنزلي والجنائزي' },
  { code: 'R', labelEn: 'Temple Furniture & Sacred Emblems', labelAr: 'أثاث المعابد والشارات المقدسة' },
  { code: 'S', labelEn: 'Crowns, Dress & Staves', labelAr: 'التيجان والملابس والصولجانات' },
  { code: 'T', labelEn: 'Warfare, Hunting & Butchery', labelAr: 'الحرب والصيد' },
  { code: 'U', labelEn: 'Agriculture, Crafts & Professions', labelAr: 'الزراعة والحرف' },
  { code: 'V', labelEn: 'Rope, Fiber, Baskets & Bags', labelAr: 'الحبال والسلال والأكياس' },
  { code: 'W', labelEn: 'Vessels of Stone & Earthenware', labelAr: 'الأواني الحجرية والفخارية' },
  { code: 'X', labelEn: 'Loaves & Cakes', labelAr: 'الخبز والقرابين' },
  { code: 'Y', labelEn: 'Writings, Games & Music', labelAr: 'الكتابة والألعاب والموسيقى' },
  { code: 'Z', labelEn: 'Strokes & Geometric Figures', labelAr: 'الشرطات والأشكال الهندسية' },
  { code: 'Aa', labelEn: 'Unclassified Signs', labelAr: 'علامات غير مصنفة' },
];

export interface GardinerSignEntry {
  unicode: string;
  gardinerCode: string;
  category: GardinerCategoryCode;
  nameEn: string;
  nameAr: string;
  phonetic: string;
  meaningEn: string;
  meaningAr: string;
  role: GardinerSignRole;
  signCategory: GardinerSignCategory;
  roleDetailEn: string;
  roleDetailAr: string;
  names: Record<string, string>;
  meanings: Record<string, string>;
}

export const DETERMINATIVE_PHONETIC_LABEL = 'None (Determinative)';
export const DETERMINATIVE_PHONETIC_LABEL_AR = 'لا يوجد (مخصص)';

export const ANIMATE_DIRECTIONAL_SIGNS = new Set<string>([
  'G1',
  'G5',
  'G7',
  'G17',
  'G26',
  'G39',
  'G43',
  'A1',
  'A2',
  'A40',
  'B1',
  'C2',
  'C6',
  'C10',
  'D54',
  'D55',
  'E15',
  'E23',
  'E34',
  'F4',
  'F21',
  'I9',
  'I10',
  'K1',
  'L2',
]);

export const TRAILING_DETERMINATIVES = new Set<string>([
  'A1',
  'A2',
  'B1',
  'A40',
  'C2',
  'G7',
  'D54',
  'D55',
  'N1',
  'N25',
  'O49',
  'P1',
  'Y1',
  'Z1',
  'Z2',
]);

function resolveCategoryCode(gardinerCode: string): GardinerCategoryCode {
  if (/^Aa/i.test(gardinerCode)) return 'Aa';
  const letter = gardinerCode.charAt(0).toUpperCase() as GardinerCategoryCode;
  return letter;
}

function makeSign(
  unicode: string,
  gardinerCode: string,
  nameEn: string,
  nameAr: string,
  phonetic: string,
  meaningEn: string,
  meaningAr: string,
  role: GardinerSignRole,
  roleDetailEn?: string,
  roleDetailAr?: string,
  signCategory?: GardinerSignCategory
): GardinerSignEntry {
  const safePhonetic = role === 'determinative' ? DETERMINATIVE_PHONETIC_LABEL : phonetic;
  const resolvedCategory: GardinerSignCategory =
    signCategory ||
    (role === 'determinative'
      ? 'determinative'
      : role === 'ideogram'
      ? 'ideogram'
      : 'uniliteral');
  const defaultDetailEn =
    role === 'determinative' ? 'Determinative' : role === 'ideogram' ? 'Ideogram' : 'Phonogram';
  const defaultDetailAr =
    role === 'determinative' ? 'مخصص' : role === 'ideogram' ? 'رمز معنوي' : 'رمز صوتي';
  return {
    unicode,
    gardinerCode,
    category: resolveCategoryCode(gardinerCode),
    nameEn,
    nameAr,
    phonetic: safePhonetic,
    meaningEn,
    meaningAr,
    role,
    signCategory: resolvedCategory,
    roleDetailEn: roleDetailEn || defaultDetailEn,
    roleDetailAr: roleDetailAr || defaultDetailAr,
    names: { en: nameEn, ar: nameAr },
    meanings: { en: meaningEn, ar: meaningAr },
  };
}

export const GARDINER_SIGNS: Record<string, GardinerSignEntry> = {
  G1: makeSign('𓄿', 'G1', 'Egyptian Vulture', 'نسر مصري', 'ꜣ', 'Uniliteral phonetic sign (Egyptological aleph ꜣ) — sign identification only; does not form a word in isolation', 'رمز صوتي أحادي (الألف المصري ꜣ) — تعريف للعلامة فقط ولا يشكّل كلمة كاملة بمفرده', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي'),
  G17: makeSign('𓅓', 'G17', 'Owl', 'بومة', 'm', 'in, from, as (preposition m)', 'في / من / مثل (حرف الجر m)', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي'),
  G26: makeSign('𓅞', 'G26', 'Sacred Ibis on Standard', 'أبو منجل المقدس على حامل', 'ḏḥwty', 'Thoth (deity of wisdom and writing)', 'تحوت (إله الحكمة والكتابة)', 'ideogram'),
  G39: makeSign('𓅭', 'G39', 'Pintail Duck', 'بطة البلبول', 'zꜣ / sA', 'son / duck', 'ابن / بطة', 'ideogram'),
  G43: makeSign('𓅱', 'G43', 'Quail Chick', 'فرخ السمان', 'w', 'phonetic w / plural marker', 'صوت الواو (w)', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي'),
  A1: makeSign('𓀀', 'A1', 'Seated Man', 'رجل جالس', DETERMINATIVE_PHONETIC_LABEL, 'Determinative only — indicates a man, male person, or human agent', 'مخصص فقط — يدل على الرجل أو الشخص المذكر أو الفاعل البشري', 'determinative', 'Determinative', 'مخصص'),
  AA1: makeSign('𓐍', 'Aa1', 'Placenta / Sieve', 'دائرة مخططة (خاء)', 'ḫ', 'Phonetic sign (ḫ) — commonly used as a phonetic complement in ꜥnḫ (life)', 'رمز صوتي (ḫ) — يُستخدم كثيراً كمكمّل صوتي في كلمة عنخ (الحياة)', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي'),
  D2: makeSign('𓁶', 'D2', 'Human Face', 'وجه بشري', 'ḥr', 'face / upon / Horus', 'وجه / على / فوق', 'ideogram'),
  D4: makeSign('𓁹', 'D4', 'Eye', 'عين', 'jr / ir', 'eye / to make / to do', 'عين / يفعل / يصنع', 'ideogram'),
  D21: makeSign('𓂋', 'D21', 'Mouth', 'فم', 'r', 'mouth / toward / to', 'فم / إلى / نحو', 'phonogram'),
  D36: makeSign('𓂝', 'D36', 'Forearm', 'ساعد', 'ꜥ (a)', 'arm / hand / phonetic ayin', 'ذراع / صوت العين (a)', 'phonogram'),
  D46: makeSign('𓂧', 'D46', 'Extended Hand', 'يد ممدودة', 'd', 'hand / give / phonetic d', 'يد / يعطي / صوت (d)', 'phonogram'),
  D54: makeSign('𓂻', 'D54', 'Walking Legs', 'ساقان تمشيان', DETERMINATIVE_PHONETIC_LABEL, 'walk / go forth / movement (determinative)', 'يمشي / يخرج / حركة (مخصص)', 'determinative'),
  D55: makeSign('𓂼', 'D55', 'Legs Walking Backwards', 'ساقان تمشيان للخلف', DETERMINATIVE_PHONETIC_LABEL, 'turn back / return (determinative)', 'يرجع / يعود (مخصص)', 'determinative'),
  E23: makeSign('𓃭', 'E23', 'Recumbent Lion', 'أسد رابض', 'rw', 'lion / phonetic r or l', 'أسد / صوت (rw)', 'phonogram'),
  F21: makeSign('𓄔', 'F21', 'Ear of Ox', 'أذن ثور', 'sḏm', 'hear / listen / ear', 'يسمع / ينصت / أذن', 'ideogram'),
  F35: makeSign('𓄤', 'F35', 'Heart and Windpipe', 'القلب والقصبة الهوائية', 'nfr', 'good / beautiful / complete', 'جميل / طيب / كامل', 'ideogram'),
  I6: makeSign('𓆎', 'I6', 'Crocodile Scale', 'حرشفة تمساح', 'km', 'black / fertile Nile silt (km)', 'أسود / طمي النيل الخصب', 'phonogram'),
  I9: makeSign('𓆑', 'I9', 'Horned Viper', 'أفعى مقرنة', 'f', 'he / his / phonetic f', 'هو / ضمير الغائب (f)', 'phonogram'),
  I10: makeSign('𓆓', 'I10', 'Cobra at Rest', 'كوبرا', 'ḏ (D)', 'speak / say / phonetic dj', 'يقول / صوت (ḏ)', 'phonogram'),
  L1: makeSign('𓆣', 'L1', 'Scarab Beetle', 'جعران', 'ḫpr', 'become / transform / manifest', 'يتحول / يتكوّن / يتجلّى', 'ideogram'),
  M13: makeSign('𓇅', 'M13', 'Papyrus Stem', 'ساق بردي', 'wꜣḏ', 'green / flourish / fresh', 'أخضر / يزدهر / نضر', 'ideogram'),
  M17: makeSign('𓇋', 'M17', 'Flowering Reed Leaf', 'ورقة قصب مزهرة', 'j / i', 'phonetic i / y', 'صوت الياء (i)', 'phonogram'),
  M23: makeSign('𓇓', 'M23', 'Sedge Plant', 'نبات السعد', 'nsw', 'king of Upper Egypt', 'ملك مصر العليا', 'ideogram'),
  N5: makeSign('𓇳', 'N5', 'Sun Disk', 'قرص الشمس', 'rꜥ / hrw', 'sun / day / Ra', 'شمس / يوم / رع', 'ideogram'),
  N14: makeSign('𓇼', 'N14', 'Five-Pointed Star', 'نجمة خماسية', 'sbꜣ / dwꜣ', 'star / morning / praise / hour', 'نجم / صباح / تسبيح', 'ideogram'),
  N35: makeSign('𓈖', 'N35', 'Single Water Ripple', 'موجة ماء واحدة', 'n', 'Phonetic sign (n) — grammatical/prepositional meaning requires sentence context', 'رمز صوتي (n) — المعنى النحوي أو حرف الجر يتطلب سياق جملة موثقة', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي'),
  N35A: makeSign('𓈗', 'N35A', 'Triple Water Ripples', 'ثلاث موجات ماء متوازية', 'mw', 'Water / liquid / Nile flood (mw)', 'ماء / سائل / فيضان النيل (mw)', 'ideogram'),
  N37: makeSign('𓈙', 'N37', 'Pool / Basin', 'حوض ماء', 'š', 'lake / pool / phonetic sh', 'بحيرة / حوض / صوت (sh)', 'phonogram'),
  O1: makeSign('𓉐', 'O1', 'House Plan', 'مخطط بيت', 'pr', 'house / estate / go forth', 'بيت / معبد / يخرج', 'ideogram'),
  O34: makeSign('𓊃', 'O34', 'Door Bolt', 'مزلاج باب', 'z / s', 'door bolt / phonetic z or s', 'مزلاج / صوت (z/s)', 'phonogram'),
  O49: makeSign('𓊖', 'O49', 'Town Crossroads', 'مفترق طرق (مدينة)', DETERMINATIVE_PHONETIC_LABEL, 'town / city / inhabited land (determinative)', 'مدينة / بلدة / أرض مأهولة (مخصص)', 'determinative'),
  Q1: makeSign('𓊨', 'Q1', 'Throne / Seat', 'عرش / مقعد', 'st / ꜣst', 'seat / throne / Isis', 'عرش / مكان / إيزيس', 'ideogram'),
  Q3: makeSign('𓊪', 'Q3', 'Stool / Reed Mat', 'مقعد / حصيرة', 'p', 'stool / phonetic p', 'مقعد / صوت (p)', 'phonogram'),
  R4: makeSign('𓊵', 'R4', 'Bread Loaf on Reed Mat (Offering Table)', 'مائدة قرابين', 'ḥtp', 'peace / offering / satisfied', 'سلام / قربان / رضا', 'ideogram'),
  S29: makeSign('𓋴', 'S29', 'Folded Cloth', 'قماش مطوي', 's / snb', 'health / phonetic s', 'الصحة / صوت (s)', 'phonogram'),
  S34: makeSign('𓋹', 'S34', 'Ankh (Sandal Strap)', 'عنخ (مفتاح الحياة)', 'ꜥnḫ', 'Triliteral / logogram (ꜥnḫ) — life / to live', 'رمز ثلاثي / علامة كلمة (ꜥnḫ) — الحياة / يحيا', 'ideogram', 'Triliteral Phonogram / Logogram / Ideogram', 'رمز صوتي ثلاثي / علامة كلمة / رمز معنوي', 'triliteral'),
  S38: makeSign('𓋾', 'S38', 'Crook Scepter', 'صولجان الحاكم', 'ḥqꜣ', 'ruler / govern', 'حاكم / يحكم', 'ideogram'),
  S43: makeSign('𓌃', 'S43', 'Walking Stick / Staff', 'عصا المشي', 'mdw', 'speech / word / staff', 'كلام / كلمة / عصا', 'ideogram'),
  U28: makeSign('𓍑', 'U28', 'Fire Drill', 'مثقاب النار', 'wḏꜣ', 'prosperity / soundness / whole', 'الازدهار / السلامة', 'ideogram'),
  V28: makeSign('𓎛', 'V28', 'Wick of Twisted Flax', 'فتيلة كتان مجدولة', 'ḥ', 'phonetic emphatic h', 'صوت الحاء (ḥ)', 'phonogram'),
  V30: makeSign('𓎟', 'V30', 'Wicker Basket', 'سلة منسوجة', 'nb', 'lord / master / every / all', 'رب / سيد / كل', 'ideogram'),
  W11: makeSign('𓎼', 'W11', 'Jar Stand', 'حامل جرة', 'g', 'jar stand / phonetic g', 'حامل إناء / صوت (g)', 'phonogram'),
  X1: makeSign('𓏏', 'X1', 'Semicircular Bread Loaf', 'رغيف خبز نصف دائري', 't', 'bread / feminine ending t', 'خبز / تاء التأنيث (t)', 'phonogram'),
  Y3: makeSign('𓏞', 'Y3', 'Scribal Kit', 'أدوات الكاتب', 'zš / sS', 'scribe / write / document', 'كاتب / يكتب / وثيقة', 'ideogram'),
  Y5: makeSign('𓏠', 'Y5', 'Senet Game Board', 'لوحة لعبة سينيت', 'mn', 'endure / remain / Amun root', 'يدوم / يثبت', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  A40: makeSign('𓀭', 'A40', 'Seated Bearded God', 'إله جالس ملتحٍ', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for male deity / divine figure', 'مخصص يدل على الإله المذكر / الشخصية الإلهية', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  B1: makeSign('𓁐', 'B1', 'Seated Woman', 'امرأة جالسة', DETERMINATIVE_PHONETIC_LABEL, 'Determinative only — applies exclusively to female persons, women’s names, or feminine human/divine roles', 'مخصص فقط — يُستخدم حصراً للمرأة أو أسماء النساء أو الأدوار الأنثوية', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  C2: makeSign('𓁛', 'C2', 'Seated Falcon-Headed Deity', 'إله جالس برأس صقر', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for Ra / solar deity', 'مخصص يدل على رع / الإله الشمسي', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  C10: makeSign('𓁧', 'C10', 'Seated Goddess Maat', 'المعبودة ماعت جالسة', 'mꜣꜥt', 'Maat (cosmic truth, order, justice)', 'ماعت (الحق والنظام الكوني والعدالة)', 'ideogram', 'Ideogram / Logogram', 'رمز معنوي / علامة كلمة', 'ideogram'),
  G5: makeSign('𓅃', 'G5', 'Horus Falcon', 'صقر حورس', 'ḥrw', 'Horus (ḥrw) — falcon sky deity and divine kingship logogram', 'حورس (ḥrw) — معبود الصقر ورمز الملكية الإلهية', 'ideogram', 'Logogram / Divine Name', 'علامة كلمة / اسم إلهي', 'ideogram'),
  G7: makeSign('𓅆', 'G7', 'Falcon on Standard', 'صقر على حامل ملكي', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for deity / sacred divine name', 'مخصص للأسماء المقدسة والمعبودات', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  H6: makeSign('𓆄', 'H6', 'Ostrich Feather', 'ريشة نعام', 'šw / mꜣꜥt', 'feather / truth / Shu / Maat', 'ريشة / الحق / شو / ماعت', 'ideogram', 'Ideogram / Biliteral', 'رمز معنوي / ثنائي الصوت', 'ideogram'),
  L2: makeSign('𓆤', 'L2', 'Bee', 'نحلة', 'bỉty', 'King of Lower Egypt (bee)', 'ملك مصر السفلى (النحلة)', 'ideogram', 'Ideogram / Logogram', 'رمز معنوي / علامة كلمة', 'ideogram'),
  N16: makeSign('𓇾', 'N16', 'Flat Alluvial Land', 'أرض منبسطة', 'tꜣ', 'land / earth / Egypt (ta)', 'أرض / يابسة (تا)', 'ideogram', 'Ideogram / Biliteral', 'رمز معنوي / ثنائي الصوت', 'biliteral'),
  N25: makeSign('𓈉', 'N25', 'Sandy Hill Country', 'أرض جبلية رملية', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for foreign land / desert / hill country', 'مخصص للأرض الأجنبية / الصحراء / البلاد الجبلية', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  O29: makeSign('𓉼', 'O29', 'Wooden Column', 'عمود خشبي', 'ꜥꜣ', 'great / large / column', 'عظيم / كبير / عمود', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  R8: makeSign('𓊹', 'R8', 'Cloth Wound on Pole', 'راية المعبد المقدسة', 'nṯr', 'god / deity / sacred', 'إله / معبود / مقدس', 'ideogram', 'Ideogram / Triliteral', 'رمز معنوي / ثلاثي الصوت', 'triliteral'),
  U2: makeSign('𓌳', 'U2', 'Sickle', 'منجل', 'mꜣ', 'sickle / biliteral phonetic ma', 'منجل / صوت ثنائي (ما)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  X8: makeSign('𓏙', 'X8', 'Conical Bread Loaf', 'رغيف مخروطي', 'dỉ / rḏỉ', 'give / granted (di)', 'يعطي / يمنح', 'ideogram', 'Ideogram / Logogram', 'رمز معنوي / علامة كلمة', 'ideogram'),
  Y1: makeSign('𓏛', 'Y1', 'Papyrus Roll Tied and Sealed', 'لفافة بردي مختومة', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for abstract concept / writing / book', 'مخصص للمفاهيم المجردة / الكتابة / السجل', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  Z1: makeSign('𓏤', 'Z1', 'Single Stroke', 'شرطة مفردة', DETERMINATIVE_PHONETIC_LABEL, 'Determinative / ideogram marker (indicates sign stands as its object)', 'مخصص للعلامة المفردة ككلمة مستقلة', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  Z2: makeSign('𓏥', 'Z2', 'Three Plural Strokes', 'ثلاث شرطات للجمع', DETERMINATIVE_PHONETIC_LABEL, 'Determinative marking grammatical plural', 'مخصص يدل على الجمع في المصرية القديمة', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  A2: makeSign('𓀁', 'A2', 'Man with Hand to Mouth', 'رجل يضع يده على فمه', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for eating, drinking, speaking, thinking, and emotion', 'مخصص للأكل والشرب والكلام والتفكير والمشاعر', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  C6: makeSign('𓁢', 'C6', 'Seated Jackal-Headed Deity (Anubis)', 'إله جالس برأس ابن آوى (أنوبيس)', 'ỉnpw', 'Anubis (ỉnpw) — deity of embalming and necropolis', 'أنوبيس (ỉnpw) — معبود التحنيط والجبانة', 'ideogram', 'Logogram / Divine Name', 'علامة كلمة / اسم إلهي', 'logogram'),
  E15: makeSign('𓃢', 'E15', 'Recumbent Jackal', 'ابن آوى رابض', 'ỉnpw', 'Anubis / Jackal on shrine or standard', 'أنوبيس / ابن آوى حارس الجبانة', 'ideogram', 'Logogram / Divine Name', 'علامة كلمة / اسم إلهي', 'logogram'),
  E34: makeSign('𓃹', 'E34', 'Desert Hare', 'أرنب صحراوي', 'wn', 'to exist / be / open (biliteral wn)', 'يكون / يوجد / يفتح (ثنائي الصوت wn)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  F4: makeSign('𓄂', 'F4', 'Forepart of Lion', 'مقدمة أسد', 'ḥꜣt', 'front / beginning / foremost / chief (biliteral ḥꜣt)', 'مقدمة / بداية / رئيس (ثنائي الصوت ḥꜣt)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  F31: makeSign('𓄟', 'F31', 'Three Fox Skins Tied Together', 'ثلاثة جلود ثعالب مربوطة', 'ms', 'give birth / born of (biliteral ms)', 'يلد / مولود من (ثنائي الصوت ms)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  K1: makeSign('𓆛', 'K1', 'Tilapia (Bulti Fish)', 'سمكة بلطي نيلية', 'ỉn', 'tilapia fish / phonetic root in ỉn ("bring")', 'سمكة البلطي / الجذر الصوتي ỉn', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  N1: makeSign('𓇯', 'N1', 'Sky Canopy', 'سقف السماء', 'pt', 'sky / heaven / above (ideogram pt and sky determinative)', 'السماء / فوق (رمز معنوي pt ومخصص للسماء)', 'ideogram', 'Ideogram / Determinative', 'رمز معنوي / مخصص', 'ideogram'),
  N28: makeSign('𓈍', 'N28', 'Sun Rising over Hill', 'شروق الشمس فوق التل', 'ḫꜥ', 'appear in glory / shine / crown (biliteral ḫꜥ)', 'يشرق / يتجلّى في مجد / تاج (ثنائي الصوت ḫꜥ)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  O9: makeSign('𓉠', 'O9', 'Basket atop House Enclosure (Nephthys)', 'سلة فوق مخطط بيت (نفتيس)', 'nbt-ḥwt', 'Nephthys (nbt-ḥwt, "Lady of the House")', 'نفتيس (nbt-ḥwt، سيدة البيت)', 'ideogram', 'Logogram / Divine Name', 'علامة كلمة / اسم إلهي', 'logogram'),
  O10: makeSign('𓉡', 'O10', 'Falcon within House Enclosure (Hathor)', 'صقر داخل مخطط بيت (حتحور)', 'ḥwt-ḥr', 'Hathor (ḥwt-ḥr, "House of Horus")', 'حتحور (ḥwt-ḥr، بيت حورس)', 'ideogram', 'Logogram / Divine Name', 'علامة كلمة / اسم إلهي', 'logogram'),
  O28: makeSign('𓉺', 'O28', 'Column with Tenon', 'عمود معبد برأس تعشيق', 'ỉwn', 'pillar / column / Heliopolis root (biliteral ỉwn)', 'عمود / أصل كلمة أون هليوبوليس (ثنائي الصوت ỉwn)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  P1: makeSign('𓊛', 'P1', 'Sacred Boat / Bark on Water', 'قارب مقدس على الماء', DETERMINATIVE_PHONETIC_LABEL, 'Determinative for boat, ship, sailing, and voyage', 'مخصص للقارب والسفينة والإبحار والرحلة النيلية', 'determinative', 'Determinative', 'مخصص', 'determinative'),
  P5: makeSign('𓊡', 'P5', 'Mast with Inflated Sail', 'صاري بشراع منتفخ', 'ṯꜣw', 'wind / breath of air / sail', 'ريح / نسمة حياة / شراع', 'ideogram', 'Ideogram / Triliteral', 'رمز معنوي / ثلاثي الصوت', 'ideogram'),
  R19: makeSign('𓋆', 'R19', 'Was Scepter with Feather (Thebes)', 'صولجان واس مع ريشة (طيبة)', 'wꜣst', 'Thebes / Theban Nome emblem (wꜣst)', 'طيبة / إقليم طيبة المقدس (wꜣst)', 'ideogram', 'Logogram / Toponym', 'علامة كلمة / اسم مدينة مقدسة', 'logogram'),
  S40: makeSign('𓌀', 'S40', 'Was Scepter', 'صولجان واس (السلطة)', 'wꜣs', 'dominion / power / well-being (triliteral wꜣs)', 'السلطة / القوة / السيادة (ثلاثي الصوت wꜣs)', 'ideogram', 'Ideogram / Triliteral', 'رمز معنوي / ثلاثي الصوت', 'triliteral'),
  T12: makeSign('𓌗', 'T12', 'Bowstring', 'وتر قوس', 'rwḏ / rwd', 'sturdy / endure / firm (triliteral rwḏ)', 'صلب / راسخ / يدوم (ثلاثي الصوت rwḏ)', 'phonogram', 'Phonogram — Triliteral', 'رمز صوتي ثلاثي', 'triliteral'),
  T22: makeSign('𓌢', 'T22', 'Two-Barbed Arrowhead', 'نصل سهم', 'sn', 'brother / companion / two (biliteral sn)', 'أخ / رفيق / اثنان (ثنائي الصوت sn)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  U6: makeSign('𓌸', 'U6', 'Hoe', 'فأس زراعية (معول)', 'mr', 'love / beloved / wish / hoe (biliteral mr)', 'حب / محبوب / معول (ثنائي الصوت mr)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  U7: makeSign('𓌻', 'U7', 'Hoe (Variant)', 'فأس زراعية (شكل بديل)', 'mr', 'love / beloved / hoe (biliteral mr variant)', 'حب / محبوب / معول (صيغة بديلة لـ mr)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
  V13: makeSign('𓍿', 'V13', 'Tethering Rope', 'حبل ربط', 'ṯ', 'phonetic palatal t (ṯ / tj)', 'صوت التاء المعطشة (ṯ)', 'phonogram', 'Phonogram — Uniliteral', 'رمز صوتي أحادي', 'uniliteral'),
  W24: makeSign('𓏌', 'W24', 'Round Nu-Jar', 'إناء نو الكروي', 'nw', 'nu vessel / water pot (biliteral nw)', 'إناء نو / إناء ماء (ثنائي الصوت nw)', 'phonogram', 'Phonogram — Biliteral', 'رمز صوتي ثنائي', 'biliteral'),
};

export const EGYPTIAN_HIEROGLYPHS_DB = GARDINER_SIGNS;

export interface VerifiedInscription {
  sequence: string[];
  transliteration: string;
  translations: Record<string, string>;
  purpose: Record<string, string>;
}

export const VERIFIED_INSCRIPTIONS: VerifiedInscription[] = [
  {
    sequence: ['F21', 'A1', 'S43', 'D46', 'X1'],
    transliteration: 'sḏm s mdw.t',
    translations: {
      en: 'The man hears the speech',
      ar: 'يسمع الرجل الكلام',
    },
    purpose: {
      en: 'Verified Middle Egyptian verbal clause (Verb sḏm + Subject s + Object mdw.t).',
      ar: 'جملة فعلية موثقة في المصرية الوسطى (الفعل sḏm + الفاعل s + المفعول mdw.t).',
    },
  },
  {
    sequence: ['S34', 'U28', 'S29'],
    transliteration: 'ꜥnḫ wḏꜣ snb',
    translations: {
      en: 'Life, Prosperity, Health',
      ar: 'الحياة، الازدهار، الصحة',
    },
    purpose: {
      en: 'Verified royal blessing formula (ankh wedja seneb).',
      ar: 'صيغة دعاء ملكي مصري قديم موثقة (عنخ وجا سنب).',
    },
  },
  {
    sequence: ['I6', 'G17', 'X1', 'O49'],
    transliteration: 'kmt',
    translations: {
      en: 'Kemet (Egypt — The Black Land)',
      ar: 'كمت (مصر — الأرض الخصبة)',
    },
    purpose: {
      en: 'Verified Ancient Egyptian endonym for Egypt with town determinative O49.',
      ar: 'الاسم المصري القديم الموثق لمصر مع مخصص المدينة O49.',
    },
  },
  {
    sequence: ['F35', 'R4', 'X1', 'Q3'],
    transliteration: 'nfr ḥtp',
    translations: {
      en: 'Good is Peace / Beautiful Offering',
      ar: 'جميل هو السلام / قربان طيب',
    },
    purpose: {
      en: 'Verified classical offering and peace phrase (nfr ḥtp).',
      ar: 'عبارة سلام وقرابين كلاسيكية موثقة (nfr ḥtp).',
    },
  },
  {
    sequence: ['O1', 'D54', 'Y3', 'A1', 'G1', 'G17', 'N14', 'N5'],
    transliteration: 'pr(j) zš m dwꜣw',
    translations: {
      en: 'The scribe goes forth in the morning',
      ar: 'يخرج الكاتب في الصباح',
    },
    purpose: {
      en: 'Verified Middle Egyptian sentence (Verb prj + Subject zš + Adverbial m dwꜣw).',
      ar: 'جملة موثقة في المصرية الوسطى (الفعل prj + الفاعل zš + شبه الجملة m dwꜣw).',
    },
  },
  {
    sequence: ['S34', 'N35', 'AA1'],
    transliteration: 'ꜥnḫ',
    translations: {
      en: 'Life / To live (with phonetic complements n and ḫ)',
      ar: 'الحياة / يحيا (مع المكمّلين الصوتيين n و ḫ)',
    },
    purpose: {
      en: 'Orthographic spelling of ꜥnḫ ("life"): S34 logogram reinforced by phonetic complements N35 (n) and Aa1 (ḫ).',
      ar: 'كتابة إملائية لكلمة ꜥnḫ ("الحياة"): علامة S34 مدعومة بالمكمّلين الصوتيين N35 (n) و Aa1 (ḫ).',
    },
  },
  {
    sequence: ['S34', 'N35'],
    transliteration: 'ꜥnḫ',
    translations: {
      en: 'Life / To live (with phonetic complement n)',
      ar: 'الحياة / يحيا (مع المكمّل الصوتي n)',
    },
    purpose: {
      en: 'Orthographic spelling of ꜥnḫ ("life"): S34 reinforced by phonetic complement N35 (n).',
      ar: 'كتابة إملائية لكلمة ꜥnḫ ("الحياة"): علامة S34 مدعومة بالمكمّل الصوتي N35 (n).',
    },
  },
];

export function resolveVisualToGardinerCode(candidateCode: string, visualObject: string): string {
  const desc = String(visualObject || '').toLowerCase();

  // Distinguish triple stacked water ripples (N35A) from single water ripple (N35)
  if (/triple water|three water|three ripples|3 ripples|stacked ripples|water ripples/.test(desc)) return 'N35A';
  if (/water ripple|single ripple|zigzag water/.test(desc)) return 'N35';
  if (/placenta|\bsieve\b|hatched circle|striped circle|shaded circle|horizontal lines inside circle/.test(desc)) return 'AA1';

  if (/\bear\b|bovine ear|ox ear/.test(desc)) return 'F21';
  if (/man with hand to mouth|hand to mouth/.test(desc)) return 'A2';
  if (/seated man|kneeling man|\bperson\b|seated figure/.test(desc)) return 'A1';
  if (/anubis.*deity|jackal-headed deity/.test(desc)) return 'C6';
  if (/recumbent jackal|jackal on shrine|\banubis\b/.test(desc)) return 'E15';
  if (/desert hare|\bhare\b|rabbit/.test(desc)) return 'E34';
  if (/forepart of lion|lion forepart/.test(desc)) return 'F4';
  if (/fox skins|three fox/.test(desc)) return 'F31';
  if (/tilapia|bulti fish|\bfish\b/.test(desc)) return 'K1';
  if (/sky canopy|sky ceiling|\bsky\b/.test(desc)) return 'N1';
  if (/sun rising over hill|sunrise hill|coronation hill/.test(desc)) return 'N28';
  if (/nephthys/.test(desc)) return 'O9';
  if (/hathor/.test(desc)) return 'O10';
  if (/tenon|heliopolis pillar/.test(desc)) return 'O28';
  if (/sacred boat|solar bark|\bboat\b|\bship\b/.test(desc)) return 'P1';
  if (/mast with sail|inflated sail|\bsail\b/.test(desc)) return 'P5';
  if (/was scepter with feather|thebes emblem/.test(desc)) return 'R19';
  if (/was scepter|dominion scepter/.test(desc)) return 'S40';
  if (/bowstring/.test(desc)) return 'T12';
  if (/arrowhead/.test(desc)) return 'T22';
  if (/\bhoe\b|mattock/.test(desc)) return 'U6';
  if (/tethering rope|tether/.test(desc)) return 'V13';
  if (/nu-jar|round pot|globular jar/.test(desc)) return 'W24';
  if (/\bstaff\b|\bstick\b|\bclub\b|\bmace\b|\bbaton\b|\brod\b/.test(desc)) return 'S43';
  if (/extended hand|\bhand\b|\bpalm\b/.test(desc)) return 'D46';
  if (/\bbread\b|\bloaf\b|semicircle|\bdome\b|half circle/.test(desc)) return 'X1';
  if (/\bankh\b|\blife\b|loop cross/.test(desc)) return 'S34';
  if (/fire drill|\bwedja\b/.test(desc)) return 'U28';
  if (/folded cloth|\bseneb\b|\bsenb\b/.test(desc)) return 'S29';
  if (/walking legs|\blegs\b/.test(desc)) return 'D54';
  if (/scribal|\bpalette\b|\bwriting\b/.test(desc)) return 'Y3';
  if (/\bvulture\b|\beagle\b/.test(desc)) return 'G1';
  if (/\bowl\b/.test(desc)) return 'G17';
  if (/quail|chick/.test(desc)) return 'G43';
  if (/\bhouse\b/.test(desc)) return 'O1';
  if (/\bmouth\b/.test(desc)) return 'D21';
  if (/\bstar\b/.test(desc)) return 'N14';
  if (/\bsun\b/.test(desc)) return 'N5';
  if (/\bscarab\b/.test(desc)) return 'L1';
  if (/\boffering\b/.test(desc)) return 'R4';
  if (/\bstool\b/.test(desc)) return 'Q3';
  if (/\btown\b|crossroads/.test(desc)) return 'O49';
  if (/crocodile/.test(desc)) return 'I6';
  if (/\bheart\b|\bnefer\b/.test(desc)) return 'F35';
  if (/horned viper|\bviper\b/.test(desc)) return 'I9';
  if (/\bcobra\b/.test(desc)) return 'I10';
  if (/reed leaf|\bleaf\b/.test(desc)) return 'M17';
  if (/forearm|\barm\b/.test(desc)) return 'D36';
  if (/twisted flax|\bflax\b|\bwick\b/.test(desc)) return 'V28';
  if (/\bduck\b/.test(desc)) return 'G39';
  if (/falcon on standard/.test(desc)) return 'G7';
  if (/\bfalcon\b|\bhawk\b/.test(desc)) return 'G5';
  if (/seated woman|kneeling woman|female figure/.test(desc)) return 'B1';
  if (/seated god|bearded god|deity figure/.test(desc)) return 'A40';
  if (/maat|goddess with feather/.test(desc)) return 'C10';
  if (/feather/.test(desc)) return 'H6';
  if (/\bbee\b|\bwasp\b/.test(desc)) return 'L2';
  if (/flat land|alluvial land/.test(desc)) return 'N16';
  if (/foreign land|hill country|three hills|desert hills/.test(desc)) return 'N25';
  if (/\bcolumn\b|\bpillar\b/.test(desc)) return 'O29';
  if (/\bflag\b|cloth on pole|temple banner/.test(desc)) return 'R8';
  if (/\bsickle\b/.test(desc)) return 'U2';
  if (/conical loaf|conical bread/.test(desc)) return 'X8';
  if (/papyrus roll|\bscroll\b/.test(desc)) return 'Y1';
  if (/three strokes|plural strokes/.test(desc)) return 'Z2';
  if (/single stroke|vertical stroke/.test(desc)) return 'Z1';
  if (/\bcrook\b/.test(desc)) return 'S38';
  if (/\blion\b/.test(desc)) return 'E23';
  if (/basket/.test(desc)) return 'V30';
  if (/\beye\b/.test(desc)) return 'D4';
  if (/\bface\b/.test(desc)) return 'D2';
  if (/throne/.test(desc)) return 'Q1';
  if (/sedge/.test(desc)) return 'M23';
  if (/pool|basin/.test(desc)) return 'N37';
  if (/door bolt/.test(desc)) return 'O34';
  if (/jar stand/.test(desc)) return 'W11';

  const clean = String(candidateCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (/^[A-Z]{1,2}\d+[A-Z]?$/.test(clean)) {
    return clean;
  }
  return '';
}

export function getGardinerEntry(code: string): GardinerSignEntry | null {
  const normalized = String(code || '').trim().toUpperCase();
  return GARDINER_SIGNS[normalized] ?? null;
}

export function lookupGardinerSign(code: string): GardinerSignEntry | null {
  return getGardinerEntry(code);
}
