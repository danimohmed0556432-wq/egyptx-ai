'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Camera, Upload, Loader2, Sparkles, AlertCircle, MapPin, ExternalLink, ArrowRight, Send, Phone, Square, Volume2, VolumeX } from 'lucide-react';
import AIGuideVoiceCall from './AIGuideVoiceCall';
import { useAuth } from '@/context/AuthContext';
import { trackEvent } from '@/lib/analytics';
import Link from 'next/link';
import { stripEmojis } from '@/lib/strip-emojis';
import { splitTextForBidiNumbers, normalizeArabicNumbersForSpeech } from '@/lib/arabic-speech';
import {
  getBcp47ForLocale,
  sanitizeTextForSpeech,
  selectVoiceForLocale,
} from '@/lib/guide-voice';

export default function AIGuideContent() {
  const { t, locale } = useLanguage();
  const [isVoiceCallOpen, setIsVoiceCallOpen] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Chat States
  const [chatMessages, setChatMessages] = useState<{role: 'user'|'assistant', content: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isSpeakingDesc, setIsSpeakingDesc] = useState(false);
  const chatAbortRef = useRef<AbortController | null>(null);

  const stopDescSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setIsSpeakingDesc(false);
  };

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
    };
  }, []);

  const handleSpeakDescription = (rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !rawText) return;
    if (isSpeakingDesc) {
      stopDescSpeech();
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const activeLoc = locale || 'en';
    const cleanText = sanitizeTextForSpeech(stripEmojis(rawText));
    const spokenText = activeLoc.startsWith('ar')
      ? normalizeArabicNumbersForSpeech(cleanText)
      : cleanText;
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = getBcp47ForLocale(activeLoc);
    const matchedVoice = selectVoiceForLocale(synth, activeLoc);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeakingDesc(false);
    utterance.onerror = () => setIsSpeakingDesc(false);
    setIsSpeakingDesc(true);
    synth.speak(utterance);
  };

  const handleStopChat = () => {
    if (chatAbortRef.current) {
      try {
        chatAbortRef.current.abort();
      } catch {}
      chatAbortRef.current = null;
    }
    setIsChatLoading(false);
  };
  
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatLoading]);

  const handleSendChat = async (overrideMsg?: string) => {
    const msgToSend = overrideMsg || chatInput.trim();
    if (!msgToSend || !result || result.confidence_level === 'unable') return;

    // If a previous stream was still running, abort it cleanly before starting the new prompt
    if (chatAbortRef.current) {
      try {
        chatAbortRef.current.abort();
      } catch {}
      chatAbortRef.current = null;
    }

    if (!overrideMsg) setChatInput('');

    const newMessages = [...chatMessages, { role: 'user' as const, content: msgToSend }];
    setChatMessages(newMessages);
    setIsChatLoading(true);

    const activeLanguage = locale || 'en';
    const controller = new AbortController();
    chatAbortRef.current = controller;

    try {
      const res = await fetch('/api/ai-guide/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: newMessages,
          context: result,
          language: activeLanguage,
          locale: activeLanguage,
        })
      });
      if (!res.ok) throw new Error('Chat failed');

      if (res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let streamedReply = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const rawChunk = decoder.decode(value, { stream: true });

          // Support both pure text stream and Vercel AI SDK data-stream protocol (0:"text")
          let textChunk = rawChunk;
          if (rawChunk.includes('0:')) {
            const lines = rawChunk.split('\n');
            let parsed = '';
            for (const line of lines) {
              if (line.startsWith('0:')) {
                try {
                  parsed += JSON.parse(line.slice(2));
                } catch {
                  parsed += line.slice(2).replace(/^"|"$/g, '');
                }
              }
            }
            if (parsed) textChunk = parsed;
          }

          streamedReply += textChunk;
          const cleanReply = streamedReply.replace(/\[FETCH_PICS:[^\]]*\]/gi, '').trim();
          setChatMessages([...newMessages, { role: 'assistant', content: cleanReply }]);
        }

        if (!streamedReply.trim()) {
          const noReplyMsg = activeLanguage === 'ar'
            ? 'لا تتوفر لدي معلومات موثقة كافية حول هذا السؤال حالياً.'
            : 'I do not have sufficient verified information about this query currently.';
          setChatMessages([...newMessages, { role: 'assistant', content: noReplyMsg }]);
        }
      } else {
        const rawText = await res.text();
        let reply = rawText;
        try {
          const parsed = JSON.parse(rawText);
          if (parsed.reply) reply = parsed.reply;
        } catch {}
        const cleanReply = reply.replace(/\[FETCH_PICS:[^\]]*\]/gi, '').trim();
        setChatMessages([...newMessages, { role: 'assistant', content: cleanReply }]);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        // User manually stopped generation: unlock immediately without error message
        return;
      }
      console.error('Chat error:', err);
      const errMsg = activeLanguage === 'ar' ? 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.' : 'Connection error. Please try again.';
      setChatMessages([...newMessages, { role: 'assistant', content: errMsg }]);
    } finally {
      chatAbortRef.current = null;
      setIsChatLoading(false);
    }
  };
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastAnalyzedLocaleRef = useRef<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirectTo=/ai-guide');
    } else if (user) {
      trackEvent('ai_guide_started');
    }
  }, [user, authLoading, router]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
      setChatMessages([]);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleIdentify = async () => {
    if (!selectedFile) return;
    stopDescSpeech();
    setAnalyzing(true);
    setError(null);
    try {
      trackEvent('ai_guide_used');
      const base64Img = await convertToBase64(selectedFile);
      const activeLanguage = locale || 'en';
      
      const res = await fetch('/api/ai-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          image: base64Img,
          language: activeLanguage,
          locale: activeLanguage,
        })
      });
      
      const rawText = await res.text();
      if (!res.ok) throw new Error('Failed to analyze image');
      let data: any;
      try {
        data = JSON.parse(rawText.replace(/```json/g, '').replace(/```/g, '').trim());
      } catch {
        data = {
          identified_name: 'معلم أثري مصري',
          confidence_level: 'high',
          ai_description: rawText,
        };
      }
      lastAnalyzedLocaleRef.current = activeLanguage;
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  useEffect(() => {
    const activeLanguage = locale || 'en';
    if (
      selectedFile &&
      result &&
      !analyzing &&
      lastAnalyzedLocaleRef.current &&
      lastAnalyzedLocaleRef.current !== activeLanguage
    ) {
      handleIdentify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  if (authLoading || !user) {
    return <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#030712] flex items-center justify-center"><Loader2 className="w-8 h-8 text-[#C9A84C] animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-[#030712] text-slate-900 dark:text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-16 h-16 rounded-2xl bg-white/5 border border-[#C9A84C]/30 flex items-center justify-center mx-auto mb-6"
          >
            <Sparkles className="w-8 h-8 text-[#C9A84C]" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-slate-900 dark:text-white uppercase tracking-wider mb-4"
          >
            {t('aiGuide.title')}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-700 dark:text-gray-300 text-lg max-w-2xl mx-auto font-medium"
          >
            {t('aiGuide.subtitle')}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left: Upload Area */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-[#0A1628] border border-white/10 rounded-3xl p-6 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#C9A84C]/5 rounded-full blur-[80px] pointer-events-none" />
            
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              ref={fileInputRef} 
              className="hidden" 
              onChange={handleFileSelect} 
            />
            
            {!previewUrl ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-80 border-2 border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-[#C9A84C]/50 hover:bg-white/5 transition-all group"
              >
                <div className="w-16 h-16 rounded-full bg-[#030712] border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Camera className="w-8 h-8 text-[#C9A84C]" />
                </div>
                <p className="text-slate-900 dark:text-white font-bold text-lg mb-2">{t('aiGuide.tapCamera')}</p>
                <p className="text-slate-600 dark:text-gray-400 text-sm font-medium">{t('aiGuide.orUpload')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative w-full h-80 rounded-2xl overflow-hidden border border-white/20">
                  <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => { setSelectedFile(null); setPreviewUrl(null); setResult(null); }}
                    className="absolute top-4 right-4 p-2 bg-black/60 text-white hover:text-red-400 rounded-full backdrop-blur-md"
                  >
                    {t('aiGuide.change')}
                  </button>
                </div>
                <button
                  onClick={handleIdentify}
                  disabled={analyzing}
                  className="w-full py-4 bg-[#C9A84C] hover:bg-[#E3C973] text-[#0A1628] font-bold rounded-xl transition-all shadow-[0_0_20px_rgba(201,168,76,0.2)] hover:shadow-[0_0_30px_rgba(201,168,76,0.4)] flex items-center justify-center gap-2 disabled:opacity-70 text-lg uppercase tracking-wider"
                >
                  {analyzing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> {t('aiGuide.analyzing')}</>
                  ) : (
                    <><Sparkles className="w-5 h-5" /> {t('aiGuide.identify')}</>
                  )}
                </button>
              </div>
            )}
          </motion.div>

          {/* Right: Results Area */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col h-full"
          >
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-red-400 flex items-start gap-3">
                <AlertCircle className="w-6 h-6 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {!result && !error && (
              <div className="bg-[#F8F3E9] dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-3xl p-8 flex-grow flex flex-col items-center justify-center text-center">
                <Sparkles className="w-12 h-12 text-gray-600 mb-4 opacity-50" />
                <h3 className="text-xl font-bold text-slate-700 dark:text-gray-300 mb-2">{t('aiGuide.awaitingImage')}</h3>
                <p className="text-slate-600 dark:text-gray-400 font-medium">{t('aiGuide.awaitingSubtitle')}</p>
              </div>
            )}

            {result && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#F8F3E9] dark:bg-[#0A1628] border border-slate-200 dark:border-[#C9A84C]/30 rounded-3xl p-6 sm:p-8 flex-grow flex flex-col text-slate-900 dark:text-white relative overflow-hidden"
                dir={locale === 'ar' ? 'rtl' : 'ltr'}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#C9A84C]/10 rounded-full blur-[50px]" />
                
                {result.confidence_level === 'unable' ? (
                  <div className="flex-grow flex flex-col items-center justify-center text-center">
                    <AlertCircle className="w-12 h-12 text-yellow-500 mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{t('aiGuide.cannotIdentify')}</h2>
                    <p className="text-slate-600 dark:text-gray-400">{result.ai_description}</p>
                  </div>
                ) : (
                  <div className="flex flex-col h-full">
                    <div className="mb-6 border-b border-gray-200 dark:border-white/10 pb-6">
                      <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{result.identified_name}</h2>
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-md border ${
                          result.confidence_level === 'high' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                          result.confidence_level === 'medium' ? 'bg-orange-500/20 text-orange-400 border-orange-500/30' :
                          'bg-red-500/20 text-red-400 border-red-500/30'
                        }`}>
                          {result.confidence_level} {t('aiGuide.confidenceSuffix')}
                        </span>
                        {result.ai_description && (
                          <button
                            type="button"
                            onClick={() => handleSpeakDescription(result.ai_description)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C9A84C]/20 hover:bg-[#C9A84C]/35 border border-[#C9A84C]/40 text-xs font-bold text-[#8A661C] dark:text-[#E2CB85] transition-colors cursor-pointer"
                          >
                            {isSpeakingDesc ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                            <span>{isSpeakingDesc ? (locale === 'ar' ? 'إيقاف الصوت' : 'Stop Voice') : (locale === 'ar' ? 'استماع' : 'Listen')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-w-none mb-8">
                      <div className="max-h-60 overflow-y-auto p-4 rounded-2xl bg-white dark:bg-black/25 border border-gray-200 dark:border-white/10">
                        <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm sm:text-base whitespace-pre-wrap" style={{ whiteSpace: 'pre-wrap' }} dir="auto">
                          {stripEmojis(result.ai_description?.replace(/\*\*|#{1,6}\s?/g, ''))}
                        </p>
                      </div>
                      <p className="text-xs text-orange-400/80 mt-4 font-medium flex items-start gap-1.5">
                        {t('aiGuide.disclaimer')}
                      </p>
                    </div>

                    {!result.db_match && (
                      <div className="mt-auto bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-4 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                        <p className="text-xs text-gray-400">
                          <span className="font-bold text-gray-800 dark:text-gray-300">{t('aiGuide.desc')}</span> — {t('aiGuide.notFromDb')}
                        </p>
                      </div>
                    )}

                    {result.db_match && (
                      <div className="mt-auto">
                        <div className="bg-[#1B6B93]/10 border border-[#1B6B93]/30 rounded-xl p-4 mb-4">
                          <div className="flex items-center gap-2 mb-2 text-[#1B6B93] dark:text-[#4CC9F0]">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm font-bold uppercase tracking-wider">{t('aiGuide.verified')}</span>
                          </div>
                          <p className="text-gray-900 dark:text-white font-bold">{locale === 'ar' ? (result.db_match.name_ar || result.db_match.name_en) : (result.db_match.name_en || result.db_match.name_ar)}</p>
                          <p className="text-gray-400 text-sm mt-1">{result.db_match.city} • {result.db_match.category}</p>
                        </div>
                        <Link href={`/destination/${result.db_match.id}`}>
                          <button className="w-full py-3 bg-[#1B6B93] dark:bg-[#1B6B93]/20 hover:bg-[#155474] dark:hover:bg-[#1B6B93]/40 border border-[#1B6B93] text-white dark:text-[#4CC9F0] font-bold rounded-xl transition-colors flex items-center justify-center gap-2 uppercase text-sm tracking-wider">
                            {t('aiGuide.viewFull')} <ArrowRight className="w-4 h-4" />
                          </button>
                        </Link>
                      </div>
                    )}

                                        {/* Follow-up Chat UI */}
                    <div className="mt-8 pt-6 border-t border-gray-200 dark:border-white/10">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-[#C9A84C]" />
                        {t('aiGuide.askAboutArtifact')}
                      </h3>
                      
                      <div className="bg-white dark:bg-[#030712]/50 border border-gray-200 dark:border-white/10 rounded-2xl flex flex-col h-[400px] shadow-lg relative overflow-hidden">
                        
                        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6">
                          {chatMessages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-center space-y-6 px-4">
                              <p className="text-gray-400 text-sm">
                                {t('aiGuide.chatIntro')}
                              </p>
                              
                              <div className="flex flex-wrap justify-center gap-2 mt-4">
                                {[t('aiGuide.quickQ1'), t('aiGuide.quickQ2'), t('aiGuide.quickQ3'), t('aiGuide.quickQ4')].map((q, i) => (
                                  <button 
                                    key={i}
                                    onClick={() => handleSendChat(q)}
                                    className="bg-[#F8F3E9] dark:bg-white/5 hover:bg-[#C9A84C]/15 border border-gray-300 dark:border-white/10 text-[#8A661C] dark:text-[#C9A84C] text-xs py-2 px-3 rounded-full transition-colors"
                                  >
                                    {q}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {chatMessages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
                              
                              {msg.role === 'assistant' && (
                                <div className="w-8 h-8 rounded-full bg-[#1B6B93]/30 border border-[#1B6B93] flex items-center justify-center mr-3 mt-1 flex-shrink-0">
                                  <Sparkles className="w-4 h-4 text-[#4CC9F0]" />
                                </div>
                              )}
                              
                              <div
                                dir="auto"
                                style={{ whiteSpace: 'pre-wrap' }}
                                className={`max-w-[80%] max-h-60 overflow-y-auto rounded-2xl px-5 py-4 text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${
                                  msg.role === 'user' 
                                    ? 'bg-gradient-to-br from-[#C9A84C] to-[#b39542] text-black rounded-tr-none font-medium' 
                                    : 'bg-[#F8F3E9] dark:bg-[#121a2f] border border-gray-200 dark:border-white/5 text-gray-800 dark:text-gray-200 rounded-tl-none'
                                }`}
                              >
                                {splitTextForBidiNumbers(
                                  stripEmojis(msg.content?.replace(/\*\*|#{1,6}\s?/g, '') || '')
                                ).map((seg, segIdx) =>
                                  seg.isNumeric ? (
                                    <bdi key={segIdx} dir="ltr" className="inline-block">
                                      {seg.text}
                                    </bdi>
                                  ) : (
                                    <React.Fragment key={segIdx}>{seg.text}</React.Fragment>
                                  )
                                )}
                              </div>
                            </div>
                          ))}
                          
                          {isChatLoading && (
                            <div className="flex justify-start w-full">
                              <div className="w-8 h-8 rounded-full bg-[#1B6B93]/30 border border-[#1B6B93] flex items-center justify-center mr-3 flex-shrink-0">
                                <Sparkles className="w-4 h-4 text-[#4CC9F0]" />
                              </div>
                              <div className="bg-[#F8F3E9] dark:bg-[#121a2f] border border-gray-200 dark:border-white/5 rounded-2xl rounded-tl-none px-5 py-4 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-[#4CC9F0] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="w-1.5 h-1.5 bg-[#4CC9F0] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="w-1.5 h-1.5 bg-[#4CC9F0] rounded-full animate-bounce"></span>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="p-3 bg-[#F8F3E9] dark:bg-[#0A1628] border-t border-gray-200 dark:border-white/10 z-10 flex gap-2">
                          <input
                            type="text"
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                            placeholder={t('aiGuide.askPlaceholder')}
                            className="flex-1 bg-white dark:bg-black/30 border border-gray-300 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#C9A84C]/50 transition-colors placeholder:text-gray-500"
                          />
                          {isChatLoading ? (
                            <button
                              type="button"
                              onClick={handleStopChat}
                              title={t('aiGuide.stopGenerating')}
                              className="w-12 h-12 bg-red-600 hover:bg-red-500 text-white rounded-xl flex items-center justify-center transition-all flex-shrink-0 shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                            >
                              <Square className="w-4 h-4 fill-white" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSendChat()}
                              disabled={!chatInput.trim()}
                              className="w-12 h-12 bg-gradient-to-r from-[#C9A84C] to-[#D4B05A] hover:brightness-110 text-black rounded-xl flex items-center justify-center transition-all disabled:opacity-50 disabled:hover:brightness-100 flex-shrink-0"
                            >
                              <Send className="w-5 h-5 -ml-1" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </motion.div>
            )}
          </motion.div>

        </div>
      </div>
      {/* ── Floating "Call AI Guide" Button (Bottom-Left) ────────────────── */}
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsVoiceCallOpen(true)}
        className="fixed bottom-6 left-6 z-[90] flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-[#C9A84C] via-[#E2CB85] to-[#C9A84C] text-[#0A1628] font-extrabold shadow-[0_0_25px_rgba(201,168,76,0.6)] border border-white/40 hover:shadow-[0_0_35px_rgba(201,168,76,0.8)] transition-all duration-300 group cursor-pointer animate-pulse"
        title={t('aiGuide.callAi')}
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600"></span>
        </span>
        <div className="flex items-center gap-1.5">
          <Phone className="w-4 h-4 text-[#0A1628] group-hover:rotate-12 transition-transform" />
          <Sparkles className="w-3.5 h-3.5 text-[#0A1628]" />
        </div>
        <span className="text-xs md:text-sm font-black tracking-wide">
          {t('aiGuide.callAi')}
        </span>
      </motion.button>

      {/* ── Fullscreen Voice Call Overlay ─────────────────────────────────── */}
      <AIGuideVoiceCall
        isOpen={isVoiceCallOpen}
        onClose={() => setIsVoiceCallOpen(false)}
      />
    </div>
  );
}