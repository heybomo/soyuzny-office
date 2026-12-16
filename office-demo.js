// Endless spectator mode. The staff and dialogue are fictional. No employee records or saves.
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
    [645,'Подготовка площадки','Опенспейс · свет, камеры, микрофоны'],
    [660,'Подкаст «Город на слух»','11:00–12:00 · Встреча со звукорежиссёром'],
    [758,'К первому выпуску','Дописать подводки и проверить титры'],
    [780,'Новости в 13:00','17 строк в эфирной вёрстке'],
    [805,'Встреча двух гостей','Гости идут от лифта к месту записи'],
    [810,'Подкаст «За кулисами»','13:30–14:30 · Сценограф и актёр'],
    [882,'Перед вторым эфиром','Обновить цифры и принять монтаж'],
    [900,'Новости в 15:00','15 строк. Дежурная группа в студии'],
    [925,'Обед до 16:00','Кухня, кофе и разговоры'],
    [960,'Вечерняя вёрстка','Самый большой выпуск за день'],
    [990,'Подкаст «Тропами пущи»','16:30–17:30 · Разговор о природе'],
    [1125,'До эфира 15 минут','Аппаратная принимает сюжеты'],
    [1140,'Новости в 19:00','36 строк в эфирной вёрстке'],
    [1170,'Вечер в редакции','Игры, тосты и танцы'],
    [60,'Ночной этаж','Тихий час до рассвета'],
    [435,'Рассвет','Город и редакция просыпаются']
  ];
  function stage(m){
    if(m<420)return ['sleep','Редакция спит','Утренняя планёрка в 10:00'];
    if(m<600)return ['morning','Доброе утро','Кофе и сбор команды к 10:00'];
    if(m>=1410)return ['sleep','Отбой','До завтра, редакция!'];
    if(m>=1365)return ['late','Последняя партия','Кто-то уже спит, кто-то доигрывает'];
    if(m>=1170)return ['party','После смены','Настолки, музыка и тосты'];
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
    late:['Всё, последняя партия.','Завтра на текстах. Спать!','Выключите свет, пожалуйста.','Будильник на девять…']
  };
  const goals={editor:[6,7],reporter:[3,7],producer:[7,10],studio:[2,2],montage:[14,3],design:[11,5],
    archive:[14,9],tech:[11,2],social:[7,5],management:[12,12],admin:[9,9],finance:[11,10],
    network:[12,8],hr:[7,13],law:[9,13]};
  const intense=['editor','reporter','producer','studio','montage','design','tech','social','archive'];
  const randomInt=n=>Math.floor(Math.random()*n);
  const title={work:'За работой',talk:'Совещается',walk:'В пути',eat:'Обедает',live:'Ведёт эфир',dance:'Танцует',play:'Играет',drink:'Поднимает тост',sleep:'Спит',podcast:'Слушает в наушниках',speaking:'Говорит в микрофон'};
  const region={drink:[3,13],play:[12,12],dance:[7,8],eat:[2,12],sleep:[8,10]};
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
  function create(roster,{free,walk,path,project},start){
    const tiles=[];
    for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(free(x,y))tiles.push({x,y,key:y*16+x});
    const staff=roster.map((p,i)=>({
      ...p,i,id:'demo'+i,x:0,y:0,dx:i%2?1:-1,dy:1,route:[],moving:false,working:true,until:0,
      news:intense.includes(p.team),onDuty:['studio','tech','montage'].includes(p.team)||/Выпускающий|Шеф-редактор|по вещанию|Главный режиссёр/i.test(p.role)
    }));
    const podcast=OfficePodcast.create(staff,{walk,path});
    const anchor=staff.find(p=>p.team==='reporter');
    anchor.onDuty=true;
    const director=staff.find(p=>/Главный режисс[ёе]р/i.test(p.role))||anchor;
    anchor.onCamera=true;
    const slots=new Map(),near=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.y-q.y);
    let absolute=moscow(),speed=1,now=0,lastSync=-1,phase='',day=0,m=0,edition,headline,sub,chatAt=0;
    let reply=null,turn=0,previousLine=null,lastCue=0;
    const countdown=()=>phase==='rush'&&edition.air-m===1
      ?Math.ceil((day*1440+edition.air-absolute)*60-1e-6):0;
    const activity=p=>{
      if(phase==='sleep'||phase==='morning'&&m<425+p.i*2.35||phase==='late'&&m>=1365+p.i*.73)return 'sleep';
      if(phase==='lunch'||m>=900&&m<910&&!p.onDuty)return 'eat';
      if(phase==='party'||phase==='late')return ['play','dance','drink'][(p.i+Math.floor(m/25)+day)%3];
      if(phase==='live'&&p.onDuty)return 'live';
      if(phase==='morning')return 'talk';
      return 'work';
    };
    function destination(p){
      const what=activity(p);
      if(what==='sleep')return [[2,13],[12,14],[7,10],[13,5]][p.i%4];
      if(what==='eat')return p.i%3?[3,12]:[11,12];
      if(region[what])return region[what];
      if(phase==='morning')return p.i%2?[2,12]:[7,9];
      if(['rush','live'].includes(phase)&&p.onDuty){
        if(p===anchor)return [2,2];
        if(p.team==='studio')return [4,4];
        if(p.team==='tech'||p.team==='montage')return [13,2];
        return [5,4]
      }
      if(phase==='plan'&&p.news)return [6,8];
      return goals[p.team]
    }
    // Reserve separate walkable cells. Prefer the area of a department, while keeping
    // adjacent silhouettes readable in the isometric projection.
    function reserve(p,[x,y],loose=false){
      let best=Infinity,cell;
      for(const q of tiles){
        if(slots.has(q.key))continue;
        if(p.post){
          if(q.x===p.post[0]&&q.y===p.post[1]){cell=q;break}
          continue
        }
        if(podcast.scene&&OfficePodcast.inSet(q.x,q.y))continue;
        const crowd=(slots.has(q.key-17)&&q.x>0?1:0)+(slots.has(q.key+17)&&q.x<15?1:0);
        const score=Math.hypot(q.x-x,q.y-y)+crowd*1.35+Math.random()*(loose?3.5:1.6);
        if(p===anchor&&(phase==='rush'||phase==='live')&&q.x===2&&q.y===2){cell=q;break}
        if(score<best){best=score;cell=q}
      }
      if(p.cell)slots.delete(p.cell.key);
      slots.set(cell.key,p);p.cell=cell;return cell
    }
    function wait(p){
      const rush=phase==='rush'&&p.news,active=phase==='party'||phase==='lunch';
      return (rush?1.1:active?5:p.news?7:10)+Math.random()*(rush?3:active?12:19)
    }
    function locate(initial){
      slots.clear();
      // Sleeping staff keep their beds through midnight and the staggered wake-up.
      for(const p of staff){
        if(!initial&&p.cell&&((p.activity==='sleep'&&activity(p)==='sleep')||
            (p.post&&p.cell.x===p.post[0]&&p.cell.y===p.post[1]))){
          slots.set(p.cell.key,p);
          p.until=0
        }else p.cell=null
      }
      for(const p of [anchor,...staff.filter(p=>p!==anchor)]){
        if(p.cell)continue;
        const q=reserve(p,destination(p));
        p.route=[];p.pending=null;p.until=0;p.next=now+Math.random()*wait(p);
        if(initial){p.x=q.x;p.y=q.y}
        else {p.pending=q;p.next=now+Math.random()*(phase==='rush'?1.5:4)/Math.max(1,speed/120)}
      }
    }
    // Only the production crew and people in their way change places at call time.
    function moveCrew(){
      const shift=staff.filter(p=>podcast.crew.includes(p)||podcast.scene&&
        (OfficePodcast.inSet(p.cell.x,p.cell.y)||p.route.some(t=>OfficePodcast.inSet(t.x,t.y))));
      for(const p of shift){slots.delete(p.cell.key);p.cell=null}
      for(const p of shift){
        p.pending=reserve(p,destination(p));p.route=[];p.next=now;p.friend=null
      }
    }
    function dispatch(p){
      if(p.pending){
        p.route=path(p,p.pending,0,!!podcast.scene&&!p.post);p.pending=null;
      }else{
        const type=activity(p);
        if(p.post||type==='sleep'||type==='live'||p===anchor&&phase==='rush')return;
        const visit=Math.random()<(p.news ? .48 : .29)&&!region[type];
        const other=visit?staff.filter(q=>q!==p&&!q.post&&q.news===p.news&&!q.moving&&near(p,q)<7):[];
        const peer=other[randomInt(other.length)];
        const target=peer?[peer.x,peer.y]:destination(p);
        const dest=reserve(p,target,!peer);
        p.route=path(p,dest,0,!!podcast.scene);p.friend=peer;
      }
    }
    function line(p){
      if(p.post||p.team==='guest')return podcast.line(p);
      const act=activity(p);
      const pool=act==='eat'?stages.lunch:stages[act]||stages[phase]||p[phase]||p.work;
      let index=randomInt(pool.length);
      if(pool[index]===p.say)index=(index+1)%pool.length;
      return pool[index]
    }
    function speak(p,text=line(p)){
      p.say=text;p.until=now+(phase==='rush'?3.3:4.7);
      if(p.friend&&!p.friend.moving&&near(p,p.friend)<2.6){
        const b=p.friend;
        [p.dx,p.dy]=project(b.x-p.x,b.y-p.y);b.dx=-p.dx;b.dy=-p.dy
      }
    }
    function chatter(){
      const delay=phase==='rush'?1.05:phase==='live'?1.45:2.25;
      chatAt=now+delay;
      if(reply){speak(reply.who,reply.text);reply=null;return}
      const candidates=staff.filter(p=>!p.post&&p.until<=now&&p.activity!=='sleep'&&(!p.moving||phase==='rush'));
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
    function updateClock(force=false){
      day=Math.floor(absolute/1440);m=Math.floor(absolute-day*1440);
      const prev=phase;
      [phase,headline,sub,edition]=stage(m);
      const move=podcast.update(m,day,now,force);
      if(prev!==phase||force){
        locate(force||!prev);chatAt=now;reply=null;turn=0;lastCue=0;for(const p of staff)p.friend=null
      }else if(move){moveCrew();reply=null}
    }
    function seek(minute){
      absolute=Math.floor(moscow()/1440)*1440+minute;speed=60;lastSync=-1;
      updateClock(true);
    }
    function setRate(rate){
      speed=rate;
      if(rate===1){absolute=moscow();lastSync=-1;updateClock(true)}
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
      for(const p of staff){
        const act=activity(p);
        if(now>=p.next&&!p.route.length){dispatch(p);p.next=now+wait(p)}
        const rate=(phase==='rush'&&p.news?4.85:2.05)+p.i%5*.14;
        walk(p,dt,p.post?Math.max(2.6,speed/48):rate*Math.min(2.4,Math.max(1,speed/150)));
        p.activity=p.moving?'walk':act==='work'&&(p.until>now||p.friend&&near(p,p.friend)<=2)?'talk':act;
        if(!p.moving){
          if(act==='sleep'||act==='live'||act==='play'||act==='eat')p.dy=1;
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
      return {day,m,phase,headline:left&&speed===1?'До эфира '+left+' сек':headline,sub,edition,ready,speed,now,live:phase==='live',rush:phase==='rush'}
    }
    if(/^([01]\d|2[0-3]):[0-5]\d$/.test(start))seek(+start.slice(0,2)*60 + +start.slice(3));
    else updateClock(true);
    tick(0);
    return {staff,podcast,tick,state,seek,setRate,speak,line,description:p=>p.post&&p.activity==='work'?'Съёмка подкаста':title[p.activity]||'В редакции'}
  }
  return {create,clock,moscow,stage,schedule}
})();
