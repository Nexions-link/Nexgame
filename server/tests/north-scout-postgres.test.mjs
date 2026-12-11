import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {createEconomyStore} from '../economy-store.js';
import {createProgressStore} from '../progress-store.js';
import {localToNormal} from '../spherical-pve.js';
import {NORTH_SCOUT_CAMP as camp,NORTH_SCOUT_FORK as fork,NORTH_SCOUT_CROSSING as bridge,
 NORTH_SCOUT_RIDGE_MARK as mark,NORTH_SCOUT_SUPPLY as supply} from '../../planet-test/north-scout-survey.js';
const connectionString=process.env.NGW_PROGRESS_TEST_DATABASE;
test('Postgres north scout: both options survive rejoin and a simultaneous hand-in pays once',
 {skip:!connectionString,timeout:60000},async()=>{
 const pool=new pg.Pool({connectionString,max:5,ssl:false});
 let now=1000;
 const options={pool,northScoutNow:()=>now},first=createEconomyStore(options),rejoin=createEconomyStore(options);
 const read=createProgressStore({pool}),accounts=[];
 try{
  for(const name of ['001_accounts_characters.sql','002_auth_rate_limits.sql','003_progress_event_ledger.sql',
   '004_economy_quests.sql','005_mentor_evidence.sql'])
   await pool.query(await readFile(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const account=async suffix=>{
   const {id}=(await pool.query(
    "INSERT INTO ngw_accounts(username,password_hash) VALUES($1,'CI-only-test') RETURNING id",
    ['north'+suffix+randomUUID().replace(/-/g,'').slice(0,7)])).rows[0];
   accounts.push(id);
   return id;
  };
  const owner=await account('a'),stranger=await account('b');
  for(const kind of ['crossing','ridge']){
   const {id}=((await pool.query('INSERT INTO ngw_characters(account_id,nickname) VALUES($1,$2) RETURNING id',
    [owner,(kind==='crossing'?'Мост ':'Склон ')+randomUUID().slice(0,8)])).rows)[0];
   const expedition={stage:2,visited:[false,false,false]};
   await pool.query('INSERT INTO ngw_character_progress(character_id,level,quests) VALUES($1,5,$2::jsonb)',
    [id,JSON.stringify({expedition})]);
   const call=(store,rev,p,action,extra={})=>store.northScoutAction({
    accountId:owner,characterId:id,expectedRevision:rev,action,
    context:{normal:localToNormal(p.x,p.z,261),radius:261,inCombat:false},...extra});
   await assert.rejects(()=>call(first,0,camp,'accept',{accountId:stranger}),e=>e.status===404);
   const started=await call(first,0,camp,'accept');
   assert.equal(started.progress.quests.northScout.stage,1);
   const chosen=await call(rejoin,1,fork,'choose',{route:kind});
   assert.equal(chosen.progress.quests.northScout.route,kind);
   let rev;
   if(kind==='crossing'){
    const armed=await call(first,2,bridge,'arm');rev=armed.progress.revision;
    assert.equal((await read.load(owner,id)).quests.northScout.armedAt,1000);
    await assert.rejects(()=>call(rejoin,rev,bridge,'cross'),{code:'north_scout_wait_for_signal'});
    now=3200;
    rev=(await call(rejoin,rev,bridge,'cross')).progress.revision;
   }else{
    rev=(await call(rejoin,2,mark,'read')).progress.revision;
    await assert.rejects(()=>call(first,rev,supply,'finish',{symbol:'water'}),{code:'north_scout_wrong_symbol'});
   }
   const done=await Promise.allSettled([first,rejoin].map(s=>call(s,rev,supply,'finish',{symbol:'peak'})));
   assert.equal(done.filter(x=>x.status==='fulfilled').length,1);
   assert.equal(done.filter(x=>x.status==='rejected'&&x.reason.code==='stale_revision').length,1);
   const saved=await read.load(owner,id);
   assert.equal(saved.gold,started.progress.gold+32);
   assert.deepEqual(saved.quests.expedition,expedition);
   assert.equal(saved.quests.northScout.stage,4);
   const ledger=await pool.query('SELECT event_key FROM ngw_progress_events WHERE character_id=$1',[id]);
   assert.deepEqual(ledger.rows,[{event_key:'north-scout:depot:v1'}]);
  }
 }finally{
  try{if(accounts.length)await pool.query('DELETE FROM ngw_accounts WHERE id=ANY($1::uuid[])',[accounts]);}
  finally{await pool.end();}
 }
});
