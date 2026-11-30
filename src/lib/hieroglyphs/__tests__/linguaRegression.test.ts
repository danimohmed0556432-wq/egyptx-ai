import assert from 'node:assert/strict';
import {
  GARDINER_CATEGORIES,
  GARDINER_SIGNS,
  DETERMINATIVE_PHONETIC_LABEL,
} from '@/data/egyptianHieroglyphs';
import {
  analyzeGardinerSequence,
  buildLinguisticAnalysis,
  type DetectedSignAnalysis,
  type ExtractedVisualGlyph,
} from '@/lib/hieroglyphs/linguisticEngine';

function makeDetectedInputs(codes: string[]): {
  detectedGlyphs: DetectedSignAnalysis[];
  extracted: ExtractedVisualGlyph[];
} {
  const detectedGlyphs: DetectedSignAnalysis[] = codes.map((code, idx) => {
    const entry = GARDINER_SIGNS[code.toUpperCase()];
    assert.ok(entry, `Expected Gardiner entry for ${code}`);
    return {
      unicode: entry.unicode,
      gardinerCode: entry.gardinerCode,
      nameEn: entry.nameEn,
      nameAr: entry.nameAr,
      phonetic:
        entry.role === 'determinative' ? DETERMINATIVE_PHONETIC_LABEL : entry.phonetic,
      meaningEn: entry.meaningEn,
      meaningAr: entry.meaningAr,
      role: entry.role,
      roleDetailEn: entry.roleDetailEn,
      roleDetailAr: entry.roleDetailAr,
      confidence: 83 + (idx % 5),
    };
  });

  const extracted: ExtractedVisualGlyph[] = codes.map((code, idx) => ({
    code: code.toUpperCase(),
    facingDirection: 'right',
    visualClarity: 86 + (idx % 4),
    matchCertainty: 82 + (idx % 5),
    confidence: 84 + (idx % 4),
  }));

  return { detectedGlyphs, extracted };
}

export function runLinguaRegressionTests(): void {
  // 1. G5 resolves as Horus (ḥrw) Logogram / Divine Name
  const g5Input = makeDetectedInputs(['G5']);
  const g5Res = buildLinguisticAnalysis({
    codes: ['G5'],
    ...g5Input,
    imageMedium: 'digital_or_synthetic',
  });
  assert.equal(g5Res.detectedSigns[0].gardinerCode, 'G5');
  assert.equal(g5Res.detectedSigns[0].phonetic, 'ḥrw');
  assert.equal(g5Res.detectedSigns[0].roleDetailEn, 'Logogram / Divine Name');
  assert.equal(g5Res.reconstructedWords[0]?.transliteration, 'ḥrw');

  // 2. S34 resolves as ꜥnḫ; S34 + N35 + Aa1 marks complements without inventing signs when Aa1 absent
  const ankhFullInput = makeDetectedInputs(['S34', 'N35', 'AA1']);
  const ankhFullRes = buildLinguisticAnalysis({
    codes: ['S34', 'N35', 'AA1'],
    ...ankhFullInput,
    imageMedium: 'digital_or_synthetic',
  });
  assert.equal(ankhFullRes.reconstructedWords.length, 1);
  assert.equal(ankhFullRes.reconstructedWords[0].transliteration, 'ꜥnḫ');
  assert.equal(ankhFullRes.detectedSigns[1].orthographicFunction, 'phonetic_complement');
  assert.equal(ankhFullRes.detectedSigns[2].orthographicFunction, 'phonetic_complement');

  const ankhPartialInput = makeDetectedInputs(['S34', 'N35']);
  const ankhPartialRes = buildLinguisticAnalysis({
    codes: ['S34', 'N35'],
    ...ankhPartialInput,
    imageMedium: 'digital_or_synthetic',
  });
  assert.equal(ankhPartialRes.detectedSigns.length, 2, 'Must never invent undetected Aa1');
  assert.equal(ankhPartialRes.detectedSigns[1].orthographicFunction, 'phonetic_complement');
  assert.match(ankhPartialRes.detectedSigns[1].orthographicNoteEn || '', /Aa1.*not present/i);

  // 3. B1 (Seated Woman) is NOT falsely attached as a determinative to ꜥnḫ
  const s34B1Input = makeDetectedInputs(['S34', 'B1']);
  const s34B1Res = buildLinguisticAnalysis({
    codes: ['S34', 'B1'],
    ...s34B1Input,
    imageMedium: 'digital_or_synthetic',
  });
  assert.equal(s34B1Res.detectedSigns[1].phonetic, DETERMINATIVE_PHONETIC_LABEL);
  assert.deepEqual(s34B1Res.reconstructedWords[0].gardinerSequence, ['S34']);
  assert.equal(s34B1Res.reconstructedWords[0].attachedDeterminatives.length, 0);
  assert.equal(s34B1Res.incompatibleDeterminativeNotes.length, 1);
  assert.equal(s34B1Res.incompatibleDeterminativeNotes[0].code, 'B1');

  // 4. Disconnected signs (G5 + S34 + B1) refuse verified_phrase status and produce 5 separate confidences
  const discInput = makeDetectedInputs(['G5', 'S34', 'B1']);
  const discRes = buildLinguisticAnalysis({
    codes: ['G5', 'S34', 'B1'],
    ...discInput,
    imageMedium: 'unknown',
  });
  assert.notEqual(discRes.inscriptionStatus, 'verified_phrase');
  assert.equal(discRes.inscriptionStatus, 'lexical_elements_unverified_phrase');
  assert.equal(
    discRes.translationReport.contextualTranslation.en,
    'Recognized lexical elements — complete phrase not verified.'
  );
  assert.equal(discRes.incompatibleDeterminativeNotes.length, 1);
  const fiveConfs = [
    discRes.visualDetectionConfidence,
    discRes.signIdentificationConfidence,
    discRes.wordReconstructionConfidence,
    discRes.grammarAnalysisConfidence,
    discRes.contextualTranslationConfidence,
  ];
  assert.equal(new Set(fiveConfs).size, 5, 'All 5 calibrated confidence stages must be distinct');
  assert.ok(
    discRes.contextualTranslationConfidence < discRes.visualDetectionConfidence,
    'Translation confidence must drop well below visual detection for unverified phrases'
  );

  // 5. Verified monumental formula (S34 + U28 + S29) resolves as verified_phrase with Evidence Card
  const formulaInput = makeDetectedInputs(['S34', 'U28', 'S29']);
  const formulaRes = buildLinguisticAnalysis({
    codes: ['S34', 'U28', 'S29'],
    ...formulaInput,
    imageMedium: 'stone_or_papyrus_photo',
  });
  assert.equal(formulaRes.inscriptionStatus, 'verified_phrase');
  assert.equal(formulaRes.reconstructedWords[0].transliteration, 'ꜥnḫ wḏꜣ snb');
  assert.ok(formulaRes.reconstructedWords[0].evidenceCard.dictionarySource.includes('Faulkner'));

  // 6. All 26 Gardiner categories (A-Z & Aa) have at least 1 authentic sign
  const categoryCodes = new Set(Object.values(GARDINER_SIGNS).map((s) => s.category));
  for (const cat of GARDINER_CATEGORIES) {
    assert.ok(categoryCodes.has(cat.code), `Expected signs in Gardiner category ${cat.code}`);
  }
  assert.equal(GARDINER_CATEGORIES.length, 26);

  // 7. Bidirectional RTL reconstruction: ['O49', 'X1', 'I6'] matches right-to-left -> kmt
  const rtlKmtRes = analyzeGardinerSequence(['O49', 'X1', 'I6']);
  assert.equal(rtlKmtRes.matchedDirection, 'right-to-left');
  assert.equal(rtlKmtRes.reconstructedWords[0]?.transliteration, 'kmt');

  // 8. Accidental VLM repeat collapses (S34+S34+N35 -> ꜥnḫ), genuine dual preserves N16+N16 (nb tꜣwy)
  const accidentalRepeat = analyzeGardinerSequence(['S34', 'S34', 'N35']);
  assert.equal(accidentalRepeat.detectedSigns.length, 2);
  assert.equal(accidentalRepeat.reconstructedWords[0]?.transliteration, 'ꜥnḫ');

  const authenticDual = analyzeGardinerSequence(['V30', 'N16', 'N16']);
  assert.equal(authenticDual.detectedSigns.length, 3);
  assert.equal(authenticDual.reconstructedWords[0]?.transliteration, 'nb tꜣwy');
  assert.equal(authenticDual.inscriptionStatus, 'verified_phrase');

  // 9. Distinct epigraphicPurpose (never duplicates grammaticalAnalysis) and zero narration fields
  assert.notEqual(
    formulaRes.epigraphicPurpose.en,
    formulaRes.translationReport.grammaticalAnalysis.en
  );
  assert.notEqual(
    formulaRes.epigraphicPurpose.ar,
    formulaRes.translationReport.grammaticalAnalysis.ar
  );
  assert.equal('narrationEn' in formulaRes.touristSummary, false);
  assert.equal('narrationAr' in formulaRes.touristSummary, false);
}

if (typeof require !== 'undefined' && typeof module !== 'undefined' && require.main === module) {
  runLinguaRegressionTests();
  console.log('ALL_LINGUA_REGRESSION_TESTS_PASSED');
}
