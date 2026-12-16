'use strict';
// Island logbook. All actions run against the current farm, including when
// the account panel replaces a local save with the signed-in one.
window.IslandBook=({get,town,tile,button,link,card,html,open,act,save,redraw,visit,close,notify,fmt})=>{
  const E=window.FarmEco,F=window.Farm,$=id=>document.getElementById(id);
  const titles={chains:'Цепочки крафта',island:'Мой остров',health:'Здоровье жителей',relief:'Взаимопомощь',parcel:'Соседний остров',
    industry:'Стройка',works:'Стройка',defend:'Стройка',port:'Пристань',material:'Крафт',product:'Крафт'};
  const pages=Object.keys(titles);
  const home=()=>town.scenes[town.slot],own=()=>E.biomes[get().eco.biome];
  const myGoods=k=>F.goods[k]||'Монеты';
  const names={provisions:'Провизия',ration:'Паёк',kit:'Аптечка'};
  const amounts={provisions:1,ration:2,kit:4};
  let recipient=null,dispatch=false,waiting='',marked='',tree='kit',sourcePage='';
  const getPublic=scene=>scene.player?scene.data?.eco:E.bot(get(),scene.slot);
  function refresh(){
    const s=get();
    E.setBiome(s,home().style.id);
    for(const scene of town.scenes){
      if(scene.slot===town.slot)continue;
      const stats=getPublic(scene);
      const e=scene.model.eco;
      e.need=stats?.need||'';e.mask=stats?.mask||0;e.hp=stats?.hp??100;e.weather=stats?.weather||'';
    }
  }
  function hud(watch){
    const s=get(),e=s.eco,scene=town.scenes[watch],remote=scene&&getPublic(scene);
    const el=$('islandBook'),hp=remote?.hp??e.hp;
    const risk=E.risks[E.forecast(e)],warn=!scene&&e.next<=30&&!E.built(s,risk.guard);
    const caption=scene?(remote?.need?'Помочь соседу':'Ресурсы соседа'):
      warn?risk.name+' · '+Math.ceil(e.next)+' с':e.weather?E.risks[e.weather].name:'Мой остров';
    if($('islandHP').textContent!==String(hp))$('islandHP').textContent=hp;
    if($('islandLabel').textContent!==caption)$('islandLabel').textContent=caption;
    el.classList.toggle('danger',!!warn||hp<=70);
    el.classList.toggle('request',!!remote?.need);
    el.dataset.slot=scene?scene.slot:'';
    el.title=(scene||home()).style.title+' · Здоровье жителей '+hp+' / 100';
  }
  $('islandBook').onclick=()=>{
    const k=$('islandBook').dataset.slot;
    if(k!==''){recipient=+k;open('parcel');}
    else open('island');
  };
  const time=n=>Math.floor(Math.ceil(n)/60)+':'+String(Math.ceil(n)%60).padStart(2,'0');
  function tabs(active,opts){
    return '<div class="ecoTabs">'+Object.entries(opts).map(([k,t])=>button('page',t,k,false,k===active)).join('')+'</div>';
  }
  const construction=page=>tabs(page,{industry:'Добыча',works:'Цеха',defend:'Защита',build:'Ферма'});
  const craft=page=>tabs(page,{material:'Материалы',product:'Товары',make:'Кухня',chains:'Цепочки'});
  const nav=page=>tabs(page,{island:'Остров',health:'Здоровье',port:'Торговля',relief:'Помощь'});
  const money=s=>'<div class="ecoCoins">'+tile('coins')+'<b>'+fmt(s.coins)+'</b> монет</div>';
  const bar=(n,color='')=>'<span class="ecoBar '+color+'"><i style="width:'+Math.min(100,Math.max(0,n))+'%"></i></span>';
  function needs(cost){
    const s=get();
    return '<div class="ingredients">'+Object.entries(cost).map(([k,n])=>{
      const have=k==='coins'?s.coins:s.stock[k];
      const hint=k in E.raw?'Купить на пристани':k in E.recipes?'Открыть рецепт':k==='coins'?'Продать запасы':'Найти на острове';
      return '<button class="'+(have>=n?'plenty':'missing')+'" data-do="source" data-key="'+k+'" title="'+hint+'">'+
        tile(k)+'<span>'+myGoods(k)+' <b>'+have+'/'+n+'</b></span></button>';
    }).join('')+'</div>';
  }
  function banner(scene,health){
    const {style}=scene,bio=E.biomes[style.id];
    return '<div class="ecoBanner" style="--meadow:'+style.grass+';--edge:'+style.shade+';--light:'+style.light+'">'+
      tile('house')+'<div><b>'+style.title+'</b><small>'+bio.label+' · № '+(scene.slot+1)+'</small></div>'+
      '<span>'+tile('heart')+health+'</span></div>';
  }
  const rates=[2,1,2];
  function yields(style,local){
    const s=get();
    return '<div class="ecoYield">'+E.biomes[style.id].raw.map((k,i)=>{
      const tool=i===2?'mine':'lodge';
      return '<button data-do="'+(local?'page':'source')+'" data-key="'+(local?'industry':k)+'">'+
        tile(k)+'<b>'+F.goods[k]+'</b><small>'+(local&&!E.built(s,tool)?(i===2?'Рудник':'Промысел'):
        '+'+rates[i]+' / 20 с')+'</small>'+(local?'<span>В запасе '+s.stock[k]+'</span>':'')+'</button>';
    }).join('')+'</div>';
  }
  function weather(s){
    const e=s.eco,key=E.forecast(e),r=E.risks[key],safe=E.built(s,r.guard);
    return card(key,r.name+' через '+time(e.next),'<small>'+(safe?'Есть защита':E.buildings[r.guard].title+' защитит от потери 30 здоровья.')+'</small>',
      link('defend',safe?'Защита':'Подготовка'),safe);
  }
  function industryCard(s,k){
    const b=E.buildings[k],have=E.built(s,k),can=E.can(s,b.cost);
    let detail=b.detail;
    if(k==='lodge'||k==='mine'){
      detail=(k==='mine'?[2]:[0,1]).map(i=>F.goods[own().raw[i]]+' × '+rates[i]).join(', ')+' каждые 20 с.';
      if(have&&s.eco.stopped===k)detail='Простой ещё '+Math.ceil(s.eco.halt)+' с.';
    }
    const progress=have&&(k==='lodge'||k==='mine')?bar(Math.floor(s.eco[k])*5):'';
    return card(k,b.title,'<small>'+detail+'</small>'+progress+(have?'':needs(b.cost)),
      have?button('locate','На карте',k):button('construct','Строить',k,!can,can),have);
  }
  const whichBuild=k=>['lodge','mine'].includes(k)?'industry':['hospital','dam','tower','shelter'].includes(k)?'defend':'works';
  const whichRecipe=k=>['plank','brick','iron','cloth'].includes(k)?'material':'product';
  function recipe(s,k){
    const r=E.recipes[k],b=r.building,have=E.built(s,b),can=E.can(s,r.need);
    const busy=s.production.find(p=>p.building===b);
    const benefit=E.treatments[k]?' · +'+E.power(s,k)+' здоровья':k==='tools'?' · двойная добыча':k==='jewel'?' · продажа за '+F.prices[k]:'';
    const timing=busy?F.goods[busy.key]+' · '+Math.ceil(busy.remaining/E.pace(s))+' с':
      Math.ceil(r.seconds*(1-.15*(s.buildings.workshop-1))/E.pace(s))+' с';
    return card(k,F.goods[k],'<small>'+E.buildings[b].title+' · '+timing+benefit+'</small>'+needs(r.need),
      !have?button('plan','Построить',b):button('craft',busy?'Занято':'Начать',k,!!busy||!can,!busy&&can),busy?.key===k);
  }
  function routeCost(s){
    const o=E.order(s);
    return card('market',o.title,'<small>Торговый рейс · +'+o.coins+' монет</small>'+needs(o.need),
      button('deliver','Отправить','',!E.can(s,o.need),E.can(s,o.need)));
  }
  function chains(s){
    const choices=['kit','tools','jewel','ration','brick'];
    const switcher='<div class="chainPicker">'+choices.map(k=>
      '<button data-do="branch" data-key="'+k+'" title="'+F.goods[k]+'" aria-label="'+F.goods[k]+'" aria-pressed="'+(k===tree)+'">'+tile(k)+'</button>').join('')+'</div>';
    const goal={kit:'Лечение и помощь соседям',tools:'Удвоение добычи на 2 минуты',jewel:'Продажа за 62 монеты или торговый рейс',ration:'Восстановление здоровья и посылки',brick:'Для больницы, дамбы и пристани'};
    function branch(k,n){
      const r=E.recipes[k],children=r?Object.entries(r.need):[];
      const source=r?E.buildings[r.building].title:k==='wood'?'Деревья':own().raw.includes(k)?
        own().raw[2]===k?'Рудник':'Промысел':'Пристань';
      const has=s.stock[k]>=n;
      return '<div class="chainLevel"><button class="chainNode'+(has?' ready':'')+'" data-do="source" data-key="'+k+'">'+
        tile(k)+'<span><b>'+F.goods[k]+' · '+s.stock[k]+'/'+n+'</b><small>'+source+'</small></span></button>'+
        (r?'<div class="chainChildren">'+children.map(([id,num])=>branch(id,n*num)).join('')+'</div>':'')+'</div>';
    }
    return craft('chains')+switcher+'<h3>'+F.goods[tree]+'</h3><p>'+goal[tree]+'. Выберите любой этап. Числа показывают запас и расход на один готовый предмет.</p>'+
      '<div class="chainRoot">'+branch(tree,1)+'</div>'+button('source','Открыть рецепт',tree,false,true);
  }
  function port(s){
    const priority=k=>k===marked?-1:Number(own().raw.includes(k));
    const list=Object.keys(E.raw).sort((a,b)=>priority(a)-priority(b));
    const back=sourcePage?link(sourcePage,'Назад · '+titles[sourcePage]):'';
    return nav('port')+money(s)+back+(marked?'':routeCost(s))+
      '<h3>Привозное сырьё</h3><p>Купите одну единицу у торговцев. Товар сразу поступит на ваш склад.</p>'+
      list.map(k=>{
        const source=town.scenes.find(y=>y.slot!==town.slot&&E.biomes[y.style.id].raw.includes(k));
        const place=source?'Остров № '+(source.slot+1)+' · '+source.style.title:'Местное сырьё';
        return card(k,F.goods[k]+' × '+s.stock[k],'<small>'+place+'</small>',
          button('import',tile('coins')+E.price(k),k,s.coins<E.price(k)).replace('<button ','<button aria-label="Купить '+F.goods[k]+' за '+E.price(k)+' монет" '),marked===k);
      }).join('')+(marked?routeCost(s):'')+'<div class="sheetActions">'+link('stock','Продать запасы')+link('material','Крафт')+'</div>';
  }
  function health(s){
    const e=s.eco,canAsk=e.need&&!e.assisted&&town.people<20;
    return nav('health')+card('heart','Здоровье · '+e.hp+' / 100',bar(e.hp,e.hp<=70?'low':'')+
      '<small>'+(e.hp<=70?'Скорость ходьбы и крафта упала на 25%.':'При 70 и ниже ходьба и крафт замедляются на 25%.')+'</small>')+
      (e.last?'<p><b>'+E.risks[e.last].name+(e.guarded?' · защита сработала':' · жители пострадали')+'</b></p>':'')+
      (e.halt?'<p>'+E.buildings[e.stopped].title+' возобновит работу через '+Math.ceil(e.halt)+' с.</p>':'')+
      (e.fertile?'<p>Плодородная почва · +1 к урожаю ещё '+Math.ceil(e.fertile)+' с.</p>':'')+
      weather(s)+industryCard(s,'hospital')+
      (e.need?'<p>'+(town.room?'Игроки на общей карте видят просьбу о помощи. ':'')+
        (canAsk?'Боты дают одну бесплатную посылку на две стихии.':town.people<20?'Боты уже прислали помощь. Больница и припасы ускорят восстановление.':'')+'</p>':'')+
      (canAsk?button('ask','Позвать соседей · +30','',false,true):'')+
      '<h3>Лечение</h3>'+Object.keys(E.treatments).map(k=>
        card(k,F.goods[k]+' × '+s.stock[k],'<small>+'+E.power(s,k)+' здоровья</small>',
          s.stock[k]?button('heal','Применить',k,e.hp===100):button('source','Рецепт',k))).join('');
  }
  function relief(s){
    const list=town.scenes.filter(y=>y.slot!==town.slot&&getPublic(y)?.need).sort((a,b)=>+b.player- +a.player);
    return nav('relief')+'<p>Передайте припасы, чтобы вернуть соседу до 30 здоровья. За помощь пристань выдаст местное сырьё.</p>'+
      '<h3>Ждут помощи · '+list.length+'</h3>'+
      list.map(y=>card(E.biomes[y.style.id].raw[0],y.name+(y.player?'':' · бот'),
        '<small>'+y.style.title+' · здоровье '+getPublic(y).hp+'/100</small>',button('chooseYard','Помочь',y.slot,false,true))).join('')+
      (!list.length?'<p>Все соседи здоровы. Новые просьбы появятся после бедствий.</p>':'')+
      '<p>Посылок доставлено · '+s.eco.rescues+'</p>'+link('town','Все 20 дворов');
  }
  function parcel(s){
    const y=town.scenes[recipient];
    if(!y||y.slot===town.slot)return relief(s);
    const bio=E.biomes[y.style.id],target=getPublic(y);
    const req=target?.need&&target.need!==waiting;
    return nav('relief')+banner(y,target?.hp??100)+'<h3>'+html(y.name)+(y.player?' · игрок':' · бот')+'</h3>'+
      yields(y.style,false)+
      (req?'<p>Посылка восстановит до 30 здоровья. Бонус от пристани · '+F.goods[bio.raw[0]]+'.</p>'+
        Object.keys(names).map(k=>card(k==='provisions'?'wheat':k,names[k],needs(E.packages[k])+
          '<small>Бонус × '+amounts[k]+'</small>',button('dispatch',dispatch?'В пути':'Отправить',k,
            dispatch||!E.can(s,E.packages[k]),!dispatch&&E.can(s,E.packages[k])))).join(''):
        '<p>Сейчас помощь не требуется.</p>')+
      button('visit','Посмотреть остров',y.slot);
  }
  async function send(k){
    if(dispatch)return;
    const s=get(),y=town.scenes[recipient],need=y&&getPublic(y)?.need;
    if(!need||need===waiting||y.slot===town.slot)return;
    const gift=E.biomes[y.style.id].raw[0];
    if(y.player){
      if(!E.reserve(s,k))return act(false);
      dispatch=true;save();redraw();
      let ok=false;
      try{ok=await town.aid(y.slot,need);}finally{dispatch=false;}
      if(!ok)E.refund(s,k);
      if(s!==get())return;
      if(!ok)return act(false,'Помощь уже в пути или нет связи. Припасы возвращены.');
      waiting=need;
    }else if(!E.rescue(s,y.slot,k))return act(false,'Проверьте запасы и просьбу соседа.');
    act(E.reward(s,k,gift));
  }
  function pageContent(page){
    const s=get(),e=s.eco,bio=own(),risk=E.risks[bio.risk];
    if(page==='chains')return chains(s);
    if(page==='island'){
      const ready=E.built(s,'mine')&&E.built(s,'lodge');
      return nav(page)+banner(home(),e.hp)+'<h3>Местные ресурсы</h3>'+yields(home().style,true)+
        (ready?'':'<p>Постройте промысловый двор и рудник. Сырьё поступает на склад автоматически.</p>')+
        '<div class="sheetActions">'+button('page',ready?'Добыча':'Начать добычу','industry',false,true)+link('material','Крафт')+'</div>'+
        weather(s)+'<p class="sheetNote">Частая угроза · '+risk.name+'. '+risk.effect+'</p>'+
        (e.hp<100?button('page','Лечить жителей','health',false,true):'');
    }
    if(['industry','works','defend'].includes(page)){
      let rows=E.keys.filter(k=>whichBuild(k)===page);
      const guard=E.risks[E.forecast(e)].guard;
      if(page==='defend')rows=['hospital',guard,...rows.filter(k=>k!==guard&&k!=='hospital')];
      return construction(page)+money(s)+
        (page==='industry'?banner(home(),e.hp):page==='defend'?weather(s):'')+
        rows.map(k=>industryCard(s,k)).join('')+
        (page==='industry'?'<p>Сбор идёт и без вас, до 24 единиц каждого вида. Продайте излишки или пустите их в дело.</p>'+
          card('tools','Инструменты × '+s.stock.tools,'<small>Удваивают добычу на 2 минуты.</small>',
          e.boost?button('boost',time(e.boost),'',true):s.stock.tools?button('boost','Ускорить'):button('source','Рецепт','tools')):'')+
        '<div class="sheetActions">'+link('material','Крафт')+link('port','Пристань')+'</div>';
    }
    if(page==='material'||page==='product'){
      return craft(page)+'<p>Нажмите на ингредиент, чтобы узнать, где его взять.</p>'+
        Object.keys(E.recipes).filter(k=>whichRecipe(k)===page).map(k=>recipe(s,k)).join('')+
        '<div class="sheetActions">'+link('works','Построить цех')+link('port','Купить сырьё')+'</div>';
    }
    if(page==='health')return health(s);
    if(page==='port')return port(s);
    if(page==='relief')return relief(s);
    if(page==='parcel')return parcel(s);
    return '';
  }
  function show(page,k){
    open(page,k);
    const target=[...$('sheet').querySelectorAll('button')].find(el=>
      el.dataset.key===k&&['construct','craft','import','locate'].includes(el.dataset.do))?.closest('.card');
    if(target){
      target.scrollIntoView({block:'nearest'});
      target.classList.add('pointed');
    }
  }
  function near(k){
    if(k in E.raw)return show('port',k);
    if(k in E.recipes)return show(whichRecipe(k),k);
    if(k==='coins')return open('stock');
    if(['wood','stone'].includes(k)){
      const s=get(),type=k==='wood'?'tree':'rock';
      const o=s.objects.find(o=>o.type===type&&!E.facility(s,o)&&o.stage==='ready');
      if(!o)return notify('Ресурс скоро восстановится.');
      close();visit(town.slot);return o;
    }
  }
  function action(name,k,locate){
    const s=get();
    if(name==='branch'&&E.recipes[k]){tree=k;redraw();return;}
    if(name==='source'){const o=near(k);if(o)locate(o);}
    if(name==='plan')show(whichBuild(k),k);
    if(name==='locate'){close();visit(town.slot);locate(E.loc(s,k));}
    if(name==='construct')act(F.construct(s,k));
    if(name==='import')act(E.importGood(s,k));
    if(name==='boost')act(E.boost(s));
    if(name==='heal')act(E.heal(s,k));
    if(name==='ask')act(E.ask(s));
    if(name==='deliver')act(E.deliver(s));
    if(name==='chooseYard'){recipient=+k;open('parcel');}
    if(name==='dispatch')send(k);
    if(name==='visit'){close();visit(+k);}
  }
  function inspect(k){
    if(k==='hospital')open('health');
    else if(k==='lodge'||k==='mine')open('industry');
    else if(whichBuild(k)==='defend')open('defend');
    else near(Object.keys(E.recipes).find(id=>E.recipes[id].building===k));
  }
  function enter(page,origin,k){
    marked=k||'';
    sourcePage=page==='port'&&k&&origin!=='port'&&pages.includes(origin)?origin:'';
  }
  return {titles,pages,hud,refresh,enter,content:pageContent,construction,craft,action,inspect};
};
