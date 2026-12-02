// Party-only immutable overlay. No acquisition or upload. Approval requires the existing exact-CI tool.
import {partyHeaderFix} from './party-header-fix.mjs';
import {build,transform} from 'esbuild';
import {readFile,writeFile,mkdir,cp,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {verifyRelease,digest} from './release-package.mjs';
const [base,output]=process.argv.slice(2);if(!base||!output)throw Error('Usage: package-party-release.mjs APPROVED_BASE NEW_OUTPUT');
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
if(git('status','--porcelain','--untracked-files=normal'))throw Error('Clean committed source required');
const commit=git('rev-parse','HEAD'),original=await verifyRelease(base);
if(original.commit!=='41e6c63e8d2d328178aa50df645557be7e99add1'||original.contentSha256!=='a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4'||original.approved!==true)throw Error('Wrong approved production baseline');
const source=path.resolve(base),target=path.resolve(output);if(target===source||target.startsWith(source+path.sep))throw Error('Separate new package required');
const party=(await readFile('review-party.js','utf8')).replaceAll('\r\n','\n'),css=(await readFile('review-release.css','utf8')).split(/\r?\n/).filter(s=>/^\.review-party|^@container directory.*review-party/.test(s)).join('\n')+'\n';
// Pin the Party implementation with the authorized navigation-clearance correction; only its JSON path is adapted.
if(digest(party)!=='c4445a195bac09092f5667f0a96f415a4bc77cf3a46c1d425c331cc6faa6ec83'||digest(css)!=='a346dbabbba4064b8683c9536ac9bda942e101a688e3714490dacf0f6476f16b')throw Error('Party source changed; review required');
if(party.split('./review-party.json').length!==2)throw Error('Unexpected evidence loader');
const bundle=await build({stdin:{contents:party.replace('./review-party.json','./party-2026.json')+'\ninstallParty();',resolveDir:process.cwd(),sourcefile:'party-2026.js'},bundle:true,format:'esm',write:false,minify:true});
const headerFix=await partyHeaderFix();
await mkdir(target);await cp(path.join(source,'site'),path.join(target,'site'),{recursive:true});
await writeFile(path.join(target,'site/assets/accepted-ui.js'),headerFix);
await writeFile(path.join(target,'site/assets/party-2026.js'),bundle.outputFiles[0].contents);
await writeFile(path.join(target,'site/assets/party-2026.css'),(await transform(css,{loader:'css',minifyWhitespace:true})).code);
execFileSync(process.env.PYTHON||(process.platform==='win32'?'python':'python3'),['-B','scripts/production_party.py',source,path.join(target,'site/assets/party-2026.json')],{stdio:'inherit'});
const homePath=path.join(target,'site/index.html'),home=await readFile(homePath,'utf8');if(home.split('</head>').length!==2||home.includes('party-2026'))throw Error('Unexpected production head');
await writeFile(homePath,home.replace('</head>','<link rel="stylesheet" href="./assets/party-2026.css"><script type="module" src="./assets/party-2026.js"></script></head>'));
const previous=JSON.parse(await readFile(path.join(source,'site/release.json'),'utf8')),{approval,...preserved}=previous;
const release={...preserved,phase:'indexable-release-candidate',approved:false,commit,commitTime:git('show','-s','--format=%cI','HEAD'),partyFeature:{scope:'Optional Party (2026) plus explicitly approved deferred/coalesced tagline observer; 100 exact historical affiliations and 4 unavailable; off by default. No source snapshot or unrelated interface changes.',baseRuntime:previous.commit,baseContentSha256:original.contentSha256,previousApproval:approval,sourceSha256:digest(party),cssSourceSha256:digest(css),authorization:'Owner explicitly authorized Party-column-only Cloudflare production release after all required safeguards pass; November 30, 2026; narrowly scoped header observer correction additionally authorized December 2, 2026.'}};
const names=[...Object.keys(original.files),'assets/party-2026.js','assets/party-2026.css','assets/party-2026.json'].sort(),files={},code={};
for(const name of names){if(name==='release.json')continue;files[name]=digest(await readFile(path.join(target,'site',name)));if(!name.startsWith('data/'))code[name]=files[name]}
release.runtimeCodeSha256=digest(JSON.stringify(code));await writeFile(path.join(target,'site/release.json'),JSON.stringify(release,null,2)+'\n');files['release.json']=digest(await readFile(path.join(target,'site/release.json')));
const changed=Object.keys(original.files).filter(n=>files[n]!==original.files[n]);if(JSON.stringify(changed.sort())!==JSON.stringify(['assets/accepted-ui.js','index.html','release.json']))throw Error('Unauthorized changed file');
const sizes=await Promise.all(names.map(async n=>(await stat(path.join(target,'site',n))).size));
const report={...original,...release,files,fileCount:names.length,totalBytes:sizes.reduce((a,b)=>a+b,0),maxAssetBytes:Math.max(...sizes),contentSha256:digest(JSON.stringify(files))};
const bytes=Buffer.from(JSON.stringify(report,null,2)+'\n');await writeFile(path.join(target,'release-manifest.json'),bytes);await writeFile(path.join(target,'SHA256SUMS'),digest(bytes)+'  release-manifest.json\n');
await verifyRelease(target);await writeFile(path.join(target,'party-change-inventory.json'),JSON.stringify({commit,baseSha256:original.contentSha256,changed,added:names.filter(n=>!Object.hasOwn(original.files,n)),unchanged:Object.keys(original.files).length-changed.length},null,2)+'\n');
console.log(JSON.stringify({output,commit,contentSha256:report.contentSha256,approved:false,changed,added:3,unchanged:Object.keys(original.files).length-changed.length}));