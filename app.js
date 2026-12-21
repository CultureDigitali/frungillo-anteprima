'use strict';

const $ = (selector) => document.querySelector(selector);
const nav = $('#nav');
const menu = $('.menu');
const brief = $('#brief');
const search = $('#catalog-search');
const controls = $('.catalog-controls');
const count = $('.catalog-count');
const empty = $('.catalog-empty');
const filters = [...document.querySelectorAll('.catalog-filter')];
let category = 'all';

function closeNav() {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
});
nav.addEventListener('click', closeNav);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeNav();
    menu.focus();
  }
});

const normalize = (value) => value.toLocaleLowerCase('it')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, ' ');
const cards = [...document.querySelectorAll('.catalog-card')].map((element) => ({
  element,
  category: element.dataset.family,
  text: normalize([
    element.querySelector('h3').textContent,
    element.querySelector('.catalog-label').textContent,
    element.querySelector('.catalog-summary').textContent,
    element.dataset.terms
  ].join(' '))
}));

function renderCatalog() {
  const tokens = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let visible = 0;
  cards.forEach((card) => {
    const matches = (category === 'all' || card.category === category)
      && tokens.every((token) => card.text.includes(token));
    card.element.hidden = !matches;
    if (matches) visible++;
  });
  filters.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category));
  });
  empty.hidden = visible !== 0;
  count.textContent = visible === 1 ? '1 voce visualizzata' : visible + ' voci visualizzate';
}

function selectCategory(value, resetSearch = false) {
  category = value;
  if (resetSearch) search.value = '';
  renderCatalog();
}

filters.forEach((button) => button.addEventListener('click', () => selectCategory(button.dataset.filter)));
search.addEventListener('input', renderCatalog);
$('.catalog-reset').addEventListener('click', () => {
  selectCategory('all', true);
  search.focus();
});

document.querySelectorAll('[data-catalog-category]').forEach((link) => {
  link.addEventListener('click', () => selectCategory(link.dataset.catalogCategory, true));
});

function revealCard(slug, focus = false) {
  const card = document.getElementById('voce-' + slug);
  if (!card || !card.classList.contains('catalog-card')) return;
  if (card.hidden) selectCategory('all', true);
  const details = card.querySelector('details');
  details.open = true;
  if (focus) details.querySelector('summary').focus();
}

document.querySelectorAll('[data-feature]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button > 0) return;
    event.preventDefault();
    const slug = link.dataset.feature;
    if (location.hash !== '#voce-' + slug) history.pushState(null, '', '#voce-' + slug);
    revealCard(slug, true);
    document.getElementById('voce-' + slug).scrollIntoView();
  });
});
function revealHash() {
  if (location.hash.startsWith('#voce-')) revealCard(location.hash.slice(6));
}
window.addEventListener('hashchange', revealHash);

document.querySelectorAll('.catalog-brief').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    $('#tipo').value = link.dataset.kind;
    const field = $('#oggetto');
    field.value = link.dataset.object;
    field.setCustomValidity('');
    $('#status').textContent = '';
    $('#richieste').scrollIntoView();
    field.focus({ preventScroll: true });
  });
});

brief.addEventListener('submit', (event) => {
  event.preventDefault();
  const field = $('#oggetto');
  const object = field.value.trim();
  if (!object) {
    field.setCustomValidity('Indica il nome o la tipologia dell’arredo.');
    field.reportValidity();
    return;
  }
  const contents = [
    'FRUNGILLO | Scheda del progetto', '',
    'Tipo di richiesta: ' + $('#tipo').value,
    'Oggetto: ' + object,
    'Note e misure: ' + ($('#note').value.trim() || 'Non indicate'), '',
    'Da accompagnare, se disponibili, con una fotografia d’insieme e una di dettaglio.',
    'Scheda preparata sul dispositivo. Nessun dato trasmesso.'
  ].join('\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', contents], { type: 'text/plain;charset=utf-8' }));
  const download = document.createElement('a');
  download.href = url;
  download.download = 'Frungillo-scheda-progetto.txt';
  document.body.append(download);
  download.click();
  download.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
  $('#status').textContent = 'Scheda pronta per il download. Nessun dato è stato inviato.';
});
$('#oggetto').addEventListener('input', (event) => event.target.setCustomValidity(''));

brief.querySelector('fieldset').disabled = false;
document.documentElement.classList.add('js');
controls.hidden = false;
count.hidden = false;
renderCatalog();
revealHash();
