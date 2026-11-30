export const LOCALE_TO_BCP47: Record<string, string> = {
  ar: 'ar-EG',
  en: 'en-US',
  fr: 'fr-FR',
  de: 'de-DE',
  es: 'es-ES',
  it: 'it-IT',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ru: 'ru-RU',
};

const SECONDARY_BCP47: Record<string, string[]> = {
  ar: ['ar-EG', 'ar-SA', 'ar-AE'],
  en: ['en-US', 'en-GB'],
  fr: ['fr-FR', 'fr-CA'],
  de: ['de-DE', 'de-AT'],
  es: ['es-ES', 'es-MX', 'es-419'],
  it: ['it-IT'],
  zh: ['zh-CN', 'zh-TW', 'zh-HK'],
  ja: ['ja-JP'],
  ru: ['ru-RU'],
};

export function normalizeBaseLocale(locale?: string | null): string {
  const base = String(locale || 'en').trim().toLowerCase().split(/[-_]/)[0];
  return LOCALE_TO_BCP47[base] ? base : 'en';
}

export function getBcp47ForLocale(locale?: string | null): string {
  const base = normalizeBaseLocale(locale);
  return LOCALE_TO_BCP47[base] || 'en-US';
}

export function sanitizeTextForSpeech(text: string): string {
  if (!text || typeof text !== 'string') return '';
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Markdown links -> label
    .replace(/```[\s\S]*?```/g, ' ') // Code blocks
    .replace(/`([^`]*)`/g, '$1') // Inline code
    .replace(/[*#_~>]+/g, ' ') // Strip markdown markers (*, #, _, ~, >)
    .replace(/^\s*[-+•]\s+/gm, '') // List bullets
    .replace(/\|/g, ' ') // Table pipes
    .replace(/\s+/g, ' ')
    .trim();
}

export function selectVoiceForLocale(
  synth: SpeechSynthesis | null | undefined,
  locale?: string | null
): SpeechSynthesisVoice | null {
  if (!synth || typeof synth.getVoices !== 'function') return null;
  const voices = synth.getVoices();
  if (!voices || voices.length === 0) return null;

  const base = normalizeBaseLocale(locale);
  const candidates = SECONDARY_BCP47[base] || [getBcp47ForLocale(base)];

  // 1. Exact regional tag match (e.g., ar-EG then ar-SA)
  for (const tag of candidates) {
    const exact = voices.find(
      (v) => v.lang && v.lang.toLowerCase() === tag.toLowerCase()
    );
    if (exact) return exact;
  }

  // 2. Prefix language match (e.g., fr-*) — NEVER return an unrelated language like en-*
  const prefixMatch = voices.find(
    (v) => v.lang && v.lang.toLowerCase().startsWith(`${base}-`)
  );
  if (prefixMatch) return prefixMatch;

  const looseMatch = voices.find(
    (v) => v.lang && v.lang.toLowerCase() === base
  );
  return looseMatch || null;
}

export interface GuideCallLocaleStrings {
  greeting: string;
  takePhoto: string;
  explain: string;
  translate: string;
  endCall: string;
  stopSpeaking: string;
  typeQuestion: string;
  voiceOnly: string;
  activeAudio: string;
  hide: string;
  showVideo: string;
  photoCommand: string;
  explainCommand: string;
  translateCommand: string;
  endCommand: string;
}

export const GUIDE_CALL_STRINGS: Record<string, GuideCallLocaleStrings> = {
  en: {
    greeting: "Hello! I'm your EgyptX AI Guide. Point your camera at any monument or say 'photo', and feel free to talk with me.",
    takePhoto: 'Take Photo',
    explain: 'Explain',
    translate: 'Translate',
    endCall: 'End Call',
    stopSpeaking: 'Stop Speaking',
    typeQuestion: 'Type your question...',
    voiceOnly: 'Voice-Only Mode',
    activeAudio: 'Active Audio',
    hide: 'Hide',
    showVideo: 'Show Video',
    photoCommand: 'take photo',
    explainCommand: 'explain',
    translateCommand: 'translate',
    endCommand: 'end call',
  },
  ar: {
    greeting: "أهلاً بك! أنا مرشدك الذكي في EgyptX. وجّه الكاميرا نحو أي أثر أو قل 'صورة'، وتحدث معي بحرية.",
    takePhoto: 'صورة',
    explain: 'اشرح لي',
    translate: 'ترجم',
    endCall: 'انهي المكالمة',
    stopSpeaking: 'إيقاف الكلام',
    typeQuestion: 'اكتب سؤالك هنا...',
    voiceOnly: 'الوضع الصوتي فقط',
    activeAudio: 'مكالمة نشطة',
    hide: 'إخفاء',
    showVideo: 'إظهار الفيديو',
    photoCommand: 'صور',
    explainCommand: 'اشرح',
    translateCommand: 'ترجم',
    endCommand: 'انهي المكالمه',
  },
  fr: {
    greeting: "Bonjour ! Je suis votre guide IA EgyptX. Pointez votre caméra vers un monument ou dites 'photo', et posez-moi vos questions.",
    takePhoto: 'Prendre photo',
    explain: 'Expliquer',
    translate: 'Traduire',
    endCall: "Terminer l'appel",
    stopSpeaking: 'Arrêter la voix',
    typeQuestion: 'Tapez votre question...',
    voiceOnly: 'Mode vocal uniquement',
    activeAudio: 'Audio actif',
    hide: 'Masquer',
    showVideo: 'Afficher la vidéo',
    photoCommand: 'prends une photo',
    explainCommand: 'explique',
    translateCommand: 'traduis',
    endCommand: "termine l'appel",
  },
  de: {
    greeting: "Hallo! Ich bin Ihr EgyptX KI-Reiseführer. Richten Sie Ihre Kamera auf ein Denkmal oder sagen Sie 'Foto' und sprechen Sie gerne mit mir.",
    takePhoto: 'Foto machen',
    explain: 'Erklären',
    translate: 'Übersetzen',
    endCall: 'Anruf beenden',
    stopSpeaking: 'Sprache stoppen',
    typeQuestion: 'Frage eingeben...',
    voiceOnly: 'Nur-Audio-Modus',
    activeAudio: 'Aktives Audio',
    hide: 'Ausblenden',
    showVideo: 'Video anzeigen',
    photoCommand: 'Foto',
    explainCommand: 'Erklären',
    translateCommand: 'Übersetzen',
    endCommand: 'Anruf beenden',
  },
  it: {
    greeting: "Ciao! Sono la tua guida IA EgyptX. Punta la fotocamera verso qualsiasi monumento o di' 'foto' e parla pure con me.",
    takePhoto: 'Scatta foto',
    explain: 'Spiega',
    translate: 'Traduci',
    endCall: 'Termina chiamata',
    stopSpeaking: 'Ferma voce',
    typeQuestion: 'Scrivi la tua domanda...',
    voiceOnly: 'Solo modalità vocale',
    activeAudio: 'Audio attivo',
    hide: 'Nascondi',
    showVideo: 'Mostra video',
    photoCommand: 'foto',
    explainCommand: 'spiega',
    translateCommand: 'traduci',
    endCommand: 'termina chiamata',
  },
  es: {
    greeting: "¡Hola! Soy tu guía de IA de EgyptX. Apunta tu cámara a cualquier monumento o di 'foto' y háblame con total libertad.",
    takePhoto: 'Tomar foto',
    explain: 'Explicar',
    translate: 'Traducir',
    endCall: 'Finalizar llamada',
    stopSpeaking: 'Detener voz',
    typeQuestion: 'Escribe tu pregunta...',
    voiceOnly: 'Solo modo voz',
    activeAudio: 'Audio activo',
    hide: 'Ocultar',
    showVideo: 'Mostrar video',
    photoCommand: 'foto',
    explainCommand: 'explicar',
    translateCommand: 'traducir',
    endCommand: 'finalizar llamada',
  },
  zh: {
    greeting: "你好！我是你的 EgyptX AI 导游。将摄像头对准任何古迹或说出‘拍照’，随时与我交谈。",
    takePhoto: '拍照',
    explain: '讲解',
    translate: '翻译',
    endCall: '结束通话',
    stopSpeaking: '停止语音',
    typeQuestion: '输入你的问题...',
    voiceOnly: '仅语音模式',
    activeAudio: '语音通话中',
    hide: '隐藏',
    showVideo: '显示视频',
    photoCommand: '拍照',
    explainCommand: '讲解',
    translateCommand: '翻译',
    endCommand: '结束通话',
  },
  ja: {
    greeting: "こんにちは！EgyptX AIガイドです。カメラを遺跡に向けるか「写真」と言って、いつでも話しかけてください。",
    takePhoto: '写真を撮る',
    explain: '解説',
    translate: '翻訳',
    endCall: '通話を終了',
    stopSpeaking: '音声を停止',
    typeQuestion: '質問を入力してください...',
    voiceOnly: '音声のみモード',
    activeAudio: '通話中',
    hide: '非表示',
    showVideo: 'カメラを表示',
    photoCommand: '写真',
    explainCommand: '解説',
    translateCommand: '翻訳',
    endCommand: '通話を終了',
  },
  ru: {
    greeting: "Здравствуйте! Я ваш ИИ-гид EgyptX. Наведите камеру на любой памятник или скажите «фото» и свободно общайтесь со мной.",
    takePhoto: 'Сделать фото',
    explain: 'Объяснить',
    translate: 'Перевести',
    endCall: 'Завершить звонок',
    stopSpeaking: 'Остановить речь',
    typeQuestion: 'Введите ваш вопрос...',
    voiceOnly: 'Только аудио',
    activeAudio: 'Аудио активно',
    hide: 'Скрыть',
    showVideo: 'Показать видео',
    photoCommand: 'фото',
    explainCommand: 'объяснить',
    translateCommand: 'перевести',
    endCommand: 'завершить звонок',
  },
};

export function getGuideCallStrings(locale?: string | null): GuideCallLocaleStrings {
  const base = normalizeBaseLocale(locale);
  return GUIDE_CALL_STRINGS[base] || GUIDE_CALL_STRINGS.en;
}
