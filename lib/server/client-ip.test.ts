import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveClientIp } from './client-ip';

function makeRequest(headers: Record<string, string> = {}) {
  return new Request('https://fb08.netlify.app/api/test', { headers });
}

test('resolveClientIp trusts x-nf-client-connection-ip on Netlify runtime when NETLIFY is unset', () => {
  const req = makeRequest({
    'x-nf-client-connection-ip': '203.0.113.10',
    'x-forwarded-for': '198.51.100.1',
  });
  assert.equal(resolveClientIp(req, { SITE_ID: 'site-1', URL: 'https://fb08.netlify.app' }), '203.0.113.10');
});

test('resolveClientIp trusts x-nf-client-connection-ip when NETLIFY=true', () => {
  const req = makeRequest({
    'x-nf-client-connection-ip': '203.0.113.12',
  });
  assert.equal(resolveClientIp(req, { NETLIFY: 'true' }), '203.0.113.12');
});

test('resolveClientIp falls back to first x-forwarded-for entry on Netlify when x-nf-client-connection-ip is absent', () => {
  const req = makeRequest({
    'x-forwarded-for': '203.0.113.11, 10.0.0.1',
  });
  assert.equal(resolveClientIp(req, { SITE_ID: 'site-1', URL: 'https://fb08.netlify.app' }), '203.0.113.11');
});

test('resolveClientIp returns unknown on Netlify when IP headers are missing', () => {
  const req = makeRequest();
  assert.equal(resolveClientIp(req, { SITE_ID: 'site-1', URL: 'https://fb08.netlify.app' }), 'unknown');
});

test('resolveClientIp uses first x-forwarded-for entry on Vercel', () => {
  const req = makeRequest({
    'x-forwarded-for': '198.51.100.5, 10.0.0.2',
  });
  assert.equal(resolveClientIp(req, { VERCEL: '1' }), '198.51.100.5');
});

test('resolveClientIp ignores spoofed IP headers in local/untrusted environments', () => {
  const req = makeRequest({
    'x-nf-client-connection-ip': '203.0.113.10',
    'x-forwarded-for': '198.51.100.1',
  });
  assert.equal(resolveClientIp(req, {}), 'local');
});
