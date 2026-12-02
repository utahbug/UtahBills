// Diagnostic only: execute every original assertion, collect failures, never approve a package.
import {readFile,writeFile,unlink} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const original=await readFile('tests/party-production.mjs','utf8');
let s=original.replace("import assert from 'node:assert/strict';",`import strict from 'node:assert/strict';
const failures=[],observerEvidence=[];let diagnosticCase='package';
const assert=new Proxy(strict,{get(target,key){if(typeof target[key]!=='function')return target[key];return (...args)=>{try{return target[key](...args)}catch(error){if(diagnosticCase==='package')throw error;failures.push({case:diagnosticCase,assertion:key,message:error.message,stack:error.stack});}}}});`);
s=s.replace("const p=await browser.newPage({viewport", "diagnosticCase={engine:engine.name(),viewport,theme};const p=await browser.newPage({viewport");
s=s.replace("const errors=[];p.on", `await p.addInitScript(${(await readFile('tests/fixtures/observer-diagnostic.js','utf8'))});p.on('console',m=>{if(m.text().startsWith('OBSERVER_EVIDENCE '))observerEvidence.push({case:diagnosticCase,...JSON.parse(m.text().slice(18))})});const errors=[];p.on`);
s=s.replace("for(const mode of ['normal','text','zoom']){", "for(const mode of ['normal','text','zoom']){diagnosticCase={engine:engine.name(),viewport,theme,mode};");
s=s.replace("await p.evaluate(()=>{document.documentElement.style.fontSize='';", "diagnosticCase={engine:engine.name(),viewport,theme,mode:'post-zoom-interactions'};await p.evaluate(()=>{document.documentElement.style.fontSize='';");
s=s.replace("checks.push({engine:engine.name(),viewport,theme,passed:true})", "checks.push({engine:engine.name(),viewport,theme,diagnosticCompleted:true})");
s=s.replace("const p=await browser.newPage();", "diagnosticCase={engine:engine.name(),stage:'copy-csv'};const p=await browser.newPage();");
s=s.replace("const denied=await browser.newPage();", "diagnosticCase={engine:engine.name(),stage:'unavailable-source'};const denied=await browser.newPage();");
const start=s.indexOf(" await import('node:fs/promises')");const end=s.indexOf("\n}finally",start);
s=s.slice(0,start)+` await writeFile('test-results/party-production/consolidated-diagnostics.json',JSON.stringify({diagnosticOnly:true,releaseApproved:false,checks,failures,observerEvidence},null,2));console.log(JSON.stringify({cases:checks.length,failures:failures.map(f=>({case:f.case,message:f.message})),observerErrors:observerEvidence.length}));`+s.slice(end);
s=s.replace("import {readFile,mkdir}","import {readFile,mkdir,writeFile}");
const temporary='tests/.party-diagnostic-generated.mjs';await writeFile(temporary,s);
try{const result=spawnSync(process.execPath,[temporary,...process.argv.slice(2)],{stdio:'inherit'});process.exitCode=result.status??1}finally{await unlink(temporary)}
