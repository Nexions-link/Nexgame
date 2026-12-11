// North of the existing scout camp. Survey geometry is shared by the UI and
// server rules. These positions do not alter any world collision or spawn.
import {forestLocalPoint,forestTrailLatitude} from './whispering-forest.js';
const at=(lon,lat,range)=>{
 const p=forestLocalPoint(lon,lat);
 return Object.freeze({lon,lat,x:p.x,z:p.z,range});
};
export const NORTH_SCOUT_ID='north-scout';
export const NORTH_SCOUT_NAME='Олений ключ';
export const NORTH_SCOUT_LEVEL=5;
export const NORTH_SCOUT_CAMP=at(.86,forestTrailLatitude(.86),4.7);
export const NORTH_SCOUT_FORK=at(.884,.002,2.7);
export const NORTH_SCOUT_CROSSING=at(.902,.036,2.65);
export const NORTH_SCOUT_RIDGE_MARK=at(.879,.051,2.65);
export const NORTH_SCOUT_SUPPLY=at(.919,.060,3.0);
export const NORTH_SCOUT_ROUTES=Object.freeze({
 crossing:Object.freeze([NORTH_SCOUT_FORK,at(.897,.023,0),NORTH_SCOUT_CROSSING,at(.905,.047,0),NORTH_SCOUT_SUPPLY]),
 ridge:Object.freeze([NORTH_SCOUT_FORK,NORTH_SCOUT_RIDGE_MARK,at(.903,.084,0),at(.921,.084,0),NORTH_SCOUT_SUPPLY])
});
export const NORTH_SCOUT_SYMBOLS=Object.freeze(['leaf','water','peak']);
export const NORTH_SCOUT_SIGNAL=Object.freeze({opensMs:2100,closesMs:7500});
export const NORTH_SCOUT_REWARD=Object.freeze({xp:180,gold:32});

export function northScoutSignalPhase(armedAt,now){
 if(!Number.isSafeInteger(armedAt)||armedAt<0||!Number.isSafeInteger(now)||now<armedAt)return 'idle';
 const age=now-armedAt;
 return age<NORTH_SCOUT_SIGNAL.opensMs?'waiting':
  age<=NORTH_SCOUT_SIGNAL.closesMs?'clear':'expired';
}

// Client-facing projection, not permission to change progress. Keep the
// destination and instructions together for journal, dock, and map reuse.
export function northScoutObjective(raw){
 const q=raw&&typeof raw==='object'?raw:{};
 const next=(point,title,text)=>({point,title,text});
 if(q.stage===1)return next(NORTH_SCOUT_FORK,'Развилка у лагеря',
  'Выбери короткий мостик или обход по гребню. Поменять решение можно у указателя, пока не разведаешь путь.');
 if(q.stage===2&&q.route==='crossing')return next(NORTH_SCOUT_CROSSING,'Мостик над ключом',
  'Проверь сигнальную ленту. Когда она покажет, что можно идти, отметь проход и продолжай к складу.');
 if(q.stage===2&&q.route==='ridge')return next(NORTH_SCOUT_RIDGE_MARK,'Гребень над ключом',
  'Найди знак на обочине и запомни его. На складе такой же знак стоит на нужном ящике.');
 if(q.stage===3)return next(NORTH_SCOUT_SUPPLY,'Полевой склад',
  q.route==='ridge'?'Отыщи ящик со знаком, который видел на гребне.':'Дойди от мостика до полевого склада и отметь доставку.');
 if(q.stage===4)return next(null,'Путь разведан','Разведчики теперь знают, как добраться до склада.');
 return next(NORTH_SCOUT_CAMP,'Поручение Дальнего Ветра',
  'У старого ключа спрятан припас. Дальний Ветер ищет разведчика, который проверит одну из дорог.');
}
