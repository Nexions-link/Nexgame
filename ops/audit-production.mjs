import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
// Read-only public production checks. No player credentials or database connections.
const VERSION=/^\d+\.\d+\.\d+(?:\.\d+)?$/;
const SHA=/^[a-f0-9]{40}$/;
const url=(origin,path)=>new URL(path,origin).href;

export async function auditProduction({
 fetchImpl=globalThis.fetch,
 expectedSha=null,
 siteOrigin='https://nexions.ru',
 worldOrigin='https://api.nexions.ru',
 timeoutMs=55000,
 requireStandalone=false
}={}){
 if(typeof fetchImpl!=='function')throw Error('fetch is required');
 let requestSerial=0;
 const get=async (origin,path,format='json')=>{
  const endpointUrl=new URL(url(origin,path));
  endpointUrl.searchParams.set('ngw_audit',String(Date.now())+'-'+(++requestSerial));
  const endpoint=endpointUrl.href;
  // A scheduled read should bypass edge caches without changing canonical URLs.
  const response=await fetchImpl(endpoint,{
   cache:'no-store',signal:AbortSignal.timeout(timeoutMs),
   headers:{accept:format==='json'?'application/json':format==='script'?
    'text/javascript,application/javascript':format==='webp'?'image/webp':'text/plain'}
  });
  if(!response.ok)throw Error(new URL(endpoint).pathname+' HTTP '+response.status);
  if(format==='webp'){
   const data=Buffer.from(await response.arrayBuffer());
   if(data.length<16||data.toString('ascii',0,4)!=='RIFF'||data.toString('ascii',8,12)!=='WEBP')
    throw Error('Invalid public WebP: '+endpointUrl.pathname);
   return;
  }
  if(format==='script'){
   // Browser ES modules require a JavaScript MIME. A 200 HTML fallback
   // or a CDN error document is NOT a successful game release.
   const type=response.headers?.get?.('content-type')||'';
   if(type&&!/\b(?:java|ecma)script\b/i.test(type))
    throw Error('Game JS module served with invalid MIME '+type+': '+endpointUrl.pathname);
   const body=await response.text();
   if(!body.trim()||/^\s*<!doctype html/i.test(body))
    throw Error('Game JS module is an empty/HTML response: '+endpointUrl.pathname);
   return body;
  }
  return format==='json'?response.json():response.text();
 };
 const liveManifest=await get(siteOrigin,'/nexgameworld/planet-test/version.json');
 if(liveManifest?.mode==='standalone'||requireStandalone){
  if(liveManifest?.mode!=='standalone'||!VERSION.test(liveManifest.version))throw Error('Standalone client has not reached the public mirror');
  const root='/nexgameworld/',world=root+'planet-test/';
  const [stamp,html,launcher,launchScript,game,bundle,legacyEntry,build]=await Promise.all([
   get(siteOrigin,root+'upstream-commit.txt','text'),get(siteOrigin,world+'index.html','text'),
   get(siteOrigin,root+'solo-start.html','text'),get(siteOrigin,root+'solo-start.js','script'),
   get(siteOrigin,world+'planet.js','script'),get(siteOrigin,world+'solo/runtime.js','script'),
   get(siteOrigin,root+'account.js','script'),get(siteOrigin,world+'solo/build.json')
  ]);
  if(!SHA.test(stamp.trim())||(expectedSha&&stamp.trim()!==expectedSha))throw Error('Standalone mirror commit is stale');
  if(!html.includes('data-build="'+liveManifest.version+'"')||!html.includes("connect-src 'self'"))throw Error('Standalone HTML build or connection policy does not match');
  const entry=html.match(/(?:src=['"]|import\(['"])\.\/(planet\.js\?v=[0-9.]+)/)?.[1];
  if(!entry)throw Error('Missing versioned game entry');
  const versioned=await get(siteOrigin,world+entry,'script');
  if(versioned!==game)throw Error('Stale versioned game entry');
  if(!launcher.includes('Войти в игру')||!launcher.includes('characterName')||/type=["']password/i.test(launcher)||
    !launchScript.includes('localStorage')||!legacyEntry.includes('solo-start.html'))throw Error('Standalone launcher is missing');
  if(!game.includes('openStandaloneSave')||/createSphericalPresence|api\.nexions\.ru/.test(game)||
    !bundle.includes('idb://nexgameworld-solo-v1')||build.engine!=='standalone')throw Error('Standalone runtime is missing or still depends on the network engine');
  const wasm=new URL(url(siteOrigin,world+'solo/vendor/pglite.wasm'));
  const response=await fetchImpl(wasm.href,{method:'HEAD',signal:AbortSignal.timeout(timeoutMs)});
  if(!response.ok||!/application\/wasm/i.test(response.headers?.get?.('content-type')||''))throw Error('Standalone WebAssembly is missing or has the wrong MIME type');
  return {version:liveManifest.version,publishedSha:stamp.trim(),mode:'standalone',serverRequired:false};
 }
 const [health,ready,manifest,upstream,clientHtml,launcherHtml,gameCode,houseCode,sessionCode,accountCode,accountHtml]=await Promise.all([
  get(worldOrigin,'/health'),get(worldOrigin,'/ready'),
  get(siteOrigin,'/nexgameworld/planet-test/version.json'),
  get(siteOrigin,'/nexgameworld/upstream-commit.txt','text'),
  get(siteOrigin,'/nexgameworld/planet-test/index.html','text'),
  get(siteOrigin,'/nexgameworld/','text'),
  get(siteOrigin,'/nexgameworld/planet-test/planet.js','script'),
  get(siteOrigin,'/nexgameworld/planet-test/hearth-house.js','script'),
  get(siteOrigin,'/nexgameworld/planet-test/account-session.js','text'),
  get(siteOrigin,'/nexgameworld/account.js','text'),
  get(siteOrigin,'/nexgameworld/account.html','text')
 ]);
 const latest=String(manifest?.version||''),build=String(health?.build||'');
 const publishedSha=String(upstream).trim().toLowerCase();
 if(health?.ok!==true||health?.world!=='nexgameworld')
  throw Error('VPS /health is not the active NexGameWorld server');
 if(ready?.ready!==true)throw Error('VPS /ready does not confirm PostgreSQL availability');
 if(health?.databaseConfigured!==true||health?.accountDbStatus!=='ready'||
    health?.accountApiEnabled!==true||health?.authenticatedWorldEnabled!==true||
    health?.authenticatedEconomyEnabled!==true)
  throw Error('Production account or economy service is not ready');
 if(health?.guestWorldEnabled!==false)throw Error('Guest world must remain disabled');
 if(!VERSION.test(latest)||!VERSION.test(build)||latest!==build||ready?.build!==build)
  throw Error('Live game manifest and VPS server build do not match');
 const declared=[...clientHtml.matchAll(/\bdata-build="([^"]+)"/g)].map(match=>match[1]);
 if(declared.length!==1||declared[0]!==latest)
  throw Error('Live playable HTML and game version.json do not match: '+declared.join(',')+'/'+latest);
 const entry=clientHtml.match(/import\(['"]\.\/planet\.js\?v=(\d+)['"]\)/);
 if(!entry)throw Error('Live game HTML does not load a versioned main module');
 // Do not accept a release that only works when a third-party CDN is reachable.
 // For players in Russia the entire bootstrap must resolve same-origin.
 const importMapText=clientHtml.match(/<script\s+type=['"]importmap['"]>([\s\S]*?)<\/script>/)?.[1];
 let imports;
 try{imports=JSON.parse(importMapText||'').imports;}catch{}
 if(imports?.three!=='./vendor/three.module.js?v=160'||
    Object.values(imports||{}).some(value=>typeof value!=='string'||
     value.startsWith('https:')||value.startsWith('http:')))
  throw Error('Live browser still depends on an external Three.js CDN');
 // Check the exact URL that the browser imports, not just the unversioned
 // planet.js path. Query parameters are part of the release bootstrap.
 const [entryCode,threeCode,startZoneCode,crownCode,meadowCode]=await Promise.all([
  get(siteOrigin,'/nexgameworld/planet-test/planet.js?v='+entry[1],'script'),
  get(siteOrigin,'/nexgameworld/planet-test/vendor/three.module.js?v=160','script'),
  get(siteOrigin,'/nexgameworld/planet-test/start-zone.js','script'),
  get(siteOrigin,'/nexgameworld/planet-test/forest-crown-geometry.js','script'),
  get(siteOrigin,'/nexgameworld/planet-test/sphere-meadow.js','script')
 ]);
 if(entryCode!==gameCode||
    !threeCode.includes("const REVISION = '160';")||
    !threeCode.includes('export {')||
    !startZoneCode.includes('createStartZone')||
    !crownCode.includes('deciduousCrownData')||
    !meadowCode.includes('createSphericalMeadow'))
  throw Error('Public playable JS module graph is incomplete or stale');
 const raceFactory=entryCode.match(/from ['"]\.\/(character-avatar\.js\?v=\d+)['"]/);
 const actorRevision=manifest.flintwalkerRevision??'ngw-flintwalker-v1';
 if(!/^ngw-flintwalker-v[1-9]\d*$/.test(actorRevision))
  throw Error('Invalid Flintwalker model marker in release manifest');
 if(manifest.flintwalkerRevision&&!raceFactory)throw Error('Live entry is missing its declared Flintwalker factory');
 if(raceFactory){
  const prefix='/nexgameworld/planet-test/';
  const factory=await get(siteOrigin,prefix+raceFactory[1],'script');
  const model=factory.match(/from ['"]\.\/(flintwalker-avatar\.js\?v=\d+)['"]/);
  if(!model||!accountHtml.includes('Кремнеход')||!accountCode.includes('raceDisplayName'))
   throw Error('Public Flintwalker creation screen or factory is stale');
  const [avatar]=await Promise.all([
   get(siteOrigin,prefix+model[1],'script'),
   get(siteOrigin,prefix+'assets/characters/flintwalker-views.webp','webp')
  ]);
  if(!avatar.includes("'"+actorRevision+"'")&&!avatar.includes('"'+actorRevision+'"'))
   throw Error('Live Flintwalker avatar is stale: expected '+actorRevision);
  if(actorRevision!=='ngw-flintwalker-v1'){
   const rig=avatar.match(/from ['"]\.\/(flintwalker-extremities\.js\?v=\d+)['"]/);
   if(!rig)throw Error('Live Flintwalker limb module is missing');
   const body=await get(siteOrigin,prefix+rig[1],'script');
   if(!body.includes('export function flintExtremity')||!body.includes('export function setFlintHandPose'))
    throw Error('Live Flintwalker limb module is stale');
  }
 }
 if(!launcherHtml.includes("const local='./planet-test/'")||!launcherHtml.includes('account-play'))
  throw Error('Live Nexions.ru launcher is not the same-domain authenticated game');
 if(!gameCode.includes("from './start-zone.js?v=")||!houseCode.includes('export function buildHearthHouse'))
  throw Error('Live Nexions.ru is missing required spherical game modules');
 if(!SHA.test(publishedSha))throw Error('The website upstream-commit.txt is invalid');
 if(expectedSha){
  if(!SHA.test(expectedSha))throw Error('Invalid expected source SHA');
  if(publishedSha!==expectedSha.toLowerCase())
   throw Error('Website mirror is behind Nexgame/main: '+publishedSha.slice(0,10)+' != '+expectedSha.slice(0,10));
 }
 if(!sessionCode.includes("ACCOUNT_API='https://api.nexions.ru/api/ngw'")||
    !sessionCode.includes("AUTH_WORLD_URL='wss://api.nexions.ru/ws/nexgameworld/auth'")||
    !accountCode.includes("API='https://api.nexions.ru/api/ngw'")||
    !accountHtml.includes('connect-src https://api.nexions.ru;'))
  throw Error('Live account and game clients have not switched to the VPS');
 const failures=Number(health?.worldMetrics?.progressSaveFailures);
 if(!Number.isFinite(failures)||failures<0)
  throw Error('Save-failure metric is missing or invalid');
 if(failures>0)throw Error('Production progressSaveFailures is nonzero: '+failures);
 return {version:latest,publishedSha,players:Number(health.players)||0,
  progressSaveFailures:failures,serverReady:true};
}

export async function auditWithRetry(options={},{
 attempts=3,delayMs=20000,sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
}={}){
 let last;
 for(let n=0;n<attempts;n++){
  try{return await auditProduction(options)}
  catch(error){last=error;if(n+1<attempts)await sleep(delayMs)}
 }
 throw last;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const expectedSha=process.env.GITHUB_SHA||null;
 auditWithRetry({expectedSha}).then(report=>{
  console.log('NGW production OK:',JSON.stringify({...report,
   publishedSha:report.publishedSha.slice(0,12)}));
 }).catch(error=>{
  console.error('NGW production check failed:',error.message);
  process.exitCode=1;
 });
}
