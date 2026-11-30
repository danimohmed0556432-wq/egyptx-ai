'use client';

import React, { useMemo, useState } from 'react';
import { Compass, Play, ScrollText, Search } from 'lucide-react';
import { GARDINER_SIGNS } from '@/data/egyptianHieroglyphs';
import {
  EGYPTIAN_LEXICON,
  type EgyptianLexiconEntry,
  type LexiconCategoryGroup,
} from '@/data/egyptianLexicon';

interface MonumentalPhrasebookTabProps {
  locale: string;
  onSelectSequence: (codes: string[], label?: string) => void;
}

const GROUP_OPTIONS: {
  id: 'all' | LexiconCategoryGroup;
  labelEn: string;
  labelAr: string;
}[] = [
  { id: 'all', labelEn: 'All Inscriptions', labelAr: 'جميع النقوش' },
  { id: 'royal_formulas', labelEn: 'Royal & Funerary Formulas', labelAr: 'الصيغ الملكية والجنائزية' },
  { id: 'titles_blessings', labelEn: 'Throne Titles & Epithets', labelAr: 'الألقاب والنعوت الملكية' },
  { id: 'deities', labelEn: 'Deities & Sacred Names', labelAr: 'المعبودات والأسماء المقدسة' },
  { id: 'toponyms', labelEn: 'Cities & Toponyms', labelAr: 'المدن والأقاليم المصرية' },
  { id: 'lexicon_roots', labelEn: 'Core Verbs & Nouns', labelAr: 'الجذور والأسماء الأساسية' },
];

function renderSequenceGlyphs(sequence: string[]): string {
  return sequence
    .map((code) => GARDINER_SIGNS[code.toUpperCase()]?.unicode || code)
    .join(' ');
}

export default function MonumentalPhrasebookTab({
  locale,
  onSelectSequence,
}: MonumentalPhrasebookTabProps) {
  const isAr = (locale || 'en').startsWith('ar');
  const [groupFilter, setGroupFilter] = useState<'all' | LexiconCategoryGroup>('all');
  const [query, setQuery] = useState('');

  const filteredEntries = useMemo<EgyptianLexiconEntry[]>(() => {
    const q = query.trim().toLowerCase();
    return EGYPTIAN_LEXICON.filter((entry) => {
      if (groupFilter !== 'all' && entry.categoryGroup !== groupFilter) return false;
      if (!q) return true;
      return (
        entry.transliteration.toLowerCase().includes(q) ||
        entry.meaningEn.toLowerCase().includes(q) ||
        entry.meaningAr.toLowerCase().includes(q) ||
        entry.epigraphicPurposeEn.toLowerCase().includes(q) ||
        entry.epigraphicPurposeAr.toLowerCase().includes(q) ||
        entry.gardinerSequence.join(' ').toLowerCase().includes(q)
      );
    });
  }, [groupFilter, query]);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="bg-[#0B1120]/85 border border-amber-500/20 rounded-2xl p-4 sm:p-6 shadow-2xl space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
            <ScrollText className="w-3.5 h-3.5" />
            <span>
              {isAr
                ? 'دليل النقوش المعبدية وصيغ المصرية الوسطى'
                : 'Monumental Formulas, Royal Titulary & Temple Phrasebook'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-100">
            {isAr
              ? 'اختر أي صيغة أو اسم مدينة أو معبود لتحليله تفاعلياً'
              : 'Select Any Formula, Deity, or Toponym to Inspect Sign-by-Sign'}
          </h2>
        </div>

        <span className="text-xs font-mono px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-800 text-amber-300 self-start">
          {filteredEntries.length}{' '}
          {isAr ? 'مدخلاً موثقاً' : 'Attested Entries'}
        </span>
      </div>

      {/* Category Filter Bar + Search */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {GROUP_OPTIONS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              onClick={() => setGroupFilter(grp.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                groupFilter === grp.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow'
                  : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-amber-500/40'
              }`}
            >
              {isAr ? grp.labelAr : grp.labelEn}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 left-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث في الصيغ الملكية، المعبودات، المدن (مثل طيبة، منف، كمت)...'
                : 'Filter formulas, deities, cities (e.g. Waset, Memphis, Ptah, Offering)...'
            }
            className="w-full bg-slate-950/90 border border-slate-800 focus:border-amber-500/60 rounded-xl pl-9 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Curated Cards */}
      {filteredEntries.length === 0 ? (
        <div className="text-center py-10 text-sm text-slate-400 bg-slate-950/50 rounded-xl border border-slate-800/70">
          {isAr ? 'لا توجد صيغ مطابقة في هذا التصنيف.' : 'No monumental entries match your current filter.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEntries.map((entry) => (
            <div
              key={entry.id}
              className="bg-slate-950/85 border border-slate-800 hover:border-amber-500/45 rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-2xl sm:text-3xl tracking-widest text-amber-200">
                    {renderSequenceGlyphs(entry.gardinerSequence)}
                  </div>
                  <div className="text-right space-y-1">
                    <span className="inline-block font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {entry.transliteration}
                    </span>
                    <div className="text-[10px] text-slate-400">
                      {isAr ? entry.verificationStatusAr : entry.verificationStatus}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-100">
                    {isAr ? entry.meaningAr : entry.meaningEn}
                  </h3>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {entry.gardinerSequence.map((code, idx) => (
                      <span
                        key={`${entry.id}-seq-${code}-${idx}`}
                        className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-900 text-amber-300/90 border border-slate-800"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-900/75 border border-slate-800/90 rounded-lg p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-amber-400">
                    <Compass className="w-3.5 h-3.5" />
                    <span>{isAr ? 'الغرض المعماري والنقشي' : 'Epigraphic & Architectural Purpose'}</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {isAr ? entry.epigraphicPurposeAr : entry.epigraphicPurposeEn}
                  </p>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  <span className="text-slate-300 font-semibold">
                    {isAr ? 'ملاحظة الزائر: ' : 'Visitor Context: '}
                  </span>
                  {isAr ? entry.touristContextAr : entry.touristContextEn}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-800/70">
                <span className="text-[10px] text-slate-500 truncate">
                  {entry.dictionarySource}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onSelectSequence(
                      entry.gardinerSequence,
                      isAr ? entry.meaningAr : entry.meaningEn
                    )
                  }
                  className="shrink-0 py-2 px-3.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-200 flex items-center gap-1.5 transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isAr ? 'تحليل تفاعلي' : 'Load in Analyzer'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
