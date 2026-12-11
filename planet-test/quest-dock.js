// Configuration shared by the world controls and the NPC/journal window.
// It does not change gameplay ranges or server actions.
import {INTERACTION_RANGE} from './interaction-targeting.js?v=64684';
const SPEAKER_KINDS=new Set(['mentor','herbalist','banditQuest','expedition','scoutLantern','northScoutFork','northScoutBridge','northScoutRidge','northScoutDepot']);
export const isQuestSpeaker=kind=>SPEAKER_KINDS.has(kind);
export const isQuestDock=kind=>kind==='quests'||isQuestSpeaker(kind);
export const questDockAllowsWorld=modal=>modal?.hidden!==false||isQuestDock(modal.dataset?.kind);

export function isQuestSpeakerInReach(speaker,kind,distance){
 if(!isQuestSpeaker(kind)||speaker?.kind!==kind||!speaker.root?.visible)return false;
 const meters=distance(speaker);
 return Number.isFinite(meters)&&meters<=INTERACTION_RANGE[kind];
}

// The viewport's top panels and bottom controls have fixed layouts, but they
// change heights on mobile. Measure only while the dock is visible.
export function positionQuestDock(modal,doc,height,width){
 const box=id=>{
  const el=doc.getElementById(id);
  const r=el&&!el.hidden?el.getBoundingClientRect():null;
  return r?.height>0?r:null;
 };
 const navs=['hudTop','top','planetVersionBadge'].map(box).filter(Boolean);
 const top=Math.max(8,...navs.map(r=>Math.ceil(r.bottom)+8));
 const stick=box('stick'),bar=box('actionsBar'),tools=box('hotbarUtilities');
 const bottom=Math.min(height,stick?.top??height,tools?.top??height,bar?.top??height)-8;
 const tight=bottom-top<145&&!!stick&&width<660;
 const low=Math.min(height,tools?.top??height,bar?.top??height)-7;
 const end=tight?low:bottom;
 modal.classList.toggle('quest-dock-tight',tight);
 modal.style.setProperty('--quest-dock-top',Math.round(Math.min(top,Math.max(14,end-110)))+'px');
 modal.style.setProperty('--quest-dock-height',Math.max(110,Math.floor(end-top))+'px');
 modal.style.setProperty('--quest-dock-stick-end',Math.ceil(stick?.right??0)+'px');
}
