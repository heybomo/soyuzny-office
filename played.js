// Store only the public game id on this device. No account data or invitation URLs.
(()=>{
  'use strict';
  const id=document.currentScript.dataset.game;
  const params=new URLSearchParams(location.search);
  if(!id||self!==top||params.get('save')==='0'||params.has('embed')||params.has('tg')||params.has('iris'))return;
  function track(){
    try{
      const k='soyuz.games.recent.v1';
      const ids=JSON.parse(localStorage.getItem(k)||'[]');
      const list=Array.isArray(ids)?ids.filter(v=>typeof v==='string'&&v!==id):[];
      localStorage.setItem(k,JSON.stringify([id,...list].slice(0,6)));
    }catch{}
  }
  track();
  addEventListener('pageshow',e=>{if(e.persisted)track();});
})();
