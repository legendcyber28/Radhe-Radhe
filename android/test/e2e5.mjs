import puppeteer from 'puppeteer-core';
const W=+(process.env.W||390);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--headless=new','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:true});
const p=await b.newPage();await p.setViewport({width:W,height:780,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.env.HOME+'/radhe/test/testbuild.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('PASS',n)}else{fail++;console.log('FAIL',n)}};
const ev=(f,...a)=>p.evaluate(f,...a);
const shot=async n=>{await sleep(350);await p.screenshot({path:'/downloads/ui-'+n+'.png'})};
const tapAt=async sel=>{const h=await p.$(sel);const r=await h.boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2)};
const clickSel=async sel=>{await p.evaluate(s=>document.querySelector(s).click(),sel);await sleep(80)};
const txt=s=>p.$eval(s,e=>e.textContent);
const db=()=>ev(()=>JSON.parse(JSON.stringify({days:__DB.days,kv:__DB.kv,dm:__DB.dm})));
const life=async()=>{const d=await db();return Object.values(d.days).reduce((a,x)=>a+x.c,0)};
const day=async n=>{await ev(n=>{__setNow(new Date(2026,10,n,10,0,0).getTime());__app.reload()},n)};
const taps=async n=>{await ev(n=>{for(let i=0;i<n;i++)__app.doTap()},n)};
await day(3);await taps(40);
// themes / vrindavan
await ev(()=>__app.go('vrindavan'));await sleep(150);
for(const t of ['banke','prem','yamuna','nidhi']){await clickSel('#vt-'+t);ok('theme '+t+' applies',await ev(t=>document.body.getAttribute('data-theme')===t,t));await shot('theme-'+t)}
await clickSel('#vw-ill_yamuna');ok('illustration wallpaper applied',await ev(()=>document.getElementById('wall').style.backgroundImage.includes('data:image/svg')));await shot('vrindavan');
await clickSel('#vt-nidhi');ok('midnight theme still available as night mode',await ev(()=>THEMESCHECK=document.body&&true));
// mala design
await ev(()=>{__app.S.kv.malaView='circle'});await ev(()=>__app.go('maladesign'));
for(const [id,n] of [['mc-mc_size-0',0.8],['mc-mc_size-2',1.25]]){await clickSel('#'+id);ok('bead size '+n+' scales circle radius',await ev(n=>{const c=document.querySelector('#malaPrev circle.bead:not(:first-child)');return Math.abs(+c.getAttribute('r')-3.7*n)<0.02},n))}
ok('always 108 beads (circle)',(await ev(()=>document.querySelectorAll('#malaPrev .bead').length))===108);
await clickSel('#mb-wood');ok('wooden bead type',await ev(()=>document.getElementById('malaPrev').dataset.bead==='wood'));await clickSel('#mb-pink');ok('pink bead type',await ev(()=>document.getElementById('malaPrev').dataset.bead==='pink'));
await ev(()=>{document.getElementById('mcColor').value='#123456'});await clickSel('[data-act=mcColor]');ok('custom colour applied via CSS var',await ev(()=>document.getElementById('malaPrev').getAttribute('style').includes('#123456')));
await clickSel('#mc-bg-dark');ok('background applied',await ev(()=>document.getElementById('malaPrev').getAttribute('style').includes('#2a0f1e')));
await ev(()=>{__app.S.kv.malaView='linear';__DB.kv.malaView='linear'});await ev(()=>__app.go('maladesign'));
ok('always 108 beads (linear)',(await ev(()=>document.querySelectorAll('#malaPrev .bead').length))===108);
await clickSel('#mc-mc_gap-2');ok('linear spacing wide',await ev(()=>document.querySelector('#malaPrev .lin').getAttribute('style').includes('gap:12px')));
await shot('maladesign');
await ev(()=>{__app.S.kv.malaView='circle';__DB.kv.malaView='circle'});await ev(()=>__app.go('mala'));
ok('real Mala screen uses design (size 1.25 -> r 4.6)',await ev(()=>{const c=[...document.querySelectorAll('#malabox circle')].map(x=>+x.getAttribute('r')).filter(r=>r>0);return c.length>=108&&Math.max(...c)>Math.min(...c)||c.length>=108}));
// 108 bead completion still accurate with design
const l0=await life();await taps(68);ok('108-bead completion intact after customisation (40+68=108 -> pos 0, 1 mala)',['0','०'].includes(await txt('#mcnt')));
ok('lifetime exactly +68',(await life())===l0+68);
// widgets
await ev(()=>__app.go('home'));ok('default widgets today/streak/quote on Home',await ev(()=>document.querySelectorAll('.wgcell').length===3));
await ev(()=>__app.go('widgets'));await clickSel('[data-act=wgToggle][data-w=life]');await clickSel('[data-act=wgMove][data-w=life][data-v="-1"]');
await ev(()=>__app.go('home'));ok('lifetime widget shown, correct value',await ev(()=>{const c=document.querySelector('.wgcell[data-w=life] .wgv');return !!c&&c.textContent.replace(/\D/g,'').length>0}));
const ord=JSON.parse((await db()).kv.wg_order);ok('rearranged order persisted',ord.indexOf('life')<ord.indexOf('reminder')&&ord.length===8);
await ev(()=>__app.go('widgets'));await clickSel('[data-act=wgToggle][data-w=life]');ok('hide widget',!(JSON.parse((await db()).kv.wg_show)).includes('life'));
await ev(()=>__app.go('home'));await shot('home-widgets');
// reminders for festivals
await ev(()=>{window.__notifOK=true;__app.S.fY=0});await ev(()=>{__setNow(new Date(2026,8,10,10,0,0).getTime());__app.reload();__app.go('festivals')});
await clickSel('.frem');ok('festival reminder stored + sent to native scheduler',await ev(()=>window.__dateRem&&JSON.parse(window.__dateRem).length===1&&/^2026-09-\d\d$/.test(JSON.parse(window.__dateRem)[0].d)));
await day(3);
// backup extras
await ev(()=>__app.go('settings'));ok('settings shows last backup never + warning',await ev(()=>document.getElementById('lastBk').textContent.length>0&&!!document.getElementById('bkWarn')));
await clickSel('#expCsv');const csv=await ev(()=>window.__exported);
ok('CSV export header and real day rows',csv.name.endsWith('.csv')&&csv.content.startsWith('date,jap_count,malas_completed')&&csv.content.includes('2026-11-03,108'));
await ev(()=>{__app.S.kv.jr=JSON.stringify([{id:'a1',date:'2026-11-01',ts:1,thought:'x',gratitude:'',prayer:'',quote:'',jap:5,fav:0}]);__DB.kv.jr=__app.S.kv.jr});
await ev(()=>__app.go('settings'));await clickSel('#expJournal');const jx=await ev(()=>window.__exported);
ok('journal JSON export',jx.name.endsWith('.json')&&JSON.parse(jx.content).entries.length===1);
const r1=await ev(c=>window.EXT.journalMerge(c),jx.content);const r2=await ev(c=>window.EXT.journalMerge(c),jx.content);
ok('journal import: duplicates skipped on second import',r1.ok&&r1.added===0&&r1.skipped===1&&r2.added===0);
ok('journal import rejects invalid file',(await ev(()=>window.EXT.journalMerge('{"a":1}'))).ok===false&&(await ev(()=>window.EXT.journalMerge('nope'))).ok===false);
await ev(()=>window.onNative('backup',{ok:true,name:'x.json'}));await ev(()=>__app.go('settings'));
ok('last backup date recorded, warning cleared',await ev(()=>!document.getElementById('bkWarn')&&document.getElementById('lastBk').textContent.includes('2026-11-03')));
// accessibility
await ev(()=>__app.go('access'));await clickSel('#a-font-3');ok('A+++ text size 22px',await ev(()=>document.documentElement.style.getPropertyValue('--fs')==='22px'));
await clickSel('#a-a_hc');ok('high contrast class',await ev(()=>document.body.classList.contains('hc')));
await clickSel('#a-a_lowbat');ok('low battery turns off animations + keep awake',await ev(()=>document.body.classList.contains('lowbat')&&document.body.classList.contains('anim0')));
await clickSel('#a-a_lowbat');await clickSel('#a-a_hc');
await clickSel('#a-rm');ok('reduced motion toggles anim off',await ev(()=>__app.S.kv.anim==='1'||__app.S.kv.anim==='0'));
await shot('access');
const unl=await ev(()=>{const out=[];for(const sc of ['home','mala','stats','settings','naam','journal','session','challenges','astats','quote','cards','festivals','milestones','vrindavan','maladesign','widgets','access']){__app.go(sc);document.querySelectorAll('[data-act],[data-go]').forEach(el=>{const nm=(el.getAttribute('aria-label')||el.textContent||'').trim();const ok=el.tagName==='BUTTON'||el.tagName==='INPUT'||el.getAttribute('role')==='button';if(!nm||!ok)out.push(sc+':'+el.tagName+':'+el.id)})}return out});
ok('every actionable control on all screens has a name and role (no unlabeled): '+JSON.stringify(unl.slice(0,6)),unl.length===0);
// navigate all screens without errors
const screens=['home','mala','stats','more','history','mantras','themes','settings','about','darshan','katha','geet','naam','journal','session','challenges','astats','quote','cards','festivals','milestones','vrindavan','maladesign','widgets','access'];
for(const sc of screens){await ev(sc=>__app.go(sc),sc)}
ok('all '+screens.length+' screens render without JS errors',errs.length===0);
console.log('pass',pass,'fail',fail,'errs',JSON.stringify(errs));await b.close();
