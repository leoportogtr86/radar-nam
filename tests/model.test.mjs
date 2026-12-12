import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {facets, search, validateCatalog} from '../docs/model.mjs';
const data=JSON.parse(await readFile(new URL('../docs/data/catalog.json',import.meta.url),'utf8'));
test('catálogo válido, URLs canônicas e sem duplicatas',()=>{
  assert.equal(validateCatalog(data),data);
  assert.throws(()=>validateCatalog({...data,items:[...data.items,data.items[0]]}));
  assert.throws(()=>validateCatalog({...data,items:[{...data.items[0],url:'https://tone3000.com.invalid/tones/x'}]}));
});
test('encontra JCM-800 e combina marca, ganho e cadeia',()=>{
  assert.equal(search(data.items,{query:'JCM-800'})[0].marca,'Marshall');
  const r=search(data.items,{filters:{marca:'Soldano',ganhos:'Alto',cadeia:'Amp + caixa'}});
  assert.equal(r.length,1);
  assert.equal(r[0].marca,'Soldano');
});
test('separa baixo e DI e preserva informação desconhecida',()=>{
  assert.ok(facets(data.items,'arquitetura').includes('Não informado'));
  assert.ok(search(data.items,{filters:{instrumento:'Baixo'}}).every(i=>i.instrumento==='Baixo'));
  assert.equal(search(data.items,{filters:{marca:'Fender',cadeia:'Direta / sem caixa'}}).length,0);
});
test('favoritos e filtros funcionam juntos',()=>{
  const saved=new Set([data.items[0].id]);
  assert.deepEqual(search(data.items,{saved,savedOnly:true}),[data.items[0]]);
  assert.equal(search(data.items,{saved,savedOnly:true,filters:{marca:'Vox'}}).length,0);
});
