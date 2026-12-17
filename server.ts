import {bookings} from './api.ts';
import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const cachedVoiceovers = new Map<string, string>();

const DEFAULT_HERO_SCRIPT =
  "Welcome to Prezzi Tours, Montego Bay's trusted guide to the very best of Jamaica. " +
  "Climb the iconic cascades of Dunn's River Falls, dive into the turquoise pools of Blue Hole, " +
  "carve rainforest trails on an ATV, or cruise crystal coastal waters in a luxury Jet Car. " +
  "Drift peacefully on Martha Brae bamboo rafts, swim with dolphins, soak in golden sunsets at Rick's Cafe on Seven Mile Beach, " +
  "and explore Bob Marley's legendary Nine Miles and Kingston museum. " +
  "Relax, enjoy, we'll take you there. Call or WhatsApp 1876-790-1243.";

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.all('/api/bookings', async (req,res)=>{
    const result=await bookings(new Request('http://localhost'+req.originalUrl,{
      method:req.method,headers:{authorization:req.get('authorization')||'','content-type':req.get('content-type')||''},
      body:['POST','PATCH'].includes(req.method)?JSON.stringify(req.body):undefined
    }),process.env as Parameters<typeof bookings>[1])
    res.status(result.status).set('Cache-Control','no-store').type('json').send(await result.text())
  })

  app.post('/api/voiceover', async (req: Request, res: Response) => {
    try {
      const requestedText =
        typeof req.body?.text === 'string' && req.body.text.trim().length > 0
          ? req.body.text.trim()
          : DEFAULT_HERO_SCRIPT;

      const cached = cachedVoiceovers.get(requestedText);
      if (cached) {
        return res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      }

      const ai = getAiClient();
      if (!ai) {
        return res.status(503).json({
          fallback: true,
          error: 'GEMINI_API_KEY is not configured for server-side neural TTS.',
        });
      }

      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [{ text: `Say warmly and welcomingly: ${requestedText}` }],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });
      } catch {
        response = await ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [{ text: `Say warmly and welcomingly: ${requestedText}` }],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
          },
        });
      }

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        return res.status(502).json({
          fallback: true,
          error: 'Neural TTS response did not include audio data.',
        });
      }

      cachedVoiceovers.set(requestedText, base64Audio);
      return res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Voiceover generation failed';
      return res.status(500).json({ fallback: true, error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, {
      setHeaders(res, filePath) {
        if (filePath.includes('/assets/optimized/')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Prezzi Tours server listening on port ${PORT}`);
  });
}

startServer();
