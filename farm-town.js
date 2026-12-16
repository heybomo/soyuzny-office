// A room carries only the visible yard and the active character, never a save.
window.FarmTown=(()=>{
  'use strict';
  const builds=['mill','dairy','bakery','well','barn','workshop','plot'];
  const phases=['wild','tilled','seed','growing','ripe'],crops=['wheat','carrot','berry','pumpkin'];
  const valid=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
  const uid=()=>crypto.randomUUID().replace(/-/g,'');
  const label={mill:'мельницу',dairy:'сыроварню',bakery:'пекарню',plot:'грядку',well:'колодец',workshop:'мастерскую',barn:'хлев'};
  function project(farm){
    const hero=farm.heroes[farm.selected];
    const plots=farm.objects.filter(o=>o.type==='plot'||o.type==='plotSite').map(o=>
      o.type==='plotSite'?0:crops.indexOf(o.crop)*6+phases.indexOf(o.stage)+1);
    const state={hero:hero.id,x:+hero.x.toFixed(2),y:+hero.y.toFixed(2),work:!!hero.working,
      plots,builds:builds.map(k=>farm.buildings[k])};
    const eco=window.FarmEco?.project(farm);
    if(eco)state.eco={hp:Math.round(eco.hp),mask:eco.mask,weather:eco.weather,need:eco.need};
    return state;
  }
  // One reusable scene per neighbour. Reuse local pixel art without simulating
  // 19 inventories, production queues or pathfinders every frame.
  function yard(slot){
    const model=window.Farm.create();
    const hero=model.heroes[0],facilities={},plots=[];
    for(const o of model.objects){
      if(o.type==='plot'||o.type==='plotSite')plots.push(o);
      else if(builds.includes(o.type)||o.type==='site')facilities[o.build||o.type]=o;
    }
    const scene={slot,model,home:model.objects.find(o=>o.type==='house'),hero};
    scene.update=(data,isPlayer,now)=>{
      const {x,y,online}=data,prev=scene.data;
      if(prev&&isPlayer===scene.player){
        const index=data.builds.findIndex((v,i)=>v>prev.builds[i]);
        if(index!==-1){
          const type=builds[index];
          scene.finished={obj:type==='plot'?plots.find((o,i)=>!prev.plots[i]&&data.plots[i]):facilities[type],
            title:label[type],time:now};
        }
      }else scene.finished=null;
      scene.player=isPlayer;scene.data=data;scene.online=online;
      scene.name=isPlayer?'Игрок '+(slot+1):window.FarmBots.names[slot];
      scene.activity=!online?'Дома':isPlayer?(data.work?'Работает':'В игре'):data.activity;
      for(let i=0;i<6;i++){
        const key=builds[i],o=facilities[key];
        o.level=data.builds[i];o.type=o.level?key:'site';
      }
      for(const [i,o] of plots.entries()){
        const n=data.plots[i]-1;
        o.type=n<0?'plotSite':'plot';o.level=n<0?0:1;
        o.stage=n<0?'ready':phases[n%6]||'ripe';o.crop=n<0?undefined:crops[Math.floor(n/6)];
      }
      scene.site=data.site==='plot'?plots[6+data.builds[6]]:facilities[data.site];
      scene.progress=data.progress||0;
      const dx=x-hero.x,dy=y-hero.y;
      hero.x=x;hero.y=y;hero.id=data.hero;
      hero.moving=data.moving??(Math.abs(dx)+Math.abs(dy)>.002);
      hero.working=data.work;hero.task={code:data.task||'dig'};
      if(hero.moving||!isPlayer){hero.dx=data.dx??dx;hero.dy=data.dy??dy;}
      model.heroes.length=online?1:0;if(online)model.heroes[0]=hero;
    };
    return scene;
  }
  function create(getFarm,change,notify,onReceive){
    const localStart='tri-dvora.live.start';
    function read(k){try{return localStorage.getItem(k);}catch{return null;}}
    function save(k,v){try{localStorage.setItem(k,v);}catch{}}
    const room='';
    const start=Number(read(localStart))||Date.now();save(localStart,String(start));
    const scenes=Array.from({length:20},(_,i)=>yard(i));
    const designKey='tri-dvora.landscapes.v1';
    let solo=read(designKey),currentKey;
    if(!valid(solo)){solo=uid();save(designKey,solo);}
    function assignIslands(){
      // Only the solo landscape travels with the save. Room keys are private.
      const eco=getFarm().eco;
      if(eco){
        if(valid(eco.seed))solo=eco.seed;
        else eco.seed=solo;
      }
      const key=room||solo;
      if(key===currentKey)return;
      currentKey=key;
      window.FarmIslands.deal(key).forEach((style,i)=>{scenes[i].style=style;});
    }
    function shuffle(){
      if(room||town.busy)return;
      const before=scenes[town.slot].style.id;
      const eco=getFarm().eco;
      do{
        solo=uid();
        if(eco)eco.seed=solo;
        assignIslands();
      }while(scenes[town.slot].style.id===before);
      save(designKey,solo);change();
    }
    const town={scenes,slot:7,room,started:start,busy:false,error:'',count:0,builders:0,people:1,
      tick,shuffle,cue(){}};
    function tick(now){
      assignIslands();
      const seconds=Math.max(0,(Date.now()-town.started)/1000);
      let active=1,builders=0;
      for(const scene of scenes){
        const {slot}=scene;
        if(slot===town.slot)continue;
        scene.update(window.FarmBots.sample(slot,seconds),false,now);
        if(scene.online)active++;
        if(scene.site)builders++;
      }
      town.count=active;town.builders=builders;
    }
    tick(performance.now());
    return town;
  }
  return {create,project,yard};
})();
