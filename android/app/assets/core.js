(function(root){
var Core={};
function pad(n){return n<10?'0'+n:''+n}
Core.key=function(y,m,d){return y+'-'+pad(m)+'-'+pad(d)};
Core.parse=function(k){var p=k.split('-');return new Date(+p[0],+p[1]-1,+p[2],12,0,0)};
Core.fromDate=function(dt){return Core.key(dt.getFullYear(),dt.getMonth()+1,dt.getDate())};
Core.addDays=function(k,n){var d=Core.parse(k);d.setDate(d.getDate()+n);return Core.fromDate(d)};
Core.diffDays=function(a,b){return Math.round((Core.parse(b)-Core.parse(a))/864e5)};
Core.toMap=function(rows){var m={};(rows||[]).forEach(function(r){m[r.d]={c:r.c,m:r.m}});return m};
function cnt(map,k){return map[k]?map[k].c:0}
Core.series=function(map,today,n){var a=[];for(var i=n-1;i>=0;i--){var k=Core.addDays(today,-i);a.push({d:k,c:cnt(map,k)})}return a};
Core.streaks=function(map,today){
  var keys=Object.keys(map).filter(function(k){return map[k].c>0}).sort();
  var longest=0,run=0,prev=null;
  keys.forEach(function(k){run=(prev&&Core.diffDays(prev,k)===1)?run+1:1;if(run>longest)longest=run;prev=k});
  var cur=0,k=cnt(map,today)>0?today:Core.addDays(today,-1);
  while(cnt(map,k)>0){cur++;k=Core.addDays(k,-1)}
  return {current:cur,longest:longest};
};
Core.stats=function(map,today){
  var s={}; s.today=cnt(map,today); s.yesterday=cnt(map,Core.addDays(today,-1));
  s.week=Core.series(map,today,7).reduce(function(a,x){return a+x.c},0);
  var ym=today.slice(0,7); s.month=0;
  var life=0,malas=0,best={d:null,c:0},first=null;
  Object.keys(map).forEach(function(k){var r=map[k];life+=r.c;malas+=r.m;
    if(k.slice(0,7)===ym)s.month+=r.c;
    if(r.c>best.c)best={d:k,c:r.c};
    if(r.c>0&&(!first||k<first))first=k});
  s.lifetime=life;s.malas=malas;s.best=best;
  s.avg=first?Math.round(life/(Core.diffDays(first,today)+1)):0;
  var st=Core.streaks(map,today);s.streak=st.current;s.longest=st.longest;
  return s;
};
Core.monthCells=function(y,m,map){ // m 1-12; returns {lead, days:[{d,c}]}
  var first=new Date(y,m-1,1,12),n=new Date(y,m,0).getDate(),out=[];
  for(var i=1;i<=n;i++){var k=Core.key(y,m,i);out.push({d:k,n:i,c:cnt(map,k)})}
  return {lead:first.getDay(),days:out};
};
Core.pct=function(c,g){return g>0?Math.min(100,Math.floor(c*100/g)):0};
if(typeof module!=='undefined')module.exports=Core;else root.Core=Core;
})(this);
