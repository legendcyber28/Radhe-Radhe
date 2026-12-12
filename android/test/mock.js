/* TEST-ONLY mock of the native bridge. Mirrors Store.java semantics. Not part of the APK. */
(function(){
var DB={days:{},dm:{},taps:[],kv:{}};window.__DB=DB;window.__log=[];
var clock=null;window.__mockNow=function(){return clock===null?Date.now():clock};window.__setNow=function(ms){clock=ms};
function key(){var d=new Date(window.__mockNow());var p=function(n){return n<10?'0'+n:''+n};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
function num(k){return parseInt(DB.kv[k]||'0',10)||0}
function sum(f){var s=0;for(var k in DB.days)s+=DB.days[k][f];return s}
function state(d){var t=DB.days[d];return {today:t?t.c:0,lifetime:sum('c'),malas:sum('m'),malasToday:t?t.m:0,pos:num('pos'),session:num('session'),date:d}}
var api={
 getAll:function(){var days=Object.keys(DB.days).sort().map(function(k){return {d:k,c:DB.days[k].c,m:DB.days[k].m}});var dm=Object.keys(DB.dm).map(function(k){var p=k.split('|');return {d:p[0],k:p[1],c:DB.dm[k]}});return JSON.stringify({kv:DB.kv,days:days,dm:dm,state:state(key())})},
 tap:function(mantra){var d=key(),pos=num('pos'),ses=num('session'),np=pos+1,done=0;if(np>=108){np=0;done=1}
  DB.days[d]=DB.days[d]||{c:0,m:0};DB.days[d].c++;DB.days[d].m+=done;var k=d+'|'+mantra;DB.dm[k]=(DB.dm[k]||0)+1;
  DB.taps.push({d:d,k:mantra,pb:pos,md:done,sb:ses});if(DB.taps.length>500)DB.taps.shift();DB.kv.pos=''+np;DB.kv.session=''+(ses+1);var s=state(d);s.done=!!done;return JSON.stringify(s)},
 undo:function(){var t=DB.taps.pop(),d=key();if(!t){var s=state(d);s.ok=false;return JSON.stringify(s)}
  var r=DB.days[t.d];r.c--;r.m-=t.md;var k=t.d+'|'+t.k;DB.dm[k]--;if(DB.dm[k]<=0)delete DB.dm[k];if(r.c<=0&&r.m<=0)delete DB.days[t.d];DB.kv.pos=''+t.pb;DB.kv.session=''+t.sb;var s2=state(d);s2.ok=true;return JSON.stringify(s2)},
 resetSession:function(){DB.kv.pos='0';DB.kv.session='0';DB.taps=[];return JSON.stringify(state(key()))},
 resetAll:function(){DB.days={};DB.dm={};DB.taps=[];DB.kv={};window.__log.push('resetAll');return '{"ok":true}'},
 setKv:function(k,v){DB.kv[k]=v},
 setReminders:function(j){DB.kv.reminders=j;window.__log.push('setReminders '+j)},
 notifAllowed:function(){return !!window.__notifOK},
 setDateReminders:function(j){DB.kv.fest_rem=j;window.__dateRem=j},
 pickText:function(k){var t=window.__pickText;setTimeout(function(){window.onNative('textPicked',{ok:true,name:'f.json',text:t})},0)},
 exportFile:function(n,m,c){window.__exported={name:n,mime:m,content:c}},
 askNotif:function(){window.__log.push('askNotif');setTimeout(function(){window.__notifOK=true;window.onNative('notif',{ok:true})},0)},
 vibrate:function(ms){window.__log.push('vibrate '+ms);window.__vib=(window.__vib||0)+1},
 keepAwake:function(b){window.__log.push('keepAwake '+b);window.__awake=b},
 setBars:function(c){window.__bars=c},
 exportBackup:function(){window.__lastExport=api.exportJson();window.__log.push('export');setTimeout(function(){window.onNative('backup',{ok:true,name:'radhe-radhe-backup.json'})},0)},
 exportJson:function(){var o=JSON.parse(api.getAll());delete o.state;var kv={};for(var k in o.kv)if(k.indexOf('uri_')!==0&&k.indexOf('name_')!==0)kv[k]=o.kv[k];o.kv=kv;o.app='radhe-radhe';o.version=1;return JSON.stringify(o)},
 importBackup:function(){var txt=window.__importText;setTimeout(function(){try{var o=JSON.parse(txt);if(o.app!=='radhe-radhe')throw 0;o.days.forEach(function(r){if(!/^\d{4}-\d{2}-\d{2}$/.test(r.d)||r.c<0||r.m<0)throw 0});DB.days={};DB.dm={};DB.taps=[];DB.kv={};o.days.forEach(function(r){DB.days[r.d]={c:r.c,m:r.m}});(o.dm||[]).forEach(function(r){DB.dm[r.d+'|'+r.k]=r.c});for(var k in o.kv)DB.kv[k]=o.kv[k];window.onNative('restore',{ok:true,days:o.days.length})}catch(e){window.onNative('restore',{ok:false,msg:'bad'})}},0)},
 pickAudio:function(slot){DB.kv['uri_'+slot]='content://mock';DB.kv['name_'+slot]='my-bhajan.mp3';window.onNative('audioPicked',{slot:slot,name:'my-bhajan.mp3'})},
 clearAudio:function(s){DB.kv['uri_'+s]='';DB.kv['name_'+s]=''},
 playAudio:function(s,v){window.__log.push('play '+s+' '+v)},stopAudio:function(s){window.__log.push('stop '+s)},
 pickWallpaper:function(){window.__log.push('pickWallpaper')},getWallpaper:function(){return ''},version:function(){return '1.0.0'}
};
window.Native=api;
})();
