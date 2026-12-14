import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const origin=process.env.NGW_SMOKE_ORIGIN||'http://127.0.0.1:8765';
const prefix=process.env.NGW_SMOKE_PREFIX||'/nexgameworld/';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const context=await browser.newContext({viewport:{width:393,height:740},hasTouch:true,isMobile:true});
 const page=await context.newPage(),errors=[],outside=[];
 page.on('pageerror',error=>errors.push(error.message));
 await context.route('**/*',route=>{
  if(new URL(route.request().url()).origin===origin)return route.continue();
  outside.push(route.request().url());return route.abort();
 });
 await page.addInitScript(()=>{globalThis.WebSocket=class{constructor(){throw Error('Standalone opened a socket');}};});
 await page.goto(origin+prefix+'solo-start.html');
 assert.equal(await page.locator('input[type=password]').count(),0);
 await page.getByRole('button',{name:'Войти в игру'}).tap();
 await page.locator('#characterName').fill('Лесной Ветер');
 await page.getByRole('button',{name:'Играть',exact:true}).tap();
 const initialized=()=>document.querySelector('#failure')?.textContent.trim()||document.querySelector('#loading')?.classList.contains('is-done');
 await page.waitForFunction(initialized,{},{timeout:100000});
 assert.equal((await page.locator('#failure').textContent()).trim(),'');
 assert.equal(await page.locator('#playerName').textContent(),'Лесной Ветер');
 assert.equal(await page.locator('#onlineStatus,#partyOpen,#allyFrame').count(),0);
 await page.getByRole('button',{name:/Рюкзак/}).tap();
 await page.locator('.inventory-slot.occupied').first().tap();
 await page.getByRole('button',{name:'Надеть',exact:true}).tap();
 await page.waitForFunction(()=>document.querySelectorAll('.inventory-slot.occupied').length===1,{},{timeout:20000});
 await page.reload({timeout:100000});
 await page.waitForFunction(initialized,{},{timeout:100000});
 assert.equal((await page.locator('#failure').textContent()).trim(),'');
 assert.equal(await page.locator('#playerName').textContent(),'Лесной Ветер');
 await page.getByRole('button',{name:/Рюкзак/}).tap();
 await page.waitForFunction(()=>document.querySelectorAll('.inventory-slot.occupied').length===1,{},{timeout:20000});
 assert.deepEqual(errors,[]);
 assert.deepEqual(outside,[]);
}finally{await browser.close();}
