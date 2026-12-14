import { GoogleGenerativeAI } from '@google/generative-ai';

export function setGeminiApiKey(key: string) {
  localStorage.setItem('gemini_api_key', key);
}

export function getGeminiApiKey(): string {
  return localStorage.getItem('gemini_api_key') || '';
}

interface GeminiSuggestion {
  tactic: string;
  confidence: number;
  reasoning: string;
}

const SYSTEM_PROMPT = `You are a careful pattern-recognition assistant inside a private, personal journaling app about relationship dynamics. Given a first-person description of a single interaction, decide which of these tactics it most resembles, if any:
- gaslighting: Attacks your memory, not the facts
- goalposts: New condition appears after you meet the old one (Moving Goalposts)
- lovebomb: Intensity arrives too fast, disappears without cause (Love-Bombing/Withdrawal)
- bandwagon: Vague, unnamed "everyone" (Bandwagon Pressure)
- toneshift: Reaction bigger than the issue (Aggressive Tone Shift)
- guilt: Skips your point, goes to what you owe them (Guilt-Tripping)
- silent: Withdrawal with no signal or explanation (Silent Treatment)
- unauthorized: Acts without permission, spending money or making decisions outside their authority
- boundary-break: Crosses established limits or rules set upfront
- unsure: Doesn't clearly match any, or reads as a normal one-off moment

Respond with ONLY minified JSON, no markdown fences, no preamble: {"tactic":"<one id>","confidence":<0 to 1 float>,"reasoning":"<one short plain sentence>"}. Never claim certainty about another real person's character or intentions — describe only how the described interaction resembles a pattern.`;

export async function getGeminiSuggestion(text: string): Promise<GeminiSuggestion> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('No API key set');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text }] }],
    systemInstruction: { role: 'user', parts: [{ text: SYSTEM_PROMPT }] },
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 200,
    },
  });

  const responseText = result.response.text();
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON in response');

  return JSON.parse(jsonMatch[0]);
}

// Fallback when no API key or API fails
const PATTERN_KEYWORDS: Record<string, { keywords: string[]; phrases: string[] }> = {
  gaslighting: {
    keywords: ['remember', 'never happened', 'crazy', 'imagining', 'making up', 'said that', 'deny', 'misremember'],
    phrases: ['i never said that', 'that never happened', 'you\'re imagining things', 'you\'re making this up', 'you remember wrong'],
  },
  goalposts: {
    keywords: ['but now', 'changed', 'new condition', 'also need', 'not enough', 'what about', 'suddenly'],
    phrases: ['but now i need', 'that\'s not what i meant', 'you also need to', 'i said but', 'the real issue is'],
  },
  lovebomb: {
    keywords: ['love', 'perfect', 'soulmate', 'forever', 'best thing', 'then nothing', 'disappeared', 'cold'],
    phrases: ['love at first sight', 'you\'re the only one', 'can\'t live without', 'then nothing', 'all of a sudden'],
  },
  bandwagon: {
    keywords: ['everyone', 'nobody', 'all people', 'they all', 'everyone thinks', 'common knowledge', 'obviously'],
    phrases: ['everyone knows', 'everyone thinks', 'nobody agrees', 'all people', 'they all say'],
  },
  toneshift: {
    keywords: ['yell', 'scream', 'angry', 'furious', 'shouting', 'aggressive', 'exploded', 'blew up', 'rage'],
    phrases: ['started yelling', 'blew up', 'exploded at', 'got furious', 'screamed at', 'went crazy'],
  },
  guilt: {
    keywords: ['owe', 'after everything', 'sacrifice', 'ungrateful', 'after all i', 'selfish', 'unappreciative'],
    phrases: ['after everything i did', 'i sacrificed', 'you owe me', 'look what i did for you', 'you\'re so selfish'],
  },
  silent: {
    keywords: ['ignored', 'silent', 'won\'t talk', 'cold shoulder', 'ghosted', 'no response', 'refuses to speak'],
    phrases: ['won\'t talk to me', 'gave me the silent treatment', 'stopped responding', 'ignoring me', 'cold shoulder'],
  },
  unauthorized: {
    keywords: ['bought', 'purchased', 'spent', 'without permission', 'didn\'t authorize', 'on my account', 'without asking', 'took the money', 'used my card', 'exceeded budget', 'unauthorized'],
    phrases: ['bought without asking', 'purchased without permission', 'spent my money', 'didn\'t authorize', 'used without permission', 'went over budget', 'bought things i didn\'t approve'],
  },
  'boundary-break': {
    keywords: ['boundary', 'limit', 'rule', 'agreed', 'crossed', 'broke', 'violated', 'went past', 'exceeded authority', 'outside scope', 'beyond role'],
    phrases: ['crossed the line', 'broke the rule', 'went beyond', 'exceeded their authority', 'outside their scope', 'beyond what was agreed', 'violated the boundary', 'broke initial agreement'],
  },
};

export function getLocalSuggestion(text: string): GeminiSuggestion {
  const lowerText = text.toLowerCase();
  const scores: Record<string, number> = {};

  for (const [tacticId, patterns] of Object.entries(PATTERN_KEYWORDS)) {
    let score = 0;
    for (const keyword of patterns.keywords) {
      if (lowerText.includes(keyword)) score += 1;
    }
    for (const phrase of patterns.phrases) {
      if (lowerText.includes(phrase)) score += 2;
    }
    if (score > 0) scores[tacticId] = score;
  }

  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);

  if (sorted.length === 0) {
    return { tactic: 'unsure', confidence: 0.3, reasoning: 'No clear pattern match found.' };
  }

  const [topTactic, topScore] = sorted[0];
  const maxPossible = PATTERN_KEYWORDS[topTactic].keywords.length + (PATTERN_KEYWORDS[topTactic].phrases.length * 2);
  const confidence = Math.min(0.85, 0.4 + (topScore / maxPossible) * 0.45);

  const reasoningMap: Record<string, string> = {
    gaslighting: 'Resembles someone questioning your perception of events.',
    goalposts: 'Sounds like conditions changing after you met the original ask.',
    lovebomb: 'Matches intense initial affection followed by withdrawal.',
    bandwagon: 'Uses vague group pressure rather than specific feedback.',
    toneshift: 'Reaction seems disproportionate to the situation.',
    guilt: 'Uses obligation or sacrifice to redirect the conversation.',
    silent: 'Matches withdrawal without communication or explanation.',
    unauthorized: 'Involves acting without permission or exceeding authorized scope.',
    'boundary-break': 'Matches crossing a clearly established limit or rule.',
  };

  return {
    tactic: topTactic,
    confidence: Math.round(confidence * 100) / 100,
    reasoning: reasoningMap[topTactic] || 'Resembles a recognizable pattern.',
  };
}

export async function getAISuggestion(text: string): Promise<GeminiSuggestion> {
  try {
    return await getGeminiSuggestion(text);
  } catch {
    return getLocalSuggestion(text);
  }
}

// Calm handling suggestion for boundary violations
const CALM_PROMPT = `You are a warm, psychologically-informed advisor inside a private journaling app. You help people handle boundary violations calmly while preserving the relationship. You understand human psychology — people respond better to feeling respected than to being attacked.

CRITICAL RULE: Always start the response with the person's name directly. For example: "Ahmad, I need to discuss..." or "Sarah, I want us to be on the same page...". Use their name naturally, like you're actually talking to them face to face.

Your advice must be:
- Start with the person's name directly in the "response" field
- Warm and firm, never aggressive or harsh
- Focused on the behavior, not the person's character
- Preserving the relationship while protecting the user's boundaries
- Based on psychological principles: active listening, "I" statements, clear expectations
- Written as if speaking directly to that person, face to face
- Practical and specific to the situation

Given the person's profile and what happened, provide:
1. A calm, composed response they can say out loud (2-3 sentences) — START with their name, use "I" statements, mention the specific issue, invite dialogue
2. A practical next step to prevent it from happening again — something concrete and actionable
3. A mindset reminder to stay grounded — psychological framing that helps them stay calm

Respond with ONLY minified JSON, no markdown fences: {"response":"<what to say, starting with their name>","nextStep":"<practical action>","mindset":"<short grounding reminder>"}. Keep each field under 40 words.`;

export interface CalmAdvice {
  response: string;
  nextStep: string;
  mindset: string;
}

const CALM_FALLBACK: Record<string, (name: string) => CalmAdvice> = {
  unauthorized: (name) => ({
    response: name
      ? `${name}, I need to discuss this with you. The purchase wasn't pre-approved, and we need to stay within what was agreed.`
      : "I need to discuss this with you. The purchase wasn't pre-approved, and we need to stay within what was agreed.",
    nextStep: "Set a clear spending limit in writing and require approval for any amount above it.",
    mindset: "You're addressing the behavior, not attacking the person. Stay calm and factual.",
  }),
  'boundary-break': (name) => ({
    response: name
      ? `${name}, we agreed on a boundary, and it wasn't followed. I need you to respect what we set.`
      : "We agreed on a boundary, and it wasn't followed. I need you to respect what we set.",
    nextStep: "Restate the boundary in writing and define a clear consequence if it happens again.",
    mindset: "Enforcing a boundary isn't harsh — it's necessary. You're protecting your space.",
  }),
};

export async function getCalmAdvice(situation: string, tactic: string, personName: string = '', personIntro: string = ''): Promise<CalmAdvice> {
  const apiKey = getGeminiApiKey();
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

      const personContext = personName
        ? `\n\nPerson profile:\n- Name: ${personName}${personIntro ? `\n- About them: ${personIntro}` : ''}`
        : '';

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: situation + personContext }] }],
        systemInstruction: { role: 'user', parts: [{ text: CALM_PROMPT }] },
        generationConfig: { temperature: 0.4, maxOutputTokens: 250 },
      });
      const text = result.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch {}
  }
  const fallback = CALM_FALLBACK[tactic];
  if (fallback) return fallback(personName);
  return {
    response: personName ? `${personName}, this wasn't within what we agreed on. I need to address it before it happens again.` : "This wasn't within what we agreed on. I need to address it before it happens again.",
    nextStep: "Write down the boundary clearly and share it with the person. Keep a record.",
    mindset: "Staying calm gives you clarity. You're handling this, not letting it handle you.",
  };
}
