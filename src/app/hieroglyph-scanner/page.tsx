"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  X, 
  ArrowLeft, 
  ArrowLeftRight,
  ArrowRight,
  Check, 
  Copy, 
  BookOpen, 
  Layers, 
  ShieldCheck,
  ChevronRight,
  Globe,
  Scan,
  GraduationCap,
  Compass,
  Plus,
  ScrollText
} from 'lucide-react';
import { GARDINER_SIGNS } from '@/data/egyptianHieroglyphs';
import { analyzeGardinerSequence } from '@/lib/hieroglyphs/linguisticEngine';
import GardinerDictionaryTab from '@/components/hieroglyphs/GardinerDictionaryTab';
import MonumentalPhrasebookTab from '@/components/hieroglyphs/MonumentalPhrasebookTab';

interface DetectedGlyph {
  unicode: string;
  gardinerCode: string;
  nameEn: string;
  nameAr: string;
  phonetic: string;
  meaningEn: string;
  meaningAr: string;
  role: 'phonogram' | 'ideogram' | 'determinative';
  roleDetailEn?: string;
  roleDetailAr?: string;
  orthographicFunction?: 'phonetic_complement';
  orthographicNoteEn?: string;
  orthographicNoteAr?: string;
  confidence: number;
}

interface EvidenceCardItem {
  dictionarySource: string;
  headword: string;
  attestedUsage: {
    en: string;
    ar: string;
  };
  alternativeInterpretations: {
    en: string;
    ar: string;
  };
  verificationStatus: string;
  verificationStatusAr: string;
  uncertaintyNote: {
    en: string;
    ar: string;
  };
}

interface ReconstructedWordItem {
  id: string;
  gardinerSequence: string[];
  unicodeSequence: string;
  transliteration: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'title' | 'formula' | 'divine_name';
  meaningAr: string;
  meaningEn: string;
  grammarAnalysis: {
    en: string;
    ar: string;
  };
  period: string;
  scholarlyReference: string;
  evidenceCard?: EvidenceCardItem;
  isVerifiedCompletePhrase?: boolean;
  hasPhoneticComplements?: boolean;
  attachedDeterminatives?: string[];
}

interface IncompatibleDeterminativeItem {
  code: string;
  precedingWordTranslit: string;
  en: string;
  ar: string;
}

interface TouristSummaryItem {
  headlineEn: string;
  headlineAr: string;
  mentionedEntities: Array<{
    labelEn: string;
    labelAr: string;
    category: string;
    transliteration: string;
    unicode: string;
  }>;
  historicalNoteEn: string;
  historicalNoteAr: string;
}

interface HieroglyphScanResult {
  classification?: 'authentic_inscription' | 'modern_artwork';
  classification_label?: string;
  provenanceStatus?: string;
  provenanceStatusAr?: string;
  readingDirection?: 'left-to-right' | 'right-to-left' | 'top-to-bottom' | 'Ambiguous / Orientation Unclear';
  matchedDirection?: 'left-to-right' | 'right-to-left';
  orientationNoteEn?: string;
  orientationNoteAr?: string;
  epigraphicPurpose?: string;
  epigraphicPurposeEn?: string;
  epigraphicPurposeAr?: string;
  inscriptionStatus?: 'verified_phrase' | 'lexical_elements_unverified_phrase' | 'fragmentary_or_isolated_signs';
  detectedSigns?: DetectedGlyph[];
  detectedGlyphs?: DetectedGlyph[];
  reconstructedWords?: ReconstructedWordItem[];
  incompatibleDeterminativeNotes?: IncompatibleDeterminativeItem[];
  touristSummary?: TouristSummaryItem;
  translationReport?: {
    literalGloss: {
      transliteration: string;
      en: string;
      ar: string;
    };
    grammaticalAnalysis: {
      en: string;
      ar: string;
    };
    contextualTranslation: {
      status: 'verified_phrase' | 'lexical_elements_unverified_phrase' | 'isolated_signs';
      en: string;
      ar: string;
      noteEn?: string;
      noteAr?: string;
    };
  };
  literalReading?: {
    transliteration: string;
    en: string;
    ar: string;
  };
  contextualTranslation?: {
    status: 'verified_phrase' | 'lexical_elements_unverified_phrase' | 'isolated_signs';
    en: string;
    ar: string;
    noteEn?: string;
    noteAr?: string;
  };
  visualDetectionConfidence?: number;
  signIdentificationConfidence?: number;
  wordReconstructionConfidence?: number;
  grammarAnalysisConfidence?: number;
  contextualTranslationConfidence?: number;
  detectionConfidence?: number;
  identificationConfidence?: number;
  translationConfidence?: number;
  confidenceLabel?: string;
  confidenceLabelAr?: string;
  transliteration?: string;
  signs?: string[];
  symbols: string | string[] | any;
  english_translation: string;
  arabic_translation: string;
  localized_translation?: string;
  confidence: string | number;
  context?: {
    personOrKing?: string;
    era?: string;
    temple?: string;
    meaning?: string;
  };
}

const CLASSIFICATION_UI: Record<string, { authentic: string; modern: string; noSigns: string }> = {
  en: {
    authentic: 'Unknown-Origin / Unverified Image',
    modern: 'Modern Hieroglyphic-Style Artwork',
    noSigns: 'No standard ancient Gardiner signs clearly identifiable in this image.',
  },
  ar: {
    authentic: 'صورة غير معروفة المصدر / غير موثقة',
    modern: 'عمل فني / إعلاني حديث مستوحى من الهيروغليفية',
    noSigns: 'لم يتم رصد علامات غاردينر هيروغليفية أثرية قياسية بوضوح في هذه الصورة.',
  },
  fr: {
    authentic: 'Image d’origine inconnue / non vérifiée',
    modern: 'Œuvre moderne de style hiéroglyphique',
    noSigns: 'Aucun signe standard de Gardiner clairement identifiable dans cette image.',
  },
  de: {
    authentic: 'Bild unbekannter Herkunft / nicht verifiziert',
    modern: 'Modernes Kunstwerk im Hieroglyphen-Stil',
    noSigns: 'Keine standardisierten Gardiner-Hieroglyphen eindeutig in diesem Bild erkennbar.',
  },
  it: {
    authentic: 'Immagine di origine sconosciuta / non verificata',
    modern: 'Opera moderna in stile geroglifico',
    noSigns: 'Nessun segno standard di Gardiner chiaramente identificabile in questa immagine.',
  },
  es: {
    authentic: 'Imagen de origen desconocido / no verificada',
    modern: 'Obra moderna de estilo jeroglífico',
    noSigns: 'No se identifican signos estándar de Gardiner con claridad en esta imagen.',
  },
  zh: {
    authentic: '来源不明 / 未验证图像',
    modern: '现代仿象形文字艺术设计',
    noSigns: '此图像中未明确识别出标准加德纳古埃及象形文字符号。',
  },
  ru: {
    authentic: 'Изображение неизвестного происхождения / не подтверждено',
    modern: 'Современная стилизация под иероглифы',
    noSigns: 'Стандартные иероглифы Гардинера на этом изображении не обнаружены.',
  },
};

const SAMPLE_INSCRIPTIONS = [
  {
    title: "Tutankhamun Cartouche",
    imageUrl: "/1.jpg",
    verifiedData: {
      symbols: "twt-ꜥnḫ-jmn ḥqꜣ-jwnw-šmꜥ",
      english_translation: "Living image of Amun, ruler of Southern Heliopolis",
      arabic_translation: "الصورة الحية لآمون، حاكم هليوبوليس الجنوبية (طيبة)",
      confidence: "100%",
      context: { 
        personOrKing: "Tutankhamun", 
        era: "18th Dynasty, New Kingdom", 
        temple: "Valley of the Kings", 
        meaning: "Asserts the king divine connection to Amun after the Amarna period." 
      }
    }
  },
  {
    title: "Offering Formula",
    imageUrl: "/2.jpg",
    verifiedData: {
      symbols: "ḥtp-dj-nsw wsjr nb-ḏdw nṯr-ꜥꜣ nb-Ꜣbḏw",
      english_translation: "An offering that the king gives to Osiris, Lord of Busiris, the Great God, Lord of Abydos",
      arabic_translation: "قربان يقدمه الملك لأوزوريس، سيد بوسيريس، الإله العظيم، سيد أبيدوس",
      confidence: "100%",
      context: { 
        personOrKing: "Osiris", 
        era: "Middle Kingdom (Typical)", 
        temple: "Funerary Stela", 
        meaning: "Standard invocation to ensure the deceased receives offerings in the afterlife." 
      }
    }
  },
  {
    title: "Ramses II Cartouche",
    imageUrl: "/3.jpg",
    verifiedData: {
      symbols: "wsr-mꜣꜥt-rꜥ stp-n-rꜥ",
      english_translation: "The Justice of Ra is Powerful, Chosen of Ra",
      arabic_translation: "عدالة رع قوية، المختار من رع",
      confidence: "100%",
      context: { 
        personOrKing: "Ramses II (The Great)", 
        era: "19th Dynasty, New Kingdom", 
        temple: "Abu Simbel / Karnak", 
        meaning: "Proclamation of supreme military and divine power, linking the king to Ra." 
      }
    }
  }
];

export default function HieroglyphScannerPage() {
  const { t, locale } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | Blob | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<HieroglyphScanResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [translationLang, setTranslationLang] = useState<'en' | 'ar'>(locale === 'ar' ? 'ar' : 'en');
  useEffect(() => {
    setTranslationLang(locale === 'ar' ? 'ar' : 'en');
  }, [locale]);
  const [copied, setCopied] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'tourist' | 'scholar'>('tourist');
  const [activeTab, setActiveTab] = useState<'scanner' | 'dictionary' | 'phrasebook'>('scanner');
  const [editableCodes, setEditableCodes] = useState<string[]>([]);
  const [selectedPickerCode, setSelectedPickerCode] = useState<string>('S34');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Stop camera stream safely
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const applySequenceUpdate = useCallback(
    (nextCodes: string[], customLabel?: string) => {
      const cleaned = nextCodes
        .map((c) => c.trim().toUpperCase())
        .filter((c) => Boolean(GARDINER_SIGNS[c]));
      setEditableCodes(cleaned);
      setErrorMessage(null);

      const analysis = analyzeGardinerSequence(
        cleaned,
        selectedImage ? 'stone_or_papyrus_photo' : 'digital_or_synthetic'
      );
      const { literalGloss, contextualTranslation } = analysis.translationReport;
      const isArLoc = (locale || 'en').startsWith('ar');
      const purposeLocalized = isArLoc
        ? analysis.epigraphicPurpose.ar
        : analysis.epigraphicPurpose.en;

      setScanResult({
        classification: analysis.detectedSigns.length > 0 ? 'authentic_inscription' : 'modern_artwork',
        classification_label: customLabel
          ? customLabel
          : isArLoc
          ? 'تحليل تفاعلي لتسلسل علامات غاردنر'
          : 'Interactive Gardiner Sequence Analysis',
        provenanceStatus: customLabel
          ? `Interactive Sequence: ${customLabel}`
          : 'Interactive Gardiner Sequence Analysis',
        provenanceStatusAr: customLabel
          ? `تسلسل تفاعلي: ${customLabel}`
          : 'تحليل تفاعلي لتسلسل علامات غاردنر',
        readingDirection: analysis.matchedDirection,
        matchedDirection: analysis.matchedDirection,
        orientationNoteEn:
          analysis.matchedDirection === 'right-to-left'
            ? 'Lexical pattern matched in Right-to-Left reading order (flipped to canonical reading).'
            : 'Analyzed in standard Left-to-Right reading order.',
        orientationNoteAr:
          analysis.matchedDirection === 'right-to-left'
            ? 'تطابق النمط المعجمي وفق القراءة من اليمين إلى اليسار.'
            : 'تم التحليل وفق ترتيب القراءة القياسي من اليسار إلى اليمين.',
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
        confidenceLabel: 'Interactive Sequence Engine Estimate',
        confidenceLabelAr: 'تقدير محرك التحليل التفاعلي',
        transliteration: literalGloss.transliteration,
        epigraphicPurpose: purposeLocalized,
        epigraphicPurposeEn: analysis.epigraphicPurpose.en,
        epigraphicPurposeAr: analysis.epigraphicPurpose.ar,
        signs: analysis.detectedSigns.map((s) => `${s.gardinerCode} (${s.phonetic})`),
        symbols: analysis.detectedSigns.map((s) => `${s.unicode} ${s.gardinerCode}`),
        english_translation: contextualTranslation.en,
        arabic_translation: contextualTranslation.ar,
        localized_translation: isArLoc ? contextualTranslation.ar : contextualTranslation.en,
        confidence: `${analysis.identificationConfidence}%`,
        context: {
          meaning: purposeLocalized,
        },
      });
    },
    [locale, selectedImage]
  );

  const handleOpenInteractiveSequence = useCallback(
    (codes: string[], label?: string) => {
      stopCamera();
      setSelectedImage(null);
      setImageFile(null);
      setActiveTab('scanner');
      applySequenceUpdate(codes, label);
    },
    [applySequenceUpdate, stopCamera]
  );

  // Start camera stream
  const startCamera = async (mode: 'environment' | 'user') => {
    try {
      setErrorMessage(null);
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn("Camera access failed:", err);
      setErrorMessage("Unable to access camera. Please check camera permissions or upload an image file.");
      setIsCameraActive(false);
    }
  };

  // Toggle Camera Facing
  const toggleFacing = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Capture current video frame and send to scanner
  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setSelectedImage(dataUrl);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        setImageFile(file);
        stopCamera();
        handleScanImage(file);
      }
    }, 'image/jpeg', 0.85);
  };

  // Connect to Vision Backend API route
  const handleScanImage = async (file: File | Blob) => {
    setIsScanning(true);
    setScanResult(null);
    setEditableCodes([]);
    setErrorMessage(null);

    try {
      const optimizedBlob = await new Promise<Blob>((resolve) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(objectUrl);
          const maxDim = 1024;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const targetW = Math.max(1, Math.round(img.width * scale));
          const targetH = Math.max(1, Math.round(img.height * scale));
          const offscreen = document.createElement('canvas');
          offscreen.width = targetW;
          offscreen.height = targetH;
          const ctx = offscreen.getContext('2d');
          if (!ctx) {
            resolve(file);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          offscreen.toBlob(
            (blob) => resolve(blob || file),
            'image/jpeg',
            0.82
          );
        };
        img.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
        };
        img.src = objectUrl;
      });

      const formData = new FormData();
      formData.append('image', optimizedBlob, 'hieroglyph.jpg');
      formData.append('language', locale || 'en');

      const response = await fetch('/api/translate-hieroglyph', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Epigraphic vision analysis failed. Please verify image clarity.');
      }

      const data = await response.json();

      if (data.error && !data.english_translation && !data.symbols) {
        throw new Error(data.error);
      }

      setScanResult(data);
      const syncedCodes = Array.isArray(data.detectedSigns || data.detectedGlyphs)
        ? (data.detectedSigns || data.detectedGlyphs).map((g: DetectedGlyph) => g.gardinerCode)
        : [];
      setEditableCodes(syncedCodes);
    } catch (err: any) {
      console.error("Hieroglyph translation error:", err);
      setErrorMessage(err.message || "Failed to analyze image. Please ensure hieroglyphs are clearly illuminated.");
    } finally {
      setIsScanning(false);
    }
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setSelectedImage(reader.result);
        stopCamera();
        await handleScanImage(file);
      }
    };
    reader.readAsDataURL(file);
  };

  // Process sample preset
  const handleSelectPreset = async (preset: typeof SAMPLE_INSCRIPTIONS[0]) => {
    stopCamera();
    setSelectedImage(preset.imageUrl);
    setIsScanning(true);
    setScanResult(null);
    setErrorMessage(null);

    try {
      const res = await fetch(preset.imageUrl);
      const blob = await res.blob();
      const file = new File([blob], `${preset.title.toLowerCase().replace(/\s+/g, '-')}.jpg`, { type: blob.type || 'image/jpeg' });
      setImageFile(file);
      await handleScanImage(file);
    } catch {
      setTimeout(() => {
        setScanResult(preset.verifiedData);
        setIsScanning(false);
      }, 1000);
    }
  };

  // Copy transliteration & translation to clipboard
  const handleCopy = () => {
    if (!scanResult) return;
    const symbolsText = typeof scanResult.symbols === 'string' 
      ? scanResult.symbols 
      : Array.isArray(scanResult.symbols) 
        ? scanResult.symbols.join(', ') 
        : JSON.stringify(scanResult.symbols);

    const textToCopy = [
      `[EgyptX Hieroglyph Epigraphic Analysis]`,
      `Provenance: ${scanResult.provenanceStatus || scanResult.classification_label || 'Unknown-Origin / Unverified Image'}`,
      scanResult.readingDirection ? `Reading Direction: ${scanResult.readingDirection}` : '',
      `Symbols: ${symbolsText}`,
      scanResult.reconstructedWords && scanResult.reconstructedWords.length > 0
        ? `Reconstructed Words: ${scanResult.reconstructedWords
            .map((w) => `${w.transliteration} [${w.gardinerSequence.join('+')}] = ${w.meaningEn}`)
            .join('; ')}`
        : '',
      scanResult.translationReport?.literalGloss || scanResult.literalReading
        ? `Literal Reading: ${(scanResult.translationReport?.literalGloss || scanResult.literalReading)!.transliteration} — ${(scanResult.translationReport?.literalGloss || scanResult.literalReading)!.en}`
        : '',
      scanResult.translationReport?.grammaticalAnalysis
        ? `Grammatical Analysis: ${scanResult.translationReport.grammaticalAnalysis.en}`
        : '',
      `Contextual Translation (EN): ${scanResult.english_translation}`,
      `Contextual Translation (AR): ${scanResult.arabic_translation}`,
      scanResult.visualDetectionConfidence !== undefined || scanResult.detectionConfidence !== undefined
        ? `Model Visual Match Estimate: Visual Detection ${scanResult.visualDetectionConfidence ?? scanResult.detectionConfidence ?? 0}% | Sign ID ${scanResult.signIdentificationConfidence ?? scanResult.identificationConfidence ?? 0}% | Word Reconstruction ${scanResult.wordReconstructionConfidence ?? 0}% | Grammar ${scanResult.grammarAnalysisConfidence ?? 0}% | Contextual Translation ${scanResult.contextualTranslationConfidence ?? scanResult.translationConfidence ?? 0}%`
        : `Model Visual Match Estimate: ${scanResult.confidence}`,
    ].filter(Boolean).join('\n');
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Reset scanner
  const handleReset = () => {
    setSelectedImage(null);
    setImageFile(null);
    setScanResult(null);
    setEditableCodes([]);
    setErrorMessage(null);
    stopCamera();
  };

  // Calculate percentage width for confidence rating
  const getConfidenceWidth = (confidenceInput?: string | number | null): string => {
    if (confidenceInput === undefined || confidenceInput === null) return '85%';
    const str = String(confidenceInput).trim();
    if (!str) return '85%';
    const match = str.match(/\d+/);
    if (match) return `${match[0]}%`;
    const lower = str.toLowerCase();
    if (lower.includes('high')) return '95%';
    if (lower.includes('mod') || lower.includes('med')) return '75%';
    if (lower.includes('low')) return '45%';
    return '85%';
  };

  return (
    <div 
      className="relative min-h-screen bg-cover bg-center bg-no-repeat bg-fixed text-gray-900 dark:text-white font-sans selection:bg-amber-500 selection:text-black"
      style={{ backgroundImage: "url('/Golden Hieroglyphs at Sunset.png')" }}
    >
      {/* Adaptive overlay to maximize UI legibility */}
      <div className="absolute inset-0 bg-[#FDFBF7]/92 dark:bg-black/75 backdrop-blur-[2px] z-0 pointer-events-none" />

      {/* Main content container with higher z-index */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Hidden Canvas for Frame Capture */}
        <canvas ref={canvasRef} className="hidden" />
        <input 
          ref={fileInputRef} 
          type="file" 
          accept="image/*" 
          onChange={handleFileUpload} 
          className="hidden" 
        />

        {/* TOP NAVIGATION BAR */}
        <header className="sticky top-0 z-40 px-4 sm:px-8 py-4 bg-[#FDFBF7]/90 dark:bg-gray-950/80 backdrop-blur-xl border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white border border-gray-300 dark:border-white/10 transition-colors"
              title="Back to Home"
            >
              <ArrowLeft className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-black tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-amber-700 via-amber-600 to-amber-500 dark:from-yellow-200 dark:via-amber-400 dark:to-amber-600 flex items-center gap-2">
                {t('hieroglyph.title')}
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40">
                  {t('hieroglyph.badge')}
                </span>
              </h1>
              <p className="text-xs text-gray-600 dark:text-gray-400 font-light hidden sm:block">
                Decipher ancient carvings, cartouches, and stelae with neural archaeology
              </p>
            </div>
          </div>

          {(selectedImage || scanResult) && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t('hieroglyph.reset')}</span>
            </button>
          )}
        </header>

        {/* MAIN CONTENT CONTAINER */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {/* EGYPTX LINGUA AI 3-TAB HUB NAVIGATION BAR */}
          <div className="mb-8 flex flex-wrap items-center justify-center gap-2 p-1.5 bg-white/85 dark:bg-[#0B1120]/85 border border-amber-500/25 rounded-2xl backdrop-blur-xl shadow-lg max-w-3xl mx-auto">
            <button
              type="button"
              onClick={() => setActiveTab('scanner')}
              className={`flex-1 min-w-[170px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'scanner'
                  ? 'bg-gradient-to-r from-[#C9A84C] to-[#E2CB85] text-slate-950 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-300'
              }`}
            >
              <Scan className="w-4 h-4 shrink-0" />
              <span>{(locale || 'en').startsWith('ar') ? 'ماسح النقوش بالذكاء الاصطناعي' : 'AI Inscription Scanner'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('dictionary')}
              className={`flex-1 min-w-[170px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'dictionary'
                  ? 'bg-gradient-to-r from-[#C9A84C] to-[#E2CB85] text-slate-950 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-300'
              }`}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{(locale || 'en').startsWith('ar') ? 'معجم غاردنر والمصرية الوسطى' : 'Gardiner Dictionary & Lexicon'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('phrasebook')}
              className={`flex-1 min-w-[170px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'phrasebook'
                  ? 'bg-gradient-to-r from-[#C9A84C] to-[#E2CB85] text-slate-950 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-300'
              }`}
            >
              <ScrollText className="w-4 h-4 shrink-0" />
              <span>{(locale || 'en').startsWith('ar') ? 'دليل الصيغ والألقاب الأثرية' : 'Monumental Phrasebook'}</span>
            </button>
          </div>

          {activeTab === 'dictionary' && (
            <GardinerDictionaryTab
              locale={locale || 'en'}
              onSelectSequence={handleOpenInteractiveSequence}
            />
          )}

          {activeTab === 'phrasebook' && (
            <MonumentalPhrasebookTab
              locale={locale || 'en'}
              onSelectSequence={handleOpenInteractiveSequence}
            />
          )}

          {activeTab === 'scanner' && (
            <>
          {/* Error Alert Box */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300 text-sm flex items-center justify-between shadow-sm animate-fade-in">
              <span>{errorMessage}</span>
              <button 
                onClick={() => setErrorMessage(null)} 
                className="p-1 hover:text-red-900 dark:hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* STAGE 1: CAMERA & UPLOAD SELECTION */}
          {!selectedImage && !isCameraActive && !scanResult && (
            <div className="space-y-8 animate-fade-in">
              {/* Hero Banner */}
              <div className="text-center space-y-3 max-w-2xl mx-auto py-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  Deciphering Royal Inscriptions
                </span>
                <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-gray-900 dark:text-white">
                  Scan Egyptian Glyphs <br />
                  <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-700 via-amber-600 to-yellow-600 dark:from-amber-300 dark:via-amber-400 dark:to-yellow-500">
                    Reveal Ancient Voices
                  </span>
                </h2>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed font-light">
                  Point your camera at temple walls, museum artifacts, or papyri. Our vision AI maps phonetic signs and verified dictionary translations in real-time.
                </p>
              </div>

              {/* Main Action Cards (Camera vs Upload) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 max-w-3xl mx-auto">
                {/* Option 1: Live Camera */}
                <button
                  onClick={() => startCamera('environment')}
                  className="group relative p-8 rounded-3xl bg-white/90 dark:bg-white/5 hover:bg-white dark:hover:bg-white/[0.08] border border-amber-500/30 hover:border-amber-400/70 transition-all duration-300 flex flex-col items-center text-center shadow-lg hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-500/30 border border-amber-500/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Camera className="w-8 h-8 text-amber-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{t('hieroglyph.openCamera')}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 max-w-xs leading-relaxed">
                    Capture carvings directly at historical sites or museum display cases.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                    Launch Viewfinder →
                  </span>
                </button>

                {/* Option 2: Upload Image */}
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="group relative p-8 rounded-3xl bg-white/90 dark:bg-white/5 hover:bg-white dark:hover:bg-white/[0.08] border border-amber-500/30 hover:border-amber-400/70 transition-all duration-300 flex flex-col items-center text-center shadow-lg hover:shadow-[0_0_30px_rgba(245,158,11,0.25)] cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-yellow-500/30 border border-amber-500/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-8 h-8 text-amber-400" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{t('hieroglyph.uploadPhoto')}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 max-w-xs leading-relaxed">
                    Select an image of hieroglyphic text from your device gallery.
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 group-hover:translate-x-1 transition-transform">
                    Browse Files →
                  </span>
                </button>
              </div>

              {/* Manual Interactive Sequence Builder Quick Launch */}
              <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenInteractiveSequence(['I6', 'X1', 'O49'], 'Kemet (kmt)')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-800 dark:text-amber-300 text-xs font-bold transition-all cursor-pointer"
                >
                  <Layers className="w-4 h-4" />
                  <span>
                    {(locale || 'en').startsWith('ar')
                      ? 'بناء وتحليل تسلسل علامات غاردنر يدوياً'
                      : 'Build & Analyze Gardiner Sequence Manually'}
                  </span>
                </button>
              </div>

              {/* Sample Presets Quick-Test Section */}
              <div className="max-w-3xl mx-auto pt-6 border-t border-gray-200 dark:border-white/10">
                <div className="flex items-center justify-between mb-3 px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    {t('hieroglyph.sampleInscriptions')}
                  </span>
                  <span className="text-[11px] text-gray-600 dark:text-gray-400">Click to test instantly</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE_INSCRIPTIONS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPreset(preset)}
                      className="p-3 rounded-2xl bg-[#F8F3E9]/90 dark:bg-white/[0.03] hover:bg-[#EFE6D5] dark:hover:bg-white/[0.08] border border-gray-200 dark:border-white/10 hover:border-amber-500/40 text-left transition-all group cursor-pointer"
                    >
                      <p className="text-xs font-bold text-gray-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 truncate">
                        {preset.title}
                      </p>
                      <p className="text-[11px] text-gray-600 dark:text-gray-400 truncate mt-0.5 font-mono">
                        {preset.verifiedData.symbols}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: LIVE CAMERA VIEWFINDER */}
          {isCameraActive && (
            <div className="relative max-w-xl mx-auto rounded-3xl overflow-hidden border-2 border-amber-500/60 shadow-[0_0_40px_rgba(245,158,11,0.3)] bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-[420px] sm:h-[480px] object-cover"
              />

              {/* Viewfinder Target Reticle Frame */}
              <div className="absolute inset-8 border border-dashed border-amber-400/50 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                <div className="flex justify-between">
                  <div className="w-5 h-5 border-t-2 border-l-2 border-amber-400" />
                  <div className="w-5 h-5 border-t-2 border-r-2 border-amber-400" />
                </div>
                <p className="text-center text-[11px] text-amber-300/80 font-mono tracking-wider bg-black/50 py-1 rounded-full px-3 self-center">
                  ALIGN GLYPHS WITHIN RETICLE
                </p>
                <div className="flex justify-between">
                  <div className="w-5 h-5 border-b-2 border-l-2 border-amber-400" />
                  <div className="w-5 h-5 border-b-2 border-r-2 border-amber-400" />
                </div>
              </div>

              {/* Shutter & Camera Controls */}
              <div className="absolute bottom-5 inset-x-0 flex items-center justify-center gap-6 z-20">
                <button
                  type="button"
                  onClick={toggleFacing}
                  className="p-3 rounded-full bg-black/60 hover:bg-black/90 text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer shadow-lg"
                  title="Flip Camera"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={capturePhoto}
                  className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 p-1 shadow-[0_0_30px_rgba(245,158,11,0.6)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title="Capture Glyphs"
                >
                  <div className="w-full h-full rounded-full border-2 border-gray-950 flex items-center justify-center">
                    <Camera className="w-6 h-6 text-gray-950" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={stopCamera}
                  className="p-3 rounded-full bg-black/60 hover:bg-black/90 text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer shadow-lg"
                  title="Cancel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3: SCANNING & TRANSLATION RESULTS DASHBOARD */}
          {(selectedImage || scanResult) && (
            <div className="space-y-8 animate-fade-in">
              {/* Image Preview with Laser Scanning Animation */}
              {selectedImage && (
              <div className="relative max-w-xl mx-auto rounded-2xl overflow-hidden shadow-2xl">
                <div className="w-full h-64 md:h-80 bg-black/40 backdrop-blur-md rounded-2xl overflow-hidden border border-amber-500/30 flex items-center justify-center p-2 relative">
                  {selectedImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img 
                      src={selectedImage} 
                      alt="Scanned Inscription" 
                      className="w-full h-full object-contain rounded-xl drop-shadow-2xl"
                    />
                  ) : (
                    <div className="text-amber-500/50 flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
                      <span>Loading Source...</span>
                    </div>
                  )}

                  {/* Glowing Amber Laser Scanning Line */}
                  {isScanning && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden">
                      <motion.div
                        animate={{ y: ['0%', '300px', '0%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className="w-full h-1.5 bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_20px_#f59e0b,0_0_40px_#f59e0b]"
                      />
                      <div className="absolute inset-0 bg-amber-500/10 animate-pulse" />
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
                      isScanning 
                        ? 'bg-amber-500/30 text-amber-200 border-amber-500/50 animate-pulse'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${isScanning ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
                      <span>{isScanning ? t('hieroglyph.scanning') : t('hieroglyph.detectedSigns')}</span>
                    </span>
                  </div>

                  {/* Retake / Rescan Button */}
                  {!isScanning && (
                    <button
                      onClick={handleReset}
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 hover:bg-black/90 text-white/80 hover:text-white border border-white/20 transition-all cursor-pointer shadow-lg"
                      title="Rescan"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Scan Button Trigger (If image chosen and not scanning) */}
                {!isScanning && imageFile && (
                  <div className="mt-3 flex justify-center">
                    <button
                      onClick={() => handleScanImage(imageFile)}
                      className="px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:scale-105 active:scale-95 transition-all"
                    >
                      <Scan className="w-4 h-4" />
                      <span>Re-Analyze Hieroglyphs</span>
                    </button>
                  </div>
                )}
              </div>
              )}

              {/* TRANSLATION RESULT BOX & DASHBOARD */}
              {scanResult && !isScanning && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-6 max-w-4xl mx-auto"
                >
                  {/* INTERACTIVE GARDINER SIGN SEQUENCE EDITOR */}
                  <div className="bg-white/90 dark:bg-[#0B1120]/85 border border-amber-500/30 rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-md space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 font-mono">
                          {(locale || 'en').startsWith('ar')
                            ? 'محرر تسلسل غاردنر التفاعلي'
                            : 'Interactive Gardiner Sequence Editor'}
                        </span>
                        {scanResult.matchedDirection && (
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                            {scanResult.matchedDirection === 'right-to-left' ? 'RTL Match' : 'LTR Match'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => applySequenceUpdate([...editableCodes].reverse())}
                          disabled={editableCodes.length < 2}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/5 dark:bg-slate-900 border border-gray-300 dark:border-slate-700 text-[11px] font-semibold text-gray-800 dark:text-amber-200 hover:border-amber-500/50 disabled:opacity-40 cursor-pointer transition-colors"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                          <span>
                            {(locale || 'en').startsWith('ar') ? 'عكس الاتجاه (LTR ↔ RTL)' : 'Reverse Order (LTR <-> RTL)'}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {editableCodes.length === 0 ? (
                        <span className="text-xs text-gray-500 dark:text-slate-400">
                          {(locale || 'en').startsWith('ar')
                            ? 'لا توجد علامات محددة حالياً — أضف علامة من القائمة أدناه.'
                            : 'No signs selected — add a Gardiner sign below to run live morphological reconstruction.'}
                        </span>
                      ) : (
                        editableCodes.map((code, idx) => {
                          const entry = GARDINER_SIGNS[code.toUpperCase()];
                          return (
                            <div
                              key={`editable-${code}-${idx}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/35 text-xs"
                            >
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  if (idx === 0) return;
                                  const next = [...editableCodes];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  applySequenceUpdate(next);
                                }}
                                title="Move left"
                                className="p-0.5 text-slate-400 hover:text-amber-300 disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                              <span className="text-lg leading-none text-amber-800 dark:text-amber-200">
                                {entry?.unicode || code}
                              </span>
                              <span className="font-mono font-bold text-amber-900 dark:text-amber-300">
                                {code}
                              </span>
                              <button
                                type="button"
                                disabled={idx === editableCodes.length - 1}
                                onClick={() => {
                                  if (idx >= editableCodes.length - 1) return;
                                  const next = [...editableCodes];
                                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                  applySequenceUpdate(next);
                                }}
                                title="Move right"
                                className="p-0.5 text-slate-400 hover:text-amber-300 disabled:opacity-25 cursor-pointer"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = editableCodes.filter((_, chipIdx) => chipIdx !== idx);
                                  applySequenceUpdate(next);
                                }}
                                title="Remove sign"
                                className="p-0.5 text-rose-400 hover:text-rose-300 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <select
                        value={selectedPickerCode}
                        onChange={(e) => setSelectedPickerCode(e.target.value)}
                        className="flex-1 min-w-[210px] bg-white dark:bg-slate-950 border border-gray-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-slate-100 outline-none focus:border-amber-500"
                      >
                        {Object.values(GARDINER_SIGNS).map((sign) => (
                          <option key={sign.gardinerCode} value={sign.gardinerCode}>
                            {sign.unicode} {sign.gardinerCode} — {sign.nameEn} ({sign.phonetic})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => applySequenceUpdate([...editableCodes, selectedPickerCode])}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/45 text-xs font-bold text-amber-800 dark:text-amber-200 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{(locale || 'en').startsWith('ar') ? 'إضافة علامة' : 'Add Sign'}</span>
                      </button>
                    </div>
                  </div>
                  {/* DUAL EXPERIENCE MODE TOGGLE: TOURIST MODE vs SCHOLAR MODE */}
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white/90 dark:bg-white/5 border border-amber-500/35 rounded-2xl p-3 sm:px-5 backdrop-blur-xl shadow-md">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300 font-bold">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>
                        {(locale || 'en').startsWith('ar')
                          ? 'وضع عرض النتيجة'
                          : 'Interpretation View Mode'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 p-1 bg-black/5 dark:bg-black/40 rounded-xl border border-gray-300 dark:border-white/10">
                      <button
                        type="button"
                        onClick={() => setViewMode('tourist')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          viewMode === 'tourist'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5" />
                        <span>{(locale || 'en').startsWith('ar') ? 'وضع السائح' : 'Tourist Mode'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('scholar')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          viewMode === 'scholar'
                            ? 'bg-amber-500 text-slate-950 shadow-md'
                            : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                        }`}
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>{(locale || 'en').startsWith('ar') ? 'الوضع الأكاديمي' : 'Scholar Mode'}</span>
                      </button>
                    </div>
                  </div>

                  {/* ── TOURIST MODE VIEW (Default Visitor Experience) ── */}
                  {viewMode === 'tourist' && (
                    <div className="space-y-5">
                      {/* Tourist Visual & Textual Overview Card */}
                      <div className="bg-white/90 dark:bg-white/5 border border-amber-500/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_35px_rgba(245,158,11,0.15)] space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200 dark:border-white/10">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-300">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>
                                {(locale || 'en').startsWith('ar')
                                  ? scanResult.provenanceStatusAr || scanResult.classification_label || CLASSIFICATION_UI.ar.authentic
                                  : scanResult.provenanceStatus || scanResult.classification_label || (CLASSIFICATION_UI[(locale || 'en').slice(0, 2)] || CLASSIFICATION_UI.en).authentic}
                              </span>
                            </span>
                            {scanResult.inscriptionStatus && (
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                                  scanResult.inscriptionStatus === 'verified_phrase'
                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-orange-500/10 border-orange-500/30 text-orange-800 dark:text-orange-300'
                                }`}
                              >
                                {(locale || 'en').startsWith('ar')
                                  ? scanResult.inscriptionStatus === 'verified_phrase'
                                    ? 'صيغة أثرية موثقة'
                                    : scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                                    ? 'عناصر معجمية مُعرّفة — لم يُوثّق تركيب جملة مكتملة'
                                    : 'علامات مفردة / غير مترابطة'
                                  : scanResult.inscriptionStatus === 'verified_phrase'
                                  ? 'Verified Phrase / Formula'
                                  : scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                                  ? 'Recognized lexical elements — complete phrase not verified'
                                  : 'Isolated / Fragmentary Signs'}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 p-1 bg-black/5 dark:bg-black/40 rounded-xl border border-gray-300 dark:border-white/10">
                              <button
                                type="button"
                                onClick={() => setTranslationLang('en')}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  translationLang === 'en'
                                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300'
                                }`}
                              >
                                EN
                              </button>
                              <button
                                type="button"
                                onClick={() => setTranslationLang('ar')}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  translationLang === 'ar'
                                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                                    : 'text-gray-600 dark:text-gray-300'
                                }`}
                              >
                                العربية
                              </button>
                            </div>
                          </div>
                        </div>

                        <div
                          className={`space-y-2 ${translationLang === 'ar' ? 'text-right' : 'text-left'}`}
                          dir={translationLang === 'ar' ? 'rtl' : 'ltr'}
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                            {translationLang === 'ar' ? 'الشرح المبسط للزائر' : 'Plain-Language Translation & Overview'}
                          </span>
                          <p className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-amber-100 leading-relaxed">
                            {translationLang === 'ar'
                              ? scanResult.touristSummary?.headlineAr || scanResult.arabic_translation
                              : scanResult.touristSummary?.headlineEn || scanResult.english_translation}
                          </p>
                        </div>

                        {/* Who / What is Mentioned */}
                        {((scanResult.touristSummary?.mentionedEntities && scanResult.touristSummary.mentionedEntities.length > 0) ||
                          scanResult.context?.personOrKing) && (
                          <div className="pt-4 border-t border-gray-200/70 dark:border-white/10 space-y-3">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                              {translationLang === 'ar' ? 'من / ماذا يظهر في النقش' : 'Who & What Is Mentioned'}
                            </span>
                            {scanResult.touristSummary?.mentionedEntities && scanResult.touristSummary.mentionedEntities.length > 0 ? (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {scanResult.touristSummary.mentionedEntities.map((ent, eIdx) => (
                                  <div
                                    key={`${ent.transliteration}-${eIdx}`}
                                    className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F3E9] dark:bg-black/35 border border-amber-500/25"
                                  >
                                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-2xl text-amber-950 dark:text-amber-200 shrink-0">
                                      {ent.unicode}
                                    </div>
                                    <div className="min-w-0 flex-1" dir={translationLang === 'ar' ? 'rtl' : 'ltr'}>
                                      <p className="text-xs font-mono text-amber-700 dark:text-amber-400 uppercase tracking-wider font-bold">
                                        {ent.category.replace('_', ' ')} · /{ent.transliteration}/
                                      </p>
                                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                                        {translationLang === 'ar' ? ent.labelAr : ent.labelEn}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm font-bold text-gray-900 dark:text-white">
                                {scanResult.context?.personOrKing}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Why It Was Written & Historical Period */}
                        <div
                          className={`p-4 rounded-2xl bg-[#F8F3E9] dark:bg-black/35 border border-amber-500/20 space-y-1.5 ${
                            translationLang === 'ar' ? 'text-right' : 'text-left'
                          }`}
                          dir={translationLang === 'ar' ? 'rtl' : 'ltr'}
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                            {translationLang === 'ar'
                              ? 'لماذا كُتب هذا النقش والحقبة التاريخية'
                              : 'Why It Was Written & Historical Period'}
                          </span>
                          <p className="text-sm text-gray-700 dark:text-gray-200 leading-relaxed">
                            {translationLang === 'ar'
                              ? scanResult.touristSummary?.historicalNoteAr || scanResult.context?.meaning || scanResult.arabic_translation
                              : scanResult.touristSummary?.historicalNoteEn || `${scanResult.context?.era ? `${scanResult.context.era}. ` : ''}${scanResult.context?.meaning || scanResult.english_translation}`}
                          </p>
                          {(scanResult.epigraphicPurposeEn || scanResult.epigraphicPurposeAr || scanResult.epigraphicPurpose) && (
                            <div className="mt-3 pt-3 border-t border-gray-200/70 dark:border-white/10">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                                {translationLang === 'ar' ? 'الوظيفة المعمارية والطقسية للنقش' : 'Epigraphic & Architectural Purpose'}
                              </span>
                              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-1">
                                {translationLang === 'ar'
                                  ? scanResult.epigraphicPurposeAr || scanResult.epigraphicPurpose
                                  : scanResult.epigraphicPurposeEn || scanResult.epigraphicPurpose}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {translationLang === 'ar'
                              ? 'هل تبحث عن علامات غاردنر والأدلة المعجمية الكاملة؟'
                              : 'Need Gardiner codes, phonetic complements, and scholarly dictionary sources?'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setViewMode('scholar')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
                          >
                            <GraduationCap className="w-4 h-4" />
                            <span>{translationLang === 'ar' ? 'عرض التقرير الأكاديمي الكامل' : 'Open Scholar Mode'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── SCHOLAR MODE VIEW (Full 6-Part Evidence-Based Report) ── */}
                  {viewMode === 'scholar' && (
                    <>
                  {/* 1. SYMBOLS & PHONETIC IDENTIFICATION CARD */}
                  <div className="bg-white/90 dark:bg-white/5 border border-amber-500/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_35px_rgba(245,158,11,0.15)] relative overflow-hidden">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs uppercase font-mono tracking-widest text-amber-700 dark:text-amber-400 flex items-center gap-2 font-bold">
                        <Sparkles className="w-3.5 h-3.5" />
                        {t('hieroglyph.detectedSigns')}
                      </span>
                      <button
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8F3E9] dark:bg-white/10 hover:bg-amber-500/20 text-xs text-gray-700 dark:text-gray-300 hover:text-amber-800 dark:hover:text-amber-300 border border-gray-200 dark:border-white/10 hover:border-amber-500/40 transition-all cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? t('hieroglyph.copied') : t('hieroglyph.copyResult')}</span>
                      </button>
                    </div>

                    {/* Dynamic Rendering of Sign-by-Sign Breakdown */}
                    {Array.isArray(scanResult.detectedSigns || scanResult.detectedGlyphs) &&
                    (scanResult.detectedSigns || scanResult.detectedGlyphs)!.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3">
                        {(scanResult.detectedSigns || scanResult.detectedGlyphs)!.map((glyph, idx) => {
                          const isAr = (locale || 'en').startsWith('ar');
                          const roleLabel = isAr
                            ? glyph.roleDetailAr ||
                              (glyph.role === 'ideogram'
                                ? 'رمز معنوي'
                                : glyph.role === 'determinative'
                                ? 'مخصص'
                                : 'رمز صوتي')
                            : glyph.roleDetailEn ||
                              (glyph.role === 'ideogram'
                                ? 'Ideogram'
                                : glyph.role === 'determinative'
                                ? 'Determinative'
                                : 'Phonogram');
                          const isComplement = glyph.orthographicFunction === 'phonetic_complement';
                          return (
                            <div
                              key={`${glyph.gardinerCode}-${idx}`}
                              className="flex items-start gap-3 p-3.5 rounded-2xl bg-amber-500/10 dark:bg-white/[0.04] border border-amber-500/30"
                            >
                              <div className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500/35 flex items-center justify-center text-2xl text-amber-950 dark:text-amber-200 shrink-0">
                                {glyph.unicode || glyph.gardinerCode}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5 mb-1">
                                  <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[11px] font-mono font-bold">
                                    {glyph.gardinerCode}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200 text-[11px] font-mono">
                                    {glyph.role === 'determinative' || glyph.phonetic === 'None (Determinative)'
                                      ? isAr
                                        ? 'لا يوجد (مخصص)'
                                        : 'None (Determinative)'
                                      : `/${glyph.phonetic}/`}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider ${
                                      isComplement
                                        ? 'bg-purple-500/15 text-purple-800 dark:text-purple-300 border border-purple-500/30'
                                        : 'bg-sky-500/15 text-sky-800 dark:text-sky-300'
                                    }`}
                                  >
                                    {roleLabel}
                                  </span>
                                  <span className="ml-auto text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                    {glyph.confidence}%
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                  {isAr ? glyph.nameAr : glyph.nameEn}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5">
                                  {isAr ? glyph.meaningAr : glyph.meaningEn}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : Array.isArray(scanResult.signs || scanResult.symbols) ? (
                      (scanResult.signs || scanResult.symbols).length > 0 ? (
                        <div className="flex flex-wrap gap-2 my-2">
                          {(scanResult.signs || scanResult.symbols).map((sym: any, idx: number) => (
                            <span 
                              key={idx}
                              className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm font-mono font-bold"
                            >
                              {typeof sym === 'object' && sym !== null ? JSON.stringify(sym) : String(sym)}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-amber-800/85 dark:text-amber-200/80 my-2">
                          {(CLASSIFICATION_UI[(locale || 'en').slice(0, 2)] || CLASSIFICATION_UI.en).noSigns}
                        </p>
                      )
                      ) : (
                        <p className="font-serif text-2xl sm:text-4xl text-amber-900 dark:text-amber-200 tracking-wider font-semibold leading-relaxed">
                          {typeof scanResult.symbols === 'string' ? scanResult.symbols : JSON.stringify(scanResult.symbols)}
                        </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold border ${
                          scanResult.classification === 'modern_artwork'
                            ? 'bg-sky-500/10 border-sky-500/35 text-sky-700 dark:text-sky-300'
                            : 'bg-amber-500/10 border-amber-500/35 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>
                          {(locale || 'en').startsWith('ar')
                            ? scanResult.provenanceStatusAr ||
                              scanResult.classification_label ||
                              (CLASSIFICATION_UI.ar).authentic
                            : scanResult.provenanceStatus ||
                              scanResult.classification_label ||
                              (CLASSIFICATION_UI[(locale || 'en').slice(0, 2)] || CLASSIFICATION_UI.en).authentic}
                        </span>
                      </span>

                      {scanResult.readingDirection && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300">
                          {(locale || 'en').startsWith('ar')
                            ? scanResult.readingDirection === 'right-to-left'
                              ? 'اتجاه القراءة: من اليمين إلى اليسار'
                              : scanResult.readingDirection === 'left-to-right'
                              ? 'اتجاه القراءة: من اليسار إلى اليمين'
                              : scanResult.readingDirection === 'top-to-bottom'
                              ? 'اتجاه القراءة: من الأعلى إلى الأسفل'
                              : 'اتجاه القراءة: غامض / الاتجاه غير واضح'
                            : `Reading Direction: ${scanResult.readingDirection}`}
                        </span>
                      )}

                      {scanResult.inscriptionStatus && (
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                            scanResult.inscriptionStatus === 'verified_phrase'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                              : scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-300'
                              : 'bg-orange-500/10 border-orange-500/30 text-orange-800 dark:text-orange-300'
                          }`}
                        >
                          {(locale || 'en').startsWith('ar')
                            ? scanResult.inscriptionStatus === 'verified_phrase'
                              ? 'صيغة أثرية موثقة'
                              : scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                              ? 'عناصر معجمية مُعرّفة — لم يُوثّق تركيب جملة مكتملة'
                              : 'علامات مفردة / غير مترابطة'
                            : scanResult.inscriptionStatus === 'verified_phrase'
                            ? 'Verified Phrase / Formula'
                            : scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                            ? 'Recognized lexical elements — complete phrase not verified'
                            : 'Isolated / Fragmentary Signs'}
                        </span>
                      )}
                    </div>
                    {(scanResult.orientationNoteEn || scanResult.orientationNoteAr) && (
                      <p className="mt-2 text-[11px] text-gray-600 dark:text-gray-400">
                        {(locale || 'en').startsWith('ar') ? scanResult.orientationNoteAr : scanResult.orientationNoteEn}
                      </p>
                    )}
                    {Array.isArray(scanResult.incompatibleDeterminativeNotes) &&
                      scanResult.incompatibleDeterminativeNotes.length > 0 && (
                        <div className="mt-3 p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 text-xs text-orange-800 dark:text-orange-200 space-y-1">
                          {scanResult.incompatibleDeterminativeNotes.map((note, nIdx) => (
                            <p key={`${note.code}-${nIdx}`} dir={(locale || 'en').startsWith('ar') ? 'rtl' : 'ltr'}>
                              {(locale || 'en').startsWith('ar') ? note.ar : note.en}
                            </p>
                          ))}
                        </div>
                      )}
                  </div>

                  {/* 1B. RECONSTRUCTED WORDS & MIDDLE EGYPTIAN GRAMMAR CARDS */}
                  {Array.isArray(scanResult.reconstructedWords) && scanResult.reconstructedWords.length > 0 && (
                    <div className="bg-white/90 dark:bg-white/5 border border-amber-500/35 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-lg space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-200 dark:border-white/10">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-mono">
                            {(locale || 'en').startsWith('ar')
                              ? 'الكلمات المُركّبة والتحليل النحوي (EgyptX Lingua AI)'
                              : 'Reconstructed Words & Middle Egyptian Grammar'}
                          </h3>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-200">
                          {scanResult.reconstructedWords.length}{' '}
                          {(locale || 'en').startsWith('ar') ? 'وحدة معجمية' : 'Lexicon Unit(s)'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5">
                        {scanResult.reconstructedWords.map((word, wIdx) => {
                          const isAr = (locale || 'en').startsWith('ar');
                          return (
                            <div
                              key={`${word.id}-${wIdx}`}
                              className="p-4 sm:p-5 rounded-2xl bg-[#F8F3E9] dark:bg-black/35 border border-amber-500/25 space-y-2.5"
                            >
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-2xl text-amber-950 dark:text-amber-200 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-500/30">
                                  {word.unicodeSequence}
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {word.gardinerSequence.map((code, cIdx) => (
                                    <span
                                      key={`${code}-${cIdx}`}
                                      className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 font-mono text-[11px] font-bold"
                                    >
                                      {code}
                                    </span>
                                  ))}
                                </div>
                                <span className="font-mono text-sm font-bold text-amber-900 dark:text-amber-200">
                                  /{word.transliteration}/
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-800 dark:text-sky-300 text-[10px] font-mono uppercase tracking-wider font-semibold">
                                  {word.partOfSpeech.replace('_', ' ')}
                                </span>
                                <span className="ml-auto px-2 py-0.5 rounded-md bg-black/5 dark:bg-white/10 text-gray-600 dark:text-gray-300 text-[10px] font-mono">
                                  {word.period}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                <p className="font-bold text-gray-900 dark:text-white">
                                  {word.meaningEn}
                                </p>
                                <p className="font-bold text-amber-950 dark:text-amber-100 sm:text-right" dir="rtl">
                                  {word.meaningAr}
                                </p>
                              </div>

                              <p
                                className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed pt-1 border-t border-gray-200/70 dark:border-white/10"
                                dir={isAr ? 'rtl' : 'ltr'}
                              >
                                {isAr ? word.grammarAnalysis.ar : word.grammarAnalysis.en}
                              </p>

                              {/* Scholarly Evidence Card */}
                              {word.evidenceCard ? (
                                <div className="mt-2 p-3.5 rounded-xl bg-white/70 dark:bg-black/40 border border-amber-500/20 space-y-2 text-xs">
                                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-gray-200/60 dark:border-white/10">
                                    <span className="font-mono font-bold uppercase tracking-wider text-[10px] text-amber-800 dark:text-amber-300">
                                      {isAr ? 'بطاقة التوثيق المعجمي' : 'Scholarly Evidence Card'}
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-[10px] font-semibold">
                                      {isAr ? word.evidenceCard.verificationStatusAr : word.evidenceCard.verificationStatus}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" dir={isAr ? 'rtl' : 'ltr'}>
                                    <div>
                                      <span className="text-[10px] font-mono uppercase text-gray-500 dark:text-gray-400">
                                        {isAr ? 'المدخل المعجمي:' : 'Headword:'}
                                      </span>{' '}
                                      <span className="font-mono font-bold text-gray-900 dark:text-white">
                                        {word.evidenceCard.headword}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-mono uppercase text-gray-500 dark:text-gray-400">
                                        {isAr ? 'المصدر المعجمي:' : 'Dictionary Source:'}
                                      </span>{' '}
                                      <span className="text-gray-800 dark:text-gray-200">
                                        {word.evidenceCard.dictionarySource}
                                      </span>
                                    </div>
                                  </div>
                                  <div dir={isAr ? 'rtl' : 'ltr'}>
                                    <span className="text-[10px] font-mono uppercase text-gray-500 dark:text-gray-400">
                                      {isAr ? 'الاستخدام الموثق:' : 'Attested Usage:'}
                                    </span>{' '}
                                    <span className="text-gray-700 dark:text-gray-300">
                                      {isAr ? word.evidenceCard.attestedUsage.ar : word.evidenceCard.attestedUsage.en}
                                    </span>
                                  </div>
                                  <div dir={isAr ? 'rtl' : 'ltr'}>
                                    <span className="text-[10px] font-mono uppercase text-gray-500 dark:text-gray-400">
                                      {isAr ? 'القراءات البديلة:' : 'Alternative Interpretations:'}
                                    </span>{' '}
                                    <span className="text-gray-700 dark:text-gray-300">
                                      {isAr
                                        ? word.evidenceCard.alternativeInterpretations.ar
                                        : word.evidenceCard.alternativeInterpretations.en}
                                    </span>
                                  </div>
                                  <div dir={isAr ? 'rtl' : 'ltr'} className="text-[11px] text-amber-800/90 dark:text-amber-300/90">
                                    <span className="font-semibold">
                                      {isAr ? 'حدود التفسير:' : 'Uncertainty Note:'}
                                    </span>{' '}
                                    {isAr ? word.evidenceCard.uncertaintyNote.ar : word.evidenceCard.uncertaintyNote.en}
                                  </div>
                                </div>
                              ) : (
                                <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400">
                                  {word.scholarlyReference}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 2. LITERAL SIGN-BY-SIGN READING & GRAMMATICAL ANALYSIS */}
                  {(scanResult.translationReport?.literalGloss || scanResult.literalReading) && (
                    <div className="bg-white/90 dark:bg-white/5 border border-amber-500/30 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-lg space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-gray-200 dark:border-white/10">
                        <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-mono">
                          {(locale || 'en').startsWith('ar')
                            ? 'القراءة الحرفية والتحليل النحوي (المصرية الوسطى)'
                            : 'Literal Sign Reading & Middle Egyptian Grammar'}
                        </h3>
                      </div>

                      {(scanResult.translationReport?.literalGloss?.transliteration || scanResult.literalReading?.transliteration) && (
                        <div className="p-3.5 rounded-2xl bg-[#F8F3E9] dark:bg-black/35 border border-amber-500/20 space-y-1">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                            {(locale || 'en').startsWith('ar') ? 'النقحرة الصوتية (Transliteration)' : 'Transliteration'}
                          </span>
                          <p className="font-mono text-sm sm:text-base font-bold text-amber-900 dark:text-amber-200">
                            {scanResult.translationReport?.literalGloss?.transliteration || scanResult.literalReading?.transliteration}
                          </p>
                        </div>
                      )}

                      <div className="p-3.5 rounded-2xl bg-[#F8F3E9]/70 dark:bg-black/25 border border-gray-200 dark:border-white/10 space-y-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                          {(locale || 'en').startsWith('ar') ? 'الشرح الحرفي علامة بعلامة' : 'Literal Sign-by-Sign Gloss'}
                        </span>
                        <p
                          className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed"
                          dir={(locale || 'en').startsWith('ar') ? 'rtl' : 'ltr'}
                        >
                          {(locale || 'en').startsWith('ar')
                            ? (scanResult.translationReport?.literalGloss?.ar || scanResult.literalReading?.ar)
                            : (scanResult.translationReport?.literalGloss?.en || scanResult.literalReading?.en)}
                        </p>
                      </div>

                      {scanResult.translationReport?.grammaticalAnalysis && (
                        <div className="p-3.5 rounded-2xl bg-sky-500/5 dark:bg-sky-500/10 border border-sky-500/25 space-y-1">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
                            {(locale || 'en').startsWith('ar') ? 'التحليل النحوي والصرفي' : 'Grammatical Analysis'}
                          </span>
                          <p
                            className="text-xs sm:text-sm text-gray-800 dark:text-gray-200 leading-relaxed"
                            dir={(locale || 'en').startsWith('ar') ? 'rtl' : 'ltr'}
                          >
                            {(locale || 'en').startsWith('ar')
                              ? scanResult.translationReport.grammaticalAnalysis.ar
                              : scanResult.translationReport.grammaticalAnalysis.en}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* 3. CONTEXTUAL TRANSLATION BOX WITH ENGLISH / ARABIC TOGGLE */}
                  <div className="bg-white/90 dark:bg-white/5 border border-amber-500/30 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-lg space-y-5">
                    
                    {/* Header with Language Toggle Switch */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-200 dark:border-white/10">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-mono">
                          {(locale || 'en').startsWith('ar')
                            ? 'الترجمة السياقية المعتمدة'
                            : 'Contextual Translation'}
                        </h3>
                      </div>

                      {/* Interactive Language Selector Toggle */}
                      <div className="flex items-center gap-1.5 p-1 bg-black/5 dark:bg-black/40 rounded-xl border border-gray-300 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => setTranslationLang('en')}
                          className={`px-3.5 py-1 rounded-lg text-xs font-bold transition-all ${
                            translationLang === 'en'
                              ? 'bg-amber-500 text-slate-950 shadow-md'
                              : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                          }`}
                        >
                          English
                        </button>
                        <button
                          type="button"
                          onClick={() => setTranslationLang('ar')}
                          className={`px-3.5 py-1 rounded-lg text-xs font-bold transition-all ${
                            translationLang === 'ar'
                              ? 'bg-amber-500 text-slate-950 shadow-md'
                              : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                          }`}
                        >
                          العربية
                        </button>
                      </div>
                    </div>

                    {/* Active Selected Translation Display */}
                    <AnimatePresence mode="wait">
                      {translationLang === 'en' ? (
                        <motion.div
                          key="en-translation"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2"
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                            {scanResult.contextualTranslation?.status === 'isolated_signs' ||
                            scanResult.contextualTranslation?.status === 'lexical_elements_unverified_phrase' ||
                            scanResult.inscriptionStatus === 'fragmentary_or_isolated_signs' ||
                            scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                              ? 'Contextual Translation Notice (English)'
                              : scanResult.localized_translation && locale !== 'en' && locale !== 'ar'
                              ? t('hieroglyph.localizedTranslation')
                              : t('hieroglyph.englishTranslation')}
                          </span>
                          {scanResult.contextualTranslation?.status === 'isolated_signs' ||
                          scanResult.contextualTranslation?.status === 'lexical_elements_unverified_phrase' ||
                          scanResult.inscriptionStatus === 'fragmentary_or_isolated_signs' ||
                          scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase' ? (
                            <div className="border-l-3 border-orange-500 pl-4 py-1 space-y-1">
                              <p className="text-sm sm:text-base text-amber-900 dark:text-amber-200 font-bold leading-relaxed">
                                {scanResult.translationReport?.contextualTranslation?.en ||
                                  scanResult.contextualTranslation?.en ||
                                  scanResult.english_translation}
                              </p>
                              {(scanResult.translationReport?.contextualTranslation?.noteEn ||
                                scanResult.contextualTranslation?.noteEn) && (
                                <p className="text-xs text-gray-600 dark:text-gray-400">
                                  {scanResult.translationReport?.contextualTranslation?.noteEn ||
                                    scanResult.contextualTranslation?.noteEn}
                                </p>
                              )}
                            </div>
                          ) : (
                            <blockquote className="text-lg sm:text-xl text-gray-900 dark:text-white font-medium leading-relaxed italic border-l-3 border-amber-500 pl-4 py-1">
                              &ldquo;{scanResult.localized_translation && locale !== 'en' && locale !== 'ar'
                                ? scanResult.localized_translation
                                : scanResult.english_translation}&rdquo;
                            </blockquote>
                          )}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="ar-translation"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-2 text-right"
                          dir="rtl"
                        >
                          <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 dark:text-gray-400">
                            {scanResult.contextualTranslation?.status === 'isolated_signs' ||
                            scanResult.contextualTranslation?.status === 'lexical_elements_unverified_phrase' ||
                            scanResult.inscriptionStatus === 'fragmentary_or_isolated_signs' ||
                            scanResult.inscriptionStatus === 'lexical_elements_unverified_phrase'
                              ? 'ملاحظة الترجمة السياقية'
                              : 'الترجمة السياقية المعتمدة'}
                          </span>
                          <div className="border-r-3 border-amber-500 pr-4 py-1 space-y-1">
                            <p className="text-base sm:text-xl text-amber-950 dark:text-amber-100 font-bold leading-relaxed">
                              {scanResult.translationReport?.contextualTranslation?.ar ||
                                scanResult.contextualTranslation?.ar ||
                                scanResult.arabic_translation}
                            </p>
                            {(scanResult.translationReport?.contextualTranslation?.noteAr ||
                              scanResult.contextualTranslation?.noteAr) && (
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {scanResult.translationReport?.contextualTranslation?.noteAr ||
                                  scanResult.contextualTranslation?.noteAr}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Secondary Quick Reference Peek */}
                    <div className="pt-4 border-t border-gray-100 dark:border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-600 dark:text-gray-400 gap-2">
                      <span>Alternate view available by toggling language switch above.</span>
                      <button
                        type="button"
                        onClick={() => setTranslationLang(translationLang === 'en' ? 'ar' : 'en')}
                        className="text-amber-700 dark:text-amber-400 font-semibold hover:underline"
                      >
                        Switch to {translationLang === 'en' ? 'Arabic' : 'English'}
                      </button>
                    </div>
                  </div>

                  {/* 3. HISTORICAL CONTEXT & PROVENANCE (If present) */}
                  {scanResult.context && (
                    <div className="bg-white/90 dark:bg-white/5 border border-amber-500/30 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-lg space-y-4">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-mono">
                          Historical Context & Provenance
                        </h4>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {scanResult.context.personOrKing && (
                          <div className="p-4 rounded-2xl bg-[#F8F3E9] dark:bg-black/40 border border-gray-200 dark:border-white/10 space-y-1">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-600 dark:text-gray-400">
                              Figure / Deity
                            </span>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {scanResult.context.personOrKing}
                            </p>
                          </div>
                        )}

                        {scanResult.context.era && (
                          <div className="p-4 rounded-2xl bg-[#F8F3E9] dark:bg-black/40 border border-gray-200 dark:border-white/10 space-y-1">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-600 dark:text-gray-400">
                              Period & Dynasty
                            </span>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {scanResult.context.era}
                            </p>
                          </div>
                        )}

                        {scanResult.context.temple && (
                          <div className="p-4 rounded-2xl bg-[#F8F3E9] dark:bg-black/40 border border-gray-200 dark:border-white/10 space-y-1">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-600 dark:text-gray-400">
                              Likely Origin
                            </span>
                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                              {scanResult.context.temple}
                            </p>
                          </div>
                        )}

                        {(scanResult.epigraphicPurposeEn || scanResult.epigraphicPurposeAr || scanResult.epigraphicPurpose || scanResult.context.meaning) && (
                          <div className="p-4 rounded-2xl bg-[#F8F3E9] dark:bg-black/40 border border-gray-200 dark:border-white/10 space-y-1">
                            <span className="text-[10px] uppercase font-mono tracking-wider text-gray-600 dark:text-gray-400">
                              {(locale || 'en').startsWith('ar') ? 'الغرض المعماري والنقشي' : 'Epigraphic Purpose'}
                            </span>
                            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 text-xs leading-relaxed">
                              {translationLang === 'ar'
                                ? scanResult.epigraphicPurposeAr || scanResult.epigraphicPurpose || scanResult.context.meaning
                                : scanResult.epigraphicPurposeEn || scanResult.epigraphicPurpose || scanResult.context.meaning}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* 4. CALIBRATED MODEL VISUAL MATCH ESTIMATE CARD */}
                  <div className="bg-white/90 dark:bg-white/5 border border-amber-500/30 rounded-3xl p-6 backdrop-blur-xl shadow-lg space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-700 dark:text-amber-300">
                          <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider font-mono">
                            {(locale || 'en').startsWith('ar')
                              ? scanResult.confidenceLabelAr || 'تقدير تطابق بصري للنموذج'
                              : scanResult.confidenceLabel || 'Model Visual Match Estimate'}
                          </p>
                          <p className="text-[11px] text-gray-600 dark:text-gray-400">
                            {(locale || 'en').startsWith('ar')
                              ? 'تقدير احتمالي منفصل لكل مرحلة — وليس تأكيداً أثرياً مطلقاً'
                              : 'Separate stage estimates — heuristic visual match, not absolute epigraphic proof'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {(scanResult.visualDetectionConfidence !== undefined || scanResult.detectionConfidence !== undefined) ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 pt-2">
                        {[
                          {
                            label: (locale || 'en').startsWith('ar') ? 'وضوح الرصد البصري' : 'Visual Detection',
                            value: scanResult.visualDetectionConfidence ?? scanResult.detectionConfidence ?? 0,
                          },
                          {
                            label: (locale || 'en').startsWith('ar') ? 'تحديد العلامات' : 'Sign Identification',
                            value: scanResult.signIdentificationConfidence ?? scanResult.identificationConfidence ?? 0,
                          },
                          {
                            label: (locale || 'en').startsWith('ar') ? 'تركيب الكلمات' : 'Word Reconstruction',
                            value: scanResult.wordReconstructionConfidence ?? 0,
                          },
                          {
                            label: (locale || 'en').startsWith('ar') ? 'التحليل النحوي' : 'Grammar Analysis',
                            value: scanResult.grammarAnalysisConfidence ?? 0,
                          },
                          {
                            label: (locale || 'en').startsWith('ar') ? 'الترجمة السياقية' : 'Contextual Translation',
                            value: scanResult.contextualTranslationConfidence ?? scanResult.translationConfidence ?? 0,
                          },
                        ].map((metric) => (
                          <div key={metric.label} className="p-3.5 rounded-2xl bg-[#F8F3E9] dark:bg-black/30 border border-amber-500/20 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-gray-800 dark:text-gray-200">{metric.label}</span>
                              <span className="font-mono font-extrabold text-amber-700 dark:text-amber-400">{metric.value}%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-700"
                                style={{ width: `${Math.max(0, Math.min(100, metric.value))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
                        <span className="text-sm font-mono font-extrabold text-amber-700 dark:text-amber-400">
                          {String(scanResult.confidence).includes('%') ? scanResult.confidence : `${scanResult.confidence}%`}
                        </span>
                        <div className="w-full sm:w-48 h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 rounded-full transition-all duration-1000 shadow-[0_0_10px_#f59e0b]"
                            style={{ width: getConfidenceWidth(scanResult.confidence) }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                    </>
                  )}

                  {/* Bottom Actions */}
                  <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
                    <button
                      onClick={handleReset}
                      className="px-6 py-3 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-gray-950 font-extrabold text-sm shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:shadow-[0_0_35px_rgba(245,158,11,0.6)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      Scan Another Inscription
                    </button>

                    <Link
                      href="/planner"
                      className="px-6 py-3 rounded-full bg-[#F8F3E9] dark:bg-white/10 hover:bg-[#EFE6D5] dark:hover:bg-white/15 border border-gray-300 dark:border-white/20 text-gray-900 dark:text-white font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <span>Add to AI Travel Plan</span>
                      <ChevronRight className="w-4 h-4 text-amber-400" />
                    </Link>
                  </div>

                </motion.div>
              )}

            </div>
          )}
            </>
          )}

        </main>
      </div>
    </div>
  );
}
