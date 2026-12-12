(function(){
'use strict';
var X=window.EXT={screens:{},act:{},api:null,_m:[]};
var A=function(){return X.api};
function jget(k,d){try{var v=A().S.kv[k];return v?JSON.parse(v):d}catch(e){return d}}
function jset(k,v){A().setKv(k,JSON.stringify(v))}
function L(hi,en){return A().lang()?en:hi}
function e(s){return A().esc(s)}
X.menu=function(){return X._m.map(function(m){return [m[0],m[1]()]})};
X.reg=function(id,label,screen){X._m.push([id,label]);X.screens[id]=screen};
/* ===== 1. Radha Rani 108 Naam ===== */
function nmState(){var i=+A().S.kv.nm_idx||0;return Math.max(0,Math.min(107,i))}
X.reg('naam',function(){return '📿 '+L('राधा रानी के १०८ नाम','Radha Rani 108 Names')},function(){
  var N=window.NAMES,i=nmState(),fav=jget('nm_fav',[]),rd=jget('nm_read',{}),n=N[i],isF=fav.indexOf(i)>=0,reading=A().S.nmMode==='read';
  var tot=0,seen=0;for(var k in rd){tot+=rd[k];if(rd[k]>0)seen++}
  if(reading){
    var o='<h2>'+L('पठन मोड','Reading mode')+'</h2><div class="card" id="naamlist" style="max-height:62vh;overflow:auto">';
    N.forEach(function(x,j){o+='<div class="it" data-act="naamGo" data-i="'+j+'"><span class="sub" style="min-width:2.2em">'+(j+1)+'</span><div class="grow"><div class="big">ॐ '+e(x.d)+' नमः</div><div class="sub">Om '+e(x.r)+' Namah</div></div>'+(fav.indexOf(j)>=0?'<span>♥</span>':'')+'</div>'});
    return o+'</div><button class="btn" style="width:100%" data-act="naamMode" data-v="one">'+L('एक-एक नाम देखें','One name at a time')+'</button>'}
  return '<h2>'+L('राधा रानी के १०८ नाम','Radha Rani 108 Names')+'</h2>'+
   '<div class="card" style="text-align:center" id="naamcard"><div class="sub">'+(i+1)+' / 108</div><div class="big" id="naamDev" style="font-size:1.7rem;margin:14px 0 6px">ॐ '+e(n.d)+' नमः</div><div class="sub" id="naamRom">Om '+e(n.r)+' Namah</div>'+
   '<div class="sub" style="margin-top:12px">'+L('इस नाम को पढ़ा','Times read')+': <b id="naamRd">'+(rd[i]||0)+'</b></div></div>'+
   '<div class="row" style="gap:8px;margin:8px 0"><button class="btn" id="naamPrev" data-act="naamStep" data-v="-1">‹ '+L('पिछला','Prev')+'</button><button class="btn pri grow" id="naamRead" data-act="naamRead">'+L('पढ़ लिया ✓','Mark read ✓')+'</button><button class="btn" id="naamNext" data-act="naamStep" data-v="1">'+L('अगला','Next')+' ›</button></div>'+
   '<div class="row" style="gap:8px"><button class="btn grow" id="naamFav" data-act="naamFav">'+(isF?'♥ ':'♡ ')+L('पसंदीदा','Favourite')+'</button><button class="btn grow" data-act="naamMode" data-v="read">'+L('पठन मोड','Reading mode')+'</button></div>'+
   '<div class="card"><div class="sub">'+L('कुल पाठ','Total readings')+': <b id="naamTot">'+tot+'</b> &middot; '+L('पढ़े गए अलग नाम','Different names read')+': <b>'+seen+'</b> / 108 &middot; '+L('पूर्ण आवृत्तियाँ','Full rounds')+': <b>'+(+A().S.kv.nm_rounds||0)+'</b> &middot; '+L('पसंदीदा','Favourites')+': <b>'+fav.length+'</b></div></div>'+
   (fav.length?'<h3>'+L('पसंदीदा नाम','Favourite names')+'</h3><div class="card">'+fav.sort(function(a,b){return a-b}).map(function(j){return '<div class="it" data-act="naamGo" data-i="'+j+'"><span class="sub" style="min-width:2.2em">'+(j+1)+'</span><div class="grow">ॐ '+e(N[j].d)+' नमः</div></div>'}).join('')+'</div>':'')+
   '<div class="sub" style="margin:6px 2px">'+L('स्रोत: द्रिक पंचांग की राधा अष्टोत्तरशतनामावली। अलग-अलग परंपराओं में सूची थोड़ी भिन्न होती है। स्रोत में "गोप्यै" और "धारा" दो-दो बार आते हैं, जैसा स्रोत में है वैसा ही रखा है।','Source: the Radha Ashtottara Shatanamavali on Drik Panchang. Lists differ slightly between traditions. "Gopyai" and "Dhara" each appear twice in the source and are kept as published.')+'</div>'});
X.act.naamStep=function(a){var i=nmState()+(+a.getAttribute('data-v'));i=(i+108)%108;A().S.kv.nm_idx=String(i);A().setKv('nm_idx',i);A().render()};
X.act.naamGo=function(a){A().setKv('nm_idx',+a.getAttribute('data-i'));A().S.nmMode='one';A().render()};
X.act.naamMode=function(a){A().S.nmMode=a.getAttribute('data-v');A().render()};
X.act.naamFav=function(){var i=nmState(),f=jget('nm_fav',[]),p=f.indexOf(i);if(p>=0)f.splice(p,1);else f.push(i);jset('nm_fav',f);A().render()};
X.act.naamRead=function(){var i=nmState(),r=jget('nm_read',{});r[i]=(r[i]||0)+1;jset('nm_read',r);
  var done=true,rd=+A().S.kv.nm_rounds||0;for(var j=0;j<108;j++)if((r[j]||0)<rd+1){done=false;break}
  if(done){A().setKv('nm_rounds',rd+1);A().celebrate(L('सभी १०८ नाम पूर्ण! राधे राधे 🙏','All 108 names complete! Radhe Radhe 🙏'))}
  if(i<107){A().setKv('nm_idx',i+1)}A().render()};
/* ===== 2. Daily Bhakti Journal ===== */
function jr(){return jget('jr',[])}
function todayKey(){return A().today()}
X.reg('journal',function(){return '📔 '+L('भक्ति डायरी','Bhakti journal')},function(){
  var q=(A().S.jrQ||'').toLowerCase(),d=A().S.jrDate||'',list=jr().slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:(b.ts-a.ts)});
  if(d)list=list.filter(function(x){return x.date===d});
  if(q)list=list.filter(function(x){return (x.thought+' '+x.gratitude+' '+x.prayer+' '+x.quote).toLowerCase().indexOf(q)>=0});
  var o='<h2>'+L('भक्ति डायरी','Bhakti journal')+'</h2><div class="card"><div class="sub" style="margin-bottom:6px">'+L('आज का जाप (अपने आप, गिनती में दोबारा नहीं जुड़ता)','Today\'s jap (automatic, not added to totals again)')+': <b>'+A().fmtNum(A().S.st.today)+'</b></div>'+
   '<textarea id="jrT" rows="3" maxlength="1000" placeholder="'+L('आज का भाव / विचार','Today\'s thought')+'" style="width:100%"></textarea>'+
   '<textarea id="jrG" rows="2" maxlength="500" placeholder="'+L('कृतज्ञता','Gratitude')+'" style="width:100%;margin-top:6px"></textarea>'+
   '<textarea id="jrP" rows="2" maxlength="500" placeholder="'+L('प्रार्थना','Prayer')+'" style="width:100%;margin-top:6px"></textarea>'+
   '<input type="text" id="jrQ" maxlength="300" placeholder="'+L('प्रिय वचन (वैकल्पिक)','Favourite quote (optional)')+'" style="width:100%;margin-top:6px"><button class="btn pri" id="jrSave" style="width:100%;margin-top:8px" data-act="jrSave">'+L('सहेजें','Save entry')+'</button></div>'+
   '<div class="card"><div class="row" style="gap:8px"><input type="text" id="jrSearch" placeholder="'+L('खोजें','Search')+'" value="'+e(A().S.jrQ||'')+'" class="grow"><input type="date" id="jrDate" value="'+e(d)+'"></div><button class="btn" style="width:100%;margin-top:6px" data-act="jrFilter">'+L('फ़िल्टर लगाएँ','Apply filter')+'</button></div>'+
   '<h3>'+L('प्रविष्टियाँ','Entries')+' ('+list.length+')</h3>';
  if(!list.length)o+='<div class="card sub">'+L('अभी कोई प्रविष्टि नहीं।','No entries yet.')+'</div>';
  list.forEach(function(x){o+='<div class="card" data-id="'+x.id+'"><div class="row between"><b>'+e(x.date)+'</b><span><button class="chip" data-act="jrFav" data-id="'+x.id+'">'+(x.fav?'♥':'♡')+'</button><button class="chip" data-act="jrDel" data-id="'+x.id+'">🗑</button></span></div>'+
    (x.thought?'<p>'+e(x.thought)+'</p>':'')+(x.gratitude?'<div class="sub">🙏 '+e(x.gratitude)+'</div>':'')+(x.prayer?'<div class="sub">🪷 '+e(x.prayer)+'</div>':'')+(x.quote?'<div class="sub">❝ '+e(x.quote)+'</div>':'')+'<div class="sub">📿 '+A().fmtNum(x.jap)+'</div></div>'});
  return o});
X.act.jrSave=function(){var g=function(i){return (document.getElementById(i).value||'').trim()},o={thought:g('jrT'),gratitude:g('jrG'),prayer:g('jrP'),quote:g('jrQ')};
  if(!o.thought&&!o.gratitude&&!o.prayer&&!o.quote){A().toast(L('कुछ लिखें','Write something first'));return}
  var l=jr();l.push({id:'j'+Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36),date:todayKey(),ts:A().nowD().getTime(),thought:o.thought,gratitude:o.gratitude,prayer:o.prayer,quote:o.quote,jap:A().S.st.today,fav:0});jset('jr',l);A().toast(L('सहेज लिया','Saved'));A().render()};
X.act.jrFav=function(a){var l=jr(),id=a.getAttribute('data-id');l.forEach(function(x){if(x.id===id)x.fav=x.fav?0:1});jset('jr',l);A().render()};
X.act.jrDel=function(a){var id=a.getAttribute('data-id');A().confirmM(L('प्रविष्टि हटाएँ?','Delete entry?'),L('यह प्रविष्टि हमेशा के लिए हट जाएगी।','This entry will be removed permanently.'),L('हटाएँ','Delete'),true,function(){jset('jr',jr().filter(function(x){return x.id!==id}));A().render()})};
X.act.jrFilter=function(){A().S.jrQ=document.getElementById('jrSearch').value;A().S.jrDate=document.getElementById('jrDate').value;A().render()};
})();
