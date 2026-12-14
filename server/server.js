import express from 'express';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const TACTICS = [
  { id: 'gaslighting', name: 'Gaslighting', tell: 'Attacks your memory, not the facts' },
  { id: 'goalposts', name: 'Moving Goalposts', tell: 'New condition appears after you meet the old one' },
  { id: 'lovebomb', name: 'Love-Bombing / Withdrawal', tell: 'Intensity arrives too fast, disappears without cause' },
  { id: 'bandwagon', name: 'Bandwagon Pressure', tell: 'Vague, unnamed "everyone"' },
  { id: 'toneshift', name: 'Aggressive Tone Shift', tell: 'Reaction bigger than the issue' },
  { id: 'guilt', name: 'Guilt-Tripping', tell: 'Skips your point, goes to what you owe them' },
  { id: 'silent', name: 'Silent Treatment', tell: 'Withdrawal with no signal or explanation' },
  { id: 'unauthorized', name: 'Unauthorized Actions', tell: 'Acts without permission, spending money or making decisions outside their authority' },
  { id: 'boundary-break', name: 'Boundary Violation', tell: 'Crosses established limits or rules set upfront' },
  { id: 'unsure', name: 'Not sure / No clear match', tell: "Doesn't clearly match any pattern, or reads as a normal one-off moment" },
];

app.post('/api/ai-suggest', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Text is required' });
    }

    const tacticDescriptions = TACTICS.map(t => 
      `- ${t.id}: ${t.name} (${t.tell})`
    ).join('\n');

    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const result = await model.generateContent({
      contents: [{
        role: 'user',
        parts: [{ text }],
      }],
      systemInstruction: {
        parts: [{
          text: `You are a careful pattern-recognition assistant inside a private, personal journaling app about relationship dynamics. Given a first-person description of a single interaction, decide which of these tactics it most resembles, if any: ${tacticDescriptions} or unsure (doesn't clearly match any, or reads as a normal one-off moment). Respond with ONLY minified JSON, no markdown fences, no preamble: {"tactic":"<one id>","confidence":<0 to 1 float>,"reasoning":"<one short plain sentence>"}. Never claim certainty about another real person's character or intentions — describe only how the described interaction resembles a pattern.`
        }],
      },
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 200,
      },
    });

    const responseText = result.response.text();

    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const result_json = JSON.parse(jsonMatch[0]);
    res.json(result_json);
  } catch (error) {
    console.error('AI suggestion error:', error);
    res.status(500).json({ error: 'Failed to get AI suggestion' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
