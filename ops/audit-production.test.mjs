import test from 'node:test';
import assert from 'node:assert/strict';
import {auditProduction,auditWithRetry} from './audit-production.mjs';

const SHA='3ee6b48847dae59789aefa7f40895ba8f997c172';
function mock({build='0.6.41.4',manifestVersion='0.6.41.4',
 sha=SHA,ready=true,db='ready',guest=false,failures=0}={}){
 const routes={
 '/health':{ok:true,world:'nexgameworld',build,players:2,
  databaseConfigured:true,accountDbStatus:db,accountApiEnabled:true,
  authenticatedWorldEnabled:true,authenticatedEconomyEnabled:true,
  guestWorldEnabled:guest,worldMetrics:{progressSaveFailures:failures}},
 '/ready':{ready,build},
 '/nexgameworld/planet-test/version.json':{version:manifestVersion},
 '/nexgameworld/upstream-commit.txt':sha+'\n',
 '/nexgameworld/planet-test/index.html':'<aside data-build="'+manifestVersion+'"></aside><script type="importmap">{"imports":{"three":"./vendor/three.module.js?v=160"}}</script><script>import(\'./planet.js?v=120\')</script>',
 '/nexgameworld/':'<script>const local=\'./planet-test/\';const mode=\'account-play\';</script>',
 '/nexgameworld/planet-test/planet.js':"import {a} from './start-zone.js?v=31'",
 '/nexgameworld/planet-test/vendor/three.module.js':"const REVISION = '160'; export { REVISION };",
 '/nexgameworld/planet-test/start-zone.js':"export function createStartZone(){}",
 '/nexgameworld/planet-test/forest-crown-geometry.js':"export function deciduousCrownData(){}",
 '/nexgameworld/planet-test/sphere-meadow.js':"export function createSphericalMeadow(){}",
 '/nexgameworld/planet-test/hearth-house.js':'export function buildHearthHouse(){}',
 '/nexgameworld/planet-test/account-session.js':"export const ACCOUNT_API='https://api.nexions.ru/api/ngw'; export const AUTH_WORLD_URL='wss://api.nexions.ru/ws/nexgameworld/auth';",
 '/nexgameworld/account.js':"const API='https://api.nexions.ru/api/ngw';",
 '/nexgameworld/account.html':'<meta content="connect-src https://api.nexions.ru;">'
 };
 return async href=>{
  const pathname=new URL(href).pathname;
  if(!(pathname in routes))return {ok:false,status:404};
  const value=routes[pathname];
  if(pathname==='/ready'&&!ready)return {ok:false,status:503};
  return {ok:true,status:200,json:async()=>value,text:async()=>value};
 };
}
test('accept live authenticated server and exact portal commit',async()=>{
 const report=await auditProduction({fetchImpl:mock(),expectedSha:SHA});
 assert.equal(report.version,'0.6.41.4');
 assert.equal(report.publishedSha,SHA);
 assert.equal(report.players,2);
});
test('reject stale mirrored site instead of reporting success',async()=>{
 await assert.rejects(()=>auditProduction({fetchImpl:mock({sha:'f'.repeat(40)}),expectedSha:SHA}),/behind Nexgame\/main/);
});
test('reject mismatched server and client versions',async()=>{
 await assert.rejects(()=>auditProduction({fetchImpl:mock({build:'0.6.42.0'}),expectedSha:SHA}),/do not match/);
});
test('reject unavailable database and accidentally enabled guest world',async()=>{
 await assert.rejects(()=>auditProduction({fetchImpl:mock({ready:false}),expectedSha:SHA}),/HTTP 503/);
 await assert.rejects(()=>auditProduction({fetchImpl:mock({db:'unavailable'}),expectedSha:SHA}),/not ready/);
 await assert.rejects(()=>auditProduction({fetchImpl:mock({guest:true}),expectedSha:SHA}),/Guest world/);
});
test('alert when server reports any progress-save failure',async()=>{
 await assert.rejects(()=>auditProduction({fetchImpl:mock({failures:3}),expectedSha:SHA}),/progressSaveFailures is nonzero: 3/);
});
test('retry recovers a transient failure and never sends credentials',async()=>{
 let calls=0;
 const wrapped=async (href,...args)=>{
  if(calls++===0)throw Error('temporary network failure');
  return mock()(href,...args);
 };
 const r=await auditWithRetry({fetchImpl:wrapped,expectedSha:SHA},
  {attempts:2,delayMs:0,sleep:async()=>{}});
 assert.equal(r.version,'0.6.41.4');
});

test('reject live HTML, launcher and core modules that are stale or incomplete',async()=>{
 const original=mock();
 const corrupt=(path,content)=>async href=>{
  if(new URL(href).pathname===path)return {ok:true,status:200,text:async()=>content,json:async()=>content};
  return original(href);
 };
 await assert.rejects(()=>auditProduction({fetchImpl:corrupt(
  '/nexgameworld/planet-test/index.html','<aside data-build="0.6.40.1"></aside>'
 ),expectedSha:SHA}),/HTML and game version/);
 await assert.rejects(()=>auditProduction({fetchImpl:corrupt(
  '/nexgameworld/','<html>unrelated site</html>'
 ),expectedSha:SHA}),/same-domain authenticated game/);
 await assert.rejects(()=>auditProduction({fetchImpl:corrupt(
  '/nexgameworld/planet-test/hearth-house.js',''
 ),expectedSha:SHA}),/missing required spherical game modules|Game JS module is an empty\/HTML response/);
});

test('reject a live account page still routed to the retired host',async()=>{
 const original=mock();
 const stale=async href=>new URL(href).pathname==='/nexgameworld/account.js'
  ?{ok:true,status:200,text:async()=>"const API='https://nexgame-world.onrender.com/api/ngw';"}:original(href);
 await assert.rejects(()=>auditProduction({fetchImpl:stale,expectedSha:SHA}),/not switched to the VPS/);
});

test('reject third-party CDN imports and missing same-origin Three.js even when planet.js is 200',async()=>{
 const normal=mock();
 const cdn=async href=>{
  if(new URL(href).pathname==='/nexgameworld/planet-test/index.html')
   return {ok:true,status:200,text:async()=>'<aside data-build="0.6.41.4"></aside><script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js"}}</script><script>import(\'./planet.js?v=120\')</script>'};
  return normal(href);
 };
 await assert.rejects(()=>auditProduction({fetchImpl:cdn,expectedSha:SHA}),/external Three.js CDN/);
 const missing=async href=>{
  if(new URL(href).pathname==='/nexgameworld/planet-test/vendor/three.module.js')
   return {ok:false,status:404};
  return normal(href);
 };
 await assert.rejects(()=>auditProduction({fetchImpl:missing,expectedSha:SHA}),/three.module.js HTTP 404/);
});
test('reject HTML errors or invalid module MIME instead of green audit',async()=>{
 const normal=mock();
 const bad=async href=>{
  if(new URL(href).pathname==='/nexgameworld/planet-test/vendor/three.module.js')
   return {ok:true,status:200,headers:{get:()=> 'text/html'},text:async()=>'<html>404</html>'};
  return normal(href);
 };
 await assert.rejects(()=>auditProduction({fetchImpl:bad,expectedSha:SHA}),/invalid MIME/);
});

test('require the Flintwalker creation screen, model and a real atlas when the live entry uses the new factory',async()=>{
 const root='/nexgameworld/planet-test/',fallback=mock();
 const routes={
  [root+'planet.js']:"import {createCharacterAvatar} from './character-avatar.js?v=64642'; import {a} from './start-zone.js?v=31';",
  [root+'character-avatar.js']:"import {createFlintwalker} from './flintwalker-avatar.js?v=64642';",
  [root+'flintwalker-avatar.js']:"const model='ngw-flintwalker-v1';",
  '/nexgameworld/account.html':'<meta content="connect-src https://api.nexions.ru;">Кремнеход',
  '/nexgameworld/account.js':"const API='https://api.nexions.ru/api/ngw';function raceDisplayName(){}"
 };
 let atlas=Buffer.from('RIFF0000WEBP1234'),actorMarker=null;
 const fetchImpl=async href=>{
  const pathname=new URL(href).pathname;
  if(pathname===root+'assets/characters/flintwalker-views.webp')
   return {ok:true,status:200,arrayBuffer:async()=>atlas};
  if(actorMarker&&pathname===root+'version.json')
   return {ok:true,status:200,json:async()=>({version:'0.6.41.4',flintwalkerRevision:actorMarker})};
  if(pathname in routes)return {ok:true,status:200,text:async()=>routes[pathname]};
  return fallback(href);
 };
 assert.equal((await auditProduction({fetchImpl,expectedSha:SHA})).publishedSha,SHA);
 atlas=Buffer.from('<html>fallback</html>');
 await assert.rejects(()=>auditProduction({fetchImpl,expectedSha:SHA}),/Invalid public WebP/);
 atlas=Buffer.from('RIFF0000WEBP1234');actorMarker='ngw-flintwalker-v2';
 await assert.rejects(()=>auditProduction({fetchImpl,expectedSha:SHA}),/avatar is stale/);
 routes[root+'flintwalker-avatar.js']="const model='ngw-flintwalker-v2';";
 await assert.rejects(()=>auditProduction({fetchImpl,expectedSha:SHA}),/limb module is missing/);
 routes[root+'flintwalker-avatar.js']+="import {flintExtremity} from './flintwalker-extremities.js?v=64655';";
 await assert.rejects(()=>auditProduction({fetchImpl,expectedSha:SHA}),/HTTP 404/);
 routes[root+'flintwalker-extremities.js']='export function flintExtremity(){} export function setFlintHandPose(){}';
 assert.equal((await auditProduction({fetchImpl,expectedSha:SHA})).publishedSha,SHA);
});

test('live standalone release never contacts the game server, including for verification',async()=>{
 const p='/nexgameworld/',w=p+'planet-test/',version='0.6.46.88';
 const testSha='c'.repeat(40);
 const fixtures={
  [w+'version.json']:{version,mode:'standalone'},
  [p+'upstream-commit.txt']:testSha,
  [w+'index.html']:`<main data-build="${version}"></main><meta content="connect-src 'self'"><script>import('./planet.js?v=64688')</script>`,
  [p+'solo-start.html']:'<button>Войти в игру</button><input id="characterName">',
  [p+'solo-start.js']:"localStorage.setItem('test','x')",
  [w+'planet.js']:"import('./solo/runtime.js').then(m=>m.openStandaloneSave())",
  [w+'solo/runtime.js']:"const db='idb://nexgameworld-solo-v1';",
  [p+'account.js']:"location.replace('./solo-start.html')",
  [w+'solo/build.json']:{engine:'standalone'}
 };
 const urls=[];
 const fetchImpl=async(href,opts={})=>{
  const u=new URL(href);urls.push(u);assert.equal(u.origin,'https://nexions.ru');
  if(u.pathname===w+'solo/vendor/pglite.wasm'){
   assert.equal(opts.method,'HEAD');return new Response(null,{headers:{'content-type':'application/wasm'}});
  }
  const fixture=fixtures[u.pathname];
  if(fixture===undefined)return new Response('missing',{status:404});
  return new Response(typeof fixture==='string'?fixture:JSON.stringify(fixture),{headers:{
   'content-type':u.pathname.endsWith('.js')?'text/javascript':'text/plain'}});
 };
 assert.deepEqual(await auditProduction({fetchImpl,expectedSha:testSha,requireStandalone:true}),
  {version,publishedSha:testSha,mode:'standalone',serverRequired:false});
 assert.ok(urls.length>8);
 await assert.rejects(auditProduction({fetchImpl,expectedSha:'b'.repeat(40),requireStandalone:true}),/mirror commit is stale/);
});
