// Only packed, replayable moves go into the gallery. No live board, network
// transport, game timers or player controls are shared with this viewer.
const Reel=(()=>{
  'use strict';
  let modal,close,key,archive=[],stop;
  const maxGames=8;
  function init(options){
    ({modal,close}=options);
    key=options.persist?'shnardy.reels.1.'+options.slot:null;
    archive=[];
    if(!key)return;
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(saved))archive=saved.slice(0,maxGames).filter(item=>{
        try{return Number.isSafeInteger(item.time)&&Game.replay(item.game).g.winner!==null;}
        catch{return false;}
      });
    }catch{}
  }
  function remember(g,logs,matchId){
    if(g.winner===null||archive.some(item=>item.id===matchId))return;
    archive.unshift({game:Game.snapshot(g,logs),time:Date.now(),id:matchId});
    archive.length=Math.min(archive.length,maxGames);
    if(key)try{localStorage.setItem(key,JSON.stringify(archive));}catch{}
  }
  const weight={p:1,b:3,n:3,r:5,q:9,k:100};
  function describe(step,turn){
    if(step.hit?.t==='k')return 'Взятие короля';
    if(step.promo)return 'Новый ферзь';
    if(step.castle)return 'Рокировка';
    if(step.skill)return {strike:'Натиск',dash:'Рывок',cavalry:'Прыжок'}[step.skill];
    if(step.hit?.t==='q')return 'Взятие ферзя';
    if(step.hit&&turn.steps.filter(m=>m.hit).length>1)return 'Серия взятий';
    if(step.hit)return 'Взятие';
    if(step.repeat)return 'Повторный ход';
    return 'Ход '+turn.ply;
  }
  function timeline(game){
    const {g,logs}=Game.replay(game);
    const shots=[],turns=g.dice.length?logs.concat(Game.record(g)):logs;
    let state=Game.initial(game.mode,game.seed);
    for(const turn of turns){
      state=Game.roll(state,turn.dice[0]);
      if(turn.boost)state=Game.empower(state,turn.boost);
      let captures=0;
      for(const m of turn.steps){
        const before=state.b;
        state=Game.take(state,m);
        const rank=(m.hit?weight[m.hit.t]*4+6*captures++:0)+(m.promo?32:0)+
          (m.castle?12:0)+(m.skill?10:0)+(m.repeat?6:0);
        shots.push({before,b:state.b,step:m,rank,title:describe(m,turn),ply:turn.ply,side:turn.side});
      }
      if(turn.ply<=logs.length)state=Game.next(state);
    }
    if(g.resigned!==undefined||g.mode==='last'&&g.winner===0||!shots.length){
      shots.push({b:g.b,rank:500,title:g.resigned!==undefined?Game.sides[g.resigned]+' сдались':
        g.winner===0?'Пять волн отбиты':turns.length?'Пока без ходов':'Начальная позиция',
        ply:Math.max(1,turns.length),side:g.winner??g.side});
    }
    const best=shots.map((s,i)=>i).filter(i=>shots[i].rank>0)
      .sort((a,b)=>shots[b].rank-shots[a].rank||b-a).slice(0,8);
    if(!best.length)best.push(...shots.slice(-4).map((_,i)=>Math.max(0,shots.length-4)+i));
    best.sort((a,b)=>a-b);
    return {shots,best};
  }
  // Use one animation clock for the cast, camera and particles. Pausing mid-
  // capture freezes the opponent and debris too, including at half speed.
  function animate(stage,shot,rate,complete){
    const board=stage.firstElementChild,step=shot.step;
    const royal=step?.hit?.t==='k',duration=royal?3550:step?.hit?2200:1550;
    const animations=[];
    function run(el,frames,length=1,delay=0){
      const anim=el.animate(frames,{duration:length*duration,delay:delay*duration,fill:'both'});
      anim.playbackRate=rate;animations.push(anim);return anim;
    }
    const target=step?.castle?.king??step?.to??36;
    const axis=k=>Math.max(13,Math.min(87,(k+.5)*12.5));
    const x=axis(target%8),y=axis(target>>3);
    const focus='scale('+(royal?2.16:step?.hit?1.57:1.2)+')';
    board.style.transformOrigin=x+'% '+y+'%';
    const clock=run(board,[
      {transform:'scale(1)',easing:'ease-in-out'},
      {transform:focus,offset:.49,easing:'ease-out'},
      {transform:focus,offset:.7,easing:'ease-in-out'},
      {transform:'scale(1)'}
    ]);
    if(step){
      const parts=[{from:step.from,to:target}];
      if(step.castle)parts.push(step.castle);
      for(const part of parts){
        const cell=board.children[part.to];
        cell.style.zIndex=part===parts[0]?4:3;
        const dx=(part.from%8-part.to%8)*100,dy=((part.from>>3)-(part.to>>3))*100;
        const lift=step.man.t==='n'||step.skill?60:14;
        const offset=(q,lift)=>'translate('+dx*q+'%,'+(dy*q-lift)+'%)';
        run(cell.querySelector('.reelMover'),[
          {transform:offset(1,0),easing:'ease-in'},
          {transform:offset(.27,lift)+' scale(1.09)',offset:.52,easing:'ease-out'},
          {transform:offset(.09,lift*.42),offset:.79},
          {transform:'translate(0,0) scale(1.03,.96)',offset:.92},
          {transform:'none'}
        ],.55,.055);
      }
      const cell=board.children[target];
      if(step.promo){
        run(cell.querySelector('.becomes'),[{opacity:0},{opacity:1}],.1,.56);
        run(cell.querySelector('.pawnBefore'),[{opacity:1},{opacity:0}],.1,.56);
      }
      if(step.hit){
        run(cell.querySelector('.reelVictim'),[
          {opacity:1,transform:'none'},{opacity:0,transform:'translateY(-38%) rotate(18deg) scale(.5)'}
        ],.13,.525);
        if(document.documentElement.dataset.effects!=='off'){
          const halo=document.createElement('span');halo.className='reelHalo';cell.append(halo);
          run(halo,[{opacity:0,transform:'scale(.25)'},{opacity:1,offset:.24},{opacity:0,transform:'scale(2.4)'}],.23,.51);
          const sparks=royal?22:12;
          for(let i=0;i<sparks;i++){
            const spark=document.createElement('i');spark.className='reelSpark';cell.append(spark);
            const theta=i*2*Math.PI/sparks,r=60+(i%4)*19;
            run(spark,[{left:'50%',top:'50%',opacity:1},{left:50+r*Math.cos(theta)+'%',top:50+r*Math.sin(theta)+'%',opacity:0}],.2+i%4*.025,.53);
          }
        }
      }
    }
    clock.onfinish=complete;
    return animations;
  }
  function render(stage,shot,moving){
    const m=shot.step;
    const dest=m?.castle?.king??m?.to;
    const cells=shot.b.map((p,i)=>{
      const dark=((i>>3)+i%8)%2;
      const landing=i===dest||i===m?.castle?.to;
      const trail=landing||i===m?.from||i===m?.castle?.from;
      let figure=p?Art.piece(p):'';
      if(moving&&landing){
        if(m.promo&&i===dest)figure='<span class="pawnBefore">'+Art.piece(m.man)+'</span><span class="becomes">'+figure+'</span>';
        figure='<span class="reelMover">'+figure+'</span>';
        if(m.hit&&i===dest)figure='<span class="reelVictim">'+Art.piece(m.hit)+'</span>'+figure;
      }
      return '<div class="sq'+(dark?' dark':'')+(trail?' last':'')+'">'+figure+'</div>';
    });
    stage.innerHTML='<div class="reelBoard">'+cells.join('')+'</div>';
    Figurines.block(stage);
  }
  function open(g,logs){
    stop?.();
    const current=Game.snapshot(g,logs),same=JSON.stringify(current);
    const duplicate=archive.findIndex(r=>JSON.stringify(r.game)===same);
    const list=[{game:current},...archive.filter((_,i)=>i!==duplicate)];
    const initial=!current.turns.length&&!current.current&&current.resigned===undefined&&list.length>1?1:0;
    const rows=list.map(({game,time},i)=>{
      const label=i===0?'Текущая партия':new Date(time).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
      const turns=game.turns.length+Number(!!game.current);
      return '<button data-game="'+i+'"><strong>'+Game.labels[game.mode]+'</strong><span>'+label+' · '+turns+' бр.</span></button>';
    }).join('');
    modal('Кинозал','<div class="reelLayout"><section class="reelViewer">'+
      '<div class="reelTabs"><button data-cut="best">Лучшие моменты</button><button data-cut="all">Все ходы</button></div>'+
      '<div class="reelStage" role="img"></div><div class="reelLine" aria-live="polite"></div>'+
      '<input class="reelSeek" aria-label="Перейти к моменту" type="range" min="0" step="1">'+
      '<div class="reelControls"><button class="reelPrev" aria-label="Назад">'+Art.icon('arrow')+'</button>'+
      '<button class="reelPlay"></button><button class="reelNext" aria-label="Вперёд">'+Art.icon('arrow')+'</button>'+
      '<button class="reelRate" title="Скорость повтора" aria-label="Скорость повтора">1×</button></div></section>'+
      '<section class="reelShelf"><h4>Последние партии</h4><div>'+rows+'</div>'+
      '<button class="outline reelExit">К доске</button></section></div>','reelDialog');
    const host=document.querySelector('.reelLayout'),dialog=host.closest('dialog');
    const el=s=>host.querySelector(s),stage=el('.reelStage'),seek=el('.reelSeek'),play=el('.reelPlay');
    const motion=!!stage.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frames=[],pos=0,animations=[],rate=1,playing=false,cut='best',film;
    const cancel=()=>{
      for(const a of animations){a.onfinish=null;a.cancel();}
      animations=[];
    };
    const shutdown=()=>{cancel();dialog.removeEventListener('close',shutdown);if(stop===shutdown)stop=null;};
    stop=shutdown;
    dialog.addEventListener('close',shutdown);
    function update(){
      play.textContent=playing?'Пауза':animations.length?'Продолжить':'Смотреть';
      el('.reelPrev').disabled=pos===0;el('.reelNext').disabled=pos===frames.length-1;
    }
    function show(i,autoplay){
      cancel();pos=i;playing=autoplay;
      const shot=frames[pos],caption=Game.sides[shot.side]+(shot.step?' · '+Game.notation(shot.step):'');
      render(stage,shot,playing&&motion);
      stage.setAttribute('aria-label',shot.title+'. '+caption);
      el('.reelLine').innerHTML='<div><strong>'+shot.title+'</strong><small>'+caption+'</small></div><span>'+(i+1)+' / '+frames.length+'</span>';
      seek.value=i;seek.setAttribute('aria-valuetext',shot.title+', '+caption);
      update();
      if(!playing)return;
      const done=()=>{
        if(!host.isConnected||!dialog.open){shutdown();return;}
        if(pos+1<frames.length)show(pos+1,true);
        else show(pos,false);
      };
      if(motion)animations=animate(stage,shot,rate,done);
      else if(stage.animate){
        const timer=stage.animate([{opacity:1},{opacity:1}],1600);
        timer.playbackRate=rate;timer.onfinish=done;animations=[timer];
      }else{playing=false;update();}
    }
    function select(mode){
      cut=mode;
      for(const b of host.querySelectorAll('[data-cut]'))b.setAttribute('aria-pressed',String(b.dataset.cut===cut));
      frames=cut==='best'?film.best.map(i=>film.shots[i]):film.shots;
      seek.max=frames.length-1;seek.disabled=frames.length===1;
      show(0,motion);
    }
    function load(i){
      film=timeline(list[i].game);
      for(const b of host.querySelectorAll('[data-game]'))b.setAttribute('aria-pressed',String(+b.dataset.game===i));
      select(cut);
    }
    for(const b of host.querySelectorAll('[data-game]'))b.onclick=()=>load(+b.dataset.game);
    for(const b of host.querySelectorAll('[data-cut]'))b.onclick=()=>select(b.dataset.cut);
    seek.oninput=()=>show(+seek.value,false);
    el('.reelPrev').onclick=()=>show(pos-1,motion);
    el('.reelNext').onclick=()=>show(pos+1,motion);
    el('.reelExit').onclick=close;
    el('.reelRate').onclick=e=>{
      rate=rate===1?.5:rate===.5?2:1;
      e.currentTarget.textContent=String(rate).replace('.',',')+'×';
      for(const a of animations)a.playbackRate=rate;
    };
    play.onclick=()=>{
      if(!animations.length){show(pos===frames.length-1?0:pos,true);return;}
      playing=!playing;
      for(const a of animations){
        if(playing&&a.playState==='paused')a.play();
        if(!playing&&a.playState==='running')a.pause();
      }
      update();
    };
    load(initial);
  }
  return {init,remember,open,timeline};
})();
