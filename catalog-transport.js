// Lossless catalog wire format. Repeated strings and object-key layouts are stored once.
// Version 2 uses negative integers for string references; negative numeric values are escaped.
export function encodeCatalog(value,version=2){
 if(![1,2].includes(version))throw Error('Unsupported catalog transport version');
 const strings=[],schemas=[],stringIDs=new Map(),schemaIDs=new Map();
 const intern=s=>{if(!stringIDs.has(s)){stringIDs.set(s,strings.length);strings.push(s)}return stringIDs.get(s)};
 const pack=v=>{if(typeof v==='string')return version===1?[-2,intern(v)]:-1-intern(v);if(version===2&&typeof v==='number'&&v<0&&Number.isFinite(v))return [-2,v];if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;if(Array.isArray(v))return [-1,...v.map(pack)];if(v&&typeof v==='object'){const keys=Object.keys(v),signature=JSON.stringify(keys);if(!schemaIDs.has(signature)){schemaIDs.set(signature,schemas.length);schemas.push(keys.map(intern))}return [schemaIDs.get(signature),...keys.map(k=>pack(v[k]))]}throw Error('Unsupported catalog value')};
 const root=pack(value),wire={format:'utahbills-catalog/'+version,strings,schemas,root};
 if(version===1)return wire;
 // Short references for frequent values; lexical ties group similar source strings.
 // Only dictionary order changes: the existing v2 decoder and old clients remain valid.
 const counts=new Array(strings.length).fill(0);
 const visit=v=>{if(typeof v==='number'&&v<0)counts[-1-v]++;else if(Array.isArray(v)&&v[0]!==-2)for(let i=1;i<v.length;i++)visit(v[i])};
 visit(root);
 const ids=strings.map((_,i)=>i).sort((a,b)=>counts[b]-counts[a]||(strings[a]<strings[b]?-1:strings[a]>strings[b]?1:0));
 const remap=new Array(ids.length);ids.forEach((old,i)=>{remap[old]=i});
 const rewrite=v=>{if(typeof v==='number'&&v<0)return -1-remap[-1-v];if(Array.isArray(v)&&v[0]!==-2)return [v[0],...v.slice(1).map(rewrite)];return v};
 return {...wire,strings:ids.map(i=>strings[i]),schemas:schemas.map(keys=>keys.map(i=>remap[i])),root:rewrite(root)};
}
export function decodeCatalog(wire){
 // Keep the existing plain JSON catalog contract usable by saved clients and fixtures.
 if(wire?.format===undefined&&Array.isArray(wire?.measures)&&Array.isArray(wire?.requests2027))return wire;
 const compact=wire?.format==='utahbills-catalog/2';
 if(!['utahbills-catalog/1','utahbills-catalog/2'].includes(wire?.format)||!Array.isArray(wire.strings)||!wire.strings.every(s=>typeof s==='string')||!Array.isArray(wire.schemas))throw Error('Invalid catalog transport');
 const string=i=>{if(!Number.isInteger(i)||i<0||i>=wire.strings.length)throw Error('Invalid catalog string reference');return wire.strings[i]};
 const schemas=wire.schemas.map(s=>{if(!Array.isArray(s))throw Error('Invalid catalog schema');const keys=s.map(string);if(new Set(keys).size!==keys.length)throw Error('Duplicate catalog field');return keys});
 const unpack=v=>{if(v===null||typeof v==='boolean')return v;if(typeof v==='number'&&Number.isFinite(v))return compact&&v<0?string(-1-v):v;if(!Array.isArray(v)||!Number.isInteger(v[0]))throw Error('Invalid catalog token');const [tag,...values]=v;if(tag===-2){if(compact){if(values.length!==1||typeof values[0]!=='number'||!Number.isFinite(values[0])||values[0]>=0)throw Error('Invalid catalog negative number');return values[0]}if(values.length!==1)throw Error('Invalid catalog string token');return string(values[0])}if(tag===-1)return values.map(unpack);const keys=schemas[tag];if(tag<0||!keys||keys.length!==values.length)throw Error('Invalid catalog record');const result={};keys.forEach((key,i)=>Object.defineProperty(result,key,{value:unpack(values[i]),enumerable:true,writable:true,configurable:true}));return result};
 return unpack(wire.root);
}
