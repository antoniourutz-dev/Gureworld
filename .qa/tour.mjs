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
async function three(w) {
  const p=await session(1170,780);
  await test(p,'world-'+w,async()=>{
    await p.locator('.v-pin-'+w).click();
    const tongue=w==='english'||w==='french';
    if(w==='english') await p.locator('.lab-visit').click();
    else if(!tongue) await p.locator('.studio .st-actions').getByRole('button',{name:'3D'}).click();
    const big=p.getByTestId(tongue?'grand-open':'world-next');
    await big.waitFor({timeout:75000});
    const skip=p.locator('[data-testid="onboarding-guide"] button').first();
    if(await skip.isVisible())await skip.click();
    await p.waitForTimeout(1400);
    await shot(p,'city'+w);
    await big.click({timeout:30000});
    await p.getByTestId('grand-level-0').waitFor({timeout:30000});
    console.log('MENU',w,(await p.locator('.grand-card').innerText()).slice(0,320));
    if(['ku','french','arte'].includes(w)) await shot(p,'intro'+w);
    await p.getByTestId('grand-level-0').click({timeout:30000});
    await p.locator('.grand-top').waitFor({timeout:30000});
    await p.waitForTimeout(2300);
    console.log('PLAY',w,(await p.locator('.grand-top').innerText()).slice(0,160));
    await shot(p,'game'+w);
  });
  await p.context().close();
}
try {
 const batch=process.env.GROUP==='a' ? worlds.slice(0,4):[...worlds.slice(4),'french'];
 for(const w of batch) await three(w);
}finally{await browser.close()}
console.log('RESULT '+JSON.stringify(errors));
assert.equal(errors.length,0);