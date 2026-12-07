// Overfin for Android's pages: the servers added (open one, add one, remove
// one), and adding one, checked to be an Overfin server. A server opens as
// its own site. With no server yet, the app opens on adding one.

var LIST = 'servers';
// Version 0.1.0 kept one server's origin.
var OLD_ORIGIN = 'origin';

var TEXTS = {
  en: {
    servers: 'Servers',
    addServer: 'Add a server',
    serverAddress: 'Server address',
    addressHint: 'example.org',
    connect: 'Connect',
    remove: 'Remove',
    cancel: 'Cancel',
    removeQuestion: 'Remove {name}?',
    removeDetails: 'This server will be removed from the app. The account itself stays.',
    errorAddress: "Enter the server's address. It must use https, but for a private network's address (as 192.168.1.10).",
    errorUnreachable: "This server can't be reached. Check the address and your connection.",
    errorNotOverfin: "This address isn't an Overfin server."
  },
  fr: {
    servers: 'Serveurs',
    addServer: 'Ajouter un serveur',
    serverAddress: 'Adresse du serveur',
    addressHint: 'exemple.org',
    connect: 'Se connecter',
    remove: 'Retirer',
    cancel: 'Annuler',
    removeQuestion: 'Retirer {name} ?',
    removeDetails: "Ce serveur sera retiré de l'application. Le compte reste intact.",
    errorAddress: "Saisir l'adresse du serveur. Elle doit utiliser https, sauf une adresse de réseau privé (comme 192.168.1.10).",
    errorUnreachable: "Ce serveur est injoignable. Vérifier l'adresse et la connexion.",
    errorNotOverfin: "Cette adresse n'est pas celle d'un serveur Overfin."
  }
};
var text = TEXTS[(navigator.language || 'en').slice(0, 2)] || TEXTS.en;

function $(id) { return document.getElementById(id); }

var serversPage = $('servers');
var connectPage = $('connect-page');
var address = $('address');
var connect = $('connect');
var dialog = $('dialog');

function load() {
  var list = localStorage.getItem(LIST);
  if (list != null) return decodeList(list);
  var old = localStorage.getItem(OLD_ORIGIN);
  return old ? [{ origin: old, name: old.replace(/^https:\/\//, '') }] : [];
}

function store(list) {
  localStorage.setItem(LIST, encodeList(list));
  localStorage.removeItem(OLD_ORIGIN);
}

/** askInfo resolves to the Overfin server's name at origin, or rejects with what's wrong. */
function askInfo(origin) {
  var controller = new AbortController();
  var timer = setTimeout(function () { controller.abort(); }, 10000);
  return fetch(origin + '/api/v1/info', { headers: { Accept: 'application/json' }, signal: controller.signal, credentials: 'omit' })
    .then(function (response) {
      if (!response.ok) throw text.errorNotOverfin;
      return response.json().catch(function () { throw text.errorNotOverfin; });
    }, function () {
      throw text.errorUnreachable;
    })
    .then(function (info) {
      if (!info || typeof info.apiVersion !== 'string' || !Array.isArray(info.features) || typeof info.name !== 'string') throw text.errorNotOverfin;
      return info.name;
    })
    .finally(function () { clearTimeout(timer); });
}

// A server with its own branding shows its logo; another, Overfin's.
function showLogo(img, origin) {
  fetch(origin + '/api/v1/branding', { headers: { Accept: 'application/json' }, credentials: 'omit' })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (branding) {
      var path = branding && branding.custom && typeof branding.logo === 'string' ? branding.logo : '';
      // Only a path on the server itself.
      if (path.charAt(0) === '/' && path.charAt(1) !== '/') img.src = origin + path;
    })
    .catch(function () {});
}

function showError(el, message) {
  el.textContent = message;
  el.hidden = !message;
}

// The pages. Adding a server is #add, so that the remote's Back returns to
// the servers.

function showServers() {
  var rows = $('rows');
  rows.textContent = '';
  load().forEach(function (entry) {
    var row = $('row').content.firstElementChild.cloneNode(true);
    translate(row);
    row.querySelector('.name').textContent = entry.name;
    row.querySelector('.address').textContent = entry.origin.replace(/^https:\/\//, '');
    showLogo(row.querySelector('.logo'), entry.origin);
    var open = row.querySelector('.open');
    open.addEventListener('click', function () { openServer(entry, open); });
    row.querySelector('.remove').addEventListener('click', function () { confirmRemove(entry); });
    rows.appendChild(row);
  });
  showError($('servers-error'), '');
  connectPage.hidden = true;
  serversPage.hidden = false;
  focusFirst(serversPage);
}

function showConnect() {
  serversPage.hidden = true;
  connectPage.hidden = false;
  showError($('error'), '');
  address.focus();
}

function render() {
  if (location.hash === '#remove' && removing) {
    dialog.hidden = false;
    $('dialog-cancel').focus();
    return;
  }
  removing = null;
  dialog.hidden = true;
  if (location.hash === '#add' || load().length === 0) showConnect();
  else showServers();
}

// While a check runs, its button looks off but stays enabled: a TV takes the
// focus off a disabled button, and the remote then reaches nothing.
var checking = false;

function busy(button, on) {
  checking = on;
  button.classList.toggle('busy', on);
  if (on) button.setAttribute('aria-disabled', 'true');
  else button.removeAttribute('aria-disabled');
}

/** openServer shows the server's site, unless it can't be reached. */
function openServer(entry, button) {
  if (checking) return;
  busy(button, true);
  showError($('servers-error'), '');
  askInfo(entry.origin).then(function () {
    location.replace(entry.origin + '/');
  }, function (problem) {
    busy(button, false);
    if (problem === text.errorUnreachable) showError($('servers-error'), problem);
    else location.replace(entry.origin + '/');
  });
}

function check() {
  if (checking) return;
  var origin = originOf(address.value);
  if (!origin) {
    showError($('error'), text.errorAddress);
    return;
  }
  busy(connect, true);
  showError($('error'), '');
  askInfo(origin).then(function (name) {
    store(added(load(), { origin: origin, name: name }));
    location.replace(origin + '/');
  }, function (problem) {
    busy(connect, false);
    showError($('error'), problem);
  });
}

// Removing a server, asked first. The dialog is #remove, so that Back
// closes it.
var removing = null;

function confirmRemove(entry) {
  removing = entry;
  $('dialog-title').textContent = text.removeQuestion.replace('{name}', entry.name);
  location.hash = 'remove';
}

function closeDialog() {
  if (location.hash === '#remove') history.back();
}

$('dialog-cancel').addEventListener('click', closeDialog);
$('dialog-remove').addEventListener('click', function () {
  if (removing) store(removed(load(), removing.origin));
  closeDialog();
});

// The remote: Up and Down move between what can be used, in the page's
// order (in the dialog, Left and Right too); OK in the field connects.
function usable(scope) {
  return [].filter.call(scope.querySelectorAll('button, input'), function (el) { return el.offsetParent !== null; });
}

function focusFirst(scope) {
  var first = usable(scope)[0];
  if (first) first.focus();
}

document.addEventListener('keydown', function (event) {
  var scope = dialog.hidden ? document.querySelector('.column') : dialog;
  var items = usable(scope);
  var at = items.indexOf(document.activeElement);
  var step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!dialog.hidden && !step) step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
  if (step) {
    var next = at < 0 ? items[0] : items[at + step];
    if (next) next.focus();
  } else if (event.key === 'Enter' && document.activeElement === address) {
    check();
  } else {
    return;
  }
  event.preventDefault();
});

function translate(root) {
  [].forEach.call(root.querySelectorAll('[data-text]'), function (el) { el.textContent = text[el.dataset.text]; });
}

document.documentElement.lang = text === TEXTS.fr ? 'fr' : 'en';
translate(document);
address.placeholder = text.addressHint;
$('add').addEventListener('click', function () { location.hash = 'add'; });
connect.addEventListener('click', check);
window.addEventListener('hashchange', render);
render();
