/* Chess against the computer */
(function(){
var VAL={p:100,n:320,b:330,r:500,q:900,k:0};
var KR=[-1,-1,-1,0,0,1,1,1],KC=[-1,0,1,-1,1,-1,0,1],NR=[-2,-2,-1,-1,1,1,2,2],NC=[-1,1,-2,2,-2,2,-1,1];
var GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎'};
var NAME={k:'King',q:'Queen',r:'Rook',b:'Bishop',n:'Knight',p:'Pawn'};
function isW(p){return p===p.toUpperCase()}
function sqName(i){return 'abcdefgh'.charAt(i&7)+(8-(i>>3))}
function start(){var b=[],i;'rnbqkbnr'.split('').forEach(function(x){b.push(x)});
 for(i=0;i<8;i++)b.push('p');for(i=0;i<32;i++)b.push('');for(i=0;i<8;i++)b.push('P');
 'RNBQKBNR'.split('').forEach(function(x){b.push(x)});
 return {b:b,turn:'w',cr:{wk:true,wq:true,bk:true,bq:true},ep:-1}}
function attacked(b,sq,by){var r=sq>>3,c=sq&7,w=by==='w',i,rr,cc;
 var pr=w?r+1:r-1,pp=w?'P':'p';
 if(pr>=0&&pr<8){if(c>0&&b[pr*8+c-1]===pp)return true;if(c<7&&b[pr*8+c+1]===pp)return true}
 var kn=w?'N':'n',kg=w?'K':'k';
 for(i=0;i<8;i++){
  rr=r+NR[i];cc=c+NC[i];if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kn)return true;
  rr=r+KR[i];cc=c+KC[i];if(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr*8+cc]===kg)return true}
 var rk=w?'R':'r',bs=w?'B':'b',qn=w?'Q':'q';
 for(i=0;i<8;i++){var dr=KR[i],dc=KC[i],dg=dr!==0&&dc!==0;rr=r+dr;cc=c+dc;
  while(rr>=0&&rr<8&&cc>=0&&cc<8){var p=b[rr*8+cc];
   if(p){if(p===qn||(dg?p===bs:p===rk))return true;break}
   rr+=dr;cc+=dc}}
 return false}
function inCheck(b,color){var k=color==='w'?'K':'k',s=b.indexOf(k);return s>=0&&attacked(b,s,color==='w'?'b':'w')}
function gen(st){var b=st.b,t=st.turn,w=t==='w',m=[];
 function add(f,to,fl){m.push({f:f,t:to,fl:fl})}
 for(var i=0;i<64;i++){var p=b[i];if(!p||isW(p)!==w)continue;
  var r=i>>3,c=i&7,pt=p.toLowerCase(),k,rr,cc,q;
  if(pt==='p'){var d=w?-1:1,r1=r+d;
   if(r1>=0&&r1<8){var promo=(r1===(w?0:7))?'promo':undefined;
    if(!b[r1*8+c]){add(i,r1*8+c,promo);if(r===(w?6:1)&&!b[(r+2*d)*8+c])add(i,(r+2*d)*8+c,'dbl')}
    for(var dc=-1;dc<=1;dc+=2){cc=c+dc;if(cc<0||cc>7)continue;var to=r1*8+cc;
     if(b[to]&&isW(b[to])!==w)add(i,to,promo);else if(!b[to]&&to===st.ep)add(i,to,'ep')}}
  }else if(pt==='n'||pt==='k'){var rs=pt==='n'?NR:KR,cs=pt==='n'?NC:KC;
   for(k=0;k<8;k++){rr=r+rs[k];cc=c+cs[k];if(rr<0||rr>7||cc<0||cc>7)continue;q=b[rr*8+cc];if(!q||isW(q)!==w)add(i,rr*8+cc)}
   if(pt==='k'){var base=w?60:4,en=w?'b':'w',rk=w?'R':'r';
    if(i===base&&!attacked(b,base,en)){
     if((w?st.cr.wk:st.cr.bk)&&!b[base+1]&&!b[base+2]&&b[base+3]===rk&&!attacked(b,base+1,en))add(i,base+2,'cK');
     if((w?st.cr.wq:st.cr.bq)&&!b[base-1]&&!b[base-2]&&!b[base-3]&&b[base-4]===rk&&!attacked(b,base-1,en))add(i,base-2,'cQ')}}
  }else{
   for(k=0;k<8;k++){var dg=KR[k]!==0&&KC[k]!==0;if(pt==='b'&&!dg)continue;if(pt==='r'&&dg)continue;
    rr=r+KR[k];cc=c+KC[k];
    while(rr>=0&&rr<8&&cc>=0&&cc<8){q=b[rr*8+cc];
     if(!q)add(i,rr*8+cc);else{if(isW(q)!==w)add(i,rr*8+cc);break}
     rr+=KR[k];cc+=KC[k]}}}}
 return m}
function make(st,mv){var b=st.b.slice(),p=b[mv.f],t=st.turn,cr={wk:st.cr.wk,wq:st.cr.wq,bk:st.cr.bk,bq:st.cr.bq};
 b[mv.t]=p;b[mv.f]='';
 if(mv.fl==='ep')b[mv.t+(t==='w'?8:-8)]='';
 if(mv.fl==='cK'){b[mv.f+1]=b[mv.f+3];b[mv.f+3]=''}
 if(mv.fl==='cQ'){b[mv.f-1]=b[mv.f-4];b[mv.f-4]=''}
 if(mv.fl==='promo')b[mv.t]=t==='w'?'Q':'q';
 if(p==='K'){cr.wk=false;cr.wq=false}if(p==='k'){cr.bk=false;cr.bq=false}
 if(mv.f===63||mv.t===63)cr.wk=false;if(mv.f===56||mv.t===56)cr.wq=false;
 if(mv.f===7||mv.t===7)cr.bk=false;if(mv.f===0||mv.t===0)cr.bq=false;
 return {b:b,turn:t==='w'?'b':'w',cr:cr,ep:mv.fl==='dbl'?(mv.f+mv.t)/2:-1}}
function legal(st){return gen(st).filter(function(mv){return !inCheck(make(st,mv).b,st.turn)})}
function evalB(b){var s=0;
 for(var i=0;i<64;i++){var p=b[i];if(!p)continue;var pt=p.toLowerCase(),w=isW(p),r=i>>3,c=i&7,pos=0;
  if(pt==='p')pos=(w?6-r:r-1)*6+(Math.abs(3.5-c)<1.5?4:0);
  else if(pt==='n'||pt==='b')pos=(4-Math.abs(3.5-c)-Math.abs(3.5-r))*6;
  s+=w?VAL[pt]+pos:-(VAL[pt]+pos)}
 return s}
function ord(st,m){var v=0,tg=st.b[m.t];if(tg)v=10*VAL[tg.toLowerCase()]-VAL[st.b[m.f].toLowerCase()]/10;
 if(m.fl==='promo')v+=800;if(m.fl==='ep')v+=100;return v}
function search(st,d,al,be,ply){
 if(d===0){var e=evalB(st.b);return st.turn==='w'?e:-e}
 var ms=legal(st);if(!ms.length)return inCheck(st.b,st.turn)?-99000+ply:0;
 ms.sort(function(a,b){return ord(st,b)-ord(st,a)});
 for(var i=0;i<ms.length;i++){var s=-search(make(st,ms[i]),d-1,-be,-al,ply+1);if(s>=be)return be;if(s>al)al=s}
 return al}
function pick(st,depth,rnd){var ms=legal(st);if(!ms.length)return null;
 if(rnd&&Math.random()<rnd)return ms[Math.random()*ms.length|0];
 var best=-Infinity,bm=null;
 for(var i=0;i<ms.length;i++){var s=-search(make(st,ms[i]),depth-1,-Infinity,Infinity,1)+Math.random()*5;if(s>best){best=s;bm=ms[i]}}
 return bm}
function onlyKings(b){for(var i=0;i<64;i++)if(b[i]&&b[i].toLowerCase()!=='k')return false;return true}

function chess(el){
 var rec=store.get('chess',{w:0,l:0,d:0}),lvl=store.get('chessLvl','medium');
 if(['easy','medium','hard'].indexOf(lvl)<0)lvl='medium';
 el.innerHTML=stats([['You (White)','w',rec.w],['Draws','d',rec.d],['Computer','l',rec.l]])+
  '<div class="bw"><div class="ch" id="bd"></div></div><p class="msg" id="msg" aria-live="polite"></p>'+
  '<div class="row"><div class="seg" id="seg" role="group" aria-label="Difficulty"><button type="button" data-l="easy">Easy</button><button type="button" data-l="medium">Medium</button><button type="button" data-l="hard">Hard</button></div><button class="btn alt" id="undo" type="button">Undo move</button></div>';
 var st,hist,sel,last,over,think,timer,targets={};
 function say(t){$('#msg',el).textContent=t}
 function segs(){el.querySelectorAll('#seg button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.l===lvl)})}
 function bump(k){rec[k]++;store.set('chess',rec);$('#w',el).textContent=rec.w;$('#d',el).textContent=rec.d;$('#l',el).textContent=rec.l}
 function render(){
  var chk=-1;if(inCheck(st.b,st.turn))chk=st.b.indexOf(st.turn==='w'?'K':'k');
  var h='';
  for(var i=0;i<64;i++){var r=i>>3,c=i&7,p=st.b[i],cl='sq '+((r+c)%2?'d':'l');
   if(last&&(last.f===i||last.t===i))cl+=' last';
   if(sel===i)cl+=' sel';
   if(i===chk)cl+=' chk';
   var tg=targets[i];if(tg)cl+=(p||tg.fl==='ep')?' mv cap':' mv';
   var lab=(p?(isW(p)?'White ':'Black ')+NAME[p.toLowerCase()]+' on ':'Empty square ')+sqName(i);
   h+='<button type="button" class="'+cl+'" data-i="'+i+'" aria-label="'+lab+'">'+
    (p?'<span class="pc '+(isW(p)?'w':'b')+'">'+GL[p.toLowerCase()]+'</span>':'')+
    (c===0?'<i class="rk">'+(8-r)+'</i>':'')+(r===7?'<i class="f">'+'abcdefgh'.charAt(c)+'</i>':'')+'</button>'}
  $('#bd',el).innerHTML=h;
  $('#undo',el).disabled=think||hist.length===0}
 function status(){
  var ms=legal(st),chk=inCheck(st.b,st.turn);
  if(!ms.length){over=true;
   if(chk){if(st.turn==='b'){say('Checkmate. You win!');bump('w')}else{say('Checkmate. The computer wins.');bump('l')}}
   else{say('Stalemate. The game is a draw.');bump('d')}
   return}
  if(onlyKings(st.b)){over=true;say('Draw. Only the two kings are left.');bump('d');return}
  say(st.turn==='w'?(chk?'Check. Your move.':'Your move.'):'Computer is thinking...')}
 function play(mv){hist.push(st);last=mv;st=make(st,mv);sel=null;targets={};over=false;
  status();render();
  if(!over&&st.turn==='b'){think=true;render();
   timer=setTimeout(function(){
    var d=lvl==='easy'?1:lvl==='medium'?3:4,m=pick(st,d,lvl==='easy'?.3:0);think=false;if(m)play(m)},70)}}
 function click(i){
  if(over||think||st.turn!=='w')return;
  if(sel!==null&&targets[i]){play(targets[i]);return}
  var p=st.b[i];
  if(p&&isW(p)){sel=i;targets={};legal(st).forEach(function(m){if(m.f===i)targets[m.t]=m});render()}
  else{sel=null;targets={};render()}}
 function reset(){clearTimeout(timer);st=start();hist=[];sel=null;last=null;over=false;think=false;targets={};segs();say('Your move. You play White.');render()}
 function undo(){if(think||!hist.length)return;
  var s=hist.pop();while(s.turn==='b'&&hist.length)s=hist.pop();
  st=s;last=null;sel=null;targets={};over=false;status();render()}
 $('#bd',el).addEventListener('click',function(e){var b=e.target.closest('.sq');if(b)click(+b.dataset.i)});
 el.querySelectorAll('#seg button').forEach(function(x){x.addEventListener('click',function(){lvl=x.dataset.l;store.set('chessLvl',lvl);segs()})});
 $('#undo',el).addEventListener('click',undo);
 reset();
 return {restart:reset,destroy:function(){clearTimeout(timer)}}}

GAMES.chess={name:'Chess',tag:'Strategy',color:'--c5',cat:'Board',width:520,
 blurb:'Full chess rules against the computer, with castling, en passant and promotion.',
 how:'You play <b>White</b>. Tap a piece to see its legal moves, then tap a square. Pawns that reach the last rank become queens. Pick Easy, Medium or Hard at any time; it applies to the computer’s next move. <b>Undo move</b> takes back your last move and the reply.',
 mount:chess,
 best:function(){var r=store.get('chess',{w:0,l:0,d:0});return r.w+r.l+r.d?'W '+r.w+' / D '+r.d+' / L '+r.l:'No games yet'},
 art:'<svg viewBox="0 0 96 96"><circle cx="48" cy="26" r="12" fill="#fff"/><path d="M38 44h20l7 28H31z" fill="#fff"/><rect x="24" y="72" width="48" height="11" rx="3" fill="#fff"/><rect x="34" y="40" width="28" height="6" rx="3" fill="#fff"/></svg>',
 _t:{start:start,legal:legal,make:make,pick:pick}};
})();
