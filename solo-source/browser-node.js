import {sha256} from '@noble/hashes/sha2.js';
export const randomUUID=()=>globalThis.crypto.randomUUID();
export function randomInt(min,max){
 if(max===undefined){max=min;min=0;}
 const range=max-min;
 if(!Number.isSafeInteger(range)||range<=0||range>0x100000000)throw RangeError('Invalid random range');
 const maxValid=Math.floor(0x100000000/range)*range,values=new Uint32Array(1);
 do{crypto.getRandomValues(values);}while(values[0]>=maxValid);
 return min+(values[0]%range);
}
export function createHash(name){
 if(name!=='sha256')throw Error('Unsupported digest');
 const internal=sha256.create();
 const hash={update(data){internal.update(typeof data==='string'?new TextEncoder().encode(data):data);return hash;},digest(){return internal.digest();}};
 return hash;
}
export function unavailable(){throw Error('Backend dependency unavailable in standalone build');}
