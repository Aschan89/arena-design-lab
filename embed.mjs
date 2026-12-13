// Run after updating either manifest to make index.html work offline via file://.
import { readFileSync, writeFileSync } from 'node:fs';
const load = name => readFileSync(new URL(name,import.meta.url), 'utf8');
const concepts = ['a.json','b.json'].flatMap(file=>JSON.parse(load(file)));
for (const item of concepts) for (const device of ['desktop','mobile']) {
  if (!item[device] || !readFileSync(new URL(item[device],import.meta.url)).length) throw Error('Missing asset: '+item.title);
}
if (concepts.length!==10 || new Set(concepts.map(item=>String(item.id))).size!==10) throw Error('Expected 10 different concepts');
const data = JSON.stringify(concepts).replaceAll('<','\\u003c');
const slot = /(<script type="application\/json" id="offline">)[\s\S]*?(<\/script>)/;
if (!slot.test(load('index.html'))) throw Error('Missing offline data slot');
writeFileSync(new URL('index.html',import.meta.url),load('index.html').replace(slot,(_,start,end)=>start+data+end));
console.log('Embedded 10 concepts for offline viewing.');
