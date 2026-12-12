# Radar NAM

[Abra o Radar NAM no GitHub Pages](https://leoportogtr86.github.io/radar-nam/).

Um índice editorial independente de **links** para capturas Neural Amp Modeler. Busque por marca, modelo ou timbre; combine filtros de equipamento, ganho, cadeia, instrumento, arquitetura e licença. Favoritos ficam no navegador. Não é afiliado ao TONE3000.

## Como usar

- **Direta / sem caixa:** para linha ou fones, experimente com um IR de caixa separado.
- **Amp + caixa:** comece sem outro IR; a caixa já está na cadeia.
- **Pré/pedal:** combina com outros blocos; não trate como um rig completo.
- **Não informado:** indica que a curadoria não confirmou aquela informação, não que o equipamento não ofereça o recurso.
- Antes de baixar, confirme arquitetura e licença na fonte. Nem todo loader aceita os mesmos modelos. As classificações de ganho são editoriais, não medições.
- Cada card leva à página original. O Radar não usa a API do TONE3000, não incorpora player, não espelha catálogo e não serve `.nam`, IRs, áudio, imagens ou descrições copiadas. Nada é baixado automaticamente. [Termos do TONE3000](https://www.tone3000.com/terms) · [Termos da API](https://www.tone3000.com/api/terms).

## Curadoria e código

`docs/data/catalog.json` guarda somente apontadores, créditos e anotações próprias. A revisão procura seleções que acrescentem diversidade ou resolvam uma necessidade real, não tenta inventariar toda a plataforma. Metadados incertos ficam em branco. Se um original sumir ou mudar, corrija a referência, não reposte o arquivo.

`model.mjs` valida links, filtros e pesquisa; `app.mjs` cuida da interface e dos favoritos. Sem backend, chave ou dependências de produção.

```bash
node --test tests/*.test.mjs
python3 -m http.server 8000 -d docs
```
