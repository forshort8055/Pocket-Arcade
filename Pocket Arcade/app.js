/* Pocket Arcade app: hub, authentication and routing. Loaded last. */
(function(){
var hub=$('#hub'),play=$('#play'),lg=$('#login'),cur=null,filter='All',query='',authMode='signup';
var authClient=window.supabaseClient;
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
function signIn(n){player=n;gstore.set('player',n);location.hash=''}
function showAuthMessage(message){$('#lerr').textContent=message||''}
function setAuthMode(mode){
 authMode=mode;var signup=mode==='signup';
 $('#auth-title').textContent=signup?'Create your account':'Welcome back';
 $('#auth-description').textContent=signup?'Choose a player name and create your account.':'Sign in to continue playing with your account.';
 $('#username-wrap').hidden=!signup;
 $('#uname').required=signup;
 $('#password').autocomplete=signup?'new-password':'current-password';
 $('#auth-submit').textContent=signup?'Create account':'Sign in';
 $('#auth-toggle').textContent=signup?'Already have an account? Sign in':'New here? Create an account';
 showAuthMessage('');
}
function route(){
 var k=location.hash.slice(1);
 if(cur){cur.destroy();cur=null}
 who();
 if(k==='login'||!player){
  if(k!=='login'){location.hash='login';return}
  hub.hidden=true;play.hidden=true;lg.hidden=false;document.title='Sign in | Pocket Arcade';return}
 lg.hidden=true;
 if(GAMES[k]){var g=GAMES[k];hub.hidden=true;play.hidden=false;
  $('#crumb').textContent=cat(k);
  $('#ptitle').textContent=g.name;
  $('#pdot').style.background='var('+g.color+')';
  $('#stage').style.maxWidth=(g.width||440)+'px';$('#how').style.maxWidth=(g.width||440)+'px';
  $('#how').innerHTML=g.how;document.title=g.name+' | Pocket Arcade';
  cur=g.mount($('#stage'));window.scrollTo(0,0)}
 else{play.hidden=true;hub.hidden=false;document.title='Pocket Arcade';cards()}}
$('#lf').addEventListener('submit',async function(e){
 e.preventDefault();showAuthMessage('');
 if(!authClient){showAuthMessage('Connection is not ready. Refresh the page and try again.');return}
 var email=$('#email').value.trim(),password=$('#password').value;
 var username=$('#uname').value.replace(/\s+/g,' ').trim();
 if(authMode==='signup'&&!/^[\p{L}\p{N} _-]{2,20}$/u.test(username)){showAuthMessage('Player name must be 2–20 characters: letters, numbers, spaces, - or _.');return}
 if(password.length<8){showAuthMessage('Password must be at least 8 characters.');return}
 var submit=$('#auth-submit');submit.disabled=true;submit.textContent=authMode==='signup'?'Creating account…':'Signing in…';
 try{
  if(authMode==='signup'){
   var result=await authClient.auth.signUp({email:email,password:password,options:{data:{username:username}}});
   if(result.error)throw result.error;
   if(result.data.session){
    signIn(username);
   }else{
    showAuthMessage('Account created. Check your email for a confirmation link, then return here and sign in.');
    setAuthMode('login');
   }
  }else{
   var result=await authClient.auth.signInWithPassword({email:email,password:password});
   if(result.error)throw result.error;
   var user=result.data.user;
   var profile=await authClient.from('profiles').select('username').eq('id',user.id).maybeSingle();
   if(profile.error)throw profile.error;
   var name=(profile.data&&profile.data.username)||user.user_metadata.username||(email.split('@')[0].slice(0,20)||'Player');
   signIn(name);
  }
 }catch(err){showAuthMessage(err.message||'Unable to authenticate. Please try again.')}
 finally{submit.disabled=false;submit.textContent=authMode==='signup'?'Create account':'Sign in'}
});
$('#auth-toggle').addEventListener('click',function(){setAuthMode(authMode==='signup'?'login':'signup')});
$('#guest').addEventListener('click',function(){signIn('guest')});
$('#signout').addEventListener('click',async function(){
 if(authClient){var result=await authClient.auth.signOut();if(result.error){showAuthMessage(result.error.message);return}}
 player=null;gstore.set('player',null);location.hash='login';route();
});
$('#q').addEventListener('input',function(e){query=e.target.value.trim().toLowerCase();cards()});
$('#restart').addEventListener('click',function(){if(cur)cur.restart()});
window.addEventListener('hashchange',route);
if(authClient){
 authClient.auth.onAuthStateChange(function(event,session){
  if(event==='SIGNED_OUT'){player=null;gstore.set('player',null);if(location.hash!=='#login')location.hash='login'}
 });
 authClient.auth.getSession().then(async function(res){
  if(res.error){route();return}
  var session=res.data.session;
  if(session){
   var user=session.user;
   var profile=await authClient.from('profiles').select('username').eq('id',user.id).maybeSingle();
   var name=(profile.data&&profile.data.username)||user.user_metadata.username||(user.email||'Player').split('@')[0].slice(0,20);
   signIn(name);
  }else{player=null;gstore.set('player',null);route()}
 }).catch(route);
}else{route();showAuthMessage('Supabase connection is missing. Check supabase-config.js.')}
chips();setAuthMode('signup');
})();
