import { NextResponse } from 'next/server';
import {
  buildStrictSingleLanguageInstruction,
  normalizeLocale,
} from '@/lib/i18n-ai';
import {
  ARCHAEOLOGICAL_ACCURACY_RULE,
  VERIFIED_EGYPT_HERITAGE_KB,
  OUT_OF_SCOPE_AR,
  OUT_OF_SCOPE_EN,
  isClearlyOutOfScope,
  isItineraryOrWeatherQuery,
  fetchEgyptLiveWeather,
  fetchTrustedWikipediaAndRAG,
  streamWithSmartFallback,
} from '@/lib/egypt-rag';

export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const TEXT_CHAT_SYSTEM_PROMPT = `You are the EgyptX AI Guide — an authoritative, warm expert Egyptologist guide assisting travelers across Egypt.

${ARCHAEOLOGICAL_ACCURACY_RULE}

RULES & PERSONA:
1. Speak clearly, warmly, and naturally as an expert Egyptian tour guide.
2. Ground all historical answers strictly in the verified Egyptian heritage database and Wikipedia records below (covering Pharaonic, Greco-Roman, Coptic, Islamic, Mamluk, and Modern Egypt).
3. When the user mentions free time, use the injected LIVE EGYPT WEATHER to recommend an immediate, climate-appropriate plan (indoor air-conditioned museums like the Grand Egyptian Museum or NMEC in midday heat; Al-Muizz Street, Khan el-Khalili, or evening walks in pleasant weather).
4. STRICT TOPIC GUARDRAILS (Egyptian Tourism & History Only): You are strictly restricted to Egyptian history, monuments, museums, temples, and tourism in Egypt. Politely decline unrelated out-of-scope queries in the active site language.
5. Output clean, fluent conversational text without raw markdown symbols like *, #, or _.
6. STRICT NUMERIC & DATE PRECISION: Verify every number against the verified database and context before outputting, and NEVER invent approximate figures. Always write clear full units in the target site language.

${VERIFIED_EGYPT_HERITAGE_KB}`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages, context, stream, language, locale } = body;
    const targetLocale = normalizeLocale(locale || language);

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid messages format' }, { status: 400 });
    }

    const lastUserMessage =
      [...messages].reverse().find((m: any) => m.role === 'user')?.content || '';
    const isArabic = targetLocale === 'ar' || /[\u0600-\u06FF]/.test(String(lastUserMessage));

    if (isClearlyOutOfScope(String(lastUserMessage))) {
      const refusal = targetLocale === 'ar' || isArabic ? OUT_OF_SCOPE_AR : OUT_OF_SCOPE_EN;
      if (stream === false) {
        return NextResponse.json({ reply: refusal, landmark: context?.identified_name || null });
      }
      return new Response(refusal, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      });
    }

    const [wikiAndDbContext, weatherContext] = await Promise.all([
      fetchTrustedWikipediaAndRAG(String(lastUserMessage)),
      isItineraryOrWeatherQuery(String(lastUserMessage))
        ? fetchEgyptLiveWeather(String(lastUserMessage))
        : Promise.resolve(''),
    ]);

    let systemPrompt = TEXT_CHAT_SYSTEM_PROMPT;
    systemPrompt += `\n\n--- STRICT SITE LANGUAGE RULE ---\n${buildStrictSingleLanguageInstruction(
      targetLocale
    )}`;
    if (context?.identified_name && context.identified_name !== 'Egyptian Heritage Monument') {
      systemPrompt += `\n\nCURRENTLY VIEWED MONUMENT CONTEXT: "${context.identified_name}". ${
        context.ai_description || ''
      }`;
    }
    if (weatherContext) {
      systemPrompt += `\n\n--- LIVE EGYPT WEATHER ---\n${weatherContext}`;
    }
    if (wikiAndDbContext) {
      systemPrompt += `\n\n--- LIVE WIKIPEDIA & VERIFIED RAG ---\n${wikiAndDbContext}`;
    }

    const formattedMessages: Array<{ role: 'user' | 'assistant'; content: string }> = messages
      .filter((m: any) => m.role !== 'system')
      .slice(-8)
      .map((m: any) => ({
        role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content),
      }));

    return streamWithSmartFallback(req, {
      systemPrompt,
      messages: formattedMessages,
      temperature: 0.1,
      nonStreamingJson: stream === false,
      extraJsonFields: { landmark: context?.identified_name || null },
    });
  } catch {
    return NextResponse.json(
      {
        reply: 'Hello! I am your EgyptX AI Guide. Ask me about any Egyptian monument, museum, or temple.',
      },
      { status: 200 }
    );
  }
}
