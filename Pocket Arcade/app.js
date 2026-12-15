/* Pocket Arcade app: hub, login and routing. Loaded last. */
(function(){
var hub=$('#hub'),play=$('#play'),lg=$('#login'),cur=null,filter='All',query='';
function cat(k){return GAMES[k].cat||CAT[k]||'Arcade'}
function chips(){var box=$('#chips');box.innerHTML='';
 FILTERS.forEach(function(f){var b=document.createElement('button');b.type='button';b.className='chip';b.textContent=f;
  b.setAttribute('aria-pressed',f===filter);b.addEventListener('click',function(){filter=f;chips();cards()});box.appendChild(b)})}
function cards(){
 var keys=ORDER.filter(function(k){var g=GAMES[k];if(!g)return false;
  if(filter!=='All'&&cat(k)!==filter)return false;
  return !query||(g.name+' '+g.blurb+' '+cat(k)).toLowerCase().indexOf(query)>-1});
 $('#cards').innerHTML=keys.map(function(k){var g=GAMES[k];
  return '<a class="gcard" href="#'+k+'"><div class="gart" style="background:var('+g.color+')">'+g.art+'</div>'+
   '<div class="gbody"><span class="pill">'+cat(k)+'</span><h3>'+g.name+'</h3><p>'+g.blurb+'</p>'+
   '<div class="gmeta"><span class="best">'+g.best()+'</span><span class="go">Play <b aria-hidden="true">&rarr;</b></span></div></div></a>'}).join('')||
  '<p class="empty">No games match your search. Try a different word or choose All.</p>';
 $('#count').textContent=keys.length+(keys.length===1?' game':' games')}
function who(){$('#who').hidden=!player;
 var n=player==='guest'?'Guest':(player||'');$('#whoname').textContent=n;$('#av').textContent=n.charAt(0).toUpperCase()}
function players(){return gstore.get('players',[])}
function signIn(n){player=n;gstore.set('player',n);location.hash=''}
function loginView(){var l=players(),box=$('#plist');box.innerHTML='';
 if(l.length){var h=document.createElement('p');h.className='note';h.textContent='Returning players on this device';box.appendChild(h);
  l.forEach(function(n){var b=document.createElement('button');b.type='button';b.className='btn alt';b.textContent=n;b.addEventListener('click',function(){signIn(n)});box.appendChild(b)})}
 $('#lerr').textContent='';$('#uname').value='';$('#uname').focus()}
$('#lf').addEventListener('submit',function(e){e.preventDefault();
 var n=$('#uname').value.replace(/\s+/g,' ').trim();
 if(!/^[\p{L}\p{N} _-]{2,20}$/u.test(n)||n.toLowerCase()==='guest'){$('#lerr').textContent='Use 2 to 20 letters, numbers, spaces, - or _. The name "guest" is reserved.';return}
 var l=players(),f=l.filter(function(x){return x.toLowerCase()===n.toLowerCase()})[0];
 if(f)n=f;else{l.push(n);gstore.set('players',l)}
 signIn(n)});
$('#guest').addEventListener('click',function(){signIn('guest')});
$('#q').addEventListener('input',function(e){query=e.target.value.trim().toLowerCase();cards()});
function route(){
 var k=location.hash.slice(1);
 if(cur){cur.destroy();cur=null}
 who();
 if(k==='login'||!player){
  if(k!=='login'){location.hash='login';return}
  hub.hidden=true;play.hidden=true;lg.hidden=false;document.title='Sign in | Pocket Arcade';loginView();return}
 lg.hidden=true;
 if(GAMES[k]){var g=GAMES[k];hub.hidden=true;play.hidden=false;
  $('#crumb').textContent=cat(k);
  $('#ptitle').textContent=g.name;
  $('#pdot').style.background='var('+g.color+')';
  $('#stage').style.maxWidth=(g.width||440)+'px';$('#how').style.maxWidth=(g.width||440)+'px';
  $('#how').innerHTML=g.how;document.title=g.name+' | Pocket Arcade';
  cur=g.mount($('#stage'));window.scrollTo(0,0)}
 else{play.hidden=true;hub.hidden=false;document.title='Pocket Arcade';cards()}}
$('#restart').addEventListener('click',function(){if(cur)cur.restart()});
window.addEventListener('hashchange',route);
chips();route();
})();
