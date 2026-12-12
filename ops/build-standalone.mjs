import {build} from 'esbuild';
import {cp,mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=new URL('../',import.meta.url);
const dist=new URL('planet-test/solo/',root);
const vendor=new URL('vendor/',dist);
const pglite=new URL('node_modules/@electric-sql/pglite/',root);
const runtime=new URL('dist/',pglite);
await mkdir(vendor,{recursive:true});
for(const name of await readdir(runtime)){
 if(/^(?:chunk-.*\.js|index\.js|pglite\.(?:js|wasm|data)|initdb\.(?:wasm|js))$/.test(name)){
  await cp(new URL(name,runtime),new URL(name,vendor));
 }
}
for(const name of ['LICENSE','LICENSE.txt','LICENSE.md'])try{
 await cp(new URL(name,pglite),new URL('PGlite.LICENSE.txt',vendor));break;
}catch(e){if(e.code!=='ENOENT')throw e;}
const migrationDir=new URL('server/migrations/',root);
const migrations=(await readdir(migrationDir)).filter(n=>/^(001|003|004|005)_.+\.sql$/.test(n)).sort();
const chunks=await Promise.all(migrations.map(n=>readFile(new URL(n,migrationDir),'utf8')));
const browserNode=new URL('solo-source/browser-node.js',root).pathname;
const stubs={
 'node:fs':'export const readFileSync=()=>{throw Error("Filesystem is not available")}; export {readFileSync as mkdirSync,readFileSync as renameSync,readFileSync as writeFileSync};',
 'node:path':'export const join=(...args)=>args.join("/"); export const resolve=join; export const dirname=x=>x.slice(0,x.lastIndexOf("/"));',
 'ws':'export const WebSocket={OPEN:1};',
 'pg':'export default {Pool:class {constructor(){throw Error("External database is not available")}}};',
 soloSocial:'const disabled=()=>{throw Error("Multiplayer not available in standalone build")}; export {disabled as createPartyManager,disabled as createChatManager,disabled as createPlayerTradeManager,disabled as exchangeTradeProgress};'
};
await build({entryPoints:[new URL('solo-source/runtime.js',root).pathname],outfile:new URL('runtime.js',dist).pathname,
 bundle:true,format:'esm',target:'safari17',platform:'browser',minify:true,define:{'process.env.DATABASE_URL':'undefined'},
 nodePaths:[resolve(new URL('node_modules/',root).pathname)],
 plugins:[{name:'standalone-only',setup(ctx){
  ctx.onResolve({filter:/^\.\/vendor\/index\.js$/},args=>({path:args.path,external:true}));
  ctx.onResolve({filter:/^\.\/schema\.sql$/},()=>({path:'schema',namespace:'solo-schema'}));
  ctx.onLoad({filter:/.*/,namespace:'solo-schema'},()=>({contents:chunks.join('\n')
    .replace(/CREATE TABLE IF NOT EXISTS ngw_sessions[\s\S]*?(?=CREATE TABLE IF NOT EXISTS ngw_characters)/,'')
    .replace(/^\s*password_hash TEXT NOT NULL,\n/m,'\n')
    .replace(" CHECK (chest_id='hearth-house')",''),loader:'text'}));
  ctx.onResolve({filter:/^node:crypto$/},()=>({path:browserNode}));
  ctx.onResolve({filter:/^(node:fs|node:path|ws|pg)$/},a=>({path:a.path,namespace:'solo-stub'}));
  ctx.onResolve({filter:/^\.\/(groups|player-trades|player-trade-rules|chat)\.js$/},()=>({path:'soloSocial',namespace:'solo-stub'}));
  ctx.onLoad({filter:/.*/,namespace:'solo-stub'},a=>({contents:stubs[a.path],loader:'js'}));
 }}]});
await writeFile(new URL('build.json',dist),JSON.stringify({engine:'standalone',tags:['browser-storage','no-network-engine']})+'\n');
