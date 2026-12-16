// The race simulation is independent of the canvas size and display refresh rate.
window.Gallop=(()=>{
  'use strict';
  const kinds=['bison','bear'],distance=300,limit=10,duelLimit=5;
  // Both teams have the same three builds. Each starts with 150 points.
  const builds=[
    {trait:'Быстрый старт',power:40,agility:68,stamina:42},
    {trait:'Баланс',power:50,agility:50,stamina:50},
    {trait:'Сильный финиш',power:59,agility:29,stamina:62}
  ];
  const names=list=>list.map((name,i)=>({name,trait:builds[i].trait}));
  const breeds={
    bison:names(['Нёманский','Полоцкий','Беловежский']),
    bear:names(['Вятский','Волжский','Сибирский'])
  };
  const validBreed=i=>Number.isInteger(i)&&i>=0&&i<builds.length;
  function selectBreed(s,i){
    if(!validBreed(i))return false;
    s.pets[s.chosen].breed=i;
    return true;
  }
  const items=[
    {title:'Сбруя',icon:'rein',tiers:['Кожаная','Шёлковая','Крылатая'],speed:3,cost:50},
    {title:'Седло',icon:'saddle',tiers:['Походное','Боярское','Царское'],speed:2,cost:40},
    {title:'Оберег',icon:'gem',tiers:['Янтарь','Сапфир','Звезда'],speed:2,cost:45}
  ];
  const clamp=(n,max,min=0)=>Math.max(min,Math.min(max,n));
  const integer=(n,max,fallback=0)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):fallback;
  const validSkin=i=>Number.isInteger(i)&&i>=0&&i<4;
  // Fictional given names. The same cast is available on either team.
  const hosts=[
    {id:'rebizova',name:'Злата',surname:'Ребизова',cell:0},
    {id:'galperin',name:'Ратмир',surname:'Гальперин',cell:1},
    {id:'gasilin',name:'Велимир',surname:'Гасилин',cell:2},
    {id:'dudulina',name:'Ясна',surname:'Дудулина',cell:3}
  ];
  const byId=id=>hosts.find(h=>h.id===id);
  const host=(p,role)=>byId(p[role+'Face']);
  function selectHost(s,role,id){
    if((role!=='runner'&&role!=='knight')||(id!==''&&!byId(id)))return false;
    s.pets[s.chosen][role+'Face']=id;
    return true;
  }
  function pet(kind,raw){
    const name=typeof raw?.name==='string'?raw.name.replace(/[^а-яА-ЯёЁa-zA-Z0-9 -]/g,'').trim().slice(0,12):'';
    // Older saves used the blanket colour for the entire team.
    const skin=validSkin(raw?.skin)?raw.skin:0;
    const slots=(styles,length)=>Array.from({length},(_,i)=>
      Array.isArray(styles)&&validSkin(styles[i])?styles[i]:skin);
    return {kind,name:name||(kind==='bison'?'Гром':'Буран'),xp:integer(raw?.xp,cap),
      wins:integer(raw?.wins,1e6),games:integer(raw?.games,1e6),breed:validBreed(raw?.breed)?raw.breed:1,
      runnerFace:byId(raw?.runnerFace)?.id||'',knightFace:byId(raw?.knightFace)?.id||'',
      skin,tack:slots(raw?.tack,2),runner:slots(raw?.runner,4),knight:slots(raw?.knight,4),
      gear:items.map((_,i)=>integer(raw?.gear?.[i],3))};
  }
  function load(raw){
    return {gold:integer(raw?.gold,1e8,110),apples:integer(raw?.apples,999,2),chosen:integer(raw?.chosen,1),
      pets:kinds.map((kind,i)=>pet(kind,{
        runnerFace:i?'dudulina':'rebizova',knightFace:i?'gasilin':'galperin',...raw?.pets?.[i]
      })),sound:raw?.sound!==false,
      still:!!raw?.still};
  }
  const cap=900,levels=[1,3,6,9];
  const atLevel=level=>40*(level-1)+15*(level-1)*(level-2)/2;
  function stats(p){
    let level=1,xp=p.xp,need=40;
    while(level<limit&&xp>=need){xp-=need;level++;need+=15;}
    const bonus=2*(level-1)+items.reduce((sum,it,i)=>sum+it.speed*p.gear[i],0);
    const stage=levels.filter(start=>level>=start).length-1;
    const growth=level===limit?1:(level-1+xp/need)/(limit-1);
    const build=builds[p.breed]||builds[1],gain=Math.round(growth*32);
    return {level,xp,need,max:level===limit,bonus,speed:14*(1+bonus/100),stage,growth,
      power:build.power+gain,agility:build.agility+gain,stamina:build.stamina+gain};
  }
  const price=(p,i)=>items[i].cost*[1,2,4,0][p.gear[i]];
  // Mount: blanket, browband, rosette. Rider: head, torso, cape, boots.
  function outfit(p,role){
    if(role==='mount')return [p.skin,...p.tack];
    if(role==='runner'||role==='knight')return p[role].slice();
    return [];
  }
  function wear(s,role,slot,i){
    if(!validSkin(i)||!Number.isInteger(slot)||slot< -1)return false;
    const p=s.pets[s.chosen],styles=outfit(p,role);
    if(!styles.length||slot>=styles.length)return false;
    if(slot===-1)styles.fill(i);
    else styles[slot]=i;
    if(role==='mount'){
      p.skin=styles[0];
      p.tack=styles.slice(1);
    }else p[role]=styles;
    return true;
  }
  const dress=(s,i)=>wear(s,'mount',-1,i);
  function buy(s,i){
    const p=s.pets[s.chosen];
    if(!Number.isInteger(i)||!items[i])return false;
    const cost=price(p,i);
    if(!cost||s.gold<cost)return false;
    s.gold-=cost;p.gear[i]++;return true;
  }
  function feed(s){
    const p=s.pets[s.chosen];
    if(!s.apples||p.xp>=cap)return false;
    s.apples--;p.xp=Math.min(cap,p.xp+20);return true;
  }
  function racer(p,bot,bonus){
    const {power,agility,stamina}=stats(p);
    // At 50/50/50 a new mount keeps the original response and burst duration.
    const acceleration=4.2*(agility/50),decay=4.55-(stamina-50)*.017;
    return {p,bot,bonus,power,agility,stamina,acceleration,decay,
      pos:0,speed:0,boost:0,chain:0,phase:0,hits:0,lock:0,
      accuracy:null,pin:0,target:.5,feedback:'',pop:0};
  }
  function match(s,mode,pair,rand=Math.random){
    const i=pair?0:s.chosen,p=s.pets[i],bonus=stats(p).bonus,opp=pair?s.pets[1]:
      pet(kinds[1-i],{breed:(p.games+1)%3,xp:Math.round(p.xp*.58)});
    const difficulty=Math.min(1,p.wins/12);
    const m={mode,pair,rand,difficulty,players:[racer(p,false,bonus),
      racer(opp,!pair,pair?stats(opp).bonus:Math.round(bonus*.58))],
      round:1,time:-2.3,frame:0,elapsed:0,goal:distance,clash:0,judge:'',end:false,winner:-1,paid:false,
      until:3,botAt:.85};
    if(mode==='duel')pass(m);
    return m;
  }
  function pass(m){
    m.until=3.1+m.rand()*.5;
    m.botAt=1+m.rand()*1.7;
    m.judge='';m.clash=0;m.fallen=-1;
    for(const a of m.players){
      a.target=.29+m.rand()*.42;
      a.accuracy=null;a.pin=0;a.pop=0;a.feedback='';
    }
  }
  const triangle=x=>1-Math.abs(1-x%2);
  function marker(m,a){
    if(a.accuracy!==null)return a.pin;
    return triangle(Math.max(m.time,0)*(m.mode==='race'?.98:1.04+.037*Math.min(6,m.round)));
  }
  function hit(m,i,auto=false){
    const a=m.players[i];
    if(!a||auto!==a.bot||m.end||m.time<0||m.clash||a.lock>0||a.accuracy!==null)return false;
    const duel=m.mode==='duel',pos=marker(m,a);
    let error=Math.abs(pos-a.target);
    if(auto)error=duel?.025+m.rand()*(.225-m.difficulty*.1):m.rand()*(.215-.09*m.difficulty);
    a.pop=.62;
    if(duel){
      a.pin=auto?a.target+error:pos;
      a.accuracy=Math.round(100*clamp(1-error*2.15,1));
      if(a.accuracy>=65)a.hits++;
      a.feedback=a.accuracy+'%';
    }else{
      a.lock=.56;
      const perfect=error<=.06,good=error<=.16;
      a.chain=good?a.chain+1:0;
      if(good){
        a.hits++;a.boost=(perfect?7:4)+Math.min(3,a.chain*.55)+(a.power-50)*.008;
        a.feedback=(perfect?'Точно!':'Рывок!')+(a.chain>1?' ×'+a.chain:'');
      }else{
        a.boost=0;a.feedback='Мимо';
      }
    }
    return true;
  }
  function resolvePass(m){
    m.time=m.until;
    m.clash=.001;
    // Speed and strength can turn a close result. Stamina becomes more
    // important on successive passes. A miss can never win on stats alone.
    const fatigue=(m.round-1)/(duelLimit-1);
    const score=r=>{
      const form=r.power+(1-fatigue)*r.agility+fatigue*r.stamina;
      return (r.accuracy??0)*(1+r.bonus/400+(form-100)/1800);
    };
    const [a,b]=m.players;
    const diff=score(a)-score(b),lead=diff>0?0:1;
    const margin=12*(1-fatigue);
    if(m.players[lead].accuracy>=65&&Math.abs(diff)>=Math.max(.0001,margin)){
      m.winner=lead;m.fallen=1-lead;
      m.judge=m.players[lead].p.name+' побеждает!';
    }else m.judge=m.round===duelLimit?'Ничья':'Оба в седле!';
  }
  function step(m,dt){
    if(m.end)return;
    if(m.clash){
      const duration=m.fallen<0?1.65:2.45;
      dt=Math.min(dt,duration-m.clash);
      m.clash+=dt;m.elapsed+=dt;
      // The mounts continue through the arena even when a rider falls.
      for(const a of m.players)a.phase+=dt*17*(1+a.bonus/160);
      if(m.clash>=duration){
        if(m.fallen>=0||m.round===duelLimit)m.end=true;
        else{m.round++;m.time=-.75;pass(m);}
      }
      return;
    }
    const last=m.time;m.time+=dt;
    if(m.time<0)return;
    if(last<0)dt=m.time;
    m.elapsed+=dt;
    const duel=m.mode==='duel';
    if(!m.pair&&m.time>=m.botAt){
      hit(m,1,true);m.botAt=duel?Infinity:m.time+1.04+m.rand()*.49;
    }
    for(const a of m.players){
      a.pop=Math.max(0,a.pop-dt);a.lock=Math.max(0,a.lock-dt);
      if(duel){
        a.phase+=dt*(10+7*m.time/m.until)*(1+a.bonus/160);
      }else{
        a.boost=Math.max(0,a.boost-a.decay*dt);
        a.speed+=(14*(1+a.bonus/100)+a.boost-a.speed)*(1-Math.exp(-a.acceleration*dt));
        a.pos+=dt*a.speed;a.phase+=a.speed*dt*.93;
      }
    }
    const [a,b]=m.players;
    if(duel&&m.time>=m.until){
      resolvePass(m);
    }else if(!duel&&Math.max(a.pos,b.pos)>=distance){
      const late=r=>(r.pos-distance)/r.speed;
      m.winner=Math.abs(late(a)-late(b))<.00001?-1:late(a)>late(b)?0:1;
      m.end=true;
    }
  }
  function advance(m,dt){
    // Split a long display frame so both players see the same finish line.
    while(dt>0&&!m.end){const d=Math.min(dt,1/120);step(m,d);dt-=d;}
  }
  function reward(s,m){
    if(!m.end||m.paid)return;
    m.paid=true;
    const active=m.players.some(r=>!r.bot&&r.hits);
    const win=m.winner===0||m.pair&&m.winner===1;
    const gold=active?(win?60:m.winner===-1?35:25):0;
    s.gold+=gold;if(active)s.apples=Math.min(999,s.apples+1);
    const gained=[];
    for(const [i,a] of m.players.entries()){
      if(a.bot)continue;
      const p=a.p,prev=stats(p).level,old=p.xp;
      p.games++;
      if(m.winner===i)p.wins++;
      if(active)p.xp=Math.min(cap,p.xp+(m.winner===i?36:20));
      gained.push({name:p.name,amount:p.xp-old,level:stats(p).level>prev?stats(p).level:0});
    }
    return {gold,gained,active};
  }
  return {duelLimit,load,hosts,host,selectHost,stats,levels,atLevel,breeds,selectBreed,items,price,buy,dress,wear,outfit,feed,match,advance,hit,marker,reward,pet};
})();
