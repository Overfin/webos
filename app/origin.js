// What's said of a server's address: the same rules as Overfin for Android.

/**
 * privateAddress tells whether host is an IP address of a private network, written as such: 10/8,
 * 172.16/12, 192.168/16, 100.64/10 (the shared range VPNs use), unique-local IPv6 (fc00::/7), and the
 * machine's own (127/8, ::1).
 * A name is never one: what it stands for can't be checked here, nor stays the same.
 */
function privateAddress(host) {
  var m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (m) {
    var b = m.slice(1).map(Number);
    if (b.some(function (n) { return n > 255; })) return false;
    return b[0] === 10 || (b[0] === 172 && b[1] >= 16 && b[1] <= 31) || (b[0] === 192 && b[1] === 168) ||
      (b[0] === 100 && b[1] >= 64 && b[1] <= 127) || b[0] === 127;
  }
  // An IPv6 literal, as URL writes it: [fd00::1].
  var v6 = /^\[([0-9a-f:.]+)\]$/.exec(host);
  if (!v6) return false;
  // ::1 however written: nothing but zeros before its last 1.
  if (/^[0:]*:0*1$/.test(v6[1])) return true;
  var first = v6[1].split(':')[0];
  return first !== '' && (parseInt(first, 16) & 0xfe00) === 0xfc00;
}

/**
 * originOf turns what someone typed into an origin, null when it can't be one: https, or plain
 * http for a private address written as such (a server's gateway on the LAN, which has no
 * HTTPS). Typed without a scheme, a private address is taken as http, anything else as https.
 */
function originOf(typed) {
  var text = String(typed).trim();
  if (text === '') return null;
  var hasScheme = text.indexOf('://') >= 0;
  var url;
  try {
    url = new URL(hasScheme ? text : 'https://' + text);
  } catch (e) {
    return null;
  }
  var host = url.hostname.toLowerCase();
  // URL takes port 0; it's no port.
  if (host === '' || url.port === '0') return null;
  var scheme;
  if (url.protocol === 'https:') scheme = hasScheme || !privateAddress(host) ? 'https' : 'http';
  else if (url.protocol === 'http:' && privateAddress(host)) scheme = 'http';
  else return null;
  return scheme + '://' + host + (url.port ? ':' + url.port : '');
}

if (typeof module !== 'undefined') module.exports = { originOf: originOf, privateAddress: privateAddress };
