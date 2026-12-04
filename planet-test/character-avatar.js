import {createOrc,equipHunterVisual} from './orc-avatar.js?v=64609';
import {createFlintwalker} from './flintwalker-avatar.js?v=64642';

export function createCharacterAvatar(THREE,scene,{raceId='hornfolk',classId='warrior',...options}={}){
 const actor=raceId==='orc'?createOrc(THREE,scene):createFlintwalker(THREE,scene,options);
 actor.root.userData.classId=classId;
 if(classId==='hunter')equipHunterVisual(THREE,actor);
 return actor;
}
