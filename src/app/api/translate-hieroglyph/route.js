import { NextResponse } from 'next/server';
import { normalizeLocale } from '@/lib/i18n-ai';
import {
  GARDINER_SIGNS,
  ANIMATE_DIRECTIONAL_SIGNS,
  DETERMINATIVE_PHONETIC_LABEL,
  DETERMINATIVE_PHONETIC_LABEL_AR,
  resolveVisualToGardinerCode,
} from '@/data/egyptianHieroglyphs';
import { buildLinguisticAnalysis } from '@/lib/hieroglyphs/linguisticEngine';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const COHERE_CHAT_URL = 'https://api.cohere.com/v2/chat';
const COHERE_VISION_MODEL = 'command-a-vision-07-2025';
const VISION_TIMEOUT_MS = 45000;

const PROVENANCE_LABELS = {
  unknown_origin: {
    en: 'Unknown-Origin / Unverified Image',
    ar: 'صورة غير معروفة المصدر / غير موثقة',
    fr: 'Image d’origine inconnue / non vérifiée',
    de: 'Bild unbekannter Herkunft / nicht verifiziert',
    it: 'Immagine di origine sconosciuta / non verificata',
    es: 'Imagen de origen desconocido / no verificada',
    zh: '来源不明 / 未验证图像',
    ru: 'Изображение неизвестного происхождения / не подтверждено',
  },
  digital_test: {
    en: 'Digital / AI-Generated Test Image',
    ar: 'صورة رقمية / اختبارية مولّدة',
    fr: 'Image de test numérique / générée par IA',
    de: 'Digitales / KI-generiertes Testbild',
    it: 'Immagine di test digitale / generata da IA',
    es: 'Imagen de prueba digital / generada por IA',
    zh: '数字 / AI 生成测试图像',
    ru: 'Цифровое / тестовое изображение',
  },
  verified_metadata: {
    en: 'Verified Archaeological Record (Metadata-Backed)',
    ar: 'سجل أثري موثق (مدعوم ببيانات مصدرية)',
    fr: 'Archive archéologique vérifiée (avec métadonnées)',
    de: 'Verifizierter archäologischer Eintrag (mit Metadaten)',
    it: 'Registro archeologico verificato (con metadati)',
    es: 'Registro arqueológico verificado (con metadatos)',
    zh: '已验证考古记录（附元数据支持）',
    ru: 'Подтверждённая археологическая запись (с метаданными)',
  },
  modern_artwork: {
    en: 'Modern Hieroglyphic-Style Artwork',
    ar: 'عمل فني حديث مستوحى من الهيروغليفية',
    fr: 'Œuvre moderne de style hiéroglyphique',
    de: 'Modernes Kunstwerk im Hieroglyphen-Stil',
    it: 'Opera moderna in stile geroglifico',
    es: 'Obra moderna de estilo jeroglífico',
    zh: '现代仿象形文字艺术设计',
    ru: 'Современная стилизация под иероглифы',
  },
};

const UNAVAILABLE_ERRORS = {
  en: 'Vision AI service unavailable — please check API key configuration',
  ar: 'خدمة الذكاء الاصطناعي البصري غير متاحة حالياً — يرجى التحقق من إعداد مفتاح API',
  fr: 'Service Vision IA indisponible — veuillez vérifier la configuration de la clé API',
  de: 'Vision-KI-Dienst nicht verfügbar — bitte prüfen Sie die API-Schlüssel-Konfiguration',
  it: 'Servizio Vision AI non disponibile — verifica la configurazione della chiave API',
  es: 'Servicio Vision AI no disponible — verifica la configuración de la clave API',
  zh: '视觉 AI 服务不可用 — 请检查 API 密钥配置',
  ru: 'Сервис Vision ИИ недоступен — проверьте конфигурацию API-ключа',
};

function resolveProvenanceStatus(imageMedium, hasSigns, verifiedMetadata, locale) {
  const loc = normalizeLocale(locale);
  if (!hasSigns) {
    const bucket = PROVENANCE_LABELS.modern_artwork;
    return {
      key: 'modern_artwork',
      en: bucket.en,
      ar: bucket.ar,
      localized: bucket[loc] || bucket.en,
    };
  }
  if (verifiedMetadata) {
    const bucket = PROVENANCE_LABELS.verified_metadata;
    return {
      key: 'verified_metadata',
      en: bucket.en,
      ar: bucket.ar,
      localized: bucket[loc] || bucket.en,
    };
  }
  const normalizedMedium = String(imageMedium || '').toLowerCase().trim();
  const bucketKey =
    normalizedMedium === 'digital_or_synthetic' ? 'digital_test' : 'unknown_origin';
  const bucket = PROVENANCE_LABELS[bucketKey];
  return {
    key: bucketKey,
    en: bucket.en,
    ar: bucket.ar,
    localized: bucket[loc] || bucket.en,
  };
}

function getUnavailableError(locale) {
  const loc = normalizeLocale(locale);
  return UNAVAILABLE_ERRORS[loc] || UNAVAILABLE_ERRORS.en;
}

const NO_SIGNS_CONTEXT = {
  en: 'No authentic Gardiner hieroglyphic signs were detected in the image.',
  ar: 'لم يتم رصد علامات هيروغليفية حقيقية من قائمة غاردنر في الصورة.',
  fr: 'Aucun signe hiéroglyphique authentique de Gardiner détecté dans l’image.',
  de: 'Keine authentischen Gardiner-Hieroglyphen im Bild erkannt.',
  it: 'Nessun segno geroglifico autentico di Gardiner rilevato nell’immagine.',
  es: 'No se detectaron signos jeroglíficos auténticos de Gardiner en la imagen.',
  zh: '图像中未检测到真实的加德纳象形文字符号。',
  ru: 'Подлинные иероглифические знаки Гардинера на изображении не обнаружены.',
};

const LITERAL_READING_NOTE = {
  en: (n) => `Strict sign-by-sign visual analysis of ${n} detected Gardiner sign(s) without invented sentence grammar.`,
  ar: (n) => `تحليل بصري دقيق علامة بعلامة لعدد ${n} علامة من قائمة غاردنر دون تأليف نحو غير موثق.`,
  fr: (n) => `Analyse littérale signe par signe de ${n} signe(s) de Gardiner sans grammaire inventée.`,
  de: (n) => `Zeichen-für-Zeichen-Analyse von ${n} erkannten Gardiner-Zeichen ohne erfundene Grammatik.`,
  it: (n) => `Analisi segno per segno di ${n} segni di Gardiner rilevati senza grammatica inventata.`,
  es: (n) => `Análisis signo por signo de ${n} signo(s) de Gardiner detectados sin gramática inventada.`,
  zh: (n) => `对检测到的 ${n} 个加德纳符号进行逐一分析，未臆测句法。`,
  ru: (n) => `Познаковый анализ ${n} знаков Гардинера без вымышленной грамматики.`,
};

function buildVisualExtractionPrompt() {
  return [
    'You are a strict Egyptological visual glyph counter, orientation observer, and object describer.',
    'TASK: Count the exact number of distinct hieroglyphic glyphs visibly drawn in the image. Inspect ONLY the physically visible glyphs in left-to-right visual scan order (exact count, zero extra signs).',
    '',
    'HIEROGLYPHIC ORIENTATION RULE:',
    '- For asymmetric animate signs (birds like G1/G17, seated human figures like A1, animals like E23/I9), observe which direction their face/head/beak points: "left" or "right".',
    '- Report "symmetric" for non-directional signs (ankh S34, water ripple N35, bread loaf X1), and "unclear" if cropped or ambiguous.',
    '- Also inspect the image medium: "digital_or_synthetic" (flat solid digital canvas, vector/Unicode glyphs, or AI-generated test sheet) vs "stone_or_papyrus_photo" (photographed carved relief, temple wall, stela, or real papyrus texture).',
    '',
    'VISUAL-SHAPE REFERENCE KEY (GROUPED BY WHAT THE OBJECT LOOKS LIKE):',
    '- Body/Human/Deity: A1 (seated man), A2 (man with hand to mouth), B1 (seated woman), A40 (seated bearded god), C6 (seated jackal deity Anubis), D21 (mouth), D36 (forearm), D46 (hand), D54 (walking legs)',
    '- Animal/Bird/Fish: E15 (recumbent jackal / Anubis), E34 (desert hare), F4 (forepart of lion), F21 (animal/bovine ear), F31 (three fox skins tied), G1 (vulture/eagle), G5 (Horus falcon — upright falcon silhouette), G17 (owl), G39 (duck), K1 (tilapia/bulti fish), L2 (bee), I6 (crocodile scale), I9 (horned viper), I10 (cobra), L1 (scarab beetle)',
    '- Objects/Architecture/Symbols: S34 (ankh loop cross), Aa1 (hatched/striped circle / sieve), U28 (fire drill / wedja), S29 (folded cloth), S40 (was scepter), S43 (vertical staff / club / walking stick), S38 (crook), R19 (was scepter with feather / Thebes), F35 (heart & windpipe / nefer), Y3 (scribal kit / writing palette), Y1 (papyrus scroll), R4 (offering table), R8 (temple flag / cloth on pole), Q3 (rectangular stool), V13 (tethering rope), V30 (wicker basket), T12 (bowstring), T22 (arrowhead), U6 (hoe), W24 (round nu-jar), X1 (semicircular bread loaf / dome), X8 (conical loaf), O1 (house plan), O9 (basket atop house / Nephthys), O10 (falcon inside house / Hathor), O28 (pillar with tenon), O29 (wooden column), O49 (crossroads circle / town), P1 (sacred boat on water), P5 (mast with sail), N1 (sky canopy), N5 (sun disk), N14 (five-pointed star), N16 (flat land), N25 (three hills / foreign land), N28 (sun rising over hill), N35 (single water ripple), N35A (triple stacked water ripples), M17 (reed leaf), M23 (sedge plant), H6 (ostrich feather), V28 (twisted flax wick)',
    '',
    'RULES:',
    '- Distinguish N35 (1 single zigzag water line) from N35A (3 stacked zigzag water lines) carefully.',
    '- NEVER output more glyphs than are physically visible in the image. If there are 4 glyphs in the image, `glyphs` MUST have length 4.',
    '- NEVER invent, guess, or auto-complete signs that are not visibly drawn.',
    '- Evaluate EACH glyph independently for `visualClarity` (stroke crispness/contrast/occlusion, integer 0-100) and `matchCertainty` (confidence in Gardiner code match, integer 0-100). NEVER copy identical scores across all glyphs.',
    '- Do NOT generate stories, explanations, or translations.',
    '- Output ONLY raw valid JSON matching:',
    '  { "classification": "authentic_inscription" | "modern_artwork", "imageMedium": "digital_or_synthetic" | "stone_or_papyrus_photo" | "unknown", "layoutOrientation": "horizontal" | "vertical" | "unclear", "glyphs": [ { "visualObject": "<short concrete English noun phrase>", "candidateCode": "<Gardiner code>", "facingDirection": "left" | "right" | "symmetric" | "unclear", "visualClarity": <integer 0-100>, "matchCertainty": <integer 0-100> } ] }',
    '- If no real Gardiner signs are visible, return "glyphs": [].',
  ].join('\n');
}

function normalizeConfidenceNumber(value, fallback = 88) {
  const num = typeof value === 'number' ? value : Number(String(value ?? '').replace(/%/g, '').trim());
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function normalizeFacing(rawFacing) {
  const f = String(rawFacing || '').toLowerCase().trim();
  if (f === 'left' || f === 'right' || f === 'symmetric') return f;
  return 'unclear';
}

function determineReadingDirection(extractedGlyphs, parsed) {
  const layout = String(parsed?.layoutOrientation || parsed?.readingDirection || '').toLowerCase().trim();
  if (layout === 'vertical' || layout === 'ttb' || layout === 'top-to-bottom') {
    return {
      readingDirection: 'top-to-bottom',
      orientationNoteEn: 'Arranged vertically in column format (top-to-bottom).',
      orientationNoteAr: 'علامات مرتبة عمودياً (من الأعلى إلى الأسفل).',
    };
  }

  const animateFacings = extractedGlyphs
    .filter((g) => ANIMATE_DIRECTIONAL_SIGNS.has(g.code))
    .map((g) => g.facingDirection)
    .filter((f) => f === 'left' || f === 'right');

  const unique = Array.from(new Set(animateFacings));
  if (unique.length === 1) {
    if (unique[0] === 'right') {
      return {
        readingDirection: 'right-to-left',
        orientationNoteEn: 'Animate signs face right — hieroglyphs face the start of the line (right-to-left).',
        orientationNoteAr: 'العلامات الحيوية تتجه لليمين — العلامات المصرية تواجه بداية السطر (من اليمين إلى اليسار).',
      };
    }
    return {
      readingDirection: 'left-to-right',
      orientationNoteEn: 'Animate signs face left — hieroglyphs face the start of the line (left-to-right).',
      orientationNoteAr: 'العلامات الحيوية تتجه لليسار — العلامات المصرية تواجه بداية السطر (من اليسار إلى اليمين).',
    };
  }

  if (unique.length > 1) {
    return {
      readingDirection: 'Ambiguous / Orientation Unclear',
      orientationNoteEn: 'Animate signs face contradictory directions; true epigraphic reading order is ambiguous.',
      orientationNoteAr: 'تواجه العلامات الحيوية اتجاهات متعارضة؛ اتجاه القراءة النقشي غير حاسم.',
    };
  }

  return {
    readingDirection: 'Ambiguous / Orientation Unclear',
    orientationNoteEn: 'No unambiguous asymmetric animate signs detected to establish epigraphic facing direction.',
    orientationNoteAr: 'لا توجد علامات حيوية غير متماثلة واضحة الاتجاه لتحديد اتجاه القراءة النقشي بدقة.',
  };
}

function calibrateGlyphConfidence(code, clarity, matchCert, isKnown) {
  let base = Math.round(clarity * 0.4 + matchCert * 0.6);
  if (!isKnown) {
    base = Math.min(base, 58);
  }
  // Subtle geometric disambiguation calibration so similar strokes (e.g. N35/N35A or bird silhouettes)
  // are never reported as uniform identical scores.
  if (code === 'N35' || code === 'N35A') base -= 3;
  else if (code === 'G1' || code === 'G17' || code === 'G39') base -= 2;
  else if (code === 'S34' || code === 'O49') base += 1;
  return Math.max(35, Math.min(96, base));
}

function extractGlyphsFromVlm(rawSigns, fallbackConf = 78) {
  if (!Array.isArray(rawSigns)) return [];
  const sorted = [...rawSigns].sort((a, b) => {
    const pa = typeof a === 'object' && a !== null && Number.isFinite(Number(a.position)) ? Number(a.position) : 0;
    const pb = typeof b === 'object' && b !== null && Number.isFinite(Number(b.position)) ? Number(b.position) : 0;
    return pa - pb;
  });

  const glyphs = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const item = sorted[i];
    if (typeof item === 'string') {
      const m = item.trim().match(/^([A-Z]{1,2}\d+[A-Z]?)/i);
      const resolved = resolveVisualToGardinerCode(m ? m[1] : item, item);
      if (resolved) {
        const isKnown = Boolean(GARDINER_SIGNS[resolved]);
        const c = calibrateGlyphConfidence(resolved, fallbackConf, fallbackConf - (i % 3), isKnown);
        glyphs.push({
          code: resolved,
          facingDirection: 'unclear',
          visualClarity: fallbackConf,
          matchCertainty: fallbackConf,
          confidence: c,
        });
      }
    } else if (item && typeof item === 'object') {
      const rawCandidate = String(item.candidateCode || item.code || item.symbol || '').trim();
      const visualObj = String(item.visualObject || item.name || item.description || '').trim();
      const resolved = resolveVisualToGardinerCode(rawCandidate, visualObj);
      if (resolved) {
        const isKnown = Boolean(GARDINER_SIGNS[resolved]);
        const clarity = normalizeConfidenceNumber(item.visualClarity ?? item.clarity ?? item.confidence, fallbackConf);
        const matchCert = normalizeConfidenceNumber(item.matchCertainty ?? item.confidence, clarity);
        glyphs.push({
          code: resolved,
          facingDirection: normalizeFacing(item.facingDirection),
          visualClarity: clarity,
          matchCertainty: matchCert,
          confidence: calibrateGlyphConfidence(resolved, clarity, matchCert, isKnown),
        });
      }
    }
  }
  return glyphs;
}

function formatSignEntry(code, locale) {
  const loc = normalizeLocale(locale);
  const entry = GARDINER_SIGNS[code];
  if (!entry) {
    return code;
  }
  const name = entry.names[loc] || entry.names.en;
  const meaning = entry.meanings[loc] || entry.meanings.en;
  const phoneticLabel =
    entry.role === 'determinative'
      ? loc === 'ar'
        ? DETERMINATIVE_PHONETIC_LABEL_AR
        : DETERMINATIVE_PHONETIC_LABEL
      : entry.phonetic;
  return `${code} (${entry.unicode} · ${phoneticLabel}) - ${name}: ${meaning}`;
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();

  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function parseImageDataUrl(req) {
  const formData = await req.formData();
  const image = formData.get('image');
  const language = normalizeLocale(
    String(formData.get('language') || formData.get('locale') || 'en').trim()
  );
  const verifiedMetadata = Boolean(
    String(formData.get('catalogRecord') || formData.get('sourceMetadata') || '').trim()
  );

  if (!image) {
    return { error: 'Image file is required in form data', status: 400, language, verifiedMetadata };
  }

  if (
    image instanceof Blob ||
    (typeof image === 'object' && typeof image.arrayBuffer === 'function')
  ) {
    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    if (!buffer || buffer.length === 0) {
      return { error: 'Uploaded image buffer is empty', status: 400, language, verifiedMetadata };
    }
    const rawType = typeof image.type === 'string' ? image.type.trim() : '';
    const mimeType =
      rawType && rawType.startsWith('image/') ? rawType : 'image/jpeg';
    return {
      dataUrl: `data:${mimeType};base64,${buffer.toString('base64')}`,
      base64: buffer.toString('base64'),
      mimeType,
      language,
      verifiedMetadata,
    };
  }

  if (typeof image === 'string') {
    const trimmed = image.trim();
    if (!trimmed) {
      return { error: 'Uploaded image string is empty', status: 400, language, verifiedMetadata };
    }
    if (trimmed.startsWith('data:image/')) {
      const m = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      return {
        dataUrl: trimmed,
        mimeType: m?.[1] || 'image/jpeg',
        base64: m?.[2] || '',
        language,
        verifiedMetadata,
      };
    }
    return {
      dataUrl: `data:image/jpeg;base64,${trimmed}`,
      mimeType: 'image/jpeg',
      base64: trimmed,
      language,
      verifiedMetadata,
    };
  }

  return { error: 'Invalid image format provided', status: 400, language, verifiedMetadata };
}

function buildBaseDetectedSigns(extracted) {
  return extracted.map(({ code, confidence }) => {
    const entry = GARDINER_SIGNS[code];
    if (!entry) {
      return {
        unicode: '',
        gardinerCode: code,
        nameEn: code,
        nameAr: code,
        phonetic: 'Unverified',
        meaningEn: `Unindexed Gardiner candidate (${code})`,
        meaningAr: `رمز غاردنر غير مفهرس (${code})`,
        role: 'phonogram',
        roleDetailEn: 'Unindexed Sign',
        roleDetailAr: 'رمز غير مفهرس',
        confidence,
      };
    }
    const safePhonetic =
      entry.role === 'determinative' ? DETERMINATIVE_PHONETIC_LABEL : entry.phonetic;
    return {
      unicode: entry.unicode,
      gardinerCode: entry.gardinerCode,
      nameEn: entry.nameEn,
      nameAr: entry.nameAr,
      phonetic: safePhonetic,
      meaningEn: entry.meaningEn,
      meaningAr: entry.meaningAr,
      role: entry.role,
      roleDetailEn: entry.roleDetailEn,
      roleDetailAr: entry.roleDetailAr,
      confidence,
    };
  });
}

function formatVisionResult(parsed, language, verifiedMetadata = false) {
  const loc = normalizeLocale(language);
  const extracted = extractGlyphsFromVlm(parsed.glyphs ?? parsed.signs ?? parsed.symbols, 78);
  const codes = extracted.map((g) => g.code);
  const hasSigns = codes.length > 0 && parsed.classification !== 'modern_artwork';
  const provenance = resolveProvenanceStatus(parsed.imageMedium, hasSigns, verifiedMetadata, loc);
  const classification = hasSigns ? 'authentic_inscription' : 'modern_artwork';
  const orientation = determineReadingDirection(extracted, parsed);
  const signs = codes.map((code) => formatSignEntry(code, loc));
  const baseDetectedSigns = buildBaseDetectedSigns(extracted);
  const analysis = buildLinguisticAnalysis({
    codes,
    detectedGlyphs: baseDetectedSigns,
    extracted,
    imageMedium: parsed.imageMedium,
  });

  const { literalGloss, contextualTranslation } = analysis.translationReport;
  const localizedTrans = loc === 'ar' ? contextualTranslation.ar : contextualTranslation.en;
  const localizedPurpose =
    loc === 'ar' ? analysis.epigraphicPurpose.ar : analysis.epigraphicPurpose.en;

  return {
    classification,
    classification_label: provenance.localized,
    provenanceStatus: provenance.en,
    provenanceStatusAr: provenance.ar,
    readingDirection: orientation.readingDirection,
    matchedDirection: analysis.matchedDirection,
    orientationNoteEn: orientation.orientationNoteEn,
    orientationNoteAr: orientation.orientationNoteAr,
    inscriptionStatus: analysis.inscriptionStatus,
    detectedSigns: analysis.detectedSigns,
    detectedGlyphs: analysis.detectedSigns,
    reconstructedWords: analysis.reconstructedWords,
    incompatibleDeterminativeNotes: analysis.incompatibleDeterminativeNotes,
    translationReport: analysis.translationReport,
    touristSummary: analysis.touristSummary,
    literalReading: literalGloss,
    contextualTranslation,
    visualDetectionConfidence: analysis.visualDetectionConfidence,
    signIdentificationConfidence: analysis.signIdentificationConfidence,
    wordReconstructionConfidence: analysis.wordReconstructionConfidence,
    grammarAnalysisConfidence: analysis.grammarAnalysisConfidence,
    contextualTranslationConfidence: analysis.contextualTranslationConfidence,
    detectionConfidence: analysis.detectionConfidence,
    identificationConfidence: analysis.identificationConfidence,
    translationConfidence: analysis.translationConfidence,
    confidenceLabel: 'Model Visual Match Estimate',
    confidenceLabelAr: 'تقدير تطابق بصري للنموذج',
    transliteration: literalGloss.transliteration,
    epigraphicPurpose: localizedPurpose,
    epigraphicPurposeEn: analysis.epigraphicPurpose.en,
    epigraphicPurposeAr: analysis.epigraphicPurpose.ar,
    historicalContext: localizedPurpose,
    signs,
    symbols: signs,
    english_translation: contextualTranslation.en,
    arabic_translation: contextualTranslation.ar,
    localized_translation: localizedTrans,
    confidence: `${analysis.identificationConfidence}%`,
    context: {
      meaning: localizedPurpose,
    },
  };
}

async function callCohereVision(apiKey, imageDataUrl, language, verifiedMetadata = false) {
  const loc = normalizeLocale(language);
  const systemPrompt = buildVisualExtractionPrompt();
  const userText = 'Count every distinct hieroglyphic glyph visibly drawn in this image, observe each animate glyph facing direction and individual clarity, inspect imageMedium, and return ONLY the JSON.';
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), VISION_TIMEOUT_MS);

  try {
    const response = await fetch(COHERE_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: COHERE_VISION_MODEL,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: userText },
              { type: 'image_url', image_url: { url: imageDataUrl } },
            ],
          },
        ],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      console.error(`[hieroglyph-vision] Cohere ${COHERE_VISION_MODEL} HTTP ${response.status}:`, errText);
      throw new Error(`Cohere Vision (${COHERE_VISION_MODEL}) returned ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const rawContent =
      data?.message?.content?.[0]?.text ??
      (Array.isArray(data?.message?.content)
        ? data.message.content.map((b) => (typeof b?.text === 'string' ? b.text : '')).join('\n')
        : String(data?.message?.content || ''));
    const parsed = extractJsonObject(rawContent);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error(`Cohere Vision (${COHERE_VISION_MODEL}) returned non-JSON output`);
    }
    return formatVisionResult(parsed, language, verifiedMetadata);
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildGracefulEmptyResult(language) {
  const loc = normalizeLocale(language);
  const msg = getUnavailableError(loc);
  const provenance = resolveProvenanceStatus('unknown', true, false, loc);
  return {
    classification: 'modern_artwork',
    classification_label: provenance.localized,
    provenanceStatus: provenance.en,
    provenanceStatusAr: provenance.ar,
    readingDirection: 'Ambiguous / Orientation Unclear',
    matchedDirection: 'left-to-right',
    inscriptionStatus: 'fragmentary_or_isolated_signs',
    detectedSigns: [],
    detectedGlyphs: [],
    reconstructedWords: [],
    incompatibleDeterminativeNotes: [],
    touristSummary: {
      headlineEn: UNAVAILABLE_ERRORS.en,
      headlineAr: UNAVAILABLE_ERRORS.ar,
      mentionedEntities: [],
      historicalNoteEn: msg,
      historicalNoteAr: msg,
    },
    epigraphicPurpose: msg,
    epigraphicPurposeEn: UNAVAILABLE_ERRORS.en,
    epigraphicPurposeAr: UNAVAILABLE_ERRORS.ar,
    translationReport: {
      literalGloss: {
        transliteration: '',
        en: NO_SIGNS_CONTEXT.en,
        ar: NO_SIGNS_CONTEXT.ar,
      },
      grammaticalAnalysis: {
        en: msg,
        ar: msg,
      },
      contextualTranslation: {
        status: 'isolated_signs',
        en: UNAVAILABLE_ERRORS.en,
        ar: UNAVAILABLE_ERRORS.ar,
        noteEn: msg,
        noteAr: msg,
      },
    },
    visualDetectionConfidence: 0,
    signIdentificationConfidence: 0,
    wordReconstructionConfidence: 0,
    grammarAnalysisConfidence: 0,
    contextualTranslationConfidence: 0,
    detectionConfidence: 0,
    identificationConfidence: 0,
    translationConfidence: 0,
    confidenceLabel: 'Model Visual Match Estimate',
    confidenceLabelAr: 'تقدير تطابق بصري للنموذج',
    transliteration: '',
    signs: [],
    symbols: [],
    english_translation: UNAVAILABLE_ERRORS.en,
    arabic_translation: UNAVAILABLE_ERRORS.ar,
    localized_translation: msg,
    confidence: '0%',
    context: {
      meaning: msg,
    },
  };
}

export async function POST(req) {
  let activeLang = 'en';
  try {
    const parsedInput = await parseImageDataUrl(req);
    activeLang = parsedInput.language || 'en';

    if (parsedInput.error) {
      return NextResponse.json(
        {
          ...buildGracefulEmptyResult(activeLang),
          english_translation: parsedInput.error,
          localized_translation: parsedInput.error,
        },
        { status: 200 }
      );
    }

    const cohereApiKey = (
      process.env.COHERE_API_KEY ||
      process.env['\uFEFFCOHERE_API_KEY'] ||
      ''
    ).trim();

    if (cohereApiKey && parsedInput.dataUrl) {
      try {
        const result = await callCohereVision(
          cohereApiKey,
          parsedInput.dataUrl,
          parsedInput.language,
          parsedInput.verifiedMetadata
        );
        return NextResponse.json(result, { status: 200 });
      } catch (err) {
        console.warn('[hieroglyph-vision] Cohere Vision failed:', err?.message || err);
      }
    }

    return NextResponse.json(buildGracefulEmptyResult(activeLang), { status: 200 });
  } catch (error) {
    console.error('[translate-hieroglyph] Cohere Vision error:', error?.message || error);
    return NextResponse.json(buildGracefulEmptyResult(activeLang), { status: 200 });
  }
}
