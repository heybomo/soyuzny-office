(async()=>{
  'use strict';
  await window.SoyuzSave?.ready;
  const $=id=>document.getElementById(id),G=window.Gallop,c=$('scene').getContext('2d');
  const modal=$('panel'),key='soyuz.gallop.v1',media=matchMedia('(prefers-reduced-motion: reduce)');
  const allGames=$('allGames');
  const still=()=>data.still||media.matches,ico=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const flag=p=>'<i class="flag '+(p.kind==='bison'?'by':'ru')+'"></i>';
  const species=p=>p.kind==='bison'?'Зубр':'Медведь';
  const country=p=>p.kind==='bison'?'Беларусь':'Россия';
  const paint=p=>p.kind==='bison'?'red':'blue';
  let data,storage=true;
  try{data=G.load(JSON.parse(localStorage.getItem(key)));}catch{data=G.load();storage=false;}
  let audio,timer,m=null,pair=false,w=0,h=0,last=0,clock=0,dirty=true;
  const pet=()=>data.pets[data.chosen];
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data));window.SoyuzSave?.changed();}catch{storage=false;}
    document.documentElement.classList.toggle('quiet',still());
    dirty=true;
  }
  function toast(msg){
    $('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2250);
  }
  function play(notes){
    if(!data.sound||!window.AudioContext)return;
    try{
      audio??=new AudioContext();if(audio.state==='suspended')audio.resume();
      notes.forEach((f,i)=>{
        const osc=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+i*.088;
        osc.type='sine';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*1.07,t+.08);
        v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(.07,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+.19);
        osc.connect(v);v.connect(audio.destination);osc.start(t);osc.stop(t+.21);
      });
    }catch{}
  }
  function clashSound(){
    if(!data.sound||!audio)return;
    try{
      const ctx=audio,t=ctx.currentTime;
      const samples=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.23),ctx.sampleRate);
      const ys=samples.getChannelData(0);
      for(let j=0;j<ys.length;j++){
        const f=j/ctx.sampleRate;
        ys[j]=(2*Math.random()-1)*(.46*Math.exp(-32*f)+.17*Math.exp(-94*Math.abs(f-.057)));
      }
      const snap=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
      snap.buffer=samples;filter.type='lowpass';filter.frequency.value=3100;
      snap.connect(filter);filter.connect(ctx.destination);snap.start(t);
      for(const f of [132,239,486]){
        const osc=ctx.createOscillator(),v=ctx.createGain();
        osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.58,t+.19);
        v.gain.setValueAtTime(.105,t);v.gain.exponentialRampToValueAtTime(.001,t+.22);
        osc.connect(v);v.connect(ctx.destination);osc.start(t);osc.stop(t+.23);
      }
    }catch{}
  }
  function resize(){
    const d=Math.min(devicePixelRatio||1,2,2048/Math.max(1,c.canvas.clientWidth));
    w=c.canvas.clientWidth;h=c.canvas.clientHeight;
    c.canvas.width=Math.round(w*d);c.canvas.height=Math.round(h*d);c.setTransform(d,0,0,d,0,0);
    dirty=true;
  }
  function home(){
    $('money').textContent=data.gold;
    $('sound').innerHTML=ico(data.sound?'speaker':'mute');
    $('sound').setAttribute('aria-pressed',String(data.sound));
    $('pair').setAttribute('aria-pressed',String(pair));
    $('teams').innerHTML=data.pets.map((p,i)=>{
      const active=pair||i===data.chosen;
      return '<button class="team '+paint(p)+'" data-select="'+i+'" aria-pressed="'+active+'">'+
        '<span class="surname">'+country(p)+'</span><b>'+species(p)+' '+p.name+'</b>'+
        '<small>'+(pair?'Игрок '+(i+1):(active?ico('check')+' ':'')+G.breeds[p.kind][p.breed].name)+' · Ур. '+G.stats(p).level+'</small></button>';
    }).join('');
    dirty=true;
  }
  function choose(i){
    data.chosen=i;save();home();play([490,680]);
  }
  $('pair').onclick=()=>{
    pair=!pair;play([540]);home();
    toast(pair?'Один экран. Зубр слева, медведь справа.':'Вы играете против бота');
  };
  $('sound').onclick=()=>{data.sound=!data.sound;save();home();play([550,720]);};
  $('teams').onclick=e=>{
    const btn=e.target.closest('[data-select]');if(!btn)return;
    pair=false;choose(+btn.dataset.select);
  };
  let swipe;
  $('scene').onpointerdown=e=>{swipe=e.clientX;};
  $('scene').onpointerup=e=>{
    if(!m&&!pair&&swipe!==undefined){
      if(Math.abs(e.clientX-swipe)>36)choose(1-data.chosen);
      else if(e.clientY>h*.25&&e.clientY<h*.72)choose(e.clientX<w/2?0:1);
    }
    swipe=undefined;
  };
  // Keep the same link reachable even when a native dialog makes the stage inert.
  function placeGamesLink(){
    const bar=modal.open?$('modalHeading').parentElement:document.querySelector(m?'.hud':'.top');
    if(allGames.parentElement!==bar)bar.prepend(allGames);
  }
  function show(screen,title,content,closable=true){
    const same=modal.open&&modal.dataset.screen===screen;
    const top=same?modal.scrollTop:0;
    modal.dataset.screen=screen;
    $('inside').innerHTML='<header><h2 id="modalHeading">'+title+'</h2>'+
      (closable?'<button class="red disc x" aria-label="Закрыть" data-act="close">'+ico('close')+'</button>':'')+
      '</header>'+content;
    if(!modal.open)modal.showModal();
    placeGamesLink();
    modal.scrollTop=top;dirty=true;
  }
  const action=(act,title,tone='gold')=>'<button class="full '+tone+'" data-act="'+act+'">'+title+'</button>';
  function help(){
    show('help','Как играть',
      '<h3>Поймайте ритм</h3><div class="demo"><i class="zone"></i><i class="pin"></i></div>'+
      '<p>Нажмите, когда белая метка в зелёной зоне. Золотая середина даёт лучший результат.</p>'+
      '<p><b>Скачки · 300 м</b><br>Ловите ритм, чтобы разгоняться. Серия точных нажатий усиливает рывок.</p>'+
      '<p><b>Рыцарская дуэль</b><br>Два всадника с деревянными копьями мчатся навстречу. Нажмите один раз за заезд. Чтобы выбить соперника из седла, нужна точность от 65% и преимущество над ним. Если оба удержались, заезд повторяется. После пяти заездов без падений — ничья.</p>'+
      '<p><b>Породы и рост</b><br>Разгон даёт преимущество на старте, сила усиливает рывок, а выносливость продлевает его. В дуэли сначала важнее разгон, затем выносливость. Сила помогает в каждом заезде. Кормите зверя и участвуйте в заездах, чтобы он рос.</p>'+
      '<p class="callout">Играйте пробелом или касанием. В режиме «Вдвоём» нажимайте каждый со своей стороны экрана или клавишами A и L.</p>'+
      action('motion',data.still?'Включить эффекты':'Уменьшить движение','blue')+action('close','Понятно'));
  }
  $('info').onclick=help;
  const studio=window.GallopStudio;
  const suits=['Солнце','Дубрава','Иней','Корона'];
  const slots={
    mount:[['Попона',1],['Налобник',2],['Розетка',3]],
    runner:[['Кепка',4],['Кафтан',6],['Плащ',7],['Сапоги',8]],
    knight:[['Шлем',5],['Доспех',6],['Плащ',7],['Сапоги',8]]
  };
  const links={'#breeds':'breeds','#pets':'mount','#runner':'runner','#knight':'knight'};
  let role='mount',slot=-1,preview=-1;
  const firstSlot=tab=>tab==='breeds'?-3:tab==='mount'?-1:-4;
  const fullName=h=>h.name+' '+h.surname;
  const portrait=h=>'<i class="likeness" aria-hidden="true" style="background-position:'+h.cell%2*100+'% '+(h.cell>>1)*100+'%"></i>';
  function setZoom(zoom){
    const button=modal.querySelector('[data-act=zoom]');
    $('care').classList.toggle('closer',zoom);
    button.querySelector('use').setAttribute('href',zoom?'#far':'#zoom');
    button.setAttribute('aria-pressed',String(zoom));
    button.setAttribute('aria-label',zoom?'Отдалить':'Увеличить');
  }
  const forms=['Юниор','Атлет','Мастер','Богатырь'];
  const {levels,atLevel}=G;
  const inTraining=p=>preview<0?p:{...p,xp:atLevel(levels[preview])};
  function showBreeds(p,s){
    const sample=G.stats(inTraining(p)),index=sample.stage;
    const traits=[['power','Сила','Рывок'],['agility','Разгон','Старт'],['stamina','Выносливость','Финиш']];
    $('physique').innerHTML='<div class="grade"><small>'+(preview<0?'Уровень '+s.level:'Просмотр · Ур. '+sample.level)+
      '</small><strong>'+forms[index]+'</strong></div>'+
      '<div class="abilities">'+traits.map(([field,label,help])=>{
        const n=sample[field],delta=n-s[field];
        return '<div title="'+help+'"><div class="line"><span>'+label+'</span><b>'+n+
          (delta?'<em>'+(delta>0?'+':'')+delta+'</em>':'')+'</b></div>'+
          '<div class="meter"><i style="width:'+n+'%"></i></div></div>';
      }).join('')+'</div><div class="progression"><span>Стадии роста</span><div class="levels">'+
      levels.map((n,i)=>'<button data-form="'+i+'" aria-pressed="'+(i===index)+'" class="'+(i<=s.stage?'reached':'')+
        '" title="'+forms[i]+' · Ур. '+n+'">'+(i===s.stage?'Сейчас':'Ур. '+n)+'</button>').join('')+'</div></div>';
    $('perspective').textContent=preview<0?'':'Просмотр · '+forms[preview]+' · Ур. '+sample.level;
    $('breeds').innerHTML=G.breeds[p.kind].map(({name,trait},i)=>
      '<button data-breed="'+i+'" aria-pressed="'+(i===p.breed)+'"><i style="background-position-x:'+i*50+'%"></i>'+
      '<span>'+name+'<small>'+trait+'</small></span>'+ico('check')+'</button>').join('');
  }
  function stable(note='',feed=false,initial='mount'){
    const p=pet(),s=G.stats(p),fresh=!modal.open||modal.dataset.screen!=='pets';
    if(fresh){
      role=initial==='breeds'?'mount':initial;slot=firstSlot(initial);preview=-1;
      show('pets','Гардероб',
        '<div id="care"><div class="camp">'+
        data.pets.map((a,i)=>'<button data-pet="'+i+'" class="'+paint(a)+'">'+flag(a)+country(a)+'</button>').join('')+
        '</div><div class="wallet" id="purse"></div>'+
        '<section class="equipped"><h3 id="leftTitle">Экипировка</h3><div id="pieces"></div><div id="physique" hidden></div></section>'+
        '<div class="paddock"><div class="roles"><button data-role="breeds">Породы</button><button data-role="mount"></button><button data-role="runner">Гонщик</button><button data-role="knight">Рыцарь</button></div>'+
        '<div id="model" tabindex="0" role="group"><span>Готовим модель…</span></div>'+
        '<div id="perspective"></div><div class="orbit"><button data-act="left" aria-label="Повернуть влево">'+ico('arrow')+'</button>'+
        '<span>'+ico('rotate')+'360°</span><button data-act="right" aria-label="Повернуть вправо">'+ico('arrow')+'</button>'+
        '<button aria-label="Увеличить" data-act="zoom" aria-pressed="false">'+ico('zoom')+'</button></div></div>'+
        '<section class="closet"><h3 id="wearTitle"></h3>'+
        '<div class="suits">'+suits.map((name,i)=>'<button data-skin="'+i+'"><i style="background-position-y:'+i*100/3+'%"></i><b>'+name+'</b>'+ico('check')+'</button>').join('')+'</div>'+
        '<div id="cast" hidden>'+G.hosts.map(h=>
          '<button data-host="'+h.id+'">'+portrait(h)+'<span>'+h.name+'<small>'+h.surname+'</small></span>'+ico('check')+'</button>').join('')+
          '<button data-host="" id="classic">Классический облик'+ico('check')+'</button></div>'+
        '<div id="gearList"></div><div id="breeds" hidden></div><div role="status" id="respond"></div></section>'+
        '<div id="details"></div></div>');
      studio.open($('model'),p,still,role,slot===-4?-4:-1);
      setZoom(slot===-4);
    }else setZoom(studio.wear(inTraining(p),feed,role,slot===-4?-4:Math.max(-1,slot)));
    const focus=document.activeElement,wasFeed=focus?.dataset.act==='feed',buy=focus?.dataset.buy;
    const outfit=G.outfit(p,role),full=outfit.every(t=>t===outfit[0])?outfit[0]:-1;
    const selected=slot===-1?full:outfit[slot],upgrading=slot===-2;
    const breeding=slot===-3,casting=slot===-4,host=G.host(p,role);
    $('care').classList.toggle('human',role!=='mount');
    $('care').classList.toggle('casting',casting);
    $('cast').hidden=!casting;
    for(const node of $('cast').querySelectorAll('[data-host]')){
      node.setAttribute('aria-pressed',String(node.dataset.host===p[role+'Face']));
    }
    $('care').dataset.kind=p.kind;
    $('care').classList.toggle('breeding',breeding);
    $('modalHeading').textContent=breeding?'Породы':'Гардероб';
    $('leftTitle').textContent=breeding?'Показатели':'Экипировка';
    $('physique').hidden=!breeding;$('pieces').hidden=breeding;
    $('breeds').hidden=!breeding;$('perspective').hidden=!breeding;
    if(breeding)showBreeds(p,s);
    $('model').setAttribute('aria-label',(role==='mount'?species(p)+' '+p.name:role==='runner'?'Гонщик':'Рыцарь')+(host?' · '+fullName(host):'')+'. Поверните пальцем, мышью или стрелками.');
    modal.querySelector('button[data-role=mount]').textContent=species(p);
    for(const node of modal.querySelectorAll('[data-pet]'))node.setAttribute('aria-pressed',String(+node.dataset.pet===data.chosen));
    for(const node of modal.querySelectorAll('.roles button'))node.setAttribute('aria-pressed',String(node.dataset.role===(breeding?'breeds':role)));
    for(const node of modal.querySelectorAll('[data-skin]'))node.setAttribute('aria-pressed',String(+node.dataset.skin===selected));
    const piece=(n,name,index,style)=>{
      const icon=index==null?ico('saddle'):'<i style="background-position:'+index%3*50+'% '+Math.floor(index/3)*50+'%"></i>';
      return '<button data-slot="'+n+'" aria-pressed="'+(slot===n)+'">'+icon+'<span>'+name+'<small>'+style+'</small></span></button>';
    };
    const faceButton=role==='mount'?'':'<button data-slot="-4" aria-pressed="'+casting+'">'+
      (host?portrait(host):'<i class="original" style="background-position:'+(p.kind==='bear'?100:0)+'% '+(role==='knight'?100:0)+'%"></i>')+
      '<span>Лицо<small>'+(host?host.surname:'Классика')+'</small></span></button>';
    $('pieces').innerHTML=faceButton+piece(-1,'Комплект',0,suits[full]||'Свой набор')+
      slots[role].map(([name,index],i)=>piece(i,name,index,suits[outfit[i]])).join('')+
      (role==='mount'?piece(-2,'Улучшения',null,'Скорость +'+s.bonus+'%'):'');
    $('wearTitle').textContent=casting?'Ведущие':breeding?species(p)+' · '+p.name:upgrading?'Улучшения':slot===-1?'Комплекты':slots[role][slot][0];
    modal.querySelector('.suits').hidden=upgrading||breeding||casting;
    $('gearList').hidden=!upgrading;
    $('details').innerHTML='<div class="bio"><h3>'+species(p)+' '+p.name+'</h3><span>Ур. '+s.level+'</span></div>'+
      '<div class="growth"><div class="line"><span>'+(s.max?'Высший уровень':s.xp+' / '+s.need+' опыта')+'</span><span>Победы '+p.wins+' / '+p.games+'</span></div>'+
      '<div class="meter"><i style="transform:scaleX('+(s.max?1:s.xp/s.need)+')"></i></div></div>'+
      '<b>'+s.speed.toFixed(1).replace('.',',')+' м/с'+(s.bonus?' · +'+s.bonus+'%':'')+'</b>'+
      '<button class="green food" data-act="feed" '+(!data.apples||s.max?'disabled':'')+'>'+ico('apple')+data.apples+' · '+(s.max?'Максимум':data.apples?'Покормить':'За заезды')+'</button>';
    $('purse').innerHTML=ico('coin')+data.gold;
    if(upgrading)$('gearList').innerHTML=G.items.map((it,i)=>{
      const rank=p.gear[i],cost=G.price(p,i);
      return '<button class="gear" data-buy="'+i+'" '+(cost?'':'disabled')+'>'+
        ico(it.icon)+'<span><strong>'+it.title+' · '+rank+'/3</strong><small>'+it.tiers[Math.min(2,rank)]+
        (cost?' +'+it.speed+'%':' · Надето')+'</small></span><b>'+(cost?ico('coin')+cost:ico('check'))+'</b></button>';
    }).join('');
    $('respond').textContent=note||(casting?(host?fullName(host)+' · '+(role==='runner'?'Скачки':'Дуэль'):'Классический облик'):breeding?(preview<0?'Смена породы сохраняет опыт.':'«Сейчас» вернёт вашего зверя.'):upgrading?'Покупка сразу повышает скорость.':
      role==='runner'?'Гонщик участвует в скачках.':role==='knight'?'Рыцарь участвует в дуэлях.':'Костюмы можно менять бесплатно.');
    if(breeding&&focus?.dataset.form!=null)$('physique').querySelector('[data-form="'+focus.dataset.form+'"]').focus({preventScroll:true});
    else if(breeding&&focus?.dataset.breed!=null)$('breeds').querySelector('[data-breed="'+p.breed+'"]').focus({preventScroll:true});
    else if(wasFeed)$('details').querySelector('button').focus({preventScroll:true});
    else if(buy!=null)$('gearList').querySelector('[data-buy="'+buy+'"]').focus({preventScroll:true});
    else if(focus?.dataset.slot!=null)$('pieces').querySelector('[data-slot="'+slot+'"]').focus({preventScroll:true});
  }
  $('pets').onclick=()=>stable();
  $('bloodline').onclick=()=>stable('',false,'breeds');
  modal.addEventListener('close',()=>{
    if(!modal.open){studio.close();placeGamesLink();}
    if(links[location.hash])history.replaceState(null,'',location.pathname+location.search);
  });
  function pause(){
    if(!m||m.end||modal.open)return;
    show('pause','Пауза',action('close','Продолжить')+action('quit','Завершить без награды','blue'),false);
  }
  $('break').onclick=pause;
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  modal.onclick=e=>{
    if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();return;}
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.pet!=null){preview=-1;choose(+b.dataset.pet);stable();return;}
    if(b.dataset.role){
      const breeds=b.dataset.role==='breeds';
      preview=-1;role=breeds?'mount':b.dataset.role;slot=firstSlot(b.dataset.role);stable();return;
    }
    if(b.dataset.host!=null){
      if(G.selectHost(data,role,b.dataset.host)){
        save();play([490,730]);stable(storage?'':'Выбор действует до закрытия игры');
      }
      return;
    }
    if(b.dataset.form!=null){
      const n=+b.dataset.form;
      preview=n===G.stats(pet()).stage||n===preview?-1:n;
      stable();return;
    }
    if(b.dataset.breed!=null){
      if(G.selectBreed(data,+b.dataset.breed)){
        preview=-1;save();play([430,575]);home();stable('Порода выбрана · Опыт сохранён');
      }
      return;
    }
    if(b.dataset.slot!=null){slot=+b.dataset.slot;stable();return;}
    if(b.dataset.skin!=null){
      const i=+b.dataset.skin;
      if(G.wear(data,role,slot,i)){
        save();play([490,730]);stable('Выбрано «'+suits[i]+'»'+(storage?' · Сохранено':''));
      }
      return;
    }
    if(b.dataset.buy!=null){
      const i=+b.dataset.buy;
      if(!G.buy(data,i)){$('respond').textContent='Не хватает монет. Участвуйте в скачках или дуэлях.';play([160]);return;}
      play([520,660,840]);save();home();stable('Надето! Скорость выросла на '+G.items[i].speed+'%.');return;
    }
    switch(b.dataset.act){
      case 'left':studio.turn(Math.PI/6);break;
      case 'right':studio.turn(-Math.PI/6);break;
      case 'zoom':setZoom(studio.magnify());break;
      case 'feed':{
        preview=-1;const before=G.stats(pet()),xp=pet().xp;
        if(!G.feed(data))return;
        play([390,560,780]);save();home();const now=G.stats(pet());
        stable(before.stage!==now.stage?'Новая стадия · '+forms[now.stage]:before.level<now.level?'Новый уровень! +2% к скорости.':'Опыт +'+(pet().xp-xp)+' · Сила +'+(now.power-before.power),true);break;
      }
      case 'motion':data.still=!data.still;save();help();break;
      case 'quit':quit();break;
      case 'again':start(m.mode);break;
      case 'gear':quit();stable();break;
      case 'close':dismiss();break;
    }
  };
  function dismiss(){
    if(m?.end){quit();return;}
    modal.close();last=performance.now();dirty=true;
  }
  function quit(){
    trackCast.release();loading=false;modal.close();m=null;$('play').hidden=true;$('home').hidden=false;home();last=performance.now();
    placeGamesLink();
  }
  function results(){
    const previous=m.players.map(r=>G.stats(r.p));
    const prize=G.reward(data,m),[a,b]=m.players;
    save();home();
    const won=m.winner===0||m.pair&&m.winner===1;
    play(won?[480,600,720,960]:[480,390,300]);
    const title=m.winner<0?'Ничья':m.pair?'Победа · '+m.players[m.winner].p.name:won?'Победа!':'Победа соперника';
    const line=r=>m.mode==='duel'?(r.accuracy??0)+'%':Math.min(300,Math.round(r.pos))+' м';
    const names=m.players.map(({p})=>G.host(p,m.mode==='duel'?'knight':'runner'));
    const verdict=m.mode==='race'?'':m.fallen<0?'Оба рыцаря удержались в седле':
      'Всадник '+(m.players[m.fallen].p.kind==='bear'?'на медведе':'на зубре')+' выбит из седла';
    show('result',title,(verdict?'<h3>'+verdict+'</h3><p>Точность в последнем заезде</p>':'')+
      '<h3>'+a.p.name+' '+line(a)+' – '+line(b)+' '+b.p.name+'</h3>'+
      (names.some(Boolean)?'<p class="finishers">'+names.map((h,i)=>h?portrait(h)+fullName(h):m.players[i].bot?'Бот':'Игрок '+(i+1)).join('<span> · </span>')+'</p>':'')+
      '<p>'+(m.mode==='race'?'Время '+m.elapsed.toFixed(1).replace('.',',')+' с · Рывки '+a.hits+' / '+b.hits:'Заездов на арене · '+m.round)+'</p>'+
      (prize.active?'<div class="prize">'+ico('coin')+'+'+prize.gold+' '+ico('apple')+'+1</div>'+
      prize.gained.map((x,i)=>{
        const stats=G.stats(m.players[i].p),up=stats.power-previous[i].power;
        return '<p>'+x.name+' · '+(x.amount?'+'+x.amount+' опыта':'Макс. уровень')+(x.level?' · Уровень '+x.level+'!':'')+
          (stats.stage!==previous[i].stage?'<br>Новая стадия · '+forms[stats.stage]:'')+
          (up?'<br>Сила, разгон и выносливость +'+up:'')+'</p>';
      }).join(''):
      '<p>Для награды попадите в зелёную зону. Нажмите на шкалу, когда белая метка окажется в центре.</p>')+
      action('again','Ещё раз')+action('gear','Гардероб','green')+action('quit','На главную','blue'),false);
  }
  const trackCast=window.GallopTrack;
  let loading=false;
  let refs=[],previousSignal='';
  function start(mode){
    clearTimeout(timer);$('toast').textContent='';
    modal.close();m=G.match(data,mode,pair);last=performance.now();previousSignal='';
    $('home').hidden=true;$('play').hidden=false;
    placeGamesLink();
    const duel=mode==='duel';
    $('play').classList.toggle('tournament',duel);
    $('score').innerHTML=m.players.map(({p,bot},i)=>{
      const h=G.host(p,duel?'knight':'runner');
      const label=h?h.surname+'<span class="scoreBreed"> · '+p.name+'</span>':
        p.name+(bot?' · бот':'')+'<span class="scoreBreed"> · '+G.breeds[p.kind][p.breed].name+'</span>';
      return '<div class="'+paint(p)+'"><header>'+flag(p)+(h?portrait(h):'')+'<strong>'+label+'</strong><b id="num'+i+'"></b></header>'+
        '<div class="meter"><i class="'+(p.kind==='bear'?'ice':'')+'" id="bar'+i+'"></i></div></div>';
    }).join('');
    $('pads').innerHTML=m.players.map(({p,bot,target},i)=>bot?'':'<button class="pad '+paint(p)+'" id="pad'+i+'">'+
      '<span class="track"><i class="zone" id="aim'+i+'"></i><i class="pin" id="pin'+i+'"></i></span>'+
      '<label><span id="label'+i+'"></span><kbd>'+(pair?(i?'L':'A'):'Пробел')+'</kbd></label></button>').join('');
    refs=m.players.map(({p,bot},i)=>{
      const pad=$('pad'+i);
      if(!bot){
        pad.onpointerdown=e=>{if(e.button===0){e.preventDefault();tap(i);}};
        pad.onclick=e=>{if(e.detail===0)tap(i);};
      }
      return {num:$('num'+i),bar:$('bar'+i),pad,label:$('label'+i),pin:$('pin'+i),aim:$('aim'+i),
        action:pair?species(p):duel?'Удержаться':'Разгон'};
    });
    $('scene').onpointerdown=e=>{
      if(!m){swipe=e.clientX;return;}
      if(e.button===0)tap(m.pair&&e.clientX>w/2?1:0);
    };
    const current=m;
    loading=true;
    $('signal').textContent='На старт…';
    trackCast.prepare(current,duel?Math.min(.645*w,h*.635):Math.min(.59*w,h*.46)).then(()=>{
      if(current!==m)return;
      loading=false;last=performance.now();update();play([450]);dirty=true;
    }).catch(()=>{
      if(current!==m)return;
      quit();toast('Не удалось загрузить участников. Проверьте соединение и обновите игру.');
    });
  }
  for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>start(b.dataset.mode);
  function tap(i){
    if(!m||loading||modal.open||!G.hit(m,i))return;
    const a=m.players[i],ok=m.mode==='race'?!!a.chain:a.accuracy>=65;
    play(ok?[620,850]:[230]);
    update();
  }
  function txt(node,s){if(node.textContent!==s)node.textContent=s;}
  function update(){
    const duel=m.mode==='duel';
    let msg=m.time<0?String(Math.ceil(-m.time)):m.time<.38?'Вперёд!':'';
    if(duel){
      const seconds=Math.max(1,Math.ceil(m.until-m.time));
      const held=m.players.every(a=>a.bot||a.accuracy!==null);
      msg=loading?'На старт…':m.clash?m.judge:m.time<0?
        (m.round===1?'Рыцарская дуэль · '+Math.ceil(-m.time):'Заезд '+m.round):
        held?'Заезд '+m.round+' · '+seconds+' с':m.time<.38?'Вперёд!':
        m.round===1&&m.time<1.6?'Жми в зелёной зоне!':'Заезд '+m.round+' · '+seconds+' с';
      if(m.clash&&!m.sounded){m.sounded=true;clashSound();}
      if(!m.clash)m.sounded=false;
    }else if(m.time>=.38&&m.time<3&&!m.players[0].hits)msg='Жми в зелёной зоне!';
    if(msg!==previousSignal){
      if(msg==='Вперёд!')play([900]);
      else if(m.time<0)play([400]);
      txt($('signal'),msg);previousSignal=msg;
    }
    for(let i=0;i<2;i++){
      const a=m.players[i],r=refs[i];
      const accuracy=a.accuracy??0;
      txt(r.num,duel?(a.accuracy===null&&!m.clash?'—':accuracy+'%'):Math.min(300,Math.floor(a.pos))+' м');
      r.bar.style.transform='scaleX('+Math.min(1,duel?accuracy/100:a.pos/300)+')';
      if(a.bot)continue;
      if(r.target!==a.target){r.target=a.target;r.aim.style.left=(100*a.target)+'%';}
      r.pin.style.transform='translateX('+(100*G.marker(m,a))+'%)';
      const fixed=duel&&a.accuracy!==null;
      r.pin.hidden=!!(duel&&m.clash&&!fixed);
      const label=duel?(fixed?(accuracy>=65?'Точно!':'Мимо')+' '+accuracy+'%':m.clash?'Пропуск':r.action):
        a.pop>0?a.feedback:r.action;
      txt(r.label,label);
      const state=fixed?(a.accuracy>=65?'good':'miss'):a.pop>0?(a.chain?'good':'miss'):'';
      if(r.pad.dataset.hit!==state)r.pad.dataset.hit=state;
    }
  }
  function embers(t){
    if(still())return;
    c.globalCompositeOperation='lighter';
    for(let i=0;i<42;i++){
      const p=(t*.092+i*.1337)%1,x=(i*313.095%w)+Math.sin(i+t+p*3)*12+33*p;
      const y=h*(1.08-p*.63);
      c.fillStyle=i%3?'#ff8e35':'#ffce87';c.globalAlpha=.6*Math.sin(Math.PI*p)**2;
      c.beginPath();c.ellipse(x,y,i%3?.86:1.55,i%3?1.9:3.3,.52,0,Math.PI*2);c.fill();
    }
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }
  function draw(){
    if(!m){
      c.clearRect(0,0,w,h);
      embers(clock);return;
    }
    const quiet=still(),duel=m?.mode==='duel',t=quiet?0:clock;
    const size=Math.min(w*.59,h*.46),lead=m?Math.max(m.players[0].pos,m.players[1].pos):0;
    const x0=Math.max(.18*w,size*.45),finish=w*.75,unit=Math.max(w/40,h/36);
    const focus=x0+Math.min(1,lead/28)*(.55*w-x0);
    const track=Math.max(0,Math.min(lead*unit-focus+x0,300*unit-finish+x0));
    if($('field').naturalWidth)window.GallopLand.draw(c,{width:w,height:h,phase:t,scroll:quiet?0:track,arena:duel});
    else{c.fillStyle='#594336';c.fillRect(0,0,w,h);}
    if(!duel){
      const endX=300*unit-track+x0;
      if(endX<w+50){
        const q=h*.33/14;
        for(let j=0;j<14;j++)for(let i=0;i<2;i++){
          c.fillStyle=(j+i)%2?'white':'#294a76';c.fillRect(endX+i*q,h*.556+q*j,q+.5,q+.5);
        }
      }
      for(let i=1;i>=0;i--){
        const r=m.players[i],x=Math.max(x0,(r.pos*unit-track+x0));
        // Two separate lanes keep the two racers legible even at a photo finish.
        const y=h*(i?.588:h<550?.796:.83);
        trackCast.draw(c,i,x,y,size*(i?.886:1),m,t,quiet);
      }
    }else{
      if(!loading)window.GallopTournament.draw(c,w,h,m,t,quiet);
    }
  }
  function frame(now){
    requestAnimationFrame(frame);
    const dt=(now-last)/1000;
    if(document.hidden||(!dirty&&(!m||modal.open)&&(still()||modal.open||dt<1/30)))return;
    last=now;dirty=false;
    const delta=Math.min(.12,Math.max(0,dt));
    if(!modal.open)clock+=delta;
    if(m&&!modal.open&&!m.end&&!loading){
      G.advance(m,delta);update();
      if(m.end)results();
    }
    draw();
    if(m&&!loading&&m.time<-.1&&!modal.open&&!still())trackCast.preheat();
  }
  addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(m){
      if(e.key==='Escape'){pause();return;}
      if(['KeyA','KeyL','Space','ArrowLeft','ArrowRight'].includes(e.code)){
        e.preventDefault();if(!e.repeat)tap(m.pair&&['KeyL','ArrowRight'].includes(e.code)?1:0);
      }
    }else if(!pair&&['ArrowLeft','ArrowRight'].includes(e.code)&&!e.repeat)choose(1-data.chosen);
  });
  document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)pause();});
  addEventListener('resize',resize);media.addEventListener('change',()=>{dirty=true;});
  window.Telegram?.WebApp?.ready?.();
  document.documentElement.classList.toggle('quiet',still());
  resize();home();requestAnimationFrame(frame);
  function wardrobeLink(){
    if(links[location.hash]&&!m&&!modal.open)stable('',false,links[location.hash]);
  }
  window.addEventListener('hashchange',wardrobeLink);
  wardrobeLink();
  if(!storage)toast('Сохранение на устройстве недоступно.');
})();
