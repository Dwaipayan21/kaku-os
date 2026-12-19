import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import handler from './roast.js';
import {
  validatePayload,
  sanitizeRoast,
  generateRoast,
} from './_lib/roast-core.js';

function createMockRes() {
  const headers = {};
  return {
    statusCode: 200,
    headers,
    body: null,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
  };
}

describe('POST /api/roast handler', () => {
  it('rejects non-POST methods with 405', async () => {
    const req = { method: 'GET', headers: {} };
    const res = createMockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 405);
    assert.deepEqual(res.body, { error: 'method_not_allowed' });
  });

  it('rejects non-JSON content-type with 415', async () => {
    const req = { method: 'POST', headers: { 'content-type': 'text/plain' } };
    const res = createMockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 415);
    assert.deepEqual(res.body, { error: 'unsupported_media_type' });
  });

  it('rejects malformed JSON string body with 400', async () => {
    const req = {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{invalid-json',
    };
    const res = createMockRes();
    await handler(req, res);
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { error: 'bad_request' });
  });
});

describe('validatePayload', () => {
  it('rejects empty or whitespace-only text', () => {
    assert.equal(validatePayload({ text: '' }).ok, false);
    assert.equal(validatePayload({ text: '   \n\t  ' }).ok, false);
    assert.equal(validatePayload({ text: 123 }).ok, false);
  });

  it('truncates oversized text to the last 300 chars', () => {
    const longText = 'A'.repeat(250) + 'B'.repeat(150);
    const result = validatePayload({ text: longText });
    assert.equal(result.ok, true);
    assert.equal(result.text.length, 300);
    assert.equal(result.text.endsWith('B'.repeat(150)), true);
  });

  it('validates recent array constraints', () => {
    assert.equal(validatePayload({ text: 'hi', recent: ['a', 'b', 'c', 'd'] }).ok, false);
    assert.equal(validatePayload({ text: 'hi', recent: ['x'.repeat(161)] }).ok, false);
    assert.equal(validatePayload({ text: 'hi', recent: [123] }).ok, false);
    assert.equal(validatePayload({ text: 'hi', recent: ['one', 'two'] }).ok, true);
  });
});

describe('sanitizeRoast', () => {
  it('strips quotes, prefixes, extra sentences, and caps length', () => {
    const raw = '  Roast: "That to-do list has strong main-character delusion. Also do laundry."  ';
    const cleaned = sanitizeRoast(raw);
    assert.equal(cleaned, 'That to-do list has strong main-character delusion.');
  });

  it('returns null for SKIP', () => {
    assert.equal(sanitizeRoast('SKIP'), null);
    assert.equal(sanitizeRoast('skip.'), null);
    assert.equal(sanitizeRoast('   '), null);
  });
});

describe('generateRoast with mocked fetch', () => {
  const fakeKey = 'AIzaSyFakeSecretKey1234567890';

  it('returns roast: null when safety blocked via promptFeedback', async () => {
    const res = await generateRoast({
      text: 'test line',
      apiKey: fakeKey,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({ promptFeedback: { blockReason: 'SAFETY' } }),
      }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { roast: null });
  });

  it('returns roast: null when finishReason is SAFETY', async () => {
    const res = await generateRoast({
      text: 'test line',
      apiKey: fakeKey,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ finishReason: 'SAFETY', content: { parts: [{ text: 'blocked' }] } }],
        }),
      }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { roast: null });
  });

  it('returns roast: null when model outputs SKIP', async () => {
    const res = await generateRoast({
      text: 'I feel awful today',
      apiKey: fakeKey,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'SKIP' }] } }],
        }),
      }),
    });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { roast: null });
  });

  it('maps upstream 429, 500, and AbortError timeout to generic errors without leaking key', async () => {
    const r429 = await generateRoast({
      text: 'hello',
      apiKey: fakeKey,
      fetchImpl: async () => ({ ok: false, status: 429 }),
    });
    assert.equal(r429.status, 429);
    assert.deepEqual(r429.body, { error: 'rate_limited' });
    assert.equal(JSON.stringify(r429).includes(fakeKey), false);

    const r500 = await generateRoast({
      text: 'hello',
      apiKey: fakeKey,
      fetchImpl: async () => ({ ok: false, status: 500 }),
    });
    assert.equal(r500.status, 502);
    assert.deepEqual(r500.body, { error: 'upstream_error' });
    assert.equal(JSON.stringify(r500).includes(fakeKey), false);

    const rTimeout = await generateRoast({
      text: 'hello',
      apiKey: fakeKey,
      fetchImpl: async () => {
        const err = new Error('The operation was aborted');
        err.name = 'AbortError';
        throw err;
      },
    });
    assert.equal(rTimeout.status, 504);
    assert.deepEqual(rTimeout.body, { error: 'gateway_timeout' });
    assert.equal(JSON.stringify(rTimeout).includes(fakeKey), false);
  });
});
