/* global process */
import {
  checkRateLimit,
  generateRoast,
  isOriginAllowed,
  validatePayload,
} from './_lib/roast-core.js';

export default async function handler(req, res) {
  const origin = req.headers?.origin;
  const host = req.headers?.host;

  if (!isOriginAllowed(origin, host)) {
    return res.status(403).json({ error: 'forbidden' });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const contentType = req.headers?.['content-type'] || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return res.status(415).json({ error: 'unsupported_media_type' });
  }

  const forwarded = req.headers?.['x-forwarded-for'];
  const clientIp = typeof forwarded === 'string'
    ? forwarded.split(',')[0].trim()
    : req.socket?.remoteAddress;

  if (!checkRateLimit(clientIp)) {
    res.setHeader('Retry-After', '20');
    return res.status(429).json({ error: 'rate_limited' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'bad_request' });
    }
  }

  const validation = validatePayload(body);
  if (!validation.ok) {
    return res.status(400).json({ error: 'bad_request' });
  }

  const result = await generateRoast({
    text: validation.text,
    recent: validation.recent,
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_MODEL || undefined,
  });

  if (result.status === 429) {
    res.setHeader('Retry-After', '20');
  }

  return res.status(result.status).json(result.body);
}
