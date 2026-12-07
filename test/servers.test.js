// The list of servers, with the same cases as Overfin for Android's ServerListTest.
const test = require('node:test');
const assert = require('node:assert');
const { added, removed, encodeList, decodeList } = require('../app/servers.js');

const a = { origin: 'https://a.test', name: 'A' };
const b = { origin: 'https://b.test', name: 'B' };

test('adding keeps the others', () => {
  assert.deepStrictEqual(added(added([], a), b), [a, b]);
});

test('adding again only updates the name', () => {
  assert.deepStrictEqual(added(added(added([], a), b), { origin: a.origin, name: 'New' }), [{ origin: a.origin, name: 'New' }, b]);
});

test('removing keeps the others', () => {
  assert.deepStrictEqual(removed(added(added([], a), b), b.origin), [a]);
});

test('it survives being stored', () => {
  const list = added(added([], a), b);
  assert.deepStrictEqual(decodeList(encodeList(list)), list);
  assert.deepStrictEqual(decodeList(encodeList([])), []);
});

test("what it can't read is an empty list", () => {
  assert.deepStrictEqual(decodeList(null), []);
  assert.deepStrictEqual(decodeList('not json'), []);
  assert.deepStrictEqual(decodeList('{"servers":[{"origin":1}]}'), []);
});

test("an older app's last used is ignored", () => {
  assert.deepStrictEqual(decodeList('{"servers":[{"origin":"https://a.test","name":"A"}],"last":"https://a.test"}'), [a]);
});
