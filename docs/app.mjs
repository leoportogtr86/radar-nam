import { areas, facets, search, validateCatalog } from './model.mjs';

const $ = (id) => document.getElementById(id);
const fieldIds = Object.keys(areas);
const storageKey = 'radar-nam-favoritos-v1';
const pageSize = 12;
let saved = new Set();
try {
  const arr = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(arr)) saved = new Set(arr.filter((v) => typeof v === 'string'));
} catch {}
let only = false;
let limit = pageSize;
let catalog = [];
const filters = () => Object.fromEntries(fieldIds.map((key) => [key, $(key).value]));
const formatter = new Intl.DateTimeFormat('pt-BR', {dateStyle:'medium',timeStyle:'short',timeZone:'America/Fortaleza'});

function save(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch {}
}

function fav(button, item) {
  const is = saved.has(item.id);
  button.setAttribute('aria-pressed', String(is));
  button.setAttribute('aria-label', (is ? 'Remover dos favoritos: ' : 'Favoritar: ') + item.titulo);
}

function tag(box, value, gain = false) {
  const chip = document.createElement('span');
  chip.className = gain ? 'tag gain' : 'tag';
  chip.textContent = value;
  box.append(chip);
}

function card(item) {
  const node = $('card').content.firstElementChild.cloneNode(true);
  node.querySelector('h2').textContent = item.titulo;
  node.querySelector('.source').textContent = item.fonte + ' · ' + item.marca;
  node.querySelector('.note').textContent = item.nota;
  const tags = node.querySelector('.tags');
  tag(tags,item.tipo);
  item.ganhos.forEach(v => tag(tags,v,true));
  tag(tags,item.cadeia);
  if (item.instrumento === 'Baixo') tag(tags,item.instrumento);
  const credit = node.querySelector('.credit');
  credit.textContent = 'por ' + item.criador + (item.licenca ? ' · ' + item.licenca : '');
  const a = node.querySelector('.origin');
  a.href = item.url;
  a.setAttribute('aria-label','Abrir ' + item.titulo + ' no ' + item.fonte + ' (nova aba)');
  const btn = node.querySelector('.bookmark');
  fav(btn,item);
  btn.addEventListener('click',() => {
    save(item.id);
    if (only) { render(); $('favorites').focus(); }
    else { fav(btn,item); updateTabs(); }
  });
  return node;
}

function updateTabs() {
  $('all').setAttribute('aria-pressed',String(!only));
  $('favorites').setAttribute('aria-pressed',String(only));
  const count = catalog.filter(item => saved.has(item.id)).length;
  $('favorites').textContent = count ? 'Favoritos (' + count + ')' : 'Favoritos';
}

function render() {
  const current = filters();
  const query = $('query').value;
  const result = search(catalog, { query, filters:current, savedOnly:only, saved, sort:$('sort').value });
  const shown = result.slice(0,limit);
  $('status').textContent = (only ? 'Favoritos · ' : '') + result.length +
    (result.length === 1 ? ' seleção' : ' seleções') +
    (shown.length < result.length ? ' · exibindo ' + shown.length : '');
  $('reset').hidden = !(query.trim() || Object.values(current).some(Boolean));
  $('more').hidden = shown.length === result.length;
  $('cards').replaceChildren(...shown.map(card));
  if (!shown.length) {
    const p = document.createElement('p');
    p.className = 'empty';
    p.textContent = only && !saved.size ? 'Favorito vazio. Marque o ícone de um card para salvar uma captura.'
      : 'Nenhuma captura combina com esses filtros. Experimente limpar ou trocar um deles.';
    $('cards').append(p);
  }
  updateTabs();
}

function change() { limit = pageSize; render(); }
$('reset').addEventListener('click',() => { $('query').value=''; for (const key of fieldIds) $(key).value=''; change(); $('query').focus(); });
$('query').addEventListener('input',change);
$('sort').addEventListener('change',change);
$('all').addEventListener('click',() => { only=false; change(); });
$('favorites').addEventListener('click',() => { only=true; change(); });
$('more').addEventListener('click',() => { limit += pageSize; render(); });
for (const k of fieldIds) $(k).addEventListener('change',change);

async function init() {
  try {
    const response = await fetch(new URL('./data/catalog.json',import.meta.url), { cache:'no-cache' });
    if (!response.ok) throw Error('Catálogo indisponível');
    const data = validateCatalog(await response.json());
    catalog = data.items;
    for (const [key, {desc}] of Object.entries(areas)) {
      $(key).replaceChildren(new Option(desc,''), ...facets(catalog,key).map(v => new Option(v,v)));
    }
    $('review').textContent = 'Última revisão: ' + formatter.format(new Date(data.revisadoEm)) +
      ' (Brasília) · ' + (data.rodada || 'Verificação editorial') + '.';
    render();
  } catch {
    $('status').textContent = 'Não deu para carregar a curadoria. Recarregue a página para tentar de novo.';
  }
}
init();
