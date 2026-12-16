/* Classic games: Snake, Memory Match, Tic-Tac-Toe, 2048 */
(function(){
/* ---------- Snake ---------- */
function snake(el){
 el.innerHTML=stats([['Score','sc',0],['Best','bs',store.get('snake',0)]])+
  '<div class="bw"><canvas id="cv" width="360" height="360" aria-label="Snake board"></canvas><div class="overlay" id="ov"><p id="ovt">Snake</p><button class="btn" id="go" type="button">Start</button></div></div>'+
  '<div class="dpad"><button class="u" data-d="up" aria-label="Up">&uarr;</button><button class="l" data-d="left" aria-label="Left">&larr;</button><button class="d" data-d="down" aria-label="Down">&darr;</button><button class="r" data-d="right" aria-label="Right">&rarr;</button></div>';
 var N=18,C=20,cv=$('#cv',el),cx=cv.getContext('2d'),S,dir,q,food,score,timer,alive=false,best=store.get('snake',0);
 var V={left:{x:-1,y:0},right:{x:1,y:0},up:{x:0,y:-1},down:{x:0,y:1}};
 function place(){do{food={x:Math.random()*N|0,y:Math.random()*N|0}}while(S.some(function(p){return p.x===food.x&&p.y===food.y}))}
 function reset(){S=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];dir=V.right;q=[];score=0;$('#sc',el).textContent=0;place();draw()}
 function draw(){
  cx.fillStyle=css('--board');cx.fillRect(0,0,360,360);
  cx.fillStyle=css('--line');
  for(var i=0;i<N;i++)for(var j=0;j<N;j++)if((i+j)%2===0)cx.fillRect(i*C,j*C,C,C);
  cx.fillStyle=css('--c2');cx.beginPath();cx.arc(food.x*C+C/2,food.y*C+C/2,C/2-3,0,7);cx.fill();
  S.forEach(function(p,i){cx.fillStyle=i===0?css('--ink'):css('--c3');cx.fillRect(p.x*C+1,p.y*C+1,C-2,C-2)})}
 function end(){alive=false;clearTimeout(timer);
  if(window.savePocketArcadeScore)window.savePocketArcadeScore('snake',score);
  if(score>best){best=score;store.set('snake',best);$('#bs',el).textContent=best}
  $('#ovt',el).innerHTML='Game over<small>Score '+score+'</small>';$('#go',el).textContent='Play again';$('#ov',el).hidden=false}
 function tick(){
  if(q.length)dir=q.shift();
  var h={x:S[0].x+dir.x,y:S[0].y+dir.y};
  if(h.x<0||h.y<0||h.x>=N||h.y>=N||S.some(function(p,i){return i<S.length-1&&p.x===h.x&&p.y===h.y}))return end();
  S.unshift(h);
  if(h.x===food.x&&h.y===food.y){score++;$('#sc',el).textContent=score;place()}else S.pop();
  draw();timer=setTimeout(tick,Math.max(60,120-score*2.5))}
 function start(){reset();alive=true;$('#ov',el).hidden=true;clearTimeout(timer);timer=setTimeout(tick,120)}
 function turn(d){
  if(!alive){start()}
  var last=q.length?q[q.length-1]:dir,n=V[d];
  if(n.x+last.x===0&&n.y+last.y===0)return;
  if(q.length<3)q.push(n)}
 function key(e){var d=KEYS[e.key];if(d){e.preventDefault();turn(d)}}
 document.addEventListener('keydown',key);
 swipe(cv,turn);
 el.querySelectorAll('.dpad button').forEach(function(b){b.addEventListener('click',function(){turn(b.dataset.d)})});
 $('#go',el).addEventListener('click',start);
 reset();
 return {restart:start,destroy:function(){clearTimeout(timer);document.removeEventListener('keydown',key)}}}

/* ---------- Memory Match ---------- */
function memory(el){
 var SYM=[['●','#e5383b'],['■','#2b59ff'],['▲','#0d7f63'],['◆','#d99a00'],['★','#e5383b'],['✚','#2b59ff'],['♥','#7b5cff'],['☾','#0d7f63']];
 var best=store.get('memory',0);
 el.innerHTML=stats([['Moves','mv',0],['Pairs','pr','0/8'],['Best','bs',best||'-']])+'<div class="bw"><div class="mem" id="mg"></div><div class="overlay" id="ov" hidden><p id="ovt"></p><button class="btn" id="go" type="button">Play again</button></div></div>';
 var deck,open,moves,pairs,lock;
 function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.random()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a}
 function reset(){deck=shuffle(SYM.concat(SYM).map(function(s,i){return {s:s,i:i}}));open=[];moves=0;pairs=0;lock=false;
  $('#mv',el).textContent=0;$('#pr',el).textContent='0/8';$('#ov',el).hidden=true;
  var g=$('#mg',el);g.innerHTML='';
  deck.forEach(function(c,n){var b=document.createElement('button');b.type='button';b.className='mc';b.setAttribute('aria-label','Card '+(n+1)+', face down');
   b.style.setProperty('--sc',c.s[1]);b.textContent=c.s[0];b.addEventListener('click',function(){flip(n,b)});g.appendChild(b);c.el=b})}
 function flip(n,b){
  if(lock||b.classList.contains('open')||b.classList.contains('done'))return;
  b.classList.add('open');b.setAttribute('aria-label','Card '+(n+1)+', '+deck[n].s[0]);open.push(n);
  if(open.length<2)return;
  moves++;$('#mv',el).textContent=moves;
  var a=deck[open[0]],c=deck[open[1]];
  if(a.s[0]===c.s[0]){a.el.className=c.el.className='mc done';pairs++;open=[];$('#pr',el).textContent=pairs+'/8';
   if(pairs===8){if(!best||moves<best){best=moves;store.set('memory',best);$('#bs',el).textContent=best}
    setTimeout(function(){$('#ovt',el).innerHTML='Cleared in '+moves+' moves<small>Fewer moves is better</small>';$('#ov',el).hidden=false},400)}}
  else{lock=true;setTimeout(function(){a.el.classList.remove('open');c.el.classList.remove('open');
   a.el.setAttribute('aria-label','Card face down');c.el.setAttribute('aria-label','Card face down');open=[];lock=false},800)}}
 $('#go',el).addEventListener('click',reset);
 reset();
 return {restart:reset,destroy:function(){}}}

/* ---------- Tic-Tac-Toe ---------- */
function ttt(el){
 var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 var rec=store.get('ttt',{w:0,l:0,d:0}),hard=store.get('tttHard',true),b,over,starter=0,timer;
 el.innerHTML=stats([['You (X)','w',rec.w],['Draws','d',rec.d],['Computer (O)','l',rec.l]])+
  '<div class="bw"><div class="ttt" id="tg"></div></div><p class="msg" id="msg" aria-live="polite"></p>'+
  '<div class="row"><div class="seg" role="group" aria-label="Difficulty"><button type="button" id="ez">Easy</button><button type="button" id="hd">Hard</button></div></div>';
 function win(p){for(var i=0;i<8;i++){var l=L[i];if(p[l[0]]&&p[l[0]]===p[l[1]]&&p[l[0]]===p[l[2]])return l}return null}
 function mm(p,t){var w=win(p);if(w)return p[w[0]]==='O'?10:-10;if(p.every(Boolean))return 0;
  var best=t==='O'?-99:99;
  for(var i=0;i<9;i++)if(!p[i]){p[i]=t;var s=mm(p,t==='O'?'X':'O');p[i]=null;
   if(t==='O'?s>best:s<best)best=s}
  return best>0?best-1:best<0?best+1:0}
 function pick(){var free=[],i;for(i=0;i<9;i++)if(!b[i])free.push(i);
  if(!hard&&Math.random()<.55)return free[Math.random()*free.length|0];
  var bs=-99,bm=[];
  free.forEach(function(m){b[m]='O';var s=mm(b,'X');b[m]=null;if(s>bs){bs=s;bm=[m]}else if(s===bs)bm.push(m)});
  return bm[Math.random()*bm.length|0]}
 function render(w){var g=$('#tg',el);g.innerHTML='';
  b.forEach(function(v,i){var c=document.createElement('button');c.type='button';c.className='tc'+(v?' '+v.toLowerCase():'')+(w&&w.indexOf(i)>-1?' win':'');
   c.textContent=v||'';c.disabled=!!v||over;c.setAttribute('aria-label','Square '+(i+1)+(v?', '+v:', empty'));
   c.addEventListener('click',function(){human(i)});g.appendChild(c)})}
 function finish(){var w=win(b),m=$('#msg',el);over=true;
  if(w){if(b[w[0]]==='X'){rec.w++;m.textContent='You win.'}else{rec.l++;m.textContent='Computer wins.'}}
  else{rec.d++;m.textContent='Draw.'}
  store.set('ttt',rec);$('#w',el).textContent=rec.w;$('#d',el).textContent=rec.d;$('#l',el).textContent=rec.l;render(w)}
 function human(i){if(over||b[i])return;b[i]='X';
  if(win(b)||b.every(Boolean)){return finish()}
  render();timer=setTimeout(function(){b[pick()]='O';if(win(b)||b.every(Boolean))finish();else{render();$('#msg',el).textContent='Your move.'}},300)}
 function reset(){clearTimeout(timer);b=Array(9).fill(null);over=false;$('#msg',el).textContent='Your move.';
  if(starter%2===1){b[pick()]='O';$('#msg',el).textContent='Computer opened. Your move.'}
  starter++;render()}
 function seg(){$('#ez',el).setAttribute('aria-pressed',!hard);$('#hd',el).setAttribute('aria-pressed',hard)}
 $('#ez',el).addEventListener('click',function(){hard=false;store.set('tttHard',false);seg()});
 $('#hd',el).addEventListener('click',function(){hard=true;store.set('tttHard',true);seg()});
 seg();reset();
 return {restart:reset,destroy:function(){clearTimeout(timer)}}}

/* ---------- 2048 ---------- */
function g2048(el){
 var best=store.get('g2048',0);
 el.innerHTML=stats([['Score','sc',0],['Best','bs',best]])+'<div class="bw"><div class="g48" id="gd"></div><div class="overlay" id="ov" hidden><p id="ovt"></p><button class="btn" id="go" type="button">New game</button></div></div><p class="msg" id="msg" aria-live="polite"></p>';
 var g,score,won,fresh;
 function empty(){var e=[];for(var r=0;r<4;r++)for(var c=0;c<4;c++)if(!g[r][c])e.push([r,c]);return e}
 function spawn(){var e=empty();if(!e.length)return;var p=e[Math.random()*e.length|0];g[p[0]][p[1]]=Math.random()<.9?2:4;fresh=p[0]*4+p[1]}
 function pos(d,i,j){return d==='left'?[i,j]:d==='right'?[i,3-j]:d==='up'?[j,i]:[3-j,i]}
 function slide(a){var v=a.filter(Boolean),s=0;for(var i=0;i<v.length-1;i++)if(v[i]===v[i+1]){v[i]*=2;s+=v[i];v.splice(i+1,1)}
  while(v.length<4)v.push(0);return [v,s]}
 function move(d){var moved=false;
  for(var i=0;i<4;i++){var line=[0,1,2,3].map(function(j){var p=pos(d,i,j);return g[p[0]][p[1]]}),res=slide(line);
   for(var j=0;j<4;j++){var p=pos(d,i,j);if(g[p[0]][p[1]]!==res[0][j])moved=true;g[p[0]][p[1]]=res[0][j]}
   score+=res[1]}
  return moved}
 function stuck(){if(empty().length)return false;
  for(var r=0;r<4;r++)for(var c=0;c<4;c++){if(c<3&&g[r][c]===g[r][c+1])return false;if(r<3&&g[r][c]===g[r+1][c])return false}return true}
 function render(){var d=$('#gd',el);d.innerHTML='';
  for(var i=0;i<16;i++){var v=g[i>>2][i&3],t=document.createElement('div');t.className='t'+(v>2048?' big':'')+(i===fresh?' pop':'');
   if(v){t.dataset.v=v;t.textContent=v}d.appendChild(t)}
  $('#sc',el).textContent=score;
  if(score>best){best=score;store.set('g2048',best);$('#bs',el).textContent=best}}
 function act(d){if(!d||!$('#ov',el).hidden)return;
  if(!move(d))return;
  fresh=-1;spawn();render();
  var m=$('#msg',el);m.textContent='';
  if(!won&&g.some(function(r){return r.indexOf(2048)>-1})){won=true;m.textContent='You made 2048. Keep going for a higher score.'}
  if(stuck()){$('#ovt',el).innerHTML='No moves left<small>Final score '+score+'</small>';$('#ov',el).hidden=false;
   if(window.savePocketArcadeScore)window.savePocketArcadeScore('2048',score)}}
 function reset(){g=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];score=0;won=false;fresh=-1;spawn();spawn();$('#ov',el).hidden=true;$('#msg',el).textContent='Combine matching tiles.';render()}
 function key(e){var d=KEYS[e.key];if(d){e.preventDefault();act(d)}}
 document.addEventListener('keydown',key);
 swipe($('#gd',el),act);
 $('#go',el).addEventListener('click',reset);
 reset();
 return {restart:reset,destroy:function(){document.removeEventListener('keydown',key)}}}

/* ---------- Registry and routing ---------- */
Object.assign(GAMES,{
 snake:{name:'Snake',tag:'Reflex',color:'--c1',blurb:'Eat, grow, and stay off the walls and your own tail.',
  how:'<b>Arrow keys</b> or <b>WASD</b> to steer, or swipe on the board. The snake speeds up with each food. Your first key press starts the run.',mount:snake,
  best:function(){var b=store.get('snake',0);return b?'Best '+b:'No score yet'},
  art:'<svg viewBox="0 0 96 96"><path d="M12 72h40V40h32" fill="none" stroke="#131a2e" stroke-width="14" stroke-linejoin="round"/><circle cx="84" cy="40" r="9" fill="#e5383b" stroke="#131a2e" stroke-width="3"/></svg>'},
 memory:{name:'Memory Match',tag:'Focus',color:'--c2',blurb:'Flip cards and find all eight pairs in as few moves as you can.',
  how:'Click two cards to flip them. Matching cards stay up. Clear the board in the <b>fewest moves</b> to set a new best.',mount:memory,
  best:function(){var b=store.get('memory',0);return b?'Best '+b+' moves':'No score yet'},
  art:'<svg viewBox="0 0 96 96"><rect x="8" y="14" width="38" height="52" rx="5" fill="#2b59ff" stroke="#fff" stroke-width="3" transform="rotate(-8 27 40)"/><rect x="48" y="26" width="38" height="52" rx="5" fill="#ffc300" stroke="#fff" stroke-width="3" transform="rotate(8 67 52)"/><circle cx="67" cy="52" r="10" fill="#e5383b"/></svg>'},
 tictactoe:{name:'Tic-Tac-Toe',tag:'Strategy',color:'--c3',blurb:'Three in a row against the computer. Easy is beatable, Hard is not.',
  how:'You are <b>X</b>. Tap a square to place your mark. The first move alternates each round. Switch difficulty any time; it applies to the next computer move.',mount:ttt,
  best:function(){var r=store.get('ttt',{w:0,l:0,d:0});return r.w+r.l+r.d?'W '+r.w+' / D '+r.d+' / L '+r.l:'No games yet'},
  art:'<svg viewBox="0 0 96 96"><path d="M34 10v76M62 10v76M10 34h76M10 62h76" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M14 14l16 16M30 14L14 30" stroke="#ffc300" stroke-width="6" stroke-linecap="round"/><circle cx="48" cy="48" r="9" fill="none" stroke="#fff" stroke-width="6"/></svg>'},
 '2048':{name:'2048',tag:'Puzzle',color:'--c4',blurb:'Slide tiles, merge matching numbers, and chase the 2048 tile.',
  how:'<b>Arrow keys</b> or <b>WASD</b>, or swipe, to slide every tile. Two equal tiles that collide merge into one. The game ends when no move is left.',mount:g2048,
  best:function(){var b=store.get('g2048',0);return b?'Best '+b:'No score yet'},
  art:'<svg viewBox="0 0 96 96"><rect x="6" y="14" width="40" height="32" rx="4" fill="#ffc300" stroke="#fff" stroke-width="3"/><rect x="50" y="14" width="40" height="32" rx="4" fill="#ff6b35" stroke="#fff" stroke-width="3"/><rect x="6" y="50" width="40" height="32" rx="4" fill="#fff" stroke="#fff" stroke-width="3"/><rect x="50" y="50" width="40" height="32" rx="4" fill="#131a2e" stroke="#fff" stroke-width="3"/><text x="26" y="38" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="16" fill="#131a2e">8</text><text x="70" y="38" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="16" fill="#fff">32</text><text x="70" y="74" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="800" font-size="12" fill="#ffc300">128</text></svg>'}
});
})();
