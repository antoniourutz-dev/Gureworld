import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const errors=[];
const worlds=['ku','zientzia','natura','bira','doinu','historia','arte','english'];
async function session(width,height){
  const c=await browser.newContext({locale:'es-ES',viewport:{width,height},deviceScaleFactor:0.65});
  const p=await c.newPage();
  p.setDefaultTimeout(10500);
  p.on('pageerror',e=>{errors.push(e.message); console.log('ERROR_UI',e.message.slice(0,250))});
  await p.goto('http://127.0.0.1:4173/');
  await p.getByTestId('character-confirm').click({timeout:30000});
  await p.getByTestId('play-free').waitFor();
  return p;
}
async function shot(p,n){
 const b=await p.screenshot({type:'jpeg',quality:57,animations:'disabled',timeout:16000});
 const chunks=b.toString('base64').match(/.{1,6000}/g);
 chunks.forEach((s,i)=>console.log('SNAP_'+n+'_'+i+' '+s));
}
const test=async (p,n,fn)=>{
 try {await fn();console.log('PASS '+n)}
 catch(e){errors.push(n);console.log('FAIL_UI '+n+' '+String(e).slice(0,460)+' '+(await p.locator('body').innerText()).slice(-330));await shot(p,'fail'+n).catch(()=>{})}
};
async function tour(p,mobile=false) {
  const close=async()=>p.locator('dialog[open] > .v-close').last().click();
  for(const w of worlds) {
    await test(p,(mobile?'phone':'map')+w,async()=>{
      await p.locator('.v-pin-'+w).click();
      if(w==='english'){
        await p.locator('.echo-mode').waitFor();
        await p.locator('.echo-mode button').last().click();
        for(let i=0;i<3;i++) {
          await p.locator('.lab-places button').nth(i).click();
          await p.locator('.lab-panel').waitFor();
          console.log('CHECK english',i,(await p.locator('.lab-panel').innerText()).slice(0,150));
        }
      } else {
        const d=p.locator('.studio[open]');
        await d.waitFor();
        for(let i=0;i<3;i++) {
          await d.locator('.st-levels button').nth(i).click();
          const msg=await d.locator('.st-task').innerText();
          assert.ok(msg.trim().length>8);
          console.log('CHECK '+w+' '+i+' '+msg.slice(0,100));
          if(i===0 && (!mobile||w==='arte'||w==='ku'))await shot(p,(mobile?'m':'d')+w);
          if(i===0&&w==='ku'){
            const plank=d.locator('.br-pieces button').first();
            await plank.click();await plank.click();await d.locator('.st-win').waitFor();
          }
        }
        await d.locator('.lab-door').click();
        const lab=p.locator('.lab-sheet[open]');
        for(let i=0;i<3;i++){
          await lab.locator('.lab-levels button').nth(i).click();
          await lab.locator('.lab-question h3').waitFor();
          await lab.locator('.lab-question button').first().click();
          await lab.locator('.lab-question h3').waitFor({state:'hidden'});
        }
        await close();
        await d.locator('.st-actions button:not(.st-mission)').first().click();
        await p.locator('.adv-play').waitFor();
      }
      await close();
    });
    if(await p.locator('dialog[open]').count()) await p.reload();
  }
}
try {
  const p=await session(1280,850);await tour(p);await p.close();
  const phone=await session(390,844);await tour(phone,true);await phone.close();
  const city=await session(1024,740);
  await test(city,'airfield',async()=>{
    await city.getByTestId('play-free').click();
    const garage=city.getByTestId('hud-vehicle');
    await garage.waitFor({timeout:60000});
    const skip=city.locator('[data-testid="onboarding-guide"] button').first();
    if(await skip.isVisible())await skip.click();
    await garage.click();
    await city.getByTestId('vehicle-helikoptero').click();
    await city.locator('.city-prompt-btn').filter({hasText:'helicóptero'}).waitFor({timeout:60000});
    await shot(city,'helipad');
    await city.keyboard.press('e');
    await city.keyboard.down('Space');
    try{await city.locator('.sky-race').filter({hasText:'Correo'}).waitFor({timeout:60000})} finally{await city.keyboard.up('Space')}
    await shot(city,'flight');
    await city.keyboard.down('q');await city.waitForTimeout(5000);await city.keyboard.up('q');
    await city.keyboard.press('v');
  });
  await city.close();
} finally {await browser.close()}
console.log('RESULT '+JSON.stringify(errors));
assert.equal(errors.length,0);
