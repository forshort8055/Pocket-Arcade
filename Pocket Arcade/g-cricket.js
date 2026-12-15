/* Cricket: a timing game, one super over */
(function(){
function cricket(el){
 var W=480,H=540,CX=W/2,BALLS=12,WK=2,best=store.get('cricketBest',0);
 el.innerHTML=stats([['Runs','rn',0],['Balls','bl','0/'+BALLS],['Wickets','wk','0/'+WK],['Best','bs',best]])+
  '<div class="bw"><canvas id="cv" width="480" height="540" aria-label="Cricket pitch seen from behind the batter"></canvas>'+
  '<div class="overlay" id="ov"><p id="ovt">Super over<small>12 balls, 2 wickets. Swing when the ball reaches the ring.</small></p><button class="btn" id="go" type="button">Start batting</button></div></div>'+
  '<div class="row"><button class="btn bigbtn" id="swing" type="button">Swing bat</button></div>';
 var cv=$('#cv',el),cx=cv.getContext('2d'),raf=0,runs=0,balls=0,wk=0,state='idle',tRun=0,tRel=0,D=1000,xOff=0,curve=0,kind='Fast',swungT=-1,res=null,hitT=0,dir=1,nextAt=0,fly=null;
 function rnd(a,b){return a+Math.random()*(b-a)}
 function upd(){$('#rn',el).textContent=runs;$('#bl',el).textContent=balls+'/'+BALLS;$('#wk',el).textContent=wk+'/'+WK}
 function deliver(now){var r=Math.random();
  kind=r<.4?'Fast':r<.75?'Medium':'Spin';
  D=kind==='Fast'?rnd(850,1000):kind==='Medium'?rnd(1150,1350):rnd(1450,1700);
  xOff=(Math.random()+Math.random()-1)*45;curve=kind==='Spin'?(Math.random()<.5?-1:1)*38:0;
  tRun=now;state='run';swungT=-1;res=null;fly=null}
 function finish(r,now){state='result';res=r;hitT=now;nextAt=now+1500;
  if(r.wide){runs+=1}else{balls++;runs+=r.runs||0;if(r.out)wk++}
  fly=r.runs>0&&swungT>0?{runs:r.runs}:null;upd()}
 function noSwing(){return Math.abs(xOff)<=26?{out:true,runs:0,txt:'Bowled!'}:{wide:true,runs:0,txt:'Wide ball'}}
 function swing(){if(state!=='bowl')return;
  var ts=performance.now(),t=ts-tRel,off=Math.abs(t-D);swungT=ts;dir=t<D?-1:1;var r;
  if(off<=45)r={runs:6,txt:'SIX!'};else if(off<=95)r={runs:4,txt:'FOUR!'};else if(off<=150)r={runs:2,txt:'Two runs'};
  else if(off<=225)r={runs:1,txt:'Single'};
  else r=Math.abs(xOff)<=26?{out:true,runs:0,txt:'Bowled!'}:{runs:0,txt:'Missed'};
  finish(r,ts)}
 function over(){state='over';
  if(window.savePocketArcadeScore)window.savePocketArcadeScore('cricket',runs);
  if(runs>best){best=runs;store.set('cricketBest',best);$('#bs',el).textContent=best}
  $('#ovt',el).innerHTML='Innings over: '+runs+'/'+wk+'<small>'+(runs>=best&&runs>0?'That is your best score.':'Your best is '+best+'.')+'</small>';
  $('#go',el).textContent='Play again';$('#ov',el).hidden=false}
 function start(){if(state!=='idle'&&state!=='over')return;
  runs=0;balls=0;wk=0;upd();$('#ov',el).hidden=true;deliver(performance.now())}
 function ballPos(now){
  if(state==='run')return null;
  var t=now-tRel,p=t/D,q=Math.pow(Math.max(p,0),1.6);
  if(state==='result'&&fly&&swungT>0){var u=Math.min((now-hitT)/900,1),six=fly.runs===6;
   var x=CX+dir*(30+(fly.runs>=4?190:fly.runs*60)*u),y=440-(six?300*u+200*Math.sin(Math.PI*u):fly.runs>=4?180*u:70*u*fly.runs/2);
   return {x:x,y:y,r:Math.max(3,13-(six?10*u:6*u))}}
  return {x:CX+xOff*Math.min(p,1.2)+curve*Math.sin(Math.PI*Math.min(p,1)),y:70+370*q,r:3+10*q}}
 function stump(x,y,out){cx.fillStyle='#f1f5f9';cx.save();cx.translate(x,y);if(out)cx.rotate(x<CX?-.5:x>CX?.5:.2);cx.fillRect(-2.5,-34,5,34);cx.restore()}
 function draw(now){
  cx.clearRect(0,0,W,H);
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2d8a4b');g.addColorStop(1,'#43a863');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  for(var i=0;i<9;i++)if(i%2){cx.fillStyle='rgba(255,255,255,.05)';cx.fillRect(0,i*60,W,60)}
  cx.fillStyle='#d7b878';cx.beginPath();cx.moveTo(CX-30,50);cx.lineTo(CX+30,50);cx.lineTo(CX+105,H-40);cx.lineTo(CX-105,H-40);cx.closePath();cx.fill();
  cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;
  var hw=function(y){return 30+75*((y-50)/(H-90))};
  [78,432].forEach(function(y){cx.beginPath();cx.moveTo(CX-hw(y),y);cx.lineTo(CX+hw(y),y);cx.stroke()});
  var out=res&&res.out&&state==='result';
  stump(CX-11,66,false);stump(CX,66,false);stump(CX+11,66,false);
  stump(CX-11,500,out);stump(CX,500,out);stump(CX+11,500,out);
  var t=now-tRel,near=state==='bowl'&&Math.abs(t-D)<120;
  cx.beginPath();cx.arc(CX,440,22,0,7);cx.lineWidth=3;cx.strokeStyle=near?'#f5b700':'rgba(255,255,255,.6)';cx.stroke();
  // bowler
  var by=state==='run'?30+26*Math.min((now-tRun)/650,1):58;
  cx.fillStyle='#e5383b';cx.fillRect(CX-5,by-4,10,16);cx.fillStyle='#f1c27d';cx.beginPath();cx.arc(CX,by-9,5,0,7);cx.fill();
  // batter and bat
  cx.fillStyle=css('--c3');cx.beginPath();cx.roundRect?cx.roundRect(CX-78,452,30,52,8):cx.rect(CX-78,452,30,52);cx.fill();
  cx.fillStyle='#f1c27d';cx.beginPath();cx.arc(CX-63,442,11,0,7);cx.fill();
  var sw=swungT>0?Math.min((now-swungT)/180,1):0,th=-0.5+2.1*sw;
  cx.save();cx.translate(CX-46,478);cx.rotate(th);cx.lineCap='round';
  cx.strokeStyle='#5b3a1a';cx.lineWidth=5;cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-18);cx.stroke();
  cx.strokeStyle='#d9b06b';cx.lineWidth=13;cx.beginPath();cx.moveTo(0,-18);cx.lineTo(0,-72);cx.stroke();cx.restore();
  // ball
  var bp=ballPos(now);
  if(bp){cx.fillStyle='rgba(0,0,0,.18)';cx.beginPath();cx.ellipse(bp.x,bp.y+bp.r*.9,bp.r,bp.r*.4,0,0,7);cx.fill();
   cx.fillStyle='#e5383b';cx.beginPath();cx.arc(bp.x,bp.y,bp.r,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.2;cx.beginPath();cx.arc(bp.x,bp.y,bp.r*.7,.3,2.6);cx.stroke()}
  else{cx.fillStyle='#e5383b';cx.beginPath();cx.arc(CX+9,by+2,3,0,7);cx.fill()}
  cx.textAlign='center';cx.font='700 15px Manrope,system-ui,sans-serif';cx.fillStyle='rgba(255,255,255,.9)';
  if(state==='run'||state==='bowl')cx.fillText(kind+' ball',CX,30);
  if(state==='result'&&res){var a=Math.min((now-hitT)/200,1),big=res.runs>=4||res.out;
   cx.save();cx.translate(CX,200);cx.scale(.7+.3*a,.7+.3*a);cx.globalAlpha=a;
   cx.font='800 '+(big?58:40)+'px Sora,system-ui,sans-serif';cx.lineWidth=6;cx.strokeStyle='rgba(0,0,0,.35)';cx.strokeText(res.txt,0,0);
   cx.fillStyle=res.out?'#ff6b6b':res.runs>=4?'#ffd43b':'#fff';cx.fillText(res.txt,0,0);cx.restore()}}
 function loop(now){
  if(state==='run'&&now-tRun>650){state='bowl';tRel=now}
  if(state==='bowl'&&now-tRel>D+140)finish(noSwing(),now);
  if(state==='result'&&now>nextAt){if(balls>=BALLS||wk>=WK)over();else deliver(now)}
  draw(now);raf=requestAnimationFrame(loop)}
 function key(e){if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(state==='idle'||state==='over')start();else swing()}}
 document.addEventListener('keydown',key);
 cv.addEventListener('pointerdown',function(e){e.preventDefault();swing()});
 $('#swing',el).addEventListener('pointerdown',function(e){e.preventDefault();swing()});
 $('#swing',el).addEventListener('keydown',function(e){e.stopPropagation()});
 $('#go',el).addEventListener('click',start);
 raf=requestAnimationFrame(loop);
 return {restart:function(){state='idle';start()},destroy:function(){cancelAnimationFrame(raf);document.removeEventListener('keydown',key)}}}

GAMES.cricket={name:'Cricket',tag:'Timing',color:'--c4',cat:'Sports',width:480,
 blurb:'Face a super over. Time every swing to hit fours and sixes before you run out of wickets.',
 how:'Press <b>Space</b>, tap the pitch, or press <b>Swing bat</b> when the ball reaches the ring. A perfect swing is a six, a close one a four. Swing far too early or late and you may be bowled. A ball you leave can be a <b>wide</b>, worth one run. You get <b>12 balls</b> and <b>2 wickets</b>.',
 mount:cricket,
 best:function(){var b=store.get('cricketBest',0);return b?'Best '+b+' runs':'No score yet'},
 art:'<svg viewBox="0 0 96 96"><g transform="rotate(38 48 48)"><rect x="42" y="6" width="12" height="20" rx="5" fill="#fff"/><rect x="36" y="24" width="24" height="56" rx="8" fill="#f5e1b8"/></g><circle cx="22" cy="74" r="11" fill="#e5383b" stroke="#fff" stroke-width="3"/><path d="M14 70q8 5 16 0" fill="none" stroke="#fff" stroke-width="2"/></svg>'};
})();
