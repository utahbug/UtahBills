// Lossless catalog wire format. Repeated strings and object-key layouts are stored once.
export function encodeCatalog(value){
 const strings=[],schemas=[],stringIDs=new Map(),schemaIDs=new Map();
 const intern=s=>{if(!stringIDs.has(s)){stringIDs.set(s,strings.length);strings.push(s)}return stringIDs.get(s)};
 const pack=v=>{if(typeof v==='string')return [-2,intern(v)];if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;if(Array.isArray(v))return [-1,...v.map(pack)];if(v&&typeof v==='object'){const keys=Object.keys(v),signature=JSON.stringify(keys);if(!schemaIDs.has(signature)){schemaIDs.set(signature,schemas.length);schemas.push(keys.map(intern))}return [schemaIDs.get(signature),...keys.map(k=>pack(v[k]))]}throw Error('Unsupported catalog value')};
 const root=pack(value);return {format:'utahbills-catalog/1',strings,schemas,root};
}
export function decodeCatalog(wire){
 // Keep the existing plain JSON catalog contract usable by saved clients and fixtures.
 if(wire?.format===undefined&&Array.isArray(wire?.measures)&&Array.isArray(wire?.requests2027))return wire;
 if(wire?.format!=='utahbills-catalog/1'||!Array.isArray(wire.strings)||!wire.strings.every(s=>typeof s==='string')||!Array.isArray(wire.schemas))throw Error('Invalid catalog transport');
 const string=i=>{if(!Number.isInteger(i)||i<0||i>=wire.strings.length)throw Error('Invalid catalog string reference');return wire.strings[i]};
 const schemas=wire.schemas.map(s=>{if(!Array.isArray(s))throw Error('Invalid catalog schema');const keys=s.map(string);if(new Set(keys).size!==keys.length)throw Error('Duplicate catalog field');return keys});
 const unpack=v=>{if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;if(!Array.isArray(v)||!Number.isInteger(v[0]))throw Error('Invalid catalog token');const [tag,...values]=v;if(tag===-2){if(values.length!==1)throw Error('Invalid catalog string token');return string(values[0])}if(tag===-1)return values.map(unpack);const keys=schemas[tag];if(tag<0||!keys||keys.length!==values.length)throw Error('Invalid catalog record');const result={};keys.forEach((key,i)=>Object.defineProperty(result,key,{value:unpack(values[i]),enumerable:true,writable:true,configurable:true}));return result};
 return unpack(wire.root);
}
