/* Carrom: you (white coins) against the computer (black coins) */
(function(){
function carrom(el){
 var S=400,F=14,CR=10,SR=14,PK=20,WINPTS=8,MAXV=24,FRIC=.978;
 var POCKETS=[[F+2,F+2],[S-F-2,F+2],[F+2,S-F-2],[S-F-2,S-F-2]];
 var wins=store.get('carromWins',0),lvl=store.get('carromLvl','medium');
 if(['easy','medium','hard'].indexOf(lvl)<0)lvl='medium';
 el.innerHTML=stats([['You (white)','a',0],['Computer','b',0],['Matches won','wn',wins]])+
  '<div class="bw"><canvas id="cv" width="800" height="800" aria-label="Carrom board"></canvas><div class="overlay" id="ov" hidden><p id="ovt"></p><button class="btn" id="go" type="button">Play again</button></div></div>'+
  '<div class="slide"><label for="pos">Striker position</label><input id="pos" type="range" min="0" max="100" value="50"></div>'+
  '<p class="msg" id="msg" aria-live="polite"></p>'+
  '<div class="row"><div class="seg" id="seg" role="group" aria-label="Difficulty"><button type="button" data-l="easy">Easy</button><button type="button" data-l="medium">Medium</button><button type="button" data-l="hard">Hard</button></div></div>';
 var cv=$('#cv',el),cx=cv.getContext('2d'),raf=0,P=[],st,turn,phase,score,pocketed,drag=null,timer=null,aim=null;
 cx.setTransform(2,0,0,2,0,0);
 function say(t){$('#msg',el).textContent=t}
 function piece(x,y,t){return {x:x,y:y,vx:0,vy:0,r:t==='s'?SR:CR,m:t==='s'?1.6:1,t:t}}
 function setup(){P=[];P.push(piece(S/2,S/2,'q'));
  for(var k=0;k<6;k++){var a=-Math.PI/2+k*Math.PI/3;P.push(piece(S/2+21*Math.cos(a),S/2+21*Math.sin(a),k%2?'b':'w'))}
  for(k=0;k<12;k++){a=-Math.PI/2+k*Math.PI/6;P.push(piece(S/2+42*Math.cos(a),S/2+42*Math.sin(a),k%2?'b':'w'))}
  st=piece(S/2,S-64,'s');score={me:0,cpu:0};turn='me';phase='aim';pocketed=[];
  $('#a',el).textContent=0;$('#b',el).textContent=0;$('#ov',el).hidden=true;$('#pos',el).value=50;$('#pos',el).disabled=false;
  say('Your turn. Drag back from the striker and release to shoot.')}
 function placeStriker(){
  if(turn==='me'){st.x=64+($('#pos',el).value/100)*272;st.y=S-64}
  else{st.y=64}
  st.vx=st.vy=0}
 function shoot(vx,vy){st.vx=vx;st.vy=vy;pocketed=[];phase='moving';$('#pos',el).disabled=true}
 function stepPhys(){
  var all=P.concat(st.gone?[]:[st]),mx=0,i,j;
  all.forEach(function(p){mx=Math.max(mx,Math.hypot(p.vx,p.vy))});
  var n=Math.max(1,Math.min(8,Math.ceil(mx/5))),dt=1/n;
  for(var s=0;s<n;s++){
   all.forEach(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;
    var lo=F+p.r,hi=S-F-p.r;
    if(p.x<lo){p.x=lo;p.vx=Math.abs(p.vx)*.82}if(p.x>hi){p.x=hi;p.vx=-Math.abs(p.vx)*.82}
    if(p.y<lo){p.y=lo;p.vy=Math.abs(p.vy)*.82}if(p.y>hi){p.y=hi;p.vy=-Math.abs(p.vy)*.82}});
   for(i=0;i<all.length;i++)for(j=i+1;j<all.length;j++){
    var a=all[i],b=all[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),mn=a.r+b.r;
    if(d<mn&&d>0){var nx=dx/d,ny=dy/d,ov=mn-d,tm=a.m+b.m;
     a.x-=nx*ov*b.m/tm;a.y-=ny*ov*b.m/tm;b.x+=nx*ov*a.m/tm;b.y+=ny*ov*a.m/tm;
     var rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;
     if(rv<0){var jj=-(1.9)*rv/(1/a.m+1/b.m);a.vx-=jj*nx/a.m;a.vy-=jj*ny/a.m;b.vx+=jj*nx/b.m;b.vy+=jj*ny/b.m}}}
   for(i=P.length-1;i>=0;i--){var p=P[i];
    for(j=0;j<4;j++)if(Math.hypot(p.x-POCKETS[j][0],p.y-POCKETS[j][1])<PK){pocketed.push(p);P.splice(i,1);break}}
   if(st.t==='s'&&!st.gone)for(j=0;j<4;j++)if(Math.hypot(st.x-POCKETS[j][0],st.y-POCKETS[j][1])<PK-2){st.gone=true;pocketed.push(st);st.vx=st.vy=0}}
  all.forEach(function(p){p.vx*=FRIC;p.vy*=FRIC;if(Math.hypot(p.vx,p.vy)<.08){p.vx=0;p.vy=0}})}
 function moving(){return P.concat(st.gone?[]:[st]).some(function(p){return p.vx||p.vy})}
 function resolve(){
  var own=turn==='me'?'w':'b',foul=false,cont=false,other=turn==='me'?'cpu':'me',who=turn==='me'?'You':'The computer',txt=[];
  pocketed.forEach(function(p){
   if(p.t==='s'){foul=true;return}
   if(p.t==='q'){score[turn]+=3;cont=true;txt.push('queen (+3)');return}
   if(p.t===own){score[turn]+=1;cont=true;txt.push('own coin (+1)')}
   else{score[other]+=1;txt.push('opponent coin (+1 to '+(other==='me'?'you':'computer')+')')}});
  if(foul){score[turn]=Math.max(0,score[turn]-1);cont=false;txt.push('striker in pocket (foul, -1)')}
  st.gone=false;
  $('#a',el).textContent=score.me;$('#b',el).textContent=score.cpu;
  var left=P.length;
  if(score.me>=WINPTS||score.cpu>=WINPTS||left===0){
   phase='over';var w=score.me>score.cpu;
   if(window.savePocketArcadeScore)window.savePocketArcadeScore('carrom',score.me);
   if(w){wins++;store.set('carromWins',wins);$('#wn',el).textContent=wins}
   $('#ovt',el).innerHTML=(score.me===score.cpu?'Draw':w?'You win':'Computer wins')+' '+score.me+' to '+score.cpu+'<small>'+(w?'Well played.':'Try again.')+'</small>';
   $('#ov',el).hidden=false;return}
  if(!cont)turn=turn==='me'?'cpu':'me';
  var head=txt.length?who+': '+txt.join(', ')+'. ':'';
  phase='aim';placeStriker();$('#pos',el).disabled=turn!=='me';
  if(turn==='me'){say(head+(cont?'Shoot again.':'Your turn.'))}
  else{say(head+(cont?'Computer shoots again.':'Computer is aiming...'));timer=setTimeout(cpuShot,700)}}
 function blocked(x1,y1,x2,y2,skip,rad){
  var dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;
  return P.some(function(p){if(p===skip)return false;
   var t=l2?((p.x-x1)*dx+(p.y-y1)*dy)/l2:0;t=Math.max(0,Math.min(1,t));
   return Math.hypot(p.x-(x1+t*dx),p.y-(y1+t*dy))<rad})}
 function cpuShot(){
  if(phase!=='aim'||turn!=='cpu')return;
  var noise=lvl==='easy'?.1:lvl==='hard'?.015:.05,best=null,bs=-1e9;
  var targets=P.filter(function(p){return p.t==='b'||p.t==='q'});
  if(!targets.length)targets=P.slice();
  targets.forEach(function(c){POCKETS.forEach(function(pk){
   var dx=pk[0]-c.x,dy=pk[1]-c.y,dl=Math.hypot(dx,dy),ux=dx/dl,uy=dy/dl,gx=c.x-ux*(c.r+SR),gy=c.y-uy*(c.r+SR);
   if(gx<F+SR||gx>S-F-SR||gy<F+SR||gy>S-F-SR)return;
   if(blocked(c.x,c.y,pk[0],pk[1],c,CR*1.9))return;
   for(var i=0;i<=8;i++){var sx=64+i*34,sy=64,ax=gx-sx,ay=gy-sy,al=Math.hypot(ax,ay);
    if(ay<20)continue;
    var dot=(ax/al)*ux+(ay/al)*uy;if(dot<.3)continue;
    if(blocked(sx,sy,gx,gy,c,CR+SR))continue;
    var sc=dot*100-al*.05-dl*.06+(c.t==='q'?4:0)+Math.random()*(lvl==='easy'?40:6);
    if(sc>bs){bs=sc;best={sx:sx,gx:gx,gy:gy,al:al,dl:dl}}}})});
  var sx,ang,v;
  if(best){sx=best.sx;ang=Math.atan2(best.gy-64,best.gx-sx)+(Math.random()*2-1)*noise;v=Math.min(MAXV,Math.max(7,(best.al+best.dl*1.1)*.022*1.6+3))}
  else{var t=targets[Math.random()*targets.length|0];sx=64+Math.random()*272;ang=Math.atan2(t.y-64,t.x-sx)+(Math.random()*2-1)*.05;v=11+Math.random()*6}
  st.x=sx;st.y=64;shoot(Math.cos(ang)*v,Math.sin(ang)*v)}
 function pt(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*S/r.width,y:(e.clientY-r.top)*S/r.height}}
 cv.addEventListener('pointerdown',function(e){if(phase!=='aim'||turn!=='me')return;var p=pt(e);
  if(Math.hypot(p.x-st.x,p.y-st.y)<38){drag=p;aim=p;cv.setPointerCapture(e.pointerId);e.preventDefault()}});
 cv.addEventListener('pointermove',function(e){if(drag)aim=pt(e)});
 function release(e){if(!drag)return;var p=pt(e),dx=st.x-p.x,dy=st.y-p.y,len=Math.hypot(dx,dy);drag=null;aim=null;
  if(len<10){return}
  var pw=Math.min(len,110)/110;shoot(dx/len*pw*MAXV,dy/len*pw*MAXV)}
 cv.addEventListener('pointerup',release);
 cv.addEventListener('pointercancel',function(){drag=null;aim=null});
 $('#pos',el).addEventListener('input',function(){if(phase==='aim'&&turn==='me')placeStriker()});
 function draw(){
  cx.clearRect(0,0,S,S);
  cx.fillStyle='#e7c488';cx.fillRect(0,0,S,S);
  cx.strokeStyle='#6b3f1d';cx.lineWidth=F*2;cx.strokeRect(0,0,S,S);
  cx.strokeStyle='#8a5a2b';cx.lineWidth=1.5;cx.strokeRect(F+.5,F+.5,S-2*F-1,S-2*F-1);
  cx.fillStyle='#1b1209';POCKETS.forEach(function(p){cx.beginPath();cx.arc(p[0],p[1],PK,0,7);cx.fill()});
  cx.strokeStyle='#7a4a1f';cx.lineWidth=1.5;
  cx.beginPath();cx.arc(S/2,S/2,48,0,7);cx.stroke();cx.beginPath();cx.arc(S/2,S/2,6,0,7);cx.stroke();
  [64,S-64].forEach(function(y){cx.beginPath();cx.moveTo(64,y);cx.lineTo(S-64,y);cx.stroke();
   [64,S-64].forEach(function(x){cx.fillStyle='#d94a3a';cx.beginPath();cx.arc(x,y,8,0,7);cx.fill();cx.stroke()})});
  P.forEach(function(p){cx.fillStyle=p.t==='w'?'#f8fafc':p.t==='b'?'#1c2433':'#d94a3a';
   cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();cx.strokeStyle=p.t==='w'?'#7b8494':'#000';cx.lineWidth=1.5;cx.stroke();
   cx.beginPath();cx.arc(p.x,p.y,p.r*.55,0,7);cx.strokeStyle=p.t==='b'?'#556':'rgba(0,0,0,.25)';cx.stroke()});
  if(!st.gone){cx.fillStyle=css('--c3');cx.beginPath();cx.arc(st.x,st.y,st.r,0,7);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();
   cx.beginPath();cx.arc(st.x,st.y,st.r*.5,0,7);cx.stroke()}
  if(drag&&aim){var dx=st.x-aim.x,dy=st.y-aim.y,len=Math.hypot(dx,dy);
   if(len>4){var pw=Math.min(len,110)/110,ux=dx/len,uy=dy/len;
    cx.strokeStyle='rgba(15,23,42,.35)';cx.lineWidth=3;cx.beginPath();cx.moveTo(st.x,st.y);cx.lineTo(st.x-ux*Math.min(len,110),st.y-uy*Math.min(len,110));cx.stroke();
    cx.setLineDash([6,6]);cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(st.x,st.y);cx.lineTo(st.x+ux*(40+pw*160),st.y+uy*(40+pw*160));cx.stroke();cx.setLineDash([])}}}
 function loop(){
  if(phase==='moving'){stepPhys();if(!moving())resolve()}
  draw();raf=requestAnimationFrame(loop)}
 function segs(){el.querySelectorAll('#seg button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.l===lvl)})}
 el.querySelectorAll('#seg button').forEach(function(x){x.addEventListener('click',function(){lvl=x.dataset.l;store.set('carromLvl',lvl);segs()})});
 function reset(){clearTimeout(timer);setup();segs()}
 $('#go',el).addEventListener('click',reset);
 reset();raf=requestAnimationFrame(loop);
 return {restart:reset,destroy:function(){cancelAnimationFrame(raf);clearTimeout(timer)}}}

GAMES.carrom={name:'Carrom',tag:'Skill',color:'--c6',cat:'Board',width:480,
 blurb:'Flick the striker to pocket coins. You play white, the computer plays black. First to 8 points.',
 how:'Slide the <b>Striker position</b> bar, then <b>drag back</b> from the striker and release to shoot. Pull farther for more power. Pocket your own white coin for 1 point and shoot again. The red queen is worth 3. Pocketing an opponent coin gives them a point. Pocketing your striker is a foul and costs 1 point.',
 mount:carrom,
 best:function(){var w=store.get('carromWins',0);return w?w+(w===1?' match won':' matches won'):'No wins yet'},
 art:'<svg viewBox="0 0 96 96"><rect x="10" y="10" width="76" height="76" rx="8" fill="#e7c488" stroke="#fff" stroke-width="4"/><g fill="#1b1209"><circle cx="18" cy="18" r="8"/><circle cx="78" cy="18" r="8"/><circle cx="18" cy="78" r="8"/><circle cx="78" cy="78" r="8"/></g><circle cx="48" cy="48" r="9" fill="#d94a3a"/><circle cx="36" cy="40" r="6" fill="#f8fafc"/><circle cx="60" cy="56" r="6" fill="#1c2433"/><circle cx="42" cy="64" r="6" fill="#1c2433"/><circle cx="58" cy="34" r="6" fill="#f8fafc"/></svg>'};
})();
