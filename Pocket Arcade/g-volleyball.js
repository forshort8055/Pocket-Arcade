/* Volleyball: slime-style, you against the computer */
(function(){
function volley(el){
 var W=640,H=400,FL=350,R=42,BR=12,NW=8,NH=82,G=.42,GB=.26,NX=W/2,MAXB=11,WIN=7;
 var wins=store.get('volleyWins',0),lvl=store.get('volleyLvl','medium');
 if(['easy','medium','hard'].indexOf(lvl)<0)lvl='medium';
 el.innerHTML=stats([['You','a',0],['Computer','b',0],['Matches won','wn',wins]])+
  '<div class="bw"><canvas id="cv" width="640" height="400" aria-label="Volleyball court"></canvas><div class="overlay" id="ov"><p id="ovt">First to '+WIN+' points<small>Arrow keys or A and D to move, Up or Space to jump.</small></p><button class="btn" id="go" type="button">Serve</button></div></div>'+
  '<div class="ctl" id="ctl"><button type="button" data-k="l" aria-label="Move left">&larr;</button><button type="button" data-k="j">Jump</button><button type="button" data-k="r" aria-label="Move right">&rarr;</button></div>'+
  '<div class="row"><div class="seg" id="seg" role="group" aria-label="Difficulty"><button type="button" data-l="easy">Easy</button><button type="button" data-l="medium">Medium</button><button type="button" data-l="hard">Hard</button></div></div>';
 var cv=$('#cv',el),cx=cv.getContext('2d'),raf=0,acc=0,lastT=0,keys={l:false,r:false,j:false};
 var me,cpu,ball,sA=0,sB=0,phase='idle',pauseUntil=0,msg='',err=0,tx=0;
 function slime(x){return {x:x,y:FL,vx:0,vy:0}}
 function cfg(){return lvl==='easy'?{sp:3.4,err:55}:lvl==='hard'?{sp:5.1,err:8}:{sp:4.4,err:26}}
 function serve(side){me=slime(160);cpu=slime(480);ball={x:side==='me'?160:480,y:130,vx:0,vy:0};err=(Math.random()*2-1)*cfg().err;phase='play'}
 function scoreUp(){$('#a',el).textContent=sA;$('#b',el).textContent=sB}
 function point(toMe){if(toMe)sA++;else sB++;scoreUp();
  if(sA>=WIN||sB>=WIN){phase='over';
   if(window.savePocketArcadeScore)window.savePocketArcadeScore('volleyball',sA);
   if(sA>sB){wins++;store.set('volleyWins',wins);$('#wn',el).textContent=wins}
   $('#ovt',el).innerHTML=(sA>sB?'You win '+sA+' to '+sB:'Computer wins '+sB+' to '+sA)+'<small>'+(sA>sB?'Nice rallies.':'Try again, or lower the difficulty.')+'</small>';
   $('#go',el).textContent='Play again';$('#ov',el).hidden=false;return}
  phase='pause';msg=toMe?'Point for you':'Point for the computer';pauseUntil=performance.now()+900;serveTo=toMe?'me':'cpu'}
 var serveTo='me';
 function hit(s){var dx=ball.x-s.x,dy=ball.y-s.y;if(dy>10)return;
  var d=Math.hypot(dx,dy),mn=R+BR;if(d>=mn||d===0)return;
  var nx=dx/d,ny=dy/d;ball.x=s.x+nx*mn;ball.y=s.y+ny*mn;
  var dot=(ball.vx-s.vx)*nx+(ball.vy-s.vy)*ny;
  if(dot<0){ball.vx-=2*dot*nx;ball.vy-=2*dot*ny}
  ball.vx+=s.vx*.35;ball.vy+=s.vy*.2;
  var sp=Math.hypot(ball.vx,ball.vy);if(sp>MAXB){ball.vx*=MAXB/sp;ball.vy*=MAXB/sp}}
 function landing(){var a=.5*GB,b=ball.vy,c=ball.y-(FL-BR),disc=b*b-4*a*c;if(disc<0)return ball.x;
  var t=(-b+Math.sqrt(disc))/(2*a),x=ball.x+ball.vx*t;
  while(x<BR||x>W-BR){x=x<BR?2*BR-x:2*(W-BR)-x}return x}
 function ai(){var c=cfg();
  if(ball.x>NX-5||ball.vx>1){tx=landing()+(ball.x>NX?16:0)+err;if(tx<NX+NW/2+R)tx=NX+NW/2+R}else tx=W*.74;
  var dx=tx-cpu.x;cpu.vx=Math.abs(dx)>5?(dx>0?c.sp:-c.sp):0;
  if(cpu.y>=FL&&ball.x>NX&&Math.abs(ball.x-cpu.x)<68&&ball.y<FL-95&&ball.y>FL-200&&ball.vy>-1)cpu.vy=-10.5}
 function move(s,lo,hi){s.x+=s.vx;if(s.x<lo)s.x=lo;if(s.x>hi)s.x=hi;
  if(s.y<FL||s.vy<0){s.y+=s.vy;s.vy+=G;if(s.y>=FL){s.y=FL;s.vy=0}}}
 function step(){
  me.vx=(keys.r?5.2:0)-(keys.l?5.2:0);if(keys.j&&me.y>=FL)me.vy=-10.5;
  ai();
  move(me,R,NX-NW/2-R);move(cpu,NX+NW/2+R,W-R);
  ball.vy+=GB;ball.x+=ball.vx;ball.y+=ball.vy;
  hit(me);hit(cpu);
  var nt=FL-NH;
  if(ball.y+BR>nt&&Math.abs(ball.x-NX)<BR+NW/2){
   if(ball.y<nt){ball.y=nt-BR;ball.vy=-Math.abs(ball.vy)*.8}
   else{ball.x=ball.x<NX?NX-NW/2-BR:NX+NW/2+BR;ball.vx*=-.8}}
  if(ball.x<BR){ball.x=BR;ball.vx=Math.abs(ball.vx)}
  if(ball.x>W-BR){ball.x=W-BR;ball.vx=-Math.abs(ball.vx)}
  if(ball.y+BR>=FL)point(ball.x>NX)}
 function eye(s,flip){var ex=s.x+(flip?-1:1)*16,ey=s.y-24;
  cx.fillStyle='#fff';cx.beginPath();cx.arc(ex,ey,9,0,7);cx.fill();
  var a=Math.atan2(ball.y-ey,ball.x-ex);cx.fillStyle='#0f172a';cx.beginPath();cx.arc(ex+Math.cos(a)*4,ey+Math.sin(a)*4,4,0,7);cx.fill()}
 function draw(){
  var g=cx.createLinearGradient(0,0,0,FL);g.addColorStop(0,'#6fa8ff');g.addColorStop(1,'#dcebff');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.fillStyle='#e4bf7c';cx.fillRect(0,FL,W,H-FL);cx.fillStyle='rgba(0,0,0,.08)';cx.fillRect(0,FL,W,4);
  cx.fillStyle='#f8fafc';cx.fillRect(NX-NW/2,FL-NH,NW,NH);cx.fillStyle='#e5383b';cx.fillRect(NX-NW/2,FL-NH,NW,6);
  [[me,css('--c3'),false],[cpu,css('--c2'),true]].forEach(function(a){var s=a[0];
   cx.fillStyle=a[1];cx.beginPath();cx.arc(s.x,s.y,R,Math.PI,0);cx.closePath();cx.fill();eye(s,a[2])});
  cx.fillStyle='rgba(0,0,0,.15)';cx.beginPath();cx.ellipse(ball.x,FL+6,BR,3,0,0,7);cx.fill();
  cx.fillStyle='#ffd43b';cx.beginPath();cx.arc(ball.x,ball.y,BR,0,7);cx.fill();cx.strokeStyle='#b8860b';cx.lineWidth=2;cx.stroke();
  cx.beginPath();cx.arc(ball.x,ball.y,BR,.4,2.2);cx.stroke();
  if(phase==='pause'){cx.textAlign='center';cx.font='700 28px Sora,system-ui,sans-serif';cx.fillStyle='#0f172a';cx.fillText(msg,W/2,110)}}
 function loop(now){
  if(!lastT)lastT=now;acc+=Math.min(now-lastT,100);lastT=now;
  while(acc>=16.67){acc-=16.67;
   if(phase==='play')step();
   else if(phase==='pause'&&now>=pauseUntil)serve(serveTo)}
  draw();raf=requestAnimationFrame(loop)}
 function start(){sA=0;sB=0;scoreUp();$('#ov',el).hidden=true;serve('me')}
 function setKey(k,v){if(k==='l')keys.l=v;else if(k==='r')keys.r=v;else if(k==='j')keys.j=v;
  el.querySelectorAll('#ctl button').forEach(function(b){b.classList.toggle('on',(b.dataset.k==='l'&&keys.l)||(b.dataset.k==='r'&&keys.r)||(b.dataset.k==='j'&&keys.j))})}
 function kd(e){var k=e.key,m=null;
  if(k==='ArrowLeft'||k==='a'||k==='A')m='l';else if(k==='ArrowRight'||k==='d'||k==='D')m='r';else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')m='j';
  if(m){e.preventDefault();setKey(m,true);if(phase==='idle'||phase==='over'){if(document.activeElement&&document.activeElement.id==='go')return;start()}}}
 function ku(e){var k=e.key,m=null;
  if(k==='ArrowLeft'||k==='a'||k==='A')m='l';else if(k==='ArrowRight'||k==='d'||k==='D')m='r';else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')m='j';
  if(m)setKey(m,false)}
 document.addEventListener('keydown',kd);document.addEventListener('keyup',ku);
 el.querySelectorAll('#ctl button').forEach(function(b){
  b.addEventListener('pointerdown',function(e){e.preventDefault();setKey(b.dataset.k,true)});
  ['pointerup','pointerleave','pointercancel'].forEach(function(n){b.addEventListener(n,function(){setKey(b.dataset.k,false)})})});
 function segs(){el.querySelectorAll('#seg button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.l===lvl)})}
 el.querySelectorAll('#seg button').forEach(function(x){x.addEventListener('click',function(){lvl=x.dataset.l;store.set('volleyLvl',lvl);segs()})});
 $('#go',el).addEventListener('click',start);
 segs();me=slime(160);cpu=slime(480);ball={x:160,y:130,vx:0,vy:0};
 raf=requestAnimationFrame(loop);
 return {restart:start,destroy:function(){cancelAnimationFrame(raf);document.removeEventListener('keydown',kd);document.removeEventListener('keyup',ku)}}}

GAMES.volleyball={name:'Volleyball',tag:'Sport',color:'--c3',cat:'Sports',width:680,
 blurb:'Slime volleyball against the computer. Bounce the ball over the net and first to seven wins.',
 how:'Move with <b>arrow keys</b> or <b>A and D</b>, jump with <b>Up</b> or <b>Space</b>. On a phone use the three buttons under the court. The ball scores for the other side when it touches your floor. Hit it with the top of your slime to send it high.',
 mount:volley,
 best:function(){var w=store.get('volleyWins',0);return w?w+(w===1?' match won':' matches won'):'No wins yet'},
 art:'<svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="32" fill="#fff"/><path d="M20 36q28 8 56 0M20 60q28-8 56 0M48 16q-16 32 0 64" fill="none" stroke="#2f54eb" stroke-width="4" stroke-linecap="round"/></svg>'};
})();
