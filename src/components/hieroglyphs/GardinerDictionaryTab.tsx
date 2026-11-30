'use client';

import React, { useMemo, useState } from 'react';
import { BookOpen, Filter, Layers, Play, Search } from 'lucide-react';
import {
  GARDINER_CATEGORIES,
  GARDINER_SIGNS,
  type GardinerCategoryCode,
  type GardinerSignEntry,
  type GardinerSignRole,
} from '@/data/egyptianHieroglyphs';
import {
  EGYPTIAN_LEXICON,
  type EgyptianLexiconEntry,
} from '@/data/egyptianLexicon';

interface GardinerDictionaryTabProps {
  locale: string;
  onSelectSequence: (codes: string[], label?: string) => void;
}

type DictionarySubView = 'signs' | 'lexicon';

function resolveUnicodeRow(codes: string[]): string {
  return codes
    .map((c) => {
      const entry = GARDINER_SIGNS[c.toUpperCase()];
      return entry?.unicode || c;
    })
    .join(' ');
}

export default function GardinerDictionaryTab({
  locale,
  onSelectSequence,
}: GardinerDictionaryTabProps) {
  const isAr = (locale || 'en').startsWith('ar');
  const [subView, setSubView] = useState<DictionarySubView>('signs');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | GardinerCategoryCode>('ALL');
  const [selectedRole, setSelectedRole] = useState<'all' | GardinerSignRole>('all');

  const allSigns = useMemo<GardinerSignEntry[]>(() => Object.values(GARDINER_SIGNS), []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: allSigns.length };
    for (const cat of GARDINER_CATEGORIES) {
      counts[cat.code] = 0;
    }
    for (const sign of allSigns) {
      counts[sign.category] = (counts[sign.category] || 0) + 1;
    }
    return counts;
  }, [allSigns]);

  const filteredSigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allSigns.filter((sign) => {
      if (selectedCategory !== 'ALL' && sign.category !== selectedCategory) return false;
      if (selectedRole !== 'all' && sign.role !== selectedRole) return false;
      if (!q) return true;
      return (
        sign.gardinerCode.toLowerCase().includes(q) ||
        sign.phonetic.toLowerCase().includes(q) ||
        sign.nameEn.toLowerCase().includes(q) ||
        sign.nameAr.toLowerCase().includes(q) ||
        sign.meaningEn.toLowerCase().includes(q) ||
        sign.meaningAr.toLowerCase().includes(q) ||
        sign.unicode.includes(q)
      );
    });
  }, [allSigns, searchQuery, selectedCategory, selectedRole]);

  const filteredLexicon = useMemo<EgyptianLexiconEntry[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return EGYPTIAN_LEXICON;
    return EGYPTIAN_LEXICON.filter((entry) => {
      return (
        entry.transliteration.toLowerCase().includes(q) ||
        entry.headword.toLowerCase().includes(q) ||
        entry.meaningEn.toLowerCase().includes(q) ||
        entry.meaningAr.toLowerCase().includes(q) ||
        entry.gardinerSequence.join(' ').toLowerCase().includes(q) ||
        entry.partOfSpeech.toLowerCase().includes(q)
      );
    });
  }, [searchQuery]);

  const roleBadgeClass = (role: GardinerSignRole) => {
    if (role === 'determinative') {
      return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
    }
    if (role === 'ideogram') {
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    }
    return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30';
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="bg-[#0B1120]/85 border border-amber-500/20 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5"
    >
      {/* Header & Sub-View Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>
              {isAr ? 'موسوعة غاردنر ومعجم المصرية الوسطى' : 'Gardiner Sign Encyclopedia & Middle Egyptian Lexicon'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-100">
            {isAr
              ? `دليل ${allSigns.length} علامة مصنفة (A–Aa) و ${EGYPTIAN_LEXICON.length} مدخلاً معجمياً`
              : `${allSigns.length} Classified Signs (A–Aa) & ${EGYPTIAN_LEXICON.length} Attested Lexicon Entries`}
          </h2>
        </div>

        <div className="inline-flex rounded-xl bg-slate-950/90 border border-slate-800 p-1 self-start">
          <button
            type="button"
            onClick={() => setSubView('signs')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              subView === 'signs'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isAr ? `قائمة غاردنر (${allSigns.length})` : `Gardiner Signs (${allSigns.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setSubView('lexicon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              subView === 'lexicon'
                ? 'bg-amber-500 text-slate-950 shadow'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{isAr ? `المعجم (${EGYPTIAN_LEXICON.length})` : `Lexicon Words (${EGYPTIAN_LEXICON.length})`}</span>
          </button>
        </div>
      </div>

      {/* Search & Role Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              subView === 'signs'
                ? isAr
                  ? 'ابحث بكود غاردنر (مثل S34)، النطق الصوتي، الاسم أو المعنى...'
                  : 'Search by Gardiner code (e.g. S34, G5), phonetic value, name, or meaning...'
                : isAr
                ? 'ابحث بالنسخ الصوتي (مثل kmt)، المعنى، أو تسلسل غاردنر...'
                : 'Search transliteration (e.g. kmt, ankh), meaning, or Gardiner sequence...'
            }
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
          />
        </div>

        {subView === 'signs' && (
          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:inline mr-1" />
            {(['all', 'phonogram', 'ideogram', 'determinative'] as const).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setSelectedRole(role)}
                className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  selectedRole === role
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {role === 'all'
                  ? isAr
                    ? 'الكل'
                    : 'All Roles'
                  : role === 'phonogram'
                  ? isAr
                    ? 'صوتي'
                    : 'Phonogram'
                  : role === 'ideogram'
                  ? isAr
                    ? 'معنوي / كلمة'
                    : 'Ideogram'
                  : isAr
                  ? 'مخصص'
                  : 'Determinative'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Category Filter Pills (A-Z & Aa) */}
      {subView === 'signs' && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-amber-500/40'
              }`}
            >
              {isAr ? `الكل (${allSigns.length})` : `ALL (${allSigns.length})`}
            </button>
            {GARDINER_CATEGORIES.map((cat) => (
              <button
                key={cat.code}
                type="button"
                title={isAr ? cat.labelAr : cat.labelEn}
                onClick={() => setSelectedCategory(cat.code)}
                className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold border transition-all ${
                  selectedCategory === cat.code
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-amber-500/40'
                }`}
              >
                {cat.code} ({categoryCounts[cat.code] || 0})
              </button>
            ))}
          </div>

          {selectedCategory !== 'ALL' && (
            <p className="text-xs text-amber-300/90 font-medium">
              {(() => {
                const meta = GARDINER_CATEGORIES.find((c) => c.code === selectedCategory);
                if (!meta) return '';
                return isAr
                  ? `الفئة ${meta.code}: ${meta.labelAr}`
                  : `Category ${meta.code}: ${meta.labelEn}`;
              })()}
            </p>
          )}
        </div>
      )}

      {/* Results Grid */}
      {subView === 'signs' ? (
        filteredSigns.length === 0 ? (
          <div className="text-center py-10 text-sm text-slate-400 bg-slate-950/50 rounded-xl border border-slate-800/70">
            {isAr ? 'لا توجد علامات مطابقة لبحثك.' : 'No Gardiner signs match your current filter.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredSigns.map((sign) => (
              <div
                key={sign.gardinerCode}
                className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-3xl text-amber-200 select-all"
                        aria-label={sign.nameEn}
                      >
                        {sign.unicode}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            {sign.gardinerCode}
                          </span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                            {sign.category}
                          </span>
                        </div>
                        <p className="text-xs font-mono text-emerald-300 mt-1">
                          {sign.phonetic}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${roleBadgeClass(
                        sign.role
                      )}`}
                    >
                      {isAr ? sign.roleDetailAr : sign.roleDetailEn}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-100">
                      {isAr ? sign.nameAr : sign.nameEn}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">
                      {isAr ? sign.meaningAr : sign.meaningEn}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onSelectSequence(
                      [sign.gardinerCode],
                      isAr ? sign.nameAr : sign.nameEn
                    )
                  }
                  className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-amber-500/15 border border-slate-700 hover:border-amber-500/50 text-xs font-semibold text-amber-300 flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Play className="w-3 h-3" />
                  <span>
                    {isAr ? 'تحليل العلامة في المحرر التفاعلي' : 'Analyze in Interactive Editor'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )
      ) : filteredLexicon.length === 0 ? (
        <div className="text-center py-10 text-sm text-slate-400 bg-slate-950/50 rounded-xl border border-slate-800/70">
          {isAr ? 'لا توجد مداخل معجمية مطابقة.' : 'No Middle Egyptian lexicon entries match your search.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredLexicon.map((entry) => (
            <div
              key={entry.id}
              className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-2xl tracking-widest text-amber-200">
                    {resolveUnicodeRow(entry.gardinerSequence)}
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    {entry.transliteration}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  {entry.gardinerSequence.map((code, idx) => (
                    <span
                      key={`${entry.id}-${code}-${idx}`}
                      className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-slate-300 border border-slate-800"
                    >
                      {code}
                    </span>
                  ))}
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                    {entry.partOfSpeech.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-100">
                  {isAr ? entry.meaningAr : entry.meaningEn}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr ? entry.epigraphicPurposeAr : entry.epigraphicPurposeEn}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSelectSequence(
                    entry.gardinerSequence,
                    isAr ? entry.meaningAr : entry.meaningEn
                  )
                }
                className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-amber-500/15 border border-slate-700 hover:border-amber-500/50 text-xs font-semibold text-amber-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Play className="w-3 h-3" />
                <span>
                  {isAr ? 'فتح في المحلل التفاعلي' : 'Load in Interactive Analyzer'}
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
