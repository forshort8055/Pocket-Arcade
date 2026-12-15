/* Cloud score sync for signed-in Pocket Arcade players. */
(function(){
  window.savePocketArcadeScore = async function(gameId, score){
    try{
      var client=window.supabaseClient;
      if(!client || !Number.isFinite(Number(score)) || Number(score)<0) return;
      var sessionResult=await client.auth.getSession();
      if(sessionResult.error || !sessionResult.data.session) return;
      var user=sessionResult.data.session.user;
      var result=await client.from('game_scores').insert({
        user_id:user.id,
        game_id:gameId,
        score:Math.floor(Number(score))
      });
      if(result.error) throw result.error;
    }catch(error){
      console.error('Pocket Arcade score sync failed:',error.message||error);
    }
  };
})();
