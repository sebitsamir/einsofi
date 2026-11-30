import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

const valid = {
  name: 'Ada Lovelace',
  email: 'ada@analytical.engine',
  company: 'Analytical Engines',
  budget: '15k-50k',
  service: 'web',
  message: 'We need a realtime analytics platform built on Next.js and Express.',
};

describe('POST /api/v1/contact', () => {
  it('accepts a valid inquiry with a correlation id', async () => {
    const res = await request(app).post('/api/v1/contact').send(valid);
    expect(res.status).toBe(202);
    expect(res.body.status).toBe('accepted');
    expect(res.body.requestId).toMatch(/[0-9a-f-]{36}/);
    expect(res.headers['x-request-id']).toBe(res.body.requestId);
  });

  it('rejects an invalid email with a per-field 422', async () => {
    const res = await request(app)
      .post('/api/v1/contact')
      .send({ ...valid, email: 'not-an-email' });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_FAILED');
    expect(res.body.error.fields.email).toBeDefined();
  });

  it('silently accepts honeypot submissions', async () => {
    const res = await request(app)
      .post('/api/v1/contact')
      .send({ ...valid, website: 'http://spam.example' });
    expect(res.status).toBe(202);
    expect(res.body.status).toBe('accepted');
  });

  it('denies disallowed origins with a structured 403', async () => {
    const res = await request(app)
      .post('/api/v1/contact')
      .set('Origin', 'https://evil.example')
      .send(valid);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ORIGIN_DENIED');
  });

  it('caps request bodies at 32 KB', async () => {
    const res = await request(app)
      .post('/api/v1/contact')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ ...valid, message: 'x'.repeat(40_000) }));
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });
});

describe('unknown routes', () => {
  it('return the uniform 404 envelope', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.requestId).toBeDefined();
  });
});
