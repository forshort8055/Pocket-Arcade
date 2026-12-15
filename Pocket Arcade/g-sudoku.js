/* Sudoku */
(function(){
function ok(g,i,v){var r=i/9|0,c=i%9,k;
 for(k=0;k<9;k++){if(g[r*9+k]===v&&r*9+k!==i)return false;if(g[k*9+c]===v&&k*9+c!==i)return false}
 var br=r-r%3,bc=c-c%3;
 for(var a=0;a<3;a++)for(var b=0;b<3;b++){var j=(br+a)*9+bc+b;if(j!==i&&g[j]===v)return false}
 return true}
function count(g,lim){var best=-1,bc=[],i,n;
 for(i=0;i<81;i++)if(!g[i]){var c=[];for(n=1;n<=9;n++)if(ok(g,i,n))c.push(n);
  if(!c.length)return 0;if(best<0||c.length<bc.length){best=i;bc=c;if(c.length===1)break}}
 if(best<0)return 1;
 var t=0;for(var k=0;k<bc.length&&t<lim;k++){g[best]=bc[k];t+=count(g,lim-t);g[best]=0}
 return t}
function fill(g){var i=g.indexOf(0);if(i<0)return true;
 var ns=shuffle([1,2,3,4,5,6,7,8,9]);
 for(var k=0;k<9;k++){var n=ns[k];if(ok(g,i,n)){g[i]=n;if(fill(g))return true;g[i]=0}}
 return false}
function make(clues){var sol=[],i;for(i=0;i<81;i++)sol.push(0);fill(sol);
 var p=sol.slice(),order=[];for(i=0;i<81;i++)order.push(i);shuffle(order);
 var left=81;
 for(var k=0;k<81&&left>clues;k++){var x=order[k],v=p[x];p[x]=0;if(count(p.slice(),2)===1)left--;else p[x]=v}
 return {puz:p,sol:sol}}

function sudoku(el){
 var LV={easy:40,medium:33,hard:27},diff=store.get('sudokuDiff','medium');
 if(!LV[diff])diff='medium';
 el.innerHTML=stats([['Time','tm','0:00'],['Mistakes','ms',0],['Best','bs','-']])+
  '<div class="bw"><div class="sd" id="sg" role="grid" aria-label="Sudoku board"></div><div class="overlay" id="ov" hidden><p id="ovt"></p><button class="btn" id="go" type="button">New puzzle</button></div></div>'+
  '<div class="pad" id="pad"></div>'+
  '<div class="row"><div class="seg" id="seg" role="group" aria-label="Difficulty"><button type="button" data-l="easy">Easy</button><button type="button" data-l="medium">Medium</button><button type="button" data-l="hard">Hard</button></div><button class="btn alt" id="hint" type="button">Hint</button></div>';
 var puz,sol,cur,sel=-1,mist=0,secs=0,timer=null,done=false,cells=[],pads=[],g=$('#sg',el),i;
 for(i=0;i<81;i++){var b=document.createElement('button');b.type='button';
  b.addEventListener('click',(function(n){return function(){sel=n;render()}})(i));g.appendChild(b);cells.push(b)}
 var pad=$('#pad',el);
 for(i=1;i<=10;i++){var pb=document.createElement('button');pb.type='button';
  if(i===10){pb.textContent='Erase';pb.className='er';pb.addEventListener('click',function(){place(0)})}
  else{pb.textContent=i;pb.setAttribute('aria-label','Place '+i);pb.addEventListener('click',(function(n){return function(){place(n)}})(i));pads.push(pb)}
  pad.appendChild(pb)}
 function bestKey(){return 'sudoku_'+diff}
 function showBest(){var b=store.get(bestKey(),0);$('#bs',el).textContent=b?fmtTime(b):'-'}
 function segs(){el.querySelectorAll('#seg button').forEach(function(x){x.setAttribute('aria-pressed',x.dataset.l===diff)})}
 function render(){
  var sv=sel>=0?cur[sel]:0,sr=sel>=0?(sel/9|0):-1,sc=sel>=0?sel%9:-1,n;
  for(var i=0;i<81;i++){var v=cur[i],r=i/9|0,c=i%9,cls=[];
   if(c===2||c===5)cls.push('cr');if(r===2||r===5)cls.push('rb');
   if(puz[i])cls.push('giv');
   if(sel>=0){if(i===sel)cls.push('sel');
    else if(r===sr||c===sc||((r/3|0)===(sr/3|0)&&(c/3|0)===(sc/3|0)))cls.push('peer');
    if(sv&&v===sv&&i!==sel)cls.push('same')}
   if(v&&v!==sol[i])cls.push('bad');
   cells[i].className='sc '+cls.join(' ');cells[i].textContent=v||'';
   cells[i].setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+(v?', '+v:', empty'))}
  for(n=1;n<=9;n++){var k=0;for(i=0;i<81;i++)if(cur[i]===n&&sol[i]===n)k++;pads[n-1].disabled=(k>=9)}
  $('#ms',el).textContent=mist}
 function win(){done=true;clearInterval(timer);
  var b=store.get(bestKey(),0),isBest=!b||secs<b;if(isBest){store.set(bestKey(),secs);showBest()}
  $('#ovt',el).innerHTML='Solved in '+fmtTime(secs)+'<small>'+(isBest?'New best time for '+diff+'.':'Mistakes: '+mist)+'</small>';
  $('#ov',el).hidden=false}
 function place(n){if(done||sel<0||puz[sel])return;
  if(n===0){cur[sel]=0}else{if(cur[sel]===n)return;cur[sel]=n;if(n!==sol[sel])mist++}
  render();
  for(var i=0;i<81;i++)if(cur[i]!==sol[i])return;
  win()}
 function hint(){if(done)return;
  var t=-1;if(sel>=0&&!puz[sel]&&cur[sel]!==sol[sel])t=sel;
  else for(var i=0;i<81;i++)if(cur[i]!==sol[i]){t=i;break}
  if(t<0)return;sel=t;cur[t]=sol[t];render();
  for(var j=0;j<81;j++)if(cur[j]!==sol[j])return;
  win()}
 function newGame(){var m=make(LV[diff]);puz=m.puz;sol=m.sol;cur=puz.slice();sel=-1;mist=0;secs=0;done=false;
  $('#ov',el).hidden=true;$('#tm',el).textContent='0:00';showBest();segs();render();
  clearInterval(timer);timer=setInterval(function(){if(!done){secs++;$('#tm',el).textContent=fmtTime(secs)}},1000)}
 function key(e){
  if(e.key>='1'&&e.key<='9'){place(+e.key);return}
  if(e.key==='0'||e.key==='Backspace'||e.key==='Delete'){e.preventDefault();place(0);return}
  var d=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9})[e.key];
  if(d){e.preventDefault();var s=sel<0?40:sel+d;if(s>=0&&s<81&&!((d===-1&&sel%9===0)||(d===1&&sel%9===8))){sel=s;render()}}}
 document.addEventListener('keydown',key);
 el.querySelectorAll('#seg button').forEach(function(x){x.addEventListener('click',function(){diff=x.dataset.l;store.set('sudokuDiff',diff);newGame()})});
 $('#hint',el).addEventListener('click',hint);
 $('#go',el).addEventListener('click',newGame);
 newGame();
 return {restart:newGame,destroy:function(){clearInterval(timer);document.removeEventListener('keydown',key)}}}

GAMES.sudoku={name:'Sudoku',tag:'Logic',color:'--c2',cat:'Puzzle',width:460,
 blurb:'Fill the grid so every row, column and 3x3 box holds 1 to 9. Three difficulty levels.',
 how:'Tap a cell, then a number. Use the <b>keyboard</b> too: digits to place, Backspace to clear, arrows to move. Numbers that break the solution turn <b>red</b>. Every puzzle has exactly one answer.',
 mount:sudoku,
 best:function(){var b=store.get('sudoku_medium',0);return b?'Best (medium) '+fmtTime(b):'No time yet'},
 art:'<svg viewBox="0 0 96 96"><rect x="10" y="10" width="76" height="76" rx="6" fill="none" stroke="#fff" stroke-width="4"/><path d="M35 10v76M61 10v76M10 35h76M10 61h76" stroke="#fff" stroke-width="3"/><g font-family="Sora,sans-serif" font-weight="700" font-size="20" fill="#fff" text-anchor="middle"><text x="22" y="30">5</text><text x="48" y="56">3</text><text x="74" y="82">9</text><text x="74" y="30">1</text><text x="22" y="82">7</text></g></svg>'};
})();
