// Шарды. Нулевой индекс доски соответствует a8.
const Game=(()=>{
  const typeNames={p:'Пешка',n:'Конь',b:'Слон',r:'Ладья',q:'Ферзь',k:'Король',a:'Любая'};
  const letters={p:'',n:'К',b:'С',r:'Л',q:'Ф',k:'Кр'};
  const faces=Object.freeze([0,0,0,1,2,3]);
  const labels=Object.freeze({classic:'Классика',tactics:'Тактика',energy:'Энергия',
    chaos:'Хаос',last:'Последний король',shuffle:'Шнарды 960',mirror:'Зеркало',captains:'Дуэль капитанов'});
  const sets=Object.freeze({
    classic:faces,
    tactics:Object.freeze([0,'quiet','vanguard',1,2,3]),
    energy:Object.freeze(['blue','violet','gold',1,2,3]),
    chaos:faces,last:Object.freeze([1,1,1,2,2,3]),shuffle:faces,mirror:faces,captains:faces
  });
  const isMode=name=>typeof name==='string'&&Object.hasOwn(sets,name);
  const mode=g=>isMode(g.mode)?g.mode:'classic';
  const face=g=>g.dice[0]?.face??g.dice[0]?.n;
  const dieTypes=['','a','a','a']; // Любая фигура для всех непустых граней.
  const files='abcdefgh';
  const coord=i=>files[i%8]+(8-(i>>3));
  const sides=['Белые','Чёрные'];
  const diag=[[-1,-1],[1,1],[1,-1],[-1,1]];
  const straight=[[-1,0],[1,0],[0,-1],[0,1]];
  const all=diag.concat(straight);
  const horse=[[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[-2,1],[2,-1],[-2,-1]];
  const dirs={b:diag,r:straight,k:all,q:all,n:horse};
  // По два бита на сторону: короткая и длинная рокировки.
  // Уход с исходного поля или взятие на нём навсегда снимает право.
  const homeMask={60:3,63:1,56:2,4:12,7:4,0:8};
  const afterMove=(rights,from,to,mask=homeMask)=>rights&~(mask[from]|mask[to]);
  function rightsFromHistory(turns,steps){
    let rights=15;
    for(const turn of turns){
      for(let i=1;i<turn.length;i++)rights=afterMove(rights,turn[i][0],turn[i][1]);
    }
    for(const {from,to} of steps)rights=afterMove(rights,from,to);
    return rights;
  }
  const seeded=name=>['shuffle','chaos','last'].includes(name);
  const seedLimit=name=>name==='shuffle'?960:2**32;
  const validSeed=(name,n)=>Number.isInteger(n)&&n>=0&&n<seedLimit(name);
  function newSeed(name){
    const n=seedLimit(name),limit=Math.floor(2**32/n)*n,word=new Uint32Array(1);
    if(!globalThis.crypto?.getRandomValues)return Math.floor(Math.random()*n);
    do { globalThis.crypto.getRandomValues(word); } while(word[0]>=limit);
    return word[0]%n;
  }
  // Random access by turn keeps a saved game deterministic even after undo.
  // Dice are always independent of this public seed.
  function draw(seed,index,n){
    let a=(seed+Math.imul(index,0x9e3779b9))>>>0;
    a=Math.imul(a^(a>>>16),0x7feb352d);
    a=Math.imul(a^(a>>>15),0x846ca68b);
    return ((a^(a>>>16))>>>0)%n;
  }
  // Scharnagl numbering, including the classical back rank at position 518.
  function rank960(index){
    const row=Array(8).fill(''),free=()=>row.map((t,i)=>t?-1:i).filter(i=>i>=0);
    row[2*(index%4)+1]='b';
    row[2*((index>>2)%4)]='b';
    row[free()[Math.floor(index/16)%6]]='q';
    const empty=free();
    let pair=Math.floor(index/96);
    for(let i=0;i<4;i++)for(let j=i+1;j<5;j++){
      if(pair--===0)row[empty[i]]=row[empty[j]]='n';
    }
    const [left,king,right]=free();
    row[left]=row[right]='r';row[king]='k';
    return row.join('');
  }
  const events=['storm','echo','truce','cavalry'];
  const waves=['ppn','ppb','pnr','pnb','pnq'];
  const waveLength=6;
  function addWave(g,wave){
    const b=g.b.slice(),spawned=[];
    // Always use free squares. The front two ranks stay clear of new units.
    const free=b.map((p,i)=>p?-1:i).filter(i=>i>=0&&i<48);
    for(const t of waves[wave-1]){
      const priority=free.filter(i=>i>=8&&i<24);
      const choices=priority.length?priority:free;
      if(!choices.length)break;
      const square=choices[draw(g.seed,8*wave+spawned.length,choices.length)];
      spawned.push(square);free.splice(free.indexOf(square),1);b[square]={t,s:1};
    }
    return {...g,b,wave,spawned};
  }
  function initial(name='classic',seed){
    if(!isMode(name))name='classic';
    const extra={};
    if(seeded(name)){
      if(seed===undefined)seed=newSeed(name);
      if(!validSeed(name,seed))throw Error('Неверный номер партии');
      extra.seed=seed;
    }
    if(name==='captains')extra.powers=[{dash:true,strike:true},{dash:true,strike:true}];
    const rank=name==='shuffle'?rank960(seed):'rnbqkbnr';
    if(name==='shuffle'){
      const homes={};
      for(const s of [0,1]){
        const base=s?0:56;
        homes[base+rank.indexOf('k')]=s?12:3;
        homes[base+rank.indexOf('r')]=s?8:2;
        homes[base+rank.lastIndexOf('r')]=s?4:1;
      }
      extra.homes=homes;
    }
    const b=Array(64).fill(null);
    if(name==='last'){
      for(const [i,t] of [[56,'r'],[57,'n'],[60,'k'],[61,'b'],[63,'r'],[51,'p'],[52,'p'],[53,'p']])b[i]={s:0,t};
    }else for(let i=0;i<8;i++){
      for(const s of [0,1]){
        b[(s?0:56)+i]={s,t:rank[i]};
        b[(s?8:48)+i]={s,t:'p'};
      }
    }
    const g={b,captured:[[],[]],side:0,dice:[],done:[],steps:[],winner:null,ply:1,rights:15,
      mode:name,reserve:[[],[]],...extra};
    return name==='last'?addWave(g,1):g;
  }
  function randomRoll(g={}){
    if(mode(g)==='mirror'&&g.side===1)return g.mirror;
    // В интервале 0…251 каждая из шести граней встречается ровно 42 раза.
    const byte=new Uint8Array(1);
    do { globalThis.crypto.getRandomValues(byte); } while(byte[0]>=252);
    return sets[mode(g)][byte[0]%6];
  }
  function roll(g,f) {
    if(g.dice.length||g.winner!==null||!sets[mode(g)].includes(f))return g;
    if(mode(g)==='mirror'&&g.side===1&&f!==g.mirror)return g;
    let reserve=g.reserve, n=typeof f==='number'?f:1;
    if(g.event==='storm')n++;
    if(g.event==='echo')n=2;
    if(g.event==='truce')n=3;
    if(g.event==='cavalry')n=Math.max(1,n);
    if((f==='violet'||f==='gold')&&reserve[g.side].length<2){
      reserve=reserve.slice();
      reserve[g.side]=reserve[g.side].concat(f);
      n=0;
    }
    return {...g,reserve,dice:[{face:f,n,used:n===0}]};
  }
  // Spending is recorded with the roll, before any move. Replays never
  // accept client-supplied move limits, reserves or piece permissions.
  function empower(g,power){
    const die=g.dice[0];
    if(mode(g)!=='energy'||g.winner!==null||!die||die.used||die.boost||
       g.steps.length||typeof face(g)!=='number')return g;
    const reserve=g.reserve.slice(),bag=reserve[g.side].slice(),index=bag.indexOf(power);
    if(index<0)return g;
    bag.splice(index,1);reserve[g.side]=bag;
    return {...g,reserve,dice:[{...die,boost:power,n:die.n+1}]};
  }
  function targets(b,i){
    const p=b[i],out=[],r=i>>3,c=i%8;
    if(!p)return out;
    if(p.t==='p'){
      const step=p.s?8:-8, dest=i+step;
      if(dest<0||dest>=64)return out;
      if(!b[dest]){
        out.push(dest);
        if(r===(p.s?1:6)&&!b[dest+step])out.push(dest+step);
      }
      if(c&&b[dest-1]&&b[dest-1].s!==p.s)out.push(dest-1);
      if(c<7&&b[dest+1]&&b[dest+1].s!==p.s)out.push(dest+1);
    }else{
      const repeat=p.t!=='k'&&p.t!=='n';
      for(const [dy,dx] of dirs[p.t]){
        let y=r+dy,x=c+dx;
        while(y>=0&&y<8&&x>=0&&x<8){
          const to=y*8+x;
          if(!b[to]||b[to].s!==p.s)out.push(to);
          if(!repeat||b[to])break;
          y+=dy;x+=dx;
        }
      }
    }
    return out;
  }
  function reach(g,b,i){
    const list=targets(b,i),p=b[i];
    if((p.t==='k'&&g.powers?.[p.s].strike)||(g.event==='cavalry'&&g.side===p.s)){
      for(const to of leaps(b,i,horse)){
        if(b[to]&&b[to].s!==p.s&&!list.includes(to))list.push(to);
      }
    }
    return list;
  }
  function attacked(g,b,at,side){
    return b.some((p,i)=>p&&p.s!==side&&reach(g,b,i).includes(at));
  }
  function leaps(b,i,offsets){
    const list=[];
    for(const [dy,dx] of offsets){
      const y=(i>>3)+dy,x=i%8+dx;
      if(x>=0&&x<8&&y>=0&&y<8&&b[8*y+x]?.s!==b[i].s)list.push(8*y+x);
    }
    return list;
  }
  const dashes=all.map(([y,x])=>[y*2,x*2]);
  function powers(g,i,out){
    const {b,side}=g;
    if(g.event==='cavalry'){
      for(const to of leaps(b,i,horse)){
        if(!out.some(a=>a.from===i&&a.to===to))out.push({from:i,to,d:0,skill:'cavalry'});
      }
    }
    if(b[i].t!=='k'||!g.powers)return;
    if(g.powers[side].dash){
      for(const to of leaps(b,i,dashes)){
        if(!b[to]&&!out.some(a=>a.from===i&&a.to===to))out.push({from:i,to,d:0,skill:'dash'});
      }
    }
    if(g.powers[side].strike){
      for(const to of leaps(b,i,horse))if(b[to])out.push({from:i,to,d:0,skill:'strike'});
    }
  }
  // In 960 the chosen rook is the click/record target. Either piece may
  // already be on its final square or start on the other's destination.
  function castles960(g,from,out){
    const {b,side,rights,homes}=g,base=side?0:56;
    if(homes[from]!==(side?12:3)||!(rights&homes[from])||attacked(g,b,from,side))return;
    for(const short of [true,false]){
      const mask=(short?1:2)<<(side*2);
      if(!(rights&mask))continue;
      const rook=b.findIndex((p,i)=>homes[i]===mask&&p?.s===side&&p.t==='r');
      if(rook<0||g.done.includes(rook))continue;
      const kingDest=base+(short?6:2),rookDest=base+(short?5:3);
      const test=b.slice();test[from]=test[rook]=null;
      if(test.slice(Math.min(from,rook,kingDest,rookDest),Math.max(from,rook,kingDest,rookDest)+1).some(Boolean))continue;
      let safe=true;
      const inc=Math.sign(kingDest-from);
      for(let i=from+inc;i!==kingDest;i+=inc){
        const cross=b.slice();cross[from]=null;cross[i]=b[from];
        if(attacked(g,cross,i,side)){safe=false;break;}
      }
      test[kingDest]=b[from];test[rookDest]=b[rook];
      if(safe&&!attacked(g,test,kingDest,side))out.push({from,to:rook,d:0,castle:{from:rook,to:rookDest,king:kingDest}});
    }
  }
  function castles(g,from,out){
    if(g.homes)return castles960(g,from,out);
    const {b,side,rights}=g;
    if(from!==(side?4:60)||!(rights&homeMask[from]))return;
    for(const dir of [1,-1]){
      const corner=from+(dir>0?3:-4),mid=from+dir,to=from+2*dir,rook=b[corner];
      if(!(rights&homeMask[corner])||rook?.t!=='r'||rook.s!==side||g.done.includes(corner))continue;
      if(b[mid]||b[to]||(dir<0&&b[from-3]))continue;
      if(attacked(g,b,from,side))return;
      // Проверяем промежуточную и конечную позиции с королём на поле.
      // Так учитываются и удары пешек, и линии, открытые уходом короля.
      const test=b.slice();
      test[from]=null;test[mid]=b[from];
      if(attacked(g,test,mid,side))continue;
      test[corner]=null;test[mid]=rook;test[to]=b[from];
      if(attacked(g,test,to,side))continue;
      out.push({from,to,d:0,castle:{from:corner,to:mid}});
    }
  }
  function moves(g){
    const die=g.dice[0];
    if(g.winner!==null||!die||die.used||g.steps.length>=die.n)return [];
    const res=[];
    // Золото даёт ровно один повтор. Последний шаг оставляем для него,
    // если до этого ходили разными фигурами. Участники рокировки заняты.
    const repeat=(die.boost==='gold'||g.event==='echo')&&!g.steps.some(m=>m.repeat);
    const last=repeat&&die.boost==='gold'&&g.steps.length===die.n-1;
    for(let i=0;i<64;i++){
      const p=g.b[i];
      if(!p||p.s!==g.side)continue;
      if(g.done.includes(i)){
        if(!repeat||!g.steps.some(m=>!m.castle&&m.to===i))continue;
      }else if(last)continue;
      for(const to of targets(g.b,i))res.push({from:i,to,d:0});
      if(p.t==='k')castles(g,i,res);
      if(g.powers||g.event==='cavalry')powers(g,i,res);
    }
    if(face(g)==='vanguard'){
      const advance=res.filter(m=>['n','p'].includes(g.b[m.from].t));
      if(advance.length)return advance;
    }
    if(typeof face(g)==='string'||g.event==='truce')return res.filter(m=>!g.b[m.to]);
    return res;
  }
  function take(g,move){
    if(!move||(move.d!==undefined&&move.d!==0))return g;
    const m=moves(g).find(a=>a.from===move.from&&a.to===move.to);
    return m?applyMove(g,m):g;
  }
  function applyMove(g,{from,to,d,castle,skill}){
    const dest=castle?.king??to,b=g.b.slice(),man=b[from],hit=castle?null:b[to];
    let captured=g.captured;
    b[from]=null;
    if(hit){
      captured=g.captured.slice();
      captured[hit.s]=captured[hit.s].concat(hit);
    }
    const winner=hit?.t==='k'?g.side:null;
    const promo=man.t==='p'&&(man.s?to>55:to<8);
    const done=g.done.concat(dest);
    if(castle){
      b[castle.from]=null;
      b[castle.to]=g.b[castle.from];
      done.push(castle.to);
    }
    b[dest]=promo?{...man,t:'q'}:man;
    if(skill&&g.powers){
      const powers=g.powers.slice();
      powers[g.side]={...powers[g.side],[skill]:false};
      g={...g,powers};
    }
    const n=g.dice[0].n;
    const dice=[{...g.dice[0],used:g.steps.length+1>=n||winner!==null}];
    const step={from,to,d,n,man,hit,promo,castle,skill,repeat:g.done.includes(from)};
    return {...g,b,captured,dice,winner,done,rights:afterMove(g.rights,from,to,g.homes),steps:g.steps.concat(step)};
  }
  function next(g){
    if(!g.dice.length||g.winner!==null||moves(g).length)return g;
    const after={...g,ply:g.ply+1,side:1-g.side,dice:[],steps:[],done:[]};
    if(g.mode==='mirror')after.mirror=g.side?null:face(g);
    if(g.mode==='chaos')after.event=after.ply%5?null:events[draw(g.seed,after.ply,events.length)];
    if(g.mode==='last'){
      after.spawned=[];
      if(g.ply===waveLength*waves.length)after.winner=0;
      else if(g.ply%waveLength===0)return addWave(after,g.wave+1);
    }
    return after;
  }
  function record(g){
    const die=g.dice[0];
    return {side:g.side,ply:g.ply,dice:die?[face(g)]:[],boost:die?.boost,limit:die?.n,steps:g.steps,event:g.event,wave:g.wave};
  }
  function pack(t){
    return [t.dice[0],...(t.boost?[t.boost]:[]),...t.steps.map(m=>[m.from,m.to])];
  }
  function snapshot(g,logs){
    return {mode:mode(g),seed:g.seed,turns:logs.map(pack),current:g.dice.length?pack(record(g)):null,resigned:g.resigned};
  }
  function replay(o,legacy=false,localHistory=false){
    if(!o||!Array.isArray(o.turns)||o.turns.length>4096||
       (o.mode!==undefined&&!isMode(o.mode)))throw Error('Неверная партия');
    if(seeded(o.mode)&&!validSeed(o.mode,o.seed))throw Error('Неверный номер партии');
    let h=initial(o.mode,o.seed);
    const logs=[],undo=[];
    function turn(data,active){
      if(!Array.isArray(data)||data.length<1||data.length>6)throw Error('Неверный ход');
      const [f,...rest]=data;
      const rolled=roll(h,f);
      if(h===rolled)throw Error('Неверная грань');
      h=rolled;
      if(typeof rest[0]==='string'){
        const charged=empower(h,rest.shift());
        if(h===charged)throw Error('Нет заряда');
        h=charged;
      }
      for(const pair of rest){
        if(!Array.isArray(pair)||pair.length!==2)throw Error('Неверный ход');
        if(legacy&&Number.isInteger(pair[0])&&pair[0]<0)return false;
        // Only old local saves predate the one-move-per-piece rule.
        const before=localHistory&&o.mode===undefined&&h.done.includes(pair[0])?
          {...h,done:h.done.filter(i=>i!==pair[0])}:h;
        const after=take(before,{from:pair[0],to:pair[1]});
        if(after===before)throw Error('Недопустимый ход');
        if(after.steps.at(-1).hit)undo.length=0;
        else if(active)undo.push(h);
        h=after;
      }
      return true;
    }
    for(const t of o.turns){
      if(!turn(t,false))return {g:h,logs,undo:[],migrated:true};
      const after=next(h);
      if(h===after)throw Error('Ход не окончен');
      logs.push(record(h));h=after;
    }
    if(o.current!==null&&!turn(o.current,true))return {g:h,logs,undo,migrated:true};
    if(o.resigned!==undefined){
      if(![0,1].includes(o.resigned)||h.winner!==null)throw Error('Неверный результат');
      h={...h,resigned:o.resigned,winner:1-o.resigned};
    }
    return {g:h,logs,undo};
  }
  function notation(m){
    if(m.castle)return m.to>m.from?'0-0':'0-0-0';
    const skill={dash:'Рывок',strike:'Натиск',cavalry:'Прыжок'}[m.skill];
    return (skill?skill+' ':'')+letters[m.man.t]+coord(m.from)+(m.hit?'×':'–')+coord(m.to)+(m.promo?'=Ф':'');
  }
  function threats(g,s){
    const k=g.b.findIndex(p=>p&&p.s===s&&p.t==='k');
    if(k<0)return [];
    const out=[];
    for(let i=0;i<64;i++)if(g.b[i]&&g.b[i].s!==s&&reach(g,g.b,i).includes(k))out.push(i);
    return out;
  }
  const value={p:1,n:3.1,b:3.3,r:5,q:9,k:100};
  // Оценка учитывает только оставшиеся на доске фигуры и видимые угрозы.
  function evaluate(g,s){
    if(g.winner!==null)return g.winner===s?1e6:-1e6;
    let score=0, risk=[0,0],guard=[0,0],pressure=[0,0];
    const siege=g.mode==='last'?g.b.findIndex(p=>p?.t==='k'):-1;
    for(let i=0;i<64;i++){
      const p=g.b[i];if(!p)continue;
      const sign=p.s===s?1:-1,r=i>>3,c=i%8;
      const options=reach(g,g.b,i);
      let v=value[p.t];
      const center=7-Math.abs(3.5-r)-Math.abs(3.5-c);
      if(p.t==='k'){
        v-=center*0.095;
        for(const [dy,dx] of all){
          const friend=g.b[i+dy*8+dx];
          if(c+dx>=0&&c+dx<8&&friend&&friend.s===p.s)guard[p.s]+=0.09;
        }
      }else{
        v+=options.length*0.036+center*0.032;
        if(siege>=0&&p.s)v-=(Math.abs(r-(siege>>3))+Math.abs(c-siege%8))*.075;
        if(p.t==='p')v+=Math.max(0,(p.s?r-1:6-r))**1.45*0.082;
      }
      score+=sign*v;
      for(const to of options){
        const q=g.b[to];if(!q)continue;
        if(q.t==='k')pressure[p.s]++;
        else risk[q.s]=Math.max(risk[q.s],value[q.t]);
      }
    }
    const opp=1-s;
    score+=guard[s]-guard[opp]+risk[opp]*0.12-risk[s]*0.48;
    score+=Math.min(pressure[s],2)*1.1;
    if(pressure[opp]) score-=15+3*pressure[opp];
    return score;
  }
  function plan(start,level=1){
    const s=start.side;
    let queue=[{g:start,line:[],score:0}];
    const width=level?12:3,noise=level?0.16:2.4;
    const remaining=(start.dice[0]?.n||0)-start.steps.length;
    for(let depth=0;depth<remaining;depth++){
      const candidates=[],unique=new Set();
      let active=false;
      for(const entry of queue){
        const options=moves(entry.g);
        if(!options.length){candidates.push(entry);continue;}
        active=true;
        for(const a of options){
          const g=applyMove(entry.g,a),line=entry.line.concat(a);
          if(g.winner!==null)return line;
          const key=g.b.map(p=>p?String(p.s)+p.t:'.').join('')+'|'+g.rights+'|'+g.done.slice().sort((x,y)=>x-y).join(',')+'|'+g.steps.some(m=>m.repeat);
          if(unique.has(key))continue;
          unique.add(key);
          candidates.push({g,line,score:evaluate(g,s)+Math.random()*noise});
        }
      }
      if(!active)break;
      candidates.sort((a,b)=>b.score-a.score);
      queue=candidates.slice(0,width);
    }
    return queue[0].line;
  }
  function botTurn(g,level){
    const line=plan(g,level);
    const score=(start,path)=>evaluate(path.reduce(applyMove,start),g.side);
    let best={line,score:score(g,line)};
    for(const power of new Set(g.reserve?.[g.side])){
      const charged=empower(g,power);
      if(charged===g)continue;
      const path=plan(charged,level),value=score(charged,path);
      if(value>best.score+.15)best={line:path,power,score:value};
    }
    return best;
  }
  return {initial,randomRoll,faces,sets,labels,isMode,mode,face,roll,empower,moves,take,next,record,pack,snapshot,replay,notation,coord,sides,dieTypes,typeNames,targets,threats,plan,botTurn,rightsFromHistory,waveLength,waveCount:waves.length};
})();
