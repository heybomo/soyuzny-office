(async()=>{
'use strict';
await window.SoyuzSave?.ready;
const $=id=>document.getElementById(id),P=Polar,J=Jewels,TAU=2*Math.PI;
const S=TargetSkins;
let style=S.load();
const root=$('gems'),stage=root.parentElement,port=stage.parentElement;
const key='puziblinchiki.v1',modes={'501':'501','301':'301 · Дабл','rush':'10 серий'};
const guide={'501':'Сведите 501 очко к нулю за минимум бросков. Закрыть игру можно в любом кольце.',
 '301':'Сведите 301 к нулю. Последний бросок должен попасть в удвоение или в центр на 50. Остаток в одно очко считается перебором.',
 rush:'Наберите максимум очков за 10 серий по 3 броска. Перебора нет.'};
let g,sound=false,best={};
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(P.valid(data?.game)){g=data.game;sound=data.sound===true;
    for(const mode of Object.keys(modes))if(Number.isSafeInteger(data.best?.[mode]))best[mode]=data.best[mode];}
}catch{}
if(!g)g=P.newGame();
function save(){try{localStorage.setItem(key,JSON.stringify({game:g,sound,best}));window.SoyuzSave?.changed();}catch{}}
let busy=false,sel=-1,pointer=null,hintIndex=0,focus=0,ac;
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
function tone(n,d=.12,slide=1){
  if(!sound)return;
  try{
    ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
    const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime;
    o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(n*slide,t+d);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.115,t+.008);
    v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(ac.destination);o.start();o.stop(t+d);
  }catch{}
}
const cx=i=>i%20,row=i=>Math.floor(i/20),point=(a,r)=>[Math.sin(a*TAU/20)*r,-Math.cos(a*TAU/20)*r];
const radii=[.348,.496,.644,.792],sizes=[.100,.129,.135,.138];
const center=i=>point(cx(i),radii[row(i)]);
function drawBoard(canvas=$('metal'),id=style.board,charge=P.active(g).charge){
  const c=canvas.getContext('2d'),R=canvas.width/2;
  const {ink,rim,glow,core:light,tiles}=S.boards[id],classic=id==='classic';
  c.setTransform(R,0,0,R,R,R);c.clearRect(-1,-1,2,2);
  function circle(r,color,stroke,w=.002){
    c.beginPath();c.arc(0,0,r,0,TAU);
    if(color){c.fillStyle=color;c.fill();}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  function grad(...colors){
    const fill=c.createLinearGradient(-.62,-.85,.56,.81);
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill;
  }
  function wedge(i,r0,r1,fill,edge,width=.002,inset=.002){
    const a=TAU*(i-.5)/20-Math.PI/2+inset,b=TAU*(i+.5)/20-Math.PI/2-inset;
    c.beginPath();c.arc(0,0,r1,a,b);c.arc(0,0,r0,b,a,true);c.closePath();
    c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke();}
  }
  const steel=!classic?grad(ink,rim,'#ffffff',rim,ink,glow,'#ffffff',rim):grad('#6c88ac','#f1f8ff','#455f89','#899cbb','#26395f','#879ec3','#fff','#536893');
  const dark=!classic?grad(light,ink,ink,light):grad('#293c64','#0d1631','#161b39','#070d20');
  circle(.997,ink);circle(.988,steel);circle(.977,dark);circle(.966,ink,rim,.003);
  const plate=!classic?grad(ink,light,ink):grad('#354869','#1d2a4a','#243653','#0f1931');
  for(let i=0;i<20;i++){
    wedge(i,.878,.96,classic?(i%2?'#111e3c':'#182947'):i%2?ink:plate,rim+'45',.002);
    for(let j=0;j<4;j++){
      const r=radii[j],odd=i%2;
      const tint=tiles[P.mult[j]-1];
      wedge(i,r-.073,r+.073,tint[odd],ink,.003);
      const [x,y]=point(i,r),d=sizes[j]/2;
      const shade=c.createRadialGradient(x-.02,y-.02,0,x,y,d*1.12);
      shade.addColorStop(0,'#e1eeff38');shade.addColorStop(.79,'#10173519');shade.addColorStop(1,'#08163800');
      wedge(i,r-.071,r+.071,shade);
    }
    const [x,y]=point(i,.919);
    c.font='800 .061px "Segoe UI",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
    c.save();c.translate(x,y+.002);c.scale(1/500,1/500);
    c.font='800 30px "Segoe UI",Arial,sans-serif';c.fillStyle='#f9fbff';c.fillText(String(P.labels[i]),0,0);c.restore();
    for(let j=-2;j<3;j++){
      const [x1,y1]=point(i+j/5,.97),[x2,y2]=point(i+j/5,j?.975:.981);
      c.strokeStyle=j?rim:'white';c.lineWidth=j?.0015:.004;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
    }
  }
  S.trim(c,id);
  for(const [r,h] of [[.271,steel],[.421,glow],[.57,glow],[.718,rim],[.869,rim]]){
    circle(r,null,ink,.013);circle(r,null,h,.008);circle(r-.002,null,'#e1edff98',.0018);
  }
  circle(.264,plate);circle(.254,ink,steel,.004);
  for(let i=0;i<6;i++){
    c.strokeStyle=i<charge?(classic?'#49acff':rim):(classic?'#34486e':'#ffffff26');c.lineWidth=.024;
    c.beginPath();c.arc(0,0,.229,TAU*i/6-Math.PI/2+.033,TAU*(i+1)/6-Math.PI/2-.033);c.stroke();
  }
  circle(.207,dark,steel,.004);circle(.197,ink,classic?'#477ab4':rim,.003);
  const core=c.createRadialGradient(-.04,-.09,.01,0,0,.195);
  core.addColorStop(0,light);core.addColorStop(.68,classic?'#112552':ink);core.addColorStop(1,classic?'#060c1f':ink);
  circle(.191,core);circle(.157,null,'#769eff40',.002);
}
function paintMark(el,id,size,tier,set){
  el.width=el.height=size;
  const c=el.getContext('2d');c.imageSmoothingQuality='high';
  c.drawImage(S.image(set,id,tier),0,0,size,size);
}
const gemCanvas=(id,size=140,tier=2,set=S.setId(style))=>{
  const el=document.createElement('canvas');
  paintMark(el,id,size,tier,set);return el;
};
const cells=Array.from({length:80},(_,i)=>{
  const el=document.createElement('button'),[x,y]=center(i);
  el.className='token';el.style.left=(x+1)*50+'%';el.style.top=(y+1)*50+'%';
  el.style.width=sizes[row(i)]*50+'%';el.dataset.index=i;el.tabIndex=i? -1:0;
  el.dataset.tier=Math.ceil(P.points(i)/20);root.append(el);return el;
});
// Match each canvas to the display so a subpixel slit stays visible on small screens.
const metal=$('metal');
const chipPixels=i=>Math.ceil(metal.width*sizes[row(i)]);
function fitBoard(width){
  const px=Math.min(1720,Math.round(width*devicePixelRatio));
  if(!px||metal.width===px)return;
  metal.width=metal.height=px;
  drawBoard();
  cells.forEach((el,i)=>{
    if(el.firstChild&&el.dataset.id)paintMark(el.firstChild,+el.dataset.id,chipPixels(i),+el.dataset.tier,el.dataset.set);
  });
}
function showBoard(b){
  const set=S.setId(style);
  cells.forEach((el,i)=>{
    const id=b[i];
    if(String(id)!==el.dataset.id||set!==el.dataset.set){
      el.dataset.set=set;
      el.dataset.id=id;el.replaceChildren(gemCanvas(id,chipPixels(i),+el.dataset.tier));
      el.setAttribute('aria-label',S.sets[set].names[id]+', сектор '+P.labels[cx(i)]+', кольцо '+(row(i)+1)+', '+P.points(i)+' '+unit(P.points(i)));
    }
    el.className='token';el.setAttribute('aria-pressed','false');
  });
}
const unit=n=>n%100>=11&&n%100<=14?'очков':n%10===1?'очко':n%10>=2&&n%10<=4?'очка':'очков';
function preview(n){
  $('charge').textContent=n;
  $('bull').lastElementChild.textContent=unit(n).toUpperCase();
}
const desc=k=>P.labels[cx(k)]+' × '+P.mult[row(k)];
const text=(title,note)=>{$('headline').textContent=title;$('info').textContent=note;};
const player=i=>'Игрок '+(i+1);
const result=()=>g.winner===null?'Ничья':g.players.length===1?'Игра завершена':player(g.winner)+' победил';
function showPanel(){
  const p=P.active(g);
  $('format').textContent=modes[g.mode]+(g.players.length===2?' · Дуэль':' · Соло');
  $('round').textContent='Серия '+g.turn+(g.mode==='rush'?' / 10':'');
  $('versus').innerHTML=g.players.map((v,i)=>'<div class="player '+(p===v?'active':'')+'"><small>'+
    (g.players.length===1?(g.mode==='rush'?'Счёт':'Осталось'):player(i))+'</small><b>'+v.score+'</b></div>').join('');
  $('shots').innerHTML=[0,1,2].map(n=>'<b class="'+(g.shots.length===n&&!g.finished?'next':'')+'">'+(g.shots[n]?.n??'·')+'</b>').join('');
  $('charge').textContent=p.charge<6?p.charge+' / 6':'25·50';
  $('bull').classList.toggle('ready',p.charge===6);
  $('bull').setAttribute('aria-label','Яблочко. Заряд '+p.charge+' из 6');
  $('hint').innerHTML=g.finished?icon('plus')+'Новая игра':icon('bulb')+'Показать ход';
  drawBoard();
}
const intro=()=>g.finished?text(result(),'Начните новую партию или посмотрите историю.'):text('Три одинаковых знака','Поменяйте соседей местами по кольцу или по радиусу.');
function clear(){sel=-1;showBoard(g.board);$('charge').textContent=P.active(g).charge<6?P.active(g).charge+' / 6':'25·50';$('bull').lastElementChild.textContent='БУЛЛ';}
function pick(i){
  glitter([i],0);clear();sel=i;const el=cells[i];el.classList.add('picked');el.setAttribute('aria-pressed','true');
  const opts=P.near(i).filter(j=>P.target(g.board,i,j)>=0);
  for(const j of opts)cells[j].classList.add('to');
  preview(P.points(i));
  if(opts.length){
    const k=P.target(g.board,i,opts[0]);
    if(opts.length===1)preview(P.points(k));
    const bust=P.outcome(g,P.points(k),k>=60)==='bust';
    text(opts.length===1?(bust?'Перебор · ':'')+desc(k)+' = '+P.points(k):'Есть несколько ходов',
      opts.length===1&&bust?'При этом обмене серия сгорит.':'Нажмите на соседа в пунктире.');
  }else text(desc(i)+' = '+P.points(i),'Здесь пока нет тройки. Выберите другой знак.');
}
function selected(i){
  if(busy||g.finished)return;
  if(sel===i){clear();intro();return;}
  if(sel>=0&&P.near(sel).includes(i))return attempt(sel,i);
  tone(435,.09,1.3);pick(i);
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function fly(el,start,end,ms,reverse=false){
  if(!motion()||!el.animate)return;
  const [x,y]=center(start),[a,b]=center(end);
  const xy='translate('+((x-a)*stage.clientWidth/2)+'px,'+((y-b)*stage.clientWidth/2)+'px)';
  const frames=[{transform:xy},{transform:'translate(0,0)'}];
  el.animate(reverse?frames.reverse():frames,{duration:ms,easing:'cubic-bezier(.27,.64,.26,1)'});
}
function glitter(ids,level=1){
  if(!motion()||!style.effects)return;
  S.burst($('sparks'),style.board,ids.map(k=>k>=0?center(k):[0,0]),level);
}
function record(){
  const score=g.players[0].score,tries=g.players[0].total;
  if(g.finished&&g.players.length===1)best[g.mode]=g.mode==='rush'?Math.max(best.rush||0,score):Math.min(best[g.mode]||Infinity,tries);
  save();
}
function done(r){
  busy=false;$('styles').disabled=false;hintIndex=0;sel=-1;
  showBoard(g.board);showPanel();
  const {shot,score}=r;
  const bonus=shot.combo>1?' · Каскад ×'+shot.combo:'';
  const next=r.switched?(g.players.length===2?'Ходит '+player(g.side).toLowerCase()+'.':'Новая серия.'):'';
  text(shot.type==='bust'?'Перебор · '+shot.n:(shot.k<0?'Булл':desc(shot.k))+' = '+shot.n+bonus,
    (shot.type==='bust'?'Серия сгорела. Снова '+score+'. ':g.mode==='rush'?'Счёт '+score+'. ':'Осталось '+score+'. ')+next+
    (r.mixed?' Поле перемешано.':P.active(g).charge===6?' Булл заряжен!':''));
  if(g.finished){tone(600,.32,1.8);glitter([-1,1,7,9,13,16]);finishView();}
}
async function attempt(a,b){
  if(g.finished||busy)return;
  clear();
  const receipt=P.play(g,a,b);
  if(!receipt){
    tone(160,.12,.65);text('Обмен отменён','Соберите хотя бы три в ряд. Бросок сохранён.');
    if(motion())for(const k of [a,b])cells[k].animate([{scale:'1'},{scale:'.84'},{scale:'1'}],{duration:225});
    return;
  }
  busy=true;$('styles').disabled=true;record();
  try{
    tone(260,.16,2);
    showBoard(receipt.stages[0].board);
    fly(cells[b].firstChild,a,b,185);fly(cells[a].firstChild,b,a,185);
    if(motion())await wait(190);
    const k=receipt.shot.k;
    preview(receipt.shot.n);
    for(let i=0;i<receipt.stages.length;i++){
      const {removed,origin,after}=receipt.stages[i];
      text(i?'Каскад ×'+(i+1):desc(k)+' = '+receipt.shot.n,i?'Ещё '+removed.length+' к заряду булла':'Выпала комбинация из '+removed.length+' знаков.');
      tone(420*(1+i*.23),.24,1.6);glitter(removed,i+1);
      if(motion()){
        for(const z of removed)cells[z].firstChild.animate([{transform:'scale(1)'},{transform:'scale(1.33)',filter:'brightness(1.8)'},{transform:'scale(0)'}],{duration:168,fill:'forwards'});
        await wait(171);
        for(const z of removed)cells[z].dataset.id='';
      }
      showBoard(after);
      if(motion()){
        origin.forEach((start,dest)=>{
          const el=cells[dest].firstChild;
          if(start===-1)el.animate([{opacity:0,transform:'scale(.16)'},{opacity:1,transform:'scale(1)'}],{duration:180});
          else if(start!==dest)fly(el,start,dest,193);
        });
        await wait(205);
      }
    }
  }finally{$('bull').lastElementChild.textContent='БУЛЛ';done(receipt);}
}
function suggest(){
  if(g.finished)return setup();
  if(busy)return;
  const opts=P.ranked(g).filter(m=>m.type!=='bust');
  if(!opts.length)return;
  const m=opts[hintIndex++%opts.length];
  pick(m.a);preview(m.n);
  for(const el of cells)el.classList.remove('to');
  cells[m.b].classList.add('suggested');
  if(port.classList.contains('zoomed'))cells[m.a].scrollIntoView({block:'center',inline:'center',behavior:'smooth'});
  text((m.type==='win'?'Победа · ':'')+desc(m.k)+' = '+m.n,'Нажмите на знак в пунктире.');
}
function modal(title,body){
  $('modalName').textContent=title;$('content').innerHTML=body;
  if(!$('dialog').open)$('dialog').showModal();
  $('dialog').scrollTop=0;
}
const close=()=>$('dialog').close();
function history(){
  const list=g.shots.length&&!g.finished?[{turn:g.turn,side:g.side,shots:g.shots,score:P.active(g).score},...g.history]:g.history;
  const bestLine=best[g.mode]?'Рекорд соло · '+best[g.mode]+(g.mode==='rush'?' очк.':' броск.'):'Рекорд появится после первой одиночной игры.';
  modal('История игры','<p>'+bestLine+'</p><div class="history">'+(list.map(t=>'<div class="line"><strong>№'+t.turn+(g.players.length===2?' · И'+(t.side+1):'')+'</strong><span>'+t.shots.map(s=>s.type==='bust'?'Перебор':String(s.n)).join(' + ')+'</span><b>'+t.score+'</b></div>').join('')||'<p>Здесь появятся результаты серий.</p>')+'</div>');
}
function finishView(){
  modal(result(),'<p>'+g.players.map((p,i)=>player(i)+' · '+(g.mode==='rush'?p.score+' очк.':'остаток '+p.score)+' · бросков '+p.total).join('<br>')+
    '</p><button id="restart" class="primary">Ещё партия</button><button id="results">История</button>');
  $('restart').onclick=()=>start(g.mode,g.players.length);$('results').onclick=history;
}
function start(mode,n){
  g=P.newGame(mode,n);selectReset();save();close();tone(470,.18,1.8);
}
function selectReset(){
  sel=-1;hintIndex=0;$('bull').lastElementChild.textContent='БУЛЛ';showPanel();showBoard(g.board);intro();
}
function setup(){
  if(busy)return;
  let mode=g.mode,n=g.players.length;
  modal('Новая игра','<h3>Правила счёта</h3><div class="row">'+['501','301','rush'].map(m=>'<button data-mode="'+m+'">'+modes[m]+'</button>').join('')+'</div><p id="modeNote"></p>'+
    '<h3>Соперники</h3><div class="row"><button data-seats="1">Соло</button><button data-seats="2">Вдвоём за экраном</button></div>'+
    (g.players.some(p=>p.total)&&!g.finished?'<p>Новая игра заменит текущую партию.</p>':'')+'<button id="start" class="primary">Начать игру</button>');
  const update=()=>{
    $('modeNote').textContent=guide[mode];
    for(const b of $('content').querySelectorAll('button[data-mode],button[data-seats]')){
      b.setAttribute('aria-pressed',String(b.dataset.mode===mode||Number(b.dataset.seats)===n));
      b.onclick=()=>{if(b.dataset.mode)mode=b.dataset.mode;else n=Number(b.dataset.seats);update();};
    }
  };
  update();$('start').onclick=()=>start(mode,n);
}
function help(){
  modal('Как играть','<p><b>'+modes[g.mode]+'</b> · '+guide[g.mode]+'</p>'+
    '<p>Обменяйте два соседних знака. Соберите три и более одинаковых по радиусу или по дуге, включая переход через верх мишени.</p>'+
    '<h3>Один обмен — один бросок</h3><p>Очки даёт клетка, куда пришёл знак, собравший тройку. Если совпали оба знака, учитывается тот, который вы передвинули первым.</p>'+
    '<p>Снаружи внутрь кольца дают ×2, ×1, ×3 и ×1. Цвета множителей показаны рядом со счётом. Например, 20 × 3 даёт 60 очков.</p>'+
    '<p>Один блик означает 1–20 очков, два — 21–40, три — 41–60. Нажмите на фишку, чтобы увидеть расчёт.</p>'+
    '<p>В серии три броска. При переборе весь счёт серии откатывается. Если подходящих ходов нет, поле обновляется.</p>'+
    '<h3>Яблочко</h3><p>Каждая фишка сверх трёх заряжает центр. Каскады тоже идут в заряд. Наберите 6 и нажмите на центр для броска на 25 или 50.</p>'+
    '<p>Управление — перетаскивание или два касания. В увеличенном виде сдвигайте поле пальцем и меняйте знаки двумя касаниями. На клавиатуре используйте стрелки и Enter.</p>'+
    '<button id="ok" class="primary">К мишени</button>');
  $('ok').onclick=close;
}
function bull(){
  if(busy||g.finished)return;
  if(P.active(g).charge<6){text('Заряд · '+P.active(g).charge+' из 6','Соберите больше трёх фишек или запустите каскад. Полный заряд даёт бросок на 25 или 50.');return;}
  modal('Яблочко','<p>Потратьте 6 зарядов на один точный бросок.</p>'+[25,50].map(n=>'<button data-bull="'+n+'">'+(n===25?'Внешний круг':'Центр')+' · '+n+({hit:'',win:' · Победа',bust:' · Перебор'}[P.outcome(g,n,n===50)])+'</button>').join(''));
  for(const btn of $('content').querySelectorAll('[data-bull]'))btn.onclick=()=>{
    const r=P.bull(g,+btn.dataset.bull);close();if(r){tone(600,.32,1.4);glitter([-1]);record();done(r);}
  };
}
function dress(){
  const set=S.setId(style);
  S.tint(document.documentElement,style.board);
  document.documentElement.dataset.signs=set;
  const logo=$('brandGem'),mark=S.image(set,4,3);
  const c=logo.getContext('2d');c.clearRect(0,0,logo.width,logo.height);
  c.drawImage(mark,0,0,logo.width,logo.height);
  $('versus').style.setProperty('--mark','url('+mark.toDataURL()+')');
}
function sample(canvas,draft){
  drawBoard(canvas,draft.board);
  const ctx=canvas.getContext('2d'),set=S.setId(draft);
  ctx.imageSmoothingQuality='high';
  for(let i=0;i<80;i++){
    const [x,y]=center(i),size=sizes[row(i)];
    ctx.drawImage(S.image(set,g.board[i],Math.ceil(P.points(i)/20)),x-size/2,y-size/2,size,size);
  }
  ctx.save();ctx.scale(1/500,1/500);ctx.fillStyle='#fff';
  ctx.font='900 30px "Segoe UI",sans-serif';
  ctx.fillText(P.active(g).charge+' / 6',0,-14);
  ctx.font='800 22px "Segoe UI",sans-serif';ctx.fillText('БУЛЛ',0,17);
  ctx.restore();
}
function customize(){
  if(busy||pointer)return;
  const draft={...style},ids=Object.keys(S.boards);
  modal('Оформление','<div class="dressing">'+
    '<div class="lookPreview"><div class="sampleDisk"><canvas id="sampleDisk" width="780" height="780" aria-label="Предпросмотр мишени"></canvas>'+
    '<canvas id="sampleFx" width="600" height="600" aria-hidden="true"></canvas></div>'+
    '<button id="testFx">'+icon('style')+'Показать эффект</button></div>'+
    '<div class="library"><p class="selection" aria-live="polite"></p>'+
    '<div id="options" data-mode="board" role="group" aria-label="Доски"></div></div></div>'+
    '<div class="lookFoot"><label><input id="useFx" type="checkbox">Эффекты</label>'+
    '<button id="cancelStyle">Отмена</button><button id="applyStyle" class="primary">Применить</button></div>');
  const dialog=$('dialog'),fx=$('sampleFx'),options=$('options'),useFx=$('useFx');
  useFx.checked=draft.effects;
  function play(){
    S.stop(fx);
    if(draft.effects&&motion())S.burst(fx,draft.board,[[0,0]]);
  }
  function update(){
    S.tint(dialog,draft.board);
    sample($('sampleDisk'),draft);
    for(const b of options.children)b.setAttribute('aria-pressed',String(b.dataset.id===draft.board));
    dialog.querySelector('.selection').textContent=S.boards[draft.board].name+'  ·  '+(ids.indexOf(draft.board)+1)+' из '+ids.length;
    $('testFx').disabled=!draft.effects||!motion();
    if(!motion())$('testFx').textContent='Анимация отключена в системе';
    play();
  }
  for(const id of ids){
    const b=document.createElement('button');
    b.dataset.id=id;b.textContent=S.boards[id].name;
    const disk=document.createElement('canvas');disk.width=disk.height=210;
    drawBoard(disk,id,3);b.prepend(disk);
    if(globalThis.TargetTables?.boards[id])TargetTables.decorate(b,id);
    b.onclick=()=>{draft.board=id;update();};
    options.append(b);
  }
  useFx.onchange=()=>{draft.effects=useFx.checked;update();};
  $('testFx').onclick=play;
  $('cancelStyle').onclick=close;
  $('applyStyle').onclick=()=>{
    style=draft;
    const saved=S.save(style);
    if(saved)window.SoyuzSave?.changed();
    S.stop($('sparks'));
    dress();clear();drawBoard();intro();close();
    if(!saved)text('Оформление применено','Браузер не разрешил сохранить выбор при перезагрузке.');
    glitter([-1]);
  };
  dialog.addEventListener('close',()=>{S.stop(fx);globalThis.TargetTables?.clear(dialog);dialog.removeAttribute('data-board');
    for(const name of ['ink','rim','glow','core','single'])dialog.style.removeProperty('--'+name);
  },{once:true});
  update();
  const current=options.querySelector('[aria-pressed=true]');
  options.scrollTop=current.offsetTop-options.offsetTop-(options.clientHeight-current.offsetHeight)/2;
}
function inspect(){
  modal('Фишки «СОЮЗНОГО»','<canvas id="gemView" width="680" height="424" tabindex="0" aria-label="Объёмный знак. Вращайте мышью или стрелками"></canvas>'+
    '<div id="stoneName"><h3></h3><p class="stoneNote">Потяните фишку, чтобы повернуть</p></div><div class="case" id="case"></div>'+
    '<div class="row">'+[1,2,3].map(i=>'<button data-tier="'+i+'">'+(i*20-19)+'–'+i*20+'</button>').join('')+'</div><p class="stoneNote">Чем больше очков в секторе, тем больше бликов на фишке.</p>');
  const el=$('gemView'),cache=document.createElement('canvas'),ctx=el.getContext('2d');
  cache.width=cache.height=430;
  let id=4,x=.23,y=-.21,drag=null,frame=0,tier=3;
  function paint(){
    frame=0;J.render(cache,id,x,y,y,tier);ctx.clearRect(0,0,680,424);
    ctx.shadowColor='#030718aa';ctx.shadowBlur=22;ctx.shadowOffsetY=12;
    ctx.drawImage(cache,143,12,394,394);
    ctx.save();ctx.translate(340,391);
    for(let i=0;i<tier;i++){
      const dx=(i-(tier-1)/2)*38;
      ctx.fillStyle='#fff';ctx.shadowColor='#69b7ff';ctx.shadowBlur=14;
      ctx.beginPath();ctx.arc(dx,0,9,0,TAU);ctx.fill();
    }
    ctx.restore();
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(paint);};
  function show(n){
    id=n;$('stoneName').firstChild.textContent=J.names[id];
    for(const b of $('case').children)b.setAttribute('aria-pressed',String(+b.dataset.i===n));
    for(const b of $('content').querySelectorAll('[data-tier]'))b.setAttribute('aria-pressed',String(+b.dataset.tier===tier));
    queue();
  }
  J.names.forEach((name,i)=>{
    const b=document.createElement('button');b.setAttribute('aria-label',name);b.dataset.i=i;
    b.append(gemCanvas(i,140,2,'classic'));b.onclick=()=>{x=.23;y=-.21;show(i);};$('case').append(b);
  });
  for(const b of $('content').querySelectorAll('[data-tier]'))b.onclick=()=>{tier=+b.dataset.tier;show(id);};
  el.onpointerdown=e=>{drag=e;el.setPointerCapture(e.pointerId);};
  el.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){x+=(e.clientY-drag.clientY)*.014;y+=(e.clientX-drag.clientX)*.014;drag=e;queue();}};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>drag=null;
  el.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();x+=e.key==='ArrowUp'?-.25:e.key==='ArrowDown'?.25:0;y+=e.key==='ArrowLeft'?-.25:e.key==='ArrowRight'?.25:0;queue();}};
  el.ondblclick=()=>{x=0;y=0;queue();};show(4);
}
root.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.token');
  if(busy||g.finished||!el||e.button!==0||pointer)return;
  pointer={el,i:+el.dataset.index,x:e.clientX,y:e.clientY,id:e.pointerId};
  el.setPointerCapture(e.pointerId);
});
function dragIndex(e){
  const r=stage.getBoundingClientRect();
  const x=(e.clientX-r.left)*2/r.width-1,y=(e.clientY-r.top)*2/r.height-1;
  let dest=-1,d=.18;
  for(const k of P.near(pointer.i)){
    const [u,v]=center(k),dist=Math.hypot(u-x,v-y);
    if(dist<d){dest=k;d=dist;}
  }
  return dest;
}
root.addEventListener('pointermove',e=>{
  if(!pointer||pointer.id!==e.pointerId||port.classList.contains('zoomed'))return;
  const {el,x,y,i}=pointer,dx=e.clientX-x,dy=e.clientY-y;
  if(!pointer.drag&&Math.hypot(dx,dy)<6)return;
  if(!pointer.drag){pick(i);pointer.drag=true;}
  el.firstChild.style.transform='translate('+dx+'px,'+dy+'px) scale(1.09)';
  const j=dragIndex(e),k=P.target(g.board,i,j);
  if(k>=0)preview(P.points(k));
  if(k>=0)text(desc(k)+' = '+P.points(k),P.outcome(g,P.points(k),k>=60)==='bust'?'Перебор. Верните фишку на место.':'Отпустите, чтобы сделать бросок.');
});
root.addEventListener('pointerup',e=>{
  if(!pointer||e.pointerId!==pointer.id)return;
  const {i,drag,el}=pointer,to=dragIndex(e);
  pointer=null;el.firstChild.style.transform='';
  if(!drag)selected(i);else if(to>=0)attempt(i,to);else {clear();intro();}
});
const stop=e=>{if(pointer?.id===e.pointerId){pointer.el.firstChild.style.transform='';pointer=null;clear();intro();}};
root.addEventListener('lostpointercapture',stop);root.addEventListener('pointercancel',stop);
root.onclick=e=>{const el=e.target.closest('.token');if(el&&e.detail===0)selected(+el.dataset.index);};
root.onkeydown=e=>{
  const el=e.target.closest('.token');if(!el)return;
  const i=+el.dataset.index;
  const target={ArrowRight:P.near(i)[0],ArrowLeft:P.near(i)[1],ArrowUp:i+20,ArrowDown:i-20}[e.key];
  if(e.key==='Escape'){clear();intro();return;}
  if(target===undefined)return;e.preventDefault();
  if(target>=0&&target<80){cells[focus].tabIndex=-1;focus=target;cells[focus].tabIndex=0;cells[focus].focus();}
};
$('zoom').onclick=()=>{
  const on=port.classList.toggle('zoomed');
  $('zoom').innerHTML=icon(on?'fit':'zoom');$('zoom').title=on?'Мишень целиком':'Увеличить мишень';
  $('zoom').setAttribute('aria-label',$('zoom').title);
  port.scrollLeft=(port.scrollWidth-port.clientWidth)/2;port.scrollTop=(port.scrollHeight-port.clientHeight)/2;
  if(on)text('Крупный план','Двигайте поле пальцем. Для обмена нажмите два знака по очереди.');else intro();
};
function setAudio(){
  $('audio').innerHTML=icon(sound?'sound':'off');$('audio').setAttribute('aria-label',sound?'Выключить звук':'Включить звук');
}
$('audio').onclick=()=>{sound=!sound;setAudio();save();tone(581,.2,1.3);};
$('close').onclick=close;
$('new').onclick=$('format').onclick=setup;
$('history').onclick=history;$('bull').onclick=bull;$('stones').onclick=inspect;
$('styles').onclick=customize;
$('hint').onclick=suggest;$('help').onclick=help;
dress();
fitBoard(stage.getBoundingClientRect().width);
if(window.ResizeObserver)new ResizeObserver(([entry])=>fitBoard(entry.contentRect.width)).observe(stage);
setAudio();selectReset();save();
})();
