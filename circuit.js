// Контур. Simulation coordinates are measured in tiles, with y increasing down.
// The seed, clock and every movement target belong to the run, not the renderer.
window.Circuit=(()=>{
  'use strict';
  const N=17,home=144,spawn=home+N;
  const names=Object.freeze(['Первый луч','Двойная дуга','Радиальные ворота','Сдвиг фаз','Опорные узлы','Последний контур']);
  const dirs=[1,N,-1,-N];
  const ix=p=>Math.floor(p.x)+N*Math.floor(p.y);
  const at=i=>({x:i%N+.5,y:Math.floor(i/N)+.5});
  const dist=(i,j)=>Math.abs(i%N-j%N)+Math.abs(Math.floor(i/N)-Math.floor(j/N));
  const tile=(grid,i)=>grid[Math.floor(i/N)]?.[i%N];
  const put=(grid,i,t)=>{grid[Math.floor(i/N)][i%N]=t;};
  const open=(grid,i)=>i!==home&&['.','*'].includes(tile(grid,i));
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function random(s){
    let t=s.rng=(s.rng+0x6d2b79f5)>>>0;
    t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  }
  function shuffle(s,a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(random(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  // Four sectors form a ring around the safe core. Odd stages reflect the
  // sector, even stages rotate it, changing the incoming lanes of the patrols.
  const sectors=[
    ['.......','.##..#.','.....#.','...#...','.#...##','.##....','....#..'],
    ['.......','.####..','.....#.','..##.#.','.#...#.','.#.##..','.......'],
    ['...#...','.#...#.','.###.#.','.......','.#.####','.#.....','...#...'],
    ['.......','.##.#..','....##.','##.....','...###.','.#.#...','.#...#.'],
    ['.......','.##.###','.#.....','...#.#.','##...#.','...##..','.#.....'],
    ['.......','.###.#.','...#.#.','.#...##','.###...','...#.#.','.#...#.']
  ];
  // The same distance field drives routing and verifies that a destructible
  // wall never seals off a collectible or the only escape from a sector.
  function distances(grid,start){
    const d=new Int16Array(N*N).fill(-1),q=[start];d[start]=0;
    for(let i=0;i<q.length;i++){
      const u=q[i];
      for(const delta of dirs){
        const v=u+delta;
        if(d[v]===-1&&open(grid,v)){d[v]=d[u]+1;q.push(v);}
      }
    }
    return d;
  }
  function layout(s){
    const grid=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>
      !x||!y||x===N-1||y===N-1?'#':'.'));
    const sector=sectors[s.level-1];
    for(let y=1;y<=7;y++)for(let x=1;x<=7;x++)if(sector[y-1][x-1]==='#'){
      grid[y][x]=grid[16-y][16-x]='#';
      if(s.level%2)grid[16-y][x]=grid[y][16-x]='#';
      else grid[x][16-y]=grid[16-x][y]='#';
    }
    const route=distances(grid,spawn);
    const lots=[];
    for(let i=0;i<N*N;i++){
      if(!open(grid,i))continue;
      if(route[i]<0)put(grid,i,'#');
      else if(dist(i,home)>3&&dist(i,home)<13&&dirs.filter(d=>open(grid,i+d)).length>=2)lots.push(i);
    }
    let blocks=7+s.level;
    for(const i of shuffle(s,lots)){
      if(!blocks)break;
      if(dirs.some(d=>tile(grid,i+d)==='+'))continue;
      put(grid,i,'+');
      const reach=distances(grid,spawn);
      if(dirs.some(d=>open(grid,i+d)&&reach[i+d]===-1))put(grid,i,'.');
      else blocks--;
    }
    const free=Array.from({length:N*N},(_,i)=>i).filter(i=>open(grid,i)&&dist(i,home)>1&&dist(i,home)<14);
    const gems=[spawn+N,home-2,home+2];
    // Spread small groups across the sectors so streaks require planning.
    while(gems.length<s.total){
      shuffle(s,free);
      let next=-1,score=-Infinity;
      for(const i of free){
        if(gems.includes(i))continue;
        const nearest=Math.min(...gems.map(p=>dist(p,i)));
        const value=gems.length%2===0?-dist(i,gems.at(-1)):nearest;
        if(value>score){score=value;next=i;}
      }
      if(next<0)break;
      gems.push(next);
    }
    for(const i of gems)put(grid,i,'*');
    s.grid=grid;s.crystals=s.total=gems.length;
    const extras=free.filter(i=>tile(grid,i)==='.'&&dist(i,home)>3&&dist(i,home)<9);
    const types=shuffle(s,['power','shield','speed']);
    for(const kind of types){
      const i=extras.find(i=>s.bonuses.every(b=>dist(i,ix(b))>=5));
      if(i!==undefined)s.bonuses.push({...at(i),type:kind,ttl:45});
    }
  }
  const classes={
    hunter:{speed:2.06,hp:1},scout:{speed:2.68,hp:1},
    guard:{speed:1.75,hp:2},siege:{speed:1.4,hp:2}
  };
  const difficultyScale={easy:.83,normal:1,hard:1.14};
  const actor=(i,hp)=>({...at(i),hp,maxHp:hp,dx:0,dy:-1,moving:false,goal:null});
  function patrol(s,type,i){
    const spec=classes[type];
    s.enemies.push({...actor(i,spec.hp),id:++s.uid,type,stun:0,windup:0,anchor:i,
      speed:spec.speed*(1+.042*(s.level-1))*difficultyScale[s.difficulty]});
  }
  function create({seed,level=1,difficulty='normal'}={}){
    const n=clamp(Math.trunc(Number(level))||1,1,names.length);
    const id=Number.isInteger(seed)?seed>>>0:Math.floor(Math.random()*2**32);
    const s={seed:id,rng:(id^Math.imul(n,0x45d9f3b))>>>0,level:n,levels:names.length,title:names[n-1],
      difficulty:Object.hasOwn(difficultyScale,difficulty)?difficulty:'normal',
      score:0,combo:0,comboTime:0,bestCombo:0,total:14+3*n,crystals:0,status:'playing',time:0,
      player:{...actor(spawn,3),dx:0,dy:1,charge:1,cooldown:0,pulseCD:1.65,
        invulnerable:0,shield:0,speedBoost:0,power:0,turn:0,buffer:0},
      base:{...at(home),hp:5,maxHp:5,shield:0},
      enemies:[],bonuses:[],portals:[],rays:[],fx:[],uid:0,defeated:0,broken:0,
      pending:3+n*2,reinforcements:0,arrival:5.2-n*.35,elapsed:0,pulseQueued:false};
    layout(s);
    const corners=shuffle(s,[18,32,256,270]);
    const roster=['hunter',n===1?'hunter':'guard','scout','siege'];
    const count=n<=2?2:n<=4?3:4;
    for(let j=0;j<count;j++)patrol(s,roster[j],corners[j]);
    return s;
  }
  // The checkpoint describes entry into the next sector. Regenerate its
  // maze, patrols and pickups from the seed instead of persisting frames.
  function checkpoint(s){
    if(s.status!=='clear'||s.level>=s.levels)return null;
    return {seed:s.seed,level:s.level+1,score:s.score,bestCombo:s.bestCombo,
      hp:Math.min(3,s.player.hp+1),baseHp:Math.min(5,s.base.hp+2)};
  }
  function readCheckpoint(value){
    if(!value||typeof value!=='object'||Array.isArray(value))return null;
    const {seed,level,score,bestCombo,hp,baseHp}=value;
    const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
    if(!valid(seed,0,0xffffffff)||!valid(level,2,names.length)||!valid(score,0,100000)||
      !valid(bestCombo,0,32)||!valid(hp,1,3)||!valid(baseHp,1,5))return null;
    return {seed,level,score,bestCombo,hp,baseHp};
  }
  function resume(difficulty,point){
    const s=create({difficulty,seed:point?.seed,level:point?.level});
    if(point){
      s.score=point.score;s.bestCombo=point.bestCombo;
      s.player.hp=point.hp;s.base.hp=point.baseHp;
    }
    return s;
  }
  function next(s){
    const point=checkpoint(s);
    return point?Object.assign(s,resume(s.difficulty,point)):s;
  }
  function event(s,type,position,detail={},duration=.46){
    const fx={type,x:position.x,y:position.y,age:0,duration,...detail};
    s.fx.push(fx);s.events.push({...fx});
  }
  const tick=(v,t)=>Math.max(0,v-t);
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function drop(s,i){
    if(tile(s.grid,i)!=='.'||i===home||s.bonuses.length>=6||
      s.bonuses.some(b=>ix(b)===i)||random(s)>.32)return;
    const kinds=['speed','shield','power',s.player.hp<3||s.base.hp<5?'repair':'power'];
    s.bonuses.push({...at(i),type:kinds[Math.floor(random(s)*kinds.length)],ttl:14});
  }
  function strike(s,e,damage){
    e.hp=Math.max(0,e.hp-damage);
    e.windup=0;e.stun=2.1;
    const points=e.hp?25:100+50*(e.maxHp-1);
    s.score+=points;
    event(s,e.hp?'hit':'kill',e,{kind:e.type,points});
    if(!e.hp){s.defeated++;drop(s,ix(e));}
  }
  function pulse(s){
    const p=s.player,i=ix(p),strength=p.power>0?2:1,reach=strength===2?7:4;
    p.cooldown=p.pulseCD;p.charge=0;
    const affected=new Set([i]);
    event(s,'pulse',p,{size:reach},.32);
    for(const d of dirs){
      let end=i;
      for(let j=1;j<=reach;j++){
        const k=i+d*j,t=tile(s.grid,k);
        if(t==='#')break;
        end=k;affected.add(k);
        if(t==='+'){
          put(s.grid,k,'.');s.broken++;s.score+=20;
          event(s,'break',at(k),{points:20});drop(s,k);
          if(strength===1)break;
        }
      }
      if(i!==end){
        const a=at(i),b=at(end);
        s.rays.push({...a,x2:b.x,y2:b.y,age:0,duration:.29,power:strength});
      }
    }
    for(const e of s.enemies)if(affected.has(ix(e))||range(e,p)<.89)strike(s,e,strength);
    s.enemies=s.enemies.filter(e=>e.hp);
  }
  function collect(s){
    const p=s.player,i=ix(p);
    if(range(p,at(i))>.31)return;
    const b=s.bonuses.find(b=>ix(b)===i);
    if(b){
      if(b.type==='speed')p.speedBoost=7;
      if(b.type==='shield')p.shield=s.base.shield=7;
      if(b.type==='power'){p.power=8;p.cooldown=0;}
      if(b.type==='repair'){
        p.hp=Math.min(p.maxHp,p.hp+1);s.base.hp=Math.min(s.base.maxHp,s.base.hp+2);
      }
      s.bonuses.splice(s.bonuses.indexOf(b),1);s.score+=75;
      event(s,'bonus',p,{kind:b.type,points:75});
    }
    if(tile(s.grid,i)!=='*')return;
    put(s.grid,i,'.');s.crystals--;s.combo++;s.comboTime=2.6;
    s.bestCombo=Math.max(s.bestCombo,s.combo);
    const points=100+Math.min(s.combo-1,8)*25;
    s.score+=points;
    event(s,'collect',at(i),{combo:s.combo,points});
    p.cooldown=tick(p.cooldown,.14);
    if(s.combo%5===0){
      p.cooldown=0;s.base.shield=Math.max(3,s.base.shield);
      event(s,'shield',s.base,{target:'base'},.8);
    }
    if(!s.crystals){
      s.status=s.level<s.levels?'clear':'won';
      const points=s.base.hp*100+p.hp*100+Math.max(0,600-Math.floor(s.time*6));
      s.score+=points;event(s,s.status,p,{points},1.2);
    }
  }
  function damage(s,target){
    const victim=s[target];
    if(victim.shield>0){event(s,'shield',victim,{target});return;}
    victim.hp--;event(s,'damage',victim,{target});
    if(!victim.hp){
      s.status='lost';s.reason=target;
      event(s,'lost',victim,{target},1);
    }else if(target==='player'){
      victim.invulnerable=2;victim.cooldown=0;
    }else victim.shield=2;
  }
  function aim(a,i,d){
    a.goal=i+d;
    a.dx=Math.abs(d)===1?d:0;a.dy=Math.abs(d)===N?d/N:0;
  }
  function travel(a,step){
    a.moving=a.goal!==null;
    if(!a.moving)return;
    const goal=at(a.goal);
    if(range(goal,a)<=step+1e-8){
      a.x=goal.x;a.y=goal.y;a.goal=null;
    }else{
      a.x+=a.dx*step;a.y+=a.dy*step;
    }
  }
  // Finish each tile on release, remember an early turn, reverse immediately.
  function drive(s,dt){
    const p=s.player,d=p.turn,old=p.dx+p.dy*N;
    if(p.goal!==null&&p.buffer>0&&d===-old)aim(p,p.goal,d);
    if(p.goal===null&&p.buffer>0){
      const i=ix(p);
      if(open(s.grid,i+d)){
        aim(p,i,d);p.buffer=0;
      }else if(p.moving&&open(s.grid,i+old)&&old!==d)aim(p,i,old);
    }
    p.buffer=tick(p.buffer,dt);
    travel(p,(p.speedBoost?6.65:5)*dt);
    collect(s);
  }
  function route(s,e){
    const grid=s.grid,i=ix(e),p=s.player;
    let target=ix(p);
    if(e.type==='siege')target=home;
    else if(e.type==='guard'&&dist(i,target)>5){
      if(!e.watch||tile(grid,e.watch)!=='*'||e.watch===i){
        let best=Infinity;e.watch=null;
        for(let j=0;j<N*N;j++)if(j!==i&&tile(grid,j)==='*'){
          const cost=dist(e.anchor,j)+.3*dist(i,j);
          if(cost<best){best=cost;e.watch=j;}
        }
      }
      target=e.watch??target;
    }else if(e.type==='scout'&&p.moving&&dist(i,target)>3){
      const d=p.dx+p.dy*N;
      for(let n=0;n<3&&open(grid,target+d);n++)target+=d;
    }
    const field=distances(grid,target);
    let delta=0,best=Infinity;
    for(let j=0;j<4;j++){
      const d=dirs[(e.id+j)%4],to=i+d;
      if(!open(grid,to)||field[to]<0)continue;
      const occupied=s.enemies.some(a=>a!==e&&a.hp&&(a.goal===to||ix(a)===to));
      const retreat=d===-(e.dx+e.dy*N);
      const cost=field[to]+(occupied?3.5:0)+(retreat ? .35 : 0);
      if(cost<best){best=cost;delta=d;}
    }
    if(delta)aim(e,i,delta);
  }
  function patrols(s,dt){
    const p=s.player;
    for(const e of s.enemies){
      if(e.stun>0){e.stun=tick(e.stun,dt);e.moving=false;continue;}
      if(e.type==='siege'&&e.goal===null&&dist(ix(e),home)===1){
        e.moving=false;
        if(!e.windup)e.windup=1.4;
        else{
          e.windup=tick(e.windup,dt);
          if(!e.windup){
            // A siege unit stays at the reactor until stopped. The defender
            // can counter with a pulse or trigger the fifth-crystal shield.
            if(s.base.shield)strike(s,e,2);
            else e.stun=2.4;
            damage(s,'base');
            if(s.status==='lost')break;
            continue;
          }
        }
      }else{
        if(e.goal===null)route(s,e);
        travel(e,e.speed*dt);
      }
      if(!p.invulnerable&&range(e,p)<.65){
        if(p.shield)strike(s,e,1);
        else{
          e.stun=1.1;e.moving=false;e.windup=0;
          damage(s,'player');
          if(s.status==='lost')break;
        }
      }
    }
    s.enemies=s.enemies.filter(e=>e.hp);
  }
  function reinforce(s,dt){
    for(const portal of s.portals){
      portal.ttl=tick(portal.ttl,dt);
      if(!portal.ttl){
        if(range(s.player,portal)<2.6){portal.ttl=.4;continue;}
        patrol(s,portal.type,ix(portal));
        event(s,'spawn',portal,{kind:portal.type});
      }
    }
    s.portals=s.portals.filter(b=>b.ttl>0);
    s.arrival=tick(s.arrival,dt);
    if(s.arrival||s.pending===0||s.enemies.length+s.portals.length>=3+Math.floor(s.level/2))return;
    const corners=shuffle(s,[18,32,256,270]);
    const i=corners.find(i=>dist(ix(s.player),i)>=7&&s.enemies.every(e=>dist(ix(e),i)>2)&&
      s.portals.every(p=>ix(p)!==i));
    if(i===undefined){s.arrival=.6;return;}
    const n=s.reinforcements++;
    const type=n%3===0?'siege':n%3===1&&s.level>1?'scout':n%2?'guard':'hunter';
    s.portals.push({...at(i),type,ttl:1.5});
    s.pending--;s.arrival=(7-s.level*.45)/difficultyScale[s.difficulty];
  }
  const step=1/60;
  function advance(s,input){
    const p=s.player;
    s.time+=step;
    for(const list of [s.fx,s.rays])for(const fx of list)fx.age+=step;
    s.fx=s.fx.filter(f=>f.age<f.duration);s.rays=s.rays.filter(f=>f.age<f.duration);
    s.bonuses=s.bonuses.filter(b=>(b.ttl-=step)>0);
    for(const k of ['shield','invulnerable','speedBoost','power','cooldown'])p[k]=tick(p[k],step);
    s.base.shield=tick(s.base.shield,step);s.comboTime=tick(s.comboTime,step);
    if(!s.comboTime)s.combo=0;
    if((s.pulseQueued||input.pulse)&&p.cooldown<1e-8)pulse(s);
    s.pulseQueued=false;
    drive(s,step);
    if(s.status==='playing')patrols(s,step);
    if(s.status==='playing')reinforce(s,step);
    p.charge=1-p.cooldown/p.pulseCD;
  }
  function update(s,dt,input={}){
    if(s.status!=='playing'||!Number.isFinite(dt)||dt<=0)return [];
    s.events=[];
    const p=s.player;
    const x=Math.abs(input.dx)>.15?Math.sign(input.dx):0,y=Math.abs(input.dy)>.15?Math.sign(input.dy):0;
    const d=x&&y?(Math.abs(input.dx)>Math.abs(input.dy)?x:Math.abs(input.dx)<Math.abs(input.dy)?y*N:
      (p.dx?y*N:x)):x||y*N;
    if(d){
      p.turn=d;p.buffer=.19;p.pending=true;
    }else if(!p.pending&&p.turn===p.dx+p.dy*N)p.buffer=0;
    if(input.pulse)s.pulseQueued=true;
    s.elapsed+=Math.min(1,dt);
    while(s.elapsed>=step-1e-9&&s.status==='playing'){
      s.elapsed-=step;
      if(d)p.buffer=.19;
      advance(s,input);
      p.pending=false;
    }
    return s.events;
  }
  return {create,next,update,names,checkpoint,readCheckpoint,resume};
})();
