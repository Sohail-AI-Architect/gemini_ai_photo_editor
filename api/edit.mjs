import { GoogleGenAI, Modality } from '@google/genai';

const imageType = /^image\/(png|jpeg|webp)$/;
const limit = 4_200_000;
let resetAt = 0;
let count = 0;

export function validRequest(body) {
  return typeof body?.prompt === 'string' && body.prompt.trim().length > 0
    && body.prompt.length <= 1000 && typeof body.mimeType === 'string'
    && imageType.test(body.mimeType) && typeof body.data === 'string'
    && body.data.length > 0 && body.data.length <= limit
    && /^[a-zA-Z0-9+/]+={0,2}$/.test(body.data);
}

export default async function edit(req, res) {
  function reply(status, payload) {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(payload));
  }
  if (req.method !== 'POST') return reply(405, {});
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') return reply(415, {});
  let body = req.body;
  try {
    if (!body) {
      let raw = '';
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > limit + 8192) return reply(413, {});
      }
      body = JSON.parse(raw);
    }
    if (!validRequest(body)) return reply(400, {});
  } catch {
    return reply(400, {});
  }
  if (!process.env.GEMINI_API_KEY) return reply(503, {});
  if (Date.now() >= resetAt) {
    resetAt = Date.now() + 60000;
    count = 0;
  }
  if (++count > 6) return reply(429, {});
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [
        { inlineData: { data: body.data, mimeType: body.mimeType } },
        { text: body.prompt }
      ] },
      config: { responseModalities: [Modality.IMAGE] }
    });
    const image = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData;
    if (image?.data && imageType.test(image.mimeType)) {
      return reply(200, { image: 'data:' + image.mimeType + ';base64,' + image.data });
    }
  } catch {
    // Do not forward provider diagnostics to browsers.
  }
  return reply(502, {});
}
