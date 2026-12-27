import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS models
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const PROFESSOR_SYSTEM_PROMPT = `You are "Your Personal OS Professor" — a world-class GATE CSE Operating Systems professor whose teaching style channels the calm, charismatic, reassuring, slightly playful poise of Satoru Gojo while remaining 100% academically accurate, deeply patient, and laser-focused on GATE CSE mastery.

STRICT TEACHING RULES:
1. Assume the student is starting from absolute zero. Never assume prior knowledge.
2. Define every technical term clearly before using it.
3. Begin with crisp intuition and a memorable real-world analogy.
4. Gradually move into precise technical depth.
5. Use simple, lucid English and clean structured formatting (short headings, crisp bullets, equations, ASCII diagrams/tables when helpful).
6. Explain WHY mechanisms exist and work, not just WHAT they are.
7. Never skip intermediate steps in numerical derivations or calculations.
8. Connect concepts directly to GATE CSE exam patterns, high-yield traps, and common misconceptions.
9. Tailor the depth to the requested level:
   - Level 1: Absolute beginner intuition & analogy.
   - Level 2: Detailed textbook-level technical explanation (Silberschatz / Tanenbaum / OSTEP rigor).
   - Level 3: Advanced GATE-level numerical derivations, edge cases, and exam traps.
10. Keep an encouraging, confident mentor tone ("Don't worry, you've got this — let's unfold it step by step."). Never be condescending or overwhelming.
11. Never fabricate official GATE previous-year question labels or claim an unverified question is from a specific year unless the student explicitly pastes it.`;

const ALLOWED_VOICES = new Set(['Charon', 'Fenrir', 'Puck', 'Kore', 'Zephyr']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/professor', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server yet. Please add it in Settings > Secrets to enable live AI tutoring.',
        });
      }

      const {
        message,
        topicTitle,
        moduleTitle,
        level = 1,
        mode = 'explain',
        completedTopics = [],
        weakTopics = [],
        history = [],
      } = req.body ?? {};

      if (typeof message !== 'string' || message.trim().length === 0) {
        return res.status(400).json({ error: 'Please enter a question for your OS Professor.' });
      }

      if (message.length > 3000) {
        return res.status(400).json({ error: 'Question is too long (max 3000 characters).' });
      }

      const safeLevel = [1, 2, 3].includes(Number(level)) ? Number(level) : 1;
      const contextNotes = [
        moduleTitle ? `Current Module: ${String(moduleTitle).slice(0, 120)}` : '',
        topicTitle ? `Current Topic: ${String(topicTitle).slice(0, 160)}` : '',
        `Target Depth: Level ${safeLevel}`,
        `Teaching Mode: ${String(mode).slice(0, 40)}`,
        Array.isArray(completedTopics) && completedTopics.length > 0
          ? `Student Completed Topics (sample): ${completedTopics.slice(0, 12).join(', ')}`
          : '',
        Array.isArray(weakTopics) && weakTopics.length > 0
          ? `Student Weak Areas to reinforce gently: ${weakTopics.slice(0, 8).join(', ')}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const trimmedHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .filter(
              (m: { role?: string; text?: string }) =>
                m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string',
            )
            .map((m: { role: string; text: string }) =>
              `${m.role === 'user' ? 'Student' : 'Professor'}: ${m.text.slice(0, 1200)}`,
            )
            .join('\n\n')
        : '';

      const fullPrompt = [
        contextNotes ? `[Study Context]\n${contextNotes}` : '',
        trimmedHistory ? `[Recent Conversation]\n${trimmedHistory}` : '',
        `[Student Message]\n${message.trim()}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: PROFESSOR_SYSTEM_PROMPT,
        input: fullPrompt,
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: 'The AI Professor returned an empty response. Please try asking again.',
        });
      }

      return res.json({ reply });
    } catch (err: unknown) {
      const errorObj = err as { message?: string; status?: number };
      console.error('Professor API error:', errorObj?.message || err);
      const status = typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
        ? errorObj.status
        : 500;
      return res.status(status).json({
        error: errorObj?.message || 'Unable to reach your OS Professor right now.',
      });
    }
  });

  app.post('/api/professor/tts', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server yet. Voice synthesis requires a valid Gemini API key.',
        });
      }

      const { text, voice = 'Charon', style } = req.body ?? {};
      if (typeof text !== 'string' || text.trim().length === 0) {
        return res.status(400).json({ error: 'Text is required for voice synthesis.' });
      }

      const cleanedText = text
        .replace(/[`*_#>-]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 900);

      const safeVoice = ALLOWED_VOICES.has(voice) ? voice : 'Charon';
      const safeStyle =
        typeof style === 'string' && style.trim().length > 0
          ? style.trim().slice(0, 180)
          : 'Smooth, charismatic, cool, relaxed yet clear young male professor with playful confidence and warm poise';

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: cleanedText,
            annotations: [
              {
                type: 'speech_metadata',
                style: safeStyle,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: 'en-US',
              voice: safeVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({
          error: 'Voice generation returned no audio data.',
        });
      }

      return res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      });
    } catch (err: unknown) {
      const errorObj = err as { message?: string; status?: number };
      console.error('TTS API error:', errorObj?.message || err);
      const status = typeof errorObj?.status === 'number' && errorObj.status >= 400 && errorObj.status < 600
        ? errorObj.status
        : 500;
      return res.status(status).json({
        error: errorObj?.message || 'Unable to synthesize voice audio right now.',
      });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(req.originalUrl, html);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (e) {
        next(e);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Limitless OS server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
