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
const lifeBefore=await life();
// Naam
await ev(()=>__app.go('naam'));await sleep(200);
ok('Naam screen shows name 1 of 108 with Devanagari+roman',(await txt('#naamDev')).includes('राधिकायै')&&(await txt('#naamRom'))==='Om Radhikayai Namah'&&(await ev(()=>document.querySelector('#naamcard .sub').textContent)).includes('1 / 108'));
await shot('naam1');
await clickSel('#naamNext');ok('next -> name 2',(await txt('#naamRom'))==='Om Sundaryai Namah');
await clickSel('#naamPrev');await clickSel('#naamPrev');ok('prev from 1 wraps to 108',(await ev(()=>document.querySelector('#naamcard .sub').textContent)).includes('108 / 108'));
await clickSel('#naamFav');ok('favourite persisted',(await db()).kv.nm_fav==='[107]');
await clickSel('#naamRead');ok('read count 1 persisted',JSON.parse((await db()).kv.nm_read)['107']===1);
// complete all names once
await ev(()=>{for(let i=0;i<108;i++){__app.S.kv.nm_idx=String(i);document.querySelector('#naamRead')&&0;}});
const done=await ev(()=>{const E=window.EXT;for(let i=0;i<107;i++){E.api.S.kv.nm_idx=String(i);E.act.naamRead()}return E.api.S.kv.nm_rounds||'0'});
ok('all 108 read once -> round counted + celebration',done==='1'&&await ev(()=>!!document.querySelector('.celeb')));
await sleep(2700);
await clickSel('[data-act=naamMode][data-v=read]');await sleep(200);
ok('reading mode lists 108 names',(await ev(()=>document.querySelectorAll('#naamlist .it').length))===108);await shot('naam-read');
// Journal
await ev(()=>__app.go('journal'));await sleep(200);
await ev(()=>{document.getElementById('jrT').value='Aaj man shaant tha';document.getElementById('jrG').value='Pariwar';document.getElementById('jrP').value='Sabka bhala';});
await clickSel('#jrSave');await sleep(150);
let jr=JSON.parse((await db()).kv.jr);
ok('journal entry saved with date + auto jap count',jr.length===1&&jr[0].date===await ev(()=>__app.S.lastDate)&&jr[0].jap===await ev(()=>__app.S.st.today));
await ev(()=>{document.getElementById('jrSearch').value='shaant'});await clickSel('[data-act=jrFilter]');
ok('search finds entry',(await ev(()=>document.querySelectorAll('[data-act=jrDel]').length))===1);
await ev(()=>{document.getElementById('jrSearch').value='zzzz'});await clickSel('[data-act=jrFilter]');
ok('search miss shows none',(await ev(()=>document.querySelectorAll('[data-act=jrDel]').length))===0);
await ev(()=>{__app.S.jrQ='';__app.S.jrDate='2026-11-28';});await ev(()=>__app.go('journal'));
ok('browse by other date hides entry',(await ev(()=>document.querySelectorAll('[data-act=jrDel]').length))===0);
await ev(()=>{__app.S.jrDate='';});await ev(()=>__app.go('journal'));
await clickSel('[data-act=jrFav]');ok('journal favourite toggles',JSON.parse((await db()).kv.jr)[0].fav===1);
ok('journal/naam did not change lifetime count',(await life())===lifeBefore);
await shot('journal');
// backup roundtrip carries new keys
const kvs=await db();ok('new data lives in kv (rides existing export)',!!kvs.kv.jr&&!!kvs.kv.nm_read);
await clickSel('[data-act=jrDel]');await sleep(100);await clickSel('#modal [data-m=ok]');await sleep(150);
ok('delete entry after confirm',JSON.parse((await db()).kv.jr||'[]').length===0);
console.log('pass',pass,'fail',fail,'errs',JSON.stringify(errs));await b.close();
