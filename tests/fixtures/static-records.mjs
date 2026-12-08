// Test-only projections: never used by the build or a release command.
import assert from 'node:assert/strict';
import {generateSearchPages} from '../../scripts/search-pages.mjs';
export async function staticRecordsFixture(saved){
 // Keep this rejection deterministic even after the live sources fill their blank fields.
 await assert.rejects(generateSearchPages({measures:[{sessionID:'2027GS',billNumber:'HB0001',shortTitle:'Synthetic incomplete action fixture',lastAction:''}]},async()=>{}),/Incomplete introduced record/);
 const incomplete=saved.measures.filter(b=>b.sessionID==='2027GS'&&!b.lastAction);
 for(const bill of incomplete)await assert.rejects(generateSearchPages({...saved,requests2027:[],sourceObservedRequests2027:[],measures:[bill]},async()=>{}),/Incomplete introduced record/);
 if(incomplete.length)await assert.rejects(generateSearchPages(saved,async()=>{}),/Incomplete introduced record/);
 const fixture=structuredClone(saved);fixture.measures=fixture.measures.filter(b=>b.sessionID!=='2027GS'||b.lastAction);
 assert.equal(saved.measures.length-fixture.measures.length,incomplete.length);
 return fixture;
}

export async function staticPackageFixture(input){
 const {cp,readFile,writeFile}=await import('node:fs/promises'),path=await import('node:path');
 const {splitCatalog}=await import('../../scripts/catalog-sessions.mjs');const {encodeCatalog}=await import('../../catalog-transport.js'),{digest}=await import('../../scripts/release-package.mjs');
 const saved=JSON.parse(await readFile('dist/data/catalog-ui.json','utf8')),fixture=await staticRecordsFixture(saved);await cp('dist',input,{recursive:true});
 const manifest=JSON.parse(await readFile(path.join(input,'deployment-manifest.json'),'utf8'));
 for(const [name,value]of [['data/catalog-ui.json',fixture],['data/catalog-index.json',encodeCatalog(fixture,1)],['data/catalog-index-v2.json',encodeCatalog(fixture,2)]]){const bytes=Buffer.from(JSON.stringify(value));await writeFile(path.join(input,name),bytes);manifest.main[name]=digest(bytes)}
 const split=splitCatalog(fixture);for(const [name,bytes]of [['catalog-bootstrap.json',Buffer.from(JSON.stringify(split.bootstrap))],...split.files]){await writeFile(path.join(input,'data',name),bytes);manifest.main['data/'+name]=digest(bytes)}
 await writeFile(path.join(input,'deployment-manifest.json'),JSON.stringify(manifest));return input;
}
