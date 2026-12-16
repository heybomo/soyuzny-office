// The same rules validate private saves in the Worker and drive the browser.
// Biome indexes correspond to FarmIslands.themes, never to players or seats.
window.FarmEco=(()=>{
  'use strict';
  const raw={
    herb:['Травы',6],honey:['Мёд',8],fish:['Рыба',7],flax:['Лён',6],resin:['Смола',7],
    clay:['Глина',5],ore:['Руда',8],salt:['Соль',6],gem:['Самоцветы',10]
  };
  const products={
    plank:['Доски',16,'shop',{wood:2},7],
    brick:['Кирпич',16,'kiln',{clay:2},8],
    iron:['Железо',24,'kiln',{ore:2},11],
    cloth:['Холст',18,'loom',{flax:2},8],
    tonic:['Настой',22,'pharmacy',{herb:1,honey:1},8],
    ration:['Паёк',21,'lodge',{fish:1,salt:1},9],
    kit:['Аптечка',56,'pharmacy',{tonic:1,cloth:1},12],
    tools:['Инструменты',58,'shop',{iron:1,plank:1},13],
    jewel:['Украшение',62,'loom',{gem:2,resin:1,cloth:1},14]
  };
  const goods={},prices={},recipes={};
  for(const [key,[title,price,b,need,seconds]] of Object.entries({...raw,...products})){
    goods[key]=title;prices[key]=price;
    if(b)recipes[key]={title,building:b,need,seconds};
  }
  const risks={
    flood:{name:'Паводок',guard:'dam',effect:'После разлива на минуту растёт урожайность грядок.'},
    fire:{name:'Пожар',guard:'tower',effect:'Без защиты промысел встанет на 30 секунд.'},
    storm:{name:'Буря',guard:'shelter',effect:'Без защиты рудник встанет на 30 секунд.'}
  };
  // Two wild resources, one mineral. The first is twice as abundant.
  const biomes=[
    ['Фруктовые сады','honey flax clay','fire'],
    ['Вишнёвая долина','honey flax gem','storm'],
    ['Тёплое мелководье','fish herb salt','flood'],
    ['Душистые холмы','herb honey ore','fire'],
    ['Лиственный лес','resin honey clay','fire'],
    ['Северная отмель','fish resin salt','storm'],
    ['Тропические воды','fish honey gem','flood'],
    ['Сумеречный лес','herb resin gem','storm'],
    ['Влажные заросли','flax resin clay','flood'],
    ['Лесная опушка','herb honey clay','fire'],
    ['Ледник','fish resin ore','storm'],
    ['Глинистый берег','fish flax clay','flood'],
    ['Хвойная тайга','resin herb ore','fire'],
    ['Кленовый лес','resin honey gem','storm'],
    ['Рудные холмы','resin flax ore','storm'],
    ['Мшистое болото','herb resin clay','flood'],
    ['Чернозёмная степь','flax honey ore','fire'],
    ['Горные луга','flax herb gem','storm'],
    ['Морское побережье','fish flax salt','flood'],
    ['Пойменный луг','herb flax salt','flood']
  ].map(([label,list,risk])=>({label,raw:list.split(' '),risk}));
  const site=(title,id,cost,detail)=>({title,id,cost,detail});
  const buildings={
    lodge:site('Промысловый двор','tree-11-5',{coins:20,wood:2,stone:1},'Собирает два местных ресурса. Здесь же готовят пайки.'),
    mine:site('Рудник','rock-8-12',{coins:25,wood:1,stone:1},'Добывает минерал своего острова.'),
    shop:site('Лесопилка','tree-1-9',{coins:24,wood:3,stone:1},'Из дерева делает доски, из досок и железа — инструменты.'),
    kiln:site('Печь','rock-1-6',{coins:28,wood:2,stone:3},'Обжигает глину и плавит руду.'),
    loom:site('Ткацкая','tree-3-13',{coins:24,wood:3,stone:1},'Из льна делает холст. Вышивает его самоцветами.'),
    pharmacy:site('Аптека','tree-10-13',{coins:28,wood:2,stone:2},'Варит настои и собирает аптечки для всего архипелага.'),
    hospital:site('Больница','tree-7-13',{coins:45,plank:1,brick:1,cloth:1},'Возвращает 2 здоровья каждые 10 с. Усиливает лечение на 10.'),
    dam:site('Дамба','rock-12-1',{coins:35,brick:2,plank:1},'Полностью защищает от паводков.'),
    tower:site('Пожарная каланча','tree-7-0',{coins:35,plank:1,iron:1},'Предотвращает пожары и остановку промысла.'),
    shelter:site('Укрытие','tree-1-1',{coins:35,plank:1,cloth:1,stone:3},'Защищает от бурь и остановки рудника.')
  };
  const keys=Object.keys(buildings),lots=new Map(keys.map(k=>[buildings[k].id,k]));
  const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  function built(s,k){return own(buildings,k)&&!!(s.eco.mask&(1<<keys.indexOf(k)));}
  function facility(s,o){
    const k=lots.get(o.id);
    return k&&s.eco&&built(s,k)?k:null;
  }
  const loc=(s,k)=>s.objects.find(o=>o.id===buildings[k]?.id);
  function create(){
    return {seed:'',biome:0,mask:0,hp:100,need:'',weather:'',duration:0,next:180,season:0,
      mine:0,lodge:0,regen:0,halt:0,stopped:'',fertile:0,boost:0,
      last:'',guarded:false,deliveries:0,rescues:0,helped:{},assisted:false};
  }
  const token=k=>typeof k==='string'&&/^[a-f0-9]{32}$/.test(k);
  function restore(saved,check){
    const e=create();
    if(saved===undefined)return e;
    check(saved&&typeof saved==='object');
    for(const [key,max] of Object.entries({hp:100,mask:1023,biome:19,season:1e9,deliveries:1e9,rescues:1e9})){
      const n=saved[key];check(Number.isInteger(n)&&n>=0&&n<=max);e[key]=n;
    }
    check(e.hp>0&&(e.hp===100?saved.need==='':token(saved.need)));
    check(saved.seed===''||token(saved.seed));
    e.seed=saved.seed;e.need=saved.need;
    for(const [key,max] of Object.entries({duration:8,next:240,lodge:20,mine:20,regen:10,halt:30,fertile:60,boost:120})){
      const n=saved[key];check(Number.isFinite(n)&&n>=0&&n<=max);e[key]=n;
    }
    for(const k of ['last','weather']){
      check(saved[k]===''||own(risks,saved[k]));e[k]=saved[k];
    }
    check(['','mine','lodge'].includes(saved.stopped));
    e.stopped=saved.stopped;e.guarded=saved.guarded===true;e.assisted=saved.assisted===true;
    for(let i=0;i<20;i++){
      const n=saved.helped?.[i];
      if(n!==undefined){check(Number.isInteger(n)&&n>=0&&n<=e.season);e.helped[i]=n;}
    }
    return e;
  }
  function setBiome(s,id){
    if(!Number.isInteger(id)||!biomes[id]||s.eco.biome===id)return;
    s.eco.biome=id;
  }
  const pace=s=>s.eco.hp<=70?0.75:1;
  function project(s){
    const {hp,mask,weather,need}=s.eco;
    return {hp,mask,weather,need};
  }
  function say(s,msg,ok=true){s.message=msg;return ok;}
  const can=(s,cost)=>Object.keys(cost).every(k=>(k==='coins'?s.coins:s.stock[k])>=cost[k]);
  function pay(s,cost){
    if(s.status!=='playing'||!can(s,cost))return say(s,'Не хватает запасов.',false);
    for(const [k,n] of Object.entries(cost))if(k==='coins')s.coins-=n;else s.stock[k]-=n;
    return true;
  }
  function fx(s,k,text,type='build'){
    const o=loc(s,k)||s.objects[0];
    s.fx.push({type,text,x:o.x,y:o.y,duration:1.75,age:0});
    if(s.fx.length>32)s.fx.shift();
  }
  function build(s,k){
    if(!own(buildings,k)||built(s,k))return say(s,'Здание уже построено или недоступно.',false);
    const b=buildings[k];
    if(!pay(s,b.cost))return false;
    s.eco.mask|=1<<keys.indexOf(k);
    if((k==='tower'&&s.eco.stopped==='lodge')||(k==='shelter'&&s.eco.stopped==='mine')){
      s.eco.halt=0;s.eco.stopped='';
    }
    fx(s,k,b.title);
    return say(s,'Строительство завершено · '+b.title);
  }
  const price=k=>prices[k]+4;
  function importGood(s,k){
    if(!own(raw,k)||!pay(s,{coins:price(k)}))return false;
    s.stock[k]++;
    return say(s,'Доставлено с пристани · '+goods[k]+' +1');
  }
  function changeHP(e,n){
    e.hp=Math.min(100,Math.max(1,e.hp+n));
    if(e.hp===100)e.need='';
    else if(!e.need)e.need=crypto.randomUUID().replace(/-/g,'');
  }
  const treatments={ration:15,tonic:25,kit:50};
  const power=(s,k)=>treatments[k]+(built(s,'hospital')?10:0);
  function heal(s,k){
    if(!own(treatments,k)||s.eco.hp===100)return say(s,'Лечение сейчас не требуется.',false);
    if(!pay(s,{[k]:1}))return false;
    const before=s.eco.hp;
    changeHP(s.eco,power(s,k));
    return say(s,'Здоровье жителей +'+(s.eco.hp-before));
  }
  function receive(s,need){
    if(!need||need!==s.eco.need||s.eco.hp===100)return false;
    s.eco.need='';changeHP(s.eco,30);
    return say(s,'Пришла помощь из соседнего двора! Здоровье · '+s.eco.hp+'/100');
  }
  function boost(s){
    if(s.eco.boost>0||!pay(s,{tools:1}))return false;
    s.eco.boost=120;
    return say(s,'Добыча удвоена на две минуты.');
  }
  function forecast(e){
    const risksList=Object.keys(risks),home=biomes[e.biome].risk;
    // The local danger occurs twice in four seasons, with a different threat between.
    return e.season%2?risksList[(risksList.indexOf(home)+(e.season%4===1?1:2))%3]:home;
  }
  function calamity(s){
    const e=s.eco,k=forecast(e),risk=risks[k],safe=built(s,risk.guard);
    e.last=k;e.guarded=safe;e.season++;
    if(e.season%2===1)e.assisted=false;
    e.weather=k;e.duration=8;e.next=240;
    if(k==='flood')e.fertile=60;
    const before=e.hp;
    if(!safe){
      changeHP(e,-30);
      if(k!=='flood'){e.stopped=k==='fire'?'lodge':'mine';e.halt=30;}
    }
    const msg=risk.name+(safe?' · защита сработала':' · здоровье −'+(before-e.hp));
    fx(s,risk.guard,msg,'weather');
  }
  function recover(e,dt){
    if(e.hp>=100){e.regen=0;return;}
    e.regen+=dt;
    const ticks=Math.floor((e.regen+1e-8)/10);
    if(ticks){changeHP(e,ticks*2);e.regen=Math.max(0,e.regen-10*ticks);}
  }
  function harvest(s,key,active,bonus){
    const e=s.eco,zone=biomes[e.biome];
    const dt=Math.max(0,active-(key===e.stopped?e.halt:0));
    // Double the production clock while a tool is equipped.
    e[key]+=dt+(e.stopped===key?Math.max(0,bonus-e.halt):bonus);
    const count=Math.floor((e[key]+1e-8)/20);
    if(!count)return;
    e[key]=Math.max(0,e[key]-count*20);
    const parts=key==='mine'?[zone.raw[2]]:zone.raw.slice(0,2);
    for(const [i,k] of parts.entries()){
      const n=Math.min(Math.max(0,24-s.stock[k]),(2-i)*count);
      if(n){s.stock[k]+=n;fx(s,key,'+'+n+' '+goods[k],'product');}
    }
  }
  function advance(s,dt,offline=false){
    const e=s.eco;
    if(!dt)return;
    if(built(s,'hospital'))recover(e,dt);
    const bonus=Math.min(dt,e.boost);
    if(built(s,'lodge'))harvest(s,'lodge',dt,bonus);
    if(built(s,'mine'))harvest(s,'mine',dt,bonus);
    for(const key of ['halt','duration','boost','fertile'])e[key]=Math.max(0,e[key]-dt);
    if(!e.halt)e.stopped='';
    if(!e.duration)e.weather='';
    if(offline)return;
    if(e.next>30&&e.next-dt<=30)fx(s,'','Через 30 с · '+risks[forecast(e)].name,'weather');
    e.next-=dt;
    if(e.next<=1e-8)calamity(s);
  }
  // A local relief route for the simulated households. One request per
  // island and season; regenerated landscapes never award another delivery.
  function bot(s,slot){
    const e=s.eco,hit=(slot+e.season)%4===0&&e.helped[slot]!==e.season;
    const mask=3|((slot%8)<<2)|(slot%2?32:0)|(slot%3===0?64:0);
    return {mask,hp:hit?70:100,weather:'',need:hit?'bot'+slot+'-'+e.season:''};
  }
  const packages={provisions:{wheat:2,wood:1},ration:{ration:1},kit:{kit:1}};
  function reserve(s,k){
    if(!own(packages,k)||!pay(s,packages[k]))return false;
    return true;
  }
  function refund(s,k){
    if(!own(packages,k))return;
    for(const [item,n] of Object.entries(packages[k]))s.stock[item]+=n;
  }
  function rescue(s,slot,k){
    if(!Number.isInteger(slot)||slot<0||slot>=20||!bot(s,slot).need||!reserve(s,k))return false;
    s.eco.helped[slot]=s.eco.season;
    return true;
  }
  function reward(s,k,resource){
    if(!own(packages,k)||!own(raw,resource))return false;
    s.eco.rescues++;
    const n=k==='kit'?4:k==='ration'?2:1;
    s.stock[resource]+=n;
    return say(s,'Помощь доставлена! В подарок · '+goods[resource]+' × '+n);
  }
  function ask(s){
    const e=s.eco;
    if(s.status!=='playing'||e.assisted||!e.need||!receive(s,e.need))return false;
    e.assisted=true;
    return say(s,'Соседи прислали помощь · здоровье '+e.hp+'/100');
  }
  const orders=[
    ['Новый причал',{plank:2,brick:1},80],
    ['Дозорная башня',{tools:1,cloth:1},120],
    ['Больничный обоз',{kit:1,ration:1},125],
    ['Праздник островов',{jewel:1,tonic:1},135]
  ];
  function order(s){
    const [title,need,coins]=orders[s.eco.deliveries%orders.length];
    return {title,need,coins};
  }
  function deliver(s){
    const o=order(s);
    if(!pay(s,o.need))return false;
    s.eco.deliveries++;s.coins+=o.coins;
    return say(s,'Корабль отплыл · +'+o.coins+' монет');
  }
  return {biomes,buildings,risks,pace,goods,recipes,raw,prices,keys,packages,treatments,
    create,setBiome,restore,built,facility,loc,build,project,advance,can,price,importGood,
    forecast,heal,power,receive,boost,bot,reserve,refund,rescue,reward,ask,order,deliver};
})();
