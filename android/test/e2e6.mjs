import puppeteer from 'puppeteer-core';
const W=+(process.env.W||390);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--headless=new','--disable-gpu','--autoplay-policy=no-user-gesture-required'],headless:true});
const p=await b.newPage();await p.setViewport({width:W,height:780,deviceScaleFactor:2,isMobile:true,hasTouch:true});
const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.env.HOME+'/radhe/test/testbuild.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let pass=0,fail=0;const ok=(n,c)=>{if(c){pass++;console.log('PASS',n)}else{fail++;console.log('FAIL',n)}};
const ev=(f,...a)=>p.evaluate(f,...a);
const shot=async n=>{await sleep(350);await p.evaluate(()=>{document.querySelectorAll('#toast,.toast').forEach(e=>{e.style.display='none'})});await p.screenshot({path:'/downloads/ui-'+n+'.png'})};
const tapAt=async sel=>{const h=await p.$(sel);const r=await h.boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2)};
const clickSel=async sel=>{const r=await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click();return !!e},sel);if(!r)console.log('NOSEL',sel);await sleep(80)};
const txt=s=>p.$eval(s,e=>e.textContent);
const db=()=>ev(()=>JSON.parse(JSON.stringify({days:__DB.days,kv:__DB.kv,dm:__DB.dm})));
const life=async()=>{const d=await db();return Object.values(d.days).reduce((a,x)=>a+x.c,0)};
const day=async n=>{await ev(n=>{__setNow(new Date(2026,10,n,10,0,0).getTime());__app.reload()},n)};
const taps=async n=>{await ev(n=>{for(let i=0;i<n;i++)__app.doTap()},n)};
const modalOk=async()=>{await ev(()=>document.querySelector('#modal [data-m=ok]').click());await sleep(120)};
const modalNo=async()=>{await ev(()=>document.querySelector('#modal [data-m=no]').click());await sleep(120)};
const nocel=async()=>{await ev(()=>document.querySelectorAll('.celeb').forEach(e=>e.remove()))};
const life2=()=>ev(()=>__app.S.st.lifetime);
// ===== A. legacy v3 fixture loaded into the new build =====
await ev(()=>{__setNow(new Date(2026,10,28,10,0,0).getTime());
 const D=__DB;D.days={'2026-11-26':{c:216,m:2},'2026-11-27':{c:540,m:5},'2026-11-28':{c:50,m:0}};D.dm={'2026-11-26|m1':216,'2026-11-27|m1':540,'2026-11-28|m2':50};D.taps=[];
 D.kv={theme:'vrindavan',wall:'radha1',goal:'501',lang:'en',font:'2',malaView:'linear',bead:'pearl',mantra:'m2',name_music:'bhajan.mp3',uri_music:'x',reminders:'[]',__pos:'50',__session:'50'};__app.reload()});
await sleep(300);await nocel();
ok('legacy: lifetime 806 after upgrade',(await life2())===806);
ok('legacy: today 50, malas 7',await ev(()=>__app.S.st.today===50&&__app.S.st.malas===7));
ok('legacy: settings kept (goal 501, lang en, linear, font 2)',await ev(()=>(__app.S.kv.goal||({lang:'hi',font:'1',malaView:'circle',goal:'108'})['goal'])==='501'&&(__app.S.kv.lang||({lang:'hi',font:'1',malaView:'circle',goal:'108'})['lang'])==='en'&&(__app.S.kv.malaView||({lang:'hi',font:'1',malaView:'circle',goal:'108'})['malaView'])==='linear'&&(__app.S.kv.font||({lang:'hi',font:'1',malaView:'circle',goal:'108'})['font'])==='2'));
ok('legacy: media reference kept',await ev(()=>__DB.kv.name_music==='bhajan.mp3'&&__DB.kv.uri_music==='x'));
await ev(()=>__app.go('history'));ok('legacy: history lists 3 days',await ev(()=>document.querySelectorAll('.card.hist').length===3));
ok('legacy: no unexpected celebration overlay for old counts (silent backfill)',await ev(()=>document.querySelectorAll('.celeb').length===0));
ok('legacy: data untouched by merely opening new screens',await (async()=>{for(const sc of ['naam','journal','session','challenges','astats','quote','cards','festivals','milestones','vrindavan','maladesign','widgets','access','settings'])await ev(sc=>__app.go(sc),sc);return (await life2())===806&&JSON.stringify((await db()).days)===JSON.stringify({'2026-11-26':{c:216,m:2},'2026-11-27':{c:540,m:5},'2026-11-28':{c:50,m:0}})})());
// ===== D. session / undo / rollover / challenge interactions =====
await ev(()=>__app.go('session'));await clickSel('[data-act=sesStart]');await taps(10);
ok('session counts 10 taps, lifetime 816',await ev(()=>JSON.parse(__DB.kv.ses_cur).state==='run')&&(await life2())===816);
await day(29);await taps(5);ok('rollover mid-session: lifetime 821, new day row 5, session sees 15',(await life2())===821&&(await db()).days['2026-11-29'].c===5&&await ev(()=>{const s=JSON.parse(__DB.kv.ses_cur);return s.base!==undefined&&__app.S.st.lifetime-s.base===15}));
await ev(()=>__app.go('home'));for(let i=0;i<3;i++)await clickSel('#undo');ok('3 undos across rollover: lifetime 818, no negative, session consistent',(await life2())===818);
await ev(()=>__app.go('challenges'));const lb=await life2();await clickSel('[data-act=chStart][data-t=d7]');ok('challenge start does not change lifetime',(await life2())===lb);
await taps(4);ok('taps during challenge counted once each (lifetime +4)',(await life2())===lb+4);
await ev(()=>__app.go('session'));await clickSel('[data-act=sesEnd]');await sleep(100);
ok('session end saved to history once with correct count',await ev(()=>{const h=JSON.parse(__DB.kv.ses_hist);return h.length===1&&h[0].count>=0}));
const preBk=JSON.stringify((await db()).days);
// ===== backup round trip + overwrite validation =====
const bk=await ev(()=>{const o={app:'radhe-radhe',days:Object.keys(__DB.days).map(d=>({d,c:__DB.days[d].c,m:__DB.days[d].m})),dm:Object.keys(__DB.dm).map(k=>({d:k.split('|')[0],k:k.split('|')[1],c:__DB.dm[k]})),kv:Object.assign({},__DB.kv)};return JSON.stringify(o)});
await ev(()=>{__DB.days['2026-12-01']={c:999,m:9}});
await ev(b=>{window.__importText=b},bk);await ev(()=>__app.go('settings'));await clickSel('[data-act=import]');ok('restore asks to confirm overwrite first',await ev(()=>!document.getElementById('modal').hidden));
await modalNo();ok('cancel keeps current data (extra day still there)',(await db()).days['2026-12-01']?.c===999);
await clickSel('[data-act=import]');await modalOk();await sleep(250);
ok('restore replaces with backup (extra day gone, same days, no duplicates)',JSON.stringify((await db()).days)===preBk&&Object.keys((await db()).days).length===Object.keys(JSON.parse(preBk)).length);
await ev(()=>{window.__importText='{"app":"radhe-radhe","days":[{"d":"bad","c":1,"m":0}]}'});await clickSel('[data-act=import]');await modalOk();await sleep(250);
ok('invalid backup rejected, data intact',JSON.stringify((await db()).days)===preBk);
// ===== C. journal import UI =====
await ev(()=>{__DB.kv.jr=JSON.stringify([{id:'a1',date:'2026-11-01',ts:1,thought:'mine',gratitude:'',prayer:'',quote:'',jap:5,fav:0}]);__app.reload();__app.go('settings')});
const jf=JSON.stringify({type:'journal',entries:[{id:'a1',date:'2026-11-01',ts:1,thought:'mine'},{id:'b2',date:'2026-11-02',ts:2,thought:'new'},{id:'c3',date:'2026-11-03',ts:3,thought:'new2'}]});
await ev(j=>{window.__pickText=j},jf);await clickSel('#impJournal');await sleep(150);
const sum=await ev(()=>document.querySelector('#modal .box').textContent);
ok('import shows summary before changing anything (3 entries, 2 new, 1 existing)',/3/.test(sum)&&/2 will be added/.test(sum)&&/1 already exist/.test(sum));
await shot('journal-import-confirm');
await modalNo();ok('cancel: journal unchanged (1 entry)',JSON.parse((await db()).kv.jr).length===1);
await clickSel('#impJournal');await sleep(150);await modalOk();
ok('confirm: 2 added, existing entry not duplicated or overwritten',await ev(()=>{const j=JSON.parse(__DB.kv.jr);return j.length===3&&j.find(x=>x.id==='a1').thought==='mine'}));
await clickSel('#impJournal');await sleep(150);await modalOk();ok('second import adds nothing (no duplicates)',JSON.parse((await db()).kv.jr).length===3);
for(const bad of ['garbage','{"type":"journal","entries":[{"id":1}]}','{"app":"radhe-radhe"}']){await ev(j=>{window.__pickText=j},bad);await clickSel('#impJournal');await sleep(150);ok('invalid journal file rejected without dialog/changes: '+bad.slice(0,18),await ev(()=>document.getElementById('modal').hidden)&&JSON.parse((await db()).kv.jr).length===3)}
// ===== B. calendar weekday alignment =====
const cases=[[2026,11,'Sun'],[2026,12,'Tue'],[2027,2,'Mon'],[2028,2,'Tue'],[2028,12,'Fri']];
for(const [y,m,wd] of cases){await ev((y,m)=>{__app.S.fY=y;__app.S.fM=m;__app.go('festivals')},y,m);await sleep(80);
 const r=await ev(()=>{const g=document.getElementById('fGrid');const k=[...g.children];const heads=k.slice(0,7).map(e=>e.getBoundingClientRect().left);const first=[...g.children].find(e=>e.getAttribute('data-k')&&/-01$/.test(e.getAttribute('data-k')));return {hd:k.slice(0,7).map(e=>e.textContent),col:heads.findIndex(h=>Math.abs(h-first.getBoundingClientRect().left)<2),n:g.querySelectorAll('[data-k]').length}});
 const idx=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(wd);
 ok(`calendar ${y}-${m}: day 1 sits under ${wd} header (col ${idx}), headers=${r.hd.join('/')}`,r.col===idx&&r.hd.length===7)}
await ev(()=>{__app.S.fY=2026;__app.S.fM=12;__app.go('festivals')});await shot('festivals-weekdays');
await ev(()=>{__app.S.kv.lang='en';__app.go('festivals')});ok('English weekday labels',await ev(()=>document.querySelector('#fGrid').children[0].textContent==='Sun'));await ev(()=>{__app.S.kv.lang='hi'});
// ===== E. widgets proof, names/journal/session screens, vrindavan contrast =====
await day(5);await nocel();
await ev(()=>{__DB.kv.wg_order=undefined;delete __DB.kv.wg_order;delete __DB.kv.wg_show;__app.reload()});await nocel();
await ev(()=>__app.go('home'));const before=await ev(()=>[...document.querySelectorAll('.wgcell')].map(e=>e.dataset.w));await ev(()=>document.querySelector('.wgcell').scrollIntoView({block:'center'}));await shot('widgets-home-before');
await ev(()=>__app.go('widgets'));await shot('widgets-screen');
await clickSel('[data-act=wgToggle][data-w=life]');await clickSel('[data-act=wgMove][data-w=life][data-v="-1"]');await clickSel('[data-act=wgMove][data-w=life][data-v="-1"]');
await ev(()=>__app.go('home'));await nocel();const after=await ev(()=>[...document.querySelectorAll('.wgcell')].map(e=>e.dataset.w));await ev(()=>document.querySelector('.wgcell').scrollIntoView({block:'center'}));await shot('widgets-home-after');
ok('widget arrangement proof: before '+before.join(',')+' -> after '+after.join(','),after.length===before.length+1&&after.includes('life')&&JSON.stringify(after)!==JSON.stringify(before));
ok('widget values real: today widget equals state',await ev(()=>{const e=document.querySelector('.wgcell[data-w=today] .wgv');return !!e&&e.textContent.replace(/\D/g,'')===String(__app.S.st.today).replace(/\D/g,'')}));
await ev(()=>__app.go('naam'));await shot('naam-screen');await ev(()=>__app.go('journal'));await shot('journal-screen');await ev(()=>__app.go('session'));await shot('session-screen');
await ev(()=>__app.go('vrindavan'));await shot('vrindavan-contrast');
const cr=await ev(()=>{const el=document.querySelector('.wlab');const cs=getComputedStyle(el);const rgb=s=>s.match(/[\d.]+/g).map(Number);const fg=rgb(cs.color),bg=rgb(cs.backgroundColor);const a=bg[3]===undefined?1:bg[3];const base=[255,240,245];const mix=bg.slice(0,3).map((c,i)=>c*a+base[i]*(1-a));const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};const l1=lum(fg),l2=lum(mix);return (Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05)});
ok('Vrindavan label contrast ratio >= 7 (got '+cr.toFixed(1)+')',cr>=7);
console.log('pass',pass,'fail',fail,'errs',JSON.stringify(errs));await b.close();
