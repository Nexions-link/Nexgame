// A separate lakeside station. Its circle never grants fishing access.
export const NARACHE_SMOKEHOUSE=Object.freeze({
 x:28.5,z:8,range:2.9,title:'Коптильня Нараче'
});
export const SMOKEHOUSE_DURATION=45_000;
export const SMOKEHOUSE_MAX_BATCH=3;
export const SMOKED_PERCH=Object.freeze({
 id:'smokedNarachePerch',name:'Копчёный нарачский окунь',healing:32,skillRequired:3,ingredient:'naracheLakePerch'
});
export const validSmokehouseBatch=qty=>Number.isSafeInteger(qty)&&qty>=1&&qty<=SMOKEHOUSE_MAX_BATCH;
export function smokehouseView(job,serverNow){
 if(!job)return {phase:'empty',seconds:0,portions:0};
 const seconds=Math.max(0,Math.ceil((job.readyAt-serverNow)/1000));
 return {phase:seconds>0?'smoking':'ready',seconds,portions:job.qty};
}
