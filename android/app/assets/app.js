(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function nowD(){return window.__mockNow?new Date(window.__mockNow()):new Date()}
function today(){return Core.fromDate(nowD())}
var NB=window.Native;
var B={
  call:function(n){var a=[].slice.call(arguments,1);return NB[n].apply(NB,a)},
  json:function(n){var a=[].slice.call(arguments,1);try{return JSON.parse(NB[n].apply(NB,a))}catch(e){return {error:true}}}
};
var MANTRAS=[
 {id:'m1',hi:'राधे राधे',en:'Radhe Radhe'},{id:'m2',hi:'श्री राधा',en:'Shri Radha'},
 {id:'m3',hi:'जय श्री राधे',en:'Jai Shri Radhe'},{id:'m4',hi:'राधा कृष्ण',en:'Radha Krishna'},
 {id:'m5',hi:'राधे कृष्ण राधे श्याम',en:'Radhe Krishna Radhe Shyam'}];
var WALLS=['radha1','radha2','radha3','radha4','krishna1','krishna2'];
var THEMES=[['vrindavan','वृंदावन पिंक','Vrindavan Pink','#fff0f5','#ffd6e5','#4a1230'],['gold','दिव्य गोल्ड','Divine Gold','#fff8e1','#ffe49a','#3d2b00'],['white','शांत सफेद','Peaceful White','#ffffff','#f4ece6','#2b2b2b'],['midnight','मिडनाइट भक्ति','Midnight Bhakti','#1a1033','#2c0f45','#f3e8ff'],['saffron','पारंपरिक केसरिया','Traditional Saffron','#fff3e0','#ffcc80','#4e2600'],['banke','बिहारी केसरी (प्रेरित)','Bihari Saffron (inspired)','#fff1d6','#f4b942','#3b1d00'],['prem','प्रेम संगमरमर (प्रेरित)','Prem Marble (inspired)','#fffafc','#f6dbe8','#3d1530'],['yamuna','यमुना घाट (प्रेरित)','Yamuna Ghat (inspired)','#e6f7f6','#a8dcd8','#06353a'],['nidhi','निधिवन रात्रि (प्रेरित)','Nidhivan Night (inspired)','#0e2a1f','#173d2c','#e8f5e0']];
var BARS={banke:'#fbe0a8',prem:'#fdeaf2',yamuna:'#cdeeea',nidhi:'#0e2a1f',vrindavan:'#ffe3ee',gold:'#fff1c2',white:'#ffffff',midnight:'#1a1033',saffron:'#ffe0b2'};
var DEF={lang:'hi',theme:'vrindavan',wall:'radha1',ring:'classic',bead:'pearl',font:'1',anim:'1',sound:'0',bell:'1',vib:'1',vol:'0.5',mantra:'m1',custom:'',goal:'108',malaView:'circle',wake:'0',reminders:'',guide:'1',rvoice:'0'};
var T={
 tuneT:['भूपाली धुन (ऐप से बनी)','Bhoopali tune (app-generated)'],tuneNote:['यह ऐप के अंदर बनी साधारण भूपाली धुन है, किसी गायक की रिकॉर्डिंग नहीं।','A simple Bhoopali-style tune generated inside the app. It is not a singer recording.'],tuneOn:['धुन चालू','Tune on'],tuneOff:['धुन बंद','Tune off'],smaranT:['आज का स्मरण','Today\'s thought'],smaranNote:['ऐप द्वारा लिखा सरल विचार, हर दिन बदलता है।','A simple thought written for the app, changes daily.'],padav:['पड़ाव','Milestones'],lifeJap:['कुल जाप','lifetime japs'],left_:['बाकी','left'],done_:['पूरा','done'],streakD:['दिन लगातार','day streak'],padavNote:['पड़ाव आपके कुल जाप और लगातार दिनों से बनते हैं।','Milestones come from your lifetime count and streak days.'],
 dhyanT:['ध्यान टाइमर','Dhyan timer'],autoT:['ऑटो जाप','Auto jap'],stopB:['रोकें','Stop'],secU:['सेकंड','sec'],dhyanDone:['ध्यान पूरा हुआ। राधे राधे 🙏','Dhyan complete. Radhe Radhe'],autoNote:['ऑटो जाप में हर कुछ सेकंड पर एक नाम गिना जाता है। आप मन में दोहराइए।','Auto jap counts one name every few seconds. Repeat it in your mind.'],
 home:['जाप','Jap'],mala:['माला','Mala'],stats:['आँकड़े','Stats'],focus:['फोकस','Focus'],more:['और','More'],
 tagline:['हर सांस में राधे, हर मन में राधा।','In every breath Radhe, in every heart Radha.'],
 current:['वर्तमान जाप','Current count'],malaN:['माला','Mala'],today:['आज','Today'],malas:['माला पूर्ण','Malas done'],life:['कुल जाप','Lifetime'],
 undo:['↶ पिछला हटाएँ','↶ Undo last'],reset:['रीसेट','Reset'],
 resetQ:['वर्तमान जाप रीसेट करें?','Reset current count?'],resetB:['यह सिर्फ वर्तमान गिनती और माला की स्थिति शून्य करेगा। आपका कुल जाप, इतिहास और आँकड़े नहीं बदलेंगे।','This only zeroes the current count and mala position. Your lifetime total, history and stats are not changed.'],
 cancel:['रद्द करें','Cancel'],yes:['हाँ','Yes'],ok:['ठीक है','OK'],
 goal:['दैनिक लक्ष्य','Daily goal'],goalSet:['लक्ष्य बदलें','Change goal'],done:['पूरा','Done'],left:['बाकी','Left'],
 customGoal:['अपना लक्ष्य','Custom goal'],save:['सेव करें','Save'],
 streak:['लगातार दिन','Streak'],longest:['सबसे लंबा','Longest'],days:['दिन','days'],
 beadsLeft:['बाकी मनके','Beads left'],circle:['गोल','Circle'],linear:['सीधी','Linear'],
 malaDone:['माला पूर्ण! 🪷','Mala complete! 🪷'],goalDone:['आज का लक्ष्य पूरा! 🎉','Daily goal complete! 🎉'],
 yest:['कल','Yesterday'],week:['पिछले 7 दिन','Last 7 days'],month:['इस महीने','This month'],best:['सबसे अच्छा दिन','Best day'],avg:['औसत प्रति दिन','Average per day'],
 weekChart:['साप्ताहिक चार्ट','Weekly chart'],monthChart:['मासिक चार्ट (30 दिन)','Monthly chart (30 days)'],cal:['गतिविधि कैलेंडर','Activity calendar'],
 hist:['जाप इतिहास','Jap history'],noHist:['अभी कोई जाप दर्ज नहीं है। पहला जाप करते ही यहाँ दिखेगा।','No jap recorded yet. It will appear here after your first count.'],
 more_:['और दिखाएँ','Show more'],
 mantras:['मंत्र चयन','Mantra selection'],customM:['अपना मंत्र','Custom mantra'],customPh:['अपना मंत्र लिखें','Type your mantra'],
 mAudio:['मंत्र ऑडियो (आपकी फाइल)','Mantra audio (your file)'],pick:['फाइल चुनें','Choose file'],play:['चलाएँ','Play'],stop:['रोकें','Stop'],remove:['हटाएँ','Remove'],noFile:['कोई फाइल नहीं चुनी','No file chosen'],
 themes:['थीम और वॉलपेपर','Themes & wallpapers'],theme:['थीम','Theme'],wall:['वॉलपेपर','Wallpaper'],none:['कोई नहीं','None'],gallery:['गैलरी','Gallery'],
 ringS:['काउंटर का रूप','Counter style'],beadS:['मनके का डिज़ाइन','Bead design'],fontS:['अक्षर का आकार','Font size'],animS:['एनिमेशन','Animations'],
 artNote:['चित्र AI से बनाए गए हैं, असली तस्वीरें नहीं।','Artwork is AI-made, not real photographs.'],
 settings:['सेटिंग्स','Settings'],lang:['भाषा','Language'],sound:['टैप ध्वनि','Tap sound'],bell:['माला पूर्ण घंटी','Mala completion bell'],vib:['कंपन (वाइब्रेशन)','Vibration'],vol:['आवाज़','Volume'],wake:['फोकस में स्क्रीन चालू रखें','Keep screen on in Focus'],
 rem:['रिमाइंडर','Reminders'],morning:['सुबह का रिमाइंडर','Morning reminder'],evening:['शाम का रिमाइंडर','Evening reminder'],goalR:['दैनिक लक्ष्य रिमाइंडर','Daily goal reminder'],customR:['कस्टम रिमाइंडर','Custom reminder'],addR:['+ कस्टम समय जोड़ें','+ Add custom time'],
 notifNo:['नोटिफिकेशन की अनुमति नहीं मिली। फोन की सेटिंग में अनुमति दें।','Notification permission not granted. Allow it in phone settings.'],
 remNote:['रिमाइंडर फोन के अलार्म से लगते हैं। बैटरी सेवर में थोड़ी देर हो सकती है।','Reminders use phone alarms. Battery saver can delay them a little.'],
 music:['पृष्ठभूमि संगीत (आपकी फाइल)','Background music (your file)'],
 backup:['बैकअप और रीस्टोर','Backup & restore'],export_:['बैकअप सेव करें (JSON)','Save backup (JSON)'],import_:['बैकअप से रीस्टोर करें','Restore from backup'],
 restoreQ:['रीस्टोर करें?','Restore?'],restoreB:['मौजूदा सारा डेटा बैकअप फाइल के डेटा से बदल जाएगा।','All current data will be replaced by the backup file.'],
 backupOk:['बैकअप सेव हो गया','Backup saved'],restoreOk:['रीस्टोर हो गया','Restore complete'],restoreBad:['यह फाइल मान्य बैकअप नहीं है। कुछ नहीं बदला।','This is not a valid backup. Nothing was changed.'],
 resetAll:['सारा डेटा मिटाएँ','Erase all data'],resetAll1:['सारा डेटा मिटाएँ?','Erase all data?'],resetAll1b:['कुल जाप, इतिहास, लक्ष्य और सेटिंग सब मिट जाएँगे।','Lifetime total, history, goals and settings will all be erased.'],
 resetAll2:['आखिरी पुष्टि','Final confirmation'],resetAll2b:['यह वापस नहीं हो सकता। क्या आप सच में सब कुछ मिटाना चाहते हैं?','This cannot be undone. Do you really want to erase everything?'],erase:['हाँ, सब मिटाएँ','Yes, erase everything'],
 about:['परिचय','About'],privacy:['गोपनीयता नीति','Privacy policy'],version:['संस्करण','Version'],
 pol:[['यह ऐप आपका कोई डेटा इकट्ठा, भेजा या साझा नहीं करता।','This app does not collect, send or share any of your data.'],['कोई लॉगिन, खाता, सर्वर या क्लाउड नहीं है। ऐप में इंटरनेट की अनुमति भी नहीं है।','There is no login, account, server or cloud. The app does not even request internet permission.'],['आपका जाप, इतिहास और सेटिंग सिर्फ आपके फोन के लोकल डेटाबेस में रहते हैं।','Your jap, history and settings stay only in the app\'s local database on your phone.'],['बैकअप फाइल आप खुद चुनी हुई जगह पर सेव करते हैं। उसे कहाँ रखना है, यह आपका निर्णय है।','You save backup files to a place you choose. Where they go is your decision.'],['ऑडियो और गैलरी की फाइलें सिर्फ आपके चुनने पर इस्तेमाल होती हैं।','Audio and gallery files are used only when you choose them.'],['ऐप हटाने पर इसका लोकल डेटा भी हट जाता है, इसलिए पहले बैकअप सेव करें।','Uninstalling the app removes its local data, so save a backup first.']],
 aboutTxt:['राधे नाम जाप के लिए एक शांत, ऑफलाइन काउंटर। 108 मनकों की डिजिटल माला, दैनिक लक्ष्य, इतिहास और रिमाइंडर के साथ।','A calm, offline counter for Radha naam jap, with a 108-bead digital mala, daily goals, history and reminders.'],
 streakNote:['लगातार दिन = रोज़ कम से कम एक जाप।','Streak = at least one jap on each day.'],
 exit:['बाहर निकलें','Exit'],tapAnywhere:['कहीं भी टैप करें','Tap anywhere'],ambience:['संगीत','Music'],wakeOn:['स्क्रीन चालू','Screen on'],chooseMusic:['सेटिंग्स में संगीत फाइल चुनें','Choose a music file in Settings'],
 audioErr:['ऑडियो नहीं चल सका','Could not play the audio'],picked:['फाइल चुनी गई','File chosen'],
 s_ring_classic:['क्लासिक','Classic'],s_ring_glow:['सुनहरी चमक','Golden glow'],s_ring_minimal:['मिनिमल','Minimal'],
 b_pearl:['मोती','Pearl'],b_tulsi:['तुलसी','Tulsi'],b_rudraksha:['रुद्राक्ष','Rudraksha'],b_gold:['सोना','Gold'],
 hist_m:['जाप','jap'],ml:['माला','mala'],
 bead:['मनका','Bead'],beads:['मनके','beads'],
 darshan:['दर्शन','Darshan'],katha:['कथाएँ','Stories'],geet:['गीत','Songs'],
 guideS:['गाइड (Lime)','Guide (Lime)'],rvoiceS:['हर टैप पर राधा आवाज़ क्लिप (AI से बनी, असली रिकॉर्डिंग नहीं)','Radha voice clip on each tap (AI-made, not a real recording)'],
 slide:['स्लाइड-शो','Slide show'],setWall:['वॉलपेपर बनाएँ','Set as wallpaper'],aiNote:['AI से बनाया गया चित्र, असली तस्वीर नहीं।','AI-made painting, not a real photograph.'],
 sleepT:['स्लीप टाइमर','Sleep timer'],off:['बंद','Off'],min:['मिनट','min'],srcL:['स्रोत','Source'],licL:['लाइसेंस','Licence'],
 geetNote:['दोनों गीत असली रिकॉर्डिंग के 4 मिनट के अंश हैं, पूरे गीत नहीं।','Both songs are 4-minute excerpts of real recordings, not the full songs.'],
 credits:['क्रेडिट','Credits'],audioFail:['गीत नहीं चल सका','Could not play the song']
};
var MONTHS={hi:['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
var WD={hi:['रवि','सोम','मंगल','बुध','गुरु','शुक्र','शनि'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat']};
var S={kv:{},days:{},dm:[],st:{pos:0,session:0,today:0,lifetime:0,malas:0,malasToday:0},screen:'home',calY:0,calM:0,histN:60,playing:{music:false,mantra:false},wallData:'',focus:false,lastDate:''};
function cfg(k){return S.kv[k]!==undefined&&S.kv[k]!==''?S.kv[k]:DEF[k]}
function on(k){return cfg(k)==='1'}
function lang(){return cfg('lang')==='en'?1:0}
function t(k){return T[k]?T[k][lang()]:k}
function setKv(k,v){S.kv[k]=String(v);B.call('setKv',k,String(v))}
function mantraObj(){var id=cfg('mantra');if(id==='custom'&&cfg('custom'))return {id:'custom',hi:cfg('custom'),en:cfg('custom')};var m=MANTRAS.filter(function(x){return x.id===id})[0]||MANTRAS[0];return m}
function mname(m){return m[lang()?'en':'hi']}
function mantraNameById(id){if(id==='custom')return cfg('custom')||t('customM');var m=MANTRAS.filter(function(x){return x.id===id})[0];return m?mname(m):id}
function img(n){return window.__IMGS?window.__IMGS[n]:'img/'+n+'.jpg'}
function fmtNum(n){return Number(n).toLocaleString(lang()?'en-IN':'hi-IN')}
function fmtDate(k){var d=Core.parse(k);return d.getDate()+' '+MONTHS[lang()?'en':'hi'][d.getMonth()]+' '+d.getFullYear()+', '+WD[lang()?'en':'hi'][d.getDay()]}

function reload(){
  var a=B.json('getAll');
  S.kv=a.kv||{};S.days=Core.toMap(a.days);S.dm=a.dm||[];
  var st=a.state||{};S.st={pos:+st.pos||0,session:+st.session||0,today:+st.today||0,lifetime:+st.lifetime||0,malas:+st.malas||0,malasToday:+st.malasToday||0};
  S.lastDate=today();
  var d=nowD();if(!S.calY){S.calY=d.getFullYear();S.calM=d.getMonth()+1}
}
function applyTheme(){
  document.body.setAttribute('data-theme',cfg('theme'));
  document.body.className=(on('anim')?'':'anim0 ')+(cfg('wall')==='none'?'nowall':'')+(window.EXT&&EXT.bodyClass?' '+EXT.bodyClass():'');
  document.documentElement.style.setProperty('--fs',['15px','17px','19.5px','22px'][+cfg('font')]||'17px');
  var w=cfg('wall'),bg='';
  if(w==='custom'){if(!S.wallData)S.wallData=B.call('getWallpaper');bg=S.wallData?'url('+S.wallData+')':''}
  else if(w!=='none')bg=(window.EXT&&EXT.illu&&EXT.illu(w))||'url('+img(w)+')';
  $('#wall').style.backgroundImage=bg||'none';
  $('#veil').style.opacity=bg?(S.screen==='home'?'.8':'.9'):'1';
  B.call('setBars',BARS[cfg('theme')]||'#fff0f5');
}
/* ---------- audio / feedback ---------- */
var AC;
function ac(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(C)try{AC=new C()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f,t0,dur,vol,type){var a=ac();if(!a)return;var o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t0;o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(Math.max(vol,0.0002),s+0.01);g.gain.exponentialRampToValueAtTime(0.0001,s+dur);o.connect(g);g.connect(a.destination);o.start(s);o.stop(s+dur+0.05);window.__sounds=(window.__sounds||0)+1}
function vol(){return parseFloat(cfg('vol'))||0.5}
function tapFx(){if(on('vib'))vib(15);if(on('sound')){tone(520,0,0.14,0.3*vol());tone(780,0,0.09,0.12*vol())}}
function bellFx(){if(on('vib'))vib(120);if(on('bell')){[523,784,1318,1760].forEach(function(f,i){tone(f,0,2.2-i*0.3,0.22*vol()/(i+1))})}}
function vib(ms){try{B.call('vibrate',ms)}catch(e){}}
/* ---------- counting ---------- */
function doTap(){
  var r=B.json('tap',mantraObj().id);
  if(r.error)return null;
  var k=r.date;
  S.days[k]={c:+r.today,m:+r.malasToday};
  var mid=mantraObj().id,f=false;
  S.dm.forEach(function(x){if(x.d===k&&x.k===mid){x.c++;f=true}});
  if(!f)S.dm.push({d:k,k:mid,c:1});
  S.st={pos:+r.pos,session:+r.session,today:+r.today,lifetime:+r.lifetime,malas:+r.malas,malasToday:+r.malasToday};
  tapFx();radhaVoice();
  if(window.EXT&&EXT.onTap)EXT.onTap(r);
  updateLive(true);
  if(r.done){bellFx();celebrate(t('malaDone')+' '+fmtNum(S.st.malas));gSay('celeb')}
  var g=+cfg('goal');
  if(g>0&&S.st.today>=g&&S.kv.goalDone!==k){setKv('goalDone',k);setTimeout(function(){celebrate(t('goalDone'));gSay('goal')},r.done?1800:0)}
  return r;
}
function doUndo(){var r=B.json('undo');if(r.ok===false){toast(lang()?'Nothing to undo':'हटाने के लिए कुछ नहीं');return}reload();if(window.EXT&&EXT.onTap)EXT.onTap(null);updateLive(false);render()}
function fullRefresh(){reload();applyTheme();render()}
/* ---------- UI helpers ---------- */
var toastT;function toast(m){var e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){e.classList.remove('on')},2600)}
function modal(o){
  var m=$('#modal');
  m.innerHTML='<div class="box"><h3>'+esc(o.title||'')+'</h3>'+(o.body||'')+'<div class="acts">'+(o.cancel===false?'':'<button class="btn" data-m="no">'+esc(o.cancelText||t('cancel'))+'</button>')+(o.okText?'<button class="btn '+(o.danger?'danger':'pri')+'" data-m="ok">'+esc(o.okText)+'</button>':'')+'</div></div>';
  m.hidden=false;
  m.onclick=function(e){var b=e.target.closest('[data-m]');if(e.target===m){close();return}if(!b)return;if(b.getAttribute('data-m')==='ok'){var v=o.onok?o.onok(m):true;if(v===false)return}close();};
  function close(){m.hidden=true;m.innerHTML=''}
  return m;
}
function confirmM(title,body,okText,danger,cb){modal({title:title,body:'<p class="sub" style="font-size:.95rem;color:var(--ink)">'+esc(body)+'</p>',okText:okText,danger:danger,onok:function(){setTimeout(cb,0)}})}
function celebrate(msg){
  var c=document.createElement('div');c.className='celeb';c.textContent=msg;document.body.appendChild(c);
  setTimeout(function(){c.remove()},2600);
  if(!on('anim'))return;
  var cv=$('#fx'),W=cv.width=window.innerWidth,H=cv.height=window.innerHeight,x=cv.getContext('2d'),P=[];
  for(var i=0;i<70;i++){var a=Math.random()*Math.PI*2,s=2+Math.random()*7;P.push({x:W/2,y:H*0.4,vx:Math.cos(a)*s,vy:Math.sin(a)*s-3,r:2+Math.random()*3.5,l:1})}
  window.__fx=(window.__fx||0)+1;
  var f=0;(function step(){x.clearRect(0,0,W,H);f++;P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=0.18;p.vx*=0.99;p.l-=0.011;if(p.l>0){x.globalAlpha=Math.max(p.l,0);x.fillStyle=(p.r>3.2)?'#ffd54a':'#e0a82e';x.beginPath();x.arc(p.x,p.y,p.r,0,6.3);x.fill()}});x.globalAlpha=1;if(f<100)requestAnimationFrame(step);else x.clearRect(0,0,W,H)})();
}
var ICON={
 home:'<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 mala:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" stroke-dasharray="1 3.2"/><circle cx="12" cy="12" r="3"/></svg>',
 stats:'<svg viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
 focus:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>',
 more:'<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>'};
/* ---------- screens ---------- */
function setScreen(s){if(s==='focus'){openFocus();return}S.screen=s;applyTheme();render();$('#screen').scrollTop=0}
function navHtml(){
  var cur=S.screen,tab=({home:'home',mala:'mala',stats:'stats',history:'more',mantras:'more',themes:'more',settings:'more',about:'more',darshan:'more',katha:'more',geet:'more'})[cur]||'more';
  return ['home','mala','stats','focus','more'].map(function(k){return '<button data-go="'+k+'" class="'+(k===tab?'on':'')+'" id="nav-'+k+'">'+ICON[k]+'<span>'+t(k)+'</span></button>'}).join('');
}
var CIRC=2*Math.PI*118;
function ringDef(){return '<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5c76b"/><stop offset="1" stop-color="#c9962b"/></linearGradient></defs>'}
function goalHtml(){
  var g=+cfg('goal'),c=S.st.today,p=Core.pct(c,g),R=38,ci=2*Math.PI*R;
  return '<div class="card"><div class="row"><div class="goalring"><svg viewBox="0 0 100 100"><circle class="gbg" cx="50" cy="50" r="'+R+'"/><circle class="gfg" id="gfg" cx="50" cy="50" r="'+R+'" stroke-dasharray="'+ci+'" stroke-dashoffset="'+(ci*(1-p/100))+'"/></svg><div id="gpct">'+p+'%</div></div>'+
   '<div class="grow"><b>'+t('goal')+': '+fmtNum(g)+'</b><div class="sub"><span id="gdone">'+fmtNum(c)+'</span> '+t('done')+' &middot; <span id="gleft">'+fmtNum(Math.max(0,g-c))+'</span> '+t('left')+'</div>'+
   '<div class="sub" style="margin-top:4px">🔥 '+t('streak')+': <b id="gstr">'+Core.stats(S.days,today()).streak+'</b> &middot; '+t('longest')+': <b id="glong">'+Core.stats(S.days,today()).longest+'</b></div></div></div>'+
   '<button class="btn" style="margin-top:10px;width:100%" data-act="goalSheet">'+t('goalSet')+'</button></div>';
}

/* ---------- dhyan timer + auto jap ---------- */
var DH={min:0,left:0,t:null},AJ={sec:0,t:null};
function fmtMS(n){return p2(Math.floor(n/60))+':'+p2(n%60)}
function dhyanStart(m){clearInterval(DH.t);DH.min=m;DH.left=m*60;if(m>0)DH.t=setInterval(dhyanTick,1000);dhyanUi();gSay('home')}
function dhyanTick(){DH.left--;if(DH.left<=0){clearInterval(DH.t);DH.min=0;DH.left=0;bellFx();vib(200);toast(t('dhyanDone'))}dhyanUi()}
function autoSet(sec){clearInterval(AJ.t);AJ.sec=sec;if(sec>0)AJ.t=setInterval(function(){if(!document.hidden)doTap()},sec*1000);autoUi()}
function dhyanUi(){var e=$('#dhyanbox');if(e)e.innerHTML=dhyanInner()}
function autoUi(){var e=$('#autobox');if(e)e.innerHTML=autoInner()}
function dhyanInner(){return '<h3>'+t('dhyanT')+(DH.min>0?' &middot; <span id="dleft">'+fmtMS(DH.left)+'</span>':'')+'</h3><div>'+[5,11,21].map(function(m){return '<button class="chip '+(DH.min===m?'on':'')+'" data-act="dhyan" data-v="'+m+'">'+m+' '+t('min')+'</button>'}).join('')+(DH.min>0?'<button class="chip" data-act="dhyan" data-v="0">'+t('stopB')+'</button>':'')+'</div>'}
function autoInner(){return '<h3>'+t('autoT')+'</h3><div>'+[0,2,4,6].map(function(x){return '<button class="chip '+(AJ.sec===x?'on':'')+'" data-act="autoj" data-v="'+x+'">'+(x?x+' '+t('secU'):t('off'))+'</button>'}).join('')+'</div><div class="sub" style="margin-top:6px">'+t('autoNote')+'</div>'}

var SMARAN=[['नाम गिनती से ज़्यादा भाव मायने रखता है। आज जितना जपो, मन लगाकर जपो।','The feeling matters more than the count. Chant as much as you like today, with attention.'],['कुछ पल रुककर गहरी साँस लो, फिर "राधे राधे" बोलो।','Pause for a moment, take a deep breath, then say "Radhe Radhe".'],['आज किसी एक व्यक्ति के लिए मन में अच्छा सोचकर एक माला जपो।','Chant one mala today while wishing well for one person.'],['जप करते समय फ़ोन की बाकी बातें थोड़ी देर के लिए छोड़ दो।','While chanting, set aside the rest of the phone for a while.'],['थोड़ा ही सही, रोज़ जपना लंबे अंतराल से बेहतर है।','A little every day is better than long gaps.'],['जप के बाद एक मिनट शांत बैठकर सिर्फ़ नाम की गूँज सुनो।','After chanting, sit quietly for a minute and listen to the echo of the name.'],['आज की शुरुआत या अंत "राधे राधे" से करो।','Begin or end today with "Radhe Radhe".']];
var LIFEMARKS=[108,1008,5400,10800,108000],STREAKMARKS=[3,7,21,40];
function smaranHtml(){var i=Math.floor(nowD().getTime()/86400000)%SMARAN.length;return '<div class="card" id="smaranbox"><div class="sub">'+t('smaranT')+' &middot; '+t('smaranNote')+'</div><p style="margin:6px 0 0">'+esc(SMARAN[i][lang()])+'</p></div>'}
function padavHtml(){var s=Core.stats(S.days,today()),life=s.lifetime,st=s.streak,o='<h3>'+t('padav')+'</h3><div class="padav" id="padav">';
  LIFEMARKS.forEach(function(m){var g=life>=m;o+='<div class="pd'+(g?' got':'')+'"><b>'+(g?'✓ ':'○ ')+fmtNum(m)+'</b><span>'+t('lifeJap')+' &middot; '+(g?t('done_'):fmtNum(m-life)+' '+t('left_'))+'</span></div>'});
  STREAKMARKS.forEach(function(m){var g=st>=m;o+='<div class="pd'+(g?' got':'')+'"><b>'+(g?'✓ ':'○ ')+m+' '+t('days')+'</b><span>'+t('streakD')+' &middot; '+(g?t('done_'):(m-st)+' '+t('left_'))+'</span></div>'});
  return o+'</div><div class="sub" style="margin:6px 2px">'+t('padavNote')+'</div>'}
/* ---------- app-generated Bhoopali tune ---------- */
var TN={on:false,nodes:[],timer:null,gain:null};
var BHOOP=[261.63,293.66,329.63,392,440,523.25,587.33,659.25],PHRASE=[0,1,2,3,2,1,2,0,3,4,3,2,1,0];
function tuneStart(){var a=ac();if(!a||TN.on)return;stopSong();if(S.playing.music){B.call('stopAudio','music');S.playing.music=false}
  TN.on=true;TN.gain=a.createGain();TN.gain.gain.value=0;TN.gain.connect(a.destination);TN.gain.gain.linearRampToValueAtTime(0.5*vol()*1.6,a.currentTime+1.5);
  [130.81,196,261.63].forEach(function(f){var o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;g.gain.value=0.05;o.connect(g);g.connect(TN.gain);o.start();TN.nodes.push(o)});
  var step=0;TN.timer=setInterval(function(){var i=Math.max(0,Math.min(7,PHRASE[step%PHRASE.length]+(Math.floor(step/PHRASE.length)%2)*(step%3===0?1:0)));step++;
    var n=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=BHOOP[i];g.gain.setValueAtTime(0.0001,n);g.gain.exponentialRampToValueAtTime(0.28,n+0.03);g.gain.exponentialRampToValueAtTime(0.0001,n+1.1);o.connect(g);g.connect(TN.gain);o.start(n);o.stop(n+1.2);window.__tune=(window.__tune||0)+1},620)}
function tuneStop(){if(!TN.on)return;TN.on=false;clearInterval(TN.timer);var nodes=TN.nodes,g=TN.gain;TN.nodes=[];try{g.gain.cancelScheduledValues(0);g.gain.setValueAtTime(g.gain.value,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+0.5)}catch(e){}setTimeout(function(){nodes.forEach(function(o){try{o.stop()}catch(e){}});try{g.disconnect()}catch(e){}},700)}
function homeHtml(){
  var m=mantraObj(),pos=S.st.pos;
  return '<div class="home"><div class="greet">राधे राधे 🙏</div><div class="tag">'+t('tagline')+'</div>'+
  '<button class="mchip" data-go="mantras" id="mchip">'+esc(mname(m))+' ▾</button>'+
  '<div class="counter" data-ring="'+cfg('ring')+'" id="counter"><svg viewBox="0 0 272 272">'+ringDef()+'<circle class="ringbg" cx="136" cy="136" r="118"/><circle class="ringfg" id="rfg" cx="136" cy="136" r="118" stroke-dasharray="'+CIRC+'" stroke-dashoffset="'+(CIRC*(1-pos/108))+'"/></svg>'+
  '<div id="tapbtn" role="button" aria-label="'+esc(mname(m))+'"><span class="lot">🪷</span><div class="num" id="cnt">'+fmtNum(S.st.session)+'</div><div class="lbl" id="btnlbl">'+esc(m.hi)+'</div></div></div>'+
  '<div class="mpos"><span class="sub">'+t('malaN')+' #<span id="mnum">'+(S.st.malas+1)+'</span> &middot; </span>'+t('bead')+' <span id="mpos">'+pos+'</span> / 108</div>'+
  '<div class="stats3"><div class="stat"><b id="sToday">'+fmtNum(S.st.today)+'</b><span>'+t('today')+'</span></div><div class="stat"><b id="sMalas">'+fmtNum(S.st.malas)+'</b><span>'+t('malas')+'</span></div><div class="stat"><b id="sLife">'+fmtNum(S.st.lifetime)+'</b><span>'+t('life')+'</span></div></div>'+
  '<div class="acts"><button class="btn" id="undo" data-act="undo">'+t('undo')+'</button><button class="btn" id="reset" data-act="resetSession">'+t('reset')+'</button></div>'+
  '<div id="goalbox">'+goalHtml()+'</div>'+'<div class="card" id="dhyanbox">'+dhyanInner()+'</div><div class="card" id="autobox">'+autoInner()+'</div>'+(window.EXT&&EXT.homeExtra?EXT.homeExtra():'')+smaranHtml()+'</div>';
}
function beadsHtml(){
  var pos=S.st.pos,out='',view=cfg('malaView');
  if(view==='circle'){
    out='<svg class="circ" viewBox="0 0 340 340"><path d="M170 12 L162 -2 M170 12 L178 -2" stroke="var(--gold)" stroke-width="2" fill="none"/>';
    for(var i=0;i<108;i++){var a=(-90+i*360/108)*Math.PI/180,x=170+148*Math.cos(a),y=172+148*Math.sin(a);
      out+='<circle class="bead'+(i<pos?' f':'')+(i===pos-1?' cur':'')+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+((i===0?4.6:3.7)*(window.EXT&&EXT.msz?EXT.msz():1)).toFixed(2)+'"/>'}
    out+='</svg>'+lotusHtml()+'<div class="mcount"><b id="mcnt">'+pos+'</b><span class="sub">/ 108 '+t('beads')+'</span></div>';
  }else{
    out='<div class="lin" style="'+(window.EXT&&EXT.linStyle?EXT.linStyle():'')+'">';for(var j=0;j<108;j++)out+='<i class="bead'+(j<pos?' f':'')+(j===pos-1?' cur':'')+'"></i>';out+='</div>'+'<div style="text-align:center"><b id="mcnt" style="font-size:2rem">'+pos+'</b> <span class="sub">/ 108 '+t('beads')+'</span></div>';
  }
  return out;
}
function lotusHtml(){
  var p=S.st.pos/108,s=(0.3+0.7*p).toFixed(3),pet='';
  for(var i=0;i<8;i++)pet+='<ellipse cx="50" cy="26" rx="9" ry="22" fill="var(--accent2)" fill-opacity=".55" stroke="var(--gold)" stroke-width=".8" transform="rotate('+i*45+' 50 50)"/>';
  return '<div class="lotus" id="lotus" style="transform:scale('+s+');opacity:'+(0.3+0.5*p).toFixed(2)+'"><svg viewBox="0 0 100 100">'+pet+'<circle cx="50" cy="50" r="7" fill="var(--gold)"/></svg></div>';
}
function malaHtml(){
  var pos=S.st.pos;
  return '<h2>'+t('mala')+'</h2><div class="card"><div class="row between" style="margin-bottom:6px"><div><b>'+t('malaN')+' #<span id="malaNo">'+(S.st.malas+1)+'</span></b><div class="sub">'+t('malas')+': <b id="mdone">'+fmtNum(S.st.malas)+'</b> &middot; '+t('beadsLeft')+': <b id="mleft">'+(108-pos)+'</b></div></div>'+
  '<div><button class="chip '+(cfg('malaView')==='circle'?'on':'')+'" data-act="malaView" data-v="circle">'+t('circle')+'</button><button class="chip '+(cfg('malaView')==='linear'?'on':'')+'" data-act="malaView" data-v="linear">'+t('linear')+'</button></div></div>'+
  '<div class="mala" id="malabox" data-bead="'+cfg('bead')+'" style="'+(window.EXT&&EXT.malaStyle?EXT.malaStyle():'')+'">'+beadsHtml()+'</div>'+
  '<div id="tapbtn2" class="bigbtn" role="button" style="text-align:center">'+esc(mantraObj().hi)+'</div></div>';
}
function bars(series,labelFn,showVal){
  var W=330,H=150,mx=Math.max.apply(null,series.map(function(s){return s.c}).concat([1])),n=series.length,bw=(W-10)/n,o='<svg viewBox="0 0 '+W+' '+H+'">';
  series.forEach(function(s,i){var h=Math.round((H-34)*s.c/mx),x=5+i*bw;
    o+='<rect x="'+(x+bw*0.15).toFixed(1)+'" y="'+(H-20-h)+'" width="'+(bw*0.7).toFixed(1)+'" height="'+Math.max(h,s.c>0?2:0)+'" rx="3" fill="var(--accent)"/>';
    if(showVal&&s.c>0)o+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-24-h)+'" font-size="9" text-anchor="middle" fill="var(--ink)">'+s.c+'</text>';
    var lb=labelFn(s,i);if(lb)o+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(H-6)+'" font-size="9" text-anchor="middle" fill="var(--sub)">'+lb+'</text>'});
  return o+'</svg>';
}
function statsHtml(){
  var td=today(),s=Core.stats(S.days,td),g=+cfg('goal'),L=lang()?'en':'hi';
  var cm=Core.monthCells(S.calY,S.calM,S.days),cal='';
  WD[L].forEach(function(w){cal+='<div class="h">'+w+'</div>'});
  for(var i=0;i<cm.lead;i++)cal+='<div></div>';
  cm.days.forEach(function(d){
    var a=d.c>0?Math.min(1,0.25+0.75*d.c/Math.max(g,1)):0,full=g>0&&d.c>=g;
    cal+='<div class="d'+(d.d===td?' t':'')+'" data-act="calDay" data-k="'+d.d+'" style="'+(d.c>0?'background:'+(full?'var(--gold)':'rgba(214,51,108,'+a.toFixed(2)+')')+';color:'+(a>0.5||full?'#fff':'var(--ink)'):'')+'">'+d.n+'</div>'});
  var wk=Core.series(S.days,td,7),mo=Core.series(S.days,td,30);
  return '<h2>'+t('stats')+'</h2><div class="grid2">'+
   kpi(t('today'),s.today,'kToday')+kpi(t('yest'),s.yesterday,'kYest')+kpi(t('week'),s.week,'kWeek')+kpi(t('month'),s.month,'kMonth')+
   kpi(t('life'),s.lifetime,'kLife')+kpi(t('malas'),s.malas,'kMalas')+
   kpi(t('best'),s.best.d?fmtNum(s.best.c):'-','kBest',s.best.d?fmtDate(s.best.d):'')+kpi(t('avg'),s.avg,'kAvg')+
   kpi('🔥 '+t('streak'),s.streak+' '+t('days'),'kStreak')+kpi(t('longest'),s.longest+' '+t('days'),'kLong')+'</div>'+
   '<div class="sub" style="margin:6px 2px">'+t('streakNote')+'</div>'+
   '<h3>'+t('cal')+'</h3><div class="card"><div class="row between" style="margin-bottom:8px"><button class="btn" data-act="calPrev">‹</button><b id="calTitle">'+MONTHS[L][S.calM-1]+' '+S.calY+'</b><button class="btn" data-act="calNext">›</button></div><div class="cal" id="calgrid">'+cal+'</div></div>'+
   '<h3>'+t('weekChart')+'</h3><div class="card charts" id="weekChart">'+bars(wk,function(x){return WD[L][Core.parse(x.d).getDay()]},true)+'</div>'+
   '<h3>'+t('monthChart')+'</h3><div class="card charts" id="monthChart">'+bars(mo,function(x,i){return i%5===0?Core.parse(x.d).getDate():''},false)+'</div>'+padavHtml();
}
function kpi(l,v,id,sub){return '<div class="kpi"><b id="'+id+'">'+(typeof v==='number'?fmtNum(v):v)+'</b><span>'+l+'</span>'+(sub?'<div class="sub">'+sub+'</div>':'')+'</div>'}
function historyHtml(){
  var keys=Object.keys(S.days).filter(function(k){return S.days[k].c>0}).sort().reverse();
  if(!keys.length)return '<h2>'+t('hist')+'</h2><div class="card sub">'+t('noHist')+'</div>';
  var by={};S.dm.forEach(function(x){(by[x.d]=by[x.d]||[]).push(x)});
  var o='<h2>'+t('hist')+'</h2>';
  keys.slice(0,S.histN).forEach(function(k){var d=S.days[k];
    o+='<div class="card hist"><div class="row between"><b>'+fmtDate(k)+'</b><b>'+fmtNum(d.c)+' '+t('hist_m')+'</b></div><div class="sub">'+t('ml')+': '+d.m+'</div><div style="margin-top:4px">'+(by[k]||[]).map(function(x){return '<span class="chip" style="font-size:.78rem;margin-bottom:0">'+esc(mantraNameById(x.k))+' &middot; '+fmtNum(x.c)+'</span>'}).join('')+'</div></div>'});
  if(keys.length>S.histN)o+='<button class="btn" style="width:100%" data-act="histMore">'+t('more_')+'</button>';
  return o;
}
function mantrasHtml(){
  var cur=cfg('mantra'),tot={};S.dm.forEach(function(x){tot[x.k]=(tot[x.k]||0)+x.c});
  var o='<h2>'+t('mantras')+'</h2><div class="list">';
  MANTRAS.forEach(function(m){o+='<div class="it '+(cur===m.id?'sel':'')+'" data-act="pickMantra" data-id="'+m.id+'"><div class="grow"><div class="big">'+m.hi+'</div><div class="sub">'+m.en+'</div></div><span class="sub">'+fmtNum(tot[m.id]||0)+'</span></div>'});
  o+='<div class="it '+(cur==='custom'?'sel':'')+'" data-act="pickMantra" data-id="custom"><div class="grow"><div class="big">'+esc(cfg('custom')||t('customM'))+'</div><div class="sub">'+t('customM')+'</div></div><span class="sub">'+fmtNum(tot.custom||0)+'</span></div></div>'+
   '<div class="card"><div class="row"><input type="text" id="customIn" maxlength="40" placeholder="'+t('customPh')+'" value="'+esc(cfg('custom'))+'"><button class="btn pri" data-act="saveCustom">'+t('save')+'</button></div></div>'+
   '<h3>'+t('mAudio')+'</h3>'+audioCard('mantra');
  return o;
}
function audioCard(slot){
  var nm=S.kv['name_'+slot];
  return '<div class="card"><div class="sub" style="margin-bottom:8px" id="aname_'+slot+'">'+(nm?esc(nm):t('noFile'))+'</div><div class="row"><button class="btn" data-act="pickAudio" data-slot="'+slot+'">'+t('pick')+'</button>'+
   (nm?'<button class="btn pri" data-act="toggleAudio" data-slot="'+slot+'" id="abtn_'+slot+'">'+(S.playing[slot]?t('stop'):t('play'))+'</button><button class="btn danger" data-act="clearAudio" data-slot="'+slot+'">'+t('remove')+'</button>':'')+'</div></div>';
}
function chips(key,opts,act){return opts.map(function(o){return '<button class="chip '+(cfg(key)===o[0]?'on':'')+'" data-act="'+act+'" data-k="'+key+'" data-v="'+o[0]+'">'+o[1]+'</button>'}).join('')}
function themesHtml(){
  var o='<h2>'+t('themes')+'</h2><h3>'+t('theme')+'</h3><div class="themes">';
  THEMES.forEach(function(x){o+='<button class="'+(cfg('theme')===x[0]?'on':'')+'" data-act="opt" data-k="theme" data-v="'+x[0]+'" style="background:linear-gradient(160deg,'+x[3]+','+x[4]+');color:'+x[5]+'">'+x[lang()?2:1]+'</button>'});
  o+='</div><h3>'+t('wall')+'</h3><div class="walls"><button class="'+(cfg('wall')==='none'?'on':'')+'" data-act="opt" data-k="wall" data-v="none">'+t('none')+'</button>';
  WALLS.forEach(function(w){o+='<button class="'+(cfg('wall')===w?'on':'')+'" data-act="opt" data-k="wall" data-v="'+w+'" style="background-image:url('+img(w)+')"></button>'});
  o+='<button class="'+(cfg('wall')==='custom'?'on':'')+'" data-act="pickWall" style="'+(S.wallData?'background-image:url('+S.wallData+')':'')+'">'+t('gallery')+'</button></div><div class="sub" style="margin:6px 2px">'+t('artNote')+'</div>'+
  '<h3>'+t('ringS')+'</h3>'+chips('ring',[['classic',t('s_ring_classic')],['glow',t('s_ring_glow')],['minimal',t('s_ring_minimal')]],'opt')+
  '<h3>'+t('beadS')+'</h3>'+chips('bead',[['pearl',t('b_pearl')],['tulsi',t('b_tulsi')],['rudraksha',t('b_rudraksha')],['gold',t('b_gold')]],'opt')+
  '<h3>'+t('fontS')+'</h3>'+chips('font',[['0','A-'],['1','A'],['2','A+']],'opt')+
  '<h3>'+t('animS')+'</h3><div class="card row between"><span>'+t('animS')+'</span><button class="sw '+(on('anim')?'on':'')+'" data-act="toggle" data-k="anim" id="sw_anim"></button></div>';
  return o;
}
function remList(){try{var a=JSON.parse(S.kv.reminders||'[]');if(a.length)return a}catch(e){}return [{type:'morning',h:6,m:0,on:false},{type:'evening',h:19,m:0,on:false},{type:'goal',h:20,m:0,on:false}]}
function p2(n){return n<10?'0'+n:''+n}
function sw(k,l){return '<div class="row between" style="padding:6px 0"><span>'+l+'</span><button class="sw '+(on(k)?'on':'')+'" data-act="toggle" data-k="'+k+'" id="sw_'+k+'"></button></div>'}
function settingsHtml(){
  var o='<h2>'+t('settings')+'</h2><div class="card"><div style="margin-bottom:6px">'+t('lang')+'</div>'+chips('lang',[['hi','हिन्दी'],['en','English']],'opt')+'</div>'+
   '<div class="card">'+sw('sound',t('sound'))+sw('bell',t('bell'))+sw('vib',t('vib'))+sw('wake',t('wake'))+sw('guide',t('guideS'))+sw('rvoice',t('rvoiceS'))+'<div style="margin-top:6px">'+t('vol')+'</div><input type="range" id="volr" min="0" max="1" step="0.05" value="'+vol()+'"></div>'+
   '<h3>'+t('rem')+'</h3><div class="card" id="remBox">';
  remList().forEach(function(r,i){
    var lb=r.type==='morning'?t('morning'):r.type==='evening'?t('evening'):r.type==='goal'?t('goalR'):t('customR');
    o+='<div class="row between" style="padding:6px 0"><div class="grow">'+lb+'</div><input type="time" data-act="remTime" data-i="'+i+'" value="'+p2(r.h)+':'+p2(r.m)+'"><button class="sw '+(r.on?'on':'')+'" data-act="remOn" data-i="'+i+'" style="margin-left:8px"></button>'+(r.type==='custom'?'<button class="btn danger" data-act="remDel" data-i="'+i+'" style="padding:6px 10px;margin-left:6px">✕</button>':'')+'</div>'});
  o+='<button class="btn" data-act="remAdd" style="width:100%;margin-top:6px">'+t('addR')+'</button><div class="sub" style="margin-top:8px">'+t('remNote')+'</div></div>'+
   '<h3>'+t('music')+'</h3>'+audioCard('music')+
   '<h3>'+t('backup')+'</h3><div class="card"><button class="btn pri" style="width:100%;margin-bottom:8px" data-act="export">'+t('export_')+'</button><button class="btn" style="width:100%" data-act="import">'+t('import_')+'</button></div>'+(window.EXT&&EXT.backupExtra?EXT.backupExtra():'')+
   '<div class="card"><button class="btn danger" style="width:100%" data-act="resetAll">'+t('resetAll')+'</button></div>'+
   '<div class="card row between" data-go="about"><span>'+t('privacy')+'</span><span>›</span></div><div class="sub" style="text-align:center">'+t('version')+' '+B.call('version')+'</div>';
  return o;
}
function aboutHtml(){
  return '<div class="about"><h2>'+t('about')+'</h2><div class="card" style="text-align:center"><img src="'+img('radha1')+'" alt=""><h3 style="color:var(--ink);font-size:1.2rem;margin-top:8px">Radhe Radhe &ndash; Naam Jap</h3><div class="sub">'+t('tagline')+'</div><div class="sub" style="margin-top:6px">'+t('version')+' '+B.call('version')+'</div></div>'+
   '<div class="card"><p style="margin:0">'+t('aboutTxt')+'</p><p class="sub">'+t('artNote')+'</p></div>'+
   '<h3 id="privacy">'+t('privacy')+'</h3><div class="card pol">'+T.pol.map(function(p){return '<p>'+esc(p[lang()])+'</p>'}).join('')+'</div></div>';
}
function moreHtml(){
  return '<h2>'+t('more')+'</h2><div class="menu">'+[['darshan','🖼 '+t('darshan')],['katha','📖 '+t('katha')],['geet','🎵 '+t('geet')],['history','📜 '+t('hist')],['mantras','🪷 '+t('mantras')],['themes','🎨 '+t('themes')],['settings','⚙️ '+t('settings')],['about','ℹ️ '+t('about')]].concat(window.EXT?EXT.menu():[]).map(function(x){return '<button data-go="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
}

var GL={
 home:['Radhe Radhe! Neeche gol button par tap karo. Har tap par ek naam jap gina jata hai.','Ring ek mala ka hissa dikhati hai. 108 manke poore hone par ek mala poori hoti hai.','Daily goal niche set kar sakte ho. Roz thoda jap karoge to streak badhti jayegi.','Galti se tap ho gaya? "Pichla hatao" se last count wapas ho jata hai.'],
 mala:['Ye 108 mankon ki mala hai. Har tap par ek manka bharta hai aur kamal khilta jata hai.','Gol ya seedhi mala, dono tarah se dekh sakte ho. Upar wale button se badlo.','108 poore hote hi agli mala apne aap shuru ho jati hai.'],
 stats:['Ye sab aankde tumhare apne jap se bante hain, kuch bhi nakli nahi.','Calendar mein kisi din par tap karo, us din ka jap dikhega.','Streak ka matlab roz kam se kam ek jap.'],
 history:['Yahan har din ka jap aur mantra ke hisaab se ginti dikhti hai.','Naya din shuru hote hi history mein ek nayi line judti hai.'],
 mantras:['Apna pyara mantra chuno. Wahi Home par button par dikhega.','Chahe to apna khud ka mantra bhi likh sakte ho.'],
 themes:['Theme aur wallpaper badal kar app ko apne man jaisa banao.','Ye chitra AI se bane hain, asli photo nahi.'],
 settings:['Reminder lagao, to app yaad dilayegi. Phone ki notification permission chahiye hogi.','Backup file zaroor save rakho. App hatane par local data bhi hat jata hai.','Awaaz aur vibration yahan se kam ya band kar sakte ho.'],
 about:['Ye app tumhara data kahin nahi bhejta. Sab kuch sirf phone mein rehta hai.'],
 more:['Yahan se Darshan, Katha, Geet, History aur Settings khul jayenge.'],
 darshan:['Yahan Radha Rani aur Krishna ji ke darshan hain. Aage ya peeche dekho, ya slide-show chalao.','Ye chitra AI se bane hain, asli photo nahi. Bas man se darshan karo.'],
 katha:['Kisi bhi leela par tap karo, poori katha khul jayegi. Neeche Bhagavatam ka reference bhi likha hai.','Kanha ki baal leelayein padho. Pehle makhan chori se shuru karo.'],
 geet:['Ye asli recording ke 4 minute ke ansh hain, poore gaane nahi. Neeche licence aur source likha hai.','Sleep timer laga lo, geet apne aap band ho jayega.'],
 celeb:['Ek mala poori hui! Radhe Radhe!','Bahut sundar. Nayi mala shuru ho gayi.','Radha naam ka ek aur sundar chakkar poora hua.'],
 goal:['Aaj ka goal poora! Kal bhi isi tarah milte hain.','Shabaash! Aaj ka sankalp poora hua.']
};
var gQ={},gLast='';
function gNextLine(ctx){var a=GL[ctx]||(window.EXT&&EXT.GL&&EXT.GL[ctx])||GL.more;if(!gQ[ctx]||!gQ[ctx].length){gQ[ctx]=a.slice().sort(function(){return Math.random()-.5});if(gQ[ctx].length>1&&gQ[ctx][0]===gLast)gQ[ctx].push(gQ[ctx].shift())}var l=gQ[ctx].shift();gLast=l;return l}
var gM=null;
function guideHtml(){if(!on('guide'))return '';return '<div class="guide"><div class="gmasc" id="gmasc" data-act="gPoke"></div><div class="gbub"><p id="gtext">'+esc(S.gmsg||'')+'</p><div class="gbtn"><button data-act="gNext">Agla tip</button><button data-act="gHide">Chhupao</button></div></div></div>'}
function mountGuide(){var h=$('#gmasc');gM=null;if(h&&window.LimeMascot){try{gM=LimeMascot.create(h,56)}catch(e){}}}
function gSay(ctx){if(!on('guide'))return;S.gmsg=gNextLine(ctx);var e=$('#gtext');if(e)e.textContent=S.gmsg;try{gM&&gM.poke()}catch(e2){}}
/* ---------- songs / darshan / katha ---------- */
var SONGS=[
 {id:'hari',file:'audio/hari.mp3',title:'हरि हरये नमः कृष्ण (नाम संकीर्तन)',en:'Hari Haraye Namah Krsna (Nama Sankirtana)',who:'ए. सी. भक्तिवेदांत स्वामी (स्वर, संगीत), नरोत्तम दास (रचना). रिकॉर्डिंग स्रोत: Bhaktivedanta Book Trust (BBT)',whoEn:'A. C. Bhaktivedanta Swami (voice, music), text by Narottama Das. Recording source: Bhaktivedanta Book Trust (BBT)',src:'https://commons.wikimedia.org/wiki/File:Hari_Haraye_Namah_Krsna_(Nama_Sankirtana)_by_Narottama_Dasa.ogg',note:'बदलाव किए गए: 19 मिनट की मूल रिकॉर्डिंग से 1:00 से 4 मिनट का अंश, शुरू-अंत में फ़ेड, mono MP3। यह बदला हुआ अंश भी CC BY-SA 3.0 के अंतर्गत साझा है।',noteEn:'Changes: a 4-minute excerpt from 1:00 of the 19-minute original, fades at start and end, mono MP3. This adapted excerpt is also shared under CC BY-SA 3.0.'},
 {id:'yaso',file:'audio/yaso.mp3',title:'यशोमती-नंदन (श्री नाम-कीर्तन)',en:'Yasomati-nandana (Sri Nama-kirtana)',who:'ए. सी. भक्तिवेदांत स्वामी (स्वर, संगीत), भक्तिविनोद ठाकुर (रचना). रिकॉर्डिंग स्रोत: Bhaktivedanta Book Trust (BBT)',whoEn:'A. C. Bhaktivedanta Swami (voice, music), text by Bhaktivinoda Thakur. Recording source: Bhaktivedanta Book Trust (BBT)',src:'https://commons.wikimedia.org/wiki/File:Yasomati-nandana_(Sri_Nama-kirtana).ogg',note:'बदलाव किए गए: 11 मिनट की मूल रिकॉर्डिंग से 0:20 से 4 मिनट का अंश, शुरू-अंत में फ़ेड, mono MP3। यह बदला हुआ अंश भी CC BY-SA 3.0 के अंतर्गत साझा है।',noteEn:'Changes: a 4-minute excerpt from 0:20 of the 11-minute original, fades at start and end, mono MP3. This adapted excerpt is also shared under CC BY-SA 3.0.'}
];
var LICURL='https://creativecommons.org/licenses/by-sa/3.0/';
var AUD=null,sleepT=null,songId='';
function assetBase(){return window.__ASSET||''}
function aud(){if(!AUD){AUD=new Audio();AUD.preload='auto';AUD.addEventListener('timeupdate',songTick);AUD.addEventListener('ended',function(){songId='';if(S.screen==='geet')render()});AUD.addEventListener('error',function(){songId='';toast(t('audioFail'));if(S.screen==='geet')render()})}return AUD}
function songTick(){var r=$('#seek'),c=$('#ctime');if(r&&AUD&&AUD.duration){r.max=Math.floor(AUD.duration);if(!r.dataset.drag)r.value=Math.floor(AUD.currentTime)}if(c&&AUD)c.textContent=fmtT(AUD.currentTime)+' / '+fmtT(AUD.duration||0)}
function fmtT(x){x=Math.floor(x||0);return Math.floor(x/60)+':'+(x%60<10?'0':'')+(x%60)}
function playSong(id){tuneStop();var sg=SONGS.filter(function(x){return x.id===id})[0];var a=aud();if(songId===id){a.pause();songId='';render();return}
 if(S.playing.music){B.call('stopAudio','music');S.playing.music=false}
 a.src=assetBase()+sg.file;songId=id;var pr=a.play();if(pr&&pr.catch)pr.catch(function(){songId='';toast(t('audioFail'));render()});render()}
function stopSong(){if(AUD){AUD.pause()}songId=''}
function setSleep(m){clearTimeout(sleepT);S.sleepMin=m;if(m>0)sleepT=setTimeout(function(){stopSong();tuneStop();S.sleepMin=0;if(S.screen==='geet')render()},m*60000);render()}
function geetHtml(){
  var o='<h2>'+t('geet')+'</h2><div class="sub" style="margin:0 2px 10px">'+t('geetNote')+'</div>';
  SONGS.forEach(function(sg){var pl=songId===sg.id;
    o+='<div class="card song"><b>'+esc(lang()?sg.en:sg.title)+'</b><div class="sub">'+esc(lang()?sg.whoEn:sg.who)+'</div><div class="ctl"><button class="btn pri" data-act="song" data-id="'+sg.id+'">'+(pl?'■ '+t('stop'):'▶ '+t('play'))+'</button><span class="sub" id="'+(pl?'ctime':'')+'">'+(pl?'':'')+'</span></div>'+
     (pl?'<input type="range" id="seek" min="0" max="240" value="0" step="1">':'')+
     '<div class="lic">'+t('licL')+': <a href="'+LICURL+'">CC BY-SA 3.0</a> ('+LICURL+')<br>'+t('srcL')+': <a href="'+sg.src+'">'+esc(sg.src)+'</a><br>'+esc(lang()?sg.noteEn:sg.note)+'</div></div>'});
  o+='<div class="card tune"><b>'+t('tuneT')+'</b><div class="sub">'+t('tuneNote')+'</div><div class="ctl"><button class="btn pri" id="tunebtn" data-act="tune">'+(TN.on?'■ '+t('tuneOff'):'▶ '+t('tuneOn'))+'</button></div></div>';
  o+='<h3>'+t('sleepT')+'</h3><div>'+[0,15,30,60].map(function(m){return '<button class="chip '+((S.sleepMin||0)===m?'on':'')+'" data-act="sleep" data-m="'+m+'">'+(m?m+' '+t('min'):t('off'))+'</button>'}).join('')+'</div>';
  return o;
}
function darshanHtml(){
  var n=WALLS.length,i=S.dIdx||0;
  return '<div class="dar"><h2>'+t('darshan')+'</h2><img id="darimg" src="'+img(WALLS[i])+'" alt=""><div class="row between" style="margin:10px 0"><button class="btn" data-act="darPrev">‹</button><b id="darn">'+(i+1)+' / '+n+'</b><button class="btn" data-act="darNext">›</button></div>'+
   '<div class="row"><button class="btn '+(S.slide?'pri':'')+'" data-act="darSlide">'+t('slide')+(S.slide?' ✓':'')+'</button><button class="btn" data-act="darWall">'+t('setWall')+'</button></div><div class="sub" style="margin-top:8px">'+t('aiNote')+'</div></div>';
}
function kathaHtml(){
  var o='<h2>'+t('katha')+'</h2><div class="sub" style="margin:0 2px 10px">'+(lang()?'Stories from the Bhagavata Purana (Canto 10), retold in short.':'भागवत पुराण (दशम स्कंध) की कथाएँ, संक्षेप में।')+'</div>';
  (window.STORIES||[]).forEach(function(st,i){var open=S.kOpen===i;o+='<div class="card kat" data-act="kOpen" data-i="'+i+'"><div class="row between"><b>'+esc(st.title)+'</b><span>'+(open?'−':'+')+'</span></div><div class="sub">'+esc(st.ref)+'</div>'+(open?'<div class="body">'+esc(st.body)+'</div>':'')+'</div>'});
  return o;
}
function creditsHtml(){
  return '<h3>'+t('credits')+'</h3><div class="card pol"><p>'+(lang()?'Songs: A. C. Bhaktivedanta Swami, recordings by Bhaktivedanta Book Trust (BBT), CC BY-SA 3.0, with source links on the Songs screen. Adapted 4-minute excerpts.':'गीत: ए. सी. भक्तिवेदांत स्वामी, रिकॉर्डिंग Bhaktivedanta Book Trust (BBT), CC BY-SA 3.0। स्रोत लिंक गीत स्क्रीन पर हैं। 4 मिनट के बदले हुए अंश।')+'</p><p>'+(lang()?'Guide mascot: Lime blob, avatar-core by Stephane Montlouis-Calixte and contributors, MIT licence.':'गाइड मैस्कॉट: Lime blob, avatar-core (Stéphane Montlouis-Calixte और योगदानकर्ता), MIT लाइसेंस।')+'</p><p>'+(lang()?'Stories: retold from Srimad Bhagavatam Canto 10 (bhagavata.org).':'कथाएँ: श्रीमद्भागवत दशम स्कंध से संक्षेप में (bhagavata.org)।')+'</p><p>'+(lang()?'Paintings are AI-made. The Radha voice clip is AI-generated, not a human recording. Tap sounds are generated tones. Emoji glyphs: Noto Emoji, SIL OFL.':'चित्र AI से बने हैं। राधा आवाज़ AI से बनी है, मानव रिकॉर्डिंग नहीं। टैप ध्वनियाँ बनाई गई स्वर-तरंगें हैं। इमोजी ग्लिफ़: Noto Emoji, SIL OFL।')+'</p></div>';
}
var VC=null;function radhaVoice(){if(!on('rvoice'))return;if(!VC){VC=new Audio(assetBase()+'audio/radha_voice.wav')}if(VC.paused||VC.ended){try{VC.currentTime=0;var p=VC.play();if(p&&p.catch)p.catch(function(){})}catch(e){}}}
function render(){
  var s=S.screen,h={home:homeHtml,mala:malaHtml,stats:statsHtml,more:moreHtml,history:historyHtml,mantras:mantrasHtml,themes:themesHtml,settings:settingsHtml,about:aboutHtml,darshan:darshanHtml,katha:kathaHtml,geet:geetHtml}[s]||(window.EXT&&EXT.screens[s])||homeHtml;
  if(S.gscreen!==s){S.gscreen=s;S.gmsg=gNextLine(s)}
  var sc=$('#screen'),y=sc.scrollTop;
  sc.innerHTML=guideHtml()+h()+(s==='about'?creditsHtml():'');$('#nav').innerHTML=navHtml();mountGuide();
  var tb=$('#tapbtn');if(tb)bindTap(tb);var tb2=$('#tapbtn2');if(tb2)bindTap(tb2);if(window.EXT&&EXT.afterRender)EXT.afterRender();
  var vr=$('#volr');if(vr)vr.oninput=function(){setKv('vol',vr.value)};
  var ci=$('#customIn');if(ci)ci.onfocus=function(){};
  sc.scrollTop=y;
}
function bindTap(el){
  el.addEventListener('pointerdown',function(e){if(e.isPrimary===false)return;e.preventDefault();el.classList.add('press');doTap()});
  var rel=function(){el.classList.remove('press')};
  el.addEventListener('pointerup',rel);el.addEventListener('pointercancel',rel);el.addEventListener('pointerleave',rel);
}
function setT(id,v){var e=document.getElementById(id);if(e)e.textContent=v}
function updateLive(bump){
  var st=S.st,pos=st.pos;
  setT('cnt',fmtNum(st.session));setT('mpos',pos);setT('sToday',fmtNum(st.today));setT('sMalas',fmtNum(st.malas));setT('sLife',fmtNum(st.lifetime));
  var r=$('#rfg');if(r)r.setAttribute('stroke-dashoffset',CIRC*(1-pos/108));
  if(bump){var n=$('#cnt');if(n&&on('anim')){n.classList.add('bump');setTimeout(function(){n.classList.remove('bump')},120)}}
  var gb=$('#goalbox');if(gb)gb.innerHTML=goalHtml();
  if($('#malabox')){
    setT('mcnt',pos);setT('malaNo',st.malas+1);setT('mdone',fmtNum(st.malas));setT('mleft',108-pos);
    $$('#malabox .bead').forEach(function(b,i){b.setAttribute('class',(b.tagName==='I'?'bead':'bead')+(i<pos?' f':'')+(i===pos-1?' cur':''))});
    var lo=$('#lotus');if(lo){var p=pos/108;lo.style.transform='scale('+(0.3+0.7*p).toFixed(3)+')';lo.style.opacity=(0.3+0.5*p).toFixed(2)}
  }
  var f=$('#focus');if(f&&!f.hidden){setT('fcnt',fmtNum(st.session));setT('fpos',t('bead')+' '+pos+' / 108 · '+t('today')+' '+fmtNum(st.today))}
}
/* ---------- focus ---------- */
function openFocus(){
  S.focus=true;var f=$('#focus'),m=mantraObj(),w=cfg('wall'),bg=w==='custom'?S.wallData:(w==='none'?'':img(w));
  f.style.backgroundImage=bg?'url('+bg+')':'none';
  f.style.backgroundColor=bg?'#000':'#2a0f1e';
  f.innerHTML='<button class="fx" id="fexit" aria-label="'+t('exit')+'">✕</button><div class="fm">'+esc(m.hi)+'</div><div class="fc" id="fcnt">'+fmtNum(S.st.session)+'</div><div class="fp" id="fpos"></div><div class="sub" style="color:#fff;opacity:.7;margin-top:14px">'+t('tapAnywhere')+'</div>'+
   '<div class="fh"><button id="fwake" data-act="focusWake">'+t('wakeOn')+': '+(on('wake')?'✓':'✗')+'</button><button id="fmusic" data-act="focusMusic">🎵 '+t('ambience')+'</button></div>';
  f.hidden=false;updateLive(false);
  if(on('wake'))B.call('keepAwake',true);
  f.onpointerdown=function(e){if(e.target.closest('button'))return;e.preventDefault();doTap()};
  $('#fexit').onclick=closeFocus;
}
function closeFocus(){S.focus=false;$('#focus').hidden=true;B.call('keepAwake',false);if(S.playing.music){B.call('stopAudio','music');S.playing.music=false}S.screen=S.screen==='focus'?'home':S.screen;render()}
/* ---------- actions ---------- */
function startAudio(slot){
  if(!S.kv['name_'+slot]){toast(t('chooseMusic'));return}
  B.call('playAudio',slot,vol());S.playing[slot]=true;
}
function saveRem(a){var s=JSON.stringify(a);S.kv.reminders=s;B.call('setReminders',s)}
var darT=null;
var ACT={

 tune:function(){if(TN.on)tuneStop();else tuneStart();if(S.screen==='geet')render()},
 dhyan:function(a){dhyanStart(+a.getAttribute('data-v'))},
 autoj:function(a){autoSet(+a.getAttribute('data-v'))},
 gNext:function(){gSay(S.screen)},gHide:function(){setKv('guide','0');render()},gPoke:function(){try{gM&&gM.poke()}catch(e){}},
 song:function(el){playSong(el.getAttribute('data-id'))},sleep:function(el){setSleep(+el.getAttribute('data-m'))},
 darPrev:function(){S.dIdx=((S.dIdx||0)+WALLS.length-1)%WALLS.length;render()},darNext:function(){S.dIdx=((S.dIdx||0)+1)%WALLS.length;render()},
 darSlide:function(){S.slide=!S.slide;clearInterval(darT);if(S.slide)darT=setInterval(function(){if(S.screen!=='darshan'){S.slide=false;clearInterval(darT);return}S.dIdx=((S.dIdx||0)+1)%WALLS.length;render()},4000);render()},
 darWall:function(){setKv('wall',WALLS[S.dIdx||0]);applyTheme();toast('✓')},
 kOpen:function(el){var i=+el.getAttribute('data-i');S.kOpen=S.kOpen===i?-1:i;render()},
 undo:function(){doUndo()},
 resetSession:function(){confirmM(t('resetQ'),t('resetB'),t('reset'),true,function(){B.json('resetSession');reload();render()})},
 goalSheet:function(){
  var g=+cfg('goal'),o='<div>'+[108,216,501,1008,11000].map(function(v){return '<button class="chip '+(g===v?'on':'')+'" data-g="'+v+'">'+fmtNum(v)+'</button>'}).join('')+'</div><div class="row" style="margin-top:8px"><input type="number" id="gcustom" min="1" max="1000000" placeholder="'+t('customGoal')+'"></div>';
  var m=modal({title:t('goal'),body:o,okText:t('save'),onok:function(mm){var v=parseInt($('#gcustom',mm).value,10);if(v>0&&v<=1000000){setKv('goal',v);updateLive(false);render();return true}return true}});
  $$('[data-g]',m).forEach(function(b){b.onclick=function(e){e.stopPropagation();setKv('goal',b.getAttribute('data-g'));m.hidden=true;m.innerHTML='';render()}});
 },
 malaView:function(el){setKv('malaView',el.getAttribute('data-v'));render()},
 pickMantra:function(el){setKv('mantra',el.getAttribute('data-id'));render()},
 saveCustom:function(){var v=$('#customIn').value.trim().slice(0,40);if(!v){toast(t('customPh'));return}setKv('custom',v);setKv('mantra','custom');render();toast('✓')},
 opt:function(el){var k=el.getAttribute('data-k');setKv(k,el.getAttribute('data-v'));if(k==='wall'&&el.getAttribute('data-v')==='custom'&&!S.wallData)S.wallData=B.call('getWallpaper');applyTheme();render()},
 toggle:function(el){var k=el.getAttribute('data-k');setKv(k,on(k)?'0':'1');applyTheme();render()},
 pickWall:function(){if(S.wallData||B.call('getWallpaper')){}B.call('pickWallpaper')},
 pickAudio:function(el){B.call('pickAudio',el.getAttribute('data-slot'))},
 clearAudio:function(el){var s=el.getAttribute('data-slot');B.call('clearAudio',s);S.kv['uri_'+s]='';S.kv['name_'+s]='';S.playing[s]=false;render()},
 toggleAudio:function(el){var s=el.getAttribute('data-slot');if(S.playing[s]){B.call('stopAudio',s);S.playing[s]=false}else startAudio(s);render()},
 calPrev:function(){S.calM--;if(S.calM<1){S.calM=12;S.calY--}render()},
 calNext:function(){S.calM++;if(S.calM>12){S.calM=1;S.calY++}render()},
 calDay:function(el){var k=el.getAttribute('data-k'),d=S.days[k];toast(fmtDate(k)+': '+fmtNum(d?d.c:0)+' '+t('hist_m')+(d?', '+t('ml')+' '+d.m:''))},
 histMore:function(){S.histN+=60;render()},
 remOn:function(el){var a=remList(),i=+el.getAttribute('data-i');var turnOn=!a[i].on;
   var apply=function(){a[i].on=turnOn;saveRem(a);render()};
   if(turnOn&&!B.call('notifAllowed')){window.__pendingRem=apply;B.call('askNotif')}else apply()},
 remTime:function(el){var a=remList(),i=+el.getAttribute('data-i'),v=el.value.split(':');if(v.length<2)return;a[i].h=+v[0];a[i].m=+v[1];saveRem(a)},
 remAdd:function(){var a=remList();if(a.length>=12){return}a.push({type:'custom',h:12,m:0,on:false});saveRem(a);render()},
 remDel:function(el){var a=remList();a.splice(+el.getAttribute('data-i'),1);saveRem(a);render()},
 export:function(){B.call('exportBackup')},
 import:function(){confirmM(t('restoreQ'),t('restoreB'),t('import_'),false,function(){B.call('importBackup')})},
 resetAll:function(){confirmM(t('resetAll1'),t('resetAll1b'),t('yes'),true,function(){confirmM(t('resetAll2'),t('resetAll2b'),t('erase'),true,function(){B.json('resetAll');S.wallData='';S.playing={music:false,mantra:false};reload();applyTheme();render();toast('✓')})})},
 focusWake:function(){setKv('wake',on('wake')?'0':'1');B.call('keepAwake',on('wake'));$('#fwake').textContent=t('wakeOn')+': '+(on('wake')?'✓':'✗')},
 focusMusic:function(){if(S.playing.music){B.call('stopAudio','music');S.playing.music=false}else startAudio('music')}
};
if(window.EXT){window.EXT.api={esc:esc,t:t,lang:lang,S:S,setKv:setKv,toast:toast,render:render,confirmM:confirmM,fmtNum:fmtNum,today:today,nowD:nowD,celebrate:celebrate,cfg:cfg,B:B,MANTRAS:MANTRAS};for(var _k in EXT.act)ACT[_k]=EXT.act[_k]}
document.addEventListener('click',function(e){
  var g=e.target.closest('[data-go]');
  if(g&&!e.target.closest('[data-act]')){var to=g.getAttribute('data-go');if(to==='about'&&S.screen==='settings'){S.screen='about'}else S.screen=to==='focus'?S.screen:to;if(to==='focus'){openFocus();return}applyTheme();render();$('#screen').scrollTop=0;return}
  var a=e.target.closest('[data-act]');if(a&&ACT[a.getAttribute('data-act')]&&a.tagName!=='INPUT')ACT[a.getAttribute('data-act')](a);
});
document.addEventListener('input',function(e){if(e.target.id==='seek'&&AUD){AUD.currentTime=+e.target.value}});
document.addEventListener('change',function(e){var a=e.target.closest('[data-act]');if(a&&a.tagName==='INPUT'&&ACT[a.getAttribute('data-act')])ACT[a.getAttribute('data-act')](a)});
window.__back=function(){
  if(!$('#modal').hidden){$('#modal').hidden=true;$('#modal').innerHTML='';return true}
  if(S.focus){closeFocus();return true}
  if(S.screen!=='home'){S.screen=({history:'more',mantras:'more',themes:'more',settings:'more',about:'more',darshan:'more',katha:'more',geet:'more'})[S.screen]||'home';if(S.screen==='more'&&false)S.screen='home';applyTheme();render();return true}
  return false;
};
window.onNative=function(ev,p){
  if(ev==='fileSaved'){toast(p.ok?t('backupOk')+(p.name?': '+p.name:''):'✗')}
  else if(ev==='backup'){if(p.ok)setKv('last_backup',today());toast(p.ok?t('backupOk')+(p.name?': '+p.name:''):'✗ '+(p.msg||''))}
  else if(ev==='restore'){if(p.ok){S.wallData='';fullRefresh();toast(t('restoreOk'))}else toast(t('restoreBad'))}
  else if(ev==='audioPicked'){S.kv['name_'+p.slot]=p.name;S.kv['uri_'+p.slot]='x';toast(t('picked'));render()}
  else if(ev==='audioStopped'){S.playing={music:false,mantra:false};if(S.screen==='settings'||S.screen==='mantras')render()}
  else if(ev==='audioError'){S.playing[p.slot]=false;toast(t('audioErr'));render()}
  else if(ev==='wallpaper'){S.wallData=B.call('getWallpaper');setKv('wall','custom');applyTheme();render()}
  else if(ev==='textPicked'&&window.EXT&&EXT.onText){EXT.onText(p)}
  else if(ev==='notif'){var f=window.__pendingRem;window.__pendingRem=null;if(p.ok&&f)f();else toast(t('notifNo'))}
};
function tick(){if(today()!==S.lastDate&&!S.focus){reload();updateLive(false);if(S.screen==='home'||S.screen==='stats'||S.screen==='mala')render()}}
document.addEventListener('visibilitychange',function(){if(document.hidden){if(AUD&&songId){AUD.pause();songId=''}}else tick()});
setInterval(tick,20000);
window.__aud=function(){return AUD};window.S_sleep=function(){return S.sleepMin===15};window.VC_STATE=function(){return VC&&(VC.currentTime>0||!VC.paused)};window.__app={DH:DH,TN:TN,reload:function(){reload();applyTheme();render()},S:S,go:setScreen,doTap:doTap,tick:tick};
reload();applyTheme();render();
})();
