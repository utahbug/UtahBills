import {splitCatalog} from './catalog-sessions.mjs';
import {encodeCatalog,decodeCatalog} from '../catalog-transport.js';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import './validate.mjs';
import {build,transform} from 'esbuild';
import {mkdir,copyFile,cp,rm,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['tests/vote_data.py'],{stdio:'inherit'});
const project=process.cwd(),output=path.resolve(project,'dist');
if(output!==path.join(project,'dist')||path.dirname(output)!==project)throw Error('Unsafe output directory');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
await build({entryPoints:['app.js'],bundle:true,format:'esm',outfile:'dist/app.js',minify:true});
await copyFile('index.html','dist/index.html');
await writeFile('dist/styles.css',(await transform((await readFile('styles.css','utf8'))+'\n'+(await readFile('phone-navigation.css','utf8')),{loader:'css',minifyWhitespace:true})).code);
await cp('data','dist/data',{recursive:true});
const examples=JSON.parse(await readFile('data/bills.json','utf8'));
await mkdir('dist/data/examples',{recursive:true});
for(const b of examples)await writeFile('dist/data/examples/'+b.billNumber+'.json',JSON.stringify(b));
await writeFile('dist/data/examples-ui.json',JSON.stringify(examples.map(b=>Object.fromEntries(['billNumber','summary','summaryVersion','extra','topic','status'].map(k=>[k,b[k]])))));
const calendar=JSON.parse(await readFile('data/calendar.json','utf8'));
const {agendas,historicalAgendas=[],...calendarView}=calendar;
calendarView.events=calendar.events.map(e=>{const history=historicalAgendas.filter(h=>h.eventID===e.id).map(h=>({url:h.agendaSource.url,retrievedAt:h.agendaSource.retrievedAt,sha256:h.agendaSource.sha256,bills:h.agendaSource.bills}));return history.length?{...e,historicalAgendas:history}:e});
calendarView.sources=calendar.sources.map(({body,...source})=>source);
await writeFile('dist/data/calendar-ui.json',JSON.stringify(calendarView));
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['scripts/catalog_model.py','--build'],{stdio:'inherit'});
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['scripts/foundation_model.py','--build','--report'],{stdio:'inherit'});
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['scripts/activity_model.py'],{stdio:'inherit'});
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['scripts/version_model.py'],{stdio:'inherit'});
const catalog=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8'));
// Keep the v1 endpoint valid for already-open clients while new clients use v2.
for(const version of [1,2]){const wire=encodeCatalog(catalog,version);
 assert.deepEqual(decodeCatalog(JSON.parse(JSON.stringify(wire))),catalog,'Catalog transport must preserve every field');
 await writeFile('dist/data/catalog-index'+(version===2?'-v2':'')+'.json',JSON.stringify(wire));
}
const sessions=splitCatalog(catalog);await mkdir('dist/data/catalog-sessions',{recursive:true});
await writeFile('dist/data/catalog-bootstrap.json',JSON.stringify(sessions.bootstrap));
for(const [name,bytes]of sessions.files)await writeFile('dist/data/'+name,bytes);
await cp('assets','dist/assets',{recursive:true});
await copyFile('node_modules/lucide/LICENSE','dist/LUCIDE-LICENSE.txt');
console.log('Built static site in dist; all assets use relative URLs.');

// Every normal or scheduled publication includes both permanent environments.
await import('./package-review.mjs');
