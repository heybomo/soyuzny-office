// The workshop reads an optional finish. The rules engine never reads rewards.
const Vault=(()=>{
  'use strict';
  const tiers=['Обычный','Редкий','Эпический','Легендарный'];
  const ranks=['Новичок','Разведчик','Тактик','Хранитель','Стратег','Князь','Магистр','Гроссмейстер','Легенда Союза'];
  const rare=new Set(['ice','gzhel','storks','tea','berry','train','north','folk','iron','amber']);
  const epic=new Set(['heroes','kupala','orbit','honey','winter','tractors','capitals','ruby']);
  const legendary=new Set(['magma','glacier','fossil','nebula','mercury','tuber']);
  // Medallion, material, finish, progression counter, threshold, challenge and emblem.
  const prizes=[
    ['bronze','Первый марш','Литая бронза','#df9859',.61,1,'moves',5,'Сделайте 5 ходов',
      'M9 29H41V36H9ZM13 26L18 17H32L37 26ZM18 10A7 7 0 1 1 32 10A7 7 0 1 1 18 10Z'],
    ['jade','Острый глаз','Малахит','#29daa6',.72,1,'hits',3,'Возьмите 3 фигуры',
      'M25 2L47 20L25 39L3 20ZM25 9L11 20L25 31L39 20ZM25 15L31 20L25 25L19 20Z'],
    ['moon','Полный круг','Лунное серебро','#a7d6ff',.88,2,'games',1,'Завершите партию',
      'M36 5A18 18 0 1 0 43 29A17 17 0 0 1 36 5ZM35 8L38 15L45 18L38 21L35 28L32 21L25 18L32 15Z'],
    ['garnet','Триумф','Гранатовая эмаль','#ff4764',.82,2,'wins',1,'Победите в партии',
      'M5 8L17 17L25 3L33 17L45 8L39 29H11ZM12 32H38V37H12Z'],
    ['opal','Коронная охота','Огненный опал','#ffb526',.99,3,'kings',3,'Возьмите 3 королей',
      'M22 1H28V7H34V13H28V19H37L42 25L35 31H15L8 25L13 19H22V13H16V7H22ZM14 34H36V39H14Z'],
    ['amethyst','Наследие','Александрит','#c58cff',.96,3,'hits',32,'Возьмите 32 фигуры',
      'M25 1L30 13L46 8L37 20L46 32L30 27L25 39L20 27L4 32L13 20L4 8L20 13ZM25 12L17 20L25 28L33 20Z']
  ].map(([id,name,finish,accent,gloss,tier,key,goal,hint,path])=>
    ({id,name,finish,accent,gloss,tier,key,goal,hint,path}));
  const rarity=id=>tiers[prizes.find(p=>p.id===id)?.tier??(legendary.has(id)?3:epic.has(id)?2:rare.has(id)?1:0)];
  const counters=['rolls','moves','hits','games','wins','kings'];
  const rewards=[1,2,5,20,24,0];
  const empty=()=>Object.fromEntries(counters.map(k=>[k,0]));
  const valid=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const counts=v=>Object.fromEntries(counters.map(k=>[k,valid(v?.[k])]));
  function today(){
    const d=new Date();
    return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  }
  function missions(day){
    const rolls=4+day%3,moves=6+day%5,hits=1+day%2;
    return [
      {key:'rolls',label:'Броски кубика',goal:rolls,xp:20},
      {key:'moves',label:'Ходы фигурами',goal:moves,xp:30},
      day%3===0?{key:'games',label:'Завершённая партия',goal:1,xp:45}:
        {key:'hits',label:'Взятия фигур',goal:hits,xp:45}
    ];
  }
  const fresh=()=>({xp:0,date:today(),daily:empty(),total:empty(),matches:{},pin:null,finish:null,title:0});
  let options={},storeKey='',state=fresh(),memoryOnly=false;
  function save(){
    if(!options.persist||memoryOnly)return;
    try{localStorage.setItem(storeKey,JSON.stringify(state));globalThis.SoyuzSave?.changed();}
    catch{memoryOnly=true;}
  }
  function load(){
    if(!options.persist||memoryOnly)return;
    try{
      const data=JSON.parse(localStorage.getItem(storeKey));
      if(!data||typeof data!=='object')return;
      state={
        xp:valid(data.xp),date:valid(data.date),daily:counts(data.daily),total:counts(data.total),
        matches:data.matches&&typeof data.matches==='object'&&!Array.isArray(data.matches)?data.matches:{},
        pin:data.pin,finish:data.finish,title:valid(data.title)
      };
    }catch{ /* Corrupt or unavailable storage must not stop a game. */ }
  }
  function newDay(){
    const day=today();
    if(day===state.date)return false;
    state.date=day;state.daily=empty();return true;
  }
  function init(config){
    options=config;storeKey='shnardy.vault.1.'+(options.slot||'main');
    state=fresh();memoryOnly=false;load();
    if(newDay())save();
  }
  function level(){
    // The first tier costs 90 XP. Each following tier costs 20 XP more.
    const n=Math.floor((Math.sqrt(6400+40*state.xp)-80)/20);
    const at=i=>10*i*i+80*i;
    const available=Math.min(n+1,ranks.length);
    const name=ranks[(state.title<=available&&state.title||available)-1];
    return {number:n+1,name,available,done:state.xp-at(n),goal:at(n+1)-at(n)};
  }
  const summary=()=>{const l=level();return 'Ур. '+l.number+' · '+l.name;};
  const owned=p=>!!p&&state.total[p.key]>=p.goal;
  const earned=id=>prizes.find(p=>p.id===id&&owned(p));
  function equipped(){
    const p=earned(state.finish);
    return p?{id:p.id,accent:p.accent,gloss:p.gloss}:null;
  }
  function track(g,logs,side,matchId){
    if(!g||matchId===null||matchId===undefined||!Array.isArray(logs))return;
    // Reconnected clients can receive several turns at once. Sum eligible
    // actions first, then credit only growth beyond this game's high-water marks.
    // These marks survive midnight, reload, undo and replay of the current turn.
    load();
    let changed=newDay();
    const key='game:'+String(matchId);
    const prior=state.matches[key],now=empty();
    const add=turn=>{
      if(side!==null&&turn.side!==side)return;
      if(turn.dice?.length)now.rolls++;
      for(const move of turn.steps||[]){
        now.moves++;
        if(move.hit)now.hits++;
        if(move.hit?.t==='k')now.kings++;
      }
    };
    const active=g.dice?.length||g.steps?.length;
    for(const turn of logs){
      // Some room snapshots include the last play in both history and the
      // displayed turn. Only the displayed copy may still receive new steps.
      if(active&&g.ply!=null&&turn.ply===g.ply&&turn.side===g.side)continue;
      add(turn);
    }
    if(active)add(g);
    if((g.winner===0||g.winner===1)&&now.moves>0){
      now.games=1;
      if(side===null?g.resigned==null:g.winner===side)now.wins=1;
    }
    const before=missions(state.date).filter(m=>state.daily[m.key]<m.goal);
    const marks=counters.map((k,i)=>{
      const watermark=valid(prior?.[i]);
      const added=Math.max(0,now[k]-watermark);
      if(added){
        changed=true;
        state.daily[k]+=added;state.total[k]+=added;
        state.xp+=added*rewards[i];
      }
      return watermark+added;
    });
    if(!changed)return;
    state.matches[key]=marks;
    for(const m of before)if(state.daily[m.key]>=m.goal)state.xp+=m.xp;
    save();
  }
  function medal(p,large=false){
    const path=p?.path||'M25 2L31 14L45 16L35 25L38 38L25 31L12 38L15 25L5 16L19 14Z';
    return '<span class="vaultMedal'+(large?' grand':'')+'" aria-hidden="true" style="--metal:'+(p?.accent||'#edbf74')+'">'+
      '<svg viewBox="0 0 72 84"><path fill="#723140" d="M12 37H60L65 82L36 66L7 82Z"/>'+
      '<path fill="currentColor" d="M11 42L16 43L12 75L8 77ZM56 43L61 42L64 77L60 75Z"/>'+
      '<path fill="currentColor" d="M36 0L53 5L67 19L72 36L67 53L53 66L36 72L19 66L5 53L0 36L5 19L19 5Z"/>'+
      '<circle cx="36" cy="36" r="31" fill="#261d20" stroke="#fff4c9" stroke-width="1.5"/>'+
      '<circle cx="36" cy="36" r="27" stroke="currentColor" fill="none" stroke-dasharray="2 3"/>'+
      '<path transform="translate(11 16)" fill="currentColor" fill-rule="evenodd" d="'+path+'"/></svg></span>';
  }
  function bar(label,n,goal){
    return '<progress aria-label="'+label+'" max="'+goal+'" value="'+Math.min(goal,n)+'"></progress>';
  }
  function card(p){
    const unlocked=owned(p),wear=state.finish===p.id,show=state.pin===p.id;
    const value=Math.min(p.goal,state.total[p.key]);
    return '<article class="vaultCard'+(unlocked?' unlocked':'')+(wear?' wearing':'')+'" style="--metal:'+p.accent+'">'+
      '<div class="vaultTop">'+medal(p)+'<div><small>'+rarity(p.id)+'</small><b>'+p.name+'</b>'+
      '<span class="finishSample">'+p.finish+'</span></div></div>'+
      (unlocked?'<div class="vaultActions"><button type="button" class="outline" aria-pressed="'+show+'" data-pin="'+p.id+'" aria-label="На витрину · '+p.name+'">'+
        (show?'На витрине':'На витрину')+'</button><button type="button" class="outline" aria-pressed="'+wear+'" data-wear="'+p.id+'" aria-label="Отделка · '+p.finish+'">'+
        (wear?'Снять':'Надеть')+'</button></div>':
        '<div class="vaultLock"><span>'+p.hint+'</span><strong>'+value+' / '+p.goal+'</strong>'+bar(p.hint,value,p.goal)+'</div>')+'</article>';
  }
  function view(){
    const xp=level(),pin=earned(state.pin),finish=earned(state.finish);
    const titleOptions=ranks.slice(0,xp.available).map((name,i)=>
      '<option value="'+(i+1)+'"'+(state.title===i+1?' selected':'')+'>'+name+'</option>').join('');
    const quests=missions(state.date).map(m=>{
      const n=Math.min(state.daily[m.key],m.goal),done=n>=m.goal;
      return '<div class="vaultQuest'+(done?' complete':'')+'"><div><strong>'+m.label+'</strong><span>'+n+' / '+m.goal+'</span></div>'+
        bar(m.label,n,m.goal)+'<small>'+(done?'✓ Получено ':'')+'+'+m.xp+' опыта</small></div>';
    }).join('');
    return '<div class="vaultRank">'+medal(pin,true)+'<div><div class="vaultLine"><b>'+xp.name+'</b><strong>Уровень '+xp.number+'</strong></div>'+
      bar('До следующего уровня',xp.done,xp.goal)+'<div class="vaultLine"><span>'+xp.done+' / '+xp.goal+' опыта</span><span>Всего '+state.xp+'</span></div></div></div>'+
      '<div class="vaultPrefs"><label>Титул <select id="vaultTitle"><option value="0">По уровню</option>'+titleOptions+'</select></label>'+
      '<span>'+(pin?'Трофей «'+pin.name+'»':'Трофей не выбран')+'</span></div>'+
      '<h3>Задания дня <small>До полуночи</small></h3><div class="vaultDaily">'+quests+'</div>'+
      '<h3>Витрина трофеев <small>'+prizes.filter(owned).length+' из '+prizes.length+'</small></h3>'+
      '<div class="vaultHint" role="status">'+(finish?'На фигурах · '+finish.finish:'У фигур стандартная отделка')+
      '. Выберите трофей для витрины. «Надеть» добавит объёмное украшение и отделку на фигуры.</div>'+
      '<div class="vaultGrid">'+prizes.map(card).join('')+'</div>'+
      '<details><summary>Как получить опыт</summary><p>Бросок даёт 1 очко, ход — 2, взятие — ещё 5. Завершите партию хотя бы с одним своим ходом за 20 очков. Победа приносит ещё 24 очка. При игре вдвоём за одной доской считаются ходы обеих сторон.</p>'+
      '<p>Задания обновляются в полночь по местному времени. Награды начисляются автоматически. Каждый уровень до девятого открывает новый титул, каждый трофей — свой набор украшений для 3D-фигур.</p></details>'+
      '<div class="vaultHint">'+(options.persist&&!memoryOnly?'Прогресс сохранён на этом устройстве.':'Прогресс доступен до закрытия страницы.')+'</div>'+
      '<button class="action" data-done>К игре</button>';
  }
  function open(){
    load();if(newDay())save();
    options.modal('Моя коллекция','<section id="vaultPanel">'+view()+'</section>','vault');
    const panel=document.getElementById('vaultPanel');
    if(!panel)return;
    function update(selector){
      save();panel.innerHTML=view();
      panel.querySelector(selector)?.focus({preventScroll:true});
      options.refresh?.();
    }
    panel.onclick=e=>{
      const b=e.target.closest('button');
      if(!b)return;
      if(b.hasAttribute('data-done')){options.close();return;}
      load();
      const p=earned(b.dataset.pin||b.dataset.wear);
      if(!p)return;
      const key=b.dataset.pin?'pin':'finish';
      state[key]=state[key]===p.id?null:p.id;
      update('[data-'+(b.dataset.pin?'pin':'wear')+'="'+p.id+'"]');
    };
    panel.onchange=e=>{
      if(e.target.id!=='vaultTitle')return;
      load();
      const title=valid(Number(e.target.value));
      state.title=title<=level().available?title:0;
      update('#vaultTitle');
    };
  }
  return {init,track,open,rarity,equipped,summary};
})();
