export const areas = {
  marca: { desc: 'Todas as marcas', field: 'marca' },
  tipo: { desc: 'Todos os tipos', field: 'tipo' },
  ganhos: { desc: 'Todos os ganhos', field: 'ganhos' },
  cadeia: { desc: 'Todas as cadeias', field: 'cadeia' },
  instrumento: { desc: 'Todos os instrumentos', field: 'instrumento' },
  arquitetura: { desc: 'Todas as arquiteturas', field: 'arquiteturas' },
  licenca: { desc: 'Todas as licenças', field: 'licenca' },
};
export const unknown = 'Não informado';
const collate = new Intl.Collator('pt-BR',{ numeric:true, sensitivity:'base' });
const text = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

export function safeSource(item) {
  try {
    const u = new URL(item.url);
    return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      ((item.fonte === 'TONE3000' && u.hostname === 'www.tone3000.com' && /^\/tones\/[a-z0-9-]+\/?$/.test(u.pathname) && !u.search && !u.hash)
      || (item.fonte === 'GitHub' && u.hostname === 'github.com' && /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/releases\/tag\/[A-Za-z0-9_.-]+)?\/?$/.test(u.pathname) && !u.search && !u.hash));
  } catch { return false; }
}

export function values(item, key) {
  const field = item[areas[key].field];
  if (Array.isArray(field)) return field.length ? field : [unknown];
  return [field || unknown];
}

export function facets(items, key) {
  return [...new Set(items.flatMap((item) => values(item, key)))].sort(collate.compare);
}

export function search(items, { query = '', filters = {}, savedOnly = false, saved = new Set(), sort = 'featured' } = {}) {
  const q = text(query);
  const terms = q ? q.split(' ') : [];
  const result = items.filter((item) => {
    if (savedOnly && !saved.has(item.id)) return false;
    for (const [key, value] of Object.entries(filters)) if (value && !values(item, key).includes(value)) return false;
    const searchable = text([item.titulo, item.criador, item.nota, item.fonte, ...Object.keys(areas).flatMap((k) => values(item,k))].join(' '));
    const compact = searchable.replaceAll(' ','');
    return terms.every((term) => searchable.includes(term)) || (terms.length > 1 && compact.includes(terms.join('')));
  });
  return result.sort(sort === 'name' ? (a,b) => collate.compare(a.titulo,b.titulo)
    : sort === 'recent' ? (a,b) => b.adicionadoEm.localeCompare(a.adicionadoEm) || a.ordem - b.ordem
    : (a,b) => a.ordem - b.ordem);
}

export function validateCatalog(data) {
  if (data?.schemaVersion !== 1 || !Array.isArray(data.items) || !data.items.length ||
      !Number.isFinite(Date.parse(data.revisadoEm)) || !/^\d{4}-\d\d-\d\d$/.test(data.alteradoEm)) throw Error('Formato de catálogo inválido.');
  const ids = new Set(), urls = new Set();
  for (const item of data.items) {
    const needed = ['id','titulo','marca','tipo','cadeia','instrumento','criador','nota','adicionadoEm'];
    if (!needed.every((k) => typeof item[k] === 'string' && item[k].trim()) || !Number.isFinite(item.ordem) ||
        !['ganhos','arquiteturas'].every(k => Array.isArray(item[k]) && item[k].every(v => typeof v === 'string' && v.trim())) ||
        typeof item.licenca !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(item.adicionadoEm) ||
        !safeSource(item) || ids.has(item.id) || urls.has(item.url)) throw Error('Entrada de catálogo inválida: ' + item.id);
    ids.add(item.id); urls.add(item.url);
  }
  return data;
}
