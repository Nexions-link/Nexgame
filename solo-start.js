const key='ngw-solo-character-v1';
const start=document.querySelector('#start'),form=document.querySelector('#characterForm');
const input=document.querySelector('#characterName'),race=document.querySelector('#race'),role=document.querySelector('#role');
const error=document.querySelector('#localError');
const showError=text=>{error.textContent=text;error.hidden=!text;};
try{
 const previous=JSON.parse(localStorage.getItem(key)||'null');
 if(previous?.name){input.value=previous.name;race.value=previous.raceId;role.value=previous.classId;}
}catch{}
start.addEventListener('click',()=>{start.hidden=true;form.hidden=false;input.focus();});
form.addEventListener('submit',event=>{
 event.preventDefault();
 const name=input.value.normalize('NFC').trim().replace(/\s+/gu,' ');
 if(!/^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ’'-]{2,23}$/u.test(name)){
  showError('Введите имя от 3 до 24 символов: буквы, цифры, пробел, дефис или апостроф.');input.focus();return;
 }
 try{localStorage.setItem(key,JSON.stringify({name,raceId:race.value,classId:role.value}));}
 catch{showError('Браузер не разрешил сохранять данные. Проверь настройки хранилища.');return;}
 location.assign('./planet-test/?play=1');
});
