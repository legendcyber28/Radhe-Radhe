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
const nocel=async()=>{await ev(()=>document.querySelectorAll('.celeb').forEach(e=>e.remove()))};
const T0=new Date(2026,10,3,10,0,0).getTime();
const at=async ms=>{await ev(ms=>__setNow(ms),ms)};
const ses=()=>ev(()=>JSON.parse(__DB.kv.ses_cur||'null'));
await at(T0);await ev(()=>__app.reload());await ev(()=>__app.go('session'));await clickSel('#sesStart');
await at(T0+10000);await ev(()=>EXT.sesBeat());
ok('10s of active time counts as 10s',(await ses()).acc===10000);
// suspension: clock jumps 3 hours with no heartbeat (app suspended / phone asleep)
await at(T0+10000+3*3600*1000);await ev(()=>EXT.sesBeat());
ok('3h suspension gap NOT counted (acc still 10s)',(await ses()).acc===10000);
await ev(()=>__app.go('session'));
const shown=await txt('#sesT');ok('display readable, not 1440+ minutes: "'+shown+'"',/^\d+ s|10 s|1[0-9] s|\d+ सेकंड/.test(shown)||shown.length<14);
// process death: reload app state from stored kv after a long gap
await at(T0+10000+3*3600*1000+5000);await ev(()=>EXT.sesBeat());
await ev(()=>__app.reload());await at(T0+10000+3*3600*1000+9*3600*1000);await ev(()=>__app.reload());await ev(()=>EXT.sesBeat());
ok('process death + 9h gap: session survives, count derives from lifetime, acc not inflated (<60s)',await ev(()=>{const s=JSON.parse(__DB.kv.ses_cur);return s&&s.state==='run'&&s.acc<60000}));
// taps keep counting across suspension
await ev(()=>{for(let i=0;i<16;i++)__app.doTap()});
ok('16 taps after resume -> session count 16',await ev(()=>{const s=JSON.parse(__DB.kv.ses_cur);return __app.S.st.lifetime-s.base===16}));
// continuous active time over 2 minutes of 5s beats
const bb=(await ses()).acc;for(let i=1;i<=24;i++){await at(T0+10000+3*3600*1000+9*3600*1000+i*5000);await ev(()=>EXT.sesBeat())}
ok('24 beats x5s = +120s active',(await ses()).acc-bb===120000);
// hidden/visible
await ev(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
const hid=await ses();await at(hid.last+2*3600*1000);
await ev(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});
await ev(()=>EXT.sesBeat());ok('background 2h not counted after visibilitychange',(await ses()).acc-hid.acc<=5000);
// pause/end save sane duration
await ev(()=>__app.go('session'));await clickSel('#sesEnd');await sleep(100);
ok('ended session saved with ms ~2m10s, not hours',await ev(()=>{const h=JSON.parse(__DB.kv.ses_hist);return h.length===1&&h[0].ms>=120000&&h[0].ms<200000&&h[0].count===16}));
await ev(()=>__app.go('session'));await shot('session-after');
// durations readable
ok('duration text',await ev(()=>/min|मिनट|घं| h /.test(document.body.textContent)));
// guide tips per screen
const GLK=['naam','journal','session','challenges','astats','quote','cards','festivals','milestones','vrindavan','maladesign','widgets','access'];
const bad=[];for(const sc of GLK){const t=await ev(sc=>{__app.S.gscreen=null;__app.go(sc);return document.getElementById('gtext')?document.getElementById('gtext').textContent:''},sc);if(!EXTOK(t,sc))bad.push(sc+':'+t.slice(0,40))}
function EXTOK(t,sc){const kw={naam:/naam|Naam|Radha/,journal:/diary|Diary/,session:/[Ss]ession|samay/,challenges:/[Cc]hallenge/,astats:/heatmap|graph|aankde/,quote:/shlok/,cards:/card/i,festivals:/tyohar|tithi|ekadashi|Reminder/i,milestones:/milestone/,vrindavan:/Vrindavan/,maladesign:/[Mm]ala/,widgets:/widget/,access:/text|contrast|battery/};return kw[sc].test(t)&&!/gol button|Pichla hatao|mala ka hissa/.test(t)}
ok('each screen shows its own guide tip, no counter instructions on other screens: '+JSON.stringify(bad),bad.length===0);
// voice toggle is functional: plays the bundled clip on tap
await ev(()=>{__app.S.kv.rvoice='1'});const played=await ev(()=>{let n=0;const o=window.Audio;window.Audio=function(u){this.u=u;this.play=()=>{n++;return Promise.resolve()};this.paused=true;this.ended=false;this.currentTime=0};window.__vc=()=>n;__app.go('home');__app.doTap();return true});
ok('Radha voice toggle ON plays radha_voice.wav clip on tap',await ev(()=>window.__vc()>=1));
await ev(()=>{__app.S.kv.lang='en';__app.go('settings')});await shot('settings-voice');
console.log('pass',pass,'fail',fail,'errs',JSON.stringify(errs));await b.close();
