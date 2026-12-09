// The address rules, with the same cases as Overfin for Android's ServerTest.
const test = require('node:test');
const assert = require('node:assert');
const { originOf } = require('../app/origin.js');

test('what people type becomes an origin', () => {
  assert.strictEqual(originOf(' Example.org '), 'https://example.org');
  assert.strictEqual(originOf('https://example.org/title/m1'), 'https://example.org');
  assert.strictEqual(originOf('example.org:8443'), 'https://example.org:8443');
  assert.strictEqual(originOf('https://someone@example.org/'), 'https://example.org');
});

test('plain http only for a private address', () => {
  assert.strictEqual(originOf('192.168.1.10'), 'http://192.168.1.10');
  assert.strictEqual(originOf('http://10.1.2.3:8090/films'), 'http://10.1.2.3:8090');
  assert.strictEqual(originOf('http://172.20.1.1'), 'http://172.20.1.1');
  assert.strictEqual(originOf('100.100.1.2'), 'http://100.100.1.2');
  assert.strictEqual(originOf('http://[fd12::1]:8080'), 'http://[fd12::1]:8080');
  assert.strictEqual(originOf('[fd12::1]'), 'http://[fd12::1]');
  assert.strictEqual(originOf('[2001:db8::1]'), 'https://[2001:db8::1]');
  assert.strictEqual(originOf('https://192.168.1.10'), 'https://192.168.1.10');
  assert.strictEqual(originOf('127.0.0.1:8080'), 'http://127.0.0.1:8080');
  assert.strictEqual(originOf('http://127.1.2.3'), 'http://127.1.2.3');
  assert.strictEqual(originOf('http://[::1]:8080'), 'http://[::1]:8080');
  assert.strictEqual(originOf('[0:0:0:0:0:0:0:1]'), 'http://[::1]');
  assert.strictEqual(originOf('8.8.8.8'), 'https://8.8.8.8');
  for (const no of ['http://8.8.8.8', 'http://172.32.0.1', 'http://100.128.0.1', 'http://192.168.1.300',
    'http://localhost', 'http://[::2]', 'http://[1::]', 'http://[2001:db8::1]', 'http://media.home.arpa', 'http://10.0.0.1.example.org']) {
    assert.strictEqual(originOf(no), null, no);
  }
});

test('only https addresses are accepted', () => {
  for (const no of ['', 'http://example.org', 'ftp://example.org', 'exa mple.org', 'example.org:99999', 'example.org:0']) {
    assert.strictEqual(originOf(no), null, no);
  }
});
