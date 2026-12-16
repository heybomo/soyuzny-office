(async()=>{
'use strict';
await window.SoyuzSave?.ready;
const $=id=>document.getElementById(id);
const {piece,cube,icon}=Art, G=Game;
const params=new URLSearchParams(location.search);
const mini=params.get('tg')==='1',tg=mini?window.Telegram?.WebApp:null;
const supports=version=>!!tg?.isVersionAtLeast?.(version);
if(tg){
  try{
    tg.expand();
    if(supports('6.9')){tg.setHeaderColor('#141214');tg.setBackgroundColor('#141214');}
    if(supports('7.7'))tg.disableVerticalSwipes();
    document.documentElement.classList.add('telegram');
  }catch{}
}
function haptic(strength){
  if(motion()&&supports('6.1')&&!document.hidden)try{tg.HapticFeedback.impactOccurred(strength);}catch{}
}
const slot=(params.get('slot')||'main').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,32);
const storageKey='shardy.v2.'+slot;
const persist=params.get('save')!=='0';
const embedded=window.self!==window.top||params.get('embed')==='1';
document.documentElement.classList.toggle('embedded',embedded);
document.querySelector('.edition').hidden=params.get('brand')==='0';
const disk=s=>'<i class="disk '+(s?'black':'')+'"></i>';
const variants=G.labels;
const {names:titles,detail}=PlayHints;
const count=n=>titles[n]||(n===0?'Пропуск':n===1?'1 ход':n+' хода');
const face=n=>'<span class="rollPair" aria-label="'+count(n)+'">'+cube(n)+'</span>';
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const examples=[
 {title:'Открыть диагональ',roll:2,short:'Два хода разными фигурами.',moves:[
  [52,36,0,'Выпала двойка. Начните с пешки e2 → e4, чтобы открыть диагональ.'],
  [61,34,0,'Теперь проведите слона с f1 на c4.']
 ],result:'Пешка открыла путь, а слон вышел на c4 и напал на f7.'},
 {title:'Три разные фигуры',roll:3,short:'Пешка, конь и слон за один бросок.',moves:[
  [51,35,0,'Выпала тройка. Сначала передвиньте пешку с d2 на d4.'],
  [57,42,0,'Пешка уже ходила. Выведите коня с b1 на c3.'],
  [58,37,0,'Пешка и конь уже ходили. Переведите слона с c1 на f4.']
 ],result:'Три хода за один бросок. Каждая фигура сходила ровно один раз.'},
 {title:'Забрать короля',roll:2,short:'Конь открывает путь ладье.',moves:[
  [36,21,0,'Конём с e4 возьмите пешку на f6 и откройте линию для ладьи.'],
  [60,4,0,'Конь уже ходил. Теперь возьмите короля ладьёй с e1 на e8.']
 ],result:'Король взят! Конь открыл линию, а ладья выиграла партию.'},
 {title:'Короткая рокировка',roll:1,short:'Белые. Король на g1, ладья на f1.',moves:[
  [60,62,0,'Путь свободен. Переведите короля с e1 на g1. Ладья с h1 встанет на f1.']
 ],result:'Короткая рокировка (0-0). Король и ладья переместились за один ход.'},
 {title:'Длинная рокировка',roll:1,short:'Чёрные. Король на c8, ладья на d8.',moves:[
  [4,2,0,'Переведите чёрного короля с e8 на c8. Ладья с a8 встанет на d8.']
 ],result:'Длинная рокировка (0-0-0). Король и ладья переместились за один ход.'}
];
const defaults=()=>({bot:true,human:0,level:1,flip:false,sound:false});
let g=G.initial(),logs=[],undo=[],prefs=defaults(),room=null;
let cursor=52,holding=null,gameId=Date.now().toString(36);
const club=Club.create({modal,close,persist,slot,available:()=>!room&&!tutorial(),
  soundOn:()=>prefs.sound,toggleSound:enable=>{prefs.sound=enable;save();render();if(enable)sound('place');},
  enter:(state,pair)=>{
    if(!holding)holding={g,logs,undo,prefs,gameId};
    clearTimeout(timer);rolling=false;botLine=[];clearFocus();
    ({g,logs,undo}=state);prefs={...prefs,bot:false,flip:false,human:0};gameId=club.match().id;
    Livery.players(pair);cursor=52;close();render();save();resume();
  },
  suspend:()=>{
    if(!holding)return;
    const enabled=prefs.sound;
    clearTimeout(timer);rolling=false;botLine=[];clearFocus();
    ({g,logs,undo,prefs,gameId}=holding);holding=null;prefs.sound=enabled;
    render();save();resume();
  }
});
function score(){
  if(tutorial())return;
  const side=room?room.my:prefs.bot?prefs.human:null;
  const id=room?'net-'+room.id.replace(/^v1\./,'').slice(0,16)+'-'+room.round+'-'+room.my:gameId;
  Vault.track(g,logs,side,id);
  if(g.winner!==null){
    Reel.remember(g,logs,id);
    club.finish(g,logs,side,id);
  }else if(g.dice.length)club.check(g,logs,side);
}
function enemy(id){
  if(!room)return;
  room.enemyId=id||'empire';
  const pair=[null,null];pair[1-room.my]=room.enemyId;Livery.players(pair);
}
function shareArmy(){
  if(!room)return;
  if(room.online)room.transport.retry();
  else room.transport.send({t:'army',id:Livery.army(room.my)});
}
let sample=null,priorSelection=null;
let sel=null,lesson=-1,parked=null,rolling=false,timer,botLine=[],message='',soundContext;
const tutorial=()=>lesson>=0;
const machine=()=>!room&&!tutorial()&&prefs.bot&&prefs.human!==g.side&&g.winner===null;
const currentDemo=()=>examples[lesson]?.moves[g.steps.length];
const blocked=()=>!!room&&(room.state!=='connected'||room.pending||room.my!==g.side);
function packed(){
  return G.snapshot(g,logs);
}
const replayState=G.replay;
function save(){
  if(tutorial()||room)return;
  if(club.active()){club.save(g,logs,packed());return;}
  if(!persist)return;
  try{localStorage.setItem(storageKey,JSON.stringify({...packed(),prefs,gameId}));window.SoyuzSave?.changed();}catch{}
}
function load(){
  if(!persist)return;
  try{
    const current=localStorage.getItem(storageKey);
    const o=JSON.parse(current??localStorage.getItem('nardo.one.v1.'+slot));
    const state=replayState(o,current===null,true),p=o.prefs;
    if(!p||![p.sound,p.bot,p.flip].every(v=>typeof v==='boolean')||![0,1].includes(p.human)||![0,1].includes(p.level))return;
    prefs={sound:p.sound,bot:p.bot,human:p.human,level:p.level,flip:p.flip};
    if(state.g.mode==='last'){prefs.bot=true;prefs.human=0;}
    g=state.g;logs=state.logs;undo=state.undo;
    if(typeof o.gameId==='string')gameId=o.gameId;
    if(state.migrated)message='Старая партия восстановлена до первого возврата фигуры. Теперь взятие окончательное.';
  }catch{}
}

function sound(type,material=Livery.die()){
  if(!prefs.sound)return;
  try{
    const ctx=soundContext||(soundContext=new AudioContext());
    if(ctx.state==='suspended')ctx.resume();
    if(type==='dice'||type==='wall'){Studio.clink(ctx,material,type==='wall');return;}
    const tones=type==='win'?[392,494,587,784]:type==='hit'?[233,165]:[380,290];
    tones.forEach((f,i)=>{
      const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+i*(type==='win'?.13:type==='dice'?.046:.022);
      o.type=type==='win'?'sine':'triangle';o.frequency.setValueAtTime(f,t);
      if(type!=='win')o.frequency.exponentialRampToValueAtTime(f*.43,t+.045);
      v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.085,t+.003);
      v.gain.exponentialRampToValueAtTime(.0001,t+(type==='win'?.48:.062));
      o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+.51);
    });
  }catch{}
}
function legend(name=G.mode(g),interactive=false){
  const entry=f=>{
    const event=interactive&&g.event&&PlayHints.events[g.event];
    const label=event?(f===0?'Пустая грань':String(f)):G.sets[name]===G.faces&&f===0?'3 пустые грани — пропуск':count(f);
    const content=cube(f)+'<strong>'+label+'</strong>';
    return interactive?'<button class="legend" data-face="'+f+'" aria-haspopup="dialog" title="'+(event?event[1]:detail[f])+'">'+content+'</button>':
      '<span class="legend">'+content+'</span>';
  };
  return [...new Set([1,2,3,...G.sets[name]])].map(entry).join('');
}
function faceHelp(f){
  const currentBoard=g,current=!rolling&&G.face(g)===f;
  const liveMove=current&&!tutorial()&&activeMoves().length?(sample||PlayHints.example(g,sel)):null;
  const show=liveMove&&!sample;
  const example=liveMove?'Пример на вашей доске — '+G.typeNames[g.b[liveMove.from].t].toLowerCase()+
    ' с '+G.coord(liveMove.from)+' на '+G.coord(liveMove.to)+'.':({
    quiet:'Например, пешка с начальной позиции e2 может пойти на пустую клетку e3. Взять фигуру на d3 этим броском нельзя.',
    blue:'Например, конь на g1 может прыгнуть на свободную клетку f3.',
    violet:'Например, двойка с ромбом даст три хода разными фигурами.',
    gold:'Например, с единицей и молнией одна и та же ладья может сходить дважды.'
  })[f];
  const capped=f==='violet'||f==='gold';
  const event=g.event&&PlayHints.events[g.event];
  const rule=event?'<b>'+event[0]+'.</b> '+event[1]+(current?' Всего на этот бросок — '+count(g.dice[0].n)+'.':''):detail[f];
  modal(event?'Событие «'+event[0]+'»':count(f),'<div class="ruleFace big">'+cube(f)+'<p>'+rule+'</p></div>'+
    (example?'<p>'+example+'</p>':'')+
    (capped?'<p>Когда оба места заняты, грань даёт один ход на пустую клетку без взятия.</p>':'')+
    (show?'<button class="action" id="tryExample">'+icon('example')+'Показать на доске</button>':'')+
    '<button class="outline" id="returnBoard">К доске</button>');
  $('returnBoard').onclick=close;
  if(show)$('tryExample').onclick=()=>{close();if(g===currentBoard&&G.face(g)===f)toggleSample();};
}
function canSpend(){
  return !rolling&&!machine()&&!blocked()&&g.winner===null&&G.mode(g)==='energy'&&
    typeof G.face(g)==='number'&&!g.steps.length&&!g.dice[0].boost&&g.reserve[g.side].length>0;
}
function charges(){
  const bar=$('charges');
  bar.hidden=G.mode(g)!=='energy';
  if(bar.hidden)return;
  const usable=canSpend();
  bar.innerHTML=[0,1].map(s=>{
    const active=g.side===s&&g.winner===null;
    const slots=[0,1].map(i=>{
      const energy=g.reserve[s][i];
      if(!energy||rolling&&active&&g.dice[0]?.n===0&&i===g.reserve[s].length-1)
        return '<span class="slot empty" aria-label="Свободно"></span>';
      const label=G.sides[s]+' · '+count(energy)+'. '+detail[energy];
      return '<button class="slot '+energy+'" data-power="'+energy+'" title="'+label+'" aria-label="'+
        (active&&usable?'Применить. ':'')+label+'" '+(active&&usable?'':'disabled')+'>'+cube(energy)+'</button>';
    }).join('');
    return '<div class="bank '+(active?'active':'')+'">'+disk(s)+'<span>'+G.sides[s]+'</span>'+slots+'</div>';
  }).join('');
}
const modeBrief=document.createElement('button');
modeBrief.id='modeBrief';modeBrief.hidden=true;modeBrief.setAttribute('aria-haspopup','dialog');
modeBrief.onclick=guide;$('charges').before(modeBrief);
function modeStatus(){
  const type=G.mode(g);
  let text='';
  if(type==='chaos'){
    const events={storm:'ещё один ход',echo:'два хода с повтором',truce:'три без взятия',cavalry:'прыжки конём'};
    text=g.event?PlayHints.events[g.event][0]+' · '+events[g.event]:'Событие на ходу '+(g.ply+5-g.ply%5);
  }else if(type==='last'){
    text='Волна '+g.wave+' из '+G.waveCount+' · Раунд '+Math.min(Math.ceil(g.ply/2),G.waveCount*G.waveLength/2)+' из '+G.waveCount*G.waveLength/2;
  }else if(type==='shuffle')text='Позиция № '+g.seed+' · Рокировка';
  else if(type==='mirror')text=g.side?'Отражение · '+count(g.mirror):'Белые задают бросок';
  else if(type==='captains'){
    const power=g.powers[g.side];
    text=G.sides[g.side]+' · '+([power.dash?'Рывок':'',power.strike?'Натиск':''].filter(Boolean).join(' и ')||'Приёмы потрачены');
  }
  modeBrief.hidden=!text;
  if(!text)return;
  modeBrief.dataset.active=!!g.event;
  modeBrief.title=g.event?PlayHints.events[g.event][1]:PlayHints.modes[type];
  modeBrief.innerHTML='<span>'+text+'</span>'+icon('info');
}
function chargeEffect(power,earning){
  if(!motion()||!Element.prototype.animate)return;
  const slots=$('charges').querySelectorAll('.active .slot.'+power);
  const slot=slots[earning?slots.length-1:0];
  if(!slot)return;
  const a=dieButton.getBoundingClientRect(),b=slot.getBoundingClientRect();
  const dx=a.left+a.width/2-b.left-b.width/2,dy=a.top+a.height/2-b.top-b.height/2;
  const spark=document.createElement('span');
  spark.className='flyingCharge '+power;
  spark.innerHTML=cube(power);
  Object.assign(spark.style,{left:b.left+b.width/2+'px',top:b.top+b.height/2+'px'});
  document.body.append(spark);
  const fromDie='translate('+dx+'px,'+dy+'px) scale(1.35)';
  spark.animate([{transform:fromDie,opacity:0},{opacity:1,offset:.18},
    {transform:'translate('+(dx/2+18)+'px,'+(dy/2-13)+'px) scale(1.1)',offset:.5},
    {transform:'none',opacity:1}],{duration:480,easing:'ease-in-out',direction:earning?'normal':'reverse'}).onfinish=()=>spark.remove();
}
function applyEnergy(power){
  if(!canSpend())return;
  if(room&&!room.host){sendRequest(power);return;}
  const next=G.empower(g,power);
  if(next===g)return;
  chargeEffect(power,false);g=next;clearFocus();save();render();publish();haptic('light');sound('place');
}
function activeMoves(){
  if(rolling||machine()||blocked())return [];
  const options=G.moves(g),m=currentDemo();
  if(!tutorial())return options;
  return m?options.filter(a=>a.from===m[0]&&a.to===m[1]):[];
}
function guideArrow(from,to,flip){
  const xy=i=>{const j=flip?63-i:i;return [j%8*100+50,(j>>3)*100+50];};
  const [x,y]=xy(from),[u,v]=xy(to),a=Math.atan2(v-y,u-x)*180/Math.PI;
  const end=Math.hypot(u-x,v-y)-(g.b[to]?32:12);
  return '<svg class="arrowGuide" viewBox="0 0 800 800" aria-hidden="true"><g transform="translate('+x+','+y+') rotate('+a+')"><path d="M29 -6H'+(end-21)+'V-18L'+end+' 0L'+(end-21)+' 18V6H29Z" stroke="#102950" stroke-width="3" stroke-linejoin="round" fill="#ffda59"/></g></svg>';
}
function board(options){
  const flip=prefs.flip,last=g.steps.length?g.steps:logs.at(-1)?.steps||[];
  const kThreat=[0,1].map(s=>G.threats(g,s).length>0);
  const old=$('board').querySelector(':focus')?.dataset.cell;
  if(old!==undefined)cursor=Number(old);
  const html=[],coords=[];
  for(let j=0;j<8;j++){
    for(const edge of ['near','far']){
      coords.push('<span class="file pos'+j+' '+edge+'">'+'abcdefgh'[flip?7-j:j]+'</span>');
      coords.push('<span class="rank pos'+j+' '+edge+'">'+(flip?j+1:8-j)+'</span>');
    }
  }
  $('letters').innerHTML=coords.join('');
  for(let j=0;j<64;j++){
    const i=flip?63-j:j,p=g.b[i],c=['sq'],label=[G.coord(i)];
    if((i%8+(i>>3))%2)c.push('dark');
    if(p)label.push(G.sides[p.s],G.typeNames[p.t].toLowerCase());
    if(p&&g.done.includes(i)&&!options.some(m=>m.from===i)){
      c.push('used');
      label.push(p.t==='p'||p.t==='r'?'уже ходила':'уже ходил');
    }
    if(last.some(m=>m.from===i||m.to===i||m.castle?.from===i||m.castle?.to===i||m.castle?.king===i))c.push('last');
    if(g.spawned?.includes(i)&&p?.s===1){c.push('reinforcement');label.push('подкрепление');}
    if(p?.t==='k'&&kThreat[p.s]&&g.winner===null)c.push('threat');
    if(sample?.to===i){c.push('exampleTarget');label.push('пример хода');}
    if(i===sel)c.push('selected');
    else if(options.some(m=>m.from===i)){c.push('can');label.push('может ходить');}
    const target=options.find(m=>m.from===sel&&m.to===i);
    if(target){
      c.push('goal'); if(p&&!target.castle)c.push('hit');
      if(target.skill){
        c.push('specialMove');
        label.push({dash:'рывок короля',strike:'натиск короля',cavalry:'прыжок конём'}[target.skill]);
      }
      if(target.castle){
        c.push('castle');
        if(target.castle.king!==undefined)c.push('toRook');
        label.push(target.to>target.from?'короткая рокировка':'длинная рокировка');
      }else label.push(p?'взять':'сюда');
    }
    html.push('<button data-cell="'+i+'" tabindex="'+(i===cursor?0:-1)+'" aria-pressed="'+(i===sel)+'" title="'+label.join(' · ')+'" aria-label="'+label.join(' ')+'" class="'+c.join(' ')+' col'+(j%8)+' row'+(j>>3)+'">'+(p?piece(p):'')+'</button>');
  }
  const step=sample?[sample.from,sample.to]:currentDemo();
  $('board').classList.toggle('choosing',sel!==null);
  $('board').innerHTML=html.join('')+(step?guideArrow(step[0],step[1],flip):'');
  if(old!==undefined)$('board').querySelector('[data-cell="'+old+'"]')?.focus({preventScroll:true});
}
function captured(){
  $('rails').innerHTML=(prefs.flip?[1,0]:[0,1]).map(s=>{
    const lost=g.captured[s];
    const icons=lost.map(p=>'<span class="taken" role="img" aria-label="'+G.typeNames[p.t]+'" title="'+G.typeNames[p.t]+'">'+piece(p)+'</span>').join('');
    return '<div class="rail"><span class="chip">'+disk(s)+G.sides[s]+'</span><div class="chips">'+
      (icons||'<small>—</small>')+'</div><strong class="total">'+lost.length+'</strong></div>';
  }).join('');
}
const dieButton=$('dice').querySelector('.die'),result=$('dice').querySelector('.rollResult');
let tossDuration=580,lastHit=0;
const drawDie=Die.create(dieButton,duration=>rollNow(duration),(speed,x,y)=>{
  const now=performance.now();
  if(speed<200||now-lastHit<65)return;
  lastHit=now;
  if(prefs.sound)sound('wall');
  if(speed>1200)haptic('light');
  if(!club.prefs.effects||!Element.prototype.animate)return;
  const ring=document.createElement('span');
  ring.className='bounceRing';
  ring.style.left=x+'px';ring.style.top=y+'px';document.body.append(ring);
  ring.animate([{transform:'scale(.3)',opacity:.95},{transform:'scale(1.7)',opacity:0}],{duration:225}).onfinish=()=>ring.remove();
});
function dice(){
  const waiting=!g.dice.length,n=waiting?null:G.face(g),die=g.dice[0];
  const enabled=waiting&&!machine()&&!blocked()&&!tutorial()&&g.winner===null;
  const explain=!waiting&&!rolling;
  const label=rolling?'Бросок…':waiting?'Бросить кубик':(n===0?'Пустая грань':count(n));
  $('dice').style.setProperty('--toss',tossDuration+'ms');
  dieButton.title=enabled?'Потяните и отпустите или нажмите для броска':explain?'Как работает эта грань?':label;
  dieButton.setAttribute('aria-label',explain?'Объяснить бросок «'+label+'»':label);
  dieButton.disabled=!enabled&&!explain;
  dieButton.classList.toggle('explain',explain);
  const start=rolling&&!$('dice').classList.contains('spinning');
  const landed=!rolling&&$('dice').classList.contains('spinning');
  const before=landed&&motion()&&Element.prototype.animate&&dieButton.getBoundingClientRect();
  $('dice').classList.toggle('spinning',rolling);
  $('felt').dataset.face=rolling?'':die?.boost||n||'';
  drawDie(n,rolling,motion()?tossDuration:0);
  result.hidden=waiting||rolling;
  if(!result.hidden){
    const caption=PlayHints.caption(g);
    result.innerHTML='<b>'+count(die.boost||g.event?die.n:n)+icon('info')+'</b><small>'+caption+'</small>'+
      (die.n>1?'<span class="meter" aria-hidden="true">'+Array.from({length:die.n},(_,i)=>'<i class="'+(i<g.steps.length?'filled':i===g.steps.length?'next':'')+'"></i>').join('')+'</span>':'');
    result.title=g.event?'Правила события «'+PlayHints.events[g.event][0]+'»':'Правила грани «'+count(n)+'»';
    result.setAttribute('aria-label',result.title+'. '+caption);
    if(before){
      const after=dieButton.getBoundingClientRect();
      const dx=before.x-after.x+(before.width-after.width)/2;
      const dy=before.y-after.y+(before.height-after.height)/2;
      if(after.width>0)dieButton.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale('+before.width/after.width+')'},
        {transform:'none'}
      ],{duration:190,easing:'cubic-bezier(.15,.7,.34,1)'});
    }
    if(landed){
      if(club.prefs.effects&&motion()){
        const skin=Livery.die();
        Spectacle.land(dieButton,skin);
        if(Arena.active()&&Studio.material(skin).legend)Spectacle.land(Arena.anchor(64),skin);
      }
      shine($('felt'),'reveal');
      score();
      if(n===3){
        if(!tutorial())club.speak('lucky');
        if(motion()&&club.prefs.effects)document.querySelector('main .frame').animate([
          {filter:'brightness(1)'},{filter:'brightness(1.19) drop-shadow(0 0 15px var(--die-spark))'},{filter:'brightness(1)'}
        ],{duration:540});
      }else if(!tutorial()&&n===0&&!g.event)club.speak('skip');
      else if(!tutorial()&&n==='vanguard')club.speak('potato');
      if(!die.n&&n!==0)chargeEffect(n,true);
    }
  }
  if(start&&club.prefs.effects&&motion()&&Element.prototype.animate){
    burst($('felt'),50,65,tossDuration*.68,true);
    haptic('medium');
  }
}
function status(all){
  const bot=machine(),won=g.winner!==null,ready=!g.dice.length,threat=!won&&G.threats(g,g.side).length;
  const n=g.dice[0]?.n,left=n-g.steps.length,other=room&&room.my!==g.side;
  const f=G.face(g),boost=g.dice[0]?.boost;
  $('variant').hidden=tutorial();
  $('variant').textContent=variants[G.mode(g)];
  $('variant').title=room?'Правила партии':'Выбрать режим игры';
  $('turn').textContent=tutorial()?'Пример '+(lesson+1)+' / '+examples.length:'Ход '+String(won&&g.mode==='last'&&g.winner===0?logs.length:g.ply).padStart(2,'0');
  $('mode').innerHTML=tutorial()?icon('close')+'К партии':room?'<i class="live '+(room.state==='connected'?'yes':'')+'"></i>Вы за '+(room.my?'чёрных':'белых'):icon(prefs.bot?'cpu':'people')+(prefs.bot?'Компьютер':'Вдвоём');
  $('mode').title=tutorial()?'Вернуться к партии':room?'Состояние комнаты':'Выбрать режим игры';
  $('mode').classList.toggle('choice',!tutorial()&&!room);
  const color=won?g.winner:g.side;
  $('team').classList.toggle('inDanger',!!threat);
  $('team').innerHTML=(threat?icon('warning'):disk(color))+G.sides[color];
  $('team').title=threat?'Король под ударом':G.sides[color];
  $('invite').innerHTML=icon('people')+'<span>'+(room?'Комната':'Онлайн')+'</span>';
  $('invite').title=room?'Управление комнатой':'Пригласить друга по ссылке';
  $('invite').setAttribute('aria-label',room?'Комната':'Онлайн');
  $('reset').title=room?'Выйти из комнаты':'Новая партия';
  $('reset').setAttribute('aria-label',$('reset').title);
  $('reset').innerHTML=room?icon('close')+'<span>Выйти</span>':icon('plus')+'<span>Новая партия</span>';
  $('heading').textContent=tutorial()?['Диагональ','Три хода','Взятие','Рокировка','Рокировка'][lesson]:won?'Финиш':room&&room.state!=='connected'?'Пауза':room||prefs.bot?(bot||other?'Ход соперника':'Ваш ход'):'Ход '+(g.side?'чёрных':'белых');
  let action='',tip='',disabled=false,preview=false;
  if(tutorial()){
    const step=currentDemo();
    tip=step?step[3]:examples[lesson].result;
    action=step?'Показать ход ':lesson===examples.length-1?'К партии ':'Дальше ';
  }else if(room&&room.state!=='connected'){
    tip=roomText();action=room.personal?'Комната ИРИС':room.host||room.state==='waiting'?'Пригласить друга':'Открыть комнату';
  }else if(won){
    action=room?(room.readyMe?'Ждём реванша…':room.readyOther?'Принять реванш':'Предложить реванш'):'Новая партия';
    disabled=!!room?.readyMe;tip=G.sides[g.winner]+' победили. '+(g.resigned!==undefined?G.sides[g.resigned]+' сдались.':g.mode==='last'&&g.winner===0?'Все волны отбиты.':'Король взят.');
  }else if(rolling){
    action='Бросок…';disabled=true;tip='Ждём результат броска.';
  }else if(n===0&&f!==0){
    action='Заряд получен';disabled=true;tip=count(f)+' в запасе у '+(g.side?'чёрных.':'белых.')+' '+(f==='gold'?'Одна фигура сможет пойти дважды.':'Можно добавить ход другой фигурой.');
  }else if(n===0){
    action='Пропуск хода';disabled=true;tip='Пустая грань. Очередь переходит к '+(g.side?'белым.':'чёрным.');
  }else if(bot||other||room?.pending){
    disabled=true;action=bot?'Соперник думает…':other?'Ход соперника':'Синхронизация…';
    tip=g.steps.length?'Последний ход — '+G.notation(g.steps.at(-1))+'.':ready?'Вы играете за '+(prefs.human?'чёрных.':'белых.'):boost?'Активирован «'+count(boost)+'». Доступно '+count(n)+'.':
      PlayHints.noCapture(g)?'Соперник может пойти только на свободную клетку.':f==='vanguard'?'Соперник ходит пешкой или конём.':'На кубике '+count(n)+'.';
  }else if(ready){
    action=icon('roll')+'Бросить кубик';
    if(threat)tip='Ваш король под ударом. Попробуйте защитить его после броска.';
    else if(g.event)tip=PlayHints.events[g.event][1];
    else if(g.spawned?.length)tip='Подкрепление на '+g.spawned.map(G.coord).join(', ')+'. Сохраните белого короля.';
    else if(g.mode==='mirror'&&g.side)tip='Бросьте кубик, чтобы повторить грань белых.';
    else if(g.mode==='captains'&&g.ply<=2)tip='После броска выберите короля. Золотом отмечены его особые ходы.';
    else if(g.ply===1)tip='Потяните кубик и отпустите или нажмите кнопку броска.';
    else {
      const prev=logs.at(-1);
      tip=!prev.limit&&prev.dice[0]?(prev.side?'Чёрные':'Белые')+' получили заряд «'+count(prev.dice[0])+'».':
        'Ход '+(prev.side?'чёрных':'белых')+' — '+(prev.steps.map(G.notation).join(', ')||'пропуск')+'.';
    }
  }else if(!all.length){
    action=room?'Передаём ход…':'Завершить ход ';disabled=!!room;
    tip=left?'Для этой грани больше нет доступных ходов.':room?'Все ходы сделаны.':undo.length?'Передайте ход или отмените последнее действие.':'Передайте ход сопернику.';
    if(threat&&!room&&undo.length)tip='Король под ударом. Можно отменить действие до передачи хода.';
  }else{
    preview=true;
    action=sample?icon('close')+'Скрыть пример':icon('example')+'Показать пример';
    const castles=all.filter(m=>m.from===sel&&m.castle);
    const specific=PlayHints.prompt(g,sel,sample);
    if(castles.length&&!sample)tip=castles.map(m=>(m.to>m.from?'Короткая':'Длинная')+' рокировка — '+(g.homes?'ладья ':'')+G.coord(m.to)+'.').join(' ');
    else if(specific)tip=specific;
    else if(canSpend()){
      const bag=g.reserve[g.side];
      tip=bag.includes('gold')&&bag.includes('violet')?'Ромб добавит ход, молния даст повтор. Нажмите на заряд до хода.':
        bag.includes('gold')?'До хода нажмите на молнию, чтобы пойти одной фигурой дважды.':
        'До хода нажмите на ромб, чтобы добавить ход другой фигурой.';
    }
    else if(boost==='gold'&&!g.steps.some(m=>m.repeat))tip=left===1?'Снова походите одной из уже сыгравших фигур.':'Одна фигура может сделать два хода за этот бросок.';
    else if(boost==='gold')tip='Повтор использован. Выберите другую фигуру.';
    else if(boost==='violet'&&!g.steps.length)tip='Резерв добавил ход. Выбирайте разные фигуры.';
    else if(threat)tip='Король под ударом! Попробуйте увести его или перекрыть линию атаки.';
    else tip=g.steps.length?'Выберите другую отмеченную фигуру.':left>1?'Сделайте '+count(left)+' разными фигурами.':'Выберите отмеченную фигуру, затем клетку назначения.';
  }
  const warning=message||(!tutorial()&&threat&&!bot&&!other&&!sample);
  $('hint').className=warning?'warn':sample?'exampleHint':preview?'pickHint':'';
  const hint=message||tip;
  if($('hint').textContent!==hint)$('hint').textContent=hint;
  $('primary').classList.toggle('previewMove',preview);
  $('primary').classList.toggle('showing',!!sample);
  $('primary').innerHTML=action;$('primary').disabled=disabled;
  $('undo').disabled=!!room||!undo.length||rolling||bot||(won&&!tutorial());
  $('undo').hidden=!!room;
  $('resign').hidden=tutorial()||won;
  $('resign').disabled=!!room&&(room.state!=='connected'||room.pending);
  $('undo').title=room?'В сетевой игре отмена недоступна':g.steps.at(-1)?.hit?'Взятие окончательное':'Отменить последнее действие';
  $('history').disabled=tutorial();
  $('sound').innerHTML=icon(prefs.sound?'sound':'mute');
  $('sound').title=prefs.sound?'Выключить звук':'Включить звук';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function render(){
  $('classicView').hidden=!room;
  const options=activeMoves();
  if(sample&&!options.some(m=>m.from===sample.from&&m.to===sample.to))sample=null;
  if(!options.some(m=>m.from===sel))sel=null;
  if(tutorial()&&options.length)sel=options[0].from;
  if($('key').dataset.mode!==G.mode(g)||$('key').dataset.event!==(g.event||'')){
    $('key').dataset.event=g.event||'';
    $('key').dataset.mode=G.mode(g);$('key').innerHTML=legend(G.mode(g),true);
    document.querySelector('.play').dataset.variant=G.mode(g);
  }
  for(const entry of $('key').children)entry.classList.toggle('current',!rolling&&String(G.face(g))===entry.dataset.face);
  board(options);captured();charges();modeStatus();status(options);dice();
  const match=club.match();$('cupMatch').hidden=!match;
  if(match){
    $('cupMatch').textContent=match.name+' · '+match.names.join(' — ');
    $('heading').textContent=(g.winner===null?'Ход · ':'Победа · ')+match.names[g.winner??g.side];
    $('mode').textContent='Турнир';$('mode').title='Открыть турнирную сетку';
    $('reset').title='К турнирной сетке';$('reset').setAttribute('aria-label',$('reset').title);
    $('reset').innerHTML=icon('cup')+'<span>Сетка</span>';
    $('invite').hidden=true;
    if(g.winner!==null)$('primary').textContent='К турнирной сетке';
  }else $('invite').hidden=false;
}
function clearFocus(){sel=null;message='';sample=null;priorSelection=null;}
function toggleSample(){
  if(tutorial()||!activeMoves().length)return;
  message='';
  if(sample){sel=priorSelection;sample=null;priorSelection=null;}
  else{
    const move=PlayHints.example(g,sel);
    if(!move)return;
    priorSelection=sel;sample=move;sel=move.from;
    cursor=move.to;
    haptic('light');
  }
  render();
}
function later(fn,ms){clearTimeout(timer);timer=setTimeout(fn,ms);}
function runBot(){
  if(!machine()||rolling)return;
  if($('modal').open||document.hidden){later(runBot,500);return;}
  if(!g.dice.length){rollNow();return;}
  if(!botLine.length){
    const {line,power}=G.botTurn(g,prefs.level);
    botLine=line;
    if(power){
      chargeEffect(power,false);g=G.empower(g,power);save();render();later(runBot,600);return;
    }
  }
  if(botLine.length)commit(botLine.shift());
  else finishTurn();
}
function resume(){
  clearTimeout(timer);
  if(rolling||tutorial()||g.winner!==null)return;
  if(room&&(!room.host||room.state!=='connected'))return;
  if(g.dice.length&&g.dice[0].n===0){later(finishTurn,1200);return;}
  if(room&&g.dice.length&&!G.moves(g).length){later(finishTurn,680);return;}
  if(machine())later(runBot,590);
}
function rollNow(duration=580){
  if(rolling||g.dice.length||tutorial()||g.winner!==null)return;
  tossDuration=duration;
  if(room&&!room.host){sendRequest('roll');return;}
  g=G.roll(g,G.randomRoll(g));rolling=true;clearFocus();sound('dice');render();save();publish();
  later(()=>{rolling=false;render();resume();},motion()?tossDuration:0);
}
function finishTurn(){
  if(room&&(!room.host||room.state!=='connected'))return;
  const next=G.next(g);
  if(next===g)return;
  logs.push(G.record(g));g=next;undo=[];botLine=[];clearFocus();save();render();publish();resume();
  if(g.winner!==null){score();sound('win');victory();return;}
  if(g.event||g.spawned?.length){shine($('felt'),'reveal');haptic('light');}
}
// Effects never block clicks or change the turn timer. Their origin follows
// the displayed square, including on the other player's rotated board.
function shine(parent,kind,delay=0){
  if(!parent||!motion()||!Element.prototype.animate)return;
  const pulse=document.createElement('span');
  pulse.className='flare '+kind;
  pulse.setAttribute('aria-hidden','true');
  parent.append(pulse);
  const reveal=kind==='reveal',deny=kind==='denied';
  pulse.animate([
    {opacity:0,transform:'scale(.42)'},
    {opacity:1,transform:'scale(.92)',offset:.28},
    {opacity:0,transform:'scale('+(reveal?1.13:1.28)+')'}
  ],{duration:deny?260:reveal?510:360,delay,easing:'ease-out',fill:'both'}).onfinish=()=>pulse.remove();
}
function burst(parent,x,y,delay,toss=false){
  if(!club.prefs.effects)return;
  const fx=document.createElement('span');
  fx.className='burst'+(toss?' toss':parent===$('board')?' strike':'');
  fx.setAttribute('aria-hidden','true');
  fx.style.left=x+'%';fx.style.top=y+'%';
  parent.append(fx);
  const options={delay,duration:350,easing:'cubic-bezier(.15,.64,.34,1)',fill:'both'};
  const ring=document.createElement('i');fx.append(ring);
  ring.animate([{transform:'scale(.35)',opacity:.95},{transform:'scale(1.7)',opacity:0}],options);
  const count=toss?20:16;
  for(let i=0;i<count;i++){
    const spark=document.createElement('b'),a=i*2*Math.PI/count+.25;
    fx.append(spark);
    const d=(i%2?.7:1.1)*(1+.12*Math.sin(i*3.8));
    const dx=Math.cos(a)*d*(toss?1.27:1),dy=Math.sin(a)*d*(toss?.59:1);
    const pose=(r,s)=>'translate('+dx*r+'em,'+dy*r+'em) rotate('+r*110+'deg) scale('+s+')';
    spark.animate([{transform:pose(.17,.55),opacity:1},{transform:pose(.64,1.15),opacity:1,offset:.46},
      {transform:pose(1,.34),opacity:0}],{...options,duration:305+i%4*36});
  }
  setTimeout(()=>fx.remove(),delay+440);
}
function trail(part,duration,castle){
  if(!club.prefs.effects)return;
  const index=i=>prefs.flip?63-i:i;
  const a=index(part.from),b=index(part.to),x=b%8-a%8,y=(b>>3)-(a>>3);
  const ray=document.createElement('span');
  ray.className='moveLight';ray.setAttribute('aria-hidden','true');
  Object.assign(ray.style,{left:(a%8+.5)*12.5+'%',top:((a>>3)+.5)*12.5+'%',width:Math.hypot(x,y)*12.5+'%'});
  $('board').append(ray);
  const pose=(start,length)=>'rotate('+Math.atan2(y,x)+'rad) translateX('+start+'%) scaleX('+length+')';
  ray.animate([{transform:pose(0,.01),opacity:0},{transform:pose(0,.65),opacity:1,offset:.36},
    {transform:pose(26,.74),opacity:.86,offset:.58},{transform:pose(100,.01),opacity:0}],
    {duration:duration+90,easing:'ease-out'}).onfinish=()=>ray.remove();
  if(castle)burst($('board'),(b%8+.5)*12.5,((b>>3)+.5)*12.5,duration*.72);
}
function animateLast(last=g.steps.at(-1)){
  if(!last)return;
  sound(g.winner!==null?'win':last.hit?'hit':'place');
  if(!tutorial()&&last.hit?.t==='q')club.speak('queen');
  else if(!tutorial()&&(g.winner!==null||g.steps.filter(m=>m.hit).length>=3))club.speak('plan');
  else if(!tutorial()&&last.castle)club.speak('castle');
  else if(!tutorial()&&last.promo)club.speak('pawn');
  if(!motion()||!Element.prototype.animate)return;
  const film=club.prefs.cinema&&last.hit,royal=film&&last.hit.t==='k';
  const duration=royal?870:film?405:last.castle?350:last.man.t==='n'?315:last.hit?265:226;
  if(film){
    const field=document.querySelector('main .frame'),j=prefs.flip?63-last.to:last.to;
    const origin=(j%8+.5)*12.5+'% '+((j>>3)+.5)*12.5+'%';
    field.animate([{scale:'1',transformOrigin:origin},{scale:royal?'1.16':'1.048',transformOrigin:origin,offset:.58},
      {scale:'1',transformOrigin:origin}],{duration:duration+265,easing:'ease-in-out'});
  }
  if(last.hit||last.castle)haptic(last.hit?'heavy':'light');
  for(const part of last.castle?[{...last,to:last.castle.king??last.to},last.castle]:[last]){
    if(part.from===part.to)continue;
    const img=$('board').querySelector('[data-cell="'+part.to+'"] .piece');
    if(!img)continue;
    trail(part,duration,last.castle);
    const factor=(prefs.flip?-1:1)*100/.98,dx=(part.from%8-part.to%8)*factor,dy=((part.from>>3)-(part.to>>3))*factor;
    const lift=part===last&&last.man.t==='n'?-.76:last.castle?-.31:last.man.t==='r'?0:-.1;
    const frames=[{transform:'translate('+dx+'%,'+dy+'%)'},
      {transform:'translate('+dx*.44+'%,'+(dy*.44+lift*100)+'%) scale(1.075)',offset:.42},
      {transform:'translateY(2%) scale(1.04,.96)',offset:.84},{transform:'none'}];
    if(last.man.t==='n')frames[1].transform+=' scale(1.15) rotate('+(dx<0?7:-7)+'deg)';
    if(last.man.t==='r')frames[1]={transform:'translate('+dx*.84+'%,'+dy*.84+'%)',offset:.39};
    img.parentNode.style.zIndex=part===last?'3':'2';
    img.animate(frames,{duration,easing:'cubic-bezier(.33,.05,.22,1)'});
    shine(img.parentNode,part.hit?'capture':part.promo||last.castle?'royal':'arrival',duration*.62);
    if(part.promo||part.hit){
      const target=part.promo?img:$('rails').querySelectorAll('.rail')[prefs.flip?1-part.hit.s:part.hit.s]?.querySelector('.total');
      target?.animate([{color:'#ffdf77',transform:'scale(1.42)'},{transform:'scale(1)'}],
        {duration:400,delay:duration,easing:'ease-out'});
    }
    if(!part.hit)continue;
    // Keep the captured figure in place until the incoming piece reaches it.
    const ghost=document.createElement('span');
    ghost.className='departing';ghost.innerHTML=piece(part.hit);
    img.before(ghost);
    const hit=duration*.69;
    if(club.prefs.effects&&Spectacle.capture(part,img,ghost,hit,prefs.flip,Arena.anchor(part.to)))continue;
    ghost.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(-28%) rotate(18deg) scale(.5)'}],
      {duration:185,delay:hit,easing:'cubic-bezier(.25,.55,.3,1)',fill:'both'}).onfinish=()=>ghost.remove();
    if(club.prefs.effects){
      for(let i=0;i<12;i++){
        const fragment=document.createElement('span');
        fragment.className='departing splinter';fragment.innerHTML=piece(part.hit);
        const x=i%4*25,y=Math.floor(i/4)*34;
        fragment.style.clipPath='polygon('+x+'% '+y+'%,'+(x+26)+'% '+y+'%,'+(x+22)+'% '+(y+32)+'%,'+x+'% '+(y+35)+'%)';
        img.before(fragment);
        const a=i*2.4,v=70+i%4*23;
        fragment.animate([{transform:'none',opacity:0},{opacity:1,offset:.06},
          {transform:'translate('+Math.sin(a)*v+'%,'+(-50+Math.cos(a)*v)+'%) rotate('+(i*49)+'deg)',opacity:.91,offset:.62},
          {transform:'translate('+Math.sin(a)*v*1.35+'%,'+(104+Math.cos(a)*v)+'%) rotate('+(i*84)+'deg)',opacity:0}],
          {duration:royal?694:395,delay:hit,fill:'both',easing:'ease-out'}).onfinish=()=>fragment.remove();
      }
    }
    const j=prefs.flip?63-part.to:part.to;
    burst($('board'),(j%8+.5)*12.5,((j>>3)+.5)*12.5,hit);
  }
}
function commit(m){
  if(!m)return;
  if(room&&!room.host){sendRequest([m.from,m.to]);return;}
  const next=G.take(g,m);
  if(next===g)return;
  if(next.steps.at(-1).hit)undo=[];
  else if(!room&&!machine())undo.push(g);
  g=next;clearFocus();score();save();render();publish();animateLast();
  if(tutorial())return;
  if(g.winner!==null){victory();return;}
  resume();
}
function cell(i){
  if(blocked()||machine()||rolling||g.winner!==null)return;
  message='';
  if(!g.dice.length){message='Сначала бросьте кубик.';render();return;}
  const opts=activeMoves();
  if(!opts.length)return;
  const m=opts.find(a=>a.from===sel&&a.to===i);
  if(m){commit(m);return;}
  if(tutorial()){render();return;}
  sample=null;priorSelection=null;
  if(opts.some(m=>m.from===i))sel=sel===i?null:i;
  else if(g.done.includes(i)){sel=null;message='Эта фигура уже ходила. Выберите другую фигуру.';}
  else if(g.b[i]?.s===g.side)message=PlayHints.restricted(g)==='vanguard'?
    'Авангард разрешает ход только отмеченной пешкой или конём.':'Этой фигурой ходить нельзя. Выберите фигуру с голубой меткой.';
  else if(g.b[i]&&PlayHints.noCapture(g))message=sel===null?
    'Брать фигуры нельзя. Выберите фигуру с голубой меткой.':'Брать нельзя. Нажмите на пустую клетку с точкой.';
  else if(sel!==null)message='Сюда пойти нельзя. Выберите отмеченную клетку.';
  else sel=null;
  render();
  if(message)shine($('board').querySelector('[data-cell="'+i+'"]'),'denied');
  else if(sel!==null){
    shine($('board').querySelector('.selected'),'select');
    haptic('light');
  }
}

function undoLast(){
  if($('undo').disabled)return;
  g=undo.pop();clearFocus();save();render();sound('place');
}
function endByResignation(side){
  if(g.winner!==null)return;
  clearTimeout(timer);rolling=false;botLine=[];undo=[];clearFocus();
  g={...g,resigned:side,winner:1-side};
  score();save();publish();render();showVictory();
}
function confirmResign(){
  if(tutorial()||g.winner!==null||$('resign').disabled)return;
  const side=room?room.my:prefs.bot?prefs.human:g.side;
  const active=room,round=room?.round;
  modal('Сдаться?', '<p>Вы играете за '+(side?'чёрных.':'белых.')+' Соперник победит. Отменить сдачу нельзя.</p>'+
    '<button class="action" id="keepPlaying">Продолжить игру</button><button class="outline" id="yesResign">'+icon('flag')+' Сдаться</button>');
  $('keepPlaying').onclick=close;
  $('yesResign').onclick=()=>{
    close();
    if(g.winner!==null||room!==active||room?.round!==round||$('resign').disabled)return;
    if(room&&!room.host){
      room.pending=room.transport.send({t:'resign',round});
      render();
    }else endByResignation(side);
  };
}
function modal(title,body,scene=''){
  $('modal').className=scene;
  $('modalHeading').textContent=title;$('modalBody').innerHTML=body;
  if(!$('modal').open)$('modal').showModal();
  $('modal').scrollTop=0;
}
function close(){$('modal').close();}
function introArt(){
  return '<div class="duelArt" aria-hidden="true">'+Livery.crest()+piece({t:'n',s:0})+piece({t:'n',s:1})+'</div>';
}
const rulesKey='shnardy.rules.v1';
function welcome(){
  modal('СОЮЗНЫЕ ШНАРДЫ','<img class="studio" src="soyuzny.svg" alt="Союзный">'+introArt()+
    '<img class="gameLogo" src="shardy.svg?v=16" alt="Союзные Шнарды">'+
    '<table class="quickRules" aria-label="Правила игры"><tbody>'+
    '<tr><th scope="row">Цель</th><td>Возьмите короля соперника.</td></tr>'+
    '<tr><th scope="row">Кубик</th><td>Потяните и отпустите кубик или нажмите кнопку броска.</td></tr>'+
    '<tr><th scope="row">Ходы</th><td>Точки дают от 1 до 3 ходов разными фигурами. Особые грани зависят от режима.</td></tr>'+
    '<tr><th scope="row">Вдвоём</th><td>Играйте по очереди или нажмите «Онлайн» и отправьте ссылку другу.</td></tr>'+
    '</tbody></table><button class="action" id="begin">Играть</button>'+(embedded?'':'<a class="openLibrary" href="./index.html">Все игры</a>'),'intro learning');
  $('modal').addEventListener('close',()=>{
    try{localStorage.setItem(rulesKey,'1');}catch{}
    route();
  },{once:true});
  $('begin').onclick=close;
  $('begin').focus({preventScroll:true});
}
function roomText(){
  if(!room)return '';
  return ({
    connecting:'Устанавливаем соединение…',
    waiting:'Комната готова. Отправьте ссылку второму игроку.',
    local:'Сервис связи пока недоступен. Можно играть в двух вкладках одного браузера.',
    connected:'Соперник подключён. Вы играете за '+(room.my?'чёрных.':'белых.'),
    lost:'Связь прервалась. Ждём возвращения второго игрока…',
    busy:'Комната уже занята. Проверьте, не открыта ли она в другой вкладке.',
    error:'Подключиться не удалось. Проверьте, что создатель открыл комнату, и повторите попытку.'
  })[room.state]||'Ожидаем подключения…';
}
function roomLink(){
  if(location.protocol==='file:')return room.id;
  const url=new URL(location.href);
  url.search='';url.hash='join='+room.id;
  return url.href;
}
function showRoom(){
  if(!room)return;
  const share=room.host||room.online;
  modal(share&&room.state!=='connected'?'Пригласить друга':'Игра по ссылке',
    '<p id="roomStatus" role="status"></p>'+
    (share?'<div id="roomShare"><label class="note shareLabel" for="roomLink">'+(location.protocol==='file:'?'Ваш код для второго игрока':room.online?'Ссылка на партию':'Ссылка для второго игрока')+'</label><input id="roomLink" readonly spellcheck="false"><button class="action" id="copyLink">Скопировать '+(location.protocol==='file:'?'код':'ссылку')+'</button></div>':'')+
    '<p class="note">Создатель начинает белыми. Не закрывайте вкладку до конца партии. Для связи с другого устройства нужен интернет, некоторые сети не поддерживают прямое соединение.</p>'+
    '<button class="outline" id="retryRoom">Повторить подключение</button>'+
    '<button class="outline" id="backTable">К доске</button><button class="bare exit" id="leaveRoom">Выйти из комнаты</button>');
  if(share){
    $('roomLink').value=roomLink();
    $('roomLink').onclick=e=>e.target.select();
    const button=$('copyLink'),input=$('roomLink'),label=button.textContent;
    button.onclick=async()=>{
      input.select();
      let copied=false;
      try{await navigator.clipboard.writeText(input.value);copied=true;}catch{try{copied=document.execCommand('copy');}catch{}}
      button.textContent=copied?'Скопировано':'Скопируйте выделенный текст';
      setTimeout(()=>button.textContent=label,2300);
    };
  }
  $('backTable').onclick=close;
  $('retryRoom').onclick=()=>room.transport.retry();
  $('leaveRoom').onclick=confirmLeave;
  roomDetails();
}
function roomDetails(){
  if(!$('roomStatus')||!room)return;
  $('roomStatus').textContent=(room.state==='connecting'?'':variants[G.mode(g)]+' · ')+roomText();
  $('retryRoom').hidden=['waiting','connected','connecting'].includes(room.state);
}
function freezeRoom(){
  if(!room?.host||!persist)return;
  try{sessionStorage.setItem('nardo.host',JSON.stringify({id:room.id,rev:room.rev,round:room.round,...packed()}));}catch{}
}
function pushState(){
  if(!room?.host||room.state!=='connected')return;
  room.transport.send({t:'state',rev:room.rev,round:room.round,...packed()});
}
function publish(){
  if(!room?.host)return;
  room.rev++;freezeRoom();pushState();
}
function sendRequest(action){
  if(!room||blocked()||room.host||rolling||g.winner!==null)return;
  room.pending=true;render();
  if(!room.transport.send({t:'play',rev:room.rev,action})){
    room.pending=false;render();
  }
}
function rematch(){
  if(!room||room.state!=='connected'||g.winner===null||room.readyMe)return;
  room.readyMe=true;room.transport.send({t:'again',round:room.round});
  close();render();restartIfBoth();
}
function restartIfBoth(){
  if(!room?.host||!room.readyMe||!room.readyOther||g.winner===null)return;
  room.readyMe=room.readyOther=false;room.round++;room.my=room.round%2;
  g=G.initial(G.mode(g));logs=[];undo=[];prefs.human=room.my;prefs.flip=!!room.my;
  enemy(room.enemyId);clearFocus();close();publish();shareArmy();render();
}
function receive(m){
  if(!room||room.state!=='connected'&&!(room.online&&room.state==='waiting'))return;
  if(m.t==='army'&&!room.online){enemy(m.id);return;}
  if(m.t==='again'&&g.winner!==null&&m.round===room.round){
    room.readyOther=true;render();restartIfBoth();return;
  }
  if(room.host){
    if(m.t==='resign'&&m.round===room.round&&g.winner===null){endByResignation(1-room.my);return;}
    if(m.t==='read'){pushState();return;}
    if(m.t!=='play')return;
    if(m.rev!==room.rev||g.side===room.my||rolling||g.winner!==null){pushState();return;}
    const a=m.action;
    if(a==='roll'&&!g.dice.length){rollNow();return;}
    if(a==='gold'||a==='violet'){
      const next=G.empower(g,a);
      if(next===g){pushState();return;}
      chargeEffect(a,false);g=next;clearFocus();publish();render();return;
    }
    const move=Array.isArray(a)&&a.length===2&&G.moves(g).find(p=>p.from===a[0]&&p.to===a[1]);
    if(move)commit(move);else pushState();
    return;
  }
  if(m.t!=='state'||m.mode==='last'||!Number.isSafeInteger(m.rev)||m.rev<room.rev||!Number.isSafeInteger(m.round)||m.round<0)return;
  let state;
  try{state=replayState(m);}catch{return;}
  const old=g,reset=m.round!==room.round;
  if(!room.pending||room.my!==old.side)tossDuration=580;
  if(reset){room.readyMe=room.readyOther=false;close();}
  room.pending=!!m.queued;room.rev=m.rev;room.round=m.round;
  if(room.online){
    room.readyMe=!!(m.ready&(1<<m.seat));
    room.readyOther=!!(m.ready&(1<<(1-m.seat)));
  }
  const color=(room.online?m.seat:1)^(room.round%2);
  if(color!==room.my){room.my=color;prefs.human=color;prefs.flip=!!color;enemy(room.enemyId);shareArmy();}
  if(!reset&&state.g.dice[0]?.boost&&!old.dice[0]?.boost&&old.ply===state.g.ply)
    chargeEffect(state.g.dice[0].boost,false);
  g=state.g;logs=state.logs;undo=[];clearFocus();
  clearTimeout(timer);
  rolling=g.winner===null&&!reset&&g.dice.length>0&&g.ply===old.ply&&!old.dice.length&&!g.steps.length;
  render();
  if(rolling){sound('dice');later(()=>{rolling=false;render();},motion()?tossDuration:0);}
  if(!reset&&g.steps.length&&(g.ply!==old.ply||g.steps.length>old.steps.length))animateLast();
  // A poll can include both the opponent's last move and the turn change.
  else if(!reset&&!g.steps.length&&g.ply===old.ply+1&&logs.at(-1)?.steps.length>old.steps.length){
    animateLast(logs.at(-1).steps.at(-1));
  }
  score();
  if(old.winner===null&&g.winner!==null){
    if($('yesResign'))close();
    if(g.resigned!==undefined)showVictory();else victory();
  }
}
function connectRoom(id,host,restore){
  if(!room)Livery.prepareRoom(wardrobe,()=>joinPeer(id,host,restore),host&&!restore?.rev);
}
function joinPeer(id,host,restore){
  if(room)return;
  if(tutorial())leave();
  clearTimeout(timer);rolling=false;botLine=[];clearFocus();
  const local={g,logs,undo,prefs};
  const round=restore?.round||0,my=host?round%2:1-round%2;
  g=restore?.g||G.initial();logs=restore?.logs||[];undo=[];
  prefs={...prefs,bot:false,human:my,flip:!!my};
  const r={local,id,host,my,round,state:'connecting',pending:!host,rev:restore?.rev||0,readyMe:false,readyOther:false};
  room=r;enemy();
  if(host){freezeRoom();try{window.history.replaceState(null,'','#table');}catch{}}
  r.transport=RoomTransport.open({id,host,onStatus:state=>{
    if(room!==r)return;
    r.state=state;r.pending=!host;rolling=false;clearTimeout(timer);clearFocus();
    if(state==='connected'){
      if($('roomStatus'))close();
      shareArmy();
      if(host){pushState();resume();}
      if(room.readyMe)r.transport.send({t:'again',round:r.round});
    }
    roomDetails();render();
  },onMessage:m=>{if(room===r)receive(m);}});
  showRoom();render();
}
function confirmLeave(){
  if(!room)return;
  const help=room.personal?'Чтобы вернуться к партии, откройте свою кнопку в ИРИС.':room.online?'Вернуться к партии можно по той же ссылке в этом браузере.':'Сетевая партия прервётся. Вы вернётесь к игре, которая была открыта до подключения.';
  modal('Выйти из комнаты?', '<p>'+help+'</p><button id="stay" class="action">Продолжить игру</button><button id="exitGame" class="outline">Выйти из комнаты</button>');
  $('stay').onclick=close;
  $('exitGame').onclick=()=>{
    clearTimeout(timer);rolling=false;
    const r=room;room=null;r.transport.close();Livery.leaveRoom();classicButton(false);
    if(r.host)try{sessionStorage.removeItem('nardo.host');}catch{}
    try{const u=new URL(location.href);u.searchParams.delete('play');u.searchParams.delete('iris');if(u.pathname==='/')u.searchParams.set('start','1');u.hash='';window.history.replaceState(null,'',u.href);}catch{}
    g=r.local.g;logs=r.local.logs;undo=r.local.undo;prefs=r.local.prefs;
    close();clearFocus();render();resume();
  };
}
function startOnline(mode){
  if(room){showRoom();return;}
  if(location.protocol==='file:'){
    modal('Играть вдвоём','<p>Откройте этот файл на обоих устройствах с интернетом. Один игрок создаёт комнату, второй вводит полученный код.</p><button class="action" id="newRoom">Создать комнату</button><label class="note shareLabel" for="joinCode">Код или приглашение соперника</label><input id="joinCode" autocomplete="off" spellcheck="false" maxlength="512"><p id="badCode" role="status"></p><button class="outline" id="byCode">Присоединиться</button>');
    $('newRoom').onclick=()=>connectRoom(RoomTransport.newId(),true,{g:G.initial(mode)});
    $('byCode').onclick=()=>{
      const m=/(?:^|#join=)([a-f0-9]{32})$/.exec($('joinCode').value.trim());
      if(!m){$('badCode').textContent='Проверьте код. В нём должно быть 32 символа.';return;}
      connectRoom(m[1],false,null);
    };
    return;
  }
  connectRoom(RoomTransport.newId(),true,{g:G.initial(mode)});
}
function route(){
  if(params.has('iris')||params.has('play')){
    modal('Приглашение на другом сервере',
      '<p>Здесь доступны прямые приглашения между игроками. Нажмите «Онлайн», чтобы создать новую ссылку.</p>'+
      '<button class="action" id="localGame">К доске</button>');
    $('localGame').onclick=close;
    $('modal').addEventListener('close',()=>{window.history.replaceState(null,'',location.pathname+'?start=1');resume();},{once:true});
    return;
  }
  const join=/^#join=([a-f0-9]{32})$/.exec(location.hash);
  if(join){connectRoom(join[1],false,null);return;}
  if(location.hash==='#table'&&persist){
    try{
      const data=JSON.parse(sessionStorage.getItem('nardo.host'));
      if(/^[a-f0-9]{32}$/.test(data?.id)&&Number.isSafeInteger(data.rev)&&Number.isSafeInteger(data.round)){
        connectRoom(data.id,true,{...replayState(data,true),rev:data.rev,round:data.round});return;
      }
    }catch{}
  }
  if(location.hash==='#examples')lessonList();
  resume();
}

function victory(){
  const won=g;
  if(motion())setTimeout(()=>{if(won===g&&!$('modal').open)showVictory();},club.prefs.cinema?1480:800);
  else showVictory();
}
function showVictory(){
  const match=club.match();
  const title=match?'Победа · '+match.names[g.winner]:room||prefs.bot?(g.winner===prefs.human?'Вы победили!':'Победил соперник'):('Победили '+(g.winner?'чёрные':'белые'));
  const result=g.resigned!==undefined?G.sides[g.resigned]+' сдались.':
    g.mode==='last'&&g.winner===0?'Король выстоял все пять волн.':'Король взят на поле <b>'+G.coord(g.steps.at(-1).to)+'</b>.';
  modal(title,'<div class="trophy" aria-hidden="true">'+piece({t:'k',s:g.winner})+'</div><p>'+result+' Бросков за партию — '+(logs.length+Number(!!g.dice.length))+'.</p><button class="action" id="again">'+(room?'Реванш со сменой цвета':club.active()?'К турнирной сетке':'Сыграть ещё')+'</button><button class="outline" id="look">Посмотреть доску</button>');
  replayButton(false);
  $('again').onclick=room?rematch:setup;$('look').onclick=close;
  if(motion()&&Element.prototype.animate&&(!(room||prefs.bot)||g.winner===prefs.human)){
    const podium=document.querySelector('.trophy');
    burst(podium,14,55,50);burst(podium,87,35,135);burst(podium,49,32,260);
    haptic('medium');
  }
}
function lessonList(){
  modal('Примеры ходов','<p>Выберите позицию. Вернуться к партии можно в любой момент.</p>'+examples.map((e,i)=>'<button class="exRow" data-demo="'+i+'">'+face(e.roll)+'<span><b>'+e.title+'</b><small>'+e.short+'</small></span>' + '</button>').join('')+(tutorial()?'<button class="outline" id="leave">Вернуться к партии</button>':''));
  if($('leave'))$('leave').onclick=leave;
}
function startLesson(i){
  if(room||club.active())return;
  clearTimeout(timer);rolling=false;botLine=[];
  if(!tutorial())parked={g,logs,undo,flip:prefs.flip};
  lesson=i;prefs.flip=false;g=G.initial();logs=[];undo=[];
  if(i===2){
    g.b.fill(null);
    g.b[62]={s:0,t:'k'};g.b[60]={s:0,t:'r'};g.b[4]={s:1,t:'k'};
    g.b[0]={s:1,t:'r'};g.b[9]={s:1,t:'p'};g.b[14]={s:1,t:'p'};
    g.b[48]={s:0,t:'p'};g.b[53]={s:0,t:'p'};g.b[36]={s:0,t:'n'};g.b[21]={s:1,t:'p'};
  }else if(i===3||i===4){
    const setup=i===3?[[52,36],[62,45],[61,34]]:[[11,27],[1,18],[2,29],[3,11]];
    for(const [from,to] of setup){g.b[to]=g.b[from];g.b[from]=null;}
    if(i===4){g.side=1;prefs.flip=true;}
  }
  g=G.roll(g,examples[i].roll);
  clearFocus();close();render();
}
function leave(){
  if(!tutorial())return;
  g=parked.g;logs=parked.logs;undo=parked.undo;prefs.flip=parked.flip;
  lesson=-1;parked=null;clearFocus();close();render();save();resume();
}
function setup(online=false){
  if(club.active()){club.showCup();return;}
  if(room){confirmLeave();return;}
  const match=tutorial()?parked.g:g;
  let opponent=online===true?2:prefs.bot?0:1,human=prefs.human,level=prefs.level,name=G.mode(match);
  if(online===true&&name==='last')name='classic';
  const names=Object.keys(variants);
  const symbols={
    classic:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
    tactics:'M4 20 20 4M10 4h10v10M4 5l4 4M4 9l4-4M15 16l4 4M15 20l4-4',
    energy:'M14 2 4 14h7l-1 8 10-13h-7z',
    chaos:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
    last:'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6zM8 9l1 5h6l1-5-3 2-1-3-1 3z',
    shuffle:'M2 5h5v5H2zm8 9h5v5h-5zM17 5h5v5h-5zM5 13v4h2M19 13v4h-1M10 8l2-2 2 2',
    mirror:'M12 3v18M8 5 2 12l6 7zM16 5l6 7-6 7z',
    captains:'M3 6l5 4 4-7 4 7 5-4-3 11H6zM7 21h10'
  };
  const ruleset=()=>'<div id="ruleset" class="subrow">'+names.map((n,i)=>
    '<button data-mode="'+n+'" aria-pressed="'+(n===name)+'" class="'+(n===name?'selected':'')+'" data-index="'+i+'">'+
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[n]+'"/></svg>'+
    '<span>'+variants[n]+'</span></button>').join('')+'</div>';
  const row=(id,choices,selected)=>'<div id="'+id+'" class="subrow">'+choices.map((label,i)=>
    '<button aria-pressed="'+(selected===i)+'" class="'+(selected===i?'selected':'')+'" data-index="'+i+'">'+label+'</button>').join('')+'</div>';
  function draw(){
    const solo=name==='last',bot=solo||opponent===0,net=!solo&&opponent===2;
    modal(net?'Игра по ссылке':'Новая партия',
      '<h4>Режим игры</h4>'+ruleset()+
      '<div class="ruleTip" role="status">'+(['classic','energy','tactics'].includes(name)?'<div>'+G.sets[name].slice(0,3).map(cube).join('')+'</div>':'')+'<p>'+PlayHints.modes[name]+'</p></div>'+
      (solo?'<h4>Одиночная игра · Уровень компьютера</h4>'+row('skill',['Лёгкий','Обычный'],level):
      '<h4>Соперник</h4>'+row('player',['Компьютер','Вдвоём','Онлайн'],opponent)+
      (bot?'<div class="botOptions"><div><h4>Ваш цвет</h4>'+row('color',[disk(0)+'Белые',disk(1)+'Чёрные'],human)+'</div><div><h4>Уровень</h4>'+row('skill',['Лёгкий','Обычный'],level)+'</div></div>':
        '<p class="note">'+(net?'Вы играете белыми. Друг получит ссылку на доску с выбранными правилами.':'Играйте по очереди на одном устройстве. Белые ходят первыми.')+'</p>'))+
      (!net&&match.winner===null&&(match.ply>1||match.dice.length)?'<p class="note">Новая партия заменит текущую.</p>':'')+
      '<button class="action" id="start">'+(net?icon('people')+'Создать комнату':solo?'Начать оборону':'Начать партию')+'</button>','setup');
    for(const id of ['ruleset','player','color','skill'])if($(id))$(id).onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const i=Number(b.dataset.index);
      if(id==='ruleset')name=names[i];
      else if(id==='player')opponent=i;
      else if(id==='color')human=i;
      else level=i;
      draw();$(id).children[i].focus({preventScroll:true});
    };
    $('start').onclick=()=>{
      if(net){startOnline(name);return;}
      if(solo)human=0;
      gameId=Date.now().toString(36);clearTimeout(timer);g=G.initial(name);prefs={bot,human,level,flip:bot&&human===1,sound:prefs.sound};
      undo=[];logs=[];botLine=[];lesson=-1;parked=null;rolling=false;cursor=prefs.flip?12:52;clearFocus();close();save();render();
      if(machine())later(runBot,580);
    };
  }
  draw();
}
const captureRules='<p>Взятая фигура выбывает до конца партии. На панели показаны потери каждой стороны. Отменить взятие нельзя. Взятие короля сразу завершает партию.</p>';
function guide(){
  const name=G.mode(g);
  const solo=name==='last';
  const intro=solo?'Цель — продержаться пять волн.':'Цель — взять чужого короля.';
  const rules=name==='chaos'?Object.entries(PlayHints.events).map(([id,[label,text]])=>'<p><b>'+label+(g.event===id?' · сейчас':'')+'.</b> '+text+'</p>').join(''):
    name==='captains'?'<p>Оба приёма занимают один ход. При рывке можно перепрыгнуть фигуру. Золотой ромб указывает место рывка, золотое кольцо — цель натиска. Если возможна обычная рокировка, она имеет приоритет.</p>'+
      g.powers.map((p,i)=>'<p><b>'+G.sides[i]+'.</b> Рывок '+(p.dash?'доступен':'потрачен')+', натиск '+(p.strike?'доступен':'потрачен')+'.</p>').join(''):
    solo?'<p>Раунд состоит из вашего броска и ответа компьютера. Силы противника накапливаются. Новые фигуры отмечены золотой рамкой. После последнего ответа чёрных вы победите, если король останется на доске.</p><p>На кубике три единицы, две двойки и одна тройка.</p>':
    name==='shuffle'?'<p>Ваша позиция № '+g.seed+'. При рокировке с правой ладьёй король оказывается на линии g, ладья на f. С левой ладьёй король оказывается на c, ладья на d. Если фигура уже на своей клетке, она остаётся на месте.</p>':'';
  const extra=solo||G.sets[name]===G.faces?'':
    G.sets[name].slice(0,3).map(f=>'<div class="ruleFace">'+cube(f)+'<p><b>'+count(f)+'</b> '+(detail[f]||'Пустая грань передаёт очередь сопернику.')+'</p></div>').join('');
  modal('Правила · '+variants[name],'<p><b>'+intro+'</b> Красное поле предупреждает об угрозе. Шах не обязывает защищаться, мата нет.</p>'+
    '<p>'+PlayHints.modes[name]+'</p>'+rules+'<h4>Кубик</h4><p>Белые начинают. Потяните кубик мышью или пальцем и отпустите. Сила влияет на отскоки. Можно просто нажать «Бросить кубик».</p>'+
    '<div class="keyGrid">'+legend()+'</div><p>'+(name==='chaos'?'Вне событий точки':'Точки')+' дают от одного до трёх ходов разными фигурами. Если ходить больше нечем, очередь заканчивается.</p>'+extra+
    (name==='energy'?'<p>Получив заряд, передайте очередь. У каждого игрока два места. Если оба заняты, новая особая грань даёт ход без взятия.</p><p>После числового броска нажмите на один заряд до первого хода. Заряд расходуется сразу. С «Импульсом» можно повторить ход фигуры в любой момент броска. Если повтор ещё не использован, последний ход отводится для него. Участники рокировки повторить ход не могут.</p>':'')+
    '<h4>Движение</h4><p>Нажмите на фигуру, затем на клетку назначения. Фигуры ходят и берут по шахматным правилам. Пешка со второго ряда может шагнуть на две клетки, на последнем становится ферзём. Взятия на проходе нет.</p>'+
    '<h4>Рокировка</h4>'+(g.homes?'<p>Выберите короля и нажмите на отмеченную ладью. Освободите путь обеим фигурам.</p>':
    '<p>Выберите короля и передвиньте его на две клетки. Ладья переместится сама.</p>'+
    '<p><b>Короткая (0-0)</b> — король идёт с e1 на g1 или с e8 на g8. Ладья встаёт на f1 или f8.</p>'+
    '<p><b>Длинная (0-0-0)</b> — король идёт с e1 на c1 или с e8 на c8. Ладья встаёт на d1 или d8.</p>')+
    '<p>Король и выбранная ладья ещё не ходили, а между ними нет фигур. Рокировка запрещена из-под шаха, через атакованное поле и под шах.</p>'+
    '<p>Рокировка считается одним ходом. До следующего броска ни этот король, ни эта ладья больше не ходят.</p>'+
    '<h4>Взятие фигур</h4>'+captureRules+
    (solo?'':'<h4>По ссылке</h4><p>Нажмите «Онлайн», выберите режим, создайте комнату и отправьте ссылку другу. Первый игрок ходит белыми, второй — чёрными. Ход передаётся автоматически, отмены нет. Для прямого соединения держите обе вкладки открытыми до конца партии.</p>')+
    '<h4>За одной доской</h4><p>Нажмите «Новая партия», выберите режим. До передачи хода можно отменять только ходы без взятия.</p>'+
    (room||club.active()?'':'<button class="action" id="learn">Открыть примеры</button>'));
  if($('learn'))$('learn').onclick=lessonList;
}
function replayButton(first){
  const btn=document.createElement('button');
  btn.className='outline watchReel';btn.innerHTML=icon('camera')+' Повторы и лучшие моменты';
  btn.onclick=()=>Reel.open(g,logs);
  if(first)$('modalBody').prepend(btn);else $('modalBody').append(btn);
}
function history(){
  const list=g.dice.length?logs.concat(G.record(g)):logs;
  modal('История ходов',list.length?list.slice().reverse().map(t=>{
    const f=t.dice[0];
    const label=t.event?PlayHints.events[t.event][0]:t.wave?'Волна '+t.wave:t.boost?count(t.boost):typeof f==='string'?count(f):'';
    const moves=t.steps.map(G.notation).join(', ')||(!t.limit&&f?'Заряд в запасе':t.ply===g.ply&&G.moves(g).length?'Идёт ход':'Пропуск');
    return '<div class="logLine"><small>'+t.ply+'</small><div class="chip" aria-label="'+G.sides[t.side]+', '+count(f)+'">'+disk(t.side)+face(f)+'</div><div>'+(label?'<b>'+label+'</b> · ':'')+moves+'</div></div>';
  }).join('')+'<p class="note">× — взятие · =Ф — превращение в ферзя</p>':'<p>Здесь появятся броски и ходы обоих игроков.</p>');
  replayButton(true);
}
$('primary').onclick=()=>{
  if(tutorial()){
    if(currentDemo())commit(activeMoves()[0]);
    else if(lesson<examples.length-1)startLesson(lesson+1);
    else leave();
  }else if(room&&room.state!=='connected')showRoom();
  else if(g.winner!==null){if(room)rematch();else setup();}
  else if(blocked()||machine())return;
  else if(!g.dice.length)rollNow();
  else if(!rolling&&activeMoves().length)toggleSample();
  else if(!machine()&&!rolling)finishTurn();
};
$('board').onclick=e=>{const el=e.target.closest('[data-cell]');if(el)cell(Number(el.dataset.cell));};
$('dice').onclick=e=>{
  if(!result.hidden&&(result.contains(e.target)||dieButton.contains(e.target))){faceHelp(G.face(g));return;}
  if(!g.dice.length&&!blocked()&&!machine())rollNow();
};
$('invite').onclick=()=>room?showRoom():setup(true);
$('variant').onclick=()=>room?guide():setup();
$('charges').onclick=e=>{
  const b=e.target.closest('button[data-power]');
  if(b&&!b.disabled)applyEnergy(b.dataset.power);
};
$('modalBody').addEventListener('click',e=>{const b=e.target.closest('[data-demo]');if(b)startLesson(Number(b.dataset.demo));});
$('sound').onclick=()=>{prefs.sound=!prefs.sound;if(!prefs.sound)club.mute();sound('place');save();render();};
$('undo').onclick=undoLast;$('history').onclick=history;
$('resign').onclick=confirmResign;
$('flip').onclick=()=>{prefs.flip=!prefs.flip;save();render();};
$('reset').onclick=()=>setup();$('mode').onclick=()=>tutorial()?leave():room?showRoom():setup();
$('guide').onclick=guide;$('captureHelp').onclick=()=>modal('Взятые фигуры',captureRules);
$('examples').onclick=lessonList;$('close').onclick=close;
$('modal').onclick=e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}};
document.addEventListener('keydown',e=>{
  if($('modal').open)return;
  if(e.key==='Escape'){if(tutorial())leave();else{clearFocus();render();}}
  if(e.key.toLowerCase()==='z'&&e.ctrlKey){e.preventDefault();undoLast();}
  if(e.key===' '&&document.activeElement===document.body){e.preventDefault();$('primary').click();}
  if(e.target.dataset.cell!==undefined&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();const step={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key]*(prefs.flip?-1:1);
    const now=Number(e.target.dataset.cell),to=now+step;
    if(to<0||to>63||(Math.abs(step)===1&&(now>>3)!==(to>>3)))return;
    e.target.tabIndex=-1;cursor=to;
    const next=$('board').querySelector('[data-cell="'+to+'"]');next.tabIndex=0;next.focus();
  }
});
const wardrobe={modal,close,persist,sampleDie:id=>sound('dice',id),change:shareArmy,setModels:club.setModels};
Livery.init(wardrobe);
document.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=icon(el.dataset.icon);});
$('key').onclick=e=>{
  const btn=e.target.closest('button');
  if(btn){const f=btn.dataset.face;faceHelp(/^\d$/.test(f)?Number(f):f);}
};
function syncScreen(){
  const full=!!document.fullscreenElement;
  document.documentElement.classList.toggle('embedded',embedded&&!full);
  $('expand').hidden=!document.fullscreenEnabled;
  $('expand').innerHTML=icon(full?'shrink':'expand');
  $('expand').title=full?'Выйти из полноэкранного режима':'На весь экран';
  $('expand').setAttribute('aria-label',$('expand').title);
}
$('expand').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{message='Полноэкранный режим недоступен в этом браузере.';render();}
};
document.addEventListener('fullscreenchange',syncScreen);
syncScreen();
const refreshLooks=()=>{Forge.clearCache();Figurines.block(document.querySelector('main'));Arena.refresh();};
function classicButton(enabled){
  const button=$('classicView');
  button.setAttribute('aria-pressed',String(enabled));
  button.title=enabled?'Вернуть наборы обоих игроков':'Показать классические фигуры только у меня';
  button.querySelector('span').textContent=enabled?'Вернуть стили':'Классические фигуры';
}
classicButton(false);
$('classicView').onclick=()=>{
  if(!room)return;
  const enabled=$('classicView').getAttribute('aria-pressed')!=='true';
  Livery.setClassicView(enabled);classicButton(enabled);refreshLooks();
};
Vault.init({modal,close,persist,slot,refresh:refreshLooks});
Forge.init({modal,close,persist,slot,refresh:refreshLooks,useModels:()=>Livery.useCustom(wardrobe),canEdit:s=>!club.active()&&(!room||room.my===s)});
Reel.init({modal,close,persist,slot});

$('vault').onclick=()=>Vault.open();
Figurines.mount();
load();render();
Arena.mount({
  state:()=>({g,flip:prefs.flip,rolling,duration:tossDuration,guide:sample?[sample.from,sample.to]:currentDemo()}),
  resolve:(id,t,s)=>Forge.resolve(id,t,s),roll:rollNow,fail:()=>club.noArena()
});
let read=false;
try{read=localStorage.getItem(rulesKey)==='1';}catch{}
if(!read&&!location.hash.startsWith('#join=')&&!['#examples','#table'].includes(location.hash)&&
  (mini||params.has('iris')||params.has('play')||params.has('start')||!embedded))welcome();
else route();
tg?.ready?.();
})();
