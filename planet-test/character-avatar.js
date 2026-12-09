import {createOrc,equipHunterVisual} from './orc-avatar.js?v=64658';
import {createFlintwalker} from './flintwalker-avatar.js?v=64673';

export function createCharacterAvatar(THREE,scene,{raceId='hornfolk',classId='warrior',...options}={}){
 const actor=raceId==='orc'?createOrc(THREE,scene):createFlintwalker(THREE,scene,options);
 actor.root.userData.classId=classId;
 if(classId==='hunter')equipHunterVisual(THREE,actor);
 return actor;
}
