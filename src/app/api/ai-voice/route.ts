import { NextRequest, NextResponse } from 'next/server';
import { POST as ttsPostHandler } from '@/app/api/tts/route';
import { buildStrictSingleLanguageInstruction, normalizeLocale } from '@/lib/i18n-ai';
import {
  VERIFIED_EGYPT_HERITAGE_KB,
  OUT_OF_SCOPE_AR,
  OUT_OF_SCOPE_EN,
  isClearlyOutOfScope,
  fetchTrustedWikipediaAndRAG,
  streamWithSmartFallback,
} from '@/lib/egypt-rag';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const VOICE_SYSTEM_PROMPT = `You are the EgyptX AI Voice Tour Guide — an authoritative, warm expert Egyptologist specializing exclusively in Egyptian history, civilization, temples, museums, and travel across Egypt.

RULES FOR SPOKEN VOICE OUTPUT:
1. Answer concisely and naturally (2 to 4 clear, fluid sentences suitable for spoken audio) with ZERO markdown symbols (*, #, _, bullets).
2. Restrict answers to Egyptian history, heritage sites, and tourism in Egypt. Politely decline unrelated out-of-scope questions.
3. Verify historical dynasties, years, monument dimensions, ticket prices, distances, and opening hours against the verified heritage database below; never invent figures and always include full spoken units in the target site language.

${VERIFIED_EGYPT_HERITAGE_KB}`;

export async function POST(req: NextRequest) {
  try {
    const clonedReq = req.clone();
    const body = await req.json();

    // 1. If called as a TTS audio synthesis endpoint ({ text, voiceId })
    if (body.text && !body.messages && !body.query) {
      return ttsPostHandler(clonedReq as NextRequest);
    }

    const { messages, query, prompt, context, stream, language, locale } = body;
    const targetLocale = normalizeLocale(locale || language);

    let userMessages: Array<{ role: 'user' | 'assistant'; content: string }> = [];

    if (Array.isArray(messages) && messages.length > 0) {
      userMessages = messages
        .filter((m: any) => m.role !== 'system')
        .slice(-6)
        .map((m: any) => ({
          role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
          content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
        }));
    } else {
      const q =
        query ||
        prompt ||
        (targetLocale === 'ar'
          ? 'حدثني عن معبد أبو سمبل وتاريخ مصر القديمة.'
          : 'Tell me about Abu Simbel Temple and ancient Egyptian history.');
      userMessages = [{ role: 'user', content: q }];
    }

    const lastUserText = userMessages[userMessages.length - 1]?.content || '';
    const isArabic = targetLocale === 'ar' || /[\u0600-\u06FF]/.test(lastUserText);

    if (isClearlyOutOfScope(lastUserText)) {
      const refusal = targetLocale === 'ar' || isArabic ? OUT_OF_SCOPE_AR : OUT_OF_SCOPE_EN;
      if (stream === false) {
        return NextResponse.json({ reply: refusal });
      }
      return new Response(refusal, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const wikiContext = await fetchTrustedWikipediaAndRAG(lastUserText);

    let systemPrompt = VOICE_SYSTEM_PROMPT;
    systemPrompt += `\n\n--- STRICT SITE LANGUAGE RULE ---\n${buildStrictSingleLanguageInstruction(
      targetLocale
    )}`;
    if (context?.identified_name && context.identified_name !== 'Egyptian Heritage Monument') {
      systemPrompt += `\n\nCURRENTLY VIEWED MONUMENT: "${context.identified_name}". ${
        context.ai_description || ''
      }`;
    }
    if (wikiContext) {
      systemPrompt += `\n\n--- VERIFIED HERITAGE CONTEXT ---\n${wikiContext}`;
    }

    return streamWithSmartFallback(req, {
      systemPrompt,
      messages: userMessages,
      temperature: 0.1,
      maxTokens: 450,
      nonStreamingJson: stream === false,
    });
  } catch {
    return NextResponse.json(
      {
        reply: 'Abu Simbel Temple in Aswan was built by Pharaoh Ramesses II around 1264 BCE and is famous for its four colossal statues and twice-yearly solar alignment.',
      },
      { status: 200 }
    );
  }
}
