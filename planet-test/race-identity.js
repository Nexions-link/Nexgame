// "hornfolk" is the persisted race key, including for pre-remaster characters.
// Do not change the key in requests, saved characters, or online packets.
export function raceDisplayName(raceId, fallback='Кремнеход'){
 return raceId==='orc'?'Орк':raceId==='hornfolk'?'Кремнеход':fallback;
}
