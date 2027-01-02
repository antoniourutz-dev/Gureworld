async function district(w){
 const phone=w==='arcade'||w==='fun';
 const p=await session(phone?412:1170,phone?875:780);
 p.setDefaultTimeout(16000);
 const el=id=>p.getByTestId(id);
 const act=async target=>{await target.waitFor();await target.evaluate(node=>node.click())};
 const hit=id=>act(el(id));
 const skip=async()=>{const btn=p.locator('[data-testid="onboarding-guide"] button').first();if(await btn.isVisible())await btn.click();await p.waitForTimeout(1000)};
 await test(p,'world-district-'+w,async()=>{
  await p.waitForTimeout(700);
  if(['zientzia','natura','historia','arcade','fun'].includes(w)){
    await p.evaluate(()=>{const k='ikasigune_world_v01_state';const game=JSON.parse(localStorage.getItem(k));if(!game)return;game.pedagogical.grand.stars={zientzia:[3,3,0],natura:[3,3,0],historia:[3,3,0],ku:[3,3,0],bira:[3,3,0]};game.pedagogical.grand.fun.tokens=5;localStorage.setItem(k,JSON.stringify(game));});
    await p.reload();await el('play-free').waitFor();
  }
  if(phone){
   await hit('play-free');await el('phone-menu').waitFor({timeout:75000});await skip();
   await hit('phone-menu');await hit('phone-travel');await hit('trip-arcade');
   await el('phone-guide').waitFor({timeout:65000});await p.waitForTimeout(3100);await hit('phone-guide');
   if(w==='fun'){
   for(const id of ['blokeak','zerura','pilota','rallya']){
    await hit('arcade-'+id);
    await el('fun-arcade').waitFor({timeout:35000});
    if(await el('fun-play').isVisible()){await hit('fun-play');if(id==='rallya') await p.locator('.fun-stage.rallya canvas').first().waitFor({timeout:65000});else await el('fun-score').waitFor({timeout:40000});await p.waitForTimeout(2500);await shot(p,'fun'+id);console.log('SKILL',id,(await el('fun-arcade').innerText()).slice(0,100));if(!(await el('fun-close').isVisible()))await act(p.locator('.fun-round:not(.close)').first())}
    else {console.log('LOCKED',id);await shot(p,'locked'+id)}
    await hit('fun-close');await el('fun-arcade').waitFor({state:'hidden'});
    await hit('phone-guide');
   }
   return;
   }
   await hit('arcade-more');await p.locator('.field-guide[open]').waitFor();await shot(p,'arcade');
   assert.equal(await p.locator('.field-stops button').count(),7);
      for (const id of ['ku','bira','natura','zientzia','doinu','historia']){
    await hit('arcade_cabinet_'+id);
    await el('cabinet-start').waitFor();
    if(id==='ku')await shot(p,'arcadeku');
    await hit('cabinet-start');
    await el('cabinet-play').waitFor();
    await p.waitForTimeout(2500);
    if(['zientzia','natura','historia'].includes(id)){
      const rect=await el('cabinet-play').locator('.touch-none').boundingBox();
      await p.touchscreen.tap(rect.x+rect.width*.65,rect.y+rect.height*.62);
      await p.waitForTimeout(450);
    }
    if(id==='ku'){
      const box=await el('cabinet-play').locator('.cabinet-meteor').evaluate(el=>{
        const area=el.parentElement.getBoundingClientRect(), r=el.getBoundingClientRect();
        return r.left>=area.left && r.right<=area.right;
      });
      assert.ok(box);
    }
    await shot(p,'play'+id);
    console.log('CABINET',id,(await el('cabinet-play').innerText()).slice(0,100));
    await hit('cabinet-close');
    await el('cabinet-play').waitFor({state:'hidden'});
    await hit('phone-guide');await hit('arcade-more');
   }
   await hit('arcade_cabinet_korrika');await el('korrika-arcade-modal').waitFor();await p.waitForTimeout(3600);await shot(p,'korrika');
   console.log('CABINET Korrika');
   return;
  }
  await act(p.locator('.v-pin-'+w));
  if(w!=='french') await act(p.locator('.studio .st-actions').getByRole('button',{name:'3D'}));
  await el('world-quarter').waitFor({timeout:75000});await skip();await hit('world-quarter');
  const menu=p.locator('.field-guide[open]');await menu.waitFor();await shot(p,'field'+w);
  const ids=await menu.locator('.field-stops button, .field-talks button').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-testid')));
  console.log('STOPS',w,ids.length);
  for(const [i,id] of ids.entries()){
   if(i)await hit('world-quarter');await hit(id);
   const panel=p.locator('[data-testid="quarter"] [role=dialog], [data-testid="talk"] [role=dialog]');
   await panel.waitFor();console.log('OPEN',id,await panel.getAttribute('aria-label'));
   if(await el('saber-panel').isVisible()){
    const goals=new Set();
    for(let j=0;j<3;j++){
     await act(panel.locator('.saber-tabs button').nth(j));
     await panel.locator('.saber-tabs button[aria-pressed=true]').and(panel.locator('.saber-tabs button').nth(j)).waitFor();
     goals.add(await el('saber-goal').innerText());
    }
    assert.equal(goals.size,3);
    await hit('saber-check');await el('observation').waitFor({timeout:30000});
    console.log('READ',id,await el('observation').innerText());
   } else if(w==='ku'){await hit('q-level-0');await el('q-ask').waitFor();
          if(process.env.GROUP==='field7'){
       for(let q=0;q<5;q++){
         const question=await el('q-ask').innerText();
         const [a,b]=question.match(/\d+/g).map(Number);
         const answer=question.includes('manzanas')?a*b:20-a-b;
         await p.waitForTimeout(1400);
         console.log('CHECK_MARKET',question,answer);
         await shot(p,'market'+q);
         for(const d of String(answer))await hit('key-'+d);
         await hit('q-check');await el('q-next').waitFor();
         assert.equal(await panel.locator('.saber-note.good').count(),1);
         await hit('q-next');
       }
       await el('q-again').waitFor();await shot(p,'marketend');
       await hit('saber-close');break;
     }
     for(let q=0;q<2;q++){
       await p.waitForTimeout(2100);
       console.log('WORKSHOP',i,q,await el('q-ask').innerText());
       await shot(p,'math'+i+q);
       if(i===6||q===1)break;
       for(let wrong=0;wrong<2;wrong++){
         await hit('key-9');await hit('key-9');await hit('key-9');await hit('q-check');await p.waitForTimeout(400);
       }
       await hit('q-next');
     }}
   else if(id.startsWith("talk_")){await hit("talk-0");await el("talk-hear").waitFor();}
   if(i===3)await shot(p,'bakery')
   await hit('saber-close');await panel.waitFor({state:'hidden'});
  }
  if(['zientzia','natura','historia'].includes(w)){await hit('world-trip');await hit('grand-level-0');await p.locator('.grand-top').waitFor();await p.waitForTimeout(2200);await shot(p,'trip'+w)}
 });
 await p.context().close();
}
async function extras(w) {
  const p=await session(1170,780);
  p.setDefaultTimeout(20000);
  const el=id=>p.getByTestId(id);
  const act=async target=>{await target.waitFor();await target.evaluate(node=>node.click())};
  const hit=id=>act(el(id));
  const tongue=w==='english'||w==='french';
  await test(p,'world-jump-'+w,async()=>{
    await act(p.locator('.v-pin-'+w));
    if(w==='english') await act(p.locator('.lab-visit'));
    else if(!tongue) await act(p.locator('.studio .st-actions').getByRole('button',{name:'3D'}));
    await el(tongue?'grand-open':'world-next').waitFor({timeout:75000});
    const skip=p.locator('[data-testid="onboarding-guide"] button').first();
    if(await skip.isVisible())await skip.click();
    await p.waitForTimeout(1000);
    if(tongue) await hit('jump-open');
    else {await act(p.locator('.world-guide-more'));await act(p.locator('.world-guide-list button').nth(1))}
    await hit('grand-level-0');
    await p.locator('.hop-options').waitFor({timeout:40000});
    const labels=await p.locator('.hop-options span').allInnerTexts();
    assert.equal(new Set(labels).size,3);
    const line=await el('grand-prompt').innerText();
    console.log('JUMP '+w,line,labels);
    await p.waitForTimeout(1800);
    await shot(p,'jump'+w);
    if(tongue||w==='bira')await act(p.locator('.grand-act'));
    await act(p.locator('.grand-top .grand-round').first());
    await hit('grand-leave');
    await el('grand-play').waitFor({state:'hidden'});
  });
  if(w!=='french') await test(p,'world-hall-'+w,async()=>{
    await hit('world-saber');
    await el('saber').waitFor({timeout:45000});
    await p.waitForTimeout(2200);
    for(let i=0;i<4;i++){
      await hit('place-menu');
      if(w==='ku'&&i===0)await shot(p,'hallmenu');
      await hit('place-machine-'+i);
      const panel=el('saber-panel');
      await panel.waitFor({timeout:30000});
      const goals=new Set();
      for(let j=0;j<3;j++){
        await act(panel.locator('.saber-tabs button').nth(j));
        await panel.locator('.saber-tabs button[aria-pressed=true]').and(panel.locator('.saber-tabs button').nth(j)).waitFor();
        const q=await el('saber-goal').innerText();
        assert.ok(q.length>4);
        goals.add(q);
      }
      console.log('MACHINE',w,i,await panel.getAttribute('aria-label'),goals.size);
      assert.equal(goals.size,3);
      if(i===0||i===3)await shot(p,'hall'+w+i);
      if(i===0) {
        await hit('saber-check');
        await panel.locator('.saber-note').waitFor({timeout:23000});
      }
      await hit('saber-close');
      await panel.waitFor({state:'hidden'});
    }
    await hit('saber-leave');
  });
  if(w==='arte'||w==='english'||w==='french')await test(p,'world-extra-'+w,async()=>{
    await hit(w==='arte'?'world-trip':'grand-open');
    await hit('grand-level-0');
    await p.locator('.grand-top').waitFor();
    await p.waitForTimeout(2200);
    await shot(p,'extra'+w);
  });
  await p.context().close();
}
import { dispatch } from '../src/airmail/dispatch.ts';
import { stops } from '../src/airmail/logbook.ts';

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

async function campaign(p,d,mobile) {
  await d.getByTestId('mail-open').click();
  const dialog=p.locator('.mail-sheet[open]');
  const check=dialog.getByTestId('mail-check');
  for(const id of stops) for(let i=0;i<3;i++){
    const task=dialog.getByTestId('mail-'+id+'-'+i);
    await task.waitFor();
    if (i===0&&(id==='ku'||id==='arte'||id==='english')) await shot(p,(mobile?'m':'d')+'mail'+id);
    const piece = j=>task.locator('[data-piece="'+j+'"]');
    if(i===0&&id==='ku'){
      await piece(0).click();await check.click();await task.locator('.air-clue').waitFor();
      assert.equal(await dialog.getByTestId('mail-next').count(),0);
      await piece(2).click();await check.click();await task.locator('.air-clue div').waitFor();
      assert.equal(await dialog.getByTestId('mail-next').count(),0);
    }
    const q=dispatch(id,i,'es');
    for (const n of q.solution) await piece(n).click();
    await check.click();
    await task.locator('.air-reason').waitFor();
    const overflow=await dialog.evaluate(el=>el.scrollWidth-el.clientWidth);
    assert.ok(overflow<=2,id+' overflow '+overflow);
    if(i===0 && id==='ku'){
      await dialog.locator('.v-close').click();
      await d.getByTestId('mail-open').click();
      continue;
    }
    if(i===2 && id==='french') await shot(p,(mobile?'m':'d')+'final');
    await dialog.getByTestId('mail-next').click();
  }
  await dialog.waitFor({state:'hidden'});
  console.log('PASS campaign '+(mobile?'mobile':'desktop')+' 27');
}
async function solve(p,d,w,i) {
 const click=(sel,index=0)=>d.locator(sel).nth(index).click();
 if(w==='ku') {
   for(const n of [[0,0],[0,1,2],[0,2,3,4]][i])await click('.br-pieces button',n);
 } else if (w==='zientzia') {
   await click('.st-controls > button',0);
   if(i===2) await click('.st-controls > button',1);
   if(i) await click('.lab-cells button',1);
 } else if (w==='natura') {
   await click('.garden-range.sun button',i===1?0:1);
   if(i===0) { await click('.garden-tools .st-primary');await d.locator('.garden-prior').waitFor(); }
   for(let j=0;j<3;j++){
     if(j)await click('.garden-range.sun button',i===1?0:1);
     for(let k=0;k<[[1,2,2],[2,1,1],[0,1,1]][i][j];k++)await click('.garden-range.water button',1);
     await click('.garden-tools .st-primary');
   }
 } else if (w==='bira') {
   for(const n of [0,1,2]) await click('.pic-spot',n);
   for(const n of [2,1,0]) {
     assert.ok((await d.locator('.pic-recall p').innerText()).includes('_____'));
     await click('.pic-recall button',n);
   }
 } else if (w==='historia') {
   const tiles=d.locator('.pic-tile');
   const order=await tiles.evaluateAll(nodes=>nodes.map(el=>Number(el.getAttribute('aria-label').match(/\d+/)[0])-1));
   for(let j=0;j<order.length;j++){
     if(order[j]===j)continue;
     const k=order.indexOf(j);
     await tiles.nth(j).click(); await tiles.nth(k).click();
     [order[k],order[j]]=[order[j],order[k]];
   }
   await click('.pic-evidence',[1,0,2][i]);
 } else if (w==='arte'){
   const board=d.locator('.art-board');
   for(let j=0;j<(i===2?3:2);j++){
     if(i===1)await click('.art-tools .st-controls:first-of-type button, .art-tools button[aria-label$="px"]',j);
     else await click('.art-colors button',j);
     await board.scrollIntoViewIfNeeded();
     const b=await board.boundingBox();
     await p.mouse.move(b.x+b.width*(.56+.09*j),b.y+b.height*.48);
     await p.mouse.down();await p.mouse.move(b.x+b.width*(.56+.09*j),b.y+b.height*.64,{steps:4});await p.mouse.up();
   }
 } else if (w==='doinu') {
   if(i===0)for(let k=0;k<8;k++) await click('.note.cue');
   if(i===1)for(let k=0;k<4;k++) await click('[data-note="'+k%2+'"]');
   if(i===2) {
     for(let j=0;j<2;j++) {
       if(j) await d.getByRole('button',{name:'Bajo',exact:true}).click();
       await click('[data-note="0"]');await click('[data-note="0"]');
     }
     await click('.mu-play');
   }
 }
 await d.locator('.st-win').waitFor({timeout:4000});
 console.log('PASS solve '+w+' '+i);
}
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const errors=[];
const worlds=['ku','zientzia','natura','bira','doinu','historia','arte','english'];
async function session(width,height){
  const c=await browser.newContext({locale:'es-ES',viewport:{width,height},hasTouch:width<500,deviceScaleFactor:0.65});
  const p=await c.newPage();
  p.setDefaultTimeout(10500);
  p.on('pageerror',e=>{errors.push(e.message); console.log('ERROR_UI',e.message.slice(0,250))});
  await p.goto('http://127.0.0.1:4173/');
  await p.getByTestId('character-confirm').click({timeout:30000});
  await p.getByTestId('play-free').waitFor();
  return p;
}
async function shot(p,n){
 const b=await p.screenshot({type:'jpeg',quality:73,animations:'disabled',timeout:16000});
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
          if(i===0&&w==='ku')await test(p,'mail'+mobile,()=>campaign(p,d,mobile));
          if(!mobile)await test(p,'solve'+w+i,()=>solve(p,d,w,i));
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
    if(await p.locator('dialog[open]').count()) {await p.reload();await p.getByTestId('play-free').waitFor();}
  }
}
try {
  if(process.env.GROUP.startsWith('field')){for(const w of ({field1:['ku'],field7:['ku'],field2:['zientzia'],field3:['historia'],field4:['french','doinu'],field5:['arcade'],field6:['fun']})[process.env.GROUP])await district(w)} else if(process.env.GROUP.startsWith('tour')){
    for (const world of ({tour1:['ku','zientzia'],tour2:['natura','bira'],tour3:['doinu','historia'],tour4:['arte','french'],tour5:['english']})[process.env.GROUP])await extras(world);
  } else if (process.env.GROUP==='citiesA'||process.env.GROUP==='citiesB') {
    for(const w of (process.env.GROUP==='citiesA' ? worlds.slice(0,4):[...worlds.slice(4),'french'])) await three(w);
  } else if (process.env.GROUP==='desktop'||process.env.GROUP==='mobile'){
    const mobile=process.env.GROUP==='mobile';
    const p=mobile?await session(390,844):await session(1280,850);
    await shot(p,mobile?'mmap':'dmap');
    await tour(p,mobile);await p.close();
  } else {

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
    await city.getByTestId('ring-guide').waitFor();
    await shot(city,'flight');
    await city.keyboard.down('q');await city.waitForTimeout(5000);await city.keyboard.up('q');
    await city.keyboard.press('v');
  });
  await city.close();
  const touch=await session(412,875);
  await test(touch,'mobile-pad',async()=>{
    await touch.getByTestId('play-free').click();
    const garage=touch.getByTestId('hud-vehicle');
    await garage.waitFor({timeout:60000});
    const skip=touch.locator('[data-testid="onboarding-guide"] button').first();
    if(await skip.isVisible())await skip.click();
    await garage.click({timeout:30000});await touch.getByTestId('vehicle-helikoptero').click({timeout:30000});
    const act=touch.getByTestId('phone-act').filter({hasText:'helicóptero'});
    await act.waitFor({timeout:55000}); await act.click({timeout:30000});
    await touch.getByTestId('touch-down').waitFor({timeout:30000});
    const b=await touch.getByTestId('touch-up').boundingBox();
    await touch.mouse.move(b.x+b.width/2,b.y+b.height/2);
    await touch.mouse.down();
    try { await touch.getByTestId('ring-guide').waitFor({timeout:60000}) } finally { await touch.mouse.up() }
    await shot(touch,'touchfly');
  });
  await touch.close();
  }
} finally {await browser.close()}
console.log('RESULT '+JSON.stringify(errors));
assert.equal(errors.length,0);
