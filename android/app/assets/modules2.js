(function(){
'use strict';
var X=window.EXT,A=function(){return X.api};
function jget(k,d){try{var v=A().S.kv[k];return v?JSON.parse(v):d}catch(e){return d}}
function jset(k,v){A().setKv(k,JSON.stringify(v))}
function L(hi,en){return A().lang()?en:hi}
function e(s){return A().esc(s)}
function C(){return window.Core}
function days(){return A().S.days}
function cnt(k){var d=days()[k];return d?d.c:0}
function mal(k){var d=days()[k];return d?d.m:0}
function nowMs(){return A().nowD().getTime()}
var prevTap=X.onTap;
X.onTap=function(r){sesSync()};
/* ===== 5. Jap session tracker =====
 count = lifetime now - baseline (taps observed, never added) */
function ses(){return jget('ses_cur',null)}
function sesCount(s){if(!s)return 0;return s.state==='run'?Math.max(0,A().S.st.lifetime-s.base):s.frozen}
var GAP=30000;/* time not counted when the app was suspended/killed: only gaps up to 30s between beats count */
function sesMs(s){return s.state==='run'?s.acc+Math.max(0,Math.min(nowMs()-s.last,GAP)):s.acc}
function sesBeat(){var s=ses();if(!s||s.state!=='run')return;var n=nowMs(),d=n-s.last;if(d>0&&d<=GAP)s.acc+=d;s.last=n;jset('ses_cur',s)}
X.sesBeat=sesBeat;
if(typeof document!=='undefined'){setInterval(function(){if(!document.hidden){sesBeat();var t=document.getElementById('sesT'),s=ses();if(t&&s)t.textContent=mmss(sesMs(s))}},5000);document.addEventListener('visibilitychange',function(){var s=ses();if(!s||s.state!=='run')return;if(document.hidden)sesBeat();else{s.last=nowMs();jset('ses_cur',s)}})}
function sesSync(){var s=ses();if(s&&s.state==='run'&&A().S.screen==='session'){var c=document.getElementById('sesCnt');if(c)c.textContent=A().fmtNum(sesCount(s))}}
function sesHist(){return jget('ses_hist',[])}
X.act.sesStart=function(){if(ses())return;jset('ses_cur',{id:'s'+nowMs().toString(36),date:A().today(),start:nowMs(),state:'run',last:nowMs(),acc:0,base:A().S.st.lifetime,frozen:0});A().render()};
X.act.sesPause=function(){var s=ses();if(!s||s.state!=='run')return;sesBeat();s=ses();s.frozen=sesCount(s);s.acc=sesMs(s);s.state='pause';jset('ses_cur',s);A().render()};
X.act.sesResume=function(){var s=ses();if(!s||s.state!=='pause')return;s.base=A().S.st.lifetime-s.frozen;s.last=nowMs();s.state='run';jset('ses_cur',s);A().render()};
X.act.sesEnd=function(){var s=ses();if(!s)return;if(s.state==='run'){sesBeat();s=ses()}var c=sesCount(s),ms=sesMs(s),h=sesHist();h.push({id:s.id,date:s.date,start:s.start,end:nowMs(),count:c,ms:ms});jset('ses_hist',h);A().setKv('ses_cur','');A().toast(L('सत्र सहेजा: ','Session saved: ')+c);A().render()};
X.act.sesDel=function(a){var id=a.getAttribute('data-id');jset('ses_hist',sesHist().filter(function(x){return x.id!==id}));A().render()};
function mmss(ms){var s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),mi=Math.floor((s%3600)/60),sc=s%60;if(h>0)return h+L(' घं ',' h ')+mi+L(' मिनट',' min');if(mi>0)return mi+L(' मिनट ',' min ')+sc+L(' से',' s');return sc+L(' सेकंड',' s')}
function perMin(c,ms){return ms>=1000?(c/(ms/60000)).toFixed(1):'0.0'}
X.reg('session',function(){return '⏱ '+L('जाप सत्र','Jap sessions')},function(){
  var s=ses(),h=sesHist(),o='<h2>'+L('जाप सत्र','Jap sessions')+'</h2><div class="card">';
  if(!s)o+='<div class="sub">'+L('सत्र शुरू करें, फिर Home या Mala पर जाप करें। गिनती सिर्फ देखी जाती है, कुल जाप में दोबारा नहीं जुड़ती।','Start a session, then chant on Home or Mala. Counts are only observed, never added to your totals again.')+'</div><button class="btn pri" style="width:100%;margin-top:8px" id="sesStart" data-act="sesStart">'+L('सत्र शुरू करें','Start session')+'</button>';
  else{var c=sesCount(s),ms=sesMs(s);o+='<div class="big" style="text-align:center;font-size:2rem" id="sesCnt">'+A().fmtNum(c)+'</div><div class="sub" style="text-align:center">'+(s.state==='run'?L('जारी','Running'):L('रुका हुआ','Paused'))+' &middot; <span id="sesT">'+mmss(ms)+'</span> &middot; '+perMin(c,ms)+' '+L('प्रति मिनट','/min')+'</div><div class="row" style="gap:8px;margin-top:8px">'+(s.state==='run'?'<button class="btn grow" id="sesPause" data-act="sesPause">'+L('रोकें','Pause')+'</button>':'<button class="btn pri grow" id="sesResume" data-act="sesResume">'+L('फिर शुरू','Resume')+'</button>')+'<button class="btn danger grow" id="sesEnd" data-act="sesEnd">'+L('समाप्त','End')+'</button></div><div class="sub" style="margin-top:6px">'+L('जाप के लिए Home पर जाएँ; सत्र चलता रहेगा।','Go to Home to chant; the session keeps running.')+'</div>'}
  o+='</div>';
  var td=A().today(),wk=h.filter(function(x){return (C().diffDays(x.date,td)<7&&C().diffDays(x.date,td)>=0)}),tdl=h.filter(function(x){return x.date===td});
  function sum(a,k){return a.reduce(function(t,x){return t+x[k]},0)}
  o+='<h3>'+L('विश्लेषण','Analytics')+'</h3><div class="card"><div class="sub">'+L('आज','Today')+': <b id="sesToday">'+tdl.length+'</b> '+L('सत्र','sessions')+' &middot; '+A().fmtNum(sum(tdl,'count'))+' '+L('जाप','jap')+' &middot; '+Math.round(sum(tdl,'ms')/60000)+' '+L('मिनट','min')+'</div><div class="sub">'+L('इस सप्ताह (७ दिन)','Last 7 days')+': <b id="sesWeek">'+wk.length+'</b> '+L('सत्र','sessions')+' &middot; '+A().fmtNum(sum(wk,'count'))+' '+L('जाप','jap')+' &middot; '+Math.round(sum(wk,'ms')/60000)+' '+L('मिनट','min')+' &middot; '+perMin(sum(wk,'count'),sum(wk,'ms'))+' '+L('प्रति मिनट औसत','avg /min')+'</div></div><h3>'+L('इतिहास','History')+' ('+h.length+')</h3>';
  if(!h.length)o+='<div class="card sub">'+L('अभी कोई सत्र नहीं।','No sessions yet.')+'</div>';
  h.slice().reverse().slice(0,60).forEach(function(x){o+='<div class="it"><div class="grow"><b>'+e(x.date)+'</b><div class="sub">'+A().fmtNum(x.count)+' '+L('जाप','jap')+' &middot; '+mmss(x.ms)+' &middot; '+perMin(x.count,x.ms)+' /min</div></div><button class="chip" data-act="sesDel" data-id="'+x.id+'">🗑</button></div>'});
  return o});
/* ===== 4. Challenges ===== */
var CH_TYPES={d7:{days:7},d11:{days:11},d21:{days:21},d40:{days:40},m108:{malas:108},t1008:{days:11,daily:1008}};
function chs(){return jget('chal',[])}
function chLabel(c){return c.type==='m108'?L('१०८ माला','108 malas'):c.type==='t1008'?L('१००८ रोज़ ('+c.days+' दिन)','1008 daily ('+c.days+' days)'):c.days+' '+L('दिन','days')}
function inPause(c,k){return (c.pauses||[]).some(function(p){return k>=p[0]&&(p[1]===null||k<p[1])})}
function chEval(c){var td=A().today(),k=c.start,met=0,malas=0,elapsed=0,last=c.status==='done'||c.status==='ended'?c.endDate:td;
  for(;k<=last&&elapsed<4000;k=C().addDays(k,1),elapsed++){malas+=mal(k);if(inPause(c,k))continue;if(c.type!=='m108'&&cnt(k)>=c.target)met++}
  return {met:met,malas:malas,pct:c.type==='m108'?Math.min(100,Math.floor(malas*100/108)):Math.min(100,Math.floor(met*100/c.days)),done:c.type==='m108'?malas>=108:met>=c.days}}
function chCheck(){var l=chs(),ch=false;l.forEach(function(c){if(c.status==='active'){var v=chEval(c);if(v.done){c.status='done';c.endDate=A().today();c.doneAt=nowMs();ch=true;setTimeout(function(){A().celebrate(L('चुनौती पूर्ण! राधे राधे 🙏','Challenge complete! Radhe Radhe 🙏'))},50)}}});if(ch)jset('chal',l)}
X.chCheck=chCheck;
X.act.chStart=function(a){var type=a.getAttribute('data-t'),def=CH_TYPES[type],tg=type==='m108'?0:(type==='t1008'?1008:Math.max(1,+(document.getElementById('chTarget').value)||108));
  var l=chs();if(l.some(function(c){return c.status==='active'||c.status==='paused'})){A().toast(L('पहले चल रही चुनौती पूरी या समाप्त करें','Finish or end the running challenge first'));return}
  l.push({id:'c'+nowMs().toString(36),type:type,days:def.days||0,target:tg,start:A().today(),status:'active',pauses:[],created:nowMs()});jset('chal',l);A().render()};
X.act.chPause=function(a){var l=chs();l.forEach(function(c){if(c.id===a.getAttribute('data-id')&&c.status==='active'){c.status='paused';c.pauses.push([A().today(),null])}});jset('chal',l);A().render()};
X.act.chResume=function(a){var l=chs();l.forEach(function(c){if(c.id===a.getAttribute('data-id')&&c.status==='paused'){c.status='active';var p=c.pauses[c.pauses.length-1];if(p&&p[1]===null)p[1]=A().today()}});jset('chal',l);A().render()};
X.act.chEnd=function(a){var id=a.getAttribute('data-id');A().confirmM(L('चुनौती समाप्त करें?','End challenge?'),L('यह इतिहास में रहेगी। आपका कुल जाप नहीं बदलेगा।','It stays in history. Your jap totals are not changed.'),L('समाप्त','End'),true,function(){var l=chs();l.forEach(function(c){if(c.id===id&&(c.status==='active'||c.status==='paused')){c.status='ended';c.endDate=A().today()}});jset('chal',l);A().render()})};
X.act.chRestart=function(a){var id=a.getAttribute('data-id'),l=chs(),src=null;l.forEach(function(c){if(c.id===id)src=c});if(!src)return;if(l.some(function(c){return c.status==='active'||c.status==='paused'})){A().toast(L('पहले चल रही चुनौती समाप्त करें','End the running challenge first'));return}
  l.push({id:'c'+nowMs().toString(36),type:src.type,days:src.days,target:src.target,start:A().today(),status:'active',pauses:[],created:nowMs()});jset('chal',l);A().render()};
X.act.chCert=function(a){var id=a.getAttribute('data-id');chs().forEach(function(c){if(c.id===id){A().S.cert=c.id;A().S.screen='cert';A().render()}})};
X.reg('challenges',function(){return '🎯 '+L('जाप चुनौतियाँ','Jap challenges')},function(){
  chCheck();var l=chs(),run=l.filter(function(c){return c.status==='active'||c.status==='paused'})[0],o='<h2>'+L('जाप चुनौतियाँ','Jap challenges')+'</h2>';
  if(run){var v=chEval(run);o+='<div class="card" id="chRun"><b>'+chLabel(run)+(run.type==='d7'||run.type==='d11'||run.type==='d21'||run.type==='d40'?' &middot; '+L('रोज़ ','daily ')+A().fmtNum(run.target):'')+'</b><div class="sub">'+L('शुरू','Started')+': '+e(run.start)+' &middot; '+(run.status==='paused'?L('रुकी हुई','Paused'):L('जारी','Active'))+'</div>'+
    '<div style="background:rgba(0,0,0,.1);border-radius:8px;height:10px;margin:8px 0"><div id="chBar" style="width:'+v.pct+'%;height:10px;border-radius:8px;background:var(--gold)"></div></div><div class="sub" id="chProg">'+(run.type==='m108'?A().fmtNum(v.malas)+' / 108 '+L('माला','malas'):v.met+' / '+run.days+' '+L('दिन पूरे','days met'))+' &middot; '+v.pct+'%</div>'+
    (run.type!=='m108'?'<div class="sub">'+L('आज','Today')+': '+A().fmtNum(cnt(A().today()))+' / '+A().fmtNum(run.target)+'</div>':'')+
    '<div class="row" style="gap:8px;margin-top:8px">'+(run.status==='active'?'<button class="btn grow" id="chPause" data-act="chPause" data-id="'+run.id+'">'+L('रोकें','Pause')+'</button>':'<button class="btn pri grow" id="chResume" data-act="chResume" data-id="'+run.id+'">'+L('फिर शुरू','Resume')+'</button>')+'<button class="btn danger grow" data-act="chEnd" data-id="'+run.id+'">'+L('समाप्त','End')+'</button></div></div>'}
  else{o+='<div class="card"><div class="sub">'+L('चुनौती चुनें। यह सिर्फ आपके असली जाप की प्रगति देखती है; कुल जाप कभी नहीं बदलती।','Pick a challenge. It only watches your real jap; it never changes your lifetime count.')+'</div><div class="row" style="margin:8px 0;gap:8px"><span class="sub">'+L('रोज़ का लक्ष्य','Daily target')+'</span><input type="number" id="chTarget" min="1" max="100000" value="108" style="width:6em"></div><div>'+
    [['d7',L('७ दिन','7 days')],['d11',L('११ दिन','11 days')],['d21',L('२१ दिन','21 days')],['d40',L('४० दिन','40 days')],['m108',L('१०८ माला','108 malas')],['t1008',L('१००८ रोज़ (११ दिन)','1008 daily (11 days)')]].map(function(x){return '<button class="chip" data-act="chStart" data-t="'+x[0]+'" id="chs-'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>'}
  var hist=l.filter(function(c){return c!==run}).reverse();o+='<h3>'+L('इतिहास','History')+'</h3>';
  if(!hist.length)o+='<div class="card sub">'+L('अभी कोई पूरी चुनौती नहीं।','No past challenges yet.')+'</div>';
  hist.forEach(function(c){var v=chEval(c);o+='<div class="card"><b>'+chLabel(c)+'</b> <span class="sub">'+(c.status==='done'?'✓ '+L('पूर्ण','Completed'):L('समाप्त','Ended'))+'</span><div class="sub">'+e(c.start)+' → '+e(c.endDate||'')+' &middot; '+v.pct+'%</div><div class="row" style="gap:8px;margin-top:6px">'+(c.status==='done'?'<button class="btn grow" data-act="chCert" data-id="'+c.id+'">'+L('प्रमाणपत्र','Certificate')+'</button>':'')+(run?'':'<button class="btn grow" data-act="chRestart" data-id="'+c.id+'">'+L('फिर से शुरू','Restart')+'</button>')+'</div></div>'});
  return o});
X.screens.cert=function(){var c=chs().filter(function(x){return x.id===A().S.cert})[0];if(!c)return '';var v=chEval(c);
  return '<div class="card" id="certCard" style="text-align:center;border:3px double var(--gold);padding:22px"><div style="font-size:2rem">🪷</div><h2>'+L('जाप पूर्णता प्रमाणपत्र','Jap completion certificate')+'</h2><p>'+L('यह प्रमाणित करता है कि आपने','This records that you completed')+'</p><div class="big">'+chLabel(c)+'</div><p class="sub">'+e(c.start)+' → '+e(c.endDate)+'</p><p class="sub">'+(c.type==='m108'?A().fmtNum(v.malas)+' '+L('माला','malas'):v.met+' '+L('दिन लक्ष्य पूरा','days met')+' · '+L('रोज़','daily')+' '+A().fmtNum(c.target))+'</p><p>राधे राधे 🙏</p><div class="sub">'+L('आपके अपने रिकॉर्ड से बना; सिर्फ इसी फोन पर।','Made from your own records, on this phone only.')+'</div></div><button class="btn" style="width:100%" data-go="challenges">‹ '+L('वापस','Back')+'</button>'};
/* ===== 10. Advanced statistics ===== */
function allKeys(){return Object.keys(days()).filter(function(k){return days()[k].c>0}).sort()}
X.reg('astats',function(){return '📊 '+L('विस्तृत आँकड़े','Advanced statistics')},function(){
  var td=A().today(),ks=allKeys(),st=C().stats(days(),td),h=sesHist(),first=ks[0],span=first?C().diffDays(first,td)+1:0,cons=span?Math.round(ks.length*100/span):0,y=td.slice(0,4),yr=0;
  ks.forEach(function(k){if(k.slice(0,4)===y)yr+=cnt(k)});
  var ms=h.reduce(function(t,x){return t+x.ms},0);
  function box(l,v,id){return '<div class="pd got"><b'+(id?' id="'+id+'"':'')+'>'+v+'</b><span>'+l+'</span></div>'}
  var o='<h2>'+L('विस्तृत आँकड़े','Advanced statistics')+'</h2><div class="padav">'+box(L('कुल जाप','Lifetime'),A().fmtNum(st.lifetime),'asLife')+box(L('कुल माला','Total malas'),A().fmtNum(st.malas))+box(L('सत्र','Sessions'),h.length,'asSes')+box(L('कुल समय (मिनट)','Total time (min)'),Math.round(ms/60000))+box(L('सबसे अच्छा दिन','Highest day'),st.best.d?A().fmtNum(st.best.c)+' · '+st.best.d:'-','asBest')+box(L('निरंतरता','Consistency'),cons+'%','asCons')+box(L('वर्तमान क्रम','Current streak'),st.streak)+box(L('सबसे लंबा क्रम','Longest streak'),st.longest,'asLong')+box(L('इस सप्ताह','This week'),A().fmtNum(st.week))+box(L('इस महीने','This month'),A().fmtNum(st.month))+box(L('इस वर्ष','This year'),A().fmtNum(yr),'asYear')+'</div>';
  var s30=C().series(days(),td,30),mx=Math.max.apply(null,s30.map(function(x){return x.c}).concat([1]));
  o+='<h3>'+L('पिछले ३० दिन','Last 30 days')+'</h3><div class="card"><div id="bar30" style="display:flex;align-items:flex-end;gap:2px;height:90px">'+s30.map(function(x){return '<div title="'+x.d+': '+x.c+'" style="flex:1;background:var(--gold);border-radius:2px 2px 0 0;height:'+Math.max(2,Math.round(x.c*88/mx))+'px;opacity:'+(x.c?1:.25)+'"></div>'}).join('')+'</div></div>';
  var mo=[],d=A().nowD();for(var i=11;i>=0;i--){var m=new Date(d.getFullYear(),d.getMonth()-i,1),p=m.getFullYear()+'-'+('0'+(m.getMonth()+1)).slice(-2),t=0;ks.forEach(function(k){if(k.slice(0,7)===p)t+=cnt(k)});mo.push([p,t])}
  var mm=Math.max.apply(null,mo.map(function(x){return x[1]}).concat([1]));
  o+='<h3>'+L('१२ महीने','12 months')+'</h3><div class="card"><div id="barM" style="display:flex;align-items:flex-end;gap:4px;height:90px">'+mo.map(function(x){return '<div title="'+x[0]+': '+x[1]+'" style="flex:1;background:var(--rose,#d6336c);border-radius:2px 2px 0 0;height:'+Math.max(2,Math.round(x[1]*88/mm))+'px;opacity:'+(x[1]?1:.25)+'"></div>'}).join('')+'</div><div class="sub" style="display:flex;justify-content:space-between"><span>'+mo[0][0]+'</span><span>'+mo[11][0]+'</span></div></div>';
  var cells='',N=26*7,start=C().addDays(td,-(N-1)+(6-new Date(td.replace(/-/g,'/')).getDay()));
  o+='<h3>'+L('हीटमैप (२६ सप्ताह)','Heatmap (26 weeks)')+'</h3><div class="card"><div id="heat" style="display:grid;grid-template-rows:repeat(7,10px);grid-auto-flow:column;grid-auto-columns:10px;gap:2px;overflow:hidden">';
  var g=+A().cfg('goal')||108;for(var j=0;j<N;j++){var k=C().addDays(start,j);if(k>td){o+='<i style="width:10px;height:10px"></i>';continue}var c=cnt(k),a=c?Math.min(1,0.25+0.75*c/g):0;o+='<i title="'+k+': '+c+'" style="width:10px;height:10px;border-radius:2px;background:'+(c?'rgba(214,51,108,'+a.toFixed(2)+')':'rgba(0,0,0,.08)')+'"></i>'}
  return o+'</div></div><div class="sub" style="margin:6px 2px">'+L('सारे आँकड़े आपके असली रिकॉर्ड से बने हैं। निरंतरता = जाप वाले दिन ÷ पहले जाप से आज तक के दिन।','All figures are computed from your real records. Consistency = days with jap ÷ days since your first jap.')+'</div>'});
})();
