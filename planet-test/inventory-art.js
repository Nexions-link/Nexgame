// Original NexGame item illustrations. No remote art or game-client textures.
// Every icon uses one self-contained SVG, so inventory/loot/trade can share it.
const wrap=(drawing,tint='#334240')=>'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="4" fill="#101719"/><path d="M0 0H64V53L0 64Z" fill="'+tint+'"/><path d="M2 2H62V62H2Z" fill="none" stroke="#e6cb8c" stroke-opacity=".18"/>'+drawing+'</svg>';
const wood='<path d="M13 55 46 11" stroke="#26180f" stroke-width="9" stroke-linecap="round"/><path d="M13 55 46 11" stroke="#a57743" stroke-width="5" stroke-linecap="round"/><path d="m13 48 7 5m-4-10 7 5" stroke="#d0af73" stroke-width="2"/>';
const ART={
 axe:wrap(wood+'<path d="M35 11C23 5 12 12 9 27c11-1 19 5 22 14 10-9 13-19 4-30Z" fill="#668180" stroke="#d4d9bb" stroke-width="2"/><path d="M9 27c13-4 21 8 22 14L24 31Z" fill="#d7dfd0"/><path d="m42 10 13 6-6 18-15-10Z" fill="#78938e" stroke="#d4d9bb" stroke-width="2"/><circle cx="36" cy="23" r="4" fill="#d8bd78"/>'),
 sword:wrap('<path d="m17 51 6-8" stroke="#a77a3f" stroke-width="8"/><path d="m25 43 27-34 4-2 1 7-25 34Z" fill="#8ca8a4" stroke="#d6e4cf" stroke-width="2"/><path d="m28 43 25-32" stroke="#f5f0cc" stroke-width="2"/><path d="m16 35 21 16" stroke="#362a21" stroke-width="8"/><path d="m16 35 21 16" stroke="#d1b46d" stroke-width="4"/><circle cx="14" cy="54" r="5" fill="#d1b46d"/>','#354653'),
 dagger:wrap('<path d="m18 50 7-9" stroke="#5f3224" stroke-width="9"/><path d="m18 50 7-9" stroke="#b57b4b" stroke-width="4"/><path d="M26 42 37 15 54 7 48 26 32 46Z" fill="#a8b8b0" stroke="#e1e5c8" stroke-width="2"/><path d="m29 40 20-26-15 29" fill="#5d777b"/><path d="m18 33 21 16" stroke="#dbc17b" stroke-width="5"/>','#3a3643'),
 bow:wrap('<path d="M13 8Q49 14 48 32T13 57" fill="none" stroke="#20170f" stroke-width="9"/><path d="M13 8Q49 14 48 32T13 57" fill="none" stroke="#b7874e" stroke-width="5"/><path d="M13 8 13 57" stroke="#e1cf98" stroke-width="1.5"/><path d="m8 43 45-24m-7-1 9-1-5 7" fill="none" stroke="#d4d8bd" stroke-width="2"/><path d="m38 28 5 6" stroke="#c9a364" stroke-width="5"/>','#304c34'),
 shield:wrap('<path d="m31 6 23 9-4 27-19 16L11 42 8 15Z" fill="#263236" stroke="#d1b675" stroke-width="4"/><path d="m31 12 16 7-3 21-13 11-14-11-3-21Z" fill="#69817c"/><path d="M31 13V49M15 24H47" stroke="#d0b478" stroke-width="5"/><circle cx="31" cy="29" r="7" fill="#495a58" stroke="#e0cc92" stroke-width="3"/>'),
 chest:wrap('<path d="m20 10 11 5 12-5 13 12-9 12-7-6 3 27H18l3-27-9 5-6-12Z" fill="#687e7e" stroke="#c0c9b4" stroke-width="2"/><path d="M22 12 31 22 41 12M21 28H42M21 37H42M20 46H42" fill="none" stroke="#d1bd87" stroke-width="2"/><path d="M31 23V51" stroke="#293b40" stroke-width="4"/>','#373e4b'),
 legs:wrap('<path d="M17 8H46l1 20-6 29H29l1-27-5 26H13l1-29Z" fill="#667f7c" stroke="#c7cab0" stroke-width="2"/><path d="m17 10 28 1M14 42h12m4 0h14M32 12l-2 18" stroke="#cab17b" stroke-width="3"/>','#393a47'),
 feet:wrap('<path d="m17 8 18 1-2 26 17 8 5 13H14l-4-10 7-13Z" fill="#805d3b" stroke="#d4bd82" stroke-width="2"/><path d="M17 14H34M16 23h17M15 42l20-4M14 50h38" stroke="#b9aa7d" stroke-width="4"/>','#423a31'),
 hands:wrap('<path d="M17 57 13 38l-3-17q2-6 6-2l6 13-4-20q2-6 6-1l5 18-1-21q3-5 6 0l4 23 3-17q4-4 6 1l-1 25q12-11 15-3L44 56Z" fill="#a17a4e" stroke="#d6c38b" stroke-width="2"/><path d="M18 47H43M20 52H43" stroke="#465452" stroke-width="4"/>','#343d3d'),
 waist:wrap('<path d="m5 21 54-2v27L5 44Z" fill="#765132" stroke="#a98c59" stroke-width="3"/><path d="M8 28h48M8 37h48" stroke="#ad8953" stroke-width="2"/><path d="M22 18h22v29H22Z" fill="#d9bb70" stroke="#433a2a" stroke-width="3"/><path d="M27 24h12v17H27Z" fill="#4b3d2c"/>','#40352d'),
 wrists:wrap('<path d="m17 12 30-3 8 39-32 10Z" fill="#7c8d85" stroke="#d9c78c" stroke-width="3"/><path d="m18 18 28-4m-25 14 27-5m-25 16 28-7m-26 17 28-8" stroke="#344a4a" stroke-width="3"/><path d="M33 12 43 52" stroke="#b6a373" stroke-width="4"/>'),
 feather:wrap('<path d="M13 55 29 32Q25 11 54 6q3 24-20 33Z" fill="#b1bfa8" stroke="#ebe0b6" stroke-width="1.5"/><path d="m13 55 35-38M29 34l16-1M33 29l18-5M32 28l1-11" stroke="#5b7771" stroke-width="2"/>','#334c45'),
 fang:wrap('<path d="M17 10 47 8Q49 45 19 57q12-27-2-47Z" fill="#c8be9d" stroke="#eee0b5" stroke-width="2"/><path d="M20 12 31 22Q36 39 21 53q22-17 22-42Z" fill="#a69c83"/>','#433f3b'),
 pelt:wrap('<path d="m16 7 14 6 16-6-3 13 13 7-10 10 5 18-18-6-15 9-1-16-11-8 13-12Z" fill="#8e7b65" stroke="#c8b590" stroke-width="2"/><path d="m19 19 8 11-10 7m22-18-6 14 11 5m-15 3 5 5" fill="none" stroke="#b5a58a" stroke-width="3"/>','#393c38'),
 cloth:wrap('<path d="m12 11 41 7-4 39-39-9Z" fill="#976658" stroke="#dab795" stroke-width="2"/><path d="m13 20 38 7M12 30l38 8M12 41l35 7M24 14l-3 36M38 17l-3 36" stroke="#5e4640" stroke-width="2"/>','#493736'),
 flower:wrap('<path d="M30 56 33 26M31 44Q9 48 14 32q15 0 17 12M32 38q19-21 24-6-8 12-24 6" fill="#6b9b52" stroke="#bbca83" stroke-width="1.5"/><path d="M33 22q-18-15-13-17 13-1 15 13Q44-1 49 8q5 8-9 16 19 1 9 10-9 5-16-7-9 17-17 5-3-8 17-10" fill="#dac37b" stroke="#f8e5a8" stroke-width="1.5"/><circle cx="33" cy="23" r="6" fill="#ac783e"/>','#2a4430'),
 root:wrap('<path d="M37 24Q15 19 13 41l-1 13q13-11 22-10 17-7 3-20Z" fill="#b19251" stroke="#dfc188" stroke-width="2"/><path d="M35 28 26 47m6-13-12 2m12 4 7-4" stroke="#695938" stroke-width="2"/><path d="m37 26 4-16q17-5 12 6-9 9-16 10M39 23Q18 7 30 5q10 2 9 18" fill="#75924c" stroke="#b7c77c" stroke-width="1.5"/>','#314231'),
 mushroom:wrap('<path d="m27 28 12-1 3 28H23Z" fill="#c0b79b" stroke="#e0d3af" stroke-width="2"/><path d="M9 31Q8 7 32 6q24 2 25 24-20 12-48 1Z" fill="#80719a" stroke="#cbb7cd" stroke-width="2"/><path d="m21 16 6-4m14 4 5 5m-12 4 4-5" stroke="#ddd2d7" stroke-width="4"/>','#383847'),
 gem:wrap('<path d="m21 9 24 3 13 20-22 27L7 33Z" fill="#658fa3" stroke="#d8d9b7" stroke-width="2"/><path d="m21 9 3 24L7 33m17 0 12 26 9-27 13 0M24 33l21-21m0 20L21 9" fill="none" stroke="#b4d1ca" stroke-width="2"/>','#34394c'),
 coins:wrap('<ellipse cx="31" cy="45" rx="23" ry="11" fill="#87632c" stroke="#d9ba67" stroke-width="2"/><ellipse cx="31" cy="40" rx="23" ry="10" fill="#d0ac52" stroke="#f6db83" stroke-width="2"/><ellipse cx="29" cy="30" rx="22" ry="10" fill="#a87e38" stroke="#ebcd75" stroke-width="2"/><ellipse cx="29" cy="25" rx="22" ry="10" fill="#d9b663" stroke="#f6e09a" stroke-width="2"/><path d="m29 17 6 7-7 8-7-7Z" fill="none" stroke="#a47832" stroke-width="2"/>','#443c27'),
 naracheFishBroth:wrap(
  '<path d="M25 25q-6-4 0-9t0-8m10 17q-6-5 0-9t0-9m9 20q-4-4 0-8" fill="none" stroke="#f8e6bf" stroke-linecap="round" stroke-width="2"/>'+
  '<path d="M9 34c2 15 10 21 23 22 13-1 21-7 23-22" fill="#80613f" stroke="#cfaa6d" stroke-width="2"/>'+
  '<ellipse cx="32" cy="33" rx="23" ry="9" fill="#e1af55" stroke="#f1d8a2" stroke-width="2"/>'+
  '<path d="m23 32 8-2 7 3-7 3z" fill="#fff0b5"/><path d="m15 33 4-2m24 3 5-2m-13-3 4 1" stroke="#779447" stroke-width="2" stroke-linecap="round"/>'+
  '<path d="M14 43q18 14 36 0" fill="none" stroke="#ab7f45" stroke-width="2"/>','#53432f'),
 emberDace:wrap(
  '<path d="M7 39q19 15 50 0l-8 13-27 4z" fill="#72804a" stroke="#bbc082" stroke-width="2"/>'+
  '<path d="M8 53 53 9" stroke="#1b2020" stroke-width="8" stroke-linecap="round"/>'+
  '<path d="M8 53 53 9" stroke="#cd9b55" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M13 30q-2-9 13-11c12-4 23-5 24 2 2 6-7 12-17 16q-13 6-20-7Z" fill="#d6924e" stroke="#ffdc8c" stroke-width="2"/>'+
  '<path d="m22 24 6 9m2-12 6 9m3-12 5 7" stroke="#6b402a" stroke-width="2.7" stroke-linecap="round"/>'+
  '<path d="M17 13 14 9m15 4 2-6m17 24 5 3" stroke="#f8be5b" stroke-width="2" stroke-linecap="round"/>','#51402f'),
 willowFishingRod:wrap(
  '<path d="M37 51q9-4 20 0m-16 5q7-2 14 0" fill="none" stroke="#74a39b" stroke-width="2" opacity=".8"/>'+
  '<path d="M11 55 31 32q14-18 25-23" fill="none" stroke="#241c16" stroke-width="8" stroke-linecap="round"/>'+
  '<path d="M11 55 31 32q14-18 25-23" fill="none" stroke="#e0b56d" stroke-width="4" stroke-linecap="round"/>'+
  '<path d="M12 54 24 40" stroke="#ad7448" stroke-width="8" stroke-linecap="round"/><path d="m11 50 6 5m-2-9 5 5m-2-9 5 5" stroke="#edcd91" stroke-width="2"/>'+
  '<path d="M55 10q-8 9-7 32" fill="none" stroke="#e2ead7" stroke-width="1.7"/><path d="M48 38v8" stroke="#ebe4be" stroke-width="2"/>'+
  '<circle cx="27" cy="42" r="6" fill="#6c837f" stroke="#d4cda0" stroke-width="2"/><circle cx="27" cy="42" r="2" fill="#293e3b"/>'+
  '<path d="M45 45q3-4 6 0v5q-3 5-6 0Z" fill="#e68154" stroke="#f9d1a2" stroke-width="1.5"/><path d="M45 47h6" stroke="#f9f0c4" stroke-width="2"/>','#2e4140'),
 naracheLakePerch:wrap(
  '<path d="m16 30-10-9 1 11-2 12 13-7" fill="#c56c42" stroke="#e5b47b" stroke-width="2"/>'+
  '<path d="m20 26 5-11 5 4 3-7 5 7 3-5 5 10" fill="#9ba86b" stroke="#e4d59e" stroke-width="2" stroke-linejoin="round"/>'+
  '<path d="m27 39 5 10 5-8m3-2 7 8 3-10" fill="#de8651" stroke="#f3b576" stroke-width="2" stroke-linejoin="round"/>'+
  '<path d="M15 31q9-12 25-10 13 0 18 11-8 12-24 13-11-1-19-9Z" fill="#a5a85c" stroke="#e9dd9e" stroke-width="2"/>'+
  '<path d="M16 35q19 7 40-2-6 9-21 11-10-1-19-8Z" fill="#dfce88"/>'+
  '<path d="m23 24 4 14m3-16 4 15m3-15 4 14m3-13 3 10" stroke="#43553a" stroke-width="3" stroke-linecap="round"/>'+
  '<circle cx="50" cy="29" r="3" fill="#fff1bc"/><circle cx="51" cy="29" r="1.6" fill="#202c27"/><path d="m55 35 3-2" stroke="#675737" stroke-width="1.8"/>','#394431'),
 reedCarp:wrap(
  '<path d="m16 32-10-11 1 11-2 13 15-8" fill="#884e3e" stroke="#e7ac78" stroke-width="2"/>'+
  '<path d="M18 28q6-15 22-13l9 7" fill="#9b5b3e" stroke="#d99866" stroke-width="2"/>'+
  '<path d="M16 32q12-21 31-12c6 3 10 7 11 13-1 8-7 13-15 14-13 1-23-4-27-9Z" fill="#c38a53" stroke="#f1c891" stroke-width="2"/>'+
  '<path d="M17 37q17 7 39-2-3 10-13 11-17 1-26-8Z" fill="#edc078"/>'+
  '<path d="M23 27q5 3 0 8m7-12q5 4 0 9m7-10q6 4 1 9m-11 2q6 3 1 8m6-10q6 3 2 9m5-9q6 3 2 9" fill="none" stroke="#8e563b" stroke-width="2" stroke-linecap="round"/>'+
  '<path d="m35 40 6 6 4-7" fill="#aa6347" stroke="#e5a56e" stroke-width="1.6"/>'+
  '<circle cx="51" cy="29" r="3.1" fill="#ffe9ad"/><circle cx="52" cy="29" r="1.65" fill="#33221f"/><path d="M55 34q4 5 6 2" fill="none" stroke="#6b4937" stroke-width="1.8" stroke-linecap="round"/>','#4b382d'),
 silverfinDace:wrap(
  '<path d="m17 32-12-9 4 10-3 11 13-7" fill="#769eb5" stroke="#becfdd" stroke-width="2" stroke-linejoin="round"/>'+
  '<path d="m26 27 9-9 7 8m-11 11 4 9 8-7" fill="#6e96ab" stroke="#c1d5de" stroke-width="2"/>'+
  '<path d="M16 31q16-10 29-8 7 2 14 9-9 7-20 9-12 1-23-6Z" fill="#a7c7ce" stroke="#e5eddb" stroke-width="2"/>'+
  '<path d="M17 32q15-9 28-8 7 2 11 6-14-1-27 5Z" fill="#58829c"/>'+
  '<path d="M19 35q17 1 34-3" stroke="#f1efd8" stroke-width="2.5" stroke-linecap="round"/>'+
  '<path d="M45 27q-3 5 0 10" fill="none" stroke="#6b91a1" stroke-width="1.6"/><circle cx="51" cy="29" r="2.8" fill="#e9ece0"/><circle cx="52" cy="29" r="1.5" fill="#223244"/>'+
  '<path d="m21 48 10 1m5-35 10 2" stroke="#6a91a6" stroke-width="1.5" stroke-linecap="round" opacity=".75"/>','#2d4256'),
 bag:wrap('<path d="M20 16V12q12-14 24 0v5" fill="none" stroke="#c19b5e" stroke-width="5"/><path d="M14 16h36l6 39H8Z" fill="#7e5637" stroke="#bc9a60" stroke-width="3"/><path d="M13 24q19 8 39-1M17 34H47v17H17Z" fill="#a57a45" stroke="#412d1f" stroke-width="2"/><path d="M29 24h8v15h-8Z" fill="#dfc07c"/>','#42372b')
};
const MATERIAL={emberDace:'emberDace',naracheFishBroth:'naracheFishBroth',willowFishingRod:'willowFishingRod',naracheLakePerch:'naracheLakePerch',reedCarp:'reedCarp',silverfinDace:'silverfinDace',feather:'feather',giantFeather:'feather',down:'feather',beak:'fang',wolfFang:'fang',wolfPelt:'pelt',banditCloth:'cloth',meadowFlower:'flower',sunRoot:'root',moonMushroom:'mushroom',charm:'gem',banditSeal:'coins',coins:'coins',banditDagger:'dagger'};
export function itemArtwork(id,definition={}){
 if(id==='healingPotion')return wrap('<path d="M24 7h16v16q17 12 11 29-18 10-35 0-6-18 8-29Z" fill="#6a282f" stroke="#d7b37c" stroke-width="2"/><path d="M19 35h28l1 13q-15 8-30 0Z" fill="#c45453"/><path d="M23 8h18" stroke="#b89359" stroke-width="6"/><path d="M24 29q-8 9-5 16" fill="none" stroke="#f0bd99" stroke-width="3"/>','#49343c');
 return ART[MATERIAL[id]||definition.weaponKind||definition.slot]||ART.gem;
}
export const backpackArtwork=ART.bag;
export function createItemIcon(document,id,definition,className='wow-item-icon'){
 const icon=document.createElement('span');icon.className=className;
 icon.setAttribute('aria-hidden','true');icon.innerHTML=itemArtwork(id,definition);return icon;
}
