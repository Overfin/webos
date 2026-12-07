// Asks which server to use, checks that it's an Overfin one, then shows that
// server's own site. Later launches open it straight away.

var KEY = 'origin';

var TEXTS = {
  en: {
    addServer: 'Add a server',
    serverAddress: 'Server address',
    addressHint: 'example.org',
    connect: 'Connect',
    errorAddress: "Enter the server's address. It must use https, but for a private network's address (as 192.168.1.10).",
    errorUnreachable: "This server can't be reached. Check the address and your connection.",
    errorNotOverfin: "This address isn't an Overfin server."
  },
  fr: {
    addServer: 'Ajouter un serveur',
    serverAddress: 'Adresse du serveur',
    addressHint: 'exemple.org',
    connect: 'Se connecter',
    errorAddress: "Saisir l'adresse du serveur. Elle doit utiliser https, sauf une adresse de réseau privé (comme 192.168.1.10).",
    errorUnreachable: 'Ce serveur est injoignable. Vérifier l\'adresse et la connexion.',
    errorNotOverfin: "Cette adresse n'est pas celle d'un serveur Overfin."
  }
};
var text = TEXTS[(navigator.language || 'en').slice(0, 2)] || TEXTS.en;

var address = document.getElementById('address');
var connect = document.getElementById('connect');
var error = document.getElementById('error');

function open(origin) {
  location.replace(origin + '/');
}

function show(message) {
  error.textContent = message;
  error.hidden = false;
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

function check() {
  var origin = originOf(address.value);
  if (!origin) {
    show(text.errorAddress);
    return;
  }
  connect.disabled = true;
  error.hidden = true;
  askInfo(origin).then(function () {
    localStorage.setItem(KEY, origin);
    open(origin);
  }, function (problem) {
    connect.disabled = false;
    show(problem);
  });
}

var saved = localStorage.getItem(KEY);
if (saved) {
  open(saved);
} else {
  document.documentElement.lang = text === TEXTS.fr ? 'fr' : 'en';
  [].forEach.call(document.querySelectorAll('[data-text]'), function (el) { el.textContent = text[el.dataset.text]; });
  address.placeholder = text.addressHint;
  connect.addEventListener('click', check);
  document.addEventListener('keydown', function (event) {
    // The remote's arrows move between the field and the button; OK in the field connects.
    if (event.key === 'ArrowDown' && document.activeElement === address) connect.focus();
    else if (event.key === 'ArrowUp' && document.activeElement === connect) address.focus();
    else if (event.key === 'Enter' && document.activeElement === address) check();
    else return;
    event.preventDefault();
  });
  document.querySelector('main').hidden = false;
  address.focus();
}
