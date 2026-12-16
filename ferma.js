(async()=>{
  'use strict';
  await window.SoyuzSave?.ready;
  const F=window.Farm,art=window.FarmArt,E=window.FarmEco;
  const $=id=>document.getElementById(id);
  const world=$('world'),ctx=world.getContext('2d',{alpha:false}),menu=$('farmMenu');
  const media=matchMedia('(prefers-reduced-motion: reduce)'),slot='tri-dvora.v1',settings=slot+'.options';
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
  const prefs={sound:true,music:false,motion:true,...read(settings)};
  let state=F.restore(read(slot))||F.create(),paused=false,hiddenAt=0,dirty=false,storeFailed=false;
  const camera={x:7,y:7,zoom:innerWidth<600?.72:.58,overview:false};
  const keys=new Set(),pointers=new Map();
  let hover=null,current='',choice=null,drag=null,last=0,painted=-Infinity,updated=0,saved=0;
  let lastMessage,infoUntil=0,menuMessage='',beep,nextNote=0,melody=0;
  const motion=()=>prefs.motion&&!media.matches;
  const village=()=>!!document.getElementById('village')?.open;
  const blocked=()=>menu.open||village()||paused;
  const hero=()=>state.heroes[state.selected];
  const html=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[v]);
  const fmt=n=>n.toLocaleString('ru-RU');
  const amount=k=>k==='coins'?state.coins:state.stock[k];
  function text(id,value){
    const el=$(id);
    if(el.textContent!==String(value))el.textContent=String(value);
  }
  function tile(k){
    return '<canvas width="64" height="64" aria-hidden="true" data-item="'+html(k)+'"></canvas>';
  }
  function sprites(host){
    for(const c of host.querySelectorAll('canvas[data-item]')){
      if(c.dataset.drawn===c.dataset.item)continue;
      c.dataset.drawn=c.dataset.item;
      const theme=c.closest('.islandTitle')?town.scenes[town.slot].style.id:undefined;
      art.icon(c.getContext('2d'),c.dataset.item,theme);
    }
  }
  function notify(message){
    if(!message)return;
    if(menu.open){
      clearTimeout(lastMessage);
      lastMessage=setTimeout(()=>{menuMessage='';if($('feedback'))$('feedback').hidden=true;},3600);
      menuMessage=String(message);
      const note=$('feedback');
      if(note){note.hidden=false;note.textContent=menuMessage;}
    }else{
      const toast=$('farmToast');
      text('farmToast',message);toast.hidden=false;
      clearTimeout(lastMessage);
      lastMessage=setTimeout(()=>{toast.hidden=true;},3600);
    }
  }
  let watch=null,panMode=false;
  const town=window.FarmTown.create(()=>state,()=>{
    if(camera.owner!==town.slot){
      camera.owner=town.slot;
      watch=null;camera.x=camera.y=7;panMode=false;
    }
    town.tick(performance.now());townHud();
    if(current==='town'&&(!town.room||$('townLink')?.value!==town.invite()||town.people!==+$('townLink').dataset.people||town.error!==$('townLink').dataset.error))redraw();
  },notify,()=>{save();hud();notify(state.message);});
  const book=window.IslandBook({get:()=>state,town,tile,button:(...args)=>button(...args),link:(...args)=>link(...args),
    card:(...args)=>card(...args),html,open,act,save,redraw,visit,close,notify,fmt});
  book.refresh();
  camera.owner=town.slot;
  function townHud(){
    book.refresh();book.hud(watch);
    const scene=town.scenes[watch],wide=camera.overview,away=!!scene||panMode;
    $('townBar').hidden=!wide&&!away;
    $('farmUI').classList.toggle('allYards',wide);
    $('farmUI').classList.toggle('watching',away);
    $('wholeMap').setAttribute('aria-pressed',String(wide));
    text('townCount',town.error?'Нет связи':town.count+' в игре');
    $('townPeople').classList.toggle('disconnected',!!town.error);
    $('townPrev').hidden=$('townNext').hidden=!scene;
    if(wide){
      text('townName','Деревня · 20 дворов');
      text('townTask',town.builders?'Строят сейчас · '+town.builders+'   /   Дома · '+(20-town.count):'Выберите любой двор');
    }else if(scene){
      text('townName',scene.name+' · '+scene.style.title);
      text('townTask',scene.activity);
    }else if(panMode){
      text('townName','Общая карта');text('townTask','Выберите двор');
    }
    if(current==='town'&&menu.open){
      for(const row of $('sheet').querySelectorAll('[data-yard]')){
        const k=+row.dataset.yard,y=town.scenes[k];
        row.classList.toggle('asleep',!y.online&&k!==town.slot);
        const info=row.querySelector('small'),label=k===town.slot?'Ваш двор':y.model.eco.need?'Нужна помощь':y.activity;
        if(info.textContent!==label)info.textContent=label;
      }
    }
  }
  function visit(slot){
    clearHover();following=false;keys.clear();pointers.clear();
    camera.overview=false;panMode=false;
    watch=slot===town.slot?null:slot;
    const {dx,dy}=art.offset(slot,town.slot);
    camera.x=7+dx;camera.y=7+dy;camera.zoom=innerWidth<600?.76:.72;
    townHud();painted=-Infinity;
  }
  function map(){
    if(camera.overview){visit(town.slot);return;}
    clearHover();following=false;watch=null;panMode=false;
    camera.overview=true;keys.clear();pointers.clear();
    $('farmToast').hidden=true;townHud();painted=-Infinity;
  }
  function pan(dx,dy){
    if(camera.overview)return;
    art.pan(world,camera,dx,dy);
    const {x,y}=camera;
    const near=town.scenes.find(({slot})=>{
      const d=art.offset(slot,town.slot);
      return Math.abs(x-d.dx-7)<=9&&Math.abs(y-d.dy-7)<=9;
    });
    if((near?.slot??null)!==(watch??town.slot)||panMode){
      watch=near&&near.slot!==town.slot?near.slot:null;
      panMode=!near;townHud();
    }
  }
  function cycle(step){
    let k=(watch+step+20)%20;
    if(k===town.slot)k=(k+step+20)%20;
    visit(k);
  }
  $('wholeMap').onclick=map;$('townPeople').onclick=()=>open('town');
  $('townBack').onclick=()=>visit(town.slot);
  $('townNext').onclick=()=>cycle(1);$('townPrev').onclick=()=>cycle(-1);
  function townSheet(){
    const bots=20-town.people;
    const links='<p>Вы и 19 ботов развиваете острова. На карте видны герои, грядки, постройки и здоровье жителей.</p>'+
      '<div class="sheetActions">'+button('town','Сменить биомы','shuffle')+'</div>'+
      '<p class="sheetNote">Смена биомов меняет местное сырьё и риски всех островов. Постройки и запасы останутся.</p>';
    return '<div class="islandTitle" style="--meadow:'+town.scenes[town.slot].style.grass+'">'+
      tile('house')+'<span>Ваш остров<strong>'+town.scenes[town.slot].style.title+'</strong></span></div>'+links+(town.error?'<p role="status">'+html(town.error)+'</p>':'')+
      link('relief','Помочь соседям')+'<h3>Дворы · '+town.people+' '+(town.people===1?'игрок':town.people<5?'игрока':'игроков')+' · '+bots+' '+(bots===1?'бот':bots>1&&bots<5?'бота':'ботов')+'</h3>'+
      '<div class="yardList">'+town.scenes.map(s=>{
        const mine=s.slot===town.slot;
        return '<button data-yard="'+s.slot+'" class="'+(!mine&&!s.online?'asleep':'')+'">'+
          '<b>'+(s.slot+1)+'</b><span><strong>'+html(mine?'Вы':s.name)+'</strong><em style="--meadow:'+s.style.grass+'">'+s.style.title+'</em><em>'+E.biomes[s.style.id].raw.map(k=>F.goods[k]).join(' · ')+'</em><small>'+html(mine?'Ваш двор':s.activity)+'</small></span></button>';
      }).join('')+'</div><p>Зелёный огонёк означает, что житель на карте. Когда он уходит, дом и все постройки остаются.</p>';
  }
  async function townAction(action){
    if(action==='shuffle'){
      town.shuffle();save();close();if(!camera.overview)map();return;
    }
  }
  function save(){
    dirty=false;
    state.savedAt=Date.now();
    if(store(slot,state))window.SoyuzSave?.changed();
    else if(!storeFailed){
      storeFailed=true;notify('Браузер не смог сохранить ферму. Проверьте доступ к хранилищу.');
    }
  }
  function catchUp(s,seconds){
    const age=Number.isFinite(seconds)?Math.round(Math.max(0,seconds)*1000):0;
    return F.restore({...s,savedAt:Math.max(0,Date.now()-age)});
  }
  function welcome(){
    const away=state.offline;
    if(away?.seconds>4&&(away.ripe||away.ready)){
      notify('Пока вас не было, созрело грядок — '+away.ripe+'. Животных, готовых к сбору, — '+away.ready+'.');
    }else if(!state.delivered&&state.level===1){
      notify(E.built(state,'mine')||E.built(state,'lodge')?'На пристани можно купить недостающее сырьё.':'Откройте «Мой остров» и постройте промысловый двор.');
    }
  }
  function audio(){
    if(!prefs.sound&&!prefs.music)return;
    try{
      beep??=new (window.AudioContext||window.webkitAudioContext)();
      if(beep.state==='suspended')beep.resume().catch(()=>{});
    }catch{}
  }
  function tone(f,length=.12,level=.038,wait=0,music=false){
    if(!beep||(!music&&!prefs.sound))return;
    const o=beep.createOscillator(),v=beep.createGain(),t=beep.currentTime+wait;
    o.type=music?'triangle':'sine';o.frequency.setValueAtTime(f,t);
    if(!music)o.frequency.exponentialRampToValueAtTime(f*1.07,t+length);
    v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(level,t+.01);
    v.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(v);v.connect(beep.destination);o.start(t);o.stop(t+length+.02);
  }
  const jingle=()=>{tone(523,.22);tone(659,.26,.038,.06);tone(784,.34,.037,.13);};
  function music(now){
    if(!beep||!prefs.music||now<nextNote||paused)return;
    const tune=[659,784,880,0,784,659,523,0,587,659,523,0,392,440,523,587,659,784,988,880,784,0,659,587,523,440,392,0,523,0,0,0];
    const f=tune[melody];
    if(f)tone(f,.45,.019,0,true);
    if(melody%4===0)tone([131,165,147,98,165,131,110,131][melody/4],.85,.022,0,true);
    melody=(melody+1)%tune.length;nextNote=now+244;
  }
  window.addEventListener('pointerdown',audio,{passive:true});
  function needs(cost){
    return '<div class="needs">'+Object.entries(cost).filter(([,n])=>n>0).map(([k,n])=>
      '<span class="'+(amount(k)>=n?'ok':'')+'" title="'+(F.goods[k]||'Монеты')+'">'+tile(k)+
      '<span>'+amount(k)+'/'+n+'</span></span>').join('')+'</div>';
  }
  const can=cost=>Object.entries(cost).every(([k,n])=>amount(k)>=n);
  const items=['wheat','carrot','milk','egg','wood','stone'];
  function setup(){
    $('inventory').innerHTML=items.map(k=>'<span title="'+F.goods[k]+'">'+tile(k)+'<strong id="n-'+k+'"></strong></span>').join('');
    $('heroes').innerHTML=state.heroes.map((h,i)=>'<button data-hero="'+i+'" title="'+html(h.name)+' · '+F.jobs[h.job]+' · '+(i+1)+'">'+
      tile('hero'+i)+'<span>'+html(h.name)+'</span><i></i><em title="Автопоручения">А</em></button>').join('');
    sprites($('farmUI'));
  }
  const orderButton=()=>'<button class="green" data-do="order"'+(can(state.order.need)?'':' disabled')+'>Сдать '+tile('coins')+'+'+state.order.reward+'</button>';
  function hud(){
    const h=hero();
    text('rank',state.level);text('xp',state.xp+' / '+state.nextXP+' XP');
    $('experience').style.width=100*state.xp/state.nextXP+'%';
    text('funds',fmt(state.coins));for(const k of items)text('n-'+k,fmt(amount(k)));
    text('doing',h.action||F.jobs[h.job]);$('doing').title=F.jobs[h.job]+' · '+h.action;
    $('auto').setAttribute('aria-pressed',String(h.auto));text('auto',h.auto?'Авто ✓':'Авто');
    $('auto').title=(h.auto?'Отключить':'Включить')+' автопоручения · '+h.name;
    for(const b of $('heroes').children){
      const actor=state.heroes[+b.dataset.hero];
      b.setAttribute('aria-pressed',String(actor.id===h.id));
      b.querySelector('i').style.width=88*actor.progress+'%';b.querySelector('em').hidden=!actor.auto;
    }
    const seed=$('seedIcon');
    if(seed.dataset.item!==state.crop){seed.dataset.item=state.crop;sprites(seed.parentElement);}
    $('making').hidden=!state.production.length;
    text('quota',state.delivered+'/'+state.goal);
    $('orders').classList.toggle('ready',can(state.order.need));
    const slip=$('slip'),order='<strong>'+html(state.order.name)+'</strong>'+needs(state.order.need)+orderButton();
    if(slip.dataset.order!==order){slip.dataset.order=order;slip.innerHTML=order;sprites(slip);}
  }
  function act(ok,feedback=state.message){
    if(ok){save();hud();tone(560,.12);town.cue();}
    else tone(185,.18);
    notify(feedback);
    if(state.status==='won'&&!village()){open('victory');jingle();}
    else if(menu.open)redraw();
  }
  function focus(){
    if(watch!==null||panMode||camera.overview)visit(town.slot);
    const h=hero();camera.x=h.x;camera.y=h.y;hover=null;$('hover').hidden=true;
  }
  function select(id,center=true){
    if(!F.select(state,id))return;
    if(center)focus();
    tone(392+id*110,.17);hud();save();
    notify(hero().name+' · '+F.jobs[hero().job]+(hero().auto?' · Автопоручения включены':' · Выберите место работы'));
  }
  function automatic(){
    const h=hero();F.auto(state,h.id,!h.auto);hud();save();tone(h.auto?660:330);
    notify(h.name+(h.auto?' выбирает работу самостоятельно.':' ждёт вашего поручения.'));
  }
  const button=(action,label,arg='',disabled=false,green=false)=>
    '<button data-do="'+action+'" data-key="'+html(arg)+'"'+(disabled?' disabled':'')+(green?' class="green"':'')+'>'+label+'</button>';
  const link=(page,label)=>button('page',label,page);
  const card=(k,title,detail,action='',active=false)=>'<div class="card'+(active?' selected':'')+'">'+tile(k)+'<div><strong>'+html(title)+'</strong>'+
    detail+'</div>'+action+'</div>';
  const titles={...book.titles,town:'Жители деревни',depart:'Выйти с общей карты?',seeds:'Семена',build:'Стройка и улучшения',make:'Крафт',stock:'Склад и продажа',
    order:'Заказы ярмарки',menu:'Три двора',help:'Как играть',confirm:'Поручение',victory:'Ярмарка открыта!'};
  function content(){
    if(book.pages.includes(current))return book.content(current);
    if(current==='town')return townSheet();
    if(current==='depart')return '<p>Ваш двор на этой карте займёт бот. Ваше хозяйство и запасы сохранятся. Чтобы просто уйти домой, достаточно закрыть игру.</p><div class="sheetActions">'+link('town','Остаться')+button('town','Выйти','leave')+'</div>';
    if(current==='seeds')return '<p>Выберите культуру и нажмите на вскопанную грядку. Семена бесплатны.</p>'+
      Object.entries(F.crops).map(([k,v])=>card(k,v.title,
        '<small>'+v.grow+' с · урожай × '+v.yield+' · цена '+v.price+'</small>',
        button('seed',state.level<v.level?'Ур. '+v.level:k===state.crop?'Выбрано':'Выбрать',k,state.level<v.level,k===state.crop),k===state.crop)).join('');
    if(current==='build')return book.construction('build')+'<p>Соберите дерево и камень. Купленная постройка сразу появится на участке.</p>'+
      F.shop(state).map(v=>{
        const done=v.level===v.max;
        return card(v.id,v.title+(v.max>1?' · '+v.level+'/'+v.max:''),
          '<small>'+html(v.detail)+'</small>'+(done?'':needs(v.cost)),
          button('buy',done?'Готово':v.level&&v.id!=='plot'?'Улучшить':'Купить',v.id,!v.available,v.available));
      }).join('')+link('make','Открыть крафт');
    if(current==='make'){
      const shop=F.shop(state);
      return book.craft('make')+'<p>В каждой постройке можно готовить один продукт за раз. Готовые товары попадут на склад.</p>'+
        Object.entries(F.recipes).filter(([k])=>!E.recipes[k]).map(([k,r])=>{
          const building=shop.find(x=>x.id===r.building),busy=state.production.find(x=>x.building===r.building);
          const live=busy?F.goods[busy.key]+' · '+Math.ceil(busy.remaining/E.pace(state))+' с':building.title+' · '+Math.ceil(r.seconds*(1-.15*(state.buildings.workshop-1))/E.pace(state))+' с';
          return card(k,r.title,'<small>'+live+'</small>'+needs(r.need),!building.level?link('build','Построить'):
            button('craft',busy?'Занято':'Начать',k,!!busy||!can(r.need),!busy&&can(r.need)),busy?.key===k);
        }).join('')+link('stock','На склад');
    }
    if(current==='stock')return '<div class="sheetActions">'+link('port','Пристань')+link('material','Крафт')+'</div><p>Продажа списывает одну единицу товара. Сверяйтесь с заказом, чтобы оставить нужные продукты.</p>'+
      '<div class="stockline"><em>'+tile('coins')+fmt(state.coins)+'</em></div>'+
      Object.entries(F.goods).filter(([k])=>!E.goods[k]||state.stock[k]>0).map(([k,title])=>
        card(k,title+' × '+state.stock[k],'<small>Цена '+F.prices[k]+(state.order.need[k]?' · В заказе '+state.order.need[k]:'')+'</small>',
          button('sell','Продать',k,!state.stock[k]))).join('');
    if(current==='order')return link('port','Торговые рейсы')+'<p>Выполнено заказов · '+state.delivered+' / '+state.goal+'</p>'+
      '<h3>'+html(state.order.name)+'</h3>'+
      Object.entries(state.order.need).map(([k,n])=>card(k,F.goods[k],'<small>На складе '+amount(k)+' из '+n+'</small>',
        amount(k)>=n?'<b>Готово</b>':F.recipes[k]?link('make','Крафт'):F.crops[k]?link('seeds','Семена'):button('find','Найти',k))).join('')+orderButton();
    if(current==='confirm'&&choice){
      const v=F.describe(state,choice);
      return '<h3>'+html(hero().name)+' · '+html(v.title)+'</h3><p>'+html(v.detail)+'</p>'+
        button('command',html(v.action),'',!v.available,true)+
        (choice.type==='market'?link('order','Заказы ярмарки'):['mill','dairy','bakery'].includes(choice.type)?link('make','Все рецепты'):link('build','Все постройки'));
    }
    if(current==='victory')return card('market','Заказов выполнено · '+state.delivered,'<small>Вы достигли цели. Можно принять ещё пять заказов и продолжить развитие двора.</small>')+
      button('continue','Продолжить игру','',false,true);
    if(current==='help')return '<p><b>Цель</b> — собрать товары и сдать заказы ярмарки. Нажмите «Заказ», чтобы узнать, что нужно сейчас.</p>'+
      state.heroes.map(h=>card('hero'+h.id,h.name+' · '+F.jobs[h.job],'<small>'+[
        'Нажимайте на грядку по очереди, чтобы вскопать, засеять, полить и собрать урожай.',
        'Кормите животных пшеницей или морковью. Собирайте молоко и яйца.',
        'Нажимайте на деревья и валуны, чтобы добыть материалы. Постройки открывают новые рецепты.'
      ][h.id]+'</small>')).join('')+
      '<p>В «Моём острове» показаны сырьё и прогноз. В «Стройке» откройте добычу и цеха. Для крафта нажмите на недостающий материал. На пристани можно купить сырьё и отправить заказы.</p>'+
      '<p>Паводок, пожар или буря снимают 30 здоровья. Защитные постройки предотвращают ущерб. Больница лечит постоянно. На общей карте просьба о помощи появится сама, если жители пострадали. Отправьте соседу припасы через «Помощь».</p>'+
      '<p>Выберите портрет и нажмите на объект. Кнопка «Авто» разрешает выбранному герою самому искать работу.</p>'+
      '<p>«Карта» или M покажет все 20 дворов. Нажмите на участок, чтобы посмотреть стройку. Нажмите на счётчик рядом с картой, чтобы найти жителя. «К себе» возвращает на вашу ферму.</p>'+
      '<p>Тяните карту мышью или пальцем. Для масштаба используйте колесо, два пальца или кнопки слева.</p>'+
      '<p>Клавиши 1–3 выбирают героя. WASD ведут его по дорожкам, E даёт поручение у соседнего объекта. Стрелки двигают карту. Пробел переключает «Авто», Esc открывает меню.</p>'+
      button('close','К игре','',false,true);
    const check=(k,label)=>'<label class="choices">'+label+'<input data-pref="'+k+'" type="checkbox"'+(prefs[k]?' checked':'')+'></label>';
    return '<h3>День '+state.day+' · Уровень '+state.level+'</h3><p>Опыт '+state.xp+' / '+state.nextXP+'. Выполнено заказов · '+state.delivered+'</p>'+
      '<div class="sheetActions">'+link('help','Как играть')+link('order','Заказы')+'</div>'+
      check('sound','Звуки фермы')+check('music','Музыка')+check('motion','Анимации')+
      '<p class="sheetNote">'+(storeFailed?'Сохранение на устройстве недоступно.':'Ферма сохраняется на этом устройстве. Урожай растёт, даже когда игра закрыта.')+'</p>'+
      '<h3>Союзные игры</h3><div class="sheetActions"><a href="./index.html">Все игры</a><a href="./shnardy.html?start=1">Шнарды</a><a href="./puziblinchiki.html">Пузиблинчики</a><a href="./kontur.html">Контур</a></div>'+
      button('close','К игре','',false,true);
  }
  let previous='';
  function redraw(){
    const markup=content();
    if(markup===previous)return;
    const pos=menu.scrollTop,selected=document.activeElement;
    const index=[...$('sheet').querySelectorAll('button')].indexOf(selected);
    previous=markup;
    $('sheet').innerHTML=markup+'<p id="feedback" role="status"'+(menuMessage?'':' hidden')+'>'+html(menuMessage)+'</p>';
    sprites($('sheet'));
    if(index>=0)$('sheet').querySelectorAll('button')[index]?.focus({preventScroll:true});
    menu.scrollTop=pos;
  }
  function open(page,key){
    book.enter(page,current,key);
    current=page;previous='';menuMessage='';keys.clear();pointers.clear();hover=null;
    $('hover').hidden=true;text('farmTitle',titles[page]);
    $('leaveSheet').hidden=page==='victory';redraw();
    if(!menu.open)menu.showModal();menu.scrollTop=0;
  }
  function close(){
    if(current==='victory')return;
    menu.close();current='';menuMessage='';world.focus({preventScroll:true});
  }
  menu.oncancel=e=>{e.preventDefault();close();};
  $('leaveSheet').onclick=close;
  $('sheet').onchange=e=>{
    const k=e.target.dataset.pref;
    if(!['music','motion','sound'].includes(k))return;
    prefs[k]=e.target.checked;store(settings,prefs);audio();tone(520);
  };
  $('sheet').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const {do:action,key:k}=b.dataset;
    if(b.hasAttribute('data-yard')){close();visit(+b.dataset.yard);return;}
    if(action==='town'){townAction(k);return;}
    book.action(action,k,o=>{
      camera.x=o.x;camera.y=o.y;camera.zoom=1;hover={x:o.x,y:o.y};notify(F.describe(state,o).title);
    });
    if(action==='page')open(k);
    if(action==='close')close();
    if(action==='seed'){const ok=F.choose(state,k);if(ok)close();act(ok);}
    if(action==='buy')act(F.buy(state,k));
    if(action==='craft')act(F.craft(state,k));
    if(action==='sell')act(F.sell(state,k));
    if(action==='order'){const ok=F.order(state);if(ok)close();act(ok);}
    if(action==='continue'){F.continue(state);current='';close();act(true);}
    if(action==='command'){close();command(choice.x,choice.y);}
    if(action==='find'){
      close();
      const type={egg:'chicken',milk:'cow',wood:'tree',stone:'rock'}[k];
      const obj=state.objects.find(o=>o.type===type&&!E.facility(state,o)&&o.stage==='ready')||state.objects.find(o=>o.type===type&&!E.facility(state,o));
      if(obj){camera.x=obj.x;camera.y=obj.y;notify(F.describe(state,obj).detail);}
    }
  };
  $('orders').onclick=()=>open('order');$('slip').onclick=e=>{if(e.target.closest('button'))act(F.order(state));};
  $('heroes').onclick=e=>{const b=e.target.closest('button');if(b)select(+b.dataset.hero);};
  $('inventory').onclick=()=>open('stock');$('auto').onclick=automatic;
  $('profileFarm').onclick=$('farmSettings').onclick=()=>open('menu');
  for(const b of document.querySelectorAll('[data-panel]'))b.onclick=()=>open(b.dataset.panel);
  function command(x,y){
    const ok=F.command(state,x,y);
    act(ok,ok?hero().name+' · '+hero().action:state.message);
  }
  function target(x,y){
    const p=art.pick(world,state,x,y,camera);
    if(!p)return null;
    if(Number.isInteger(p.slot))return p;
    const obj=state.objects.find(o=>o.id===p.id)||F.at(state,p.x,p.y);
    return {...p,obj};
  }
  function interact(obj){
    const k=E.facility(state,obj);if(k){book.inspect(k);return;}
    // Confirm actions that spend items or change the buildings.
    if(['site','plotSite','market','mill','bakery','dairy','well','workshop','barn'].includes(obj.type)){
      choice=obj;open('confirm');return;
    }
    command(obj.x,obj.y);
  }
  function tap(x,y){
    const p=target(x,y);
    if(!p)return;
    if(Number.isInteger(p.slot)){visit(p.slot);return;}
    if(Number.isInteger(p.hero)){select(p.hero,false);return;}
    if(p.obj)interact(p.obj);else command(p.x,p.y);
  }
  function clearHover(){
    hover=null;$('hover').hidden=true;world.classList.remove('target');
  }
  function inspect(x,y){
    const p=target(x,y);
    clearHover();if(!p)return;
    if(Number.isInteger(p.slot)){
      world.classList.add('target');
      const s=town.scenes[p.slot],mine=p.slot===town.slot;
      const node=$('hover');
      node.innerHTML='<strong>'+(mine?'Ваш двор':html(s.name)+(s.player?'':' · бот'))+'</strong><span>'+
        html(s.style.title)+'</span><span>'+E.biomes[s.style.id].raw.map(k=>F.goods[k]).join(' · ')+'</span><b>'+html(mine?'Вернуться на ферму':s.model.eco.need?'Нужна помощь':s.activity)+'</b>';
      node.hidden=false;
      node.style.left=Math.max(9,Math.min(innerWidth-220,x+19))+'px';
      node.style.top=Math.max(9,Math.min(innerHeight-node.offsetHeight-9,y+15))+'px';return;
    }
    hover={x:p.x,y:p.y};
    const h=state.heroes[p.hero],o=p.obj;
    if(!h&&!o)return;
    world.classList.add('target');
    const info=h?{title:h.name,action:'Выбрать',detail:F.jobs[h.job]}:F.describe(state,o);
    const node=$('hover');
    node.innerHTML='<strong>'+html(info.title)+'</strong><span>'+html(info.detail)+'</span><b>'+html(info.action)+'</b>';
    node.hidden=false;
    node.style.left=Math.max(9,Math.min(innerWidth-220,x+19))+'px';
    node.style.top=Math.max(9,Math.min(innerHeight-node.offsetHeight-9,y+15))+'px';
  }
  function zoom(factor,x,y){
    if(camera.overview){
      if(factor>1)visit((x!==undefined?target(x,y)?.slot:null)??town.slot);
      return;
    }
    if(camera.zoom*factor<.225){map();return;}
    art.zoom(world,camera,camera.zoom*factor,x,y);pan(0,0);clearHover();
  }
  $('near').onclick=()=>zoom(1.23);$('far').onclick=()=>zoom(1/1.23);$('focusHero').onclick=focus;
  world.addEventListener('wheel',e=>{
    if(blocked())return;
    e.preventDefault();zoom(Math.exp(-Math.max(-180,Math.min(180,e.deltaY*(e.deltaMode?12:1)))*.0019),e.clientX,e.clientY);
  },{passive:false});
  const point=e=>({x:e.clientX,y:e.clientY});
  function pinch(){
    const [a,b]=pointers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  world.onpointerdown=e=>{
    if(blocked()||e.button!==0||pointers.size>=2)return;
    clearHover();world.setPointerCapture(e.pointerId);
    const p=point(e);pointers.set(e.pointerId,p);
    if(pointers.size===1)drag={...p,moved:false};else drag.moved=true;
  };
  world.onpointermove=e=>{
    if(blocked())return;
    const old=pointers.get(e.pointerId),p=point(e);
    if(!old){if(e.pointerType==='mouse'&&!pointers.size)inspect(p.x,p.y);return;}
    const before=pointers.size===2?pinch():null;pointers.set(e.pointerId,p);
    if(before){
      const after=pinch();
      pan(after.x-before.x,after.y-before.y);
      zoom(after.d/before.d,after.x,after.y);return;
    }
    if(!drag||!drag.moved&&Math.hypot(p.x-drag.x,p.y-drag.y)<6)return;
    drag.moved=true;world.classList.add('dragging');
    pan(p.x-old.x,p.y-old.y);
  };
  function release(e){
    if(!pointers.delete(e.pointerId)||pointers.size)return;
    const click=drag&&!drag.moved&&e.type==='pointerup';
    drag=null;world.classList.remove('dragging');
    if(!blocked()&&click)tap(e.clientX,e.clientY);
  }
  world.onpointerup=world.onpointercancel=world.onlostpointercapture=release;
  world.onpointerleave=clearHover;world.oncontextmenu=e=>e.preventDefault();
  const moves={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]};
  const walk={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
  let facing=null,following=false;
  function stepHero(code){
    const h=hero(),[dx,dy]=walk[code];
    facing=[dx,dy];
    if(h.auto)F.auto(state,h.id,false);
    if(h.target&&h.task?.code==='walk')return;
    const x=Math.round(h.x)+dx,y=Math.round(h.y)+dy;
    if(F.passable(state,x,y)){
      F.command(state,x,y);following=true;dirty=true;
    }
  }
  function nearby(){
    const h=hero(),x=Math.round(h.x),y=Math.round(h.y);
    const obj=[facing||[h.dx,h.dy],...Object.values(walk)].map(([a,b])=>F.at(state,x+a,y+b)).find(Boolean);
    if(obj)interact(obj);else notify('Подойдите к грядке, животному или постройке.');
  }
  window.addEventListener('keydown',e=>{
    if(blocked()||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if(e.code==='Escape'&&(camera.overview||watch!==null||panMode)){visit(town.slot);return;}
    if(moves[e.code]||walk[e.code]){
      keys.add(e.code);e.preventDefault();clearHover();
      if(walk[e.code]&&!e.repeat)stepHero(e.code);
      return;
    }
    if(e.repeat||e.code==='Space'&&e.target.closest?.('button,a,input'))return;
    const commands={KeyM:map,Digit1:()=>select(0),Digit2:()=>select(1),Digit3:()=>select(2),
      Equal:()=>zoom(1.2),Minus:()=>zoom(1/1.2),Space:automatic,KeyC:focus,KeyE:nearby,Escape:()=>open('menu')};
    const fn=commands[e.code];if(fn){e.preventDefault();audio();fn();}
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  window.addEventListener('blur',()=>{keys.clear();pointers.clear();world.classList.remove('dragging');});
  function resize(){
    const ratio=Math.min(2,window.devicePixelRatio||1,2400/Math.max(1,world.clientWidth));
    world.width=Math.round(world.clientWidth*ratio);world.height=Math.round(world.clientHeight*ratio);
    painted=-Infinity;
  }
  function render(now){
    town.tick(now);townHud();
    art.draw(ctx,state,now,{camera,town,selected:state.selected,hover,motion:motion(),effects:motion(),quality:'high'});
    painted=now;
  }
  function frame(now){
    const dt=Math.max(0,Math.min(.25,(now-last)/1000));last=now;
    if(!document.hidden&&!paused&&!village()){
      if(keys.size&&!menu.open){
        const key=[...keys].reverse().find(k=>walk[k]);
        if(key)stepHero(key);
        for(const code of keys)if(moves[code]){
          const [dx,dy]=moves[code];pan(dx*dt*450,dy*dt*450);
          following=false;
        }
      }
      const events=F.update(state,dt);
      if(following){
        focus();following=hero().moving&&hero().task?.code==='walk';
      }
      if(events.length){
        const alert=events.find(o=>o.type==='weather');
        if(alert){notify(alert.text);town.cue();tone(265,.3);}
        const reward=events.find(o=>o.type==='level'||o.type==='order');
        if(reward){jingle();notify(reward.text);}else tone(610,.14,.018);
        dirty=true;
      }
      if(state.status==='won'&&current!=='victory'){open('victory');save();jingle();}
      if(now-updated>140||events.length){
        hud();if(menu.open&&['order','build','make','stock','confirm',...book.pages].includes(current))redraw();
        updated=now;
      }
      if(now-saved>(dirty?900:4000)){save();saved=now;}
      music(now);
    }
    if(!document.hidden&&now-painted>=(paused||menu.open?160:camera.overview?70:pointers.size||keys.size?16:32))render(now);
    requestAnimationFrame(frame);
  }
  function replace(next){
    if(!next)return;
    state=next;town.tick(performance.now());book.refresh();hiddenAt=0;choice=null;focus();setup();hud();save();welcome();render(performance.now());
  }
  window.addEventListener('resize',resize);
  window.addEventListener('pagehide',()=>{if(!paused&&!hiddenAt){save();hiddenAt=Date.now();}});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(!paused&&!hiddenAt){save();hiddenAt=Date.now();}
    }else{
      if(hiddenAt&&!paused){
        state=catchUp(state,(Date.now()-hiddenAt)/1000)||state;hud();welcome();save();
        if(current==='confirm')close();
      }
      hiddenAt=0;last=performance.now();
    }
  });
  window.SoyuzSave?.listen();
  setup();resize();hud();welcome();last=performance.now();render(last);
  if(location.hash.startsWith('#farm=')||new URLSearchParams(location.search).has('visit')){
    notify('Общие фермы здесь недоступны. Открыта ваша ферма с 19 ботами.');
  }
  requestAnimationFrame(frame);
})();
