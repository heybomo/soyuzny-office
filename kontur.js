(async()=>{
  'use strict';
  await window.SoyuzSave?.ready;
  const engine=window.Circuit,art=window.CircuitArt;
  const $=id=>document.getElementById(id);
  const field=$('map'),ctx=field.getContext('2d',{alpha:false}),menu=$('menu');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const modes={easy:'Лёгкий',normal:'Обычный',hard:'Сложный'};
  const qualities={eco:'Экономная',high:'Высокая',ultra:'Ультра'};
  const key='kontur.v1';
  function load(){
    try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}
  }
  const saved=load(),prefs={
    sound:saved.sound!==false,vibration:saved.vibration!==false,effects:saved.effects!==false,
    difficulty:Object.hasOwn(modes,saved.difficulty)?saved.difficulty:'normal',
    quality:Object.hasOwn(qualities,saved.quality)?saved.quality:'high',
    checkpoint:Object.hasOwn(modes,saved.difficulty)?engine.readCheckpoint(saved.checkpoint):null,
    records:Object.fromEntries(Object.keys(modes).map(k=>[k,Math.max(0,Number(saved.records?.[k])||0)]))
  };
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs));window.SoyuzSave?.changed();}catch{}};
  const motion=()=>prefs.effects&&!media.matches;
  const fmt=n=>n.toLocaleString('ru-RU'),pad=n=>String(n).padStart(2,'0');
  const keys=new Set(),directions={
    ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1],
    KeyA:[-1,0],KeyD:[1,0],KeyS:[0,1],KeyW:[0,-1]
  };
  let s=engine.resume(prefs.difficulty,prefs.checkpoint),started=false,paused=false,view='';
  let last=0,painted=-Infinity,clock=0,changed=true,ending=0,dirtyScore=false;
  let aim=null,stick=null,touch=null,shot=null,pulse=false,queued=null;
  let notifyUntil=0,notice='',runBest=prefs.records[prefs.difficulty];
  const playing=()=>started&&!paused&&!menu.open&&s.status==='playing';
  function icons(host=document){
    for(const canvas of host.querySelectorAll('canvas[data-art]'))art.icon(canvas.getContext('2d'),canvas.dataset.art,0);
  }
  function text(id,value){
    const node=$(id);
    if(node.textContent!==String(value))node.textContent=String(value);
  }
  function symbol(id,name){$(id).querySelector('use').setAttribute('href','#i-'+name);}
  function muteIcon(){
    const a=$('audio');a.title=prefs.sound?'Выключить звук':'Включить звук';
    a.setAttribute('aria-label',a.title);symbol('audio',prefs.sound?'sound':'muted');
  }
  let audio;
  function enableAudio(){
    if(!prefs.sound)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function tone(f,end,length,volume=.05,delay=0,wave='sine'){
    if(!audio||!prefs.sound)return;
    const oscillator=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
    oscillator.type=wave;oscillator.frequency.setValueAtTime(f,t);
    oscillator.frequency.exponentialRampToValueAtTime(end,t+length);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(t);oscillator.stop(t+length+.01);
  }
  function chord(notes){
    notes.forEach((f,i)=>tone(f,f,.42,.055,.086*i,'triangle'));
  }
  function buzz(ms){
    if(!prefs.vibration)return;
    try{navigator.vibrate?.(ms);}catch{}
  }
  function flash(el,frames,duration){
    if(motion())el.animate?.(frames,{duration,easing:'ease-out'});
  }
  function banner(value){
    text('banner',value);
    flash($('banner'),[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.67},{opacity:0}],1040);
  }
  function notify(value,seconds=2){
    notice=value;notifyUntil=s.time+seconds;
  }
  function events(list){
    let crack=false;
    for(const e of list){
      switch(e.type){
        case 'collect': {
          const f=[522,659,784,988,1174][(e.combo-1)%5];
          tone(f,f*1.04,.21,.057);tone(f*2,f*2.08,.17,.025,.05);
          flash($('collected'),[{color:'#fff',transform:'scale(1.16)'},{color:'#fff',transform:'none'}],210);
          break;
        }
        case 'pulse':
          tone(630,83,.27,.078,0,'triangle');tone(160,49,.31,.063);buzz(12);break;
        case 'break':if(!crack){tone(265,57,.15,.043,.039,'square');crack=true;}break;
        case 'kill':tone(304,37,.34,.072,0,'triangle');buzz(26);break;
        case 'hit':tone(405,105,.24,.048);notify('Патруль оглушён. Ещё один импульс!');break;
        case 'damage': {
          const msg=e.target==='base'?'База под ударом!':'Знак повреждён!';
          notify(msg+' Оттесните патруль импульсом.');banner(msg);
          flash($('impact'),[{opacity:.94},{opacity:0}],370);
          tone(175,63,.32,.067,0,'sawtooth');buzz([45,40,52]);break;
        }
        case 'shield':
          chord([784,988,1175]);notify('Серия из пяти! База под щитом, импульс готов.',2.5);
          break;
        case 'bonus': {
          const message={repair:'Здоровье знака и базы восстановлено',shield:'Защитный щит на 7 секунд',
            power:'Усиленный импульс на 8 секунд',speed:'Ускорение на 7 секунд'}[e.kind];
          if(message){notify(message);banner(message);}
          chord([587,784,1175]);buzz(18);break;
        }
        case 'clear':case 'won':chord(e.type==='won'?[523,659,784,1046,1318,1568]:[392,494,587,784]);buzz([28,60,28]);break;
        case 'lost':chord([330,247,196,131]);buzz(95);break;
      }
    }
  }
  function health(who,id,value){
    const p=s[who],node=$(id);
    const stamp=p.hp+'/'+p.maxHp;
    if(node.dataset.hp!==stamp){
      node.dataset.hp=stamp;
      node.innerHTML=Array.from({length:p.maxHp},(_,i)=>'<i'+(i<p.hp?' class="lit"':'')+'></i>').join('');
      text(value,p.hp+' / '+p.maxHp);
      node.closest('.gauge').classList.toggle('low',p.hp<=1);
    }
    node.closest('.gauge').classList.toggle('protected',p.shield>0);
  }
  function status(){
    if(!started&&prefs.checkpoint)return 'Продолжите с начала сектора '+pad(s.level)+'. Очки и здоровье сохранены.';
    if(!started)return 'Соберите все кристаллы и защитите базу от патрулей.';
    if(notifyUntil>s.time)return notice;
    const p=s.player;
    if(p.power>0)return 'Усиленный импульс · '+Math.ceil(p.power)+' с';
    if(s.base.shield>0)return 'База под щитом · '+Math.ceil(s.base.shield)+' с';
    if(p.speedBoost>0)return 'Ускорение · '+Math.ceil(p.speedBoost)+' с';
    if(s.enemies.some(e=>e.windup>0))return 'Патруль у базы. Выпустите импульс!';
    if(s.crystals===1)return 'Остался последний кристалл.';
    return 'Импульс бьёт в четыре стороны. Удерживайте для повторения.';
  }
  function hud(){
    const p=s.player;
    if(s.score>prefs.records[s.difficulty]){
      prefs.records[s.difficulty]=s.score;dirtyScore=true;
    }
    text('best',fmt(prefs.records[s.difficulty]));text('miniBest','Рекорд '+fmt(prefs.records[s.difficulty]));
    text('points',fmt(s.score));text('combo','×'+s.combo);$('combo').hidden=s.combo<2;
    text('collected',(s.total-s.crystals)+' / '+s.total);
    if($('loot').max!==s.total)$('loot').max=s.total;
    if($('loot').value!==s.total-s.crystals)$('loot').value=s.total-s.crystals;
    health('player','lives','heroLife');health('base','armor','baseLife');
    text('hint',status());
    const charging=started&&p.charge<.999;
    $('action').classList.toggle('charging',charging);
    if(charging)$('action').style.setProperty('--charge',String(p.charge));
    text('actionText',started?(charging?p.cooldown.toFixed(1).replace('.',',')+' с':'Импульс'):prefs.checkpoint?'Продолжить':'Начать');
  }
  function level(){
    text('level','Сектор '+pad(s.level)+' / '+pad(s.levels));text('stage',s.title);text('mode',modes[s.difficulty]);
    $('stages').innerHTML=Array.from({length:s.levels},(_,i)=>'<i class="'+(i===s.level-1?'current':i<s.level?'past':'')+'"></i>').join('');
    symbol('action',started?'pulse':'play');
    $('action').setAttribute('aria-label',started?'Выпустить импульс':prefs.checkpoint?'Продолжить игру':'Начать игру');
    $('pause').disabled=!started;
    notifyUntil=0;hud();changed=true;
  }
  function begin(){
    if(menu.open||s.status!=='playing'||paused)return false;
    enableAudio();
    if(!started){
      started=true;last=performance.now();level();
      chord([392,523,784]);banner(s.title);
    }
    return true;
  }
  function resetInput(){
    keys.clear();stick=touch=shot=queued=aim=null;pulse=false;$('thumb').style.transform='';
  }
  function saveScore(){if(dirtyScore){save();dirtyScore=false;}}
  function saveCheckpoint(point){
    if(point||prefs.checkpoint){prefs.checkpoint=point;dirtyScore=true;}
    saveScore();
  }
  function reset(){
    saveCheckpoint(null);dismiss();resetInput();ending=0;
    s=engine.create({difficulty:prefs.difficulty});runBest=prefs.records[s.difficulty];
    started=false;paused=false;begin();
  }
  function dismiss(){
    view='';menu.close();paused=false;last=performance.now();changed=true;
    if(started)field.focus({preventScroll:true});
  }
  const primary=(id,label)=>'<button class="primary" data-act="'+id+'">'+label+'<svg><use href="#i-next"/></svg></button>';
  const secondary=(id,label)=>'<button data-act="'+id+'">'+label+'</button>';
  const icon=id=>'<canvas width="96" height="96" data-art="'+id+'" aria-hidden="true"></canvas>';
  function show(type,title,body,locked=false){
    view=type;paused=true;resetInput();saveScore();
    text('dialogTitle',title);$('content').innerHTML=body;
    $('close').hidden=locked;
    icons($('content'));
    if(!menu.open)menu.showModal();
    menu.scrollTop=0;
    ($('content').querySelector('.primary')||$('close')).focus({preventScroll:true});
  }
  function help(){
    const item=(type,label,info)=>'<div class="guideItem">'+icon(type)+'<p><b>'+label+'.</b> '+info+'</p></div>';
    show('help','Как играть',item('player','Ведите знак','Стрелки, WASD или джойстик. Нажмите на свободную клетку, чтобы пройти к ней. Можно вести указатель по полю.')+
      item('crystal','Собирайте кристаллы','Соберите все кристаллы в каждом из шести секторов. За каждые пять в серии база получает щит, а импульс сразу заряжается.')+
      item('enemy','Остановите патрули','Нажмите пробел, правую кнопку мыши или «Импульс». Волна летит на четыре клетки во все стороны и разбивает треснувшие блоки. Тяжёлым патрулям нужно два попадания.')+
      item('base','Защитите базу','Берегите синюю базу в центре и свой знак. Если здоровье одного из них кончится, игра завершится.')+
      '<p>Подбирайте бонусы ремонта, щита, скорости и силы импульса. Для паузы нажмите Esc.</p>'+primary('resume',started?'Продолжить':'К игре'));
  }
  function pause(){
    if(!playing())return;
    show('pause','Пауза','<div class="outcome">'+icon('player')+'<div><small>'+s.title+'</small><b>'+fmt(s.score)+'</b>очков</div></div>'+
      primary('resume','Продолжить')+secondary('settings','Настройки')+secondary('restart','Новая игра'));
  }
  function settings(){
    const choice=(name,label,options)=>'<label class="setting">'+label+'<select id="'+name+'">'+
      Object.entries(options).map(([v,n])=>'<option value="'+v+'"'+(prefs[name]===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>';
    const toggle=(name,label)=>'<label class="setting">'+label+'<input type="checkbox" id="'+name+'" '+(prefs[name]?'checked':'')+'></label>';
    show('settings','Настройки',choice('difficulty','Сложность',modes)+
      '<p id="difficultyNote">Рекорд хранится отдельно для каждой сложности.</p>'+
      choice('quality','Графика',qualities)+toggle('effects','Световые эффекты')+toggle('sound','Звук')+
      (navigator.vibrate?toggle('vibration','Вибрация'):'')+primary('apply','Применить')+
      (started||prefs.checkpoint?secondary('restart','Новая игра'):''));
    $('difficulty').onchange=()=>{
      const replacing=(started||prefs.checkpoint)&&$('difficulty').value!==s.difficulty;
      text('difficultyNote',replacing?'Смена сложности начнёт новую игру.':'Рекорд хранится отдельно для каждой сложности.');
      $('content').querySelector('.primary').innerHTML=replacing?'Начать заново':'Применить';
    };
  }
  function finish(){
    const lost=s.status==='lost',won=s.status==='won';
    const title=lost?'Игра окончена':won?'Контур защищён!':'Сектор пройден';
    const caption=lost?(s.reason==='base'?'Патрули захватили базу.':'Знак потерял весь запас здоровья.'):
      won?'Вы защитили базу во всех шести секторах.':'Дальше — «'+engine.names[s.level]+'». Знак восстановит одну единицу здоровья, база — две.';
    show('finish',title,'<div class="outcome">'+icon(lost?'enemy':won?'base':'crystal')+'<div><small>'+
      (s.score>runBest?'Новый рекорд':'Очки')+'</small><b>'+fmt(s.score)+'</b>Лучшая серия · '+s.bestCombo+'</div></div>'+
      '<p>'+caption+'</p><p>Кристаллы сектора · '+(s.total-s.crystals)+' / '+s.total+'<br>Патрули остановлены · '+s.defeated+'</p>'+
      (s.status==='clear'?primary('next','Следующий сектор'):primary('new','Сыграть ещё'))+
      '<div class="sisters"><a href="./index.html">Все игры</a><a href="./ferma.html">Три двора</a><a href="./puziblinchiki.html">Пузиблинчики</a><a href="./shnardy.html?start=1">Шнарды</a></div>',true);
  }
  function back(){
    if(view==='finish')return;
    if(view==='restart'&&started){pauseMenu();return;}
    dismiss();
  }
  function pauseMenu(){
    paused=false;menu.close();pause();
  }
  $('content').onclick=e=>{
    const action=e.target.closest('button')?.dataset.act;
    if(!action)return;
    enableAudio();
    if(action==='resume')dismiss();
    if(action==='settings')settings();
    if(action==='restart')show('restart','Начать заново?','<p>Текущая игра завершится. Рекорд сохранится.</p>'+primary('new','Новая игра')+secondary('resume','Продолжить текущую'));
    if(action==='new')reset();
    if(action==='next'){engine.next(s);dismiss();level();banner(s.title);chord([440,660]);}
    if(action==='apply'){
      const old=prefs.difficulty;
      for(const k of ['difficulty','quality'])prefs[k]=$(k).value;
      for(const k of ['sound','effects','vibration'])if($(k))prefs[k]=$(k).checked;
      if(old!==prefs.difficulty)prefs.checkpoint=null;
      save();muteIcon();resize();enableAudio();tone(603,803,.09);
      if(old!==prefs.difficulty){
        if(started)reset();
        else{s=engine.create({difficulty:prefs.difficulty});runBest=prefs.records[s.difficulty];dismiss();level();}
      }else dismiss();
    }
  };
  menu.oncancel=e=>{e.preventDefault();back();};$('close').onclick=back;
  $('pause').onclick=pause;$('help').onclick=help;$('mode').onclick=$('options').onclick=settings;
  $('audio').onclick=()=>{prefs.sound=!prefs.sound;save();muteIcon();enableAudio();tone(557,744,.16);};

  // Pointer destinations use an unweighted path through walkable cells.
  // Never send the cursor through a solid wall or through the protected core.
  function pathInput(){
    const x=Math.floor(s.player.x),y=Math.floor(s.player.y),src=x+y*17;
    if(src===aim.cell){aim=null;return [0,0];}
    const first=new Int16Array(289),queue=[src];
    let best=src,min=Infinity;
    for(let i=0;i<queue.length;i++){
      const n=queue[i],dist=(n%17-aim.x)**2+(Math.floor(n/17)-aim.y)**2;
      if(dist<min){min=dist;best=n;}
      if(n===aim.cell)break;
      for(const d of [1,-1,17,-17]){
        const to=n+d;
        if(to===src||to===144||first[to]||!['.','*'].includes(s.grid[Math.floor(to/17)]?.[to%17]))continue;
        first[to]=first[n]||d;queue.push(to);
      }
    }
    const step=first[best];aim.dest=best;
    if(!step){aim=null;return [0,0];}
    return Math.abs(step)===17?[0,step/17]:[step,0];
  }
  function input(){
    let x=0,y=0;
    if(stick){x=stick.dx;y=stick.dy;}
    else if(aim)[x,y]=pathInput();
    else for(const key of keys){
      const d=directions[key];
      if(d){x+=d[0];y+=d[1];}
    }
    if(queued&&!x&&!y)[x,y]=queued;
    queued=null;
    const fire=pulse||keys.has('Space')||shot!==null;
    pulse=false;
    return {dx:x,dy:y,pulse:fire};
  }
  function steer(e){
    const b=field.getBoundingClientRect();
    const tile=f=>Math.max(0,Math.min(16,Math.floor(f*17)));
    const x=tile((e.clientX-b.left)/b.width),y=tile((e.clientY-b.top)/b.height);
    aim={x,y,cell:y*17+x};
  }
  field.oncontextmenu=e=>e.preventDefault();
  field.onpointerdown=e=>{
    if(!begin())return;
    field.setPointerCapture(e.pointerId);
    if(e.button===2){pulse=true;shot=e.pointerId;return;}
    if(e.button!==0)return;
    touch=e.pointerId;steer(e);
  };
  field.onpointermove=e=>{if(touch===e.pointerId)steer(e);};
  function stickMove(e){
    if(stick?.id!==e.pointerId)return;
    const b=$('stick').getBoundingClientRect();
    const dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
    const d=Math.hypot(dx,dy),r=b.width*.259,k=d>r?r/d:1;
    stick.dx=d<r*.27?0:dx*k/r;stick.dy=d<r*.27?0:dy*k/r;
    if(stick.dx||stick.dy)queued=[stick.dx,stick.dy];
    $('thumb').style.transform='translate('+dx*k+'px,'+dy*k+'px)';
  }
  $('stick').onpointerdown=e=>{
    if(!begin())return;
    e.preventDefault();aim=null;stick={id:e.pointerId};
    $('stick').setPointerCapture(e.pointerId);stickMove(e);
  };
  $('stick').onpointermove=stickMove;
  $('action').onpointerdown=e=>{
    if(e.button!==0)return;
    const already=started;if(!begin())return;
    if(already){pulse=true;shot=e.pointerId;$('action').setPointerCapture(e.pointerId);}
    field.focus({preventScroll:true});
  };
  $('action').onclick=e=>{
    if(e.detail!==0)return;
    const already=started;if(begin()&&already)pulse=true;
    field.focus({preventScroll:true});
  };
  function release(e){
    if(stick?.id===e.pointerId){stick=null;$('thumb').style.transform='';}
    if(shot===e.pointerId)shot=null;
    if(touch===e.pointerId){touch=null;if(e.type==='pointercancel')aim=null;}
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,release);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if(menu.open){
      if(e.code==='KeyP'&&view==='pause'){e.preventDefault();dismiss();}
      return;
    }
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return;}
    if(e.target.closest?.('button,a,select,input')&&['Space','Enter'].includes(e.code))return;
    if(e.code==='Enter'&&!started){e.preventDefault();begin();return;}
    if(!directions[e.code]&&e.code!=='Space')return;
    e.preventDefault();
    if(e.repeat||!begin())return;
    if(directions[e.code]){aim=null;queued=directions[e.code];}
    else pulse=true;
    keys.add(e.code);field.focus({preventScroll:true});
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{resetInput();pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{changed=true;last=performance.now();}});
  window.addEventListener('pagehide',saveScore);
  window.SoyuzSave?.listen();
  function paint(){
    art.draw(ctx,s,clock,{quality:prefs.quality,effects:prefs.effects,motion:motion()});
    if(aim){
      const u=field.width/17;
      ctx.save();ctx.translate((aim.x+.5)*u,(aim.y+.5)*u);
      ctx.strokeStyle='#c6fbff';ctx.lineWidth=u*.055;
      ctx.beginPath();ctx.arc(0,0,u*.4,0,Math.PI*2);ctx.stroke();ctx.restore();
    }
  }
  function sky(){
    const c=$('sky'),g=c.getContext('2d'),w=c.width=window.innerWidth,h=c.height=window.innerHeight;
    let seed=807;
    const rng=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<460;i++){
      const r=rng()*1.8;
      g.fillStyle=i%4?'#5c99ff66':'#bcf4ff96';g.fillRect(rng()*w,rng()*h,r,r);
    }
    // Facets are painted once per resize, outside the playable labyrinth.
    for(let i=0;i<19;i++){
      g.save();g.translate((i%2?.945:.055)*w+(rng()-.5)*w*.15,rng()*h);
      g.rotate((rng()-.5)*1.7);const r=(.012+rng()*.057)*Math.min(w,h);
      g.scale(r,r);g.globalAlpha=.13+rng()*.27;
      const points=[[0,-2.8],[.66,-.3],[.4,1.3],[0,2],[-.62,.8],[-.72,-.3]];
      for(let j=0;j<6;j++){
        g.beginPath();g.moveTo(-.12,-.57);g.lineTo(...points[j]);g.lineTo(...points[(j+1)%6]);g.closePath();
        g.fillStyle=['#7d9fff','#2a49af','#4228af','#122075','#16c4ff','#4e74ff'][j];g.fill();
      }
      g.restore();
    }
  }
  function resize(){
    sky();
    const limit={eco:920,high:1600,ultra:2040}[prefs.quality];
    const px=Math.min(limit,Math.round(field.clientWidth*Math.max(1,window.devicePixelRatio||1)));
    if(px&&field.width!==px)field.width=field.height=px;
    document.body.classList.toggle('calm',!motion());changed=true;
  }
  function frame(now){
    const dt=Math.max(0,Math.min(.1,(now-last)/1000));
    last=now;
    if(!document.hidden){
      if(playing()){
        const changes=engine.update(s,dt,input());
        events(changes);hud();
        if(s.status!=='playing'){
          // Persist before the result dialog. Closing it must not replay a cleared sector.
          ending=now+(motion()?660:10);saveCheckpoint(engine.checkpoint(s));resetInput();changed=true;
        }
      }
      if(!paused)clock+=dt*1000;
      const interval=started?(prefs.quality==='eco'?31:13):42;
      if(changed||!paused&&(started||motion())&&now-painted>=interval){
        paint();painted=now;changed=false;
      }
      if(ending&&now>=ending){ending=0;finish();}
      if(dirtyScore&&now%2300<dt*1000)saveScore();
    }
    requestAnimationFrame(frame);
  }
  icons();muteIcon();resize();level();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(field);
  media.addEventListener?.('change',resize);
  window.addEventListener('resize',resize);
  requestAnimationFrame(frame);
})();
