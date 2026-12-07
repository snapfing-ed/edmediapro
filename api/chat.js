// api/chat.js
import { resumeContext } from '../src/data/resume-context.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured in environment variables.'
    });
  }

  try {
    const { message, history = [] } = req.body || {};
    const cleanMessage = String(message || '').trim();

    if (!cleanMessage) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    if (cleanMessage.length > 500) {
      return res.status(400).json({ error: 'Message exceeds 500 character limit.' });
    }

    // Format recent conversation turns for Gemini generateContent
    const contents = [
      ...history.slice(-4).map((turn) => ({
        role: turn.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(turn.text || '').slice(0, 500) }]
      })),
      {
        role: 'user',
        parts: [{ text: cleanMessage }]
      }
    ];

    const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';

    let upstream;
    for (let attempt = 0; attempt < 2; attempt++) {
      upstream = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: resumeContext }]
        },
        contents,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1000
        }
      })
    });

      if (upstream.status !== 429 && upstream.status !== 503) break;
      if (attempt === 0) await new Promise((r) => setTimeout(r, 1200));
    }

    const data = await upstream.json();

    if (!upstream.ok) {
      const msg = data?.error?.message || 'Upstream Gemini API error.';
      return res.status(upstream.status).json({ error: msg });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'I could not generate a response right now. Please contact ED MEDIA PRO directly at edmediapro07@gmail.com or WhatsApp +260 775 948 814.';

    return res.status(200).json({ reply });
  } catch (err) {
    console.error('Chat API error:', err);
    return res.status(500).json({ error: 'Internal server error processing chat request.' });
  }
}
