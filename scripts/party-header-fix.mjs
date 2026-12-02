import {build} from 'esbuild';
import {readFile} from 'node:fs/promises';
import {acceptedInterface} from './accepted-interface.mjs';
import {digest} from './release-package.mjs';
export async function partyHeaderFix(){
 await acceptedInterface(); // Retain all accepted source integrity checks.
 const old='new ResizeObserver(measure).observe(header);';
 const replacement='let measureQueued=false;new ResizeObserver(()=>{if(!measureQueued){measureQueued=true;requestAnimationFrame(()=>{measureQueued=false;measure()})}}).observe(header);';
 const content=(await readFile('production-ui/content.js','utf8')).replaceAll('\r\n','\n');
 if(content.split(replacement).length!==2||digest(content.replace(replacement,old))!=='5fe564776fef3759371415cd2f4ab663d1448c493a4b96d3391ebf66034b0180')throw Error('Unexpected observer source changes');
 const bundle=async fixed=>(await build({stdin:{contents:"import './production-ui/index.js';",resolveDir:process.cwd(),sourcefile:'interface-followup.js'},bundle:true,format:'esm',write:false,minify:true,plugins:[{name:'frozen-heading-and-authorized-observer',setup(b){b.onLoad({filter:/production-ui[\\/]content\.js$/},()=>{if(content.split('2027 Legislature Bills').length!==3)throw Error('Unexpected heading source');return {contents:(fixed?content:content.replace(replacement,old)).replaceAll('2027 Legislature Bills','2027 Utah Bill Tracking'),loader:'js'}})}}]})).outputFiles[0].contents;
 const baseline=await bundle(false);if(digest(baseline)!=='86721f65b8ec7a5d9453393f919bf9cc3a7f5b77060e30b8f15f4b89b50b9b08')throw Error('Regenerated baseline asset differs from approved production');
 return bundle(true);
}
