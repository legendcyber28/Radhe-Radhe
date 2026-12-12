(function(){
'use strict';
var X=window.EXT,A=function(){return X.api};
function jget(k,d){try{var v=A().S.kv[k];return v?JSON.parse(v):d}catch(e){return d}}
function jset(k,v){A().setKv(k,JSON.stringify(v))}
function L(hi,en){return A().lang()?en:hi}
function e(s){return A().esc(s)}
function C(){return window.Core}
/* ===== 7. Quote of the day ===== */
function qIdx(){var base=A().S.qOff||0,d=A().today(),n=window.QUOTES.length,doy=Math.floor(C().parse(d).getTime()/864e5);return ((doy+base)%n+n)%n}
function qCard(q,id){var fav=jget('q_fav',[]).indexOf(q.ref)>=0;return '<div class="card" id="'+id+'" style="text-align:center"><div class="big" style="font-size:1.25rem;line-height:1.7">'+e(q.sa)+'</div><p style="margin:10px 0 4px">'+e(L(q.hi,q.en))+'</p><div class="sub">'+e(q.ref)+'</div></div>'}
X.reg('quote',function(){return '❝ '+L('आज का वचन','Quote of the day')},function(){
  var i=qIdx(),q=window.QUOTES[i],favs=jget('q_fav',[]),isF=favs.indexOf(q.ref)>=0;
  var o='<h2>'+L('आज का वचन','Quote of the day')+'</h2>'+qCard(q,'qCard')+
   '<div class="row" style="gap:6px;margin:6px 0"><button class="btn grow" id="qPrev" data-act="qStep" data-v="-1">‹ '+L('पिछला','Previous')+'</button><button class="btn grow" id="qToday" data-act="qStep" data-v="0">'+L('आज','Today')+'</button><button class="btn grow" id="qNext" data-act="qStep" data-v="1">'+L('अगला','Next')+' ›</button></div>'+
   '<div class="row" style="gap:6px"><button class="btn grow" id="qFav" data-act="qFav">'+(isF?'♥ ':'♡ ')+L('पसंदीदा','Favourite')+'</button><button class="btn grow" id="qCopy" data-act="qCopy">'+L('कॉपी','Copy')+'</button><button class="btn pri grow" id="qShare" data-act="qShare">'+L('कार्ड शेयर','Share card')+'</button></div>';
  if(favs.length){o+='<h3>'+L('पसंदीदा वचन','Favourite quotes')+'</h3>';window.QUOTES.forEach(function(x){if(favs.indexOf(x.ref)>=0)o+='<div class="card"><div class="big">'+e(x.sa)+'</div><div class="sub">'+e(L(x.hi,x.en))+' &middot; '+e(x.ref)+'</div></div>'})}
  return o+'<div class="sub" style="margin:6px 2px">'+L('मूल श्लोक भगवद्गीता का है (अध्याय.श्लोक दिया है; स्रोत: vedabase.io)। हिंदी/अंग्रेज़ी पंक्ति इस ऐप की अपनी सरल व्याख्या है, किसी प्रकाशित अनुवाद की नकल नहीं।','The Sanskrit verses are from the Bhagavad Gita (chapter.verse given; source: vedabase.io). The Hindi/English line is this app\'s own plain-language gloss, not a copy of any published translation.')+'</div>'});
X.act.qStep=function(a){var v=+a.getAttribute('data-v');A().S.qOff=v===0?0:(A().S.qOff||0)+v;A().render()};
X.act.qFav=function(){var q=window.QUOTES[qIdx()],f=jget('q_fav',[]),p=f.indexOf(q.ref);if(p>=0)f.splice(p,1);else f.push(q.ref);jset('q_fav',f);A().render()};
X.act.qCopy=function(){var q=window.QUOTES[qIdx()];X.copy(q.sa+'\n'+L(q.hi,q.en)+'\n— '+q.ref)};
X.act.qShare=function(){X.shareCard(window.QUOTES[qIdx()])};
X.copy=function(txt){var B=A().B;try{if(window.Native&&Native.copyText){Native.copyText(txt);A().toast(L('कॉपी हो गया','Copied'));return}}catch(x){}
  try{navigator.clipboard.writeText(txt).then(function(){A().toast(L('कॉपी हो गया','Copied'))},function(){A().toast(L('कॉपी नहीं हो सका','Copy failed'))})}catch(x){A().toast(L('कॉपी नहीं हो सका','Copy failed'))}};
/* ===== 11. Share cards (image via native share) ===== */
var TPL=[['pink','#fff0f5','#ffd6e5','#4a1230'],['gold','#fff8e1','#ffe49a','#3d2b00'],['night','#1a1033','#3b1f6e','#fff2c8'],['saffron','#fff3e0','#ffcc80','#4a2200']];
X.cardCanvas=function(q,tpl,extra){var t=TPL[tpl||0],cv=document.createElement('canvas');cv.width=1080;cv.height=1080;var x=cv.getContext('2d'),g=x.createLinearGradient(0,0,1080,1080);g.addColorStop(0,t[1]);g.addColorStop(1,t[2]);x.fillStyle=g;x.fillRect(0,0,1080,1080);
  x.strokeStyle=t[3];x.globalAlpha=.35;x.lineWidth=6;x.strokeRect(40,40,1000,1000);x.globalAlpha=1;x.fillStyle=t[3];x.textAlign='center';
  function wrap(s,y,fs,lh,w){x.font=fs+'px "Tiro Devanagari Hindi",serif';var words=s.split(' '),line='',yy=y;words.forEach(function(wd){var tt=line?line+' '+wd:wd;if(x.measureText(tt).width>w&&line){x.fillText(line,540,yy);yy+=lh;line=wd}else line=tt});x.fillText(line,540,yy);return yy+lh}
  var y=wrap('राधे राधे',150,60,70,880);y=wrap(q.sa,y+40,44,64,880);y=wrap(q.hi||q.text||'',y+30,38,56,880);if(extra)y=wrap(extra,y+20,32,48,880);x.font='30px sans-serif';x.globalAlpha=.8;x.fillText(q.ref||'',540,980);x.fillText('Radhe Radhe – Naam Jap',540,1020);return cv};
X.shareCard=function(q,tpl){var cv=X.cardCanvas({sa:q.sa,hi:L(q.hi,q.en),ref:q.ref},tpl||+A().S.kv.cardTpl||0,(A().S.kv.cardText||''));var d=cv.toDataURL('image/png').split(',')[1];
  try{if(window.Native&&Native.shareImage){var r=Native.shareImage(d,q.ref+'');return r}}catch(x){}A().toast(L('शेयर इस फोन पर उपलब्ध नहीं','Sharing is not available here'))};
X.act.cardTpl=function(a){A().setKv('cardTpl',a.getAttribute('data-v'));A().render()};
X.act.cardText=function(){A().setKv('cardText',(document.getElementById('cardTextIn').value||'').slice(0,120));A().toast(L('सहेजा','Saved'))};
X.reg('cards',function(){return '🖼 '+L('भक्ति कार्ड शेयर','Share Bhakti cards')},function(){
  var q=window.QUOTES[qIdx()],tp=+A().S.kv.cardTpl||0,t=TPL[tp];
  return '<h2>'+L('भक्ति कार्ड शेयर','Share Bhakti cards')+'</h2><div class="card" id="cardPrev" style="aspect-ratio:1;display:flex;flex-direction:column;justify-content:center;text-align:center;background:linear-gradient(135deg,'+t[1]+','+t[2]+');color:'+t[3]+'"><div class="big">राधे राधे</div><div style="margin:8px 0">'+e(q.sa)+'</div><div>'+e(L(q.hi,q.en))+'</div><div class="sub" style="color:'+t[3]+'">'+e(A().S.kv.cardText||'')+'</div><div class="sub" style="color:'+t[3]+'">'+e(q.ref)+'</div></div>'+
   '<div>'+TPL.map(function(x,i){return '<button class="chip '+(i===tp?'on':'')+'" data-act="cardTpl" data-v="'+i+'">'+['गुलाबी','सुनहरा','रात्रि','केसरिया'][i]+'</button>'}).join('')+'</div>'+
   '<div class="card"><div class="row" style="gap:6px"><input type="text" id="cardTextIn" class="grow" maxlength="120" placeholder="'+L('अपना संदेश जोड़ें','Add your own text')+'" value="'+e(A().S.kv.cardText||'')+'"><button class="btn" data-act="cardText">'+L('सहेजें','Save')+'</button></div></div>'+
   '<button class="btn pri" id="cardShare" style="width:100%" data-act="qShare">'+L('Android शेयर से भेजें','Share via Android')+'</button>'});
/* ===== 8. Festival calendar ===== */
var FD={radha:['श्री राधा रानी का प्राकट्य दिवस (भाद्रपद शुक्ल अष्टमी)।','Appearance day of Shri Radha Rani (Bhadrapada Shukla Ashtami).'],janma:['भगवान श्रीकृष्ण का प्राकट्य दिवस (भाद्रपद कृष्ण अष्टमी)। स्मार्त और वैष्णव परंपरा में तिथि एक दिन अलग हो सकती है।','Appearance day of Lord Krishna (Bhadrapada Krishna Ashtami). Smarta and Vaishnava traditions can differ by a day.'],holi:['फाल्गुन पूर्णिमा पर होलिका दहन, अगले दिन रंगों की होली। ब्रज में होली कई दिन चलती है।','Holika Dahan on Phalguna Purnima, colours the next day. Braj celebrates Holi over many days.'],sharad:['आश्विन पूर्णिमा; परंपरा में इसे श्रीकृष्ण के महारास से जोड़ा जाता है।','Ashwin full moon; tradition links it with Krishna\'s Maha Raas.'],ek:['एकादशी व्रत। पारण अगली सुबह बताए समय में करें।','Ekadashi fast. Break it (parana) next morning in the time shown.'],diwali:['दीपावली, कार्तिक अमावस्या।','Diwali, Kartika Amavasya.'],govardhan:['गोवर्धन पूजा, श्रीकृष्ण द्वारा गोवर्धन धारण की स्मृति।','Govardhan Puja, remembering Krishna lifting Govardhan hill.'],ramnavami:['श्रीराम का प्राकट्य दिवस।','Appearance day of Shri Rama.'],guru:['गुरु पूर्णिमा (आषाढ़ पूर्णिमा)।','Guru Purnima (Ashadha full moon).'],akshaya:['अक्षय तृतीया।','Akshaya Tritiya.'],vasant:['वसंत पंचमी।','Vasant Panchami.'],kartika:['कार्तिक पूर्णिमा।','Kartika Purnima.'],balarama:['बलराम जयंती।','Balarama Jayanti.'],hanuman:['हनुमान जयंती।','Hanuman Jayanti.'],raksha:['रक्षा बंधन।','Raksha Bandhan.'],shivaratri:['महाशिवरात्रि।','Maha Shivaratri.']};
function rems(){return jget('fest_rem',[])}
function remBtn(d,t){var on=rems().some(function(r){return r.d===d&&r.t===t});return '<button class="chip frem '+(on?'on':'')+'" data-act="fRem" data-d="'+e(d)+'" data-t="'+e(t)+'">🔔 '+(on?L('रिमाइंडर चालू','Reminder on'):L('रिमाइंडर','Remind me'))+'</button>'}
X.act.fRem=function(a){var d=a.getAttribute('data-d'),t=a.getAttribute('data-t'),l=rems(),i=-1;l.forEach(function(r,j){if(r.d===d&&r.t===t)i=j});
  var apply=function(){if(i>=0)l.splice(i,1);else{if(l.length>=40){A().toast(L('अधिकतम ४० रिमाइंडर','Maximum 40 reminders'));return}l.push({d:d,t:t})}A().S.kv.fest_rem=JSON.stringify(l);A().B.call('setDateReminders',JSON.stringify(l));A().render()};
  if(i<0&&!A().B.call('notifAllowed')){window.__pendingRem=apply;A().B.call('askNotif')}else apply()};
function my(){return jget('fest_my',[])}
function evOf(k){var o=[];window.FEST.forEach(function(f){if(f.d===k)o.push({t:L(f.hi,f.en),k:f.k,f:f})});my().forEach(function(m){if(m.d===k)o.push({t:'★ '+m.title,k:'my',m:m})});return o}
var MN={hi:['जनवरी','फ़रवरी','मार्च','अप्रैल','मई','जून','जुलाई','अगस्त','सितंबर','अक्टूबर','नवंबर','दिसंबर'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
X.reg('festivals',function(){return '🪔 '+L('पर्व और तिथियाँ','Festivals & dates')},function(){
  var S=A().S;if(!S.fY){var n=A().nowD();S.fY=n.getFullYear();S.fM=n.getMonth()+1}
  var cells=C().monthCells(S.fY,S.fM,{}),td=A().today(),o='<h2>'+L('पर्व और तिथियाँ','Festivals & dates')+'</h2><div class="card"><div class="row between" style="margin-bottom:8px"><button class="btn" id="fPrev" data-act="fStep" data-v="-1">‹</button><b id="fTitle">'+MN[A().lang()?'en':'hi'][S.fM-1]+' '+S.fY+'</b><button class="btn" id="fNext" data-act="fStep" data-v="1">›</button></div><div id="fGrid" style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">';
  var WD=A().lang()?['Sun','Mon','Tue','Wed','Thu','Fri','Sat']:['रवि','सोम','मंगल','बुध','गुरु','शुक्र','शनि'];WD.forEach(function(w){o+='<div class="sub fwd" style="font-weight:700">'+w+'</div>'});
  for(var i=0;i<cells.lead;i++)o+='<div></div>';
  cells.days.forEach(function(d){var ev=evOf(d.d);o+='<div class="'+(d.d===td?'t':'')+'" data-act="fDay" data-k="'+d.d+'" style="padding:6px 0;border-radius:8px;'+(ev.length?'background:rgba(214,51,108,.18);font-weight:700':'')+'">'+d.n+(ev.length?'<div style="font-size:.6rem">•</div>':'')+'</div>'});
  o+='</div></div>';
  var ym=S.fY+'-'+('0'+S.fM).slice(-2),list=[];window.FEST.forEach(function(f){if(f.d.slice(0,7)===ym)list.push(f)});my().forEach(function(m){if(m.d.slice(0,7)===ym)list.push({d:m.d,my:m})});list.sort(function(a,b){return a.d<b.d?-1:1});
  o+='<h3>'+L('इस महीने','This month')+'</h3>';
  if(!list.length)o+='<div class="card sub" id="fNone">'+L('इस महीने के लिए पर्व डेटा इस ऐप में शामिल नहीं है (केवल 2026-2028 की प्रमाणित तिथियाँ)।','No bundled festival in this month (coverage is 2026-2028 major festivals and Ekadashi only; outside those years nothing is bundled).')+'</div>';
  list.forEach(function(f){if(f.my){o+='<div class="card"><b>★ '+e(f.my.title)+'</b> <span class="sub">'+e(f.d)+'</span> '+remBtn(f.d,f.my.title)+'<div class="sub">'+e(f.my.note||'')+'</div><button class="chip" data-act="fMyDel" data-id="'+f.my.id+'">🗑</button></div>';return}
    var d=FD[f.k]||['',''];o+='<div class="card fev"><b>'+e(L(f.hi,f.en))+'</b> <span class="sub">'+e(f.d)+'</span> '+remBtn(f.d,L(f.hi,f.en))+'<div class="sub">'+e(L(d[0],d[1]))+'</div>'+(f.p?'<div class="sub">'+L('पारण','Parana')+': '+e(f.p)+'</div>':'')+(f.k==='ek'?'<div class="sub">'+L('उपवास नोट: अपनी सेहत के अनुसार निर्जल/फलाहार तय करें; बीमार या गर्भवती हों तो चिकित्सक से पूछें।','Fasting note: choose the strictness that suits your health; ask a doctor if unwell or pregnant.')+'</div>':'')+'</div>'});
  o+='<h3>'+L('अपना दिन जोड़ें','Add personal event')+'</h3><div class="card"><input type="date" id="fMyD" style="width:100%"><input type="text" id="fMyT" maxlength="60" placeholder="'+L('नाम','Title')+'" style="width:100%;margin-top:6px"><input type="text" id="fMyN" maxlength="140" placeholder="'+L('नोट (वैकल्पिक)','Note (optional)')+'" style="width:100%;margin-top:6px"><button class="btn pri" style="width:100%;margin-top:6px" id="fMyAdd" data-act="fMyAdd">'+L('जोड़ें','Add')+'</button></div>';
  return o+'<div class="sub" style="margin:6px 2px">'+L('तिथियाँ नई दिल्ली के लिए Drik Panchang से ली गई हैं। एकादशी की तिथियाँ इस्कॉन/वैष्णव सूची के अनुसार हैं। स्थान और परंपरा के अनुसार तिथि एक दिन आगे-पीछे हो सकती है; अपने स्थानीय पंचांग से मिलाएँ। ध्यान दें: केवल 2026-2028 की सभी इस्कॉन एकादशी और मुख्य पर्व शामिल हैं; छोटे पर्व नहीं, और 2026 से पहले या 2028 के बाद की तिथियाँ नहीं। जहाँ स्मार्त और इस्कॉन तिथि अलग है, नाम में लिखा है। अपनी तिथियाँ "अपना दिन जोड़ें" से जोड़ सकते हैं।','Dates are for New Delhi from Drik Panchang. Ekadashi dates follow the ISKCON/Vaishnava list. Dates can differ by a day with location and tradition; check your local panchang. Coverage: all ISKCON Ekadashi dates and major festivals for 2026-2028 only; minor festivals are not included, and years before 2026 or after 2028 are not bundled. Where Smarta and ISKCON dates differ it is labelled. You can add your own dates under Add personal event.')+'</div>'});
X.act.fStep=function(a){var S=A().S,m=S.fM+(+a.getAttribute('data-v'));if(m<1){m=12;S.fY--}if(m>12){m=1;S.fY++}S.fM=m;A().render()};
X.act.fDay=function(a){var k=a.getAttribute('data-k'),ev=evOf(k);A().toast(ev.length?ev.map(function(x){return x.t}).join(', '):k)};
X.act.fMyAdd=function(){var d=document.getElementById('fMyD').value,t=(document.getElementById('fMyT').value||'').trim();if(!d||!t){A().toast(L('तारीख और नाम भरें','Enter date and title'));return}var l=my();l.push({id:'f'+Date.now().toString(36),d:d,title:t,note:(document.getElementById('fMyN').value||'').trim()});jset('fest_my',l);A().S.fY=+d.slice(0,4);A().S.fM=+d.slice(5,7);A().render()};
X.act.fMyDel=function(a){var id=a.getAttribute('data-id');jset('fest_my',my().filter(function(x){return x.id!==id}));A().render()};
/* ===== 13. Milestones ===== */
function getMS(){return [['first108',L('पहला १०८','First 108'),function(s){return s.lifetime>=108}],['k1',L('१,००८','1,008'),function(s){return s.lifetime>=1008}],['k10',L('१०,०००','10,000'),function(s){return s.lifetime>=10000}],['lakh1',L('१ लाख','1 lakh'),function(s){return s.lifetime>=100000}],['lakh10',L('१० लाख','10 lakh'),function(s){return s.lifetime>=1000000}],['mala100',L('१०० माला','100 malas'),function(s){return s.malas>=100}],['d365',L('३६५ दिन निरंतर','365-day streak'),function(s){return s.longest>=365}]]}
X.msList=function(){return getMS()};
X.msCheck=function(silent){var s=C().stats(A().S.days,A().today()),done=jget('ms_done',null),first=done===null;done=done||[];var fresh=[];
  getMS().forEach(function(m){if(done.indexOf(m[0])<0&&m[2](s)){done.push(m[0]);fresh.push(m)}});
  if(fresh.length){jset('ms_done',done);if(!first&&!silent)A().celebrate(L('पड़ाव पूरा: ','Milestone: ')+fresh[fresh.length-1][1]+' 🙏')}
  else if(first)jset('ms_done',done)};
var p2=X.onTap;X.onTap=function(r){if(p2)p2(r);X.msCheck(false)};
X.reg('milestones',function(){return '🏆 '+L('पड़ाव','Milestones')},function(){
  var s=C().stats(A().S.days,A().today()),o='<h2>'+L('पड़ाव','Milestones')+'</h2>';
  getMS().forEach(function(m){var g=m[2](s);o+='<div class="card ms" data-id="'+m[0]+'"><b>'+(g?'✓ ':'○ ')+m[1]+'</b></div>'});
  return o+'<div class="sub" style="margin:6px 2px">'+L('पड़ाव आपके असली रिकॉर्ड से जाँचे जाते हैं। जो पड़ाव पहले ही पार हो चुके थे, उनका उत्सव दोबारा नहीं दिखता।','Milestones are checked against your real records. Ones you had already passed do not celebrate again.')+'</div>'});
})();
