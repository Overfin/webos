// The servers someone added, kept on this TV only: the same list, stored the
// same way, as Overfin for Android's ServerList.

/** added puts a server in the list, or updates its name. */
function added(list, entry) {
  var known = list.some(function (e) { return e.origin === entry.origin; });
  return known ? list.map(function (e) { return e.origin === entry.origin ? entry : e; }) : list.concat([entry]);
}

function removed(list, origin) {
  return list.filter(function (e) { return e.origin !== origin; });
}

function encodeList(list) {
  return JSON.stringify({ servers: list.map(function (e) { return { origin: e.origin, name: e.name }; }) });
}

/** decodeList reads what encodeList wrote; anything else is an empty list. */
function decodeList(text) {
  if (text == null) return [];
  try {
    var servers = JSON.parse(text).servers;
    if (!Array.isArray(servers)) return [];
    var list = servers.map(function (s) {
      if (!s || typeof s.origin !== 'string' || typeof s.name !== 'string') throw new Error('not a server');
      return { origin: s.origin, name: s.name };
    });
    return list;
  } catch (e) {
    return [];
  }
}

if (typeof module !== 'undefined') module.exports = { added: added, removed: removed, encodeList: encodeList, decodeList: decodeList };
