window.Farm=(()=>{
  'use strict';
  const E=typeof window!=='undefined'?window.FarmEco:typeof FarmEco==='undefined'?null:FarmEco;
  const size=15,dayLength=120;
  const jobs={farmer:'Огородница',rancher:'Животновод',maker:'Мастерица'};
  const crops={
    wheat:{title:'Пшеница',grow:12,yield:4,price:4,level:1},
    carrot:{title:'Морковь',grow:19,yield:3,price:8,level:1},
    berry:{title:'Земляника',grow:28,yield:3,price:12,level:3},
    pumpkin:{title:'Тыква',grow:40,yield:2,price:22,level:5}
  };
  const goods={wheat:'Пшеница',carrot:'Морковь',berry:'Земляника',pumpkin:'Тыква',
    milk:'Молоко',egg:'Яйцо',wood:'Дерево',stone:'Камень',flour:'Мука',bread:'Хлеб',cheese:'Сыр',pie:'Пирог'};
  const prices={wheat:4,carrot:8,berry:12,pumpkin:22,milk:10,egg:7,wood:5,stone:6,flour:13,bread:29,cheese:32,pie:64};
  const recipes={
    flour:{title:'Мука',building:'mill',need:{wheat:2},seconds:8},
    bread:{title:'Хлеб',building:'bakery',need:{flour:1,egg:1},seconds:12},
    cheese:{title:'Сыр',building:'dairy',need:{milk:2},seconds:16},
    pie:{title:'Ягодный пирог',building:'bakery',need:{flour:1,berry:2,milk:1},seconds:20}
  };
  if(E){
    Object.assign(goods,E.goods);Object.assign(prices,E.prices);Object.assign(recipes,E.recipes);
  }
  const upgrades={
    mill:['Мельница',1,35,3,1,'Перемалывает пшеницу в муку.'],
    bakery:['Пекарня',1,70,4,3,'Печёт хлеб и ягодные пироги. Нужна мука.'],
    dairy:['Сыроварня',1,65,3,4,'Готовит сыр из двух порций молока.'],
    plot:['Грядка',4,24,1,0,'Ещё один участок для любой культуры.'],
    well:['Колодец',3,45,2,3,'Ускоряет созревание культур. На последнем уровне даёт дополнительный урожай.'],
    barn:['Хлев',3,50,4,1,'Животные быстрее дают молоко и яйца. На последнем уровне дают больше продуктов.'],
    workshop:['Мастерская',3,55,3,3,'Ускоряет изготовление продуктов и увеличивает добычу материалов.']
  };
  const requests=[
    ['Завтрак для рыбаков',{wheat:4,egg:1},36],
    ['Корзина для ярмарки',{carrot:3,milk:1},48],
    ['Новая пристань',{wood:5,stone:4},66],
    ['Мельничный обоз',{flour:2,egg:2},78],
    ['Праздник трёх дворов',{bread:2,carrot:2,milk:1},135],
    ['Трапеза сыроваров',{cheese:2,wheat:4},115],
    ['Летняя чайная',{pie:1,berry:3},155],
    ['Осенний базар',{pumpkin:3,cheese:1},160],
    ['За реку с провизией',{bread:3,egg:4,carrot:3},195],
    ['Обед на всю деревню',{pie:2,cheese:2,pumpkin:2},320]
  ];
  const titles={house:'Дом у реки',market:'Ярмарка',cow:'Корова',chicken:'Курица',
    tree:'Дерево',rock:'Валуны',plot:'Грядка',plotSite:'Участок',chest:'Сундук на острове'};
  const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<size&&y<size;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const own=(object,key)=>typeof key==='string'&&Object.hasOwn(object,key);
  const actor=(id,name,job,x,y)=>({id,name,job,x,y,dx:0,dy:1,moving:false,working:false,
    auto:id!==0,target:null,path:[],progress:0,action:'Отдыхает',task:null,wait:0});
  function orderAt(delivered){
    const n=delivered<10?delivered:5+(delivered-10)%5;
    const [name,need,reward]=requests[n],scale=1+Math.min(4,Math.floor(delivered/10));
    return {name,need:Object.fromEntries(Object.entries(need).map(([k,v])=>[k,v*scale])),reward:reward*scale};
  }
  function create(){
    const grid=Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>{
      if(x===13)return y===4||y===10?'bridge':'water';
      if(y===4||y===9||x===5||x===10||x===12&&y>4)return 'path';
      return (x*29+y*17)%11===0?'flower':'grass';
    }));
    const objects=[];
    function add(type,x,y,w=1,h=1,extra={}){
      objects.push({id:type+'-'+x+'-'+y,type,x,y,w,h,stage:'ready',progress:0,level:1,...extra});
    }
    add('house',6,2,3,2);add('barn',2,2,2,2);add('market',10,2,2,2);
    add('workshop',11,7,2,2);add('well',5,5);
    for(const [x,y,build] of [[1,10,'mill'],[4,11,'dairy'],[10,11,'bakery']])add('site',x,y,2,2,{build,level:0});
    add('cow',2,5,1,1,{stage:'hungry'});add('cow',3,7,1,1,{stage:'fed',progress:.55});
    add('chicken',4,5);add('chicken',1,7,1,1,{stage:'hungry'});
    for(const [i,stage] of ['ripe','tilled','seed','growing','wild','wild'].entries())
      add('plot',6+i%3,i<3?6:8,1,1,{stage,crop:i===2?'carrot':'wheat',progress:i===3 ? .46 : stage==='ripe'?1:0,tended:false});
    for(let i=0;i<4;i++)add('plotSite',6+i,10,1,1,{build:'plot',level:0});
    for(const [x,y] of [[1,1],[4,1],[7,0],[11,5],[1,9],[3,13],[7,13],[10,13],[14,0],[14,14]])add('tree',x,y);
    for(const [x,y] of [[0,5],[1,6],[4,8],[9,3],[11,10],[12,1],[8,12],[11,13]])add('rock',x,y);
    add('chest',14,6);
    const stock=Object.fromEntries(Object.keys(goods).map(k=>[k,0]));
    Object.assign(stock,{wheat:6,carrot:1,wood:3,stone:2});
    return {version:1,...(E?{eco:E.create()}:{}),grid,objects,heroes:[actor(0,'Мира','farmer',7,7),actor(1,'Ян','rancher',3,5),actor(2,'Ася','maker',10,7)],
      selected:0,crop:'wheat',coins:65,stock,level:1,xp:0,nextXP:50,order:orderAt(0),delivered:0,goal:5,
      buildings:{well:1,barn:1,workshop:1,plot:0,mill:0,bakery:0,dairy:0},production:[],
      status:'playing',time:0,day:1,dayTime:0,dayLength,savedAt:Date.now(),fx:[],message:'',
      offline:{seconds:0,ripe:0,ready:0}};
  }
  function at(s,x,y){
    x=Math.round(x);y=Math.round(y);
    return s.objects.find(o=>x>=o.x&&x<o.x+o.w&&y>=o.y&&y<o.y+o.h)||null;
  }
  const passable=(s,x,y)=>inside(x,y)&&s.grid[y][x]!=='water'&&!at(s,x,y);
  const find=(s,type)=>s.objects.find(o=>o.type===type)||E?.loc(s,type);
  const hasBuilding=(s,k)=>!!s.buildings[k]||E?.built(s,k);
  const steps=[[1,0],[0,1],[-1,0],[0,-1]];
  function route(s,h,x,y,obj){
    const sx=Math.round(h.x),sy=Math.round(h.y);
    const start=sy*size+sx,queue=[start],prev=new Map([[start,null]]);
    let fallback=null;
    for(let n=0;n<queue.length;n++){
      const i=queue[n],u=i%size,v=Math.floor(i/size);
      if(obj?steps.some(([a,b])=>at(s,u+a,v+b)===obj):x===u&&y===v){
        const path=[];
        for(let j=i;j!==null;j=prev.get(j))path.push({x:j%size,y:Math.floor(j/size)});
        if(sx===h.x&&sy===h.y)path.pop();
        path.reverse();
        // A new distant order during a step should not make a worker walk
        // back to the tile they just left before continuing along the lane.
        if(path.length>1&&distance(h,path[0])+distance(h,path[1])<=1+1e-8)path.shift();
        const busy=obj&&s.heroes.some(a=>{
          const end=a.path.at(-1)||a;
          return a!==h&&Math.round(end.x)===u&&Math.round(end.y)===v;
        });
        if(!busy)return path;
        fallback??=path;
      }
      for(const [a,b] of steps){
        const k=i+a+b*size;
        if(!prev.has(k)&&passable(s,u+a,v+b)){queue.push(k);prev.set(k,i);}
      }
    }
    return fallback;
  }
  function say(s,message,ok=true){s.message=message;return ok;}
  function effect(s,o,type,text){
    s.fx.push({type,text,x:o.x+(o.w-1)/2,y:o.y+(o.h-1)/2,duration:1.55,age:0});
    if(s.fx.length>32)s.fx.shift();
  }
  function earn(s,xp){
    if(s.level===20)return;
    s.xp+=xp;
    while(s.xp>=s.nextXP&&s.level<20){
      s.xp-=s.nextXP;s.level++;s.nextXP=50+18*(s.level-1);
      s.coins+=15+s.level*3;
      effect(s,find(s,'house'),'level','Уровень '+s.level);
    }
    if(s.level===20)s.xp=s.nextXP;
  }
  const enough=(s,cost)=>Object.keys(cost).every(k=>(k==='coins'?s.coins:s.stock[k])>=cost[k]);
  function spend(s,cost){
    for(const [k,n] of Object.entries(cost))if(k==='coins')s.coins-=n;else s.stock[k]-=n;
  }
  function shop(s){
    return Object.entries(upgrades).map(([id,[title,max,coins,wood,stone,detail]])=>{
      const level=s.buildings[id],scale=id==='plot'?1+level*.5:Math.max(1,level);
      const cost={coins:Math.ceil(coins*scale),wood:Math.ceil(wood*scale),stone:Math.ceil(stone*scale)};
      return {id,title,level,max,cost,detail,available:level<max&&enough(s,cost)};
    });
  }
  function buy(s,id,site=null){
    if(!own(upgrades,id)||s.status!=='playing')return false;
    const item=shop(s).find(t=>t.id===id);
    if(!item.available)return say(s,item.level>=item.max?'Уже построено.':'Не хватает монет или материалов.',false);
    const obj=id==='plot'?(s.objects.find(o=>o===site&&o.type==='plotSite')||find(s,'plotSite')):
      s.objects.find(o=>o.build===id||o.type===id);
    if(!obj)return false;
    spend(s,item.cost);s.buildings[id]++;
    if(id==='plot')Object.assign(obj,{type:'plot',stage:'tilled',crop:s.crop,progress:0,tended:false,level:1});
    else{obj.type=id;obj.level=s.buildings[id];}
    earn(s,20);effect(s,obj,'build',item.title+' +1');
    return say(s,item.title+' · строительство завершено.');
  }
  function craft(s,key){
    if(!own(recipes,key)||s.status!=='playing')return false;
    const recipe=recipes[key],building=recipe.building;
    if(!hasBuilding(s,building))return say(s,'Сначала постройте здание «'+(upgrades[building]?.[0]||E.buildings[building].title)+'».',false);
    if(s.production.some(p=>p.building===building))return say(s,'Производство уже занято.',false);
    if(!enough(s,recipe.need))return say(s,'Не хватает продуктов.',false);
    spend(s,recipe.need);
    const seconds=recipe.seconds*(1-.15*(s.buildings.workshop-1));
    s.production.push({key,building,seconds,remaining:seconds});
    effect(s,find(s,building),'craft',recipe.title);
    return say(s,'Готовится продукт «'+recipe.title+'».');
  }
  function sell(s,key,amount=1){
    if(s.status!=='playing'||!own(goods,key)||!Number.isSafeInteger(amount)||amount<=0||s.stock[key]<amount)
      return say(s,'Недостаточно товара для продажи.',false);
    const coins=prices[key]*amount;
    s.stock[key]-=amount;s.coins+=coins;
    effect(s,find(s,'market'),'coins','+'+coins);
    return say(s,goods[key]+' × '+amount+' · получено монет — '+coins+'.');
  }
  function order(s){
    if(s.status!=='playing'||!enough(s,s.order.need))return say(s,'Соберите все товары для заказа.',false);
    const reward=s.order.reward;
    spend(s,s.order.need);s.coins+=reward;s.delivered++;
    earn(s,38);effect(s,find(s,'market'),'order','+'+reward+' монет');
    s.order=orderAt(s.delivered);
    if(s.delivered===s.goal)s.status='won';
    return say(s,'Заказ отправлен. Получено монет — '+reward+'.');
  }
  function continueRun(s){
    if(s.status!=='won')return false;
    s.goal+=5;s.status='playing';
    return say(s,'На ярмарке ждут новый заказ.');
  }
  function choose(s,k){
    if(!own(crops,k)||crops[k].level>s.level)return say(s,'Культура пока недоступна.',false);
    s.crop=k;
    return say(s,'Для посева выбрана культура «'+goods[k]+'».');
  }
  function select(s,id){
    if(!Number.isInteger(id)||!s.heroes[id])return false;
    s.selected=id;return true;
  }
  function reset(h,wait=.6){
    Object.assign(h,{target:null,task:null,path:[],progress:0,working:false,moving:false,wait,action:'Отдыхает'});
  }
  function automatic(s,id,enabled){
    if(!Number.isInteger(id)||!s.heroes[id])return false;
    const h=s.heroes[id];h.auto=!!enabled;h.wait=0;
    if(!enabled&&h.task?.automatic)reset(h);
    return true;
  }
  function claim(s,o,id){
    return s.heroes.find(h=>h.id!==id&&h.target?.id===o.id);
  }
  function describe(s,o,id=s.selected){
    const info=(action,code,detail,seconds=1.1,key='')=>({title,action,detail,available:!!code,code,seconds,key});
    const idle=text=>info('Подождать','',text);
    let title='Участок';
    if(!o)return info('Идти','walk','Свободная клетка.',0);
    const type=o.type,building=E?.facility(s,o);
    if(building){
      const b=E.buildings[building];
      title=b.title;
      return info('Открыть','',b.detail);
    }
    title=titles[type]||upgrades[o.build||type]?.[0]||title;
    const busy=claim(s,o,id);
    if(busy)return idle(busy.name+' уже занимается этим.');
    if(type==='plot'){
      const crop=crops[o.crop];
      if(o.stage==='wild')return info('Вскопать','dig','Подготовить землю к посеву.',1.4);
      if(o.stage==='tilled')return info('Посеять','sow',goods[s.crop]+' · семена бесплатны.',1,s.crop);
      title=crop.title;
      if(o.stage==='seed')return info('Полить','water','После полива начнётся рост.');
      if(o.stage==='growing'){
        const detail='До сбора около '+Math.ceil((1-o.progress)*growTime(s,o))+' с.';
        return o.tended?idle(detail):info('Прополоть','tend',detail+' Уход даст ещё одну единицу урожая.');
      }
      return info('Собрать','harvest','Урожай созрел. В амбар поступит '+yieldSize(s,o)+' шт.',1.25);
    }
    if(type==='cow'||type==='chicken'){
      const cow=type==='cow';
      if(o.stage==='hungry'){
        const food=s.stock.wheat?'wheat':s.stock.carrot?'carrot':null;
        return food?info('Покормить','feed',goods[food]+' × 1',1,food):idle('Нужна пшеница или морковь.');
      }
      if(o.stage==='fed')return idle('Животное сыто. До сбора около '+Math.ceil((1-o.progress)*growTime(s,o))+' с.');
      return info(cow?'Подоить':'Собрать яйца','animal',cow?'Получить молоко.':'Забрать яйца из гнезда.',1.4);
    }
    if(type==='tree'||type==='rock'){
      if(o.stage==='empty')return idle('Восстановится через '+Math.ceil((1-o.progress)*growTime(s,o))+' с.');
      return info(type==='tree'?'Нарубить':'Добыть','gather','Материал для строительства и продажи.',2);
    }
    if(type==='market'){
      if(enough(s,s.order.need))return info('Сдать заказ','order',s.order.name+' · '+s.order.reward+' монет.');
      const key=Object.keys(goods).find(k=>s.stock[k]>(s.order.need[k]||0));
      return key?info('Продать','sell',goods[key]+' × 1 · '+prices[key]+' монет.',.7,key):idle('Нет свободных товаров.');
    }
    if(type==='chest')return o.stage==='ready'?info('Открыть','treasure','Ежедневный подарок за рекой.'):idle('Новая находка будет утром.');
    if(type==='house')return s.dayTime>=dayLength/2?info('До утра','rest','Все культуры продолжат расти.',1.4):
      idle('Во второй половине дня здесь можно отдохнуть до утра.');
    if(['mill','bakery','dairy'].includes(type)){
      const active=s.production.find(p=>p.building===type);
      if(active)return idle(goods[active.key]+' · '+Math.ceil(active.remaining)+' с.');
      const options=Object.keys(recipes).filter(k=>recipes[k].building===type&&enough(s,recipes[k].need));
      const key=options.find(k=>s.order.need[k]>s.stock[k])||options[0];
      return key?info('Изготовить','craft',recipes[key].title+' · '+recipes[key].seconds+' с.',.9,key):idle('Соберите ингредиенты по рецепту.');
    }
    const item=shop(s).find(t=>t.id===(o.build||type));
    if(!item||item.level>=item.max)return idle('Все улучшения готовы.');
    const {coins,wood,stone}=item.cost;
    return info(type==='site'||type==='plotSite'?'Построить':'Улучшить',item.available?'build':'',
      coins+' монет · дерево × '+wood+' · камень × '+stone,2,item.id);
  }
  const verbs={walk:'Идёт',dig:'Вскапывает землю',sow:'Сеет',water:'Поливает',tend:'Пропалывает',
    harvest:'Собирает урожай',feed:'Кормит',animal:'Забирает продукты',gather:'Добывает материалы',
    order:'Отправляет заказ',sell:'Продаёт',treasure:'Открывает сундук',rest:'Отдыхает до утра',
    craft:'Запускает производство',build:'Строит'};
  const favorite={plot:'farmer',cow:'rancher',chicken:'rancher',tree:'maker',rock:'maker'};
  function assign(s,h,x,y,automatic=false){
    if(!inside(x,y)||s.status!=='playing')return false;
    const obj=at(s,x,y),info=describe(s,obj,h.id);
    if(!info.available)return automatic?false:say(s,info.detail,false);
    if(!obj&&h.task?.code==='walk'&&h.target.x===x&&h.target.y===y)return true;
    const path=route(s,h,x,y,obj);
    if(!path)return automatic?false:say(s,'К воде можно подойти по мосту.',false);
    const {code,key,seconds}=info;
    if(h.target?.id&&h.target.id===obj?.id&&h.task.code===code&&h.task.key===key)return true;
    reset(h,0);h.path=path;
    h.target={x:obj?.x??x,y:obj?.y??y,id:obj?.id??null};
    h.task={code,key,automatic,seconds:seconds*(favorite[obj?.type]===h.job ? .65 : 1)};
    if(code==='build')h.task.expected=s.buildings[key];
    if(code==='order')h.task.expected=s.delivered;
    h.moving=path.length>0;h.working=!h.moving&&!!obj;
    h.action=h.moving?(obj?'Идёт · '+info.title:'Идёт'):verbs[code];
    if(!automatic)s.message=h.name+' · '+info.action;
    return true;
  }
  function command(s,x,y,id=s.selected){
    if(!Number.isInteger(id)||!s.heroes[id]||!Number.isFinite(x)||!Number.isFinite(y))return false;
    return assign(s,s.heroes[id],Math.round(x),Math.round(y));
  }
  const yieldSize=(s,o)=>crops[o.crop].yield+Number(!!o.tended)+Number(s.buildings.well===3)+Number(s.eco?.fertile>0);
  function growTime(s,o){
    if(o.type==='plot')return crops[o.crop].grow*(1-.18*(s.buildings.well-1));
    if(o.type==='tree'||o.type==='rock')return 22;
    return (o.type==='cow'?19:14)*(1-.18*(s.buildings.barn-1));
  }
  // No autonomous spending during offline time. Only work already paid for,
  // plants, animals, wild resources and the day clock can progress here.
  function grow(s,dt,offline=false){
    E?.advance(s,dt,offline);
    s.time+=dt;s.dayTime+=dt;
    if(s.dayTime>=dayLength-1e-8){
      const days=Math.floor((s.dayTime+1e-8)/dayLength);
      s.day+=days;s.dayTime=Math.max(0,s.dayTime-days*dayLength);
      find(s,'chest').stage='ready';
    }
    for(const o of s.objects){
      if(o.stage!=='growing'&&o.stage!=='fed'&&(o.stage!=='empty'||o.type==='chest'))continue;
      o.progress=Math.min(1,o.progress+dt/growTime(s,o));
      if(o.progress>=1-1e-8){
        o.stage=o.type==='plot'?'ripe':'ready';o.progress=1;
      }
    }
    for(const p of s.production){
      p.remaining-=dt*(E?.pace(s)??1);
      if(p.remaining<=1e-8){
        s.stock[p.key]++;earn(s,10);effect(s,find(s,p.building),'product','+1 '+goods[p.key]);
      }
    }
    s.production=s.production.filter(p=>p.remaining>1e-8);
  }
  function gift(s){
    s.stock.wheat+=2;s.stock.milk++;s.coins+=15;
    for(const o of s.objects.filter(o=>o.type==='plot'&&o.stage==='seed').slice(0,2)){
      o.stage='growing';o.progress=0;
    }
    effect(s,find(s,'house'),'gift','Подарок соседа');
    return say(s,'Сосед помог с поливом и оставил продукты и 15 монет.');
  }
  function work(s,h,o){
    const {code,key}=h.task;
    // Re-check at arrival. Another worker, a visitor or the market may have
    // changed the target or consumed the resources during the trip.
    const plan=describe(s,o,h.id);
    if(plan.code!==code)return false;
    let reward=3,text=plan.action;
    const take=(k,n)=>{s.stock[k]+=n;text='+'+n+' '+goods[k];reward=8;};
    switch(code){
      case 'dig':o.stage='tilled';text='Земля готова';break;
      case 'sow':Object.assign(o,{stage:'seed',crop:key,progress:0,tended:false});text=goods[key];break;
      case 'water':o.stage='growing';text='Полито';break;
      case 'tend':o.tended=true;o.progress=Math.min(.99,o.progress+.18);text='Урожай +1';break;
      case 'harvest':
        take(o.crop,yieldSize(s,o));o.stage='tilled';o.progress=0;o.tended=false;break;
      case 'feed':
        if(!s.stock[key])return false;
        s.stock[key]--;o.stage='fed';o.progress=0;text='Сыто';break;
      case 'animal':
        take(o.type==='cow'?'milk':'egg',2+Number(s.buildings.barn===3));
        o.stage='hungry';o.progress=0;break;
      case 'gather':
        take(o.type==='tree'?'wood':'stone',1+s.buildings.workshop);
        o.stage='empty';o.progress=0;break;
      case 'order':return h.task.expected===s.delivered&&order(s);
      case 'sell':return key===plan.key&&sell(s,key);
      case 'craft':return craft(s,key);
      case 'build':return h.task.expected===s.buildings[key]&&buy(s,key,o);
      case 'rest':grow(s,dayLength-s.dayTime,true);text='Доброе утро';reward=0;break;
      case 'treasure':s.coins+=25;s.stock.wheat+=2;o.stage='empty';text='+25 монет · +2 пшеницы';reward=12;break;
      default:return false;
    }
    effect(s,o,code,text);earn(s,reward);
    if(!h.task.automatic)s.message=h.name+' · '+text;
    return true;
  }
  function planAuto(s,h){
    const options=[];
    for(const o of s.objects){
      if(favorite[o.type]!==h.job||claim(s,o,h.id))continue;
      const {code,key}=describe(s,o,h.id);
      if(!code)continue;
      // Preserve ingredients due at the fair. Helpers never sell, place an
      // order, build, spend money or begin a recipe without a manual command.
      if(code==='feed'&&s.stock[key]<=(s.order.need[key]||0))continue;
      if(code==='gather'&&s.stock[o.type==='tree'?'wood':'stone']>=20)continue;
      const rank={harvest:8,water:7,feed:4,animal:9,tend:1,dig:3,sow:5,gather:4}[code]||0;
      options.push({o,score:rank*3-distance(h,o)});
    }
    for(const {o} of options.sort((a,b)=>b.score-a.score)){
      if(assign(s,h,o.x,o.y,true))return;
    }
    h.wait=1;
  }
  function act(s,h,dt){
    if(!h.target){
      h.wait=Math.max(0,h.wait-dt);
      if(h.auto&&!h.wait)planAuto(s,h);
      if(!h.target)return;
    }
    while(h.path.length&&dt>0){
      const tile=h.path[0],x=tile.x-h.x,y=tile.y-h.y,d=Math.hypot(x,y);
      h.dx=Math.sign(x);h.dy=Math.sign(y);
      const speed=(s.grid[tile.y][tile.x]==='path'?4.2:3.4)*(E?.pace(s)??1);
      if(d>speed*dt){h.x+=x*speed*dt/d;h.y+=y*speed*dt/d;return;}
      dt-=d/speed;h.x=tile.x;h.y=tile.y;h.path.shift();
    }
    if(h.path.length)return;
    const obj=at(s,h.target.x,h.target.y);
    if(!obj||h.task.code==='walk'){reset(h,3);return;}
    h.dx=Math.sign(Math.min(obj.x+obj.w-1,Math.max(obj.x,h.x))-h.x);
    h.dy=Math.sign(Math.min(obj.y+obj.h-1,Math.max(obj.y,h.y))-h.y);
    h.moving=false;h.working=true;h.action=verbs[h.task.code];
    h.progress=Math.min(1,h.progress+Math.max(0,dt)/h.task.seconds);
    if(h.progress>=1-1e-8){
      const auto=h.task.automatic;
      if(!work(s,h,obj)&&!auto)s.message='Задание изменилось. Выберите действие ещё раз.';
      reset(h,auto ? .45 : 2);
    }
  }
  function update(s,seconds){
    if(s.status!=='playing'||!Number.isFinite(seconds)||seconds<=0)return [];
    const fresh=[];
    for(let dt=Math.min(dayLength,seconds);dt>1e-8&&s.status==='playing';){
      const step=Math.min(.1,dt);dt-=step;
      s.fx=s.fx.filter(e=>(e.age+=step)<e.duration);
      const count=s.fx.length;
      grow(s,step);
      for(const h of s.heroes)if(s.status==='playing')act(s,h,step);
      fresh.push(...s.fx.slice(count));
    }
    if(seconds>dayLength&&s.status==='playing')grow(s,seconds-dayLength);
    s.savedAt=Date.now();
    return fresh;
  }
  // Regenerate the map and all display strings. Saves only contribute
  // validated amounts, object states and destinations, never executable plans.
  function restore(data,now=Date.now()){
    const check=ok=>{if(!ok)throw Error('Повреждённое сохранение');};
    const number=(v,max=1e12)=>{check(Number.isFinite(v)&&v>=0&&v<=max);return v;};
    const integer=(v,max=1e12)=>{check(Number.isSafeInteger(v));return number(v,max);};
    try{
      const s=create();
      check(data.version===1&&Array.isArray(data.objects)&&data.objects.length===s.objects.length);
      check(Array.isArray(data.heroes)&&data.heroes.length===3&&Array.isArray(data.production)&&data.production.length<=(E?8:3));
      check(['playing','won'].includes(data.status)&&Number.isSafeInteger(now));
      s.selected=integer(data.selected,2);s.level=integer(data.level,20);check(s.level>0);
      s.nextXP=50+18*(s.level-1);s.xp=integer(data.xp,s.nextXP);
      s.delivered=integer(data.delivered);s.goal=integer(data.goal);
      check(s.goal%5===0&&s.goal>0&&s.delivered<=s.goal&&s.delivered>=s.goal-5&&(s.goal===s.delivered)===(data.status==='won'));
      s.order=orderAt(s.delivered);
      check(own(crops,data.crop)&&crops[data.crop].level<=s.level);s.crop=data.crop;
      s.coins=integer(data.coins);s.time=number(data.time);s.day=integer(data.day);s.dayTime=number(data.dayTime,dayLength);
      if(E)s.eco=E.restore(data.eco,check);
      for(const k of Object.keys(goods))s.stock[k]=E&&data.eco===undefined&&own(E.goods,k)&&data.stock[k]===undefined?0:integer(data.stock[k]);
      for(const k of Object.keys(upgrades)){
        s.buildings[k]=integer(data.buildings[k],upgrades[k][1]);
        if(['well','workshop','barn'].includes(k))check(s.buildings[k]>=1);
      }
      let plots=0;
      for(const [i,o] of s.objects.entries()){
        const saved=data.objects[i];
        check(saved.id===o.id);
        if(o.type==='plotSite'&&saved.type==='plot'){o.type='plot';o.level=1;plots++;}
        if(o.type==='site'&&s.buildings[o.build]){o.type=o.build;o.level=1;}
        check(o.type===saved.type);
        if(['well','workshop','barn'].includes(o.type))o.level=s.buildings[o.type];
        const stages=o.type==='plot'?['wild','tilled','seed','growing','ripe']:
          ['cow','chicken'].includes(o.type)?['hungry','fed','ready']:
          ['tree','rock','chest'].includes(o.type)?['ready','empty']:['ready'];
        check(stages.includes(saved.stage));
        o.stage=saved.stage;o.progress=number(saved.progress,1);
        if(o.type==='plot'){
          check(own(crops,saved.crop));o.crop=saved.crop;o.tended=saved.tended===true;
        }
      }
      check(plots===s.buildings.plot);
      for(const saved of data.production){
        const k=saved.key;check(own(recipes,k));
        const {building,seconds}=recipes[k];
        check(hasBuilding(s,building)&&!s.production.some(p=>p.building===building));
        check(saved.seconds>0&&saved.remaining>0);
        s.production.push({key:k,building,seconds:number(saved.seconds,seconds),remaining:number(saved.remaining,saved.seconds)});
      }
      const since=integer(data.savedAt,Number.MAX_SAFE_INTEGER);
      const elapsed=Math.max(0,Math.floor((now-since)/1000));
      const count=stage=>s.objects.filter(o=>o.stage===stage&&(stage==='ripe'||o.type==='cow'||o.type==='chicken')).length;
      const fruit=count('ripe'),animal=count('ready');
      grow(s,elapsed,true);s.savedAt=now;s.fx=[];
      s.offline={seconds:elapsed,ripe:count('ripe')-fruit,ready:count('ready')-animal};
      for(const [i,h] of s.heroes.entries()){
        const saved=data.heroes[i];
        check(saved.id===i&&typeof saved.auto==='boolean');
        h.x=number(saved.x,size-1);h.y=number(saved.y,size-1);
        check(passable(s,Math.round(h.x),Math.round(h.y)));
        h.dx=Math.sign(Number(saved.dx)||0);h.dy=Math.sign(Number(saved.dy)||0);
        h.auto=saved.auto;h.wait=number(saved.wait,4);
        const target=saved.target;
        if(!target)continue;
        check(inside(target.x,target.y));
        const assigned=assign(s,h,target.x,target.y,saved.task?.automatic===true);
        if(!assigned||h.task.code!==saved.task?.code||h.task.expected!==saved.task?.expected){reset(h);continue;}
        if(h.task.code==='sow'&&own(crops,saved.task.key)&&crops[saved.task.key].level<=s.level)h.task.key=saved.task.key;
        if(h.working)h.progress=number(saved.progress,1);
      }
      s.status=data.status;s.message='';
      return s;
    }catch{return null;}
  }
  function construct(s,k){
    if(!E?.build(s,k))return false;
    earn(s,20);return true;
  }
  return {create,restore,construct,at,goods,jobs,crops,recipes,prices,size,passable,shop,buy,craft,sell,order,
    choose,select,auto:automatic,continue:continueRun,describe,command,update,gift};
})();
