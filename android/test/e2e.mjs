import puppeteer from 'puppeteer-core';
const W=+(process.env.W||390);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--headless=new','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:true});
const p=await b.newPage();await p.setViewport({width:W,height:780,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.env.HOME+'/radhe/test/testbuild.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('PASS',n)}else{fail++;console.log('FAIL',n)}};
const ev=f=>p.evaluate(f);
const shot=async n=>{await sleep(350);await p.screenshot({path:'/downloads/ui-'+n+'.png'})};
const tapAt=async sel=>{const h=await p.$(sel);const r=await h.boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2)};
const clickSel=async sel=>{await p.evaluate(s=>document.querySelector(s).click(),sel);await sleep(80)};
const txt=s=>p.$eval(s,e=>e.textContent);
const db=()=>ev(()=>JSON.parse(JSON.stringify({days:__DB.days,kv:__DB.kv,dm:__DB.dm})));
const life=async()=>{const d=await db();return Object.values(d.days).reduce((a,x)=>a+x.c,0)};
// fixed clock for determinism: 2026-11-29 10:00 local
await ev(()=>{__setNow(new Date(2026,10,29,10,0,0).getTime());__app.reload()});
// 1 taps
for(let i=0;i<5;i++)await tapAt('#tapbtn');
ok('5 single taps -> count 5 in UI',(await txt('#cnt'))==='5'||(await txt('#cnt'))==='५');
ok('5 taps persisted in DB',(await life())===5);
// rapid taps
await ev(()=>{const el=document.querySelector('#tapbtn');for(let i=0;i<30;i++){el.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,bubbles:true,cancelable:true}));el.dispatchEvent(new PointerEvent('pointerup',{isPrimary:true,bubbles:true}))}});
ok('30 rapid taps -> exactly 35 total, none lost/duplicated',(await life())===35);
// feedback
ok('vibration called per tap',await ev(()=>__vib>=35));
await ev(()=>{__app.S.kv.sound='1';__DB.kv.sound='1'});await ev(()=>{__app.reload()});
const s0=await ev(()=>window.__sounds||0);await tapAt('#tapbtn');
ok('tap sound plays when enabled (WebAudio nodes started)',(await ev(()=>window.__sounds||0))>s0);
// to 107, then 108th
const n=await life();for(let i=0;i<107-n;i++)await ev(()=>__app.doTap());
ok('107: mala position 107, 0 malas',(await txt('#mpos'))==='107');
await ev(()=>__app.doTap());await sleep(100);
ok('108th tap -> mala completes, pos 0',(await txt('#mpos'))==='0'&&(await txt('#sMalas'))==='1');
ok('celebration shown with golden particles',await ev(()=>!!document.querySelector('.celeb')&&window.__fx>0));
await shot('home-celebration');
await sleep(2700);
// undo
await clickSel('#undo');await sleep(100);
ok('undo reverts mala completion (107, malas 0)',(await txt('#mpos'))==='107'&&(await txt('#sMalas'))==='0'&&(await life())===107);
// reset confirm
await clickSel('#reset');ok('reset shows confirmation',await ev(()=>!document.querySelector('#modal').hidden));
await shot('reset-confirm');
await clickSel('#modal [data-m=no]');ok('cancel keeps count',(await txt('#cnt'))!=='0'&&(await life())===107);
await clickSel('#reset');await clickSel('#modal [data-m=ok]');await sleep(150);
ok('confirmed reset zeroes current count, lifetime kept',(await txt('#cnt'))==='0'&&(await life())===107&&(await txt('#sLife'))==='107');
// midnight
await ev(()=>{__setNow(new Date(2026,10,29,23,59,58).getTime());__app.reload()});await tapAt('#tapbtn');
await ev(()=>__setNow(new Date(2026,10,30,0,0,3).getTime()));await ev(()=>__app.tick());await sleep(100);
ok('after midnight Today shows 0 (new day)',(await txt('#sToday'))==='0');
await tapAt('#tapbtn');
let d=await db();
ok('post-midnight tap stored under new date',d.days['2026-11-30']&&d.days['2026-11-30'].c===1&&d.days['2026-11-29'].c===108);
ok('lifetime unchanged by date change',(await txt('#sLife'))==='109');
// goal
await clickSel('[data-act=goalSheet]');await shot('goal-sheet');
await p.type('#gcustom','3');await clickSel('#modal [data-m=ok]');await sleep(100);
ok('custom goal saved',(await db()).kv.goal==='3'&&(await txt('#screen')).includes('3'));
await tapAt('#tapbtn');await tapAt('#tapbtn');await sleep(150);
ok('goal reached shows celebration',await ev(()=>/लक्ष्य पूरा/.test(document.body.textContent)));
await sleep(2700);
// goal presets
await clickSel('[data-act=goalSheet]');await clickSel('[data-g="501"]');await sleep(100);
ok('preset goal 501 saved',(await db()).kv.goal==='501');
// mantras
await ev(()=>__app.go('mantras'));await sleep(100);await clickSel('[data-id=m3]');
ok('mantra selection saved',(await db()).kv.mantra==='m3');
await p.type('#customIn','जय राधा माधव');await clickSel('[data-act=saveCustom]');
ok('custom mantra saved and selected',(await db()).kv.custom==='जय राधा माधव'&&(await db()).kv.mantra==='custom');
await shot('mantras');
await ev(()=>__app.go('home'));await tapAt('#tapbtn');
ok('tap records under selected mantra',Object.keys((await db()).dm).some(k=>k.endsWith('|custom')));
ok('home shows custom mantra',(await txt('#mchip')).includes('जय राधा माधव'));
// persistence reload
const before=await life();await ev(()=>__app.reload());
ok('state survives app reload (from DB)',(await txt('#sLife'))===String(before));
// reminders
await ev(()=>__app.go('settings'));await sleep(100);
await clickSel('[data-act=remOn][data-i="0"]');await sleep(150);
let log=await ev(()=>__log.join('\n'));
ok('enabling a reminder requests notification permission then schedules it',/askNotif/.test(log)&&/setReminders \[\{"type":"morning","h":6,"m":0,"on":true\}/.test(log));
await p.evaluate(()=>{const i=document.querySelector('[data-act=remTime][data-i="1"]');i.value='18:30';i.dispatchEvent(new Event('change',{bubbles:true}))});
ok('reminder time change saved',/"type":"evening","h":18,"m":30/.test(await ev(()=>__DB.kv.reminders)));
await clickSel('[data-act=remAdd]');ok('custom reminder added',/"type":"custom"/.test(await ev(()=>__DB.kv.reminders)));
await clickSel('[data-act=remDel]');ok('custom reminder deleted',!/"type":"custom"/.test(await ev(()=>__DB.kv.reminders)));
await shot('settings');
// toggles
await clickSel('#sw_vib');ok('vibration toggle saved off',(await db()).kv.vib==='0');
const v0=await ev(()=>__vib);await ev(()=>__app.go('home'));await tapAt('#tapbtn');ok('no vibration when off',(await ev(()=>__vib))===v0);
// backup / restore
const snapshot=await db();
await ev(()=>__app.go('settings'));await clickSel('[data-act=export]');await sleep(100);
const exported=await ev(()=>__lastExport);const eo=JSON.parse(exported);
ok('export is valid JSON with app tag, days and settings',eo.app==='radhe-radhe'&&eo.days.length>=2&&eo.kv.goal==='501');
// reset-all double confirm
await clickSel('[data-act=resetAll]');await shot('erase-1');await clickSel('#modal [data-m=ok]');await sleep(100);
ok('erase-all requires a second confirmation',await ev(()=>!document.querySelector('#modal').hidden)&&(await life())>0);
await shot('erase-2');
await clickSel('#modal [data-m=no]');ok('cancelling second confirmation keeps data',(await life())>0);
await clickSel('[data-act=resetAll]');await clickSel('#modal [data-m=ok]');await sleep(80);await clickSel('#modal [data-m=ok]');await sleep(150);
ok('after double confirm everything erased',(await life())===0&&Object.keys((await db()).kv).length<=2);
// restore invalid
await ev(()=>{window.__importText='{"hello":1}'});await ev(()=>__app.go('settings'));await clickSel('[data-act=import]');await clickSel('#modal [data-m=ok]');await sleep(150);
ok('invalid backup rejected, nothing changed',(await life())===0&&/मान्य/.test(await txt('#toast')));
await ev(()=>{window.__importText=window.__lastExport});await clickSel('[data-act=import]');await clickSel('#modal [data-m=ok]');await sleep(200);
const after=await db();
ok('restore brings back all counts and settings',JSON.stringify(after.days)===JSON.stringify(snapshot.days)&&after.kv.goal==='501'&&after.kv.mantra==='custom');
// themes
await ev(()=>__app.go('themes'));await sleep(100);
for(const th of ['gold','white','midnight','saffron','vrindavan']){await clickSel('[data-k=theme][data-v='+th+']');if(th==='midnight')await shot('themes-midnight');}
ok('theme saved',(await db()).kv.theme==='vrindavan');
await clickSel('[data-k=theme][data-v=midnight]');await clickSel('[data-k=wall][data-v=krishna1]');await clickSel('[data-k=ring][data-v=glow]');await clickSel('[data-k=bead][data-v=tulsi]');await clickSel('[data-k=font][data-v="2"]');
d=await db();ok('theme, wallpaper, counter style, bead design, font size saved',d.kv.theme==='midnight'&&d.kv.wall==='krishna1'&&d.kv.ring==='glow'&&d.kv.bead==='tulsi'&&d.kv.font==='2');
await shot('themes');
await clickSel('#sw_anim');ok('animations toggle saved',(await db()).kv.anim==='0');await clickSel('#sw_anim');
await clickSel('[data-k=font][data-v="1"]');
await ev(()=>__app.go('home'));await shot('home-midnight');
// mala screen
await ev(()=>__app.go('mala'));await shot('mala-circle');
ok('exactly 108 beads in circular mala',await ev(()=>document.querySelectorAll('#malabox .bead').length===108));
await clickSel('[data-act=malaView][data-v=linear]');
ok('exactly 108 beads in linear mala',await ev(()=>document.querySelectorAll('#malabox .bead').length===108));
await shot('mala-linear');
const pos0=+(await txt('#mpos').catch(()=>'0'));
await tapAt('#tapbtn2');ok('mala-screen button counts and fills a bead',await ev(()=>document.querySelectorAll('#malabox .bead.f').length)===(await ev(()=>__app.S.st.pos)));
// focus
await ev(()=>{__DB.kv.wake='1';__app.reload()});
await clickSel('#nav-focus');await sleep(200);const c0=await life();
await p.mouse.click(190,400);await p.mouse.click(200,300);
ok('focus mode: tap anywhere counts (+2)',(await life())===c0+2);
ok('focus mode requests screen-on wake lock',await ev(()=>__log.includes('keepAwake true')));
await shot('focus');
await clickSel('#fmusic');ok('focus music without a chosen file just tells user',/सेटिंग्स/.test(await txt('#toast')));
await clickSel('#fexit');ok('focus exit releases wake lock',await ev(()=>__awake===false));
// audio picker
await ev(()=>__app.go('settings'));await clickSel('[data-act=pickAudio][data-slot=music]');await sleep(100);
ok('music file picked and name shown',/my-bhajan/.test(await txt('#aname_music')));
await clickSel('#abtn_music');ok('music play requested natively',await ev(()=>__log.some(x=>x.startsWith('play music'))));
await shot('settings-audio');

// ---- reconciliation features
await ev(()=>{__DB.kv={};__DB.days={};__DB.dm={};__app.reload();__app.go('home')});await sleep(200);
ok('terminology: home says bead (मनका) X / 108, not mala X / 108',/मनका\s*0\s*\/\s*108/.test(await txt('.mpos'))&&!/माला\s*0\s*\/\s*108/.test(await txt('.mpos')));
ok('Lime guide mascot (SVG) shown on home',await ev(()=>!!document.querySelector('.guide svg.lm')&&document.querySelector('#gtext').textContent.length>20));
const seen=[];for(let i=0;i<12;i++){await clickSel('[data-act=gNext]');seen.push(await txt('#gtext'))}
ok('guide never repeats the same line back to back',seen.every((x,i)=>i===0||x!==seen[i-1]));
ok('guide shows more than one distinct line',new Set(seen).size>1);
await shot('guide-home');
await clickSel('[data-act=gHide]');ok('guide can be hidden and the choice is saved',!(await ev(()=>!!document.querySelector('.guide')))&&(await db()).kv.guide==='0');
await ev(()=>__app.go('settings'));await clickSel('#sw_guide');ok('guide can be turned back on in Settings',await ev(()=>!!document.querySelector('.guide')));
ok('emoji font bundled and loaded (no dependence on phone fonts)',await ev(async()=>{await document.fonts.load('16px EmojiMono','\u{1F64F}');return document.fonts.check('16px EmojiMono','\u{1F64F}')}));
await ev(()=>__app.go('more'));ok('More menu lists Darshan, Katha, Geet, History, Mantras, Themes, Settings, About',await ev(()=>document.querySelectorAll('.menu button').length>=8));await shot('more');
await ev(()=>__app.go('darshan'));await sleep(200);
ok('Darshan shows painting 1/6 with AI label',/1 \/ 6/.test(await txt('#darn'))&&/AI/.test(await txt('.dar')));
await clickSel('[data-act=darNext]');ok('Darshan next goes to 2/6',/2 \/ 6/.test(await txt('#darn')));
await clickSel('[data-act=darWall]');ok('Darshan can set wallpaper',(await db()).kv.wall==='radha2');
await shot('darshan');
await ev(()=>__app.go('katha'));await clickSel('[data-act=kOpen][data-i="0"]');
ok('Katha lists 8 stories and opens one with Bhagavata reference',await ev(()=>document.querySelectorAll('.kat').length===8)&&/भागवत पुराण/.test(await txt('.kat'))&&await ev(()=>document.querySelector('.kat .body').textContent.length>100));
await shot('katha');
await ev(()=>__app.go('geet'));await sleep(150);
ok('Geet shows 2 songs with CC BY-SA 3.0 licence, BBT source and Commons links, adaptation note',await ev(()=>{const t=document.querySelector('#screen').textContent;return document.querySelectorAll('.song').length===2&&(t.match(/CC BY-SA 3.0/g)||[]).length>=2&&t.includes('Bhaktivedanta Book Trust')&&document.querySelectorAll('.song a[href*="commons.wikimedia.org"]').length===2&&document.querySelectorAll('.song a[href="https://creativecommons.org/licenses/by-sa/3.0/"]').length===2&&/4 मिनट/.test(t)}));
await clickSel('[data-act=song][data-id=hari]');await sleep(1800);
const au=await ev(()=>({t:__aud()&&__aud().currentTime,p:__aud()&&!__aud().paused,err:__aud()&&__aud().error&&__aud().error.code,d:__aud()&&__aud().duration}));
console.log('audio state',JSON.stringify(au));
ok('song 1 audio loads from bundled file and its clock advances',au.p&&au.t>0.5&&!au.err&&au.d>200&&au.d<260);
await shot('geet');
await clickSel('[data-act=song][data-id=yaso]');await sleep(1500);
const au2=await ev(()=>({t:__aud().currentTime,p:!__aud().paused,src:__aud().src,err:__aud().error&&__aud().error.code}));
ok('song 2 plays (and replaces song 1)',au2.p&&au2.t>0.3&&/yaso/.test(au2.src)&&!au2.err);
await ev(()=>{const r=document.querySelector('#seek');r.value=100;r.dispatchEvent(new Event('input',{bubbles:true}))});await sleep(300);
ok('seek moves playback position',await ev(()=>__aud().currentTime>=99));
await clickSel('[data-act=sleep][data-m="15"]');ok('sleep timer set',await ev(()=>S_sleep()));
await clickSel('[data-act=song][data-id=yaso]');ok('pause works',await ev(()=>__aud().paused));
// radha voice
await ev(()=>__app.go('settings'));await clickSel('#sw_rvoice');await ev(()=>__app.go('home'));await tapAt('#tapbtn');await sleep(500);
ok('AI Radha voice clip plays on tap when enabled (off by default)',await ev(()=>!!VC_STATE()));
await ev(()=>__app.go('about'));ok('About credits list songs licence, Lime MIT, AI labels',/BY-SA 3.0/.test(await txt('#screen'))&&/MIT/.test(await txt('#screen'))&&/AI/.test(await txt('#screen')));await shot('about-credits');
await ev(()=>{__app.S.kv.rvoice='0'});
// dhyan + auto jap
await ev(()=>__app.go('home'));
const aj0=await ev(()=>__app.S.st.session);
await clickSel('[data-act=autoj][data-v="2"]');await sleep(4600);
const aj1=await ev(()=>__app.S.st.session);
ok('auto jap counts taps by itself (2 sec)',aj1-aj0>=2&&aj1-aj0<=3);
await clickSel('[data-act=autoj][data-v="0"]');await sleep(2600);
ok('auto jap stops when turned off',await ev(()=>__app.S.st.session)===aj1);
await clickSel('[data-act=dhyan][data-v="5"]');
console.log('DBX',await txt('#dhyanbox'));ok('dhyan timer starts at 05:00',/0[45]:\d\d/.test(await txt('#dhyanbox')));
await ev(()=>{__app.DH.left=2});await sleep(2600);
ok('dhyan timer ends, resets and shows completion toast',await ev(()=>__app.DH.min===0&&/\u092a\u0942\u0930\u093e/.test(document.querySelector('#toast').textContent)));
await clickSel('[data-act=dhyan][data-v="11"]');await clickSel('[data-act=autoj][data-v="4"]');await ev(()=>{document.querySelector('#screen').scrollTop=9999});await shot('dhyan-auto');await clickSel('[data-act=autoj][data-v="0"]');await clickSel('[data-act=dhyan][data-v="0"]');
// smaran, padav, tune
await ev(()=>__app.go('home'));ok('Aaj ka smaran card on Home',/\u0906\u091c \u0915\u093e \u0938\u094d\u092e\u0930\u0923/.test(await txt('#smaranbox')));
await ev(()=>__app.go('stats'));const pd=await txt('#padav');ok('milestones: 5 lifetime marks + 4 streak marks, 108 reached or pending shown',(await ev(()=>document.querySelectorAll('#padav .pd').length))===9&&/108/.test(pd)&&/108,000|1,08,000/.test(pd));
await ev(()=>__app.go('geet'));await clickSel('[data-act=tune]');await sleep(1500);
ok('Bhoopali tune plays notes and button shows stop',await ev(()=>__app.TN.on&&(window.__tune||0)>=1)&&/\u25a0/.test(await txt('#tunebtn')));
await ev(()=>{document.querySelector('#screen').scrollTop=9999});await shot('tune');
await clickSel('[data-act=song][data-id=hari]');await sleep(300);
ok('starting a kirtan stops the tune',await ev(()=>!__app.TN.on));
await clickSel('[data-act=song][data-id=hari]');
await clickSel('[data-act=tune]');await sleep(300);await clickSel('[data-act=tune]');await sleep(300);
ok('tune can be stopped',await ev(()=>!__app.TN.on));
await ev(()=>__app.go('home'));
// language
await ev(()=>__app.go('settings'));await clickSel('[data-k=lang][data-v=en]');ok('English UI',/Settings/.test(await txt('#screen')));
await ev(()=>__app.go('home'));ok('English home shows Today label',/Today/.test(await txt('#screen')));await shot('home-en');
await clickSel('[data-go=settings]').catch(()=>{});await ev(()=>__app.go('settings'));await clickSel('[data-k=lang][data-v=hi]');
// about / privacy
await ev(()=>__app.go('about'));ok('about has privacy policy',/गोपनीयता/.test(await txt('#screen')));await shot('about');
// seed history for visuals
await ev(()=>{const D=__DB;D.days={};D.dm={};D.kv.goal='108';D.kv.mantra='m1';const base=new Date(2026,10,29,12);const vals=[108,216,0,300,108,540,0,108,216,432,108,216,324,0,108,108,216,108,540,108,216,0,108,324,108,216,108,108,432,108,216,108,324,108,216];vals.forEach((v,i)=>{if(!v)return;const d=new Date(base);d.setDate(d.getDate()-(34-i));const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');D.days[k]={c:v,m:Math.floor(v/108)};D.dm[k+'|m1']=v-Math.floor(v/3);D.dm[k+'|m2']=Math.floor(v/3)});D.kv.pos='41';D.kv.session='41';__setNow(new Date(2026,10,29,10).getTime());__app.reload()});
await ev(()=>__app.go('stats'));await shot('stats');await ev(()=>{document.querySelector('#screen').scrollTop=700});await shot('stats-2');await ev(()=>{document.querySelector('#screen').scrollTop=99999});await shot('stats-3');
await ev(()=>__app.go('history'));await shot('history');
await ev(()=>__app.go('home'));await shot('home-seeded');await ev(()=>{document.querySelector('#screen').scrollTop=99999});await shot('home-seeded-2');
await ev(()=>{__DB.kv.malaView='circle';__DB.kv.theme='vrindavan';__DB.kv.wall='radha2';__app.reload()});await ev(()=>__app.go('mala'));await shot('mala-seeded');await ev(()=>{__DB.kv.theme='midnight';__app.reload();__app.go('mala')});await shot('mala-midnight');
const st=await ev(()=>Core.stats(__app.S.days,'2026-11-29'));console.log('stats sample',JSON.stringify(st));
console.log('page errors:',JSON.stringify(errs));ok('no JS errors',errs.length===0);
console.log(pass+' passed, '+fail+' failed');await b.close();process.exit(fail?1:0);
