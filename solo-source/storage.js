import {PGlite} from './vendor/index.js';
import schema from './schema.sql';
import {createProgressStore} from '../server/progress-store.js';
import {createEconomyStore} from '../server/economy-store.js';

const DB='idb://nexgameworld-solo-v1';
const LOCAL_OWNER='86765d3e-80f3-4f98-93a4-4d3e94d88dca';
export const PROFILE_KEY='ngw-solo-character-v1';
export function normalizeName(value){
 const name=typeof value==='string'?value.normalize('NFC').trim().replace(/\s+/gu,' '):'';
 return /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} '\u2019-]{2,23}$/u.test(name)?name:'';
}
function poolFor(db){
 let tail=Promise.resolve();
 let open=true;
 const exclusiveConnect=async()=>{
  if(!open)throw Error('Local database closed');
  const previous=tail;let unlock;
  tail=new Promise(done=>{unlock=done});
  await previous;
  let released=false;
  return {async query(sql,params=[]){
   if(released)throw Error('Released local transaction');
   const result=await db.query(sql,params);
   for(const row of result.rows??[])for(const [key,value] of Object.entries(row)){
    if(value instanceof Uint8Array)Object.defineProperty(value,'equals',{value:other=>
     other instanceof Uint8Array&&other.length===value.length&&value.every((b,i)=>b===other[i])});
   }
   return {...result,rowCount:result.rows?.length||result.affectedRows||0};
  },release(){if(!released){released=true;unlock();}}};
 };
 return {connect:exclusiveConnect,async query(...args){const c=await exclusiveConnect();try{return await c.query(...args)}finally{c.release()}},
  async close(){open=false;await tail;await db.close();}};
}
async function claimLock(){
 if(!navigator.locks?.request)throw Error('Этот браузер не поддерживает безопасные локальные сохранения');
 let complete,release;
 const availability=new Promise(done=>{complete=done});
 const hold=new Promise(done=>{release=done});
 const lockRequest=navigator.locks.request(DB,{ifAvailable:true},async lock=>{
  complete(!!lock);
  if(lock)await hold;
 }).catch(()=>complete(false));
 if(!await availability)throw Error('Игра уже открыта в другой вкладке. Закрой её и попробуй снова.');
 return async()=>{release();await lockRequest;};
}
export async function openStandaloneSave(selection){
 const name=normalizeName(selection?.name);
 if(!name)throw Error('Введите имя от 3 до 24 символов');
 const releaseLock=await claimLock();
 let db,pool;
 try{
  db=new PGlite(DB);
  await db.waitReady;
  await db.exec('CREATE TABLE IF NOT EXISTS ngw_local_schema (version INTEGER PRIMARY KEY)');
  const version=await db.query('SELECT version FROM ngw_local_schema WHERE version=1');
  if(!version.rows.length){
   // The schema scripts contain their own transaction delimiters.
   await db.exec(schema);
   await db.exec('INSERT INTO ngw_local_schema (version) VALUES (1)');
  }
  pool=poolFor(db);
  const c=await pool.connect();let id;
  try{
   await c.query('BEGIN');
   // Synthetic identifier only for reusing common progression rules. No credential or auth UI.
   await c.query("INSERT INTO ngw_accounts(id,username) VALUES($1,'local-profile') ON CONFLICT DO NOTHING",[LOCAL_OWNER]);
   const existing=await c.query('SELECT id,nickname,race_id,class_id FROM ngw_characters WHERE account_id=$1 AND lower(nickname)=lower($2) AND deleted_at IS NULL',[LOCAL_OWNER,name]);
   let character=existing.rows[0];
   if(!character){
    const race=selection.raceId==='orc'?'orc':'hornfolk';
    const role=selection.classId==='hunter'?'hunter':'warrior';
    const created=await c.query('INSERT INTO ngw_characters(account_id,nickname,race_id,class_id) VALUES($1,$2,$3,$4) RETURNING id,nickname,race_id,class_id',[LOCAL_OWNER,name,race,role]);
    character=created.rows[0];
    await c.query('INSERT INTO ngw_character_progress(character_id) VALUES($1)',[character.id]);
   }
   await c.query("INSERT INTO ngw_shared_chests(chest_id,slots) VALUES($1,$2::jsonb) ON CONFLICT DO NOTHING",[character.id,JSON.stringify(Array(18).fill(null))]);
   await c.query('COMMIT');
   id=character;
  }catch(error){await c.query('ROLLBACK').catch(()=>{});throw error}finally{c.release()}
  const progressStore=createProgressStore({pool,connectionString:''});
  const economyStore=createEconomyStore({pool,connectionString:'',chestId:id.id});
  await progressStore.initializeStarterPack(LOCAL_OWNER,id.id);
  const saved=await progressStore.load(LOCAL_OWNER,id.id);
  const character={accountId:LOCAL_OWNER,characterId:id.id,nickname:id.nickname,raceId:id.race_id,classId:id.class_id};
  return {profile:{...saved,...character},trustedCharacter:{...character,progress:saved},progressStore,economyStore,
   async close(){try{await pool.close()}finally{await releaseLock()}}};
 }catch(error){try{if(pool)await pool.close();else if(db)await db.close()}catch{}finally{await releaseLock()}throw error;}
}
