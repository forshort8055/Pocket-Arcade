/* Pocket Arcade core: shared helpers and the game registry. Loaded first. */
var $=function(s,r){return (r||document).querySelector(s)};
var gstore={get:function(k,d){try{var v=localStorage.getItem('pa:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set:function(k,v){try{localStorage.setItem('pa:'+k,JSON.stringify(v))}catch(e){}}};
var player=gstore.get('player',null);
var pre=function(){return player&&player!=='guest'?'pa:u:'+player+':':'pa:'};
var store={get:function(k,d){try{var v=localStorage.getItem(pre()+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set:function(k,v){try{localStorage.setItem(pre()+k,JSON.stringify(v))}catch(e){}}};
var css=function(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()};
function stats(a){return '<div class="stats">'+a.map(function(s){return '<div class="stat"><span>'+s[0]+'</span><b id="'+s[1]+'">'+s[2]+'</b></div>'}).join('')+'</div>'}
function swipe(el,fn){var sx,sy;
 el.addEventListener('touchstart',function(e){var t=e.touches[0];sx=t.clientX;sy=t.clientY},{passive:true});
 el.addEventListener('touchend',function(e){var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;
  fn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))},{passive:true})}
var KEYS={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',A:'left',D:'right',W:'up',S:'down'};
function fmtTime(s){return (s/60|0)+':'+('0'+s%60).slice(-2)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
/* Games register themselves here. Display order and categories: */
var GAMES={};
var ORDER=['chess','cricket','volleyball','carrom','sudoku','snake','memory','tictactoe','2048'];
var CAT={snake:'Arcade',memory:'Puzzle',tictactoe:'Board','2048':'Puzzle'};
var FILTERS=['All','Sports','Board','Puzzle','Arcade'];
