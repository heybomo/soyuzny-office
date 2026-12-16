// The newsroom runs continuously on the Moscow clock. All dialogue is fictional.
window.OfficeDemo=(()=>{
  'use strict';
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hourCycle:'h23',
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  function moscow(now=Date.now()){
    const data={};
    for(const {type,value} of formatter.formatToParts(now))if(type!=='literal')data[type]=+value;
    return Date.UTC(data.year,data.month-1,data.day,data.hour,data.minute,data.second)/60000;
  }
  const clock=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(n=>String(n).padStart(2,'0')).join(':');
  // Recent newsroom medians. Ten minutes on air and the preparation beats are simulated.
  const editions=[{air:780,rows:17,start:600},{air:900,rows:15,start:790},{air:1140,rows:36,start:960}];
  const schedule=[
    [600,'Планёрка','Сверяют темы и распределяют съёмки'],
    [645,'Подготовка площадки','В студии собирают выгородку для утренней записи'],
    [660,'Утренняя программа','11:00–12:00 · Запись в студии'],
    [758,'К первому выпуску','Дописать подводки и проверить титры'],
    [770,'Камеры на позиции','Студия · расстановка и проба планов'],
    [780,'Новости в 13:00','17 строк в эфирной вёрстке'],
    [795,'Перед записью','В студии выкатывают выгородку и проверяют свет'],
    [810,'Дневная программа','13:30–14:30 · Запись в студии'],
    [882,'Перед вторым эфиром','Обновить цифры и принять монтаж'],
    [900,'Новости в 15:00','15 строк. Дежурная группа в студии'],
    [925,'Обед до 16:00','Кухня, кофе и разговоры'],
    [960,'Вечерняя вёрстка','Самый большой выпуск за день'],
    [975,'Подготовка студии','Выкатывают выгородку и ставят камеры'],
    [990,'Вечерняя программа','16:30–17:30 · Запись в студии'],
    [1125,'До эфира 15 минут','Аппаратная принимает сюжеты'],
    [1140,'Новости в 19:00','36 строк в эфирной вёрстке'],
    [1170,'Офисная вечеринка','Дискотека, бар и настольные игры'],
    [1335,'Танцпол','Диджей, покер на фишки и танцы'],
    [60,'Ночное кабаре','Два приглашённых артиста на сцене'],
    [180,'Ночная программа','Вечеринка продолжается до пяти утра'],
    [290,'Возвращаем мебель','Убирают свет и возвращают столы на места'],
    [330,'После вечеринки','Город просыпается, редакция отдыхает'],
    [435,'Рассвет','Город и редакция просыпаются']
  ];
  const night=m=>m>=1170||m<300;
  const showtime=m=>(m>=1320||m<300)&&m%60<15;
  function stage(m){
    if(night(m))return showtime(m)?['party','Ночное кабаре','Сценический номер · танцы и игры на этаже']:
      ['party',m<300?'Ночь в редакции':'После смены','Дискотека · бар · настолки · покер на фишки'];
    if(m<420)return ['sleep','Редакция спит','Утренняя планёрка в 10:00'];
    if(m<600)return ['morning','Доброе утро','Кофе и сбор команды к 10:00'];
    if(m>=1150)return ['after','Итоги дня','В архив уходят три выпуска'];
    if(m>=910&&m<960)return ['lunch','Обеденный перерыв','В 16:00 собираем вечерний выпуск'];
    const ed=editions.find(e=>m<e.air+10);
    if(m>=ed.air)return ['live','В эфире · '+clock(ed.air),ed.air===900?'Дежурная группа в студии. У остальных обед':'Режиссёр ведёт выпуск',ed];
    if(m>=ed.air-25)return ['rush','До эфира '+(ed.air-Math.floor(m))+' мин',m>=ed.air-5?'Тишина в студии. Пошёл отсчёт!':'Финальная проверка звука и титров',ed];
    if(m<615)return ['plan','Планёрка','Редакция распределяет темы',ed];
    if(m<800&&m>=790)return ['after','Разбор выпуска','Обновляем вёрстку к 15:00',ed];
    return ['work','Готовим выпуск в '+clock(ed.air),m<ed.air-75?'Съёмки, тексты и работа с архивом':'Монтаж, графика и согласование',ed];
  }
  const stages={
    sleep:['Хр-р-р…','Сюжет… принят…','Ещё пять минут…'],
    morning:['Кто первый к кофемашине?','Утреннюю сводку уже видели?','Доброе утро! Чей капучино?','Утро началось с кота.','Десять минут на кофе?','Привет! Как дорога?'],
    lunch:['Сегодня борщ или драники?','Кто последний за кофе?','После обеда сверим синхроны.','Вилки в верхнем ящике!','В 16:00 снова за монтаж.','Оставьте суп дежурным!','Сначала обед, потом правки.','Кот, это мой бутерброд.','Беру чай. Кому ещё?','Кто забыл контейнер?'],
    drink:['За три выпуска без накладок!','Чокнемся за монтаж!','Мне сидра, пожалуйста.','Кто откроет игристое?','За тех, кто сводил звук!','Поднимем бокалы за смену!','За команду!','Чей лимонад?'],
    dance:['Диджей, ставь отбивку!','Ноги в ритме таймкода!','Кто заказывал дискотеку?','Танцуем до конца титров!','Громче, это наш трек!','А теперь хоровод!'],
    play:['У тебя ещё два хода!','Реванш в Шнарды?','Лови бонус!','У меня зубр быстрее.','Чей ход? Я за белых!','Геймпад передай!','А кто опять выбрал медведя?','Кто в «Контур»?'],
    cards:['А я пас!','Сдавай по пять.','Показываем карты!','Хорошо блефуешь.','В этот раз я раздаю.','Играем на фишки, без денег.'],
    board:['Кто забрал все синие фишки?','Бросай кубик!','Теперь мой ход.','Двигаю фишку.','Ход конём!','Одну партию и на танцпол.','Передай мне правила.'],
    stroll:['Какой вид с нашего этажа!','Пройдёмся до окна?','Пошли смотреть выступление!','Покажу, где прячется кот.','Слышишь? Нашу песню включили!','Идём за лимонадом?'],
    dj:['На танцпол, редакция!','Сейчас будет ремикс заставки.','Трек для ночной смены!','Кто заказывал диско?'],
    cabaret:['Добрый вечер, двадцать четвёртый!','Следующий номер с веерами!','Ваши аплодисменты!']
  };
  const intense=['editor','reporter','producer','studio','montage','design','tech','social','archive'];
  const randomInt=n=>Math.floor(Math.random()*n);
  const title={work:'За работой',talk:'Совещается',walk:'В пути',eat:'Обедает',live:'Ведёт эфир',dance:'Танцует',play:'Играет',drink:'Поднимает тост',sleep:'Спит',podcast:'Слушает в наушниках',speaking:'Говорит в микрофон'};
  Object.assign(title,{board:'Играет в настольную игру',cards:'Играет в покер на фишки',dj:'Играет диджейский сет',
    stroll:'Гуляет по этажу',play:'Играет на приставке',cabaret:'Выступает в кабаре'});
  const region={drink:[2,12],play:[13,4],dance:[7,8],eat:[2,12],sleep:[8,10],cards:[13,12],board:[10,12],dj:[12,2]};
  const performers=['Луна','Феликс'].map((name,i)=>({
    name,id:'show'+i,team:'artist',role:i?'Артист кабаре':'Артистка кабаре',dept:'Приглашённые артисты · вымышленные персонажи',
    x:i?2.45:1.35,y:i?1.35:2.45,dx:1,dy:1,activity:'cabaret',moving:false,until:0
  }));
  // Count from the start of the evening, so neither the DJ nor the tables reset at midnight.
  function nightlife(i,day,m){
    const evening=day-(m<300?1:0),elapsed=(m+270)%1440;
    const seat=(i*17+evening*5+Math.floor(elapsed/25)*7)%59;
    return seat===0?'dj':seat<=18?'dance':seat<=29?'drink':seat<=35?'cards':seat<=40?'board':seat<=45?'play':'stroll'
  }
  // The props and small talk change every five minutes. Nothing is scored.
  function handName(cards){
    const ranks=cards.map(n=>n%13+2).sort((a,b)=>b-a);
    const sameSuit=cards.every(n=>Math.floor(n/13)===Math.floor(cards[0]/13));
    const groups=[...new Set(ranks)].map(r=>[ranks.filter(v=>v===r).length,r])
      .sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
    const high=ranks.join()==='14,5,4,3,2'?5:ranks[0];
    const straight=groups.length===5&&(high===5||high-ranks[4]===4);
    const a=groups[0][0],b=groups[1][0];
    const kind=straight&&sameSuit?8:a===4?7:a===3&&b===2?6:sameSuit?5:straight?4:a===3?3:b===2?2:a===2?1:0;
    return ['старшая карта','пара','две пары','тройка','стрит','флеш','фулл-хаус','каре','стрит-флеш'][kind]
  }
  function tables(staff,day,m){
    const cards=staff.filter(p=>p.pastime==='cards'),board=staff.filter(p=>p.pastime==='board');
    const elapsed=(m+270)%1440;
    let seed=((day-(m<300?1:0))*288+Math.floor(elapsed/5))>>>0;
    const pick=n=>Math.floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
    const deck=Array.from({length:52},(_,i)=>i);
    for(const p of cards){
      p.hand=handName(Array.from({length:5},()=>deck.splice(pick(deck.length),1)[0]));
      p.tableLabel='Покер · '+p.hand
    }
    for(const p of board){
      p.die=1+pick(6);
      p.tableLabel='Настолка · бросок '+p.die
    }
  }
  // The two voices of a hand-off come from the desks actually involved.
  const exchanges={
    work:[
      ['editor','Нужен общий план площади.','archive','Сейчас дам ссылку и таймкод.'],
      ['reporter','Интервью записали, грузим.','montage','Синхрон бери со второй камеры.'],
      ['design','На карте оставляем оба города?','editor','Да, и подпиши расстояние.'],
      ['producer','Выезд на четыре подтвердили?','admin','Машина у входа в 15:50.'],
      ['tech','Проверяем обратную связь.','reporter','Слышу аппаратную хорошо.'],
      ['finance','Кто прислал смету на съёмку?','producer','Я. Договор во вложении.']
    ],
    rush:[
      ['montage','Финал сюжета на сервере!','studio','Забрал! Ставлю на проверку.'],
      ['editor','Хвост длиннее на восемь секунд!','montage','Сокращаю второй план.'],
      ['studio','До старта один прогон!','tech','Оба канала звука в норме.'],
      ['editor','У героя должность поменялась!','design','Обновляю плашку сейчас.'],
      ['reporter','Можно в прямой? Мы готовы.','producer','Ждите отмашку режиссёра!'],
      ['producer','Вторая камера, дайте крупный!','studio','Вижу. Оставляю этот план.']
    ],
    live:[
      ['studio','Следующий сюжет на старте?','montage','Готов. Вход с первой секунды.'],
      ['editor','Порядок сюжетов не меняли?','studio','Идём по последней вёрстке.'],
      ['studio','Студия, проверьте возврат.','tech','Сигнал чистый. Работаем.']
    ]
  };
  function create(roster,{free,walk,path:route,project,prepare,seats=[]},start){
    const tiles=[];
    // Both sides of the studio entrance are for through traffic only.
    const entry=window.OfficeRooms?.rooms.find(r=>r.id==='studio').doors[0];
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      if(entry&&((x===entry[0]&&y===entry[1])||(x===entry[2]&&y===entry[3])))continue;
      tiles.push({x,y,key:y*16+x});
    }
    const staff=roster.map((p,i)=>({
      ...p,i,id:'demo'+i,x:0,y:0,dx:i%2?1:-1,dy:1,route:[],moving:false,working:true,until:0,
      news:intense.includes(p.team),onDuty:OfficeJobs.onDuty({...p,i}),response:0,
      screenKind:p.team==='montage'?'cut':p.team==='design'?'design':'text',
      seat:null,lastTyped:-1
    }));
    // Cut and graphics suites have permanent users. A guest operator can
    // borrow a station during a shoot, but the owner gets it back on return.
    const owners=new Map();
    for(const p of staff){
      if(p.screenKind==='text')continue;
      const desk=seats.find(s=>!owners.has(s)&&s.screenKind===p.screenKind)||
        seats.find(s=>!owners.has(s)&&!s.screenKind);
      if(desk)owners.set(desk,p)
    }
    const deskCells=new Set(seats.map(q=>q.y*16+q.x)),reassigned=new Set();
    const fixedCells=new Set(seats.filter(q=>!q.bank).map(q=>q.y*16+q.x));
    let blocked=deskCells,aisles=null,playerSeat=null;
    const path=(p,q,radius=0,venue=null)=>route(p,q,radius,venue,blocked);
    const podcast=OfficePodcast.create(staff,{walk,path});
    const onSet=p=>OfficePodcast.inSet(Math.round(p.x),Math.round(p.y),podcast.scene?.venue);
    const anchor=staff.find(p=>p.team==='reporter');
    anchor.onDuty=true;
    const director=staff.find(p=>/Главный режисс[ёе]р/i.test(p.role))||anchor;
    anchor.onCamera=true;
    // Keep an empty sightline from the cameras to the standing newsreader.
    const marks=new Map([[anchor,[2,2]]]);
    staff.filter(p=>p.onDuty&&p.team==='studio').slice(0,2).forEach((p,i)=>{
      marks.set(p,i?[5,4]:[4,5]);
    });
    const newsTime=()=>phase==='rush'||phase==='live';
    const slots=new Map(),near=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
    let absolute=moscow(),speed=1,now=0,lastSync=-1,phase='',day=0,m=0,edition,headline,sub,chatAt=0;
    let reply=null,turn=0,previousLine=null,lastCue=0,acts=[],lastMinute=-1;
    let incident=null,responders=[];
    const countdown=()=>phase==='rush'&&edition.air-m===1
      ?Math.ceil((day*1440+edition.air-absolute)*60-1e-6):0;
    const activity=p=>{
      if(p.response)return 'work';
      if(p.team==='artist')return 'cabaret';
      if(phase==='sleep'||phase==='morning'&&m<425+p.i*2.35)return 'sleep';
      if(phase==='lunch'||m>=900&&m<910&&!p.onDuty)return 'eat';
      if(phase==='party')return p.pastime;
      if(phase==='live'&&p.onDuty)return 'live';
      if(phase==='morning')return 'talk';
      return 'work';
    };
    function destination(p){
      if(p.response)return [incident.x,incident.y];
      const what=activity(p);
      if(what==='sleep')return [[2,13],[12,14],[7,10],[13,5]][p.i%4];
      if(what==='eat')return [[13,11],[14,14],[7,12],[2,13]][p.i%4];
      if(what==='stroll')return [[4,4],[12,7],[7,2],[8,14],[2,8]][(p.i+Math.floor(now/11))%5];
      if(region[what])return region[what];
      if(phase==='morning')return p.i%2?[2,12]:[7,9];
      if(newsTime()&&marks.has(p))return marks.get(p);
      return p.job.place
    }
    // Stagger desk handovers. A reservation belongs to its next user from
    // departure until the end of their shift, including the walk to the PC.
    function rotateDesks(reset){
      reassigned.clear();
      if(!seats.length)return;
      if(phase==='party'&&playerSeat?.bank)playerSeat=null;
      const flex=seats.length-owners.size-(playerSeat?1:0);
      const shift=Math.min(16,Math.max(6,flex*4));
      const open=new Set();
      for(const s of seats){
        if(m<600||m>=1170||m>=900&&m<960)continue;
        if(s!==playerSeat&&free(s.x,s.y)&&!onSet(s))open.add(s)
      }
      function available(p){
        if(p.post||p.response||p.pastime)return false;
        if(p.onCamera&&edition&&edition.air-m<=40)return false;
        if(newsTime()&&(p.onDuty||p.news||p===director)){
          return p.screenKind!=='text'||['editor','reporter','social'].includes(p.team)
        }
        return true
      }
      const claims=new Map([...owners].filter(([s,p])=>open.has(s)&&available(p)));
      const assigned=new Set(claims.values());
      for(const p of staff){
        if(reset)p.lastTyped=-1;
        if(!p.seat)continue;
        const owner=claims.get(p.seat);
        const keep=owner===p||(!owner&&!assigned.has(p)&&m<p.seatUntil);
        if(!reset&&keep&&open.has(p.seat)&&available(p)){
          open.delete(p.seat);continue
        }
        if(p.activity==='typing')p.activity='work';
        p.seat=null;p.leavingDesk=!reset;reassigned.add(p)
      }
      if(!open.size)return;
      // Keep at least one writer and one correspondent working on text.
      // The remaining places rotate through all departments, longest wait first.
      const rank=p=>(p.i+day*11+m*3)%staff.length;
      const waiting=staff.filter(p=>!p.seat&&!assigned.has(p)&&(reset||!reassigned.has(p))&&available(p))
        .sort((a,b)=>Number(a.screenKind==='text')-Number(b.screenKind==='text')||a.lastTyped-b.lastTyped||rank(a)-rank(b));
      const writers=flex>2?
        ['reporter','editor'].filter(team=>!staff.some(p=>p.seat&&p.team===team)):[];
      for(const [i,s] of seats.entries()){
        if(!open.has(s))continue;
        if(!reset&&staff.some(p=>Math.round(p.x)===s.x&&Math.round(p.y)===s.y))continue;
        let p=claims.get(s);
        if(!p){
          if(!waiting.length)continue;
          const preferred=waiting.findIndex(q=>q.screenKind!=='text'||writers.includes(q.team));
          [p]=waiting.splice(Math.max(0,preferred),1);
          if(writers.includes(p.team))writers.splice(writers.indexOf(p.team),1)
        }
        p.seat=s;p.seatUntil=m+shift-(reset||m===600||m===960?Math.floor(i*shift*.65/seats.length):0);
        p.typedSince=null;p.leavingDesk=false;reassigned.add(p)
      }
    }
    // Keep the seat out of the rotation while the player walks over or works.
    // The former occupant follows a normal route from the desk into the aisle.
    function reserveForPlayer(seat){
      if(seat!==null&&(!seats.includes(seat)||!free(seat.x,seat.y)||seat.bank&&phase==='party'))return false;
      if(seat===playerSeat)return true;
      playerSeat=seat;
      rotateDesks(false);
      if(reassigned.size)moveCrew(false);
      return true
    }
    // Reserve separate walkable cells. Prefer the area of a department, while keeping
    // adjacent silhouettes readable in the isometric projection.
    function reserve(p,[x,y],loose=false){
      let best=Infinity,cell;
      const news=newsTime(),mark=news&&marks.get(p);
      for(const q of tiles){
        if(slots.has(q.key)||!free(q.x,q.y))continue;
        if(news&&q.x<=5&&q.y<=5){
          if(mark&&q.x===mark[0]&&q.y===mark[1]){cell=q;break}
          continue
        }
        if(phase==='party'&&q.x<=3&&q.y<=3)continue;
        if(phase==='party'&&q.x===12&&q.y===2&&p.pastime!=='dj')continue;
        if(p.post){
          if(q.x===p.post[0]&&q.y===p.post[1]){cell=q;break}
          continue
        }
        if(p.seat){
          if(q.x===p.seat.x&&q.y===p.seat.y){cell=q;break}
          continue
        }
        if(blocked.has(q.key)||aisles&&!aisles.has(q.key))continue;
        if(podcast.scene&&onSet(q))continue;
        if(incident&&q.x===incident.x&&q.y===incident.y)continue;
        if(p.response){
          // Approach from opposite sides on screen, without standing on the effect.
          const dx=q.x-x,dy=q.y-y,side=(dx-dy)*(p.response===1?-1:1);
          const across=window.OfficeRooms&&!OfficeRooms.sameRoom(x,y,q.x,q.y);
          const score=Math.hypot(dx,dy)+(side<=0?1.7:0)+near(p,q)*.03+(across?1.8:0);
          if(score<best){best=score;cell=q}
          continue
        }
        if(p.returnCell===q){cell=q;break}
        const crowd=(slots.has(q.key-17)&&q.x>0?1:0)+(slots.has(q.key+17)&&q.x<15?1:0);
        const partition=window.OfficeRooms&&!OfficeRooms.sameRoom(x,y,q.x,q.y)?5:0;
        const score=partition+Math.hypot(q.x-x,q.y-y)+crowd*1.35+Math.random()*(loose?3.5:1.6);
        if(p.pastime==='dj'&&q.x===12&&q.y===2){cell=q;break}
        if(score<best){best=score;cell=q}
      }
      if(p.cell)slots.delete(p.cell.key);
      slots.set(cell.key,p);p.cell=cell;return cell
    }
    function wait(p){
      if(phase==='party'&&p.pastime==='stroll')return 2+Math.random()*5;
      const rush=phase==='rush'&&p.news,active=phase==='party'||phase==='lunch';
      return (rush?1.1:active?5:p.news?7:10)+Math.random()*(rush?3:active?12:19)
    }
    function locate(initial){
      slots.clear();
      // Sleeping staff keep their beds through midnight and the staggered wake-up.
      for(const p of staff){
        if(!initial&&p.cell&&((p.response&&free(p.cell.x,p.cell.y))||(p.activity==='sleep'&&activity(p)==='sleep')||
            (p.post&&p.cell.x===p.post[0]&&p.cell.y===p.post[1])||
            (p.seat&&p.cell.x===p.seat.x&&p.cell.y===p.seat.y))){
          slots.set(p.cell.key,p);
          p.until=0
        }else p.cell=null
      }
      for(const p of [anchor,...staff.filter(p=>p!==anchor)]){
        if(p.cell)continue;
        const q=reserve(p,destination(p));
        p.route=[];p.pending=null;p.until=0;p.next=now+Math.random()*wait(p);
        if(initial){p.x=q.x;p.y=q.y}
        else {p.pending=q;p.next=reassigned.has(p)?now:now+Math.random()*(phase==='rush'?1.5:4)/Math.max(1,speed/120)}
      }
    }
    // Only the production crew and people in their way change places at call time.
    function moveCrew(setChanged){
      const shift=staff.filter(p=>reassigned.has(p)||setChanged&&(p.wasOnSet||podcast.crew.includes(p)||!free(p.cell.x,p.cell.y)||
        p.route.some(t=>!free(t.x,t.y))||podcast.scene&&
        (onSet(p)||onSet(p.cell)||p.route.some(onSet))));
      for(const p of shift){slots.delete(p.cell.key);p.cell=null}
      for(const p of shift){
        p.pending=reserve(p,destination(p));p.route=[];p.next=now;p.friend=null
      }
    }
    function dispatch(p){
      if(p.pending){
        p.route=path(p,p.pending,0,p.post?null:podcast.scene?.venue);p.pending=null;
      }else{
        const type=activity(p);
        if(p.seat||p.post||p.response||['sleep','live','dj','cards','board','play'].includes(type)||newsTime()&&marks.has(p))return;
        const visit=type==='work'&&p.job.teamMate&&Math.random()<(p.news ? .48 : .29);
        const other=visit?staff.filter(q=>q!==p&&!q.post&&!q.response&&q.team===p.job.teamMate&&!q.moving&&activity(q)==='work'):[];
        const peer=other[randomInt(other.length)];
        const target=peer?[peer.x,peer.y]:destination(p);
        const dest=reserve(p,target,!peer&&type!=='work');
        p.route=path(p,dest,0,podcast.scene?.venue);p.friend=peer;
      }
    }
    function line(p){
      if(p.response)return incident.lines[p.response-1];
      if(p.post||p.team==='guest'||p.team==='presenter')return podcast.line(p)||'Спасибо за встречу!';
      const act=activity(p);
      if(p===anchor&&phase==='live'){
        const cue=['В эфире новости. Здравствуйте!','Сначала о главном.','На связи наш корреспондент.','Продолжаем выпуск.','Спасибо, что были с нами!'];
        return cue[Math.min(4,Math.floor((m-edition.air)/2))];
      }
      if(act==='cards'&&p.hand&&Math.random()<.5)return 'У меня '+p.hand+'!';
      if(act==='board'&&Math.random()<.5)return 'Выпало '+p.die+'! Передаю кубик.';
      const pool=act==='eat'?stages.lunch:stages[act]||stages[phase]||p[phase]||p.work;
      let index=randomInt(pool.length);
      if(pool[index]===p.say)index=(index+1)%pool.length;
      return pool[index]
    }
    function speak(p,text=line(p)){
      p.say=text;p.until=now+(phase==='rush'?3.3:4.7);
      if(p.friend&&!p.seat&&!p.friend.seat&&!p.friend.response&&!p.friend.moving&&near(p,p.friend)<2.6){
        const b=p.friend;
        [p.dx,p.dy]=project(b.x-p.x,b.y-p.y);b.dx=-p.dx;b.dy=-p.dy
      }
    }
    function chatter(){
      const delay=phase==='rush'?1.05:phase==='live'?1.45:2.25;
      chatAt=now+delay;
      if(reply){speak(reply.who,reply.text);reply=null;return}
      const candidates=staff.filter(p=>!p.post&&!p.response&&p.until<=now&&p.activity!=='sleep'&&(!p.moving||phase==='rush'));
      // Prioritise the control room, but let colleagues away from the studio speak too.
      const priority=phase==='rush'?candidates.filter(p=>p.news):phase==='live'?candidates.filter(p=>p.onDuty):[];
      const list=exchanges[phase];
      if(list&&turn++%4===0){
        const lines=list.filter(x=>x!==previousLine);
        const item=lines[randomInt(lines.length)], [first,question,second,answer]=item;
        const pick=team=>candidates.find(p=>p.team===team&&activity(p)!=='eat');
        const a=pick(first),b=pick(second);
        if(a&&b){
          previousLine=item;speak(a,question);reply={who:b,text:answer};chatAt=now+Math.max(1.55,delay);
          return
        }
      }
      const pool=priority.length&&turn%4!==0?priority:candidates;
      if(pool.length)speak(pool[randomInt(pool.length)])
    }
    // Keep broadcast desks, guests, presenters and everyone on the set at
    // their posts. Two nearby colleagues from support walk out and back.
    function respond(){
      const event=window.OfficeEvents?.at(absolute-day*1440,day)??null;
      const changed=event?.id!==incident?.id,signal=changed||event?.stage!==incident?.stage;
      incident=event;
      if(changed){
        const returning=responders;
        for(const p of returning){
          p.response=0;p.until=0;
          p.job=m>=600&&m<1170?OfficeJobs.task(p,m,phase,day):null;
        }
        const cost=p=>near(p,event)+(p.moving?3:0)+(p.until>now?5:0)+(near(p,event)<2?5:0);
        responders=event?staff.filter(p=>!p.news&&!p.onDuty&&!p.post&&!p.seat&&p.look!=='presenter2'&&
          p!==director&&p!==podcast.host&&!podcast.crew.includes(p))
          .sort((a,b)=>cost(a)-cost(b)||a.i-b.i).slice(0,2):[];
        responders.forEach((p,i)=>{p.response=i+1;p.returnCell=p.cell});
        if(reply?.who.response)reply=null;
        const moving=new Set([...responders,...returning]);
        // Keep the effect visible, even when starting a replay mid-incident.
        if(event)for(const p of staff){
          if(!p.post&&p.cell.x===event.x&&p.cell.y===event.y)moving.add(p)
        }
        for(const p of moving){slots.delete(p.cell.key);p.cell=null}
        for(const p of moving){
          p.friend=null;p.pending=null;p.until=0;
          const dest=reserve(p,destination(p));
          if(!p.response)p.returnCell=null;
          p.route=path(p,dest,0,podcast.scene?.venue);p.next=now+wait(p)
        }
      }
      for(const p of responders){
        if(p.job&&p.job.label!==event.detail)p.job={...p.job,label:event.detail};
        if(signal||now>=p.nextCall){
          speak(p);p.nextCall=now+(p.response===1?17:23)
        }
      }
    }
    function setJob(p){
      const scene=podcast.scene;
      if(scene.i===2){
        const tasks={
          studio:['Отбирает архивные находки','Сверяет даты','Следит за порядком показа','Возвращает документы в архив'],
          producer:['Готовит картотеку','Сверяет список находок','Отмечает фрагменты для анонса','Собирает материалы'],
          montage:['Выставляет свет и камеры','Проверяет крупность планов','Снимает ведущего и документы','Передаёт запись на монтаж']
        };
        const index=['setup','arrival','recording','wrap'].indexOf(scene.phase);
        const label=tasks[p.team]?.[index];
        if(label)p.job.label=label
      }else if(p.team==='montage'&&scene.phase==='recording'&&scene.i!==3){
        p.job.label=scene.count===1?'Снимает ведущего и гостя':'Снимает ведущего и гостей'
      }
      if(p.team==='tech'&&scene.phase==='setup')p.job.label='Выкатывает выгородку в студию';
      if(p.team==='studio'&&scene.phase==='recording'&&scene.count)p.job.label='Следит за записью в студии';
      if(p.team==='montage'&&scene.phase==='wrap')p.job.label='Разбирает выгородку и освобождает циклораму'
    }
    function updateClock(force=false){
      const minute=Math.floor(absolute);
      if(!force&&minute===lastMinute)return;
      if(speed===1&&Math.abs(minute-lastMinute)>1)force=true;
      lastMinute=minute;
      if(force){
        for(const p of responders){p.response=0;p.returnCell=null}
        responders=[];incident=null
      }
      day=Math.floor(absolute/1440);m=Math.floor(absolute-day*1440);
      const prev=phase;
      [phase,headline,sub,edition]=stage(m);
      const changed=prepare?.(m);
      if(seats.length&&(changed||force||!prev||prev==='party'&&phase!=='party'||prev!=='party'&&phase==='party')){
        blocked=phase==='party'?fixedCells:deskCells;
        aisles=window.OfficeRooms?.aisles(free,blocked)
      }
      const move=podcast.update(m,day,now,force);
      acts=showtime(m)?performers:[];
      const rotated=[];
      for(const p of staff){
        const old=p.pastime;
        p.pastime=phase==='party'?nightlife(p.i,day,m):null;
        if(old!==p.pastime)rotated.push(p);
        p.job=m>=600&&m<1170?OfficeJobs.task(p,m,phase,day):null;
        if(p.post&&podcast.scene)setJob(p);
        p.jobProp=p.job?.prop;
      }
      if(phase==='party')tables(staff,day,m);
      rotateDesks(force);
      if(prev!==phase||force){
        locate(force||!prev);chatAt=now;reply=null;turn=0;lastCue=0;for(const p of staff)p.friend=null
      }else if(move||changed||reassigned.size){moveCrew(move||changed);if(move||changed)reply=null}
      else if(rotated.length){
        for(const p of rotated){slots.delete(p.cell.key);p.cell=null}
        for(const p of rotated){
          p.pending=reserve(p,destination(p));p.route=[];p.friend=null;p.until=0;
          p.next=now+Math.random()*Math.min(3,120/speed)
        }
      }
      for(const p of staff)p.wasOnSet=false;
    }
    function seek(minute,targetDay=Math.floor(moscow()/1440)){
      absolute=targetDay*1440+minute;speed=60;lastSync=-1;
      updateClock(true);respond();
    }
    function setRate(rate){
      speed=rate;
      if(rate===1){absolute=moscow();lastSync=-1;updateClock(true);respond()}
    }
    function tick(dt,real=Date.now()){
      now+=dt;
      if(speed===1){
        if(Math.floor(real/1000)!==lastSync){absolute=moscow(real);lastSync=Math.floor(real/1000);updateClock()}
      }else{
        const before=Math.floor(absolute);
        absolute+=dt*speed/60;
        if(before!==Math.floor(absolute))updateClock()
      }
      respond();
      for(const p of staff){
        const act=activity(p);
        if(now>=p.next&&!p.route.length){dispatch(p);p.next=now+wait(p)}
        const rate=(phase==='rush'&&p.news?4.85:2.05)+p.i%5*.14;
        const settingUp=podcast.scene?.phase==='setup'&&(p.post||onSet(p));
        const pace=newsTime()&&(marks.has(p)||p.x<=5&&p.y<=5)?Math.max(rate,speed/24):
          p.seat||p.leavingDesk?Math.max(rate,speed/13):
          settingUp?Math.max(2.6,speed/18):p.response?Math.max(3.2,speed/48):
          p.post?Math.max(2.6,speed/48):rate*Math.min(2.4,Math.max(1,speed/150));
        walk(p,dt,pace);
        p.activity=p.moving?'walk':act==='work'&&(p.until>now||p.friend&&near(p,p.friend)<=2)?'talk':act;
        if(!p.moving){
          if(!p.pending)p.leavingDesk=false;
          if(p.seat&&p.x===p.seat.x&&p.y===p.seat.y){
            p.activity='typing';p.dx=p.seat.dx;p.dy=-1;
            // A call to the set can cut a turn short as soon as someone sits
            // down. Keep their place in the queue until a full minute of work.
            p.typedSince??=absolute;
            if(absolute-p.typedSince>=1)p.lastTyped=lastMinute;
          }
          if(p.response)[p.dx,p.dy]=project(incident.x-p.x,incident.y-p.y);
          if(!p.seat&&['sleep','live','play','eat','cards','board','dj','drink','dance'].includes(act))p.dy=1;
          if(newsTime()&&marks.has(p)&&!p.pending){
            p.dx=p.x>p.y?-1:1;p.dy=p===anchor?1:-1;
          }
          if(act==='sleep')p.working=false;
        }
      }
      podcast.tick(dt,now,speed,speak);
      const left=countdown();
      if(left&&speed===1&&left!==lastCue&&[60,30,10,5].includes(left)){
        lastCue=left;reply=null;chatAt=now+4;
        speak(director,({60:'Минута до эфира. Студия, готовы?',30:'Полминуты. Дайте заставку в превью!',10:'Десять секунд! Тишина в студии.',5:'Пять, четыре, три…'})[left])
      }else if(now>=chatAt)chatter();
    }
    function state(){
      const rows=edition?.rows||0;
      const ready=edition?Math.min(rows,Math.floor(rows*(m-edition.start)/(edition.air-edition.start))):0;
      const left=countdown();
      return {day,m,minute:absolute-day*1440,incident,phase,headline:left&&speed===1?'До эфира '+left+' сек':headline,sub,edition,ready,speed,now,live:phase==='live',rush:phase==='rush'}
    }
    if(/^([01]\d|2[0-3]):[0-5]\d$/.test(start))seek(+start.slice(0,2)*60 + +start.slice(3));
    else updateClock(true);
    tick(0);
    function description(p){
      if(p.response)return incident.detail;
      if(p.activity==='typing'&&p.seat){
        const desk=p.screenKind==='cut'?'Видеомонтаж':p.screenKind==='design'?'Графика':'Текст';
        return desk+' · '+p.job.label
      }
      if(p===podcast.host||p.team==='presenter'){
        const scene=podcast.scene;
        if(!scene||p!==podcast.host)return p.role;
        const task=scene.i===2?{setup:'Отбирает находки',arrival:'Сверяет даты',wrap:'Закрывает картотеку',
          recording:'Показывает архивные находки'}:{setup:'Готовится к записи',arrival:'Встречает гостей',wrap:'Завершает запись',
          recording:p.activity==='speaking'?'Задаёт вопрос':'Слушает ответ'};
        return task[scene.phase]+' · «'+scene.short+'»'
      }
      if(p.team==='guest'||p.team==='artist')return title[p.activity]||p.role;
      if(p.post&&['speaking','podcast'].includes(p.activity))return title[p.activity];
      const act=activity(p);
      if(act==='cards'||act==='board')return p.tableLabel;
      return (act==='work'||act==='live')&&p.job?p.job.label:title[act]||'В редакции'
    }
    return {staff,podcast,performers,get acts(){return acts},tick,state,seek,setRate,speak,line,description,reserveForPlayer}
  }
  return {create,clock,moscow,stage,schedule}
})();
